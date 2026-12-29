// Optional artwork source. Only the exported PNGs go on the watch.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const sharp = require('sharp')
const label = require('./lettering.cjs')

const target = Object.keys(require('../app.json').targets)[0]
const output = path.join(__dirname, '..', 'assets', target)
const red = '#ff352c'
const grey = '#bfc0c4'

// One cell = 9 px. Keep both styles on the same grid for wake/sleep transitions.
// 0         1         2         3         4         5         6         7         8         9
const rows = `
...###... ....##... ..#####.. ..#####.. .....##.. ######### ..#####.. ######### ..#####.. ..#####..
.#######. ...###... .#######. .#######. ....###.. ######### .#######. ######### .#######. .#######.
###...### ..####... ###...### ###...### ....##... ##....... ###...### ......### ###...### ###...###
##.....## .##.##... ##.....## ##.....## ...###... ##....... ##.....## ......##. ##.....## ##.....##
##.....## .#..##... .......## .......## ...##.... ##....... ##....... .....###. ##.....## ##.....##
##.....## ....##... .......## ......### ..###.##. ######... ##.####.. .....##.. ###...### ##.....##
##.....## ....##... ......### ....####. ..##..##. ########. ########. ....###.. .#######. ##.....##
##.....## ....##... .....###. ...####.. .###..##. ##....### ###...### ....##... ..#####.. ###...###
##.....## ....##... ....###.. ....####. .##...##. .......## ##.....## ...###... .#######. .########
##.....## ....##... ...###... ......### ###...##. .......## ##.....## ...##.... ###...### ..####.##
##.....## ....##... ..###.... .......## ######### .......## ##.....## ..###.... ##.....## .......##
##.....## ....##... .###..... ##.....## ######### ##.....## ##.....## ..##..... ##.....## ##.....##
###...### ....##... ###...... ###...### ......##. ###...### ###...### .###..... ###...### ###...###
.#######. ....##... ######### .#######. ......##. .#######. .#######. .##...... .#######. .#######.
...###... ....##... ######### ..#####.. ......##. ..#####.. ..#####.. .##...... ..#####.. ..#####..
`.trim().split('\n').map(line => line.split(' '))

const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`

function png(name, width, height, content) {
  const file = path.join(output, name + '.png')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${content}</svg>`
  return sharp(Buffer.from(svg)).png().toFile(file)
}

function timeDigit(n, radius, color) {
  let dots = ''
  rows.forEach((row, y) => {
    const cells = row[n]
    assert.match(cells, /^[#.]{9}$/)
    for (let x = 0; x < 9; x++) {
      if (cells[x] === '#') dots += dot(4.5 + x * 9, 4.5 + y * 9, radius, color)
    }
  })
  return dots
}

function dial() {
  let track = ''
  for (let i = 0; i < 60; i++) {
    const tick = i % 5 === 0
      ? '<rect x="231" y="7.5" width="4" height="11" rx="2" fill="#e1e1e2"/>'
      : dot(233, 13, 2.4, '#66676a')
    track += `<g transform="rotate(${6 * i} 233 233)">${tick}</g>`
  }
  return `
    <rect width="466" height="466" fill="black"/>
    ${track}
    ${dot(233, 199.5, 8, red)}
    ${dot(233, 253.5, 8, red)}
    <rect x="232" y="337" width="2" height="49" rx="1" fill="#424246"/>
    <g fill="${grey}" transform="translate(144 324)">
      <g transform="rotate(-12 7 17)">
        <path d="M3 21 C0 14 1 6 7 6 C13 6 13 14 11 21 Z"/>
        <path d="M3 24 H11 V27 A4 4 0 0 1 3 27 Z"/>
      </g>
      <g transform="rotate(12 22 11)">
        <path d="M18 15 C16 8 16 0 22 0 C28 0 29 8 26 15 Z"/>
        <path d="M18 18 H26 V21 A4 4 0 0 1 18 21 Z"/>
      </g>
    </g>`
}

function battery(level) {
  const width = 2 + level * 2.5
  return `<rect x="1.5" y="1.5" width="32" height="18" rx="4" fill="none" stroke="${grey}" stroke-width="3"/>
    <rect x="36.5" y="6.5" width="3" height="8" rx="1.5" fill="${grey}"/>
    <rect x="5.5" y="5.5" width="${width}" height="10" rx="1" fill="${level === 0 ? red : grey}"/>`
}

async function generate() {
  assert.equal(rows.length, 15)
  await png('dial', 466, 466, dial())
  await png('second', 17, 229, dot(8.5, 8.5, 7.5, red))
  await png('aod/colon', 16, 71, dot(8, 8.5, 5, grey) + dot(8, 62.5, 5, grey))
  for (let i = 0; i < 10; i++) {
    await png('time/' + i, 81, 135, timeDigit(i, 3.65, 'white'))
    await png('aod/' + i, 81, 135, timeDigit(i, 2.4, grey))
    await png('number/' + i, 18, 36, label(9, 18, 1.07, String(i)))
    await png('battery/' + i, 40, 22, battery(i))
  }
  await png('percent', 24, 36, label(12, 18, 1, '%'))
  await png('am', 44, 24, label(22, 12, 0.7, 'AM', grey))
  await png('pm', 44, 24, label(22, 12, 0.7, 'PM', grey))

  const badge = `<rect width="84" height="42" rx="21" fill="${red}"/>`
  const days = 'MON TUE WED THU FRI SAT SUN'.split(' ')
  const months = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')
  for (const [i, day] of days.entries()) {
    await png('week/' + (i + 1), 84, 42, badge + label(42, 21, 0.85, day, 'black'))
  }
  for (const [i, month] of months.entries()) {
    await png('month/' + (i + 1), 76, 36, label(38, 18, 1, month))
  }
}

generate().catch(error => {
  console.error(error)
  process.exitCode = 1
})
