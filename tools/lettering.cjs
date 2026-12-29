// Original single-line glyphs for the date and readings. Each entry holds the
// stroke centreline width and path on an 18-unit cap height.
const shapes = {
  0: [10, 'M5 0Q10 0 10 5V13Q10 18 5 18T0 13V5Q0 0 5 0Z'],
  1: [6, 'M0 4L5 0V18'],
  2: [10, 'M0 4Q0 0 5 0T10 4.5C10 9 0 11 0 17V18H10'],
  3: [10, 'M0 2Q1.5 0 5 0Q10 0 10 4.5T5 9H3M5 9Q10 9 10 13.5T5 18Q1.5 18 0 16'],
  4: [11, 'M6 0L0 13H11M8.5 7V18'],
  5: [10, 'M10 0H1L0 8Q2 7 5 7Q10 7 10 12V13Q10 18 5 18Q1.5 18 0 16'],
  6: [10, 'M9 1Q7 0 5 0Q0 0 0 6V13Q0 18 5 18T10 13Q10 8 5 8T0 13'],
  7: [10, 'M0 0H10L3 18'],
  8: [10, 'M5 0Q9.5 0 9.5 4.3T5 8.6T0.5 4.3T5 0ZM5 8.6Q10 8.6 10 13.3T5 18T0 13.3T5 8.6Z'],
  9: [10, 'M1 17Q3 18 5 18Q10 18 10 12V5Q10 0 5 0T0 5Q0 10 5 10T10 5'],
  '%': [16, 'M2 18L14 0M0 3A2.8 2.8 0 1 0 5.6 3A2.8 2.8 0 1 0 0 3M10.4 15A2.8 2.8 0 1 0 16 15A2.8 2.8 0 1 0 10.4 15'],
  A: [14, 'M0 18L6 0H8L14 18M2 12H12'],
  B: [12, 'M0 9H6Q11 9 11 4.5T6 0H0V18H7Q12 18 12 13.5T7 9H6'],
  C: [12, 'M12 3Q11 0 6 0Q0 0 0 6V12Q0 18 6 18Q11 18 12 15'],
  D: [12, 'M0 0H5Q12 0 12 7V11Q12 18 5 18H0Z'],
  E: [11, 'M11 0H0V18H11M0 9H9'],
  F: [11, 'M11 0H0V18M0 9H9'],
  G: [12, 'M12 3Q11 0 6 0Q0 0 0 6V12Q0 18 6 18T12 12V10H7'],
  H: [12, 'M0 0V18M12 0V18M0 9H12'],
  I: [6, 'M0 0H6M3 0V18M0 18H6'],
  J: [11, 'M4 0H11V12Q11 18 5.5 18Q1 18 0 14'],
  L: [10, 'M0 0V18H10'],
  M: [16, 'M0 18V0L8 12L16 0V18'],
  N: [13, 'M0 18V0L13 18V0'],
  O: [13, 'M6.5 0Q13 0 13 6V12Q13 18 6.5 18T0 12V6Q0 0 6.5 0Z'],
  P: [12, 'M0 18V0H7Q12 0 12 5T7 10H0'],
  R: [12, 'M0 18V0H7Q12 0 12 5T7 10H0M6 10L12 18'],
  S: [12, 'M11 2Q9 0 6 0Q0 0 0 4.5C0 11 12 6.5 12 13.5Q12 18 6 18Q2 18 0 16'],
  T: [12, 'M0 0H12M6 0V18'],
  U: [12, 'M0 0V12Q0 18 6 18T12 12V0'],
  V: [14, 'M0 0L6 18H8L14 0'],
  W: [18, 'M0 0L4 18L9 6L14 18L18 0'],
  Y: [14, 'M0 0L7 10L14 0M7 10V18'],
}

module.exports = function label(x, y, scale, text, color = 'white') {
  const gap = 7
  const letters = [...text].map(c => shapes[c])
  const width = letters.reduce((w, [advance]) => w + advance + gap, -gap)
  let left = -width / 2
  const paths = letters.map(([advance, d]) => {
    const shape = `<path transform="translate(${left} -9)" d="${d}"/>`
    left += advance + gap
    return shape
  })
  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${color}"
    stroke-width="${text === '%' ? 2.8 : 3.7}" stroke-linejoin="round" stroke-linecap="round">
    ${paths.join('')}</g>`
}
