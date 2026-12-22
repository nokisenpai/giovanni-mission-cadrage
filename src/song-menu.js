import { songs, durationOf, isUnlocked } from './setlist.js'
import { rooms } from './levels.js'
import poster from '../assets/giovanni-splash.webp'
import paris from '../assets/venues/vie-en-rose.webp'
import trattoria from '../assets/venues/gigi.webp'
import terrace from '../assets/venues/salma.webp'
import ballroom from '../assets/venues/lambeth-walk.webp'
import disco from '../assets/venues/danser.webp'

const views = { 'vie-en-rose': paris, gigi: trattoria, salma: terrace, 'lambeth-walk': ballroom, danser: disco }

function row(song, index) {
  const seconds = Math.round(durationOf(song))
  const label = document.createElement('label')
  const radio = document.createElement('input')
  radio.type = 'radio'
  radio.name = 'song'
  radio.value = song.id
  const number = document.createElement('span')
  number.textContent = String(index + 1).padStart(2, '0')
  const title = document.createElement('strong')
  title.textContent = song.title
  const length = document.createElement('time')
  length.dateTime = 'PT' + seconds + 'S'
  length.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
  const line = document.createElement('span')
  line.className = 'track'
  const lock = document.querySelector('#start .lock').cloneNode(true)
  line.append(number, title, lock, length)
  label.append(radio, line)
  return label
}

export function createSongMenu(getBest) {
  const list = document.getElementById('song')
  const scenery = document.getElementById('scenery')
  const venue = document.getElementById('location')
  const best = document.getElementById('best')
  const start = document.getElementById('start')
  const startLabel = start.querySelector('span')
  document.getElementById('poster').src = poster
  list.replaceChildren(...songs.map(row))
  const choices = list.querySelectorAll('input')
  let selected, pending, ready = false, loading = 'Chargement…'

  async function showVenue(id) {
    const image = new Image()
    pending = image
    image.alt = ''
    image.src = views[id]
    // Keep one opaque background on screen and ignore late decodes after another tap.
    try { await image.decode() } catch { return }
    if (image === pending) scenery.replaceChildren(image)
  }

  function canPlay() {
    return ready && isUnlocked(selected.id, getBest)
  }

  function updateStart() {
    const locked = !isUnlocked(selected.id, getBest)
    start.disabled = locked || !ready
    start.classList.toggle('locked', locked)
    startLabel.textContent = locked ? 'Termine la prestation ' + songs.indexOf(selected) : ready ? 'Jouer' : loading
  }

  function refresh() {
    choices.forEach((radio, i) => {
      const locked = !isUnlocked(radio.value, getBest)
      radio.parentElement.classList.toggle('locked', locked)
      radio.setAttribute('aria-label', songs[i].title + (locked ? ', verrouillée' : ''))
    })
    best.textContent = 'Record personnel · ' + (getBest(selected.id) ?? '—') + ' / 100'
    updateStart()
  }

  function select(id) {
    const index = songs.findIndex(song => song.id === id)
    if (index < 0) return
    selected = songs[index]
    choices[index].checked = true
    venue.textContent = rooms[id].name
    refresh()
    showVenue(id)
  }
  list.addEventListener('change', event => select(event.target.value))
  select(songs[0].id)
  return {
    select, refresh, canPlay,
    get song() { return selected },
    setProgress(percent) {
      loading = percent < 100 ? 'Chargement ' + percent + ' %' : 'Préparation…'
      start.style.setProperty('--loaded', percent + '%')
      if (!start.classList.contains('locked')) startLabel.textContent = loading
    },
    setReady() {
      ready = true
      updateStart()
    }
  }
}
