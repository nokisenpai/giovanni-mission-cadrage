import { arch, gradient, halo, interior, panels, perimeter } from './interior.js'

function tower(ctx, x) {
  halo(ctx, x, 364, 112, '#ffaf5555')
  ctx.save()
  ctx.translate(x, 444)
  ctx.strokeStyle = '#ffc673'
  ctx.lineWidth = 2
  for (const sign of [-1, 1]) {
    ctx.save()
    ctx.scale(sign, 1)
    ctx.beginPath()
    ctx.moveTo(0, -180)
    ctx.quadraticCurveTo(5, -63, 53, 0)
    ctx.lineTo(32, 0)
    ctx.quadraticCurveTo(25, -44, 0, -44)
    ctx.fillStyle = '#a95537'
    ctx.fill()
    ctx.stroke()
    ctx.lineWidth = 1.4
    for (let i = 0; i < 16; i++) {
      const t = i / 16
      const w = 3 + t ** 2.7 * 45
      ctx.beginPath()
      ctx.moveTo(w, -169 + i * 10)
      ctx.lineTo(w - 3 - 10 * t, -159 + i * 10)
      ctx.stroke()
    }
    ctx.restore()
  }
  ctx.fillStyle = '#fff3b1'
  for (const [y, w] of [[-176, 4], [-82, 18], [-48, 30]]) ctx.fillRect(-w, y, w * 2, 4)
  ctx.fillRect(-1, -190, 2, 14)
  halo(ctx, 0, -182, 17, '#ffdf8a')
  ctx.restore()
}

function windows(ctx, width, height) {
  ctx.fillStyle = gradient(ctx, 180, 453, '#111738', '#414283', '#b75181', '#ee917b')
  ctx.fillRect(0, 0, width, height)
  for (let i = 0; i < 270; i++) {
    ctx.fillStyle = '#ffe8d1ad'
    ctx.fillRect(Math.random() * width, 170 + Math.random() * 230, 1.5, 1.5)
  }
  tower(ctx, 915)
  for (let x = 0; x < width; x += 38) {
    const y = 412 + Math.random() * 36
    ctx.fillStyle = '#241931'
    ctx.fillRect(x, y, 39, 80)
    ctx.fillRect(x + 5, y - 10, 5, 12)
    ctx.fillRect(x + 2, y - 3, 32, 3)
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = Math.random() < 0.6 ? '#ffc06f' : '#69445a'
      ctx.fillRect(x + 5 + i % 4 * 8, y + 6 + Math.floor(i / 4) * 13, 3, 6)
    }
  }
  for (let x = 128; x < width; x += 256) {
    ctx.fillStyle = '#361625'
    ctx.fillRect(x - 128, 0, 256, 246)
    ctx.fillRect(x - 128, 150, 22, 340)
    ctx.fillRect(x + 106, 150, 22, 340)
    arch(ctx, x, 257, 107, 485)
    ctx.lineWidth = 12
    ctx.strokeStyle = '#231322'
    ctx.stroke()
    ctx.strokeStyle = '#cb8d59'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = '#261625'
    ctx.fillRect(x - 106, 241, 212, 7)
    for (const u of [-72, 72]) ctx.fillRect(x + u, 181, 5, 304)
    halo(ctx, x - 118, 353, 115, '#ff6b473d')
  }
  panels(ctx, '#361625', '#9c5940')
}

export function bouquet(s, x, y, z) {
  s.post(x, y + 0.09, z, 0.047, 0.082, 0.18, 0xb0824c, 'metal', 8)
  for (let i = 0; i < 7; i++) {
    const dx = i ? Math.cos(i * 2.4) * 0.11 : 0, dz = Math.sin(i * 2.4) * 0.09
    const h = y + (i ? 0.27 : 0.35)
    s.oval(x + dx, h - 0.06, z + dz, 0.095, 0.038, 0.065, 0x254532, undefined, dx * 3, 5)
    s.oval(x + dx, h, z + dz, 0.073, 0.064, 0.067, i % 2 ? 0xfa6581 : 0xcf1645, undefined, dx * 2, 6)
    s.oval(x + dx, h + 0.027, z + dz + 0.034, 0.036, 0.032, 0.036, 0x940828, undefined, 0, 5)
  }
}

export function candle(s, glow, x, y, z, h) {
  s.post(x, y + h / 2, z, 0.035, 0.035, h, 0xffcb89, 'lit', 8)
  s.oval(x, y + h + 0.049, z, 0.023, 0.055, 0.023, 0xfff6c4, 'lit', 0, 6)
  glow(x, y + h + 0.04, z, 1.08)
}

export function paris({ s, glow, shade }) {
  interior(s, windows, 0x371627, true)
  perimeter((angle, point, wall) => {
    for (let i = -3; i <= 3; i++) {
      const u = i * 2.5
      const [x, z] = point(u, 7.27)
      s.post(x, 1.98, z, 0.23, 0.16, 3.95, 0x740f30, undefined, 12)
      for (const h of [1.32, 1.39, 3.4]) s.post(x, h, z, 0.2, 0.2, 0.04, 0xd69556, 'metal', 12)
      if (i === 3) continue
      const [a, b] = point(u + 1.25, 7.05)
      s.box(a, 0.62, b, 2.4, 0.77, 0.35, 0x76112b, undefined, angle)
      s.box(a, 1, b, 2.4, 0.042, 0.37, 0xc48145, 'metal', angle)
      s.box(a, 0.25, b, 2.4, 0.47, 0.81, 0x420f23, undefined, angle)
    }
    if (wall) return
    for (let i = -3; i < 3; i++) {
      const x = (i + 0.5) * 2.5
      for (const side of [-1, 1]) {
        const edge = x + side * 1.21
        for (let j = 0; j < 3; j++) {
          const y = 2.31 + j * 0.21
          s.tube([[edge, 1.34, -5.73], [edge - side * 0.3, y, -5.63], [x, y + 0.66, -5.64]], 0.14, 0x8d1230)
        }
        s.tube([[edge, 1.36, -5.55], [edge - side * 0.34, 2.26, -5.5], [x, 2.85, -5.5]], 0.016, 0xe9a757, 'metal')
      }
    }
  })
  for (const x of [-4.6, -2.25, 2.25, 4.6]) {
    shade(x, -4.6, 3.65)
    s.post(x, 0.42, -4.6, 0.52, 0.63, 0.84, 0x5d0d24)
    s.post(x, 0.065, -4.6, 0.63, 0.634, 0.025, 0xc48145, 'metal')
    s.post(x, 0.74, -4.6, 0.55, 0.586, 0.26, 0xf2bd9c)
    s.post(x, 0.64, -4.6, 0.585, 0.59, 0.015, 0xc48145, 'metal')
    bouquet(s, x, 0.87, -4.6)
    for (const sign of [-1, 1]) candle(s, glow, x + sign * 0.27, 0.875, -4.6, 0.25 + 0.06 * sign)
  }
}
