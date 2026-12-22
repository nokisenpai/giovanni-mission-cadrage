import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bindMovementKeys } from '../src/keyboard.js'

function setup() {
  const target = new EventTarget()
  let active = true
  const controls = bindMovementKeys(target, () => active)
  function key(type, key, options) {
    const event = Object.assign(new Event(type, { cancelable: true }), { key }, options)
    target.dispatchEvent(event)
    return event.defaultPrevented
  }
  return {
    ...controls,
    down: (letter, options) => key('keydown', letter, options),
    up: letter => key('keyup', letter),
    blur: () => target.dispatchEvent(new Event('blur')),
    enable: value => { active = value }
  }
}

test('AZERTY letters move relative to the camera regardless of physical key codes', () => {
  const { down, up, stick } = setup()
  for (const [letter, code, x, y] of [
    ['z', 'KeyW', 0, -1], ['q', 'KeyA', -1, 0], ['s', 'KeyS', 0, 1], ['d', 'KeyD', 1, 0]
  ]) {
    assert.ok(down(letter.toUpperCase(), { code }))
    assert.deepEqual(stick, { x, y })
    up(letter)
    assert.deepEqual(stick, { x: 0, y: 0 })
  }
})

test('diagonals respect walking speed and opposing keys cancel until released', () => {
  const { down, up, stick } = setup()
  down('z')
  down('d')
  assert.ok(Math.abs(Math.hypot(stick.x, stick.y) - 1) < 1e-10)
  assert.ok(stick.x > 0 && stick.x === -stick.y)
  down('s')
  assert.deepEqual(stick, { x: 1, y: 0 })
  down('q')
  assert.deepEqual(stick, { x: 0, y: 0 })
  up('s')
  assert.deepEqual(stick, { x: 0, y: -1 })
})

test('menus and shortcuts are ignored, blur and pause clear movement', () => {
  const { down, stick, enable, blur, reset } = setup()
  enable(false)
  assert.equal(down('q'), false)
  enable(true)
  for (const option of ['ctrlKey', 'metaKey', 'altKey']) assert.equal(down('s', { [option]: true }), false)
  assert.deepEqual(stick, { x: 0, y: 0 })
  for (const stop of [blur, reset]) {
    down('z')
    stop()
    down('z', { repeat: true })
    assert.deepEqual(stick, { x: 0, y: 0 })
  }
})
