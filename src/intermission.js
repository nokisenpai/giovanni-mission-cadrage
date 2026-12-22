import { songs } from './setlist.js'
import { performanceAt, newPlayer } from './venue.js'
import { measure } from './framing.js'
import { INTRO } from './scene/intro.js'

export function showInfo(id) {
  const index = songs.findIndex(song => song.id === id)
  return { number: index + 1, total: songs.length, next: songs[index + 1]?.id }
}

export function prepareBill(track) {
  const get = id => document.getElementById(id)
  const { number, total, next } = showInfo(track.id)
  const singer = performanceAt(0, track.duration, track.id)
  Object.assign(singer, { beat: 0, song: track.id, elapsed: 0 })
  get('title').textContent = track.title
  get('number').textContent = 'Prestation ' + number + ' / ' + total
  get('venue').textContent = singer.room.name
  get('steps').replaceChildren(...songs.map((song, i) => {
    const diamond = document.createElement('i')
    if (i + 1 <= number) diamond.className = 'filled'
    if (song.id === track.id) diamond.classList.add('current')
    return diamond
  }))
  get('next').hidden = !next
  get('ending').textContent = next ? 'Fin de la prestation' : 'Fin du spectacle'
  get('replay').className = next ? 'link' : 'primary'

  // Render a still only on entry or resize. The live camera keeps its own pose.
  return stage => {
    const camera = newPlayer()
    const aspect = innerWidth / innerHeight
    const frame = measure(camera, singer, aspect)
    camera.yaw = -Math.atan(0.37 * aspect * Math.tan(frame.fov * Math.PI / 360))
    frame.tilt -= 0.035
    frame.preview = true
    stage.render(camera, singer, frame, 0, INTRO, 0)
  }
}
