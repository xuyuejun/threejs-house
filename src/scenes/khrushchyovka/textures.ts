import * as T from 'three'
import { painted, randomSequence } from './model'

type Context = CanvasRenderingContext2D

function grain(ctx: Context, density: number, alpha: number) {
  const random = randomSequence(71)
  const { width, height } = ctx.canvas
  const pixels = ctx.getImageData(0, 0, width, height)
  const data = pixels.data
  for (let i = 0; i < width * height * density; i++) {
    const offset = Math.floor(random() * (width * height - width - 1)) * 4
    const tint = random() > .45 ? 255 : 37
    for (let k = 0; k < 2; k++) {
      const start = offset + k * width * 4
      for (let c = start; c < start + 8; c++) {
        if (c % 4 !== 3) data[c] = data[c]! * (1 - alpha) + tint * alpha
      }
    }
  }
  ctx.putImageData(pixels, 0, 0)
}

export function concrete() {
  const map = painted(256, 256, ctx => {
    const grad = ctx.createLinearGradient(0, 0, 0, 256)
    grad.addColorStop(0, '#beb9b9')
    grad.addColorStop(.12, '#eeeae6')
    grad.addColorStop(.68, '#faf7f2')
    grad.addColorStop(1, '#e6e0d8')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 256, 256)
    const rng = randomSequence(224)
    for (let i = 0; i < 50; i++) {
      ctx.fillStyle = '#7466520a'
      ctx.fillRect(rng() * 256, 0, rng() * 6, rng() * 120)
    }
    grain(ctx, .16, .14)
    ctx.strokeStyle = '#a79e94'
    ctx.strokeRect(.5, .5, 255, 255)
  })
  return new T.MeshLambertMaterial({ map })
}

function room(index: number, night: boolean) {
  const warm = index < 6 && night
  return painted(128, 128, ctx => {
    const gradient = ctx.createLinearGradient(86, 0, 42, 130)
    if (warm) {
      gradient.addColorStop(0, ['#ff922c', '#f66b22', '#ffb366', '#ffc48e', '#eb7623', '#ffb443'][index]!)
      gradient.addColorStop(.48, ['#fff1a0', '#ffb94a', '#fff6ca', '#fff7df', '#ffcd6a', '#ffe196'][index]!)
      gradient.addColorStop(1, ['#ffaf42', '#ff8719', '#ffca7e', '#ffca69', '#ed912a', '#ffae2e'][index]!)
    } else if (night) {
      gradient.addColorStop(0, '#111833')
      gradient.addColorStop(.5, index % 2 ? '#294466' : '#152944')
      gradient.addColorStop(1, index === 9 ? '#739cc4' : '#3c6289')
    } else {
      gradient.addColorStop(0, '#263b52')
      gradient.addColorStop(.55, index % 3 ? '#74929f' : '#546e79')
      gradient.addColorStop(1, '#afc9cd')
    }
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
    ctx.fillStyle = warm ? '#c7511869' : '#0d213973'
    ctx.fillRect(0, 0, 128, 7)
    if (index % 4 === 1) {
      for (let y = 4; y <= (index % 3 + 1) * 28; y += 5) ctx.fillRect(0, y, 128, 3)
    } else {
      // Soft folds at either edge of each pane.
      for (const side of [-1, 1]) {
        ctx.save()
        ctx.translate(side === 1 ? 0 : 128, 0)
        ctx.scale(side, 1)
        const width = 10 + (index * 7 + side * 5 + 20) % 35
        for (let x = 0; x < width; x += 4) {
          ctx.fillStyle = warm ? (x % 8 ? '#ab321471' : '#ea652f80') : '#c1d2dc48'
          ctx.beginPath()
          ctx.moveTo(x, 0)
          ctx.quadraticCurveTo(x * .4, 74, x * .87, 128)
          ctx.lineTo(x * .87 + 5, 128)
          ctx.quadraticCurveTo(x * .4 + 5, 74, x + 5, 0)
          ctx.fill()
        }
        ctx.restore()
      }
    }
    ctx.fillStyle = warm ? '#682d27a3' : '#0a263c77'
    if (index % 3 === 0) {
      ctx.fillRect(84, 114, 15, 14)
      for (let i = 0; i < 10; i++) {
        ctx.beginPath()
        ctx.ellipse(91 + 10 * Math.sin(i), 107 + 6 * Math.cos(i * 4), 3, 10, Math.sin(i), 0, 2 * Math.PI)
        ctx.fill()
      }
    } else if (index === 4) {
      ctx.fillRect(26, 85, 3, 43)
      ctx.fillRect(17, 72, 21, 16)
    }
    grain(ctx, .025, .06)
  })
}

