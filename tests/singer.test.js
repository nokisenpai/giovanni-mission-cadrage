import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { expression } from '../src/scene/gestures.js'
import { headPose } from '../src/scene/head.js'
import { updateEyes } from '../src/scene/eyes.js'
import { Vector3 } from 'three'
import { HEIGHT, newPlayer, performanceAt } from '../src/venue.js'
import { songs, durationOf } from '../src/setlist.js'

const file = readFileSync(new URL('../assets/models/singer-game.glb', import.meta.url))
const end = 20 + file.readUInt32LE(12)
const data = JSON.parse(file.subarray(20, end))
const { attributes } = data.meshes[0].primitives[0]

test('the mobile singer has embedded textures, stage scale and normalized skin weights', () => {
  const positions = data.accessors[attributes.POSITION]
  const weights = data.accessors[attributes.WEIGHTS_0]
  const view = data.bufferViews[weights.bufferView]
  assert.ok(Math.abs(positions.max[1] - positions.min[1] - HEIGHT) < 0.001)
  assert.ok(data.images.every(image => image.bufferView != null && !image.uri))
  assert.equal(positions.count, weights.count)
  assert.equal(weights.componentType, 5126)
  const bones = data.skins[0].joints.map(i => data.nodes[i].name)
  for (const name of ['Hips', 'Chest', 'Head', 'Jaw', 'Skirt', 'Hem', 'RightElbow',
    'LeftArm', 'LeftForearm', 'LeftHand', 'RightArm', 'RightForearm', 'RightHand']) {
    assert.ok(bones.includes(name), name)
  }
  for (let i = 0; i < weights.count; i++) {
    const start = end + 8 + view.byteOffset + weights.byteOffset + i * view.byteStride
    let sum = 0
    for (let k = 0; k < 4; k++) {
      const weight = file.readFloatLE(start + k * 4)
      assert.ok(weight >= 0 && weight <= 1)
      sum += weight
    }
    assert.ok(Math.abs(sum - 1) < 1e-6)
  }
})

test('the free index stays slender and the four curled fingers reach the microphone', () => {
  const positions = data.accessors[attributes.POSITION]
  const view = data.bufferViews[positions.bufferView]
  const start = end + 8 + view.byteOffset + (positions.byteOffset ?? 0)
  const freeIndex = []
  const gaps = [Infinity, Infinity, Infinity, Infinity]
  for (let i = 0; i < positions.count; i++) {
    const offset = start + i * (view.byteStride ?? 12)
    const x = file.readFloatLE(offset) * 1000
    const y = file.readFloatLE(offset + 4) * 1000
    const z = file.readFloatLE(offset + 8) * 1000
    if (x > 830 && x < 850 && z > 59) freeIndex.push(z)
    // Sample the four finger bands around the tapered handle in the rest pose, in mm.
    const finger = Math.floor((z + 8) / 23)
    if (x >= -752 || finger < 0 || finger >= 4) continue
    const handle = 17 + 5 * (z + 74) / 240
    gaps[finger] = Math.min(gaps[finger], Math.hypot(x + 752, y - 1368) - handle)
  }
  const width = Math.max(...freeIndex) - Math.min(...freeIndex)
  assert.ok(width > 12 && width < 21)
  for (const gap of gaps) assert.ok(Math.abs(gap) < 1)
})

test('the animation covers every edit including the final frame', () => {
  for (const song of songs) {
    const end = durationOf(song)
    for (let i = 0; i <= Math.ceil(end * 20); i++) {
      const time = Math.min(end, i / 20)
      const frame = expression(song.id, time, time * song.bpm / 60 * Math.PI * 2)
      for (const value of Object.values(frame)) assert.ok(value >= 0 && value <= 1)
    }
  }
})

test('the microphone lowers and singing stops during the Lambeth Walk break', () => {
  const rest = expression('lambeth-walk', 74, 0)
  assert.equal(rest.drop, 1)
  assert.equal(rest.mouth, 0)
  assert.equal(expression('lambeth-walk', 80, 0).drop, 0)
  assert.equal(expression(undefined, 20, 0).drop, 0)
})

test('head motion stays continuous through edits, missing poses and changes of focus', () => {
  const player = newPlayer()
  for (const song of songs) {
    const duration = durationOf(song)
    let previous
    for (let i = 0; i <= duration * 30; i++) {
      const elapsed = i / 30
      const beat = elapsed * song.bpm / 60
      const point = { ...performanceAt(elapsed, duration), elapsed, beat }
      const pose = headPose(point, expression(song.id, elapsed, beat * Math.PI * 2), 0, player)
      assert.ok(Math.abs(pose.yaw) < 0.5 && Math.abs(pose.pitch) <= 0.2 && Math.abs(pose.roll) <= 0.16)
      if (previous) {
        assert.ok(Math.abs(pose.yaw - previous.yaw) < 0.1, song.id + ' at ' + elapsed)
        assert.ok(Math.abs(pose.pitch - previous.pitch) < 0.06)
        assert.ok(Math.abs(pose.roll - previous.roll) < 0.04)
      }
      previous = pose
    }
  }
})

test('eyes lead a turn and the singer lets Giovanni pass behind her', () => {
  const face = expression(undefined, 0, 0)
  const point = { x: 0, z: 0, elapsed: 0, beat: 2.8 }
  const turn = headPose(point, face, 0, newPlayer())
  assert.ok(turn.glance > turn.yaw && turn.yaw > 0)
  point.beat = 1.5
  assert.ok(headPose(point, face, 0, { x: 2, z: 3 }).yaw > 0.25)
  assert.equal(headPose(point, face, 0, { x: 2, z: -3 }).yaw, 0)
  assert.equal(headPose(point, face, 0, { x: 0.2, z: 0.1 }).yaw, 0)
})

test('the gaze stays inside the lids and a blink closes them completely', () => {
  const eyes = new Vector3()
  const face = { brow: 0.4, squint: 0.2 }
  const pose = { glance: 0.17, pitch: 0.2 }
  let closed = 0, previous
  for (let frame = 0; frame < 60 * 10; frame++) {
    updateEyes(eyes, frame / 60, pose, face)
    assert.ok(eyes.x > 0 && eyes.x < 1.6 && Math.abs(eyes.y) < 0.4)
    assert.ok(eyes.z >= 0 && eyes.z <= 1)
    if (eyes.z === 0 && previous > 0) closed++
    if (previous != null) assert.ok(Math.abs(eyes.z - previous) < 0.45)
    previous = eyes.z
  }
  assert.ok(closed >= 2 && closed <= 3)
})
