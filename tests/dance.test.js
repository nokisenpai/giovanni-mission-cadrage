import test from 'node:test'
import assert from 'node:assert/strict'
import { Bone, Vector3 } from 'three'
import { dance } from '../src/scene/dance.js'
import { danceBeat } from '../src/scene/gestures.js'
import { songs, durationOf } from '../src/setlist.js'
import { performanceAt } from '../src/venue.js'

function rig() {
  const Hips = new Bone(), Skirt = new Bone(), Hem = new Bone()
  Hips.add(Skirt)
  Skirt.position.y = -0.14
  Skirt.add(Hem)
  return { Hips, Skirt, Hem, Chest: new Bone(), LeftArm: new Bone(), LeftHand: new Bone(), LeftForearm: new Bone() }
}

test('live steps follow the edited audio, including the Gigi crossfade', () => {
  assert.equal(danceBeat({ song: 'danser', elapsed: 0.382 }), 0)
  assert.equal(danceBeat({ song: 'danser', elapsed: 0.832 }), 1)
  assert.equal(danceBeat({ beat: 4.25 }), 4.25)
  for (const song of songs) {
    let last = danceBeat({ song: song.id, elapsed: 0 })
    for (let frame = 1; frame <= durationOf(song) * 10; frame++) {
      const current = danceBeat({ song: song.id, elapsed: frame / 10 })
      assert.ok(current > last && current - last < 0.25, song.id)
      last = current
    }
  }
})

test('the dance is restrained on ballads and the dress stays grounded while walking', () => {
  const bones = rig()
  const floor = new Vector3()
  const peak = {}
  for (const song of songs) {
    const duration = durationOf(song)
    peak[song.id] = 0
    for (let frame = 0; frame < duration * 20; frame++) {
      const elapsed = frame / 20
      const pose = { ...performanceAt(elapsed, duration), song: song.id, elapsed, beat: elapsed * song.bpm / 60 }
      dance(bones, pose, { lift: 0.4, drop: 0 })
      const side = Math.abs(bones.Hips.position.x)
      assert.ok(side < 0.06)
      if (elapsed < 3) peak[song.id] = Math.max(peak[song.id], side)
      bones.Hem.localToWorld(floor.set(0, -0.39, 0))
      assert.ok(Math.abs(floor.y) < 0.004)
    }
  }
  assert.ok(peak.danser > 0.035 && peak.danser > peak['vie-en-rose'])
})
