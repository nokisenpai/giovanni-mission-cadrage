import { MathUtils } from 'three'
import { phoneArtwork } from './phone.js'

export const INTRO = 2.45
const { smoothstep, lerp } = MathUtils

export function createPhone(camera) {
  const { phone, glass, shade } = phoneArtwork(camera)
  return (time, aspect) => {
    phone.visible = time < INTRO
    if (!phone.visible) return
    const lift = smoothstep(time, 0.08, 1.14)
    const settle = Math.sin(Math.PI * smoothstep(time, 0.75, 1.52))
    const close = smoothstep(time, 1.54, INTRO)
    const width = Math.min(0.94, aspect * 0.55)
    const half = Math.tan(camera.fov * Math.PI / 360)
    const height = 2 * half / lerp(width * 0.715, 1, close)
    camera.fov = 360 / Math.PI * Math.atan(height / 2)
    const distance = 0.48 * width / lerp(width, 1.23 * Math.max(aspect, 1.82), close)
    phone.scale.setScalar(height * 0.48 * width / 468)
    phone.position.set(0.075 * (1 - lift), height * 0.48 * (0.023 * settle - 0.91 * (1 - lift)), -distance)
    phone.rotation.set(0.48 * (1 - lift), -0.19 * (1 - lift), -0.3 * (1 - lift) + 0.016 * settle)
    glass.material.opacity = smoothstep(lift, 0.69, 0.99) * (1 - smoothstep(close, 0, 0.55))
    shade.material.opacity = 0.32 * smoothstep(lift, 0.65, 1) * (1 - close)
  }
}
