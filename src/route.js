// One circuit, entering and leaving on the same tangent. Angles start on the right.
export function circle(start, seconds, { x, z }, angle, direction) {
  return Array.from({ length: 9 }, (_, i) => {
    const a = angle + direction * i * Math.PI / 4
    return [start + seconds * i / 8, x + 1.64 * Math.cos(a), z + 1.64 * Math.sin(a)]
  })
}

// Hermite tangents in metres per second. Repeat a position for a deliberate pause.
export function createPath(points) {
  return points.map(([t, x, z], i) => {
    const [before, x0, z0] = points[i - 1] ?? points[i]
    const [after, x1, z1] = points[i + 1] ?? points[i]
    const stop = (x === x0 && z === z0) || (x === x1 && z === z1)
    const scale = stop ? 0 : 1 / (after - before)
    return { t, x, z, vx: (x1 - x0) * scale, vz: (z1 - z0) * scale }
  })
}

export function followPath(room, time, rate) {
  const { path } = room
  let i = 1
  while (i < path.length - 1 && path[i].t < time) i++
  const a = path[i - 1], b = path[i]
  const dt = b.t - a.t
  const u = Math.max(0, Math.min(1, (time - a.t) / dt))
  const blend = u * u * (3 - 2 * u)
  const out = dt * u * (1 - u) ** 2, into = dt * u * u * (u - 1)
  const speed = 6 * u * (1 - u) / dt
  const leaving = (1 - u) * (1 - 3 * u), entering = u * (3 * u - 2)
  const dx = b.x - a.x, dz = b.z - a.z
  return {
    room,
    x: a.x + blend * dx + out * a.vx + into * b.vx,
    z: a.z + blend * dz + out * a.vz + into * b.vz,
    vx: rate * (speed * dx + leaving * a.vx + entering * b.vx),
    vz: rate * (speed * dz + leaving * a.vz + entering * b.vz)
  }
}
