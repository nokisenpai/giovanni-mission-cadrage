import { danceBeat } from './gestures.js'

const energy = {
  danser: 1, 'lambeth-walk': 0.9, salma: 0.86, gigi: 0.58, 'vie-en-rose': 0.42
}

// Turn with the walk, opening the shoulders towards the audience on the bends.
export function bodyYaw(previous, point, time, dt) {
  if (time === 0) return 0
  const audience = Math.atan2(-point.x, 2.55 - point.z)
  const moving = Math.hypot(point.vx, point.vz) > 0.1
  const heading = moving ? Math.atan2(point.vx, point.vz) : audience
  const target = heading + 0.62 * Math.sin(audience - heading) + (moving ? 0.14 : 0.31) * Math.sin(time * 0.85)
  const turn = Math.atan2(Math.sin(target - previous), Math.cos(target - previous))
  const limit = 2.2 * dt
  return previous + Math.max(-limit, Math.min(limit, turn * (1 - Math.exp(-7 * dt))))
}

export function dance(bones, point, { lift, drop }) {
  const { Hips, Chest, Skirt, Hem, LeftArm, LeftForearm, LeftHand } = bones
  const phase = Math.PI * danceBeat(point)
  const walking = Math.min(1, Math.hypot(point.vx, point.vz))
  const phrase = 0.84 + 0.16 * Math.sin(phase / 8)
  const amount = (energy[point.song] ?? 0.65) * phrase * (1 - 0.68 * walking) * (1 - 0.55 * drop)

  // Settle into each step just behind the beat. Occasionally linger over two beats.
  const step = Math.cos(phase - 0.28)
  const rock = Math.sin(phase / 2 - 0.32)
  const hold = 0.35 + 0.25 * Math.sin(phase / 8 - 1.1)
  const shift = amount * (step * (1 - hold) + rock * hold)
  const side = (0.014 + 0.016 * walking) * step + 0.043 * shift
  const dip = (1 - Math.cos(2 * phase - 0.36)) * 0.5
  const rise = 0.018 * walking * dip - 0.014 * amount * (1 - dip)
  const roll = 0.033 * shift
  Hips.position.set(side, 0.91 + rise, 0)
  Hips.rotation.set(0, 0.08 * step + 0.048 * shift, roll)

  // The shoulders counter the hips, with a softer follow-through in the free hand.
  const follow = amount * Math.cos(phase - 0.78)
  Chest.rotation.set(0.025 * rock + 0.016 * follow, -0.06 * step - 0.064 * follow,
    0.036 * step - roll + 0.025 * amount * Math.sin(phase / 2))
  const reach = 0.5 + 0.5 * Math.sin(point.beat * Math.PI / 4)
  LeftArm.rotation.set(0, -0.24, -1.39 + 1.63 * lift)
  LeftForearm.rotation.set(0, -0.31 - 0.83 * reach, 0.16 + 0.74 * lift + 0.061 * follow)
  LeftHand.rotation.set(-0.35 - 0.91 * lift, 0.12, 0.12 * step + 0.083 * amount * Math.cos(phase - 1.12))

  // Let the fabric trail the hips, keeping the lowest ring level and on the floor.
  const skirt = -1.65 * side
  Skirt.rotation.z = skirt - roll
  Hem.rotation.z = -skirt
  Hem.position.set(-0.2 * side + 0.009 * follow, -0.38 - rise, 0.045 * walking * Math.sin(phase))
}
