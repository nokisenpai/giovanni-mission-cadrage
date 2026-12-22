import * as T from 'three'
import { Shapes, group, paint, shadow } from './shapes.js'

const skin = 0xf1a478, hair = 0x321620, gold = 0xffc15e, ruby = 0xc31034

// Cross sections go from hem to neck, in local metres.
function contour(rings, folds = 0) {
  const mesh = new T.PlaneGeometry(1, 1, 48, rings.length - 1)
  rings.forEach(([y, w, d, offset = 0], row) => {
    for (let i = 0; i <= 48; i++) {
      const a = i * Math.PI / 24
      const r = 1 + folds * Math.cos(12 * a) * (1 - row / rings.length)
      mesh.attributes.position.setXYZ(row * 49 + i, r * w * Math.sin(a), y, r * d * Math.cos(a) + offset)
    }
  })
  mesh.index.array.reverse()
  mesh.computeVertexNormals()
  return mesh
}

function sequins() {
  const map = paint(256, 512, ctx => {
    ctx.fillStyle = '#b3092d'
    ctx.fillRect(0, 0, 256, 512)
    for (let i = 0; i < 9800; i++) {
      ctx.fillStyle = i % 27 === 0 ? '#ffd59f' : i % 3 ? '#ef1c36' : '#84072d'
      ctx.fillRect(Math.random() * 256, Math.random() * 512, 2, 2)
    }
  })
  return new T.MeshPhongMaterial({ map, color: 0xffffff, specular: 0xdb7138, shininess: 33, side: T.DoubleSide })
}

function face(parent) {
  const head = group(parent, 0, 1.53, 0.008)
  const s = new Shapes()
  s.add(contour([
    [0, 0.025, 0.023, 0.058], [0.026, 0.06, 0.056, 0.032],
    [0.086, 0.096, 0.091, 0.009], [0.123, 0.094, 0.095],
    [0.178, 0.091, 0.092], [0.227, 0.058, 0.06], [0.235, 0.01, 0.016]
  ]), skin, 0, 0, 0)
  s.oval(0, 0.091, 0.098, 0.012, 0.025, 0.013, 0xe99366)
  s.oval(0, 0.054, 0.096, 0.03, 0.011, 0.007, 0xc12a44)
  s.oval(0, 0.128, -0.035, 0.12, 0.143, 0.106, hair)
  for (const sign of [-1, 1]) {
    const x = sign * 0.04
    s.oval(x, 0.116, 0.085, 0.024, 0.01, 0.008, 0xffe6c6, undefined, sign * 0.08)
    s.oval(x, 0.116, 0.092, 0.008, 0.009, 0.004, 0x2d0e18)
    s.oval(x, 0.125, 0.09, 0.024, 0.003, 0.004, hair, undefined, sign * 0.1)
    s.oval(x, 0.145, 0.084, 0.023, 0.004, 0.005, hair, undefined, -sign * 0.1)
    for (let j = 0; j < 5; j++) {
      const a = j * 0.37
      const dx = sign * (0.117 * Math.cos(a) + 0.006 * Math.sin(j * 3))
      const z = 0.025 - Math.sin(a) * 0.142
      s.oval(dx, 0.076, z, 0.043, 0.121, 0.049, hair, undefined, sign * 0.13)
      s.oval(dx, -0.013 + 0.019 * Math.cos(j), z, 0.051, 0.048, 0.05, 0x421a21)
    }
    s.oval(0.054 * sign, 0.21, 0.045, 0.079, 0.058, 0.059, hair, undefined, -sign * 0.68)
    s.oval(sign * 0.102, 0.067, 0.067, 0.008, 0.01, 0.008, gold, 'metal')
    s.oval(sign * 0.102, 0.034, 0.066, 0.009, 0.02, 0.009, 0xffdd85, 'lit')
  }
  for (let i = 0; i < 3; i++) {
    s.tube([[0.043, 0.245, 0.052], [-0.015, 0.221 - i * 0.012, 0.087],
      [-0.104, 0.18 - i * 0.015, 0.06], [-0.128, 0.083, 0.05],
      [-0.138, -0.02, 0.031]], 0.022, i === 1 ? 0x50201b : hair)
  }
  s.build(head)
  const mouth = group(head, 0, 0.054, 0.102)
  s.oval(0, 0, 0, 0.023, 0.011, 0.004, 0x460818)
  s.build(mouth)
  return { head, mouth }
}

