import * as T from 'three'
import { decorate } from './decor.js'
import { glowMap } from './shapes.js'
import { createSinger } from './performer.js'
import { createStageSinger } from './singer.js'
import { bodyYaw } from './dance.js'
import { createPhone } from './intro.js'
import { EYE } from '../framing.js'

export function createStage(canvas, model) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  const camera = new T.PerspectiveCamera(33, 2, 0.035, 30)
  const scene = new T.Scene()
  scene.add(camera)
  scene.background = new T.Color(0x1e101e)
  scene.fog = new T.FogExp2(0x321427, 0.065)
  const ambient = new T.HemisphereLight(0xffe6f4, 0x955674, 0.87)
  const front = new T.DirectionalLight(0xffdfbf, 1.38)
  front.position.set(-2, 5, 3)
  const rim = new T.DirectionalLight(0xff9463, 2.1)
  rim.position.set(2, 2.9, -4)
  const spot = new T.PointLight(0xffdbbd, 10, 5)
  const pool = new T.PointLight(0xff6a38, 14, 6)
  pool.position.set(0, 1.5, -3.58)
  scene.add(ambient, front, rim, spot, pool)
  const map = glowMap()
  const updateDecor = decorate(scene, map, pool)
  const updateSinger = model ? createStageSinger(scene, map, model, renderer) : createSinger(scene, map)
  const updatePhone = createPhone(camera)
  let scale = 1, slowFrames = 0, yaw = 0
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const ratio = Math.min(devicePixelRatio, Math.sqrt(1800000 / (w * h))) * scale
    if (canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio))
      renderer.setDrawingBufferSize(w, h, ratio)
  }
  resize()
  return {
    resize,
    render(player, singer, frame, time, intro, dt) {
      if (dt > 0.038) slowFrames++
      else slowFrames = Math.max(0, slowFrames - 1)
      if (slowFrames >= 24 && scale > 0.68) {
        slowFrames = 0
        scale *= 0.82
        resize()
      }
      camera.position.set(player.x, EYE, player.z)
      camera.rotation.set(-frame.tilt, -player.yaw, 0, 'YXZ')
      camera.fov = frame.fov
      updatePhone(intro, camera.aspect)
      camera.updateProjectionMatrix()
      yaw = bodyYaw(yaw, singer, time, dt)
      singer.yaw = yaw
      spot.position.set(singer.x - 0.6 + Math.sin(yaw) * 1.15, 2.7, singer.z + Math.cos(yaw) * 1.15)
      updateSinger(time, singer, player)
      updateDecor(camera, singer.room, singer.elapsed, frame.preview)
      renderer.render(scene, camera)
    }
  }
}
