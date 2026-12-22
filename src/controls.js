import { bindMovementKeys } from './keyboard.js'

export function bindControls(player) {
  const finder = document.querySelector('#finder')
  const keyboard = bindMovementKeys(window, () => !finder.hidden)
  const pad = document.querySelector('#touch')
  const base = document.querySelector('#stick')
  const knob = base.firstElementChild
  const stick = { x: 0, y: 0 }
  let move, aim

  function release(id) {
    if (move?.id === id) {
      stick.x = stick.y = 0
      move = null
      base.hidden = true
    }
    if (aim?.id === id) aim = null
  }

  pad.addEventListener('pointerdown', e => {
    const touch = e.pointerType === 'touch'
    if (!touch && (e.pointerType !== 'mouse' || e.button !== 0)) return
    const finger = { x: e.clientX, y: e.clientY, id: e.pointerId }
    if (touch && finger.x < innerWidth / 2) {
      if (move) return
      move = finger
      base.style.left = move.x + 'px'
      base.style.top = move.y + 'px'
      knob.style.transform = 'none'
      base.hidden = false
    } else {
      if (aim) return
      aim = finger
    }
    pad.setPointerCapture(finger.id)
  })
  pad.addEventListener('pointermove', e => {
    if (move?.id === e.pointerId) {
      const dx = e.clientX - move.x, dy = e.clientY - move.y
      const length = Math.max(38, Math.hypot(dx, dy))
      stick.x = dx / length
      stick.y = dy / length
      knob.style.transform = 'translate(' + 29 * stick.x + 'px,' + 29 * stick.y + 'px)'
    }
    if (aim?.id === e.pointerId) {
      const shift = (e.clientX - aim.x) / innerWidth
      player.yaw += shift * 4.375
      aim.x = e.clientX
    }
  })
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    pad.addEventListener(event, e => release(e.pointerId))
  return {
    get stick() { return move ? stick : keyboard.stick },
    reset() {
      keyboard.reset()
      release(move?.id)
      release(aim?.id)
    }
  }
}
