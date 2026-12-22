import { HEIGHT, clamp, obscured } from './venue.js'

export const MIN_SIZE = 0.5
export const MAX_SIZE = 0.7
export const GRACE = 2
export const EYE = 1.48
// Fixed 0.75× lens, relative to the phone's 33° vertical field of view.
const HALF_FOV = Math.tan(16.5 * Math.PI / 180) / 0.75
const FOV = 360 / Math.PI * Math.atan(HALF_FOV)

// Work in camera space, including the downward tilt. One unit is one screen height.
export function measure(player, singer, aspect) {
  const x = singer.x - player.x, z = singer.z - player.z
  const d = Math.hypot(x, z)
  const side = x * Math.cos(player.yaw) + z * Math.sin(player.yaw)
  const depth = x * Math.sin(player.yaw) - z * Math.cos(player.yaw)
  const tilt = (Math.atan2(EYE, d) + Math.atan2(EYE - HEIGHT, d)) / 2
  const sin = Math.sin(tilt), cos = Math.cos(tilt)
  const middle = depth * cos + (EYE - HEIGHT / 2) * sin
  const offset = side / (Math.max(0.01, middle) * 2 * HALF_FOV * aspect)
  const direction = side >= 0 ? 1 : -1
  const pose = { tilt, fov: FOV, direction, offset }
  if (depth <= 0 || Math.abs(offset) > 0.5) return { ...pose, state: 'lost' }
  if (obscured(player, singer)) return { ...pose, state: 'blocked' }
  const project = y => (y * cos + depth * sin) / Math.max(0.01, depth * cos - y * sin)
  const size = Math.round((project(HEIGHT - EYE) - project(-EYE)) * 50 / HALF_FOV) / 100
  // Keep the centre line of the performer inside the 36vh-wide guide on every aspect ratio.
  const centered = Math.abs(offset * aspect) <= 0.16
  const fits = size >= MIN_SIZE && size <= MAX_SIZE
  const state = !centered ? 'turn' : fits ? 'good' : size < MIN_SIZE ? 'small' : 'large'
  return { ...pose, state, size, centered, fits }
}

export function guidance(frame, stale) {
  const right = frame.direction > 0
  const turn = right ? 'à droite' : 'à gauche'
  switch (frame.state) {
    case 'lost': return 'Hors champ · Vise ' + turn
    case 'blocked': return 'Vue masquée · Décale-toi'
    case 'turn': return 'Cadre ' + turn
    case 'small': return 'Avance'
    case 'large': return 'Recule'
    default: return stale ? 'Change d’angle' : 'Bien cadré'
  }
}

export function createScore(player) {
  let elapsed = 0, seen = 0, framed = 0, variety = 0, stationary = 0, lost = 0
  let anchor = { ...player }
  return {
    update(dt, frame, singer) {
      elapsed += dt
      const visible = frame.state !== 'lost' && frame.state !== 'blocked'
      const previousLoss = lost
      lost = visible ? 0 : lost + dt
      if (visible || previousLoss < GRACE) seen += visible ? dt : Math.min(dt, GRACE - previousLoss)
      // Reward a new angle once the shot is back in the guide.
      const a = Math.atan2(anchor.x - singer.x, anchor.z - singer.z)
      const b = Math.atan2(player.x - singer.x, player.z - singer.z)
      if (frame.state === 'good' && Math.cos(a - b) < Math.cos(Math.PI / 9)) {
        anchor = { ...player }
        stationary = 0
      }
      stationary += dt
      if (visible) {
        // Full credit requires both guides. Meeting just one earns a quarter.
        const partial = frame.centered || frame.fits
        framed += dt * (frame.state === 'good' ? 1 : partial ? 0.25 : 0)
        variety += dt * clamp((15 - stationary) / 5, 0, 1)
      }
      return { lost, stale: stationary > 10 }
    },
    result() {
      const percent = n => Math.round(100 * n / (elapsed || 1))
      return {
        visibility: percent(seen), framing: percent(framed), variety: percent(variety),
        total: percent(0.2 * seen + 0.5 * framed + 0.3 * variety)
      }
    }
  }
}
