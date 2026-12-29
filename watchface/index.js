import * as ui from '@zos/ui'

function images(folder, count, first = 0) {
  const paths = []
  for (let i = 0; i < count; i++) paths.push(folder + '/' + (first + i) + '.png')
  return paths
}

// Use the same digit positions in both modes. Zepp handles the system clock
// format, leading zeros, minute changes and the 12-hour indicators.
function clock(folder, level) {
  const digits = images(folder, 10)
  ui.createWidget(ui.widget.IMG_TIME, {
    hour_startX: 39,
    hour_startY: 159,
    hour_array: digits,
    hour_space: 12,
    hour_align: ui.align.LEFT,
    hour_zero: 1,

    minute_startX: 253,
    minute_startY: 159,
    minute_array: digits,
    minute_space: 12,
    minute_align: ui.align.LEFT,
    minute_zero: 1,
    minute_follow: 0,

    am_x: 211,
    am_y: 36,
    am_en_path: 'am.png',
    am_sc_path: 'am.png',
    am_tc_path: 'am.png',
    pm_x: 211,
    pm_y: 36,
    pm_en_path: 'pm.png',
    pm_sc_path: 'pm.png',
    pm_tc_path: 'pm.png',
    show_level: level,
  })
}

function calendar(level, digits) {
  const weekdays = images('week', 7, 1) // Monday through Sunday
  const months = images('month', 12, 1)
  ui.createWidget(ui.widget.IMG_WEEK, {
    x: 116, y: 75,
    week_en: weekdays,
    week_sc: weekdays,
    week_tc: weekdays,
    show_level: level,
  })
  ui.createWidget(ui.widget.IMG_DATE, {
    day_startX: 215,
    day_startY: 78,
    day_align: ui.align.LEFT,
    day_space: 2,
    day_zero: 1,
    day_follow: 0,
    day_en_array: digits,
    day_sc_array: digits,
    day_tc_array: digits,

    month_startX: 264,
    month_startY: 78,
    month_is_character: true,
    month_align: ui.align.LEFT,
    month_follow: 0,
    month_en_array: months,
    month_sc_array: months,
    month_tc_array: months,
    show_level: level,
  })
}

WatchFace({
  build() {
    const normal = ui.show_level.ONLY_NORMAL
    const aod = ui.show_level.ONLY_AOD || ui.show_level.ONAL_AOD
    const digits = images('number', 10)

    // One static layer for the black dial, minute track, colon and footprints.
    ui.createWidget(ui.widget.IMG, {
      x: 0, y: 0, src: 'dial.png', show_level: normal,
    })
    clock('time', normal)
    calendar(normal, digits)

    // Leaving text unset binds each value directly to the watch face data source.
    ui.createWidget(ui.widget.TEXT_IMG, {
      x: 103, y: 357, w: 112, h: 36,
      type: ui.data_type.STEP,
      font_array: digits,
      h_space: 2,
      align_h: ui.align.CENTER_H,
      show_level: normal,
    })
    ui.createWidget(ui.widget.TEXT_IMG, {
      x: 251, y: 357, w: 112, h: 36,
      type: ui.data_type.BATTERY,
      font_array: digits,
      unit_en: 'percent.png',
      unit_sc: 'percent.png',
      unit_tc: 'percent.png',
      h_space: 2,
      align_h: ui.align.CENTER_H,
      show_level: normal,
    })
    const levels = images('battery', 10)
    ui.createWidget(ui.widget.IMG_LEVEL, {
      x: 288, y: 329,
      type: ui.data_type.BATTERY,
      image_array: levels,
      image_length: levels.length,
      show_level: normal,
    })

    // Only the tip of the transparent seconds hand is visible.
    ui.createWidget(ui.widget.TIME_POINTER, {
      second_centerX: 233,
      second_centerY: 233,
      second_posX: 8,
      second_posY: 228,
      second_path: 'second.png',
      show_level: normal,
    })

    ui.createWidget(ui.widget.IMG, {
      x: 225, y: 191, src: 'aod/colon.png', show_level: aod,
    })
    clock('aod', aod)
  },
})
