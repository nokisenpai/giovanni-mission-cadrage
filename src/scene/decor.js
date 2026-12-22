import * as T from 'three'
import { Shapes, clearRoom, group } from './shapes.js'
import { floor } from './rooms/floor.js'
import { furniture } from './rooms/furniture.js'
import { paris } from './rooms/paris.js'
import { trattoria } from './rooms/trattoria.js'
import { terrace } from './rooms/terrace.js'
import { ballroom } from './rooms/ballroom.js'
import { disco } from './rooms/disco.js'
import { artistSigns } from './rooms/signs.js'

const themes = {
  'vie-en-rose': {
    build: paris, pool: 0xff6587, fog: 0x371629, halo: 0xff9767,
    cloth: 0x781735, linen: 0xf1d0b2
  },
  gigi: {
    build: trattoria, pool: 0xff782f, fog: 0x331923, halo: 0xffb44e,
    cloth: 0x8e261d, linen: 0xf6d8b5, shade: 0xffb55e, column: 0x855338
  },
  salma: {
    build: terrace, pool: 0xff9a62, fog: 0x6a4258, halo: 0xffa748,
    cloth: 0x205d70, linen: 0xe7d5b9, shade: 0xffc975, column: 0xdfbb96
  },
  'lambeth-walk': {
    build: ballroom, pool: 0x74acff, fog: 0x1d2541, halo: 0xffc978,
    cloth: 0x1b395a, linen: 0xc4995b, shade: 0xffdc9a, column: 0xb99b78
  },
  danser: {
    build: disco, pool: 0xff4397, fog: 0x220e3a, halo: 0xf768b9,
    cloth: 0x42183e, linen: 0x6b3f71, shade: 0xff89bd, column: 0x301332
  }
}

// All bulbs, candles and lanterns share one draw call. Only orientation changes.
function lights(parent, map, halos) {
  const sprites = new T.InstancedMesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({
    map, transparent: true, depthWrite: false, blending: T.AdditiveBlending
  }), halos.length)
  const matrix = new T.Matrix4(), scale = new T.Vector3(), color = new T.Color()
  const facing = new T.Quaternion(0, 0, 0, 0)
  halos.forEach((light, i) => sprites.setColorAt(i, color.setHex(light.tint)))
  parent.add(sprites)
  return camera => {
    if (facing.equals(camera.quaternion)) return
    facing.copy(camera.quaternion)
    halos.forEach(({ x, y, z, size }, i) => {
      matrix.makeRotationFromQuaternion(facing)
      matrix.scale(scale.setScalar(size)).setPosition(x, y, z)
      sprites.setMatrixAt(i, matrix)
    })
    sprites.instanceMatrix.needsUpdate = true
  }
}

function furnish(parent, map, room, theme) {
  const s = new Shapes()
  const halos = []
  function glow(x, y, z, size, tint = theme.halo) { halos.push({ x, y, z, size, tint }) }
  const shadow = new T.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false })
  function shade(x, z, size) {
    s.add(new T.PlaneGeometry(size, size * 0.65).rotateX(-Math.PI / 2), 0x160614, x, 0.012, z, shadow)
  }
  const context = { s, glow, shade, map, group: parent }
  floor(s, room.id)
  const animate = theme.build(context)
  furniture(context, room, theme)
  s.build(parent)
  const layoutSigns = artistSigns(parent, room.id)
  const aim = lights(parent, map, halos)
  return (camera, time, preview) => {
    layoutSigns(camera.aspect, preview)
    aim(camera)
    animate?.(time)
  }
}

export function decorate(scene, map, pool) {
  const fixtures = group(scene)
  let current, update
  return (camera, room, time, preview) => {
    if (room !== current) {
      clearRoom(fixtures, map)
      const theme = themes[room.id]
      update = furnish(fixtures, map, room, theme)
      scene.fog.color.setHex(theme.fog)
      scene.fog.density = room.id === 'salma' ? 0.036 : 0.052
      pool.color.setHex(theme.pool)
      current = room
    }
    update(camera, time, preview)
  }
}
