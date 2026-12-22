import { MathUtils } from 'three'

const { clamp, lerp, smoothstep } = MathUtils

// Beats at which attention shifts to another part of the room. A null is a glance at Giovanni.
const cues = [
  [0, null], [2.5, 0.32], [6.5, 0.12], [8, -0.37], [12.5, -0.17],
  [14.5, null], [18, 0.39], [21, -0.2]
]

export function headPose(point, face, bodyYaw, player = point) {
  const { beat, elapsed } = point
  const phase = beat % 24
  let i = cues.length - 1
  while (cues[i][0] > phase) i--
  const since = phase - cues[i][0]
  // Fade eye contact when Giovanni passes close by or moves behind her.
  const dx = player.x - point.x, dz = player.z - point.z
  const bearing = Math.atan2(dx, dz) - bodyYaw
  const camera = 0.78 * Math.sin(bearing) * smoothstep(Math.cos(bearing), 0, 0.78) *
    smoothstep(Math.hypot(dx, dz), 0.45, 1.75)
  const from = cues[(i + cues.length - 1) % cues.length][1] ?? camera
  const to = cues[i][1] ?? camera
  const turn = lerp(from, to, smoothstep(since, 0.12, 1.18))
  const gaze = lerp(from, to, smoothstep(since, 0, 0.43))
  const pulse = beat * Math.PI
  const lift = Math.sin(pulse / 4 + 0.55 * Math.cos(elapsed))
  const yaw = turn * 0.84 + (face.turn - 0.5) * 0.76 + 0.042 * Math.sin(elapsed * 1.73)
  const pitch = (face.nod - 0.5) * 0.36 - 0.074 * lift + 0.07 * face.drop +
    (0.023 + 0.015 * Math.sin(elapsed)) * Math.cos(pulse - 0.4)
  const roll = (face.tilt - 0.5) * 0.38 + 0.077 * Math.sin(pulse / 3.5 + 0.6) - 0.1 * turn
  return {
    yaw: clamp(yaw, -0.49, 0.49), pitch: clamp(pitch, -0.19, 0.2), roll: clamp(roll, -0.16, 0.16),
    glance: clamp((gaze - turn) * 0.34 + 0.14 * turn, -0.17, 0.17)
  }
}
