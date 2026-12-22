import * as T from 'three'
import { group, paint } from './shapes.js'

// Coordinates on the title illustration at 2x, starting at (1150, 470).
// The screen is left open so the singer, lighting and microphone stay live.
function silhouette() {
  const shape = new T.Shape()
  shape.moveTo(52, 748)
  shape.lineTo(129, 608)
  shape.quadraticCurveTo(144, 568, 180, 548)
  shape.bezierCurveTo(180, 464, 179, 388, 184, 353)
  shape.quadraticCurveTo(186, 337, 208, 326)
  shape.bezierCurveTo(208, 276, 225, 279, 251, 257)
  shape.quadraticCurveTo(285, 205, 313, 178)
  shape.lineTo(326, 132)
  shape.bezierCurveTo(331, 110, 347, 116, 365, 102)
  shape.quadraticCurveTo(397, 70, 414, 66)
  shape.lineTo(462, 56)
  shape.quadraticCurveTo(479, 57, 475, 89)
  shape.lineTo(884, 84)
  shape.quadraticCurveTo(869, 49, 888, 45)
  shape.bezierCurveTo(916, 51, 939, 41, 954, 48)
  shape.lineTo(1018, 82)
  shape.quadraticCurveTo(1050, 91, 1054, 119)
  shape.lineTo(1083, 179)
  shape.quadraticCurveTo(1104, 205, 1140, 218)
  shape.bezierCurveTo(1164, 228, 1192, 376, 1253, 476)
  shape.quadraticCurveTo(1289, 472, 1306, 507)
  shape.lineTo(1368, 746)
  shape.lineTo(1156, 746)
  shape.lineTo(1118, 607)
  shape.quadraticCurveTo(1091, 583, 1084, 566)
  shape.bezierCurveTo(992, 548, 976, 487, 933, 463)
  shape.lineTo(833, 437)
  shape.quadraticCurveTo(778, 425, 811, 380)
  shape.lineTo(594, 386)
  shape.bezierCurveTo(636, 418, 562, 446, 527, 470)
  shape.bezierCurveTo(441, 527, 493, 548, 372, 606)
  shape.lineTo(372, 748)
  shape.closePath()
  const screen = new T.Path()
  screen.moveTo(451, 97)
  screen.lineTo(921, 93)
  screen.lineTo(922, 369)
  screen.lineTo(451, 379)
  screen.closePath()
  shape.holes.push(screen)
  return shape
}

function glassMap() {
  return paint(936, 572, ctx => {
    ctx.scale(2, 2)
    const glass = ctx.createLinearGradient(0, 0, 200, 320)
    glass.addColorStop(0, '#fff0d82e')
    glass.addColorStop(0.39, '#fff0d808')
    glass.addColorStop(0.4, '#ffffff00')
    ctx.fillStyle = glass
    ctx.fillRect(0, 0, 468, 286)
    ctx.fillStyle = '#100813b8'
    ctx.beginPath()
    ctx.arc(36, 35, 11, Math.PI / 2, Math.PI * 1.5)
    ctx.arc(72, 35, 11, Math.PI * 1.5, Math.PI * 2.5)
    ctx.fill()
    ctx.fillStyle = '#ff4249'
    ctx.beginPath()
    ctx.arc(37, 35, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'white'
    ctx.font = 'bold 12px sans-serif'
    ctx.fillText('REC', 47, 39)
    ctx.lineWidth = 2
    ctx.strokeStyle = '#fff9eacc'
    for (const x of [-1, 1]) for (const y of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(234 + 63 * x, 143 + 92 * y)
      ctx.lineTo(234 + 63 * x, 143 + 107 * y)
      ctx.lineTo(234 + 48 * x, 143 + 107 * y)
      ctx.stroke()
    }
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(426, 143, 17, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#ff4644'
    ctx.fillRect(419, 136, 14, 14)
  })
}

function surround(width, height) {
  const border = new T.Shape()
  border.moveTo(-width, -height)
  border.lineTo(width, -height)
  border.lineTo(width, height)
  border.lineTo(-width, height)
  border.closePath()
  const hole = new T.Path()
  hole.moveTo(-212, -128)
  hole.lineTo(212, -128)
  hole.quadraticCurveTo(224, -128, 224, -116)
  hole.lineTo(224, 116)
  hole.quadraticCurveTo(224, 128, 212, 128)
  hole.lineTo(-212, 128)
  hole.quadraticCurveTo(-224, 128, -224, 116)
  hole.lineTo(-224, -116)
  hole.quadraticCurveTo(-224, -128, -212, -128)
  border.holes.push(hole)
  return new T.ShapeGeometry(border)
}

export function phoneArtwork(camera) {
  const phone = group(camera)
  // Match the cover preload so the introduction reuses the already decoded image.
  const texture = new T.TextureLoader().setCrossOrigin(undefined).load(document.getElementById('cover').href)
  texture.colorSpace = T.SRGBColorSpace
  const mesh = new T.ShapeGeometry(silhouette())
  const { position, uv } = mesh.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i)
    uv.setXY(i, (1150 + x / 2) / 1860, 1 - (470 + y / 2) / 846)
    // The wrists are closer to the lens than the phone.
    position.setXYZ(i, x - 686, 236 - y, 80 * T.MathUtils.smoothstep(y, 385, 710))
  }
  const material = { fog: false, side: T.DoubleSide, depthTest: false, transparent: true }
  const shade = new T.Mesh(surround(1600, 1200), new T.MeshBasicMaterial({ ...material, color: 0x17091e }))
  const bezel = new T.Mesh(surround(242, 146), new T.MeshBasicMaterial({ ...material, color: 0x0d0911 }))
  shade.renderOrder = 18
  bezel.renderOrder = 19
  phone.add(shade, bezel)
  const hands = new T.Mesh(mesh, new T.MeshBasicMaterial({ ...material, map: texture }))
  hands.renderOrder = 20
  phone.add(hands)
  const glass = new T.Mesh(new T.PlaneGeometry(448, 256),
    new T.MeshBasicMaterial({ ...material, map: glassMap() }))
  glass.renderOrder = 21
  phone.add(glass)
  return { phone, glass, shade }
}
