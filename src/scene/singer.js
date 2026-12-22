import { Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { group, shadow } from './shapes.js'
import { createMicArm } from './microphone.js'
import { updateEyes } from './eyes.js'
import { loadPortrait } from './portrait.js'
import { createFace } from './face.js'
import { headPose } from './head.js'
import { expression } from './gestures.js'
import { dance } from './dance.js'

export async function loadSinger(onProgress) {
  const embedded = document.getElementById('singer-model')
  const url = embedded?.textContent ?? 'assets/models/singer-game.glb'
  const [{ scene }, portrait] = await Promise.all([
    new GLTFLoader().loadAsync(url, onProgress), loadPortrait()
  ])
  scene.userData.portrait = portrait
  embedded?.remove()
  return scene
}

export function createStageSinger(scene, map, model, renderer) {
  const root = group(scene)
  root.add(model)
  shadow(root, map, 0, 0, 2.35)
  shadow(root, map, 0, 0, 1.25)
  const mesh = model.getObjectByName('Singer')
  const bones = Object.fromEntries(mesh.skeleton.bones.map(bone => [bone.name, bone]))
  const { Head, Jaw } = bones
  mesh.material.map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
  mesh.material.color.setRGB(0.82, 0.9, 1)
  mesh.material.emissiveMap = mesh.material.map
  mesh.material.emissive.setRGB(0.21, 0.27, 0.34)
  const moveMic = createMicArm(bones)
  const gaze = new Vector3()
  const moveFace = createFace(mesh, Jaw, model.userData.portrait, gaze)

  return (time, point, player) => {
    const beat = point.beat * Math.PI * 2
    const face = expression(point.song, point.elapsed, beat)
    root.position.set(point.x, 0, point.z)
    root.rotation.y = point.yaw
    dance(bones, point, face)
    const pose = headPose(point, face, root.rotation.y, player)
    Head.rotation.set(pose.pitch, pose.yaw, pose.roll, 'YXZ')
    updateEyes(gaze, point.elapsed, pose, face)
    moveFace(face)
    moveMic(face.drop)
  }
}
