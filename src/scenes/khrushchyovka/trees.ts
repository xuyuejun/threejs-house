import * as T from 'three'
import { Model, type Position, randomSequence } from './model'

const tau = Math.PI * 2
const snow = '#fcffff'

// A skirt of irregular, faceted boughs. Each tier gets a second, slightly raised snow cap.
function boughs() {
  const segments = 28
  const rng = randomSequence(22)
  const points: number[] = []
  const ring = Array.from({ length: segments }, (_, i): Position => {
    const a = i * tau / segments
    const r = (i % 2 ? .881 : 1) * (.93 + .12 * rng())
    return [Math.cos(a) * r, i % 2 ? .058 : -.056 * rng(), Math.sin(a) * r]
  })
  for (let i = 0; i < segments; i++) {
    const a = ring[i]!
    const b = ring[(i + 1) % segments]!
    points.push(...b, ...a, 0, 1, 0, ...a, ...b, 0, .02, 0)
  }
  const shape = new T.BufferGeometry()
  shape.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  shape.computeVertexNormals()
  return shape
}

function star(m: Model, height: number) {
  const outline = new T.Shape()
  for (let j = 0; j < 10; j++) {
    const r = j % 2 ? .238 : .514
    const angle = Math.PI / 2 + j * Math.PI / 5
    const x = Math.cos(angle) * r, y = Math.sin(angle) * r
    if (j === 0) outline.moveTo(x, y)
    else outline.lineTo(x, y)
  }
  outline.closePath()
  const shape = new T.ExtrudeGeometry(outline, { depth: .11, bevelSegments: 1, bevelThickness: .03, bevelSize: .025 })
  m.put(shape, m.bright('#fff4a3'), new T.Matrix4().makeRotationY(-.49).setPosition(0, height, 0))
  m.halo(0, height, .12, 2.87, '#ffaf39')
  m.light(0, height, .25, '#ffae3c', 2.1, 2.4)
}

function pine(m: Model, winter: boolean, shape: T.BufferGeometry, x: number, z: number, h: number, festive = false) {
  const decorated = festive && winter
  m.at(x, 0, z, 0, () => {
    const radius = h * (festive ? .319 : .244)
    m.contact(0, .019, 0, radius * 3.15, radius * 3.15)
    m.rod([0, .016, 0], [0, h * .88, 0], h * .034, '#704438', true)
    const layers = festive ? 6 : 5
    for (let i = 0; i < layers; i++) {
      const progress = i / (layers - 1)
      const base = h * (.14 + .6 * progress)
      const r = radius * (1 - .67 * progress)
      const len = h * (.39 - .13 * progress)
      const matrix = new T.Matrix4().makeRotationY(i * 1.32 + x)
      const needles = ['#124448', '#155350', '#1a6255', '#237256', '#36815b', '#508751']
      m.put(shape, needles[i]!, matrix.clone().scale(new T.Vector3(r, len, r)).setPosition(0, base, 0))
      if (winter) {
        const cap = decorated ? .82 : .95
        m.put(shape, snow, matrix.clone().scale(new T.Vector3(r * cap, len * .92, r * cap))
          .setPosition(0, base + len * (decorated ? .205 : .146), 0))
      }
      if (!decorated) continue
      const count = Math.round(15 * r)
      for (let j = 0; j < count; j++) {
        const a = j * tau / count + i * .65
        const t = r * (.946 + Math.sin(3 * a) * .056)
        const px = Math.cos(a) * t, pz = Math.sin(a) * t
        const y = base + len * (.09 - Math.sin(3 * a) * .07)
        const color = ['#ffe78d', '#ff494c', '#ffcb44', '#7cfff9', '#fffbe7', '#ff7564', '#ffe580'][j % 7]!
        const size = j % 4 ? .085 : .139
        m.ball(px, y, pz, size, size, size, m.bright(color))
        m.halo(px * 1.044, y, pz * 1.044, size * 7.1, color)
      }
    }
    if (!decorated) return
    star(m, h + .52)
    m.light(-.85, 1.35, 1.79, '#ffac31', 9, 5)
    for (let j = 0; j < 7; j++) {
      const angle = .5 + j * .59
      const size = .43 + m.random() * .3
      const color = ['#b52433', '#cb8816', '#b41935', '#008e72'][j % 4]!
      m.at(Math.cos(angle) * 2.21, 0, Math.sin(angle) * 2.21, -angle, () => {
        m.box(0, size * .5, 0, size, size, size, color)
        m.box(0, size * .5, 0, size * .18, size + .04, size + .02, '#ffd870')
        m.box(0, size * .5, 0, size + .02, size + .05, size * .16, '#ffd870')
      })
    }
  })
}

