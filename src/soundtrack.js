import { durationOf, gameAudio } from './setlist.js'

export function createSoundtrack(audio = new Audio()) {
  audio.preload = 'auto'
  let duration, failure, started, retried, waiting = 0, attempt = 0

  function pause() {
    attempt++
    audio.pause()
    waiting = 0
    started = false
  }

  async function start(time, reload) {
    const id = ++attempt
    started = false
    failure = null
    waiting = 0
    try {
      if (reload) audio.load()
      // Seek only to restore a position after a reload or a silent stretch.
      if (time > 0 && Math.abs(audio.currentTime - time) > 0.1) audio.currentTime = time
      // Call play directly in the button gesture, even if the file is still loading.
      await audio.play()
      if (attempt === id) started = true
    } catch (error) {
      if (attempt === id) failure = error
    }
  }

  return {
    select(song) {
      pause()
      duration = durationOf(song)
      failure = null
      const embedded = document.getElementById('track-' + song.id)
      audio.src = embedded ? embedded.textContent : gameAudio(song)
      return { id: song.id, duration, bpm: song.bpm, title: song.title }
    },
    play(time) {
      retried = false
      if (!audio.muted) start(time, Boolean(audio.error || failure))
    },
    pause,
    get buffering() { return waiting > 0.45 },
    update(time, delta) {
      if (audio.muted) return Math.min(duration, time + delta)
      if (failure || audio.error) {
        // A blocked play needs another user gesture. Retry a media failure once.
        if (retried || failure?.name === 'NotAllowedError') return null
        retried = true
        start(time, true)
        return time
      }
      if (started && audio.ended) return duration
      // The recording drives the show. Buffering must never skip lyrics or cost points.
      const position = started && !audio.seeking ? Math.max(time, audio.currentTime) : time
      waiting = position > time ? 0 : waiting + delta
      if (waiting >= 12) {
        failure = new Error('Audio playback stalled')
        return null
      }
      return Math.min(duration, position)
    },
    toggle() {
      audio.muted = !audio.muted
      return audio.muted
    }
  }
}
