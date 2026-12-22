import test from 'node:test'
import assert from 'node:assert/strict'
import { createRecords } from '../src/records.js'
import { songs, isUnlocked } from '../src/setlist.js'

test('only finishing the preceding show unlocks the next one, even with a zero score', () => {
  const data = new Map([['giovanni.best', '95']])
  const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) }
  for (const [i, song] of songs.entries()) {
    const records = createRecords(storage)
    for (const [j, candidate] of songs.entries()) {
      assert.equal(isUnlocked(candidate.id, records.best), j <= i)
    }
    records.submit(song.id, 0)
  }
  assert.equal(isUnlocked('missing', createRecords(storage).best), false)
})

test('each show keeps its highest score across reloads without inheriting the global record', () => {
  const data = new Map([['giovanni.best', '98']])
  const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) }
  const records = createRecords(storage)
  for (const [i, song] of songs.entries()) {
    assert.equal(records.best(song.id), undefined)
    records.submit(song.id, 12)
    records.submit(song.id, 96 + i)
    records.submit(song.id, 45)
    assert.equal(records.best(song.id), 96 + i)
  }
  const reloaded = createRecords(storage)
  assert.deepEqual(songs.map(song => reloaded.best(song.id)), [96, 97, 98, 99, 100])
  assert.equal(data.get('giovanni.best'), '98')
})

test('zero is distinct from an unplayed show and scores survive blocked storage within the session', () => {
  const blocked = () => { throw new Error('Storage unavailable') }
  const records = createRecords({ getItem: blocked, setItem: blocked })
  records.submit('gigi', 0)
  assert.equal(records.best('gigi'), 0)
  assert.equal(isUnlocked('salma', records.best), true)
  assert.equal(records.best('salma'), undefined)
  records.submit('gigi', 73)
  records.submit('gigi', 71)
  assert.equal(records.best('gigi'), 73)
})
