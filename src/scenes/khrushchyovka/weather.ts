import * as T from 'three'
import { randomSequence } from './model'

/** Depth-tested snow in winter, and a handful of fireflies above the grass in summer. */
export function weather() {
  const rng = randomSequence(32)
  const positions = new Float32Array(2400 * 3)
  for (let i = 0; i < positions.length; i++) positions[i] = rng()
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3))

  const uniforms = {
    time: { value: 0 }, winter: { value: true }, night: { value: 1 }, pixelRatio: { value: 1 },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform bool winter;
      uniform float time, pixelRatio, night;
      varying float alpha;
      void main() {
        float seed = fract(position.z * 377.);
        vec3 p;
        if (winter) {
          p = (position - .5) * vec3(86., 52., 66.);
          p.y = mod(p.y - time * (1.32 + seed * 1.26), 52.) - 19.;
          p.x += 1.25 * sin(.61 * time + 47. * seed) + .91 * sin(p.y * .36 + seed * 213.);
          p.z += cos(.92 * time + 50. * seed);
          alpha = .22 + seed * .68;
          gl_PointSize = pixelRatio * (1.28 + 4.1 * seed * seed);
        } else {
          p = vec3(position.x * 32. - 16., position.y * 4. + .3, 7.5 + position.z * 4.5);
          p += vec3(sin(time * .4 + seed * 27.), .24 * cos(time + seed), .4 * sin(time + seed));
          alpha = night * (.54 + .45 * sin(time * 1.91 + seed * 65.));
          gl_PointSize = pixelRatio * (3. + 5. * seed);
        }
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: `
      uniform bool winter;
      varying float alpha;
      void main() {
        float r = length(gl_PointCoord - .5);
        float mask = 1. - smoothstep(.07, .5, r);
        vec3 tint = winter ? vec3(.92, .969, 1.) : vec3(1., .94, .18);
        gl_FragColor = vec4(tint, alpha * mask);
      }`,
  })
  const points = new T.Points(geometry, material)
  points.frustumCulled = false
  points.renderOrder = 3
  return {
    points, uniforms,
    setWinter(winter: boolean) {
      uniforms.winter.value = winter
      geometry.setDrawRange(0, winter ? 2400 : 54)
    },
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
