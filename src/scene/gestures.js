import { MathUtils } from 'three'
import gestures from '../../assets/models/gestures.json' with { type: 'json' }

// Instrumental breaks and applause in the short edits, measured from audio start.
const breaks = {
  'lambeth-walk': [[71.2, 78.5]],
  'danser': [[167.5, Infinity]],
  'gigi': [[124.5, Infinity]],
  'vie-en-rose': [[0, 3.2], [121.5, Infinity]],
  'salma': [[0, 3], [173.8, Infinity]]
}

function sample(values, time) {
  const index = Math.min(time * gestures.rate, values.length - 1)
  const i = Math.floor(index)
  const t = index - i
  const a = values[i], b = values[i + 1] ?? a
  // Ease through the 10 Hz samples without overshooting closed lips or held poses.
  const start = (b - (values[i - 1] ?? a)) * 0.5
  const end = ((values[i + 2] ?? b) - a) * 0.5
  const value = MathUtils.lerp(a, b, t * t * (3 - 2 * t)) + t * (1 - t) * (start * (1 - t) - end * t)
  return MathUtils.clamp(value, Math.min(a, b), Math.max(a, b)) / 100
}

// Interpolate between recorded beats. Extend the first and last intervals to the edit boundaries.
export function danceBeat({ song, elapsed, beat }) {
  const times = gestures.clips[song]?.beats
  if (!times || times.length < 2) return beat
  let left = 0, right = times.length - 1
  while (right - left > 1) {
    const mid = Math.floor((left + right) / 2)
    if (times[mid] <= elapsed) left = mid
    else right = mid
  }
  return left + (elapsed - times[left]) / (times[right] - times[left])
}

export function expression(song, elapsed, beat) {
  const clip = gestures.clips[song]
  if (!clip) return {
    lift: 0.41 + 0.32 * Math.sin(beat / 5), mouth: 0.48 + 0.35 * Math.sin(beat * 2), drop: 0,
    lips: 0.5 + 0.34 * Math.sin(beat * 0.7), brow: 0.4 + 0.26 * Math.sin(beat / 4),
    squint: 0.1, turn: 0.5, nod: 0.5, tilt: 0.5
  }
  let drop = 0
  for (const [start, end] of breaks[song] ?? []) {
    if (elapsed < start || elapsed > end) continue
    const down = start === 0 ? 1 : MathUtils.smoothstep(elapsed, start, start + 0.65)
    drop = down * MathUtils.smoothstep(end - elapsed, 0, 0.8)
  }
  return {
    lift: sample(clip.arm, elapsed), mouth: (1 - drop) * sample(clip.jaw, elapsed), drop,
    lips: MathUtils.lerp(sample(clip.lips, elapsed), 0.25, drop),
    brow: sample(clip.brow, elapsed), squint: sample(clip.squint, elapsed),
    turn: sample(clip.turn, elapsed), nod: sample(clip.nod, elapsed), tilt: sample(clip.tilt, elapsed)
  }
}
