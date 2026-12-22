import * as T from 'three'
import { bouquet, candle } from './paris.js'

const gold = 0xc07d3f

function dining(s, glow, x, z, index, theme, id) {
  s.post(x, 0.39, z, 0.7, 0.78, 0.76, theme.cloth)
  s.post(x, 0.78, z, 0.72, 0.72, 0.04, theme.linen)
  if (id === 'vie-en-rose') {
    bouquet(s, x, 0.8, z)
    candle(s, glow, x - 0.27, 0.8, z, 0.24)
  } else {
    s.post(x, 0.92, z, 0.022, 0.05, 0.28, gold, 'metal', 8)
    s.post(x, 1.14, z, 0.087, 0.155, 0.18, theme.shade, 'lit', 12)
    s.oval(x, 1.05, z, 0.077, 0.052, 0.077, 0xffedb5, 'lit', 0, 6)
    glow(x, 1.1, z, 1.35)
  }
  s.post(x + 0.35, 0.93, z - 0.2, 0.047, 0.05, 0.27, 0x182628, undefined, 8)
  s.post(x + 0.35, 1.105, z - 0.2, 0.018, 0.025, 0.1, 0x192528, undefined, 8)
  s.post(x + 0.35, 0.935, z - 0.2, 0.052, 0.052, 0.095, 0xe7be8c, undefined, 8)
  for (const side of [-1, 1]) {
    const px = x + 0.8 * side, pz = z + 0.47
    s.post(x + side * 0.4, 0.81, z + 0.31, 0.15, 0.11, 0.022, 0xf0cdac, undefined, 10)
    s.post(x + side * 0.23, 0.93, z + 0.28, 0.044, 0.012, 0.1, 0x9c515a, 'metal', 8)
    s.post(x + side * 0.23, 0.84, z + 0.28, 0.008, 0.009, 0.09, 0xf4b089, 'metal', 6)
    const skin = index % 3 ? 0xb57554 : 0x874936
    const suit = [0x231b2d, 0x29233e, 0x2a3241, 0x4c2639][(index + side + 1) % 4]
    s.post(px, 0.25, pz, 0.18, 0.23, 0.5, 0x271326, undefined, 8)
    s.oval(px, 0.785, pz, 0.23, 0.38, 0.18, suit, undefined, 0, 8)
    s.oval(px, 0.78, pz + 0.15, 0.245, 0.31, 0.08, theme.cloth, undefined, 0, 8)
    s.oval(px, 1.19, pz - 0.035, 0.112, 0.159, 0.117, skin, undefined, 0, 8)
    s.oval(px, 1.25, pz, 0.121, 0.126, 0.115, index % 2 ? 0x251420 : 0x613326, undefined, 0, 8)
    s.rod([px, 0.99, pz], [px - side * 0.26, 0.825, pz - 0.18], 0.09, 0.055, suit)
  }
}

function column(s, { x, z, radius }, id, tint) {
  const height = id === 'salma' ? 3.55 : 5.57
  s.post(x, height / 2, z, radius, radius, height, tint, undefined, 28)
  const trim = id === 'danser' ? 'lit' : 'metal'
  const color = id === 'salma' ? 0x126077 : id === 'danser' ? 0xd249a4 : gold
  for (const y of [0.08, 0.21, 0.31, 2.55, 2.6, height - 0.1])
    s.post(x, y, z, radius + 0.024, radius + 0.024, y === 0.08 ? 0.16 : 0.034, color, trim)
  if (id === 'salma' || id === 'gigi') return
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6
    s.post(x + radius * Math.sin(a), 1.42, z + radius * Math.cos(a), 0.008, 0.008, 2.18, gold, 'metal', 5)
  }
}

export function furniture({ s, glow, shade, map }, { id, posts, tables }, theme) {
  for (const post of posts) {
    column(s, post, id, theme.column)
    shade(post.x, post.z, 2.5)
  }
  tables.forEach(({ x, z }, i) => {
    dining(s, glow, x, z, i, theme, id)
    shade(x, z, 4.2)
  })
  const reflection = new T.MeshBasicMaterial({
    map, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.64
  })
  for (const sign of [-1, 1]) {
    const color = id === 'danser' && sign < 0 ? 0x197ae6 : theme.pool
    s.add(new T.PlaneGeometry(4.5, 3.5).rotateX(-Math.PI / 2), color, sign * 1.78, 0.006, -2.57, reflection)
  }
}
