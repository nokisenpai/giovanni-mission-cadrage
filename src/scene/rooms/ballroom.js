import * as T from 'three'
import { arch, gradient, halo, interior, panels, perimeter } from './interior.js'

const brass = 0xc98e42

function mirrors(ctx, w, h) {
  ctx.fillStyle = gradient(ctx, 210, 510, '#1b293e', '#235370', '#13344d')
  ctx.fillRect(0, 0, w, h)
  for (let x = 128; x < w; x += 256) {
    ctx.strokeStyle = '#d5a25c'
    ctx.lineWidth = 2
    ctx.strokeRect(x - 109, 72, 218, 402)
    ctx.strokeRect(x - 103, 78, 206, 390)
    for (const y of [146, 329]) {
      arch(ctx, x, y, 80, y + 124)
      ctx.fillStyle = gradient(ctx, y - 79, y + 124, '#253b57', '#6696ab', '#31536b', '#15243c')
      ctx.fill()
      ctx.save()
      ctx.clip()
      ctx.strokeStyle = '#ffefc825'
      for (let i = -4; i < 6; i++) {
        ctx.lineWidth = i % 2 ? 3 : 15
        ctx.beginPath()
        ctx.moveTo(x + i * 36, y - 80)
        ctx.lineTo(x + i * 36 - 123, y + 127)
        ctx.stroke()
      }
      halo(ctx, x, y - 12, 72, '#ffe4a040')
      ctx.restore()
      for (const r of [78, 84, 92]) {
        arch(ctx, x, y, r, y + 48 + r)
        ctx.lineWidth = r === 84 ? 6 : 2
        ctx.strokeStyle = r === 84 ? '#c28e49' : '#f5cb77'
        ctx.stroke()
      }
      ctx.fillStyle = '#d2a566'
      for (const u of [-42, 42]) ctx.fillRect(x + u, y - 65, 2, 189)
      ctx.fillRect(x - 78, y, 156, 2)
      for (let i = 0; i < 5; i++) {
        ctx.beginPath()
        ctx.ellipse(x + (i - 2) * 9, y - 92, 4, 19, (i - 2) * 0.39, 0, 2 * Math.PI)
        ctx.fill()
      }
    }
  }
  panels(ctx, '#142438', '#d2a565')
}

function chandelier(s, glow, x, z, y) {
  s.post(x, (y + 5.57) / 2, z, 0.021, 0.021, 5.57 - y, brass, 'metal', 8)
  for (const [radius, rise] of [[0.59, 0], [0.36, 0.29], [0.095, 0.75]]) {
    s.add(new T.TorusGeometry(radius, 0.028, 6, 24).rotateX(Math.PI / 2), brass, x, y + rise, z, 'metal')
  }
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, dx = Math.cos(a), dz = Math.sin(a)
    const p = (r, h) => [x + dx * r, y + h, z + dz * r]
    s.tube([p(0, -0.37), p(0.39, -0.22), p(0.59, 0), p(0.23, 0.32), p(0.08, 0.76)], 0.013, brass, 'metal', 12)
    s.post(...p(0.59, 0.078), 0.022, 0.03, 0.16, 0xffe6a3, 'lit', 6)
    s.oval(...p(0.59, 0.19), 0.033, 0.069, 0.033, 0xfffeda, 'lit', 0, 6)
    glow(...p(0.59, 0.19), 0.66)
    for (const [r, h] of [[0.58, -0.09], [0.38, -0.26], [0.22, -0.35]]) {
      s.add(new T.SphereGeometry(1, 4, 2).scale(0.037, 0.097, 0.037),
        i % 2 ? 0xfff3cf : 0xb8e6ff, ...p(r, h), 'lit')
    }
  }
  s.oval(x, y - 0.41, z, 0.075, 0.12, 0.075, 0xffeaba, 'lit')
  glow(x, y, z, 2.95)
}

export function ballroom({ s, glow, shade }) {
  interior(s, mirrors, 0x233d55)
  perimeter((angle, point) => {
    const [a, b] = point(0, 7.04)
    s.box(a, 3.13, b, 15, 0.36, 0.89, 0x163754, undefined, angle)
    for (const h of [2.95, 3.04, 3.26, 3.85]) {
      const [x, z] = point(0, 6.61)
      s.box(x, h, z, 15, 0.047, 0.108, brass, 'metal', angle)
    }
    for (let i = -30; i < 30; i++) {
      const [x, z] = point(i / 4, 6.61)
      s.box(x, 3.55, z, 0.032, 0.56, 0.032, brass, 'metal')
    }
    for (let i = -3; i < 3; i++) {
      const [x, z] = point(i * 2.5, 7.06)
      shade(x, z, 2.5)
      s.post(x, 1.49, z, 0.175, 0.211, 2.98, 0xe9c8a4, undefined, 12)
      for (const h of [0.16, 0.34, 2.67, 2.78, 2.9]) s.post(x, h, z, 0.25, 0.25, 0.077, brass, 'metal', 12)
    }
  })
  for (const x of [-1.76, 1.76]) {
    chandelier(s, glow, x, -4.1, 2.09)
    chandelier(s, glow, x, 6.4, 3.05)
  }
}
