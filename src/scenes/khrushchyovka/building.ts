import * as T from 'three'
import { Model, randomSequence, type Position } from './model'
import { concrete, mural, sign, windows } from './textures'

const snow = '#f9fcff'
const metal = '#37465a'
const trim = '#f6eddb'
const width = 27.5
const depth = 9.2
const storey = 2.8
const roof = 14.65

function windowFrame(m: Model, glass: T.Material, w: number, h: number, panes: number, base: number, glowing: boolean) {
  const y = base + h / 2
  m.box(0, y, .083, w + .18, h + .19, .09, '#605d5a')
  m.box(0, y, .118, w + .09, h + .1, .076, trim)
  m.panel(0, y, .16, w - .08, h - .08, glass)
  for (let j = 1; j < panes; j++) {
    const x = panes === 2 ? w * .12 : w * (j / panes - .5)
    m.box(x, y, .17, .061, h, .066, trim)
  }
  m.box(w * .31, base + h * .67, .17, w * .35, .057, .056, trim)
  m.box(0, base - .065, .175, w + .25, .102, .36, '#d4cbc0')
  m.during('winter', () => m.box(0, base + .025, .241, w + .25, .095, .24, snow))
  if (glowing) m.halo(0, y, .37, w * 2.05, '#934719')
}

function balcony(m: Model, glass: T.Material, color: string, enclosed: boolean, festive: boolean) {
  const side = 1.14
  m.box(0, .02, .66, 2.49, .16, 1.34, '#aba4a0')
  m.box(0, .9, 1.24, 2.32, .09, .085, metal)
  m.box(0, .47, 1.24, 2.27, .72, .08, color)
  for (let j = -6; j <= 6; j++)
    m.box(j * .17, .47, 1.291, .029, .685, .028, color)
  for (const s of [-1, 1]) {
    m.box(s * side, .47, .67, .062, .72, 1.18, color)
    m.box(s * side, .92, .67, .062, .06, 1.17, metal)
    m.box(s * side, .6, 1.24, .065, 1.09, .067, metal)
  }
  if (enclosed) {
    const frame = m.random() < .48 ? '#ba845b' : trim
    m.panel(0, 1.81, 1.248, 2.29, 1.78, glass)
    for (const s of [-1, 1]) {
      m.at(s * side, 1.81, .68, s * Math.PI / 2, () => {
        m.panel(0, 0, 0, 1.17, 1.78, glass)
        m.box(0, 0, .02, .065, 1.78, .06, frame)
        m.box(0, .4, .02, 1.18, .062, .06, frame)
      })
    }
    for (let j = -2; j <= 2; j++) m.box(side * j / 2, 1.81, 1.26, .056, 1.79, .089, frame)
    for (const y of [.94, 2.2, 2.62]) m.box(0, y, 1.26, 2.34, .068, .08, frame)
    m.box(0, 2.688, .68, 2.48, .105, 1.34, '#86868c')
    m.during('winter', () => m.box(0, 2.771, .69, 2.5, .09, 1.35, snow))
  } else {
    for (const s of [-1, 1]) m.box(s * side, 1.16, .67, .065, .072, 1.21, metal)
    for (let j = -3; j <= 3; j++) m.box(j * .316, 1.03, 1.24, .034, .26, .033, metal)
    m.box(0, 1.16, 1.24, 2.34, .072, .075, metal)
    m.during('winter', () => {
      m.box(0, 1.226, 1.24, 2.37, .09, .112, snow)
      m.box(0, .12, 1.315, 2.49, .063, .121, snow)
      if (festive) {
        for (let i = 0; i <= 8; i++) {
          const light = ['#ff6552', '#fff0a2', '#76f9ee'][i % 3]!
          const y = 1.14 - .16 * Math.sin(i * Math.PI / 8)
          m.ball((i - 4) * .26, y, 1.32, .049, .06, .049, m.bright(light))
          m.halo((i - 4) * .26, y, 1.38, .56, light)
        }
      }
    })
    if (festive) m.during('summer', () => {
      m.box(-.24, .98, 1.38, 1.28, .23, .26, '#ad573d')
      for (let j = 0; j < 10; j++) {
        const x = -.78 + j * .12
        m.ball(x, 1.14, 1.39, .14, .131, .15, '#53864b')
        m.ball(x, 1.27 + (j % 3) * .05, 1.43, .08, .08, .08, j % 3 ? '#fd4f42' : '#ffaabb')
      }
    })
  }
}

