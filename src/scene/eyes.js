import { MathUtils } from 'three'

// Gaze offsets are in millimetres on the head, not screen coordinates.
export function updateEyes(eyes, time, pose, face) {
  const phase = (time + 0.52 * Math.sin(time * 0.73)) % 3.8 - 2.3
  const blink = MathUtils.smoothstep(Math.abs(phase), 0.012, phase < 0 ? 0.09 : 0.175)
  const open = blink * (0.91 + 0.08 * face.brow - 0.16 * face.squint)
  eyes.set(8.5 * pose.glance - 0.12 * Math.sin(time * 2.8), 1.65 * pose.pitch, open)
}

// Move the upper lid over the iris. The liner travels with the lid and the
// corners stay fixed. Only the area between the lashes follows the glance.
export const eyelids = `
  uniform vec3 gaze;
  vec2 aimEyes(vec2 p) {
    float x = abs(p.x) - 32.0;
    float arch = max(0.0, 1.0 - x * x / 256.0);
    float base = -2.0 + 0.053 * x;
    float lower = base - 2.8 * arch;
    float upper = base + 7.4 * arch;
    float line = mix(lower, upper, gaze.z);
    float lid = smoothstep(line - 0.15, line + 0.15, p.y);
    float inside = smoothstep(lower - 0.6, lower + 0.65, p.y) * (1.0 - lid);
    p.x -= gaze.x * inside * smoothstep(0.0, 0.65, arch);
    p.y += (upper - line) * lid * (1.0 - smoothstep(0.0, 20.0, p.y - line));
    p.y -= gaze.y * inside * arch;
    return p;
  }
`
