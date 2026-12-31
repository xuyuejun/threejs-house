import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export type Position = [number, number, number]
type Paint = string | T.Material

export function randomSequence(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function painted(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d', { willReadFrequently: true })!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

const shade = () => new T.MeshBasicMaterial({
  map: painted(128, 128, ctx => {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, '#142039cc')
    gradient.addColorStop(.48, '#14203964')
    gradient.addColorStop(1, '#14203900')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
  }),
  transparent: true,
  depthWrite: false,
})

function glows(night: T.IUniform<number>) {
  return new T.ShaderMaterial({
    uniforms: { night },
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      varying vec2 coords;
      varying vec3 tint;
      void main(){
        vec4 center = modelViewMatrix * instanceMatrix[3];
        // Orient the quad to the camera, retaining its diameter in world units.
        center.xy += position.xy * length(instanceMatrix[0].xyz);
        gl_Position = projectionMatrix * center;
        coords = 2. * uv - 1.;
        tint = instanceColor;
      }`,
    fragmentShader: `
      varying vec2 coords;
      varying vec3 tint;
      uniform float night;
      void main(){
        float r = length(coords);
        float fade = pow(max(0., 1. - r), 2.5);
        gl_FragColor = vec4(tint, fade * (.09 + .91 * night));
        #include <colorspace_fragment>
      }`,
  })
}

type Batch = {
  layer: T.Group
  geometry: T.BufferGeometry
  material: T.Material
  transforms: T.Matrix4[]
  colors: T.Color[]
}

/** The static model is authored in local coordinates, then batched by geometry and material. */
export class Model {
  readonly root = new T.Group()
  readonly random = randomSequence(74)
  readonly night = { value: 1 }
  private readonly seasons = { winter: new T.Group(), summer: new T.Group() }
  private layer = this.root
  private readonly cube = new T.BoxGeometry()
  private readonly plane = new T.PlaneGeometry()
  private readonly sphere = new T.IcosahedronGeometry(1, 1)
  private readonly cylinder = new T.CylinderGeometry(1, 1, 1, 8)
  private readonly tapered = new T.CylinderGeometry(.56, 1, 1, 7)
  private readonly diffuse = new T.MeshLambertMaterial()
  private readonly glow = glows(this.night)
  private readonly ambientShadow = shade()
  private readonly batches = new Map<string, Batch>()
  private readonly bulbs = new Map<string, T.MeshBasicMaterial>()
  private readonly lamps: { source: T.PointLight; intensity: number; layer: T.Group }[] = []
  private frame = new T.Matrix4()

  constructor() {
    this.root.add(this.seasons.winter, this.seasons.summer)
    this.seasons.summer.visible = false
  }

  // Only season-specific objects go in the two switchable layers.
  during(season: 'winter' | 'summer', build: () => void) {
    const parent = this.layer
    this.layer = this.seasons[season]
    build()
    this.layer = parent
  }

  setWinter(winter: boolean) {
    this.seasons.winter.visible = winter
    this.seasons.summer.visible = !winter
    this.setNight(this.night.value)
  }

  at(x: number, y: number, z: number, yaw: number, build: () => void) {
    const parent = this.frame
    this.frame = parent.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    build()
    this.frame = parent
  }

  put(geometry: T.BufferGeometry, paint: Paint, matrix: T.Matrix4, tint = '#ffffff') {
    const material = typeof paint === 'string' ? this.diffuse : paint
    const key = this.layer.id + ':' + geometry.id + ':' + material.id
    let batch = this.batches.get(key)
    if (!batch) {
      batch = { layer: this.layer, geometry, material, transforms: [], colors: [] }
      this.batches.set(key, batch)
    }
    batch.transforms.push(matrix.premultiply(this.frame))
    batch.colors.push(new T.Color(typeof paint === 'string' ? paint : tint))
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, paint: Paint, rx = 0, ry = 0, rz = 0) {
    const matrix = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz))
    this.put(this.cube, paint, matrix.scale(new T.Vector3(w, h, d)).setPosition(x, y, z))
  }

  rounded(x: number, y: number, z: number, w: number, h: number, d: number, r: number, paint: Paint) {
    this.put(new RoundedBoxGeometry(w, h, d, 2, r), paint, new T.Matrix4().makeTranslation(x, y, z))
  }

  panel(x: number, y: number, z: number, w: number, h: number, paint: Paint, tilt = 0, tint?: string) {
    this.put(this.plane, paint, new T.Matrix4().makeRotationX(tilt)
      .scale(new T.Vector3(w, h, 1)).setPosition(x, y, z), tint)
  }

  ball(x: number, y: number, z: number, rx: number, ry: number, rz: number, paint: Paint) {
    this.put(this.sphere, paint, new T.Matrix4().makeScale(rx, ry, rz).setPosition(x, y, z))
  }

  rod(a: Position, b: Position, radius: number, paint: Paint, taper = false) {
    const start = new T.Vector3(...a)
    const delta = new T.Vector3(...b).sub(start)
    const scale = new T.Vector3(radius, delta.length(), radius)
    const center = start.addScaledVector(delta, .5)
    const rotation = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize())
    this.put(taper ? this.tapered : this.cylinder, paint, new T.Matrix4().compose(center, rotation, scale))
  }

  contact(x: number, y: number, z: number, width: number, depth: number) {
    this.panel(x, y, z, width, depth, this.ambientShadow, -Math.PI / 2)
  }

  bright(color: string) {
    if (!this.bulbs.has(color)) this.bulbs.set(color, new T.MeshBasicMaterial({ color }))
    return this.bulbs.get(color)!
  }

  halo(x: number, y: number, z: number, size: number, color: string) {
    this.panel(x, y, z, size, size, this.glow, 0, color)
  }

  light(x: number, y: number, z: number, color: string, intensity: number, radius: number) {
    const source = new T.PointLight(color, intensity, radius)
    source.position.set(x, y, z).applyMatrix4(this.frame)
    // Keep the number of lights stable so a season change reuses the same WebGL programs.
    this.root.add(source)
    this.lamps.push({ source, intensity, layer: this.layer })
  }

  setNight(value: number) {
    this.night.value = value
    this.lamps.forEach(({ source, intensity, layer }) => { source.intensity = layer.visible ? value * intensity : 0 })
    this.bulbs.forEach((mat, color) => mat.color.set(color).multiplyScalar(.72 + .28 * value))
  }

  finish() {
    for (const { layer, geometry, material, transforms, colors } of this.batches.values()) {
      const mesh = new T.InstancedMesh(geometry, material, transforms.length)
      transforms.forEach((transform, i) => {
        mesh.setMatrixAt(i, transform)
        mesh.setColorAt(i, colors[i]!)
      })
      mesh.castShadow = material instanceof T.MeshLambertMaterial && geometry !== this.plane
      mesh.receiveShadow = material instanceof T.MeshLambertMaterial
      if (material === this.glow) mesh.renderOrder = 2
      layer.add(mesh)
    }
    this.batches.clear()
  }

  dispose() {
    const materials = new Set<T.Material>()
    const geometries = new Set<T.BufferGeometry>()
    this.root.traverse(obj => {
      if (obj instanceof T.InstancedMesh) obj.dispose()
      if (obj instanceof T.Mesh || obj instanceof T.Points) {
        materials.add(obj.material)
        geometries.add(obj.geometry)
      }
    })
    for (const mat of materials) {
      if ('map' in mat && mat.map instanceof T.Texture) mat.map.dispose()
      if (mat instanceof T.ShaderMaterial) {
        for (const uniform of Object.values(mat.uniforms)) {
          if (uniform.value instanceof T.Texture) uniform.value.dispose()
        }
      }
      mat.dispose()
    }
    for (const geometry of geometries) geometry.dispose()
    this.root.removeFromParent()
  }
}
