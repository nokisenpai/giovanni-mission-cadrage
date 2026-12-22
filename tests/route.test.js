import test from 'node:test'
import assert from 'node:assert/strict'
import { songs, durationOf } from '../src/setlist.js'
import { DURATION, performanceAt } from '../src/venue.js'
import { INTRO } from '../src/scene/intro.js'
import { bodyYaw } from '../src/scene/dance.js'

test('every show circles a table in a continuous loop and reaches the rear of the room', () => {
  for (const { id } of songs) {
    const { path, tables } = performanceAt(0, DURATION, id).room
    assert.ok(path.some(p => p.z > 7), id)
    // A lap closes at the same spot after winding around a single table.
    const lap = path.some((a, i) => path.some((b, j) => {
      if (j <= i + 2 || Math.hypot(a.x - b.x, a.z - b.z) > 0.01) return false
      return tables.some(table => {
        let turn = 0
        for (let k = i; k < j; k++) {
          const p = path[k], q = path[k + 1]
          if (Math.hypot(p.x - table.x, p.z - table.z) > 2) return false
          const delta = Math.atan2(q.z - table.z, q.x - table.x) - Math.atan2(p.z - table.z, p.x - table.x)
          turn += Math.atan2(Math.sin(delta), Math.cos(delta))
        }
        return Math.abs(turn) > 6.28
      })
    }))
    assert.ok(lap, id)
  }
})

test('the last two shows use both side aisles and cross behind the back row', () => {
  for (const { id } of songs.slice(-2)) {
    const { path } = performanceAt(0, DURATION, id).room
    for (const sign of [-1, 1]) {
      assert.ok(path.some(p => sign * p.x > 6 && p.z < 1))
      assert.ok(path.some(p => sign * p.x > 6 && p.z > 6))
    }
    assert.ok(path.some(p => Math.abs(p.x) < 1 && p.z > 7.5))
  }
})

test('steps and turns stay smooth at song tempo and finish facing the audience', () => {
  for (const song of songs) {
    const duration = durationOf(song) - INTRO
    const dt = 1 / 30
    let yaw = 0
    let last = performanceAt(0, duration, song.id)
    for (let i = 1; i <= duration / dt; i++) {
      const t = i * dt
      const p = performanceAt(t, duration, song.id)
      assert.ok(Math.abs(p.x) <= 6.75 && p.z >= -2.95 && p.z <= 7.86)
      const speed = Math.hypot(p.vx, p.vz)
      assert.ok(speed < 1.25, song.id)
      assert.ok(Math.hypot(p.x - last.x - p.vx * dt, p.z - last.z - p.vz * dt) < 0.002)
      const next = bodyYaw(yaw, p, t, dt)
      assert.ok(Math.abs(next - yaw) < 2.21 * dt)
      if (speed > 0.38) assert.ok(p.vx * Math.sin(next) + p.vz * Math.cos(next) > 0)
      yaw = next
      last = p
    }
    assert.ok(Math.cos(yaw) > 0.9)
  }
})
