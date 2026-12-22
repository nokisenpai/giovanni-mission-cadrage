import * as T from 'three'
import { paint } from '../shapes.js'
import { gradient, halo, perimeter } from './interior.js'

function sunset(ctx, w, h) {
  const x = 915, horizon = h / 2
  ctx.fillStyle = gradient(ctx, 210, horizon, '#232949', '#5a528d', '#da6590', '#ff955e', '#ffca76')
  ctx.fillRect(0, 0, w, horizon)
  halo(ctx, x, 342, 90, '#ffcb68')
  for (let i = 0; i < 145; i++) {
    ctx.fillStyle = i % 2 ? '#f9997c44' : '#892c6740'
    ctx.beginPath()
    ctx.ellipse(Math.random() * w, 270 + Math.random() * 86, Math.random() * 39, 0.4 + Math.random() * 2, 0, 0, 2 * Math.PI)
    ctx.fill()
  }
  ctx.fillStyle = '#fff6b8'
  ctx.beginPath()
  ctx.arc(x, 344, 13, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = gradient(ctx, horizon, 460, '#d18494', '#536c90', '#1d586c', '#092f50')
  ctx.fillRect(0, horizon, w, h - horizon)
  for (let i = 0; i < 1900; i++) {
    const y = Math.random() * 92
    ctx.fillStyle = '#ffd4984d'
    ctx.fillRect(Math.random() * w, horizon + y, 1 + Math.random() * 11, 0.6)
    if (i > 260) continue
    ctx.fillStyle = '#ffe58c99'
    ctx.fillRect(x - 5 + (Math.random() - 0.5) * (12 + y * 0.6), horizon + y * 0.68, Math.random() * 12, 0.9)
  }
  for (let i = 0; i < 2; i++) {
    for (let u = 0; u < w; u++) {
      const t = u / w * Math.PI * 2
      const hill = (9 + 5 * Math.sin(t * 18 + i * 2) + 1.6 * Math.sin(t * 61) + 0.6 * Math.sin(175 * t))
        * (1 - 0.98 * Math.cos((u - x) * Math.PI / 128 + i * 0.46))
      ctx.fillStyle = i ? '#473756' : '#9a5271'
      ctx.fillRect(u, horizon - hill + i * 6, 1, hill + 1)
      if (i && hill > 9 && Math.random() < 0.25) {
        ctx.fillStyle = '#ffd282'
        ctx.fillRect(u, horizon + 4 - Math.random() * (hill - 8), 1.3, 0.95)
      }
    }
  }
}

function palm(s, x, z, height) {
  const sign = Math.sign(x)
  const tip = x - sign * 0.49
  s.post(x, 0.29, z, 0.39, 0.24, 0.58, 0x98472a, undefined, 12)
  s.post(x, 0.56, z, 0.41, 0.41, 0.095, 0xcc8044, undefined, 12)
  s.tube([[x, 0.5, z], [x - sign * 0.36, height * 0.67, z], [tip, height, z]], 0.103, 0x573129, undefined, 10)
  // Fold each leaf into a narrow ridge with a tapering, split silhouette.
  for (let j = 0; j < 13; j++) {
    const a = j * 2.4, reach = 1.08 + 0.5 * Math.cos(j * 3)
    const verts = [], faces = []
    for (let i = 0; i <= 16; i++) {
      const t = i / 16
      const y = height + (2.12 + Math.sin(j * 5)) * t - 2.48 * t * t
      const width = Math.sin(t * Math.PI) * (i % 2 ? 0.19 : 0.13)
      for (const dir of [-1, 0, 1]) {
        verts.push(t * reach, y - Math.abs(dir) * width * 0.7, dir * width)
      }
      if (!i) continue
      for (let k = 0; k < 2; k++) {
        const n = (i - 1) * 3 + k
        faces.push(n, n + 1, n + 3, n + 1, n + 4, n + 3)
      }
    }
    const leaf = new T.BufferGeometry()
    leaf.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    leaf.setAttribute('uv', new T.BufferAttribute(new Float32Array(verts.length / 3 * 2), 2))
    leaf.setIndex(faces)
    leaf.computeVertexNormals()
    s.add(leaf.rotateY(a), j % 2 ? 0x163f34 : 0x30542b, tip, 0, z)
  }
}

function lantern(s, glow, x, z, y) {
  s.post(x, (y + 3.5) / 2, z, 0.009, 0.009, 3.5 - y, 0x39211b, undefined, 5)
  s.post(x, y, z, 0.106, 0.106, 0.31, 0xffcb71, 'lit', 6)
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3
    s.post(x + Math.sin(a) * 0.106, y, z + Math.cos(a) * 0.106, 0.011, 0.011, 0.33, 0x6a3620, 'metal', 5)
  }
  s.post(x, y + 0.238, z, 0.02, 0.15, 0.172, 0xb3683e, 'metal', 6)
  s.post(x, y - 0.226, z, 0.15, 0.015, 0.15, 0xb3683e, 'metal', 6)
  glow(x, y, z, 1.55)
}

export function terrace({ s, glow, shade }) {
  const sky = new T.MeshBasicMaterial({ map: paint(2048, 736, sunset), side: T.BackSide, fog: false })
  s.add(new T.CylinderGeometry(16, 16, 36, 64, 1, true), 0xffffff, 0, 1.12, 1.5, sky)
  for (const x of [-2.1, 2.1]) s.box(x, 3.55, 1.5, 0.24, 0.17, 14.6, 0x633425)
  perimeter((angle, point, wall) => {
    const [a, b] = point(0, 7.3)
    s.box(a, 0.15, b, 15, 0.3, 0.25, 0xe7d9bb, undefined, angle)
    s.box(a, 0.71, b, 15, 0.115, 0.29, 0xffe6c6, undefined, angle)
    s.box(a, 0.64, b, 15, 0.047, 0.27, 0x196372, undefined, angle)
    s.box(a, 3.57, b, 15, 0.17, 0.21, 0x633425, undefined, angle)
    for (let i = -18; i <= 18; i++) {
      const [x, z] = point(i * 0.4, 7.3)
      s.post(x, 0.47, z, 0.047, 0.096, 0.38, 0xf6daba, undefined, 8)
    }
    for (const side of [-1, 1]) {
      const [x, z] = point(5.52 * side, 7.3)
      s.box(x, 1.78, z, 0.28, 3.56, 0.28, 0xf6dbc4)
      for (let i = 0; i < 2; i++) {
        const [u, v] = point(side * (1.3 + i * 0.46), 7.3)
        lantern(s, glow, u, v, 1.95 + 0.35 * i)
      }
      if (wall % 2 === 0) {
        const z = wall ? 8.16 : -4.81
        palm(s, side * 4.12, z, side < 0 ? 2.27 : 2.47)
        shade(side * 4.12, z, 2.6)
      }
    }
  })
}
