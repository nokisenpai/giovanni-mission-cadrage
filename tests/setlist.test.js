import test from 'node:test'
import assert from 'node:assert/strict'
import { songs, durationOf } from '../src/setlist.js'
import { INTRO } from '../src/scene/intro.js'
import { showInfo } from '../src/intermission.js'
import { DURATION, performanceAt } from '../src/venue.js'

test('the five shows add obstacles gradually and keep a clear path for the singer', () => {
  assert.deepEqual(songs.map(s => s.id), ['vie-en-rose', 'gigi', 'salma', 'lambeth-walk', 'danser'])
  let tables = 0
  for (const [i, song] of songs.entries()) {
    const duration = durationOf(song) - INTRO
    const { room } = performanceAt(0, duration, song.id)
    assert.equal(room.posts.length, i)
    assert.ok(room.tables.length > tables)
    tables = room.tables.length
    for (let frame = 0; frame < duration * 30; frame++) {
      const { x, z } = performanceAt(frame / 30, duration, song.id)
      for (const item of room.obstacles) {
        assert.ok(Math.hypot(x - item.x, z - item.z) >= item.radius + 0.42, song.id)
      }
    }
  }
})

test('each show leads to the next venue and the final one ends the tour', () => {
  const venues = new Set()
  let id = songs[0].id
  for (const [i, song] of songs.entries()) {
    assert.equal(id, song.id)
    const show = showInfo(id)
    assert.equal(show.number, i + 1)
    assert.equal(show.total, songs.length)
    const { room } = performanceAt(0, durationOf(song), id)
    assert.ok(room.name)
    venues.add(room.name)
    id = show.next
  }
  assert.equal(venues.size, 5)
  assert.equal(id, undefined)
})

test('each edit fits three minutes even with a separate phone introduction', () => {
  assert.equal(new Set(songs.map(song => song.id)).size, songs.length)
  for (const song of songs) {
    const length = durationOf(song)
    assert.ok(length > INTRO && length + INTRO <= 180)
    assert.ok(song.parts.every(([start, end]) => start >= 0 && end - start > (song.crossfade || 0)))
    assert.deepEqual(performanceAt(length, length), performanceAt(DURATION))
  }
})

test('crossfade time counts only once', () => {
  assert.equal(durationOf({ parts: [[0, 5], [30, 40]], crossfade: 0.2 }), 14.8)
})
