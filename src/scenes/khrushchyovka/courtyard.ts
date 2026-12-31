import { Model } from './model'

const silver = '#ddd9c9'
const iron = '#344455'
const white = '#fafbff'
const wood = '#b3582d'

function streetlamp(m: Model, x: number, z: number, yaw: number) {
  m.at(x, 0, z, yaw, () => {
    m.contact(0, .02, 0, 1.54, 1.54)
    m.rod([0, .02, 0], [0, .64, 0], .194, '#4d5763', true)
    m.rod([0, .56, 0], [0, 4.39, 0], .105, iron, true)
    m.rod([0, 4.39, 0], [0, 4.76, .35], .061, iron)
    m.rod([0, 4.76, .35], [0, 4.86, 1.18], .061, iron)
    m.rod([0, 4.04, 0], [0, 4.81, .84], .036, iron)
    m.ball(0, 4.838, 1.25, .323, .162, .493, iron)
    m.during('winter', () => m.ball(0, 4.903, 1.25, .314, .152, .472, white))
    m.ball(0, 4.734, 1.25, .26, .188, .419, m.bright('#fff4cb'))
    m.halo(0, 4.63, 1.26, 2.81, '#ffae52')
    m.halo(0, 4.66, 1.26, 1.56, '#ffef94')
    m.light(0, 3.88, 1.31, '#ffaf52', 51, 7.9)
  })
}

function bench(m: Model, x: number, z: number, yaw = 0) {
  m.at(x, 0, z, yaw, () => {
    m.contact(0, .014, 0, 4.1, 1.44)
    for (const side of [-1, 1]) {
      const sx = side * 1
      m.box(sx, .24, 0, .122, .48, .6, iron)
      m.rod([sx, .36, -.224], [sx, 1.05, -.341], .061, iron)
      m.box(sx, .72, -.044, .111, .063, .683, iron)
      m.box(sx, .57, .21, .092, .29, .076, iron)
    }
    for (let i = 0; i < 3; i++) {
      m.box(0, .49, -.186 + i * .188, 2.43, .075, .16, wood)
      m.box(0, .687 + i * .151, -.217 - i * .027, 2.43, .124, .068, wood, -.18)
    }
    m.during('winter', () => {
      m.box(0, 1.082, -.263, 2.436, .074, .11, white, -.18)
      m.box(0, .569, -.02, 2.41, .083, .524, white)
    })
  })
}

function swings(m: Model, x: number, z: number) {
  m.at(x, 0, z, 0, () => {
    const red = '#d94226'
    const blue = '#3376a1'
    m.contact(0, .011, 0, 5.4, 2.35)
    m.rod([-1.93, 2.87, 0], [1.93, 2.87, 0], .085, red)
    m.during('winter', () => m.rod([-1.93, 2.932, 0], [1.93, 2.932, 0], .058, white))
    for (const s of [-1, 1]) {
      const sx = 1.78 * s
      for (const side of [-1, 1]) {
        m.rod([sx, 2.82, 0], [sx, 0, side * .911], .07, red)
        m.rod([sx, .35, side * .8], [sx, 0, side * .911], .079, '#edd66d')
        m.contact(sx, .024, side * .911, .51, .5)
      }
      m.rod([sx, 1.08, -.565], [sx, 1.08, .565], .049, blue)
      m.box(s * .842, .56, 0, .86, .125, .463, blue)
      m.during('winter', () => m.box(s * .842, .652, 0, .87, .088, .45, white))
      for (const px of [s * .842 - .363, s * .842 + .363]) {
        m.rod([px, 2.86, 0], [px, .57, 0], .028, iron)
        m.rod([px, 2.96, 0], [px, 2.68, 0], .054, '#ffd563')
      }
    }
  })
}

function snowman(m: Model, x: number, z: number) {
  m.at(x, 0, z, -.77, () => {
    m.contact(0, .021, 0, 2.88, 2.19)
    m.ball(0, .484, 0, .659, .626, .649, white)
    m.ball(0, 1.194, 0, .49, .526, .481, white)
    m.ball(0, 1.819, 0, .405, .405, .405, white)
    const scarf = '#df2120'
    m.rod([0, 1.452, 0], [0, 1.609, 0], .425, scarf)
    m.box(.176, 1.241, .456, .194, .643, .103, scarf, .144, 0, .23)
    m.box(.22, 1.005, .409, .207, .075, .123, '#ffd766', .144, 0, .23)
    for (const s of [-1, 1]) {
      m.ball(s * .146, 1.881, .369, .056, .057, .036, '#191d29')
      m.rod([s * .36, 1.247, 0], [s * .968, 1.701, .067], .046, '#67392a')
      m.rod([s * .777, 1.568, .053], [s * .81, 1.81, .05], .032, '#67392a')
    }
    m.rod([0, 1.76, .366], [0, 1.739, .692], .096, '#ff641c', true)
    for (const y of [1.31, 1.051]) m.ball(-.063, y, .456, .053, .055, .037, iron)
    m.rod([0, 2.054, 0], [0, 2.117, 0], .456, '#222432')
    m.rod([0, 2.097, 0], [0, 2.528, 0], .292, '#222432')
    m.rod([0, 2.114, 0], [0, 2.221, 0], .302, scarf)
    m.ball(0, 2.539, 0, .29, .058, .29, white)
  })
}

