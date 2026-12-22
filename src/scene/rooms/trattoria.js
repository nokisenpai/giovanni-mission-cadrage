import { arch, gradient, halo, interior, perimeter } from './interior.js'

function wineCellar(ctx, width, height) {
  ctx.fillStyle = '#5c4331'
  ctx.fillRect(0, 0, width, height)
  for (let y = 0; y < height; y += 24) {
    for (let x = y % 48 ? -28 : 0; x < width; x += 56) {
      const hue = 28 + Math.random() * 18
      ctx.fillStyle = 'hsl(25,34%,' + hue + '%)'
      ctx.fillRect(x + 1, y, 52, 22)
      ctx.fillRect(x, y + 3, 54, 16)
      ctx.fillStyle = '#ffcb8b55'
      ctx.fillRect(x + 5, y + 1, 44, 1)
      ctx.fillStyle = '#30161433'
      for (let i = 0; i < 10; i++) ctx.fillRect(x + Math.random() * 48, y + Math.random() * 21, 5, 2)
    }
  }
  for (let x = 128; x < width; x += 256) {
    arch(ctx, x, 367, 88, 560)
    ctx.fillStyle = '#32171a'
    ctx.fill()
    ctx.strokeStyle = '#421f14'
    ctx.lineWidth = 19
    ctx.stroke()
    ctx.setLineDash([17, 2])
    ctx.strokeStyle = '#b06037'
    ctx.lineWidth = 16
    ctx.stroke()
    ctx.setLineDash([])
    for (let j = 0; j < 4; j++) {
      const y = 360 + j * 42
      const w = j ? 78 : 56
      ctx.fillStyle = gradient(ctx, y - 40, y, '#1e0f0d', '#a05023')
      ctx.fillRect(x - w, y - 40, w * 2, 40)
      ctx.fillStyle = '#b46939'
      ctx.fillRect(x - w, y, w * 2, 4)
      for (let k = -w + 5; k < w - 9; k += 13) {
        if (Math.random() < 0.13) continue
        ctx.fillStyle = ['#263125', '#401716', '#16251c'][Math.floor(Math.random() * 3)]
        ctx.fillRect(x + k, y - 22, 9, 22)
        ctx.fillRect(x + k + 3, y - 33, 3, 12)
        ctx.fillStyle = Math.random() < 0.6 ? '#dfbd7d' : '#c26034'
        ctx.fillRect(x + k, y - 16, 9, 8)
        ctx.fillRect(x + k + 3, y - 34, 3, 4)
      }
    }
    halo(ctx, x - 128, 380, 125, '#ffb75966')
  }
}

function garland(s, glow, x, z, width, top) {
  const pos = t => [x + width * (t - 0.5), top - 1.95 * t * (1 - t), z]
  s.tube([0, 0.25, 0.5, 0.75, 1].map(pos), 0.014, 0x251810, undefined, 12)
  for (let i = 1; i < 12; i++) {
    const [u, v] = pos(i / 12)
    s.post(u, v - 0.04, z, 0.02, 0.025, 0.085, 0x231710, undefined, 6)
    s.oval(u, v - 0.12, z, 0.042, 0.061, 0.042, 0xfff1b3, 'lit', 0, 6)
    glow(u, v - 0.12, z, 0.85)
  }
}

export function trattoria({ s, glow }) {
  interior(s, wineCellar, 0x351b12)
  perimeter((angle, point) => {
    for (let i = -2; i <= 2; i++) {
      const [x, z] = point(i * 2.5, 7.3)
      s.box(x, 1.79, z, 0.16, 3.6, 0.24, 0x48251b, undefined, angle)
      const [a, b] = point(i * 2.5, 7.08)
      s.post(a, 1.78, b, 0.055, 0.09, 0.29, 0xffbf5f, 'lit', 8)
      s.post(a, 1.96, b, 0.05, 0.135, 0.105, 0x462315, 'metal', 8)
      glow(a, 1.76, b, 1.85)
    }
  })
  for (const z of [-5.25, -0.75, 3.75, 8.25]) {
    s.box(0, 3.12, z, 15, 0.26, 0.22, 0x411d16)
    for (const x of [-5, 0, 5]) garland(s, glow, x, z, 5, z < -5 ? 2.79 : 3.11)
  }
  for (const x of [-5, -2.5, 0, 2.5, 5]) {
    s.box(x, 3.39, 1.5, 0.24, 0.33, 15, 0x502918)
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 16; i++) {
        const dx = i * 0.072
        s.oval(x + sign * dx, 2.77 - 0.58 * Math.cos(dx * 1.4) + Math.sin(i * 8) * 0.09,
          -5.44, 0.128, 0.058, 0.06, i % 2 ? 0x477028 : 0x25481b, undefined, sign * Math.sin(i), 5)
      }
    }
  }
  s.box(0, 0.44, -5.05, 11.6, 0.88, 0.85, 0x56271c)
  s.box(0, 0.92, -5.05, 11.8, 0.09, 1, 0xb26536)
  s.box(0, 0.83, -4.59, 11.6, 0.032, 0.03, 0xffb258, 'lit')
  for (let i = -11; i <= 11; i++) s.box(i * 0.5, 0.4, -4.61, 0.033, 0.8, 0.05, 0x8c4122)
  for (const x of [-4, -2, 2, 4]) {
    for (const dx of [-0.08, 0.08]) {
      s.post(x + dx, 1.09, -4.84, 0.05, 0.056, 0.25, 0x16341d, 'metal', 8)
      s.post(x + dx, 1.25, -4.84, 0.018, 0.028, 0.1, 0x1d3422, 'metal', 8)
      s.post(x + dx, 1.09, -4.84, 0.054, 0.058, 0.095, 0xf6d593, undefined, 8)
    }
  }
}