export function windows(night: T.IUniform<number>) {
  return Array.from({ length: 11 }, (_, index) => new T.ShaderMaterial({
    uniforms: { dayMap: { value: room(index, false) }, eveningMap: { value: room(index, true) }, night },
    vertexShader: `
      varying vec2 coords;
      void main(){
        coords=uv;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform sampler2D dayMap;
      uniform sampler2D eveningMap;
      uniform float night;
      varying vec2 coords;
      void main(){
        gl_FragColor=mix(texture2D(dayMap,coords),texture2D(eveningMap,coords),night);
        #include <colorspace_fragment>
      }`,
  }))
}

export function sign(label: string) {
  const map = painted(256, 100, ctx => {
    ctx.fillStyle = '#184176'
    ctx.fillRect(0, 0, 256, 100)
    ctx.fillStyle = ctx.strokeStyle = '#fff9e8'
    ctx.lineWidth = 4
    ctx.strokeRect(5, 5, 246, 90)
    ctx.fillRect(157, 6, 3, 88)
    ctx.font = 'bold 29px Arial'
    ctx.fillText('ул. МИРА', 12, 61, 136)
    ctx.font = 'bold 65px Arial'
    ctx.fillText(label, 168, 74)
  })
  return new T.MeshLambertMaterial({ map })
}

// A little ceramic space-age mural for the windowless end of the block.
export function mural() {
  const map = painted(512, 768, ctx => {
    function polygon(color: string, ...pairs: [number, number][]) {
      ctx.fillStyle = color
      ctx.beginPath()
      for (const [x, y] of pairs) ctx.lineTo(x, y)
      ctx.closePath()
      ctx.fill()
    }
    function disk(x: number, y: number, radius: number, color: string) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, 2 * Math.PI)
      ctx.fill()
    }
    const ivory = '#ffeba9'
    ctx.fillStyle = '#559598'
    ctx.fillRect(0, 0, 512, 768)
    disk(293, 269, 233, '#25727d')
    disk(293, 269, 199, '#224c66')
    disk(265, 275, 163, '#f5b54e')
    disk(265, 275, 130, '#ea7139')
    disk(265, 275, 106, '#d94a2b')
    polygon('#f39342', [0, 560], [340, 297], [59, 768], [0, 768])
    polygon('#e3542c', [0, 702], [335, 313], [168, 768], [0, 768])
    polygon(ivory, [0, 667], [311, 343], [0, 715])
    ctx.save()
    ctx.translate(318, 260)
    ctx.rotate(.59)
    polygon('#113b54', [-26, 50], [-66, 108], [-46, 23], [0, -72], [46, 23], [66, 108], [26, 50])
    polygon('#e2bb79', [0, -154], [30, -54], [21, 81], [-21, 81], [-30, -54])
    polygon('#fff3cb', [0, -154], [0, 81], [-21, 81], [-30, -54])
    disk(0, -36, 14, '#1d5464')
    ctx.restore()
    for (const [x, y, s] of [[102, 70, 26], [64, 364, 18], [244, 82, 13], [407, 405, 31], [292, 509, 16], [455, 91, 16]] as const) {
      polygon(ivory, [x, y - s * 1.6], [x + 4, y - 5], [x + s, y], [x + 4, y + 5], [x, y + s * 1.6], [x - 4, y + 5], [x - s, y], [x - 4, y - 5])
    }
    disk(466, 973, 406, '#f5b74e')
    disk(466, 973, 380, '#c34d32')
    disk(466, 973, 342, '#153f5d')
    ctx.fillStyle = '#27232e5a'
    for (let i = 0; i < 768; i += 8) {
      ctx.fillRect(i, 0, 1, 768)
      ctx.fillRect(0, i, 512, 1)
    }
    grain(ctx, .26, .22)
  })
  return new T.MeshLambertMaterial({ map })
}
