import { newPlayer, performanceAt, movePlayer } from './venue.js'
import { measure, createScore } from './framing.js'
import { createStage } from './scene/stage.js'
import { loadSinger } from './scene/singer.js'
import { INTRO } from './scene/intro.js'
import { bindControls } from './controls.js'
import { updateFinder } from './finder.js'
import { createSoundtrack } from './soundtrack.js'
import { createSongMenu } from './song-menu.js'
import { createRecords } from './records.js'
import { bindMobileFullscreen } from './fullscreen.js'
import { prepareBill, showInfo } from './intermission.js'
import signature from '../assets/artist-signature.webp'

const get = id => document.getElementById(id)
const player = newPlayer()
const controls = bindControls(player)
const records = createRecords()
const menu = createSongMenu(records.best)
const music = createSoundtrack()
const buffering = get('buffering')
const portrait = matchMedia('(orientation: portrait)')
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
let stage, model, score, previous, request, preview
let time = 0, elapsed = 0, lead, duration, track, mode = 'splash'

function screen(next) {
  mode = next
  for (const id of ['splash', 'home', 'slate', 'break', 'finder', 'results']) get(id).hidden = next !== id
  get('audio').hidden = !['home', 'slate', 'break'].includes(next)
  if (next === 'home') menu.refresh()
}

function begin(intermission = false) {
  if (!menu.canPlay()) return
  track = music.select(menu.song)
  try {
    stage ??= createStage(get('scene'), model)
  } catch (error) {
    console.error(error)
    get('error').hidden = false
    return
  }
  Object.assign(player, newPlayer())
  score = createScore(player)
  time = 0
  elapsed = 0
  lead = reduceMotion.matches ? 0 : INTRO
  duration = track.duration - lead
  preview = prepareBill(track)
  if (!intermission && !portrait.matches) {
    drawFrame(0)
    return resume()
  }
  if (!portrait.matches) preview(stage)
  screen('slate')
}

function resume() {
  if (portrait.matches) return
  music.play(elapsed)
  stage.resize()
  screen(elapsed < lead ? 'intro' : 'finder')
  previous = performance.now()
  request = requestAnimationFrame(tick)
}

function stop(next) {
  cancelAnimationFrame(request)
  music.pause()
  buffering.hidden = true
  controls.reset()
  screen(next)
}

function pause(audioError = false) {
  if (mode !== 'finder' && mode !== 'intro') return
  get('audio-error').hidden = !audioError
  get('resume-label').textContent = audioError ? 'Réessayer' : 'Reprendre'
  stop('break')
}

function tick(now) {
  const delta = Math.max((now - previous) / 1000, 0)
  const dt = Math.min(0.1, delta)
  previous = now
  const last = time
  const position = music.update(elapsed, delta)
  if (position === null) return pause(true)
  if (buffering.hidden === music.buffering) buffering.hidden = !music.buffering
  if (!buffering.hidden) {
    request = requestAnimationFrame(tick)
    return
  }
  elapsed = position
  time = Math.max(0, elapsed - lead)
  if (mode === 'intro' && elapsed >= lead) screen('finder')
  const { singer, frame } = drawFrame(dt)
  if (mode === 'finder') updateFinder(frame, time, score.update(time - last, frame, singer), duration)
  if (elapsed >= track.duration) finish()
  else request = requestAnimationFrame(tick)
}

function drawFrame(dt) {
  const intro = Math.min(INTRO, INTRO - lead + elapsed)
  const singer = performanceAt(time, duration, track.id)
  singer.beat = elapsed * track.bpm / 60
  singer.song = track.id
  singer.elapsed = elapsed
  movePlayer(player, controls.stick, dt, singer)
  const frame = measure(player, singer, innerWidth / innerHeight)
  stage.render(player, singer, frame, time, intro, dt)
  return { singer, frame }
}

function finish() {
  const result = score.result()
  records.submit(track.id, result.total)
  get('score').textContent = result.total + ' / 100'
  for (const stat of ['visibility', 'framing', 'variety']) get(stat).textContent = result[stat] + ' %'
  get('review').textContent = result.total >= 85 ? '« Giovanni, on la passe sur grand écran ! »'
    : result.total >= 60 ? '« Allez, montre-moi le refrain ! »' : '« Elle était belle, cette colonne ? »'
  stop('results')
}

get('continue').onclick = () => screen('home')
get('start').onclick = get('replay').onclick = () => begin()
get('next').onclick = () => {
  menu.select(showInfo(track.id).next)
  begin(true)
}
get('pause').onclick = () => pause()
get('cancel-loading').onclick = () => stop('home')
get('film').onclick = get('resume').onclick = resume
get('quit').onclick = get('back').onclick = get('cancel').onclick = () => screen('home')
get('help').onclick = get('tips').onclick = () => {
  get(mode).hidden = true
  get('guide').hidden = false
  get('audio').hidden = true
}
get('close').onclick = () => {
  get('guide').hidden = true
  screen(mode)
}
get('audio').onclick = () => {
  const muted = music.toggle()
  if (mode === 'break' && !get('audio-error').hidden) {
    get('resume-label').textContent = muted ? 'Jouer sans musique' : 'Réessayer'
  }
  get('audio').querySelector('use').setAttribute('href', muted ? '#muted' : '#sound')
  get('audio').setAttribute('aria-label', muted ? 'Activer la musique' : 'Couper la musique')
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })
window.addEventListener('pagehide', () => pause())
window.addEventListener('resize', () => {
  if (portrait.matches) pause()
  else {
    stage?.resize()
    if (mode === 'slate') preview(stage)
  }
})
bindMobileFullscreen()
screen('splash')
get('signature').src = signature
const artworkReady = get('signature').decode().catch(() => { get('signature').hidden = true })
let lastPercent = -1
loadSinger(({ loaded, total }) => {
  if (!total) return
  const percent = Math.min(100, Math.floor(100 * loaded / total))
  if (lastPercent === percent) return
  lastPercent = percent
  menu.setProgress(percent)
})
  .then(scene => { model = scene })
  .catch(error => console.warn('Using the fallback performer', error))
  .finally(async () => {
    await artworkReady
    menu.setReady()
  })
