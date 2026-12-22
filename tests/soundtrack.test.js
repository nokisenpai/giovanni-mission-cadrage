import test from 'node:test'
import assert from 'node:assert/strict'
import { createSoundtrack } from '../src/soundtrack.js'
import { songs, gameAudio, durationOf } from '../src/setlist.js'

function setup(t, embedded) {
  const original = globalThis.document
  globalThis.document = { getElementById: id => embedded?.[id] }
  t.after(() => {
    if (original) globalThis.document = original
    else delete globalThis.document
  })
  const plays = [], seeks = []
  const audio = {
    position: 0, muted: false, loads: 0,
    set src(url) { this.url = url; this.position = 0; this.ended = false },
    get currentTime() { return this.position },
    set currentTime(time) { seeks.push(time); this.position = time },
    play() {
      return new Promise((resolve, reject) => plays.push({ resolve, reject, url: this.url }))
    },
    pause() {},
    load() { this.loads++; this.position = 0; this.error = null }
  }
  const music = createSoundtrack(audio)
  music.select(songs[0])
  return { audio, music, plays, seeks }
}

test('cold starts and buffering wait for the real recording without seeking ahead', async t => {
  const { audio, music, plays, seeks } = setup(t)
  for (const song of songs) {
    music.select(song)
    music.play(0)
    const play = plays.at(-1)
    assert.equal(play.url, gameAudio(song))
    assert.equal(music.update(0, 3.37), 0)
    assert.equal(music.buffering, true)
    play.resolve()
    await Promise.resolve()
    audio.position = 0.06
    assert.equal(music.update(0, 0.1), 0.06)
    assert.equal(music.buffering, false)
    assert.equal(music.update(0.06, 1.2), 0.06)
    audio.position = 0.09
    assert.equal(music.update(0.06, 0.2), 0.09)
    audio.ended = true
    assert.equal(music.update(0.09, 0.1), durationOf(song))
    music.pause()
  }
  assert.deepEqual(seeks, [])
})

test('one transient media failure retries the same track and restores the position', async t => {
  const { audio, music, plays, seeks } = setup(t)
  music.play(0)
  plays[0].reject(new Error('Network failed'))
  await Promise.resolve()
  assert.equal(music.update(0, 0.2), 0)
  assert.equal(plays[1].url, plays[0].url)
  plays[1].resolve()
  await Promise.resolve()
  audio.position = 4
  assert.equal(music.update(0, 4), 4)
  music.pause()
  music.play(4)
  audio.error = { code: 2 }
  assert.equal(music.update(4, 0.1), 4)
  assert.deepEqual(seeks, [4])
  audio.error = { code: 2 }
  assert.equal(music.update(4, 0.1), null)
  assert.equal(audio.loads, 2)
})

test('permission failures and timeouts allow manual retry, never an endless loop', async t => {
  const { music, plays } = setup(t)
  music.play(0)
  plays[0].reject(new DOMException('Gesture required', 'NotAllowedError'))
  await Promise.resolve()
  assert.equal(music.update(0, 0.01), null)
  assert.equal(plays.length, 1)
  music.pause()
  music.play(0)
  assert.equal(music.update(0, 13), null)
  music.pause()
  music.play(0)
  assert.equal(plays.length, 3)
  assert.equal(music.update(0, 0.01), 0)
})

test('pause and changing shows invalidate late playback callbacks', async t => {
  const { music, plays, audio } = setup(t)
  music.play(0)
  music.pause()
  music.play(0)
  music.select(songs[1])
  music.play(0)
  plays[0].reject(new Error('Cancelled'))
  plays[1].resolve()
  await Promise.resolve()
  audio.position = 2
  assert.equal(music.update(0, 0.1), 0)
  assert.equal(plays.length, 3)
  plays[2].resolve()
  await Promise.resolve()
  assert.equal(music.update(0, 0.1), 2)
})

test('silent play needs no network and unmuting resumes the embedded track', async t => {
  const src = 'data:audio/mp4;base64,AAAA'
  const { music, plays, seeks, audio } = setup(t, { 'track-vie-en-rose': { textContent: src } })
  assert.equal(music.toggle(), true)
  music.play(0)
  assert.equal(music.update(0, 8), 8)
  assert.equal(plays.length, 0)
  music.pause()
  assert.equal(music.toggle(), false)
  music.play(8)
  assert.equal(plays[0].url, src)
  assert.deepEqual(seeks, [8])
  plays[0].resolve()
  await Promise.resolve()
  audio.position = 8.5
  assert.equal(music.update(8, 1), 8.5)
})