function birch(m: Model, winter: boolean, x: number, z: number, height: number) {
  const rng = randomSequence(Math.floor((x + 34) * (z + 24) * 90))
  const bark = '#554443'
  m.at(x, .012, z, 0, () => {
    m.contact(0, 0, 0, 3.8, 3.8)
    const lean = .33 * rng()
    const trunk = height * .84
    m.rod([0, 0, 0], [lean, trunk, 0], .187, '#dacdc0', true)
    for (let k = 0; k < 17; k++) {
      const t = rng()
      const r = .192 * (1 - t * .44)
      m.box(t * lean, t * trunk, 0, r * 2.01, .04 + rng() * .14, r * 1.75, bark, .08, 6 * rng())
    }
    for (let i = 0; i < 13; i++) {
      const y = (.28 + i * .042) * height
      const len = (.15 + .12 * rng()) * height * (1 - i * .049)
      const a = 2.4 * i + x
      const split: Position = [lean * y / trunk + Math.cos(a) * len * .56, y + height * .091, Math.sin(a) * len * .56]
      m.rod([lean * y / trunk, y, 0], split, .098 - i * .0035, bark, true)
      if (winter && i < 8) {
        m.rod([lean * y / trunk, y + .07, 0], [split[0], split[1] + .052, split[2]], .061, snow, true)
      }
      for (let j = -1; j <= 1; j++) {
        const b = a + j * .65
        const end: Position = [split[0] + Math.cos(b) * len * .57, split[1] + height * (.043 + rng() * .16), split[2] + Math.sin(b) * len * .57]
        m.rod(split, end, .046, bark, true)
        if (winter) {
          const base: Position = [(end[0] + split[0]) / 2, (end[1] + split[1]) / 2, (end[2] + split[2]) / 2]
          m.rod(base, [end[0] + .44 * Math.sin(b), end[1] - .19, end[2] - .43 * Math.cos(b)], .032, bark, true)
        } else {
          const r = height * (.082 + .068 * rng())
          const colors = ['#7eac42', '#96b642', '#94c850', '#609641', '#6fb14a']
          m.ball(...end, r * 1.1, r, r * .98, colors[Math.floor(rng() * 5)]!)
        }
      }
    }
  })
}

export function trees(m: Model, winter: boolean) {
  const shape = boughs()
  pine(m, winter, shape, 10.31, 8.39, 7.96, true)
  pine(m, winter, shape, -15.94, -8.76, 7.38)
  pine(m, winter, shape, -16.12, -5.45, 5.2)
  pine(m, winter, shape, 15.46, -8.59, 8.6)
  pine(m, winter, shape, 16.09, -6.05, 5.46)
  pine(m, winter, shape, 15.45, 8.37, 4.84)
  pine(m, winter, shape, -14.41, 9.86, 4.91)
  pine(m, winter, shape, -12.34, 9.63, 3.16)
  birch(m, winter, -15.75, -.35, 8.42)
  birch(m, winter, -15.14, 7.45, 7.69)
  birch(m, winter, 15.68, -3.72, 9.4)
  birch(m, winter, 14.74, 10.68, 6.69)
  birch(m, winter, -8.9, -10.71, 6.36)
  birch(m, winter, 3.2, -10.67, 8.24)
}
