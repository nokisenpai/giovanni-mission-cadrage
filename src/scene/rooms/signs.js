import * as T from 'three'
import { Shapes, group, paint } from '../shapes.js'
import { gradient } from './interior.js'

// Leave the centre of the frame open for the performer and the camera guide.
const designs = {
  'vie-en-rose': { x: -2.35, y: 1.94, z: -5.08, hanging: true, colors: ['#68132f', '#240d1b'] },
  gigi: { x: -2.49, y: 1.79, z: -4.97, hanging: true, colors: ['#642f1c', '#30180e'] },
  salma: { x: -2.27, y: 0.87, z: -4.73, colors: ['#155064', '#082436'] },
  'lambeth-walk': { x: -2.28, y: 0.92, z: -5.08, colors: ['#173451', '#101324'] },
  danser: { x: -2.43, y: 1.23, z: -4.13, colors: ['#39133c', '#17082a'] }
}

function panel(image, id, colors) {
  return paint(768, 320, (ctx, w, h) => {
    ctx.fillStyle = gradient(ctx, 0, h, ...colors)
    ctx.fillRect(0, 0, w, h)
    if (id === 'gigi') {
      ctx.fillStyle = '#150d0a52'
      for (let y = 64; y < h; y += 64) ctx.fillRect(0, y, w, 3)
    }
    const neon = id === 'danser'
    ctx.strokeStyle = neon
      ? gradient(ctx, 0, h, '#ff53c8', '#b69bff', '#55deff')
      : gradient(ctx, 0, h, '#fff0bd', '#aa6d2d', '#fbdb93', '#b47c45')
    if (neon) {
      ctx.shadowColor = '#db37fa'
      ctx.shadowBlur = 19
    }
    ctx.lineWidth = 6
    ctx.strokeRect(6, 6, w - 12, h - 12)
    ctx.lineWidth = 2
    ctx.strokeRect(17, 17, w - 34, h - 34)
    ctx.lineWidth = 4
    for (const x of [38, w - 38]) {
      for (const y of [38, h - 38]) {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(Math.PI / 4)
        ctx.strokeRect(-8, -8, 16, 16)
        ctx.restore()
      }
    }
    // Preserve the supplied signature's aspect ratio and transparent flourishes.
    ctx.drawImage(image, 23, -20, w - 46, (w - 46) * image.naturalHeight / image.naturalWidth)
  })
}

export function artistSigns(parent, id) {
  const signs = group(parent)
  const image = document.getElementById('signature')
  if (!image.naturalWidth) return () => {}
  const { x, y, z, hanging, colors } = designs[id]
  const map = panel(image, id, colors)
  map.anisotropy = 2
  const enamel = new T.MeshBasicMaterial({ map, vertexColors: true, fog: false })
  const s = new Shapes()
  const brass = id === 'danser' ? 0x693572 : 0xba8649
  function mount(u, v, depth, rear) {
    const sign = new T.PlaneGeometry(2.52, 1.05)
    if (rear) sign.rotateY(Math.PI)
    s.add(sign, 0xffffff, u, v, depth, enamel)
    const back = depth + (rear ? 0.055 : -0.055)
    s.box(u, v, back, 2.55, 1.08, 0.09, brass, 'metal')
    const anchor = hanging ? 5.57 : 0
    const radius = hanging ? 0.014 : 0.045
    for (const dx of [-0.88, 0.88]) {
      s.post(u + dx, (v + anchor) / 2, back, radius, radius, Math.abs(anchor - v), brass, 'metal', 8)
      if (!hanging) {
        const base = !rear && id === 'danser' ? 0.26 : 0
        s.post(u + dx, base + 0.035, back, 0.09, 0.16, 0.07, brass, 'metal', 12)
      }
    }
  }
  mount(x, y, z, false)
  mount(0, 1.81, 8.44, true)
  s.build(signs)
  let lastAspect
  return (aspect, preview) => {
    signs.visible = !preview
    if (aspect === lastAspect) return
    lastAspect = aspect
    // On tablets, reduce the width around the inner edge next to the finder.
    const size = T.MathUtils.clamp((aspect - 0.4) / 1.4, 0.5, 1)
    signs.scale.set(size, size, 1)
    signs.position.set(-(1 - size), (1 - size) * (hanging ? y : 0), 0)
  }
}