function entrance(m: Model) {
  for (let i = 0; i < 3; i++)
    m.box(0, .075 + .15 * i, .83 - .17 * i, 2.45, .15, 1.65 - .34 * i, '#999597')
  m.box(0, 1.6, .12, 2.15, 2.42, .21, '#263744')
  m.box(0, 1.57, .235, 1.87, 2.26, .1, '#276261')
  for (const x of [-.45, .45]) {
    m.box(x, 1.91, .295, .65, .79, .055, '#182932')
    m.box(x, 1.88, .326, .576, .663, .02, '#597472')
    m.box(x, 1.05, .319, .63, .6, .04, '#1c4a4c')
    m.box(x * .33, 1.36, .362, .04, .26, .09, '#f2cf88')
  }
  m.box(0, 1.6, .306, .052, 2.3, .04, '#193443')
  m.box(0, 2.95, .73, 2.79, .165, 1.62, '#777579')
  m.during('winter', () => m.box(0, 3.092, .73, 2.85, .162, 1.68, snow))
  for (const x of [-1.05, 1.05]) {
    m.rod([x, 2.1, .11], [x, 2.86, 1.35], .039, metal)
    m.rod([x, .1, 1.54], [x, 1.05, 1.54], .032, metal)
    m.rod([x, 1.05, 1.54], [x, 1.44, .42], .04, metal)
  }
  m.box(0, 2.72, .52, .54, .16, .34, m.bright('#ffefa2'))
  m.light(0, 2.48, .79, '#ff9d3b', 8.4, 4.2)
  m.halo(0, 2.6, .71, 2.2, '#ff9431')
}

function facade(m: Model, front: boolean, panels: T.Material, panes: T.Material[], address: T.Material) {
  const concreteTints = ['#edddc9', '#f6e4ca', '#e5d5c3', '#eddecb', '#f0e4d7']
  const railTints = ['#86a2a5', '#9b5b40', '#7599ad', '#a59c82', '#6b8d8e', '#b5b5a8']
  for (let column = 0; column < 10; column++) {
    const x = (column - 4.5) * 2.75
    const stairs = front && column % 5 === 2
    const balconies = front ? column % 5 === 0 || column % 5 === 4 : column % 5 === 1 || column % 5 === 3
    m.at(x, 0, 0, 0, () => {
      for (let floor = 0; floor < 5; floor++) {
        const y = .65 + floor * storey
        m.at(0, y, 0, 0, () => {
          const tint = concreteTints[Math.floor(m.random() * 5)]!
          m.panel(0, 1.4, .04, 2.725, 2.77, panels, 0, stairs ? '#b3beb7' : tint)
          if (stairs && !floor) return
          const index = stairs ? (floor % 2 ? 5 : 9) : Math.floor(m.random() * 11)
          const pane = panes[index]!
          if (stairs) {
            windowFrame(m, pane, 1.08, 1.85, 2, .045, index < 6)
          } else if (balconies && floor > 0) {
            windowFrame(m, pane, 1.75, 1.52, 3, .74, index < 6)
            m.box(-.55, .44, .13, .75, .65, .11, trim)
            const enclosed = m.random() < .32
            const color = railTints[Math.floor(m.random() * 6)]!
            balcony(m, pane, color, enclosed, (floor + column) % 2 === 0)
            if (enclosed && index < 6) m.halo(0, 1.8, 1.46, 3.15, '#743511')
          } else {
            const wide = column % 5 !== 3
            windowFrame(m, pane, wide ? 1.834 : 1.37, 1.52, wide ? 3 : 2, .74, index < 6)
          }
        })
      }
      if (stairs) entrance(m)
      else {
        m.box(0, .35, .038, .8, .268, .045, '#333a44')
        for (let l = -2; l <= 2; l++) m.box(l * .13, .35, .067, .026, .27, .035, '#798080')
      }
    })
  }
  m.panel(-8.68, 2.83, .105, 1.28, .5, address)
  for (const x of [-13.53, -5.42, 5.42, 13.53]) {
    m.rod([x, .46, .182], [x, 14.74, .182], .083, '#7c8280')
    for (let i = 0; i <= 5; i++) m.box(x, .65 + i * 2.8, .15, .211, .083, .254, metal)
    m.rod([x, .49, .182], [x, .3, .456], .089, '#7c8280')
  }
}