export function createSinger(scene, map) {
  const root = group(scene)
  shadow(root, map, 0, 0, 2.35)
  shadow(root, map, 0, 0, 1.25)
  const body = group(root)
  const s = new Shapes()
  const fabric = sequins()
  const gown = contour([
    [0.018, 0.368, 0.36, -0.073], [0.125, 0.311, 0.279, -0.053],
    [0.393, 0.219, 0.19, -0.02], [0.554, 0.187, 0.148],
    [0.74, 0.204, 0.146], [0.87, 0.215, 0.15], [0.94, 0.198, 0.137],
    [1.01, 0.17, 0.118], [1.1, 0.145, 0.107],
    [1.23, 0.184, 0.139, 0.011], [1.29, 0.201, 0.157, 0.017],
    [1.33, 0.2, 0.133, 0.015], [1.36, 0.168, 0.111]
  ], 0.065)
  const hem = gown.attributes.position
  const rest = hem.clone()
  body.add(new T.Mesh(gown, fabric))
  s.oval(0, 1.36, 0, 0.217, 0.109, 0.124, skin)
  s.post(0, 1.49, 0, 0.049, 0.078, 0.19, skin)
  for (const sign of [-1, 1]) {
    s.rod([sign * 0.09, 1.32, 0.108], [sign * 0.17, 1.446, 0.017], 0.048, 0.024, ruby)
    s.rod([sign * 0.09, 1.324, -0.092], [sign * 0.17, 1.446, 0.017], 0.04, 0.023, ruby)
  }
  s.tube([[-0.09, 1.45, 0.06], [0, 1.366, 0.132], [0.09, 1.45, 0.06]], 0.005, gold, 'metal')
  s.oval(0, 1.36, 0.14, 0.012, 0.018, 0.01, 0xffeda2, 'lit')
  s.build(body)
  const { head, mouth } = face(body)

  // Microphone arm pivots at the shoulder with the singer's breathing.
  const mic = group(body, -0.19, 1.37, 0)
  s.oval(0, 0, 0, 0.074, 0.073, 0.069, skin)
  s.rod([0, 0, 0], [-0.11, -0.204, 0.175], 0.067, 0.046, skin)
  s.oval(-0.11, -0.204, 0.175, 0.046, 0.047, 0.046, skin)
  s.rod([-0.11, -0.204, 0.175], [0.041, 0.053, 0.224], 0.049, 0.029, skin)
  s.oval(0.055, 0.072, 0.221, 0.048, 0.059, 0.041, skin, undefined, -0.72)
  s.rod([-0.004, 0.008, 0.27], [0.163, 0.207, 0.147], 0.019, 0.027, 0x170d1d)
  s.oval(0.163, 0.207, 0.147, 0.04, 0.043, 0.04, 0x433642, 'metal')
  s.build(mic)

  const arm = group(body, 0.195, 1.37, 0)
  s.oval(0, 0, 0, 0.072, 0.07, 0.069, skin)
  s.rod([0, 0, 0], [0.28, 0, 0], 0.065, 0.042, skin)
  s.oval(0.28, 0, 0, 0.043, 0.043, 0.043, skin)
  s.build(arm)
  const forearm = group(arm, 0.28, 0, 0)
  s.rod([0, 0, 0], [0.255, 0, 0], 0.043, 0.026, skin)
  s.rod([0.214, 0, 0], [0.245, 0, 0], 0.037, 0.036, gold, 'metal')
  s.oval(0.29, 0, 0, 0.062, 0.023, 0.04, skin)
  s.oval(0.304, 0.029, -0.024, 0.039, 0.012, 0.014, skin, undefined, 0.71)
  for (let i = 0; i < 4; i++) s.oval(0.35 - i * 0.003, 0.016, i * 0.017 - 0.022, 0.053 - i * 0.004, 0.01, 0.009, skin, undefined, 0.31)
  s.build(forearm)
  return (time, point) => {
    const beat = point.beat * Math.PI * 2
    const walking = Math.min(1, Math.hypot(point.vx, point.vz))
    root.position.set(point.x, 0, point.z)
    root.rotation.y = point.yaw
    body.position.set(Math.sin(beat / 2) * 0.028, 0.012 * Math.sin(beat), 0)
    for (let i = 0; i < hem.count; i++) {
      const fall = Math.max(0, 1 - rest.getY(i)) ** 2
      hem.setX(i, rest.getX(i) + fall * Math.sin(beat) * (0.025 + walking * 0.094))
      hem.setZ(i, rest.getZ(i) + fall * Math.cos(beat) * walking * 0.11)
    }
    hem.needsUpdate = true
    arm.rotation.z = -0.66 + 0.45 * Math.sin(beat / 4)
    forearm.rotation.z = 0.42 + 0.36 * Math.sin(beat / 4 + 0.7)
    forearm.rotation.y = -0.53 + 0.3 * Math.cos(beat / 2)
    mic.rotation.x = 0.065 * Math.cos(beat / 2)
    head.rotation.z = 0.07 * Math.cos(beat / 2)
    head.rotation.y = 0.19 * Math.sin(time * 1.9)
    mouth.scale.y = 0.75 + 0.56 * Math.sin(beat * 2)
  }
}
