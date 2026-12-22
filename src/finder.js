import { guidance, GRACE } from './framing.js'

const icons = {
  good: 'M4 13l5 5L20 6',
  blocked: 'M3 3l18 18M10 5q7-1 12 7l-3 4M5 8l-3 4q6 9 14 6M10 10a3 3 0 0 0 4 4',
  lost: 'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M9 9l6 6M15 9l-6 6',
  left: 'M21 12H3m8-8-8 8 8 8',
  right: 'M3 12h18m-8-8 8 8-8 8',
  stale: 'M2 12h20M7 7l-5 5 5 5m10-10 5 5-5 5',
  small: 'M12 21V3M5 10l7-7 7 7',
  large: 'M12 3v18M5 14l7 7 7-7'
}
const root = document.querySelector('#finder')
const get = selector => root.querySelector(selector)
const current = get('#gauge strong'), marker = get('.needle')
const arrow = get('#arrow'), icon = get('#icon'), notice = get('#notice span')
const clock = get('time'), progress = get('#progress div')
const two = n => String(Math.floor(n)).padStart(2, '0')
function label(element, text) {
  if (element.textContent !== text) element.textContent = text
}

export function updateFinder(frame, time, { lost, stale }, duration) {
  const { direction, state, size } = frame
  const shift = state === 'good' && stale
  const key = state === 'turn' ? direction > 0 ? 'right' : 'left' : shift ? 'stale' : state
  const tone = shift ? 'stale' : state
  if (root.dataset.state !== tone) root.dataset.state = tone
  root.classList.toggle('teaching', time < 5)
  if (icon.getAttribute('d') !== icons[key]) icon.setAttribute('d', icons[key])
  label(notice, guidance(frame, stale))
  arrow.hidden = state !== 'lost' && state !== 'turn'
  arrow.classList.toggle('right', direction > 0)
  root.style.setProperty('--loss', Math.min(1, lost / GRACE))
  marker.hidden = size == null
  const percent = Math.round(size * 100)
  if (size != null) marker.style.bottom = Math.min(100, percent) + '%'
  label(current, size == null ? '—' : percent + ' %')
  label(clock, two(time / 60) + ':' + two(time % 60))
  progress.style.transform = 'scaleX(' + time / duration + ')'
}
