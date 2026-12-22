import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { newPlayer, movePlayer, HEIGHT, performanceAt, posts, tables, DURATION } from '../src/venue.js'
import { measure, guidance, createScore, EYE } from '../src/framing.js'

const singer = performanceAt(0)
const player = newPlayer()
const good = measure(player, singer, 2)

test('the initial performer fits the height target on phone screens', () => {
  for (const aspect of [4 / 3, 16 / 9, 2, 2.4]) {
    const frame = measure(player, singer, aspect)
    assert.equal(frame.state, 'good')
    assert.equal(frame.size, 0.58)
    assert.equal(guidance(frame, false), 'Bien cadré')
  }
})

test('the fixed 0.75× lens and gauge match the 3D camera at different distances and angles', () => {
  for (const z of [-1, 1.5, 5]) {
    for (const yaw of [0, 0.13, -0.21]) {
      const pose = { ...player, z, yaw }
      const frame = measure(pose, singer, 2)
      const half = Math.tan(frame.fov * Math.PI / 360)
      assert.ok(Math.abs(half * 0.75 - Math.tan(16.5 * Math.PI / 180)) < 1e-8)
      const camera = new PerspectiveCamera(frame.fov, 2, 0.035, 30)
      camera.position.set(pose.x, EYE, pose.z)
      camera.rotation.set(-frame.tilt, -yaw, 0, 'YXZ')
      camera.updateMatrixWorld()
      const project = y => new Vector3(singer.x, y, singer.z).project(camera)
      assert.equal(frame.size, Math.round((project(HEIGHT).y - project(0).y) * 50) / 100)
      assert.ok(Math.abs(frame.offset - project(HEIGHT / 2).x / 2) < 1e-6)
    }
  }
})

test('turn hints work in both directions inside and outside the view and behind the player', () => {
  for (const sign of [-1, 1]) {
    const where = sign > 0 ? /droite/ : /gauche/
    for (const yaw of [0.25, 1.4, Math.PI - 0.1]) {
      const frame = measure({ ...player, yaw: -sign * yaw }, singer, 2)
      assert.equal(frame.state, yaw < 1 ? 'turn' : 'lost')
      assert.equal(frame.direction, sign)
      assert.match(guidance(frame, false), where)
    }
  }
})

test('a column calls for movement, and stepping aside restores the view', () => {
  const subject = { x: 2.1, z: -2 }
  assert.equal(measure({ ...player, x: 2.1 }, subject, 2).state, 'blocked')
  assert.equal(measure({ ...player, x: 1 }, subject, 2).state, 'turn')
  assert.equal(measure({ ...player, x: 2.1 }, { ...subject, z: 1 }, 2).state, 'large')
})

test('the only size hints tell the player which way to walk', () => {
  for (let distance = 1; distance < 10; distance += 0.02) {
    const frame = measure({ ...player, z: singer.z + distance }, singer, 2)
    const expected = frame.size < 0.5 ? 'Avance' : frame.size > 0.7 ? 'Recule' : 'Bien cadré'
    assert.equal(guidance(frame, false), expected)
  }
})

test('the two second visibility allowance is continuous across different causes of loss', () => {
  const score = createScore(player)
  score.update(1, good, singer)
  score.update(1, { state: 'lost' }, singer)
  score.update(2, { state: 'blocked' }, singer)
  assert.deepEqual(score.result(), { visibility: 75, framing: 25, variety: 25, total: 35 })
  score.update(1, good, singer)
  assert.equal(score.update(1, { state: 'lost' }, singer).lost, 1)
  assert.equal(score.result().visibility, 83)
})

test('only shots with both the right size and centring earn full framing points', () => {
  const score = createScore(player)
  score.update(2, good, singer)
  assert.equal(score.result().total, 100)
  score.update(2, { state: 'turn', centered: false, fits: true }, singer)
  score.update(2, { state: 'small', centered: true, fits: false }, singer)
  score.update(4, { state: 'turn', centered: false, fits: false }, singer)
  assert.deepEqual(score.result(), { visibility: 100, framing: 30, variety: 100, total: 65 })
})

test('panning alone misses too many changes in distance to reach 60 on the first show', () => {
  const pose = newPlayer()
  const score = createScore(pose)
  for (let i = 0; i < DURATION * 30; i++) {
    const subject = performanceAt(i / 30, DURATION, 'vie-en-rose')
    pose.yaw = Math.atan2(subject.x - pose.x, pose.z - subject.z)
    score.update(1 / 30, measure(pose, subject, 2), subject)
  }
  const { visibility, total } = score.result()
  assert.equal(visibility, 100)
  assert.ok(total >= 50 && total < 60)
})

test('panning and the singer walking do not earn new angles', () => {
  const pose = newPlayer()
  const score = createScore(pose)
  score.update(10, good, singer)
  pose.yaw = 0.3
  assert.ok(score.update(1, good, performanceAt(25)).stale)
  pose.x = 2.6
  assert.ok(score.update(1, { state: 'blocked' }, singer).stale)
  assert.ok(score.update(1, { state: 'turn', fits: true, centered: false }, singer).stale)
  assert.equal(score.update(1, good, singer).stale, false)
})

test('the performer clears all furniture and columns over the whole song', () => {
  for (let i = 0; i <= DURATION * 30; i++) {
    const point = performanceAt(i / 30)
    for (const obstacle of [...tables, ...posts]) {
      assert.ok(Math.hypot(point.x - obstacle.x, point.z - obstacle.z) >= obstacle.radius + 0.23)
    }
  }
})

test('movement is relative to the camera and stops at furniture', () => {
  const pose = { ...player, z: 2.55, yaw: Math.PI / 2 }
  for (let i = 0; i < 80; i++) movePlayer(pose, { x: 0, y: -1 }, 1 / 30, singer)
  assert.ok(pose.x > 1 && pose.x < 1.2)
  assert.equal(pose.z, 2.55)
})
