import * as T from 'three'
import { Model, painted, randomSequence } from './model'

const W = 36
const D = 25

function landscape(winter: boolean) {
  const rng = randomSequence(42)
  const map = painted(1800, 1250, ctx => {
    ctx.scale(50, 50)
    ctx.translate(W / 2, D / 2)
    ctx.fillStyle = winter ? '#f4f7ff' : '#8fba53'
    ctx.fillRect(-18, -12.5, W, D)
    for (let i = 0; i < 450; i++) {
      ctx.fillStyle = winter ? '#b9d0ed28' : (i % 2 ? '#c7d47459' : '#70a0423a')
      ctx.beginPath()
      ctx.ellipse(rng() * W - 18, rng() * D - 12.5, rng() * .88, rng() * .59, 0, 0, Math.PI * 2)
      ctx.fill()
    }

    function paving(x: number, z: number, w: number, d: number) {
      ctx.fillStyle = winter ? '#d5dfea' : '#d0b99a'
      ctx.fillRect(x, z, w, d)
      ctx.fillStyle = winter ? '#849db028' : '#836b544d'
      for (let i = 0; i < w; i += .78) ctx.fillRect(x + i, z, .024, d)
      for (let i = 0; i < d; i += .78) ctx.fillRect(x, z + i, w, .024)
    }
    paving(-15.1, -10.4, 30.2, 12.34)
    for (const x of [-6.875, 6.875]) paving(x - .83, 0, 1.66, 12.5)
    paving(-14.9, 5.7, 29.8, 1.41)

    ctx.fillStyle = winter ? '#c4d2e1' : '#858080'
    ctx.fillRect(-18, 1.9, W, 3.8)
    for (const z of [2.6, 4.16]) {
      ctx.fillStyle = winter ? '#8797ad32' : '#645f6026'
      for (let i = 0; i < 5; i++) ctx.fillRect(-18, z + rng() * .42, W, .14)
      if (!winter) continue
      for (let x = -18; x < 18; x += .24) ctx.fillRect(x, z + .13, .05, .38)
    }
    if (winter) {
      ctx.fillStyle = '#98a5b687'
      for (const x of [-6.875, 6.875]) {
        for (let i = 0; i < 24; i++) {
          const z = 1.98 + i * .46
          ctx.beginPath()
          ctx.ellipse(x + Math.sin(i * .33) * .35 + (i % 2 ? .15 : -.15), z, .081, .145, .2 * Math.cos(i * .33), 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
    // Soft ambient occlusion where the block meets the ground.
    ctx.shadowBlur = 65
    ctx.shadowColor = '#192944bd'
    ctx.fillStyle = '#353845'
    ctx.fillRect(-13.65, -9.1, 27.3, 9)
    ctx.shadowBlur = 0
    for (let i = 0; i < 56000; i++) {
      ctx.fillStyle = i % 2 ? '#1626380a' : '#fff6eb17'
      ctx.fillRect(rng() * W - 18, rng() * D - 12.5, .023 + .08 * rng(), .024 + .06 * rng())
    }
  })
  return new T.MeshLambertMaterial({ map })
}

export function ground(m: Model, winter: boolean) {
  const snow = '#f4f7ff'
  m.rounded(0, -1.15, 0, W - .5, .47, D - .5, .2, '#313c56')
  m.rounded(0, -.729, 0, W - .08, .68, D - .08, .19, winter ? '#7088a6' : '#987256')
  m.rounded(0, -.32, 0, W, .623, D, .23, winter ? snow : '#869f4b')
  m.panel(0, 0, 0, W - .21, D - .21, landscape(winter), -Math.PI / 2)

  const shadow = new T.MeshBasicMaterial({
    map: painted(768, 600, ctx => {
      ctx.shadowColor = '#02071bd9'
      ctx.shadowBlur = 47
      ctx.fillStyle = '#060c22a8'
      ctx.fillRect(104, 96, 560, 408)
    }),
    transparent: true,
    depthWrite: false,
    opacity: .56,
  })
  m.panel(0, -1.54, 0, 46, 35, shadow, -Math.PI / 2)
  for (const z of [1.87, 5.75]) {
    for (let k = -14; k <= 14; k++) {
      if (Math.abs(Math.abs(k) - 5.5) < 1) continue
      m.box(k * 1.22, .061, z, 1.19, .128, .181, winter ? '#e5eaf1' : '#beb5a2')
    }
  }

  const rng = randomSequence(13)
  function bush(x: number, z: number, size: number) {
    m.contact(x, .01, z, size * 3, size * 2.56)
    m.ball(x, size * .21, z, size, size * .44, size * .72, winter ? '#a9becd' : '#567939')
    m.ball(x, size * .42, z, size * .969, size * .55, size * .683, winter ? snow : '#79a741')
    if (!winter) {
      for (let j = 0; j < 6; j++) {
        const a = j * 2.4
        m.ball(x + Math.cos(a) * size * .6, size * .793, z + Math.sin(a) * size * .47,
          .071, .083, .081, ['#ffe063', '#ffeac3', '#ec4e36'][j % 3]!)
      }
    }
  }
  for (let k = 0; k < 34; k++) {
    const x = (k - 16.5) * .986
    if (Math.abs(Math.abs(x) - 6.875) < 1.64) continue
    bush(x, .69, .436 + .42 * rng())
    if (k % 3 === 0) bush(x, -10.24, .83)
  }
  for (const s of [-1, 1]) {
    for (let k = 0; k < 12; k++) {
      bush(s * (16.65 + rng() * .45), -10.93 + k, .51 + .76 * rng())
      bush(s * (10.27 + rng() * 6.91), 11.61, .306 + .59 * rng())
    }
  }
  if (winter) {
    for (let i = 0; i < 160; i++) {
      const x = (rng() - .5) * 34.83
      if (Math.abs(Math.abs(x) - 6.875) < 1.19) continue
      const z = (i % 2 ? 5.77 : 1.73) + .21 * rng()
      m.ball(x, .026, z, .713, .086 + .199 * rng(), .329, snow)
    }
  } else {
    for (let i = 0; i < 390; i++) {
      const x = (rng() - .5) * 35.1
      const z = 7.38 + rng() * 4.82
      if (Math.abs(Math.abs(x) - 6.875) < 1) continue
      m.rod([x, 0, z], [x + .062, .07 + .17 * rng(), z + .061], .038, i % 2 ? '#c8cd4d' : '#72953e', true)
      if (i % 3 === 0) m.ball(x, .184, z, .072, .064, .071, i % 2 ? '#ffebbd' : '#ffc649')
    }
  }
}