function clothesline(m: Model) {
  m.at(-3.5, 0, 9.68, -.22, () => {
    for (const x of [-2.13, 2.13]) {
      m.rod([x, 0, 0], [x, 2.23, 0], .052, '#528789')
      m.contact(x, .02, 0, .64, .62)
      m.ball(x, 2.24, 0, .063, .07, .063, silver)
    }
    const colors = ['#fef4cd', '#fa6743', '#fffef2', '#78c6d7', '#ffc340']
    const level = (x: number) => 1.92 + .056 * x * x
    for (let i = 0; i < 10; i++) {
      const x = (i - 5) * .426
      m.rod([x, level(x), 0], [x + .426, level(x + .426), 0], .018, iron)
    }
    colors.forEach((color, i) => {
      const x = (i - 2) * .783
      const h = i % 2 ? .638 : .91
      m.at(x, level(x), 0, 0, () => {
        const shirt = i === 1 || i === 2
        m.box(0, -h / 2, 0, shirt ? .46 : .59, h, .055, color, -.08, 0, x * .08)
        for (const s of [-1, 1]) {
          if (shirt) m.box(s * .28, -.14, 0, .163, .257, .053, color, 0, 0, s * .21)
          m.box(s * .17, .012, 0, .041, .1, .086, wood)
        }
        if (i === 3) {
          for (let j = 0; j < 3; j++) m.box(0, -.5 + .163 * j, .03, .581, .074, .088, white)
        }
      })
    })
  })
}

function sedan(m: Model, x: number, z: number, color: string, yaw: number) {
  m.at(x, .015, z, yaw, () => {
    const glass = '#344559'
    m.contact(0, .005, 0, 6.5, 3.18)
    m.box(0, .363, 0, 3.869, .168, 1.627, '#131823')
    m.rounded(0, .669, 0, 4.333, .674, 1.785, .113, color)
    m.box(.118, 1.23, 0, 2.05, .622, 1.625, glass)
    m.rounded(.112, 1.589, 0, 2.088, .122, 1.673, .06, color)
    for (const s of [-1, 1]) {
      m.box(s * 1.181 + .121, 1.255, 0, .048, .707, 1.625, glass, 0, 0, s * .56)
      m.box(0, .941, s * .891, 4.16, .039, .038, silver)
      m.box(.161, 1.225, s * .818, .102, .616, .041, color)
      m.box(.161, .59, s * .9, .019, .563, .013, '#372a28')
      m.box(0, .449, s * .887, 4.156, .052, .061, silver)
      m.box(-.834, 1.047, s * .984, .162, .114, .208, silver)
      for (const a of [-1, 1]) {
        const sx = a * 1.392
        m.rod([sx, .34, s * .768], [sx, .34, s * .958], .347, '#151a27')
        m.rod([sx, .34, s * .951], [sx, .34, s * .98], .212, silver)
        m.rod([sx, .34, s * .985], [sx, .34, s * 1.01], .119, '#888982')
        m.box(a * 1.18 + .12, 1.25, s * .811, .082, .703, .073, color, 0, 0, a * .56)
        m.box(.493 + a * .521, .849, s * .91, .174, .045, .048, silver)
      }
      m.box(s * 2.136, .463, 0, .137, .13, 1.861, silver)
      m.box(s * 2.183, .601, 0, .043, .14, .522, white)
      m.box(2.154, .795, s * .62, .061, .166, .392, '#9d1013')
      m.rod([-2.147, .794, s * .66], [-2.201, .794, s * .66], .134, '#ffe8ae')
    }
    m.box(-2.176, .795, 0, .041, .221, .98, iron)
    for (const y of [.741, .812, .883]) m.box(-2.203, y, 0, .023, .019, .962, silver)
    m.during('winter', () => {
      m.rounded(.117, 1.684, 0, 2.136, .149, 1.71, .07, white)
      m.rounded(-1.697, 1.038, 0, .82, .11, 1.727, .048, white)
      m.rounded(1.813, 1.038, 0, .608, .093, 1.71, .043, white)
    })
  })
}

export function courtyard(m: Model) {
  sedan(m, -9.95, 3.26, '#4f9c9e', Math.PI)
  sedan(m, -2.99, 4.318, '#e63725', 0)
  streetlamp(m, -16.67, 5.87, Math.PI)
  streetlamp(m, 2.12, 5.85, Math.PI)
  streetlamp(m, 16.14, 1.67, .54)
  streetlamp(m, -8.53, 8.25, -Math.PI / 2)
  bench(m, -9.99, 8.92, -.27)
  bench(m, -.19, 7.69)
  bench(m, 15.71, 6.61, -1.56)
  swings(m, 2.86, 9.58)
  m.during('winter', () => snowman(m, -3.85, 10.04))
  m.during('summer', () => clothesline(m))
}
