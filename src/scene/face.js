import { BufferAttribute, MathUtils } from 'three'
import { applyPortrait } from './portrait.js'

const { smoothstep } = MathUtils

// Millimetres in the supplied T-pose. Build the three local deformations once,
// then let Three blend them on the GPU before applying the head and jaw bones.
export function createFace(mesh, jaw, portrait, eyes) {
  const { geometry } = mesh
  const { position } = geometry.attributes
  const target = () => new BufferAttribute(new Float32Array(position.count * 3), 3)
  const open = target(), round = target(), brow = target()
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) * 1000 + 5
    const y = position.getY(i) * 1000
    const z = position.getZ(i) * 1000
    const side = Math.abs(x)
    if (side > 65 || z < 94 || y < 1540 || y > 1700) continue
    const front = smoothstep(z, 94, 122)
    const arch = smoothstep(side, 2, 22) * (1 - smoothstep(side, 40, 62))
    const forehead = 1 - smoothstep(Math.abs(y - 1670), 5, 20)
    brow.setY(i, 0.005 * forehead * arch * front)

    const lip = y - 1581 - 5 * (x / 30) ** 2
    const lower = 1 - smoothstep(lip, -3.5, 3.5)
    const centre = front * (1 - smoothstep(side, 7, 31))
    const chin = smoothstep(lip, -40, -12) * (1 - smoothstep(lip, 6, 18))
    open.setY(i, centre * chin * (0.0016 - 0.0105 * lower))
    const cheek = front * (1 - smoothstep(side, 30, 60)) * (1 - smoothstep(Math.abs(lip), 9, 29))
    round.setXYZ(i, -x * 0.00026 * cheek, -0.005 * smoothstep(side, 6, 30) * cheek, 0.004 * centre * cheek)
  }
  geometry.morphTargetsRelative = true
  geometry.morphAttributes.position = [open, round, brow]
  mesh.updateMorphTargets()
  const weights = mesh.morphTargetInfluences
  mesh.material.onBeforeCompile = shader => applyPortrait(shader, portrait, eyes, weights)
  return face => {
    jaw.rotation.x = 0.105 * face.mouth
    weights[0] = 1.08 * face.mouth - 0.2
    weights[1] = (face.lips - 0.25) * 1.18
    weights[2] = face.brow - 0.32
  }
}