function aerial(m: Model, x: number, z: number, height: number) {
  const y = roof + .42
  m.rod([x, y, z], [x, y + height, z], .041, metal)
  m.box(x, y, z, .56, .37, .58, '#666970')
  for (let i = 0; i < 2; i++) {
    const h = y + height - .13 - i * .65
    m.rod([x - 1.18, h, z], [x + 1.18, h, z], .03, metal)
    for (let j = -2; j <= 2; j++)
      m.rod([x + j * .5, h, z - .26], [x + j * .5, h, z + .26], .023, metal)
  }
  for (const s of [-1, 1]) m.rod([x, y + height * .58, z], [x + s * 1.32, y, z + .64], .012, metal)
}

function rooftop(m: Model) {
  m.box(0, roof + .035, -4.6, 28.1, .26, 9.7, '#6f7376')
  m.rounded(0, roof + .23, -4.6, 28.16, .224, 9.77, .087, '#898a87')
  m.during('summer', () => {
    for (let j = -4; j <= 4; j++) {
      m.box(0, roof + .346, -4.6 + j, 27.8, .013, .037, '#747576')
      m.box(j % 2 ? -2.7 : 4.5, roof + .346, -4.6 + j + .5, .033, .014, .99, '#747576')
    }
  })
  m.during('winter', () => {
    m.rounded(0, roof + .307, -4.6, 28.18, .12, 9.79, .058, snow)
    const rng = randomSequence(132)
    for (let i = 0; i < 98; i++) {
      const z = i % 2 ? -.25 : -8.93
      m.ball((rng() - .5) * 26.4, roof + .321, z, .46 + rng() * .48, .09 + rng() * .146, .34 + rng() * .23, snow)
    }
  })
  for (const z of [-9.35, .15]) {
    m.box(0, roof + .34, z, 28.085, .25, .236, '#b7b3ab')
    m.during('winter', () => m.box(0, roof + .403, z, 28.12, .21, .266, snow))
    for (const h of [.87, .59]) m.rod([-13.85, roof + h, z], [13.85, roof + h, z], .026, metal)
    for (let j = -6; j <= 6; j++) m.rod([2.3 * j, roof + .4, z], [2.3 * j, roof + .9, z], .031, metal)
  }
  for (const x of [-11.13, -6, -.78, 3.35, 9.89, 12]) {
    const z = x % 2 ? -5.9 : -2.92
    const h = x % 2 ? 1.4 : 1
    m.box(x, roof + h / 2, z, 1.49, h, 1.006, '#a17e6c')
    m.box(x, roof + h + .12, z, 1.31, .23, .96, '#44414b')
    m.box(x, roof + h + .288, z, 1.68, .12, 1.22, '#928984')
    for (let i = -1; i <= 1; i++) m.box(x + i * .6, roof + h + .13, z, .117, .27, 1.02, '#c2afa1')
    m.during('winter', () => m.box(x, roof + h + .398, z, 1.74, .137, 1.24, snow))
    m.contact(x, roof + .375, z, 4.2, 3)
  }
  aerial(m, -8.55, -3.42, 3.43)
  aerial(m, 6.94, -5, 3.06)
  m.during('winter', () => {
    let previous: Position = [-13.8, roof + .22, .37]
    for (let j = 1; j <= 70; j++) {
      const x = -13.8 + 27.6 * j / 70
      const y = roof + .22 - .49 * Math.abs(Math.sin(j * Math.PI / 14))
      const point: Position = [x, y, .37]
      m.rod(previous, point, .017, metal)
      previous = point
      const color = ['#ffe981', '#ff7856', '#ffdf97', '#78e4ed', '#ffe990'][j % 5]!
      m.ball(x, y - .084, .37, .066, .092, .066, m.bright(color))
      m.halo(x, y - .084, .42, .81, color)
    }
  })
}

export function building(m: Model) {
  const panes = windows(m.night)
  const panels = concrete()
  const address = sign('17')
  m.box(0, 7.61, -depth / 2, width, 14.06, depth, '#998f89')
  m.box(0, .312, -depth / 2, width + .06, .65, depth + .06, '#6f7376')
  for (const s of [-1, 1]) {
    m.at(s * width / 2, 0, -depth / 2, s * Math.PI / 2, () => {
      for (let j = 0; j < 5; j++) {
        for (let col = -1; col <= 1; col++)
          m.panel(col * depth / 3, 2.05 + j * storey, .041, depth / 3 - .03, 2.77, panels, 0, '#f1dec2')
      }
      if (s === -1) m.panel(0, 7.86, .067, 7.64, 11.46, mural())
      m.panel(-s * 3.45, 2.78, .073, 1.63, .636, address)
    })
  }
  facade(m, true, panels, panes, address)
  m.at(0, 0, -depth, Math.PI, () => facade(m, false, panels, panes, address))
  rooftop(m)
}
