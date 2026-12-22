import * as T from 'three'
import { paint } from '../shapes.js'

// Each bay is 2.5 m wide. Bake small architectural details once, then wrap the room.
export function interior(s, draw, ceiling, repeatSides = false) {
  const map = paint(1536, 576, draw)
  const wall = new T.MeshBasicMaterial({ map, vertexColors: true })
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI / 2
    const panel = new T.PlaneGeometry(15, 5.625, repeatSides && i ? 2 : 1)
    if (repeatSides && i) {
      // Only the front window overlooks the Eiffel Tower.
      const uv = panel.attributes.uv
      for (let j = 0; j < uv.count; j++) uv.setX(j, 0.5 - Math.abs(uv.getX(j) - 0.5))
    }
    s.add(panel.rotateY(angle), 0xffffff, -7.5 * Math.sin(angle), 2.8125,
      1.5 - 7.5 * Math.cos(angle), wall)
  }
  s.box(0, 5.6, 1.5, 15, 0.05, 15, ceiling)
}

export function gradient(ctx, top, bottom, ...colors) {
  const fill = ctx.createLinearGradient(0, top, 0, bottom)
  colors.forEach((value, i) => fill.addColorStop(i / (colors.length - 1), value))
  return fill
}

export function halo(ctx, x, y, radius, color) {
  const fill = ctx.createRadialGradient(x, y, 0, x, y, radius)
  fill.addColorStop(0, color)
  fill.addColorStop(1, color.slice(0, 7) + '00')
  ctx.fillStyle = fill
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

export function arch(ctx, x, y, r, base) {
  ctx.beginPath()
  ctx.moveTo(x - r, base)
  ctx.arc(x, y, r, Math.PI, 2 * Math.PI)
  ctx.lineTo(x + r, base)
  ctx.closePath()
}

export function panels(ctx, color, trim) {
  ctx.fillStyle = color
  ctx.fillRect(0, 486, 1536, 90)
  ctx.strokeStyle = trim
  ctx.lineWidth = 2
  for (let x = 0; x < 1536; x += 128) {
    ctx.strokeRect(x + 7, 498, 114, 63)
    ctx.strokeRect(x + 12, 503, 104, 53)
  }
  ctx.fillStyle = trim
  for (const y of [484, 489, 568]) ctx.fillRect(0, y, 1536, 3)
}

// Map a local horizontal coordinate to any of the four edges, facing the dance floor.
export function perimeter(callback) {
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI / 2
    const point = (u, depth) => [u * Math.cos(angle) - depth * Math.sin(angle),
      1.5 - u * Math.sin(angle) - depth * Math.cos(angle)]
    callback(angle, point, i)
  }
}
