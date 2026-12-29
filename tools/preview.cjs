// Offline layout check. Capture the actual watch face widget parameters, then
// composite sample readings from the same PNGs Zeus packages for the watch.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const sharp = require('sharp')
const manifest = require('../app.json')

const root = path.join(__dirname, '..')
const target = Object.keys(manifest.targets)[0]
const dir = path.join(root, 'assets', target)
const preview = path.join(root, 'preview')
const widgets = []
const ui = {
  widget: { IMG: 1, IMG_TIME: 2, IMG_DATE: 3, IMG_WEEK: 4, TEXT_IMG: 5, TIME_POINTER: 6, IMG_LEVEL: 7 },
  show_level: { ONLY_NORMAL: 1, ONLY_AOD: 2 },
  align: { LEFT: 1, CENTER_H: 2 },
  data_type: { STEP: 'steps', BATTERY: 'battery' },
  createWidget(type, props) {
    assert.ok(type && props.show_level)
    widgets.push({ widget: type, ...props })
  },
}
const source = fs.readFileSync(path.join(root, 'watchface', 'index.js'), 'utf8')
vm.runInNewContext(source.replace("import * as ui from '@zos/ui'", ''), {
  ui, WatchFace: face => face.build(),
})

const assets = new Map()
function sprite(name) {
  if (!assets.has(name)) {
    const png = fs.readFileSync(path.join(dir, name))
    assets.set(name, { w: png.readUInt32BE(16), h: png.readUInt32BE(20), data: png.toString('base64') })
  }
  return assets.get(name)
}

function render(data, level) {
  const layers = []
  function image(name, x, y, angle = 0) {
    const { w, h, data } = sprite(name)
    const rotation = angle ? `rotate(${angle} 233 233)` : ''
    layers.push(`<image x="${x}" y="${y}" width="${w}" height="${h}"
      transform="${rotation}" xlink:href="data:image/png;base64,${data}"/>`)
  }
  function run(names, x, y, gap, box) {
    if (box) {
      const width = names.reduce((n, name) => n + sprite(name).w + gap, -gap)
      assert.ok(width <= box.w && names.every(name => sprite(name).h <= box.h))
      x += Math.floor((box.w - width) / 2)
    }
    for (const name of names) {
      image(name, x, y)
      x += sprite(name).w + gap
    }
  }

  const { IMG, IMG_TIME, IMG_WEEK, IMG_DATE, TIME_POINTER, TEXT_IMG, IMG_LEVEL } = ui.widget
  for (const p of widgets) {
    if (!(p.show_level & level)) continue
    if (p.widget === IMG) image(p.src, p.x, p.y)
    if (p.widget === IMG_LEVEL) {
      const index = Math.min(p.image_length - 1, Math.floor(data[p.type] * p.image_length / 100))
      image(p.image_array[index], p.x, p.y)
    }
    if (p.widget === IMG_WEEK) image(p.week_en[data.weekday - 1], p.x, p.y)
    if (p.widget === IMG_DATE) image(p.month_en_array[data.month - 1], p.month_startX, p.month_startY)
    if (p.widget === IMG_TIME || p.widget === IMG_DATE) {
      for (const field of p.widget === IMG_TIME ? ['hour', 'minute'] : ['day']) {
        const font = field === 'day' ? p.day_en_array : p[field + '_array']
        const text = String(data[field]).padStart(p[field + '_zero'] ? 2 : 1, '0')
        run([...text].map(n => font[n]), p[field + '_startX'], p[field + '_startY'], p[field + '_space'])
      }
      if (p.widget === IMG_TIME && data.period) {
        image(p[data.period + '_en_path'], p[data.period + '_x'], p[data.period + '_y'])
      }
    }
    if (p.widget === TEXT_IMG) {
      assert.equal(p.text, undefined)
      const names = [...String(data[p.type])].map(n => p.font_array[n])
      if (p.unit_en) names.push(p.unit_en)
      run(names, p.x, p.y, p.h_space, p)
    }
    if (p.widget === TIME_POINTER) {
      image(p.second_path, p.second_centerX - p.second_posX, p.second_centerY - p.second_posY, 6 * data.second)
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="466" height="466">
    <clipPath id="rim"><circle cx="233" cy="233" r="233"/></clipPath>
    <g clip-path="url(#rim)"><rect width="466" height="466" fill="black"/>${layers.join('')}</g></svg>`
  return sharp(Buffer.from(svg)).png()
}

async function main() {
  for (const p of widgets) {
    for (const value of Object.values(p).flat()) {
      if (typeof value === 'string' && value.endsWith('.png')) sprite(value)
    }
  }
  const { ONLY_NORMAL, ONLY_AOD } = ui.show_level
  const sample = { hour: 10, minute: 9, second: 36, weekday: 6, day: 8, month: 8, steps: 8670, battery: 75 }
  fs.mkdirSync(preview, { recursive: true })
  const active = await render(sample, ONLY_NORMAL).toBuffer()
  fs.writeFileSync(path.join(preview, 'active.png'), active)
  await sharp(active).resize(314, 314).toFile(path.join(dir, manifest.app.icon))
  await render(sample, ONLY_AOD).toFile(path.join(preview, 'always-on.png'))
  await render({ ...sample, hour: 11, minute: 58, second: 7, period: 'pm', weekday: 3,
    day: 31, month: 12, steps: 99999, battery: 100 }, ONLY_NORMAL).toFile(path.join(preview, '12-hour.png'))
  console.log(`Rendered ${widgets.length} widgets using ${assets.size} assets.`)
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
