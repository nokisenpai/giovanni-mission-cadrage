import * as T from 'three'
import { Shapes, paint } from '../shapes.js'
import { halo, interior, perimeter } from './interior.js'

const neon = [0xff379b, 0x47d9ff, 0x9356ff]

function velvet(ctx, w, h) {
  ctx.fillStyle = '#190c22'
  ctx.fillRect(0, 0, w, h)
  for (let x = 0; x < w; x += 32) {
    const fold = ctx.createLinearGradient(x, 0, x + 32, 0)
    fold.addColorStop(0, '#1a0922')
    fold.addColorStop(0.65, '#680d46')
    fold.addColorStop(1, '#1a0922')
    ctx.fillStyle = fold
    ctx.fillRect(x, 0, 32, h)
  }
  for (let x = 0; x <= w; x += 256) {
    halo(ctx, x, 418, 195, x % 512 ? '#fb136c99' : '#1f58ffad')
  }
  for (let i = 0; i < 430; i++) {
    const x = w * Math.random(), y = h * Math.random()
    halo(ctx, x, y, 7, '#c599ef9c')
    ctx.fillStyle = '#ffeff881'
    ctx.fillRect(x - 1, y - 1, 2, 2)
  }
}

function mirrorBall(group, glow) {
  // Vertex colours give each mirror a different reflection without a cube camera.
  const sphere = new T.SphereGeometry(0.38, 36, 20).toNonIndexed()
  const colors = new Float32Array(sphere.attributes.position.count * 3)
  const tint = new T.Color()
  const palette = [0xdbfbff, 0xa640ac, 0x2d1f6c, 0x99deff, 0xffc7fa, 0x4941a4, 0x651e72, 0xffffff]
  for (let i = 0; i < colors.length; i += 18) {
    tint.setHex(palette[Math.floor(Math.random() * palette.length)])
    for (let j = 0; j < 18; j += 3) tint.toArray(colors, i + j)
  }
  sphere.setAttribute('color', new T.BufferAttribute(colors, 3))
  const ball = new T.Mesh(sphere, new T.MeshBasicMaterial({ vertexColors: true }))
  ball.position.set(1.69, 2.11, -4.13)
  group.add(ball)
  glow(1.49, 2.23, -3.78, 1.16, 0xbbedff)
  return ball
}

function beams(group) {
  const map = paint(64, 128, (ctx, w, h) => {
    const fill = ctx.createLinearGradient(0, 0, w, 0)
    for (const [stop, a] of [[0, 0], [0.26, 0.19], [0.5, 0.42], [0.74, 0.19], [1, 0]])
      fill.addColorStop(stop, 'rgba(255,255,255,' + a + ')')
    ctx.fillStyle = fill
    ctx.fillRect(0, 0, w, h)
  })
  const material = new T.MeshBasicMaterial({
    map, vertexColors: true, blending: T.AdditiveBlending, transparent: true, depthWrite: false
  })
  const rig = new T.Group()
  group.add(rig)
  const s = new Shapes()
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const beam = new T.PlaneGeometry()
      const pos = beam.attributes.position
      for (let i = 0; i < 4; i++) {
        const top = i < 2
        const x = sign * (top ? 4.12 : 0.15 + 1.47 * j) + pos.getX(i) * (top ? 0.17 : 1.68)
        pos.setXYZ(i, x, top ? 3.32 : 0.19, -3.8)
      }
      s.add(beam, neon[sign > 0 ? j : 2 - j], 0, 0, 0, material)
    }
  }
  s.build(rig)
  return rig
}

export function disco({ s, glow, group }) {
  interior(s, velvet, 0x200f30)
  perimeter((angle, point, wall) => {
    for (let i = -10; i <= 10; i++) {
      if (!wall && Math.abs(i) < 6) continue
      const [x, z] = point(i * 0.69, 7.24)
      const h = 2.34 + 1.25 * Math.cos(i * 0.77)
      s.box(x, h / 2, z, 0.068, h, 0.05, neon[(10 + i) % 3], 'lit', angle)
    }
  })
  s.box(0, 0.13, -4.88, 12, 0.26, 2.16, 0x160f25)
  for (const y of [0.08, 0.2]) s.box(0, y, -3.79, 12, 0.026, 0.035, y > 0.1 ? neon[0] : neon[1], 'lit')
  for (const [i, radius] of [1.81, 1.95, 2.7, 3.51, 3.65].entries()) {
    s.add(new T.TorusGeometry(radius, 0.031, 6, 48, Math.PI), neon[i % 3], 0, 0.26, -5.42, 'lit')
  }
  for (let i = -10; i <= 10; i++) {
    const a = i * Math.PI / 23
    s.rod([0, 0.28, -5.41], [1.74 * Math.sin(a), 0.28 + 1.74 * Math.cos(a), -5.41],
      0.022, 0.008, 0xf99565, 'metal')
  }
  for (const sign of [-1, 1]) {
    const x = sign < 0 ? -4.15 : 2.78
    s.box(x, 0.98, -4.42, 0.58, 1.44, 0.53, 0x161324)
    for (const y of [0.66, 1.3]) {
      s.add(new T.TorusGeometry(0.214, 0.014, 5, 24), sign > 0 ? neon[0] : neon[1], x, y, -4.13, 'lit')
      s.oval(x, y, -4.14, 0.19, 0.19, 0.04, 0x32284a)
      s.oval(x, y, -4.1, 0.09, 0.09, 0.04, 0x0d0a11)
    }
  }
  s.post(1.69, 4, -4.13, 0.013, 0.013, 3.19, 0xe9b2de, 'metal', 6)
  const ball = mirrorBall(group, glow)
  const rig = beams(group)
  return time => {
    ball.rotation.y = time * 0.61
    rig.position.x = Math.sin(time * 0.76) * 0.83
  }
}
