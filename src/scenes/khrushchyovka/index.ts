import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Model } from './model'
import { building } from './building'
import { ground } from './ground'
import { trees } from './trees'
import { weather } from './weather'
import { courtyard } from './courtyard'

function build() {
  const model = new Model()
  building(model)
  courtyard(model)
  for (const season of ['winter', 'summer'] as const) {
    model.during(season, () => {
      ground(model, season === 'winter')
      trees(model, season === 'winter')
    })
  }
  model.finish()
  return model
}

export function createCourtyard(canvas: HTMLCanvasElement, greeting: HTMLElement, onDrag: () => void) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false

  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 180)
  const controls = new OrbitControls(camera, canvas)
  controls.target.set(0, 5.73, 0)
  camera.position.set(-34, 38, 56)
  controls.cursor.copy(controls.target)
  controls.maxTargetRadius = 12
  controls.zoomToCursor = true
  controls.enableDamping = true
  controls.dampingFactor = .085
  controls.minPolarAngle = .35
  controls.maxPolarAngle = Math.PI * .49
  controls.rotateSpeed = .68
  controls.minZoom = .62
  controls.maxZoom = 3.42
  controls.autoRotateSpeed = .8
  controls.update()
  controls.saveState()
  controls.addEventListener('start', onDrag)

  const sky = new T.HemisphereLight()
  const key = new T.DirectionalLight()
  key.position.set(19, 31, 24)
  key.castShadow = true
  key.shadow.mapSize.setScalar(2048)
  Object.assign(key.shadow.camera, { left: -24, right: 24, bottom: -23, top: 28, near: 1, far: 91 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = .035
  key.shadow.bias = -.00018
  key.shadow.radius = 3
  const rim = new T.DirectionalLight()
  rim.position.set(-19, 12, -23)
  const air = weather()
  const model = build()
  scene.add(sky, key, rim, air.points, model.root)
  renderer.shadowMap.needsUpdate = true

  let night = 1
  let winter = true
  let target = 1
  const palette = (day: string, evening: string) => {
    const a = new T.Color(day), b = new T.Color(evening)
    return (value: number) => a.clone().lerp(b, value)
  }
  const sunlight = palette('#ffe6c0', '#abc7ff')
  const skylight = palette('#d8ecff', '#8da5f1')
  const bounce = palette('#ffe3c9', '#978ac7')
  const rimColor = palette('#ffefc8', '#89a9ff')

  function light() {
    sky.color.copy(skylight(night))
    sky.groundColor.copy(bounce(night))
    sky.intensity = 1.57 - .41 * night
    key.color.copy(sunlight(night))
    key.intensity = 2.49 - .44 * night
    rim.color.copy(rimColor(night))
    rim.intensity = .85 + .15 * night
    model.setNight(night)
    air.uniforms.night.value = night
  }
  light()

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    const pixelRatio = Math.min(window.devicePixelRatio, 2, 2350 / Math.max(w, h))
    renderer.setPixelRatio(pixelRatio)
    renderer.setSize(w, h, false)
    air.uniforms.pixelRatio.value = pixelRatio * (w < 620 ? .77 : 1)

    // Projected half-widths of the base and roof in the initial three-quarter view.
    const base = 21.85, roof = 16.7
    const caption = greeting.getBoundingClientRect()
    const stacked = w < 540 || (w <= 940 && h > 580) || h > w
    const bottom = h <= 580 ? 71 : Math.min(164, 113 + h * .045)
    const top = stacked ? caption.bottom + 16 : (w < 790 ? 59 : h * .068)
    const left = caption.right + 12
    const sideFit = stacked ? Infinity : (w * .96 - left) / (base + roof)
    const unit = Math.max(.1, Math.min((h - bottom - top) / 30.6, w * .48 / base, sideFit))
    // Move the framing only when the corner of the roof would overlap the greeting.
    const shift = stacked ? 0 : Math.max(0, left + roof * unit - w / 2)
    const halfHeight = .5 * h / unit
    const offset = .5 * (top - bottom) / unit
    camera.left = (-.5 * w - shift) / unit
    camera.right = (.5 * w - shift) / unit
    camera.top = halfHeight + offset
    camera.bottom = -halfHeight + offset
    camera.updateProjectionMatrix()
  }
  resize()

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const timer = new T.Timer()
  timer.connect(document)
  let dirty = true
  controls.addEventListener('change', () => { dirty = true })
  renderer.setAnimationLoop(now => {
    timer.update(now)
    const dt = Math.min(.08, timer.getDelta())
    if (night !== target) {
      const step = reduceMotion.matches ? 1 : timer.getDelta() * 1.55
      night = T.MathUtils.clamp(target ? night + step : night - step, 0, 1)
      light()
      dirty = true
    }
    controls.update(dt)
    if (!reduceMotion.matches && (winter || night > 0)) {
      air.uniforms.time.value += dt
      dirty = true
    }
    if (dirty) {
      renderer.render(scene, camera)
      dirty = false
    }
  })
  const layout = new ResizeObserver(() => { resize(); dirty = true })
  layout.observe(canvas)
  layout.observe(greeting)

  return {
    setNight(value: boolean) { target = value ? 1 : 0 },
    setWinter(value: boolean) {
      if (winter === value) return
      winter = value
      model.setWinter(value)
      air.setWinter(value)
      renderer.shadowMap.needsUpdate = true
      dirty = true
    },
    setRotating(value: boolean) { controls.autoRotate = value },
    reset() {
      controls.autoRotate = false
      controls.reset()
      dirty = true
    },
    dispose() {
      renderer.setAnimationLoop(null)
      layout.disconnect()
      controls.dispose()
      timer.dispose()
      model.dispose()
      key.shadow.dispose()
      air.dispose()
      renderer.dispose()
    },
  }
}
