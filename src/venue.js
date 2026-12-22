import { followPath } from './route.js'
import { DURATION, rooms } from './levels.js'

export { DURATION }
export const HEIGHT = 1.8
export const { posts, tables } = rooms.danser
export const clamp = (n, low, high) => Math.max(low, Math.min(high, n))

export function performanceAt(time, duration = DURATION, song = 'danser') {
  const rate = DURATION / duration
  return followPath(rooms[song], time >= duration ? DURATION : time * rate, rate)
}

export function newPlayer() {
  return { x: 0, z: 1.5, yaw: 0 }
}

export function movePlayer(player, stick, dt, singer) {
  const { yaw } = player
  const dx = Math.cos(yaw) * stick.x - Math.sin(yaw) * stick.y
  const dz = Math.sin(yaw) * stick.x + Math.cos(yaw) * stick.y
  player.x += dx * dt * 2.15
  player.z += dz * dt * 2.15
  function avoid(item, radius) {
    const x = player.x - item.x, z = player.z - item.z
    const distance = Math.hypot(x, z)
    if (distance >= radius) return
    player.x = item.x + (distance ? x / distance : 0) * radius
    player.z = item.z + (distance ? z / distance : 1) * radius
  }
  avoid(singer, 0.87)
  for (const obstacle of (singer.room ?? rooms.danser).obstacles) avoid(obstacle, obstacle.radius + 0.23)
  player.x = clamp(player.x, -6.75, 6.75)
  player.z = clamp(player.z, -2.95, 7.86)
}

export function obscured(player, singer) {
  const dx = singer.x - player.x, dz = singer.z - player.z
  const lengthSq = dx * dx + dz * dz
  return (singer.room?.posts ?? posts).some(post => {
    const px = post.x - player.x, pz = post.z - player.z
    const t = (px * dx + pz * dz) / lengthSq
    return t > 0 && t < 1 && Math.hypot(px - t * dx, pz - t * dz) < post.radius
  })
}
