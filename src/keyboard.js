export function bindMovementKeys(target, enabled) {
  const held = new Set()
  const stick = { x: 0, y: 0 }

  function update() {
    const x = held.has('d') - held.has('q')
    const y = held.has('s') - held.has('z')
    const length = Math.max(1, Math.hypot(x, y))
    stick.x = x / length
    stick.y = y / length
  }

  function reset() {
    held.clear()
    update()
  }

  target.addEventListener('keydown', e => {
    if (!enabled() || e.ctrlKey || e.altKey || e.metaKey || e.isComposing || e.repeat) return
    // Use the printed letter so Z and Q work on AZERTY keyboards.
    const key = e.key.toLowerCase()
    if (!['z', 'q', 's', 'd'].includes(key)) return
    e.preventDefault()
    held.add(key)
    update()
  })
  target.addEventListener('keyup', e => {
    if (held.delete(e.key.toLowerCase())) update()
  })
  target.addEventListener('blur', reset)
  return { stick, reset }
}
