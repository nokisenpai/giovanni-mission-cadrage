import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const flat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
const light = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
const metal = new T.MeshPhongMaterial({ vertexColors: true, specular: 0xffc481, shininess: 28, side: T.DoubleSide })

export function clearRoom(room, glow) {
  room.traverse(object => {
    object.geometry?.dispose()
    if (object.isInstancedMesh) object.dispose()
    const material = object.material
    if (!material || material === flat || material === light || material === metal) return
    if (material.map !== glow) material.map?.dispose()
    material.dispose()
  })
  room.clear()
}

export function group(parent, x = 0, y = 0, z = 0) {
  const part = new T.Group()
  part.position.set(x, y, z)
  parent.add(part)
  return part
}

// Batch rigid parts by finish, from furniture down to the details on a single hand.
export class Shapes {
  parts = new Map()
  add(geometry, color, x, y, z, finish = flat, rotation) {
    const mat = finish === 'lit' ? light : finish === 'metal' ? metal : finish
    if (rotation) geometry.applyQuaternion(rotation)
    geometry.translate(x, y, z)
    const rgb = new T.Color(color)
    const values = new Float32Array(geometry.attributes.position.count * 3)
    for (let i = 0; i < values.length; i += 3) rgb.toArray(values, i)
    geometry.setAttribute('color', new T.BufferAttribute(values, 3))
    if (!this.parts.has(mat)) this.parts.set(mat, [])
    this.parts.get(mat).push(geometry)
  }
  box(x, y, z, w, h, d, color, finish, yaw = 0) {
    this.add(new T.BoxGeometry(w, h, d).rotateY(yaw), color, x, y, z, finish)
  }
  oval(x, y, z, w, h, d, color, finish, angle = 0, detail = 12) {
    const surface = new T.SphereGeometry(1, detail, Math.ceil(detail * 0.7))
    this.add(surface.scale(w, h, d).rotateZ(angle), color, x, y, z, finish)
  }
  post(x, y, z, top, base, height, color, finish, detail = 20) {
    this.add(new T.CylinderGeometry(top, base, height, detail), color, x, y, z, finish)
  }
  rod(a, b, r1, r2, color, finish) {
    const start = new T.Vector3(...a), end = new T.Vector3(...b)
    const axis = end.clone().sub(start)
    const shape = new T.CylinderGeometry(r2, r1, axis.length(), 10)
    const rotation = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize())
    this.add(shape, color, ...start.lerp(end, 0.5).toArray(), finish, rotation)
  }
  tube(points, radius, color, finish, segments = 20) {
    const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)))
    this.add(new T.TubeGeometry(path, segments, radius, 6), color, 0, 0, 0, finish)
  }
  build(parent) {
    for (const [material, list] of this.parts) parent.add(new T.Mesh(mergeGeometries(list), material))
    this.parts.clear()
  }
}

export function paint(width, height, draw) {
  const surface = document.createElement('canvas')
  surface.width = width
  surface.height = height
  draw(surface.getContext('2d'), width, height)
  const map = new T.CanvasTexture(surface)
  map.colorSpace = T.SRGBColorSpace
  return map
}

export function glowMap() {
  return paint(128, 128, ctx => {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [at, alpha] of [[0, 1], [0.09, 0.68], [0.35, 0.21], [0.7, 0.06], [1, 0]])
      gradient.addColorStop(at, 'rgba(255,255,255,' + alpha + ')')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
  })
}

export function shadow(parent, map, x, z, width) {
  const mesh = new T.Mesh(new T.PlaneGeometry(width, width * 0.65),
    new T.MeshBasicMaterial({ map, color: 0x160614, transparent: true, depthWrite: false }))
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(x, 0.012, z)
  parent.add(mesh)
}
