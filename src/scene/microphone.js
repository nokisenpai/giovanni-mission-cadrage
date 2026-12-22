import { Matrix4, Quaternion, Vector3 } from 'three'
import { Shapes } from './shapes.js'

const grille = new Vector3(-0.06, -0.052, 0.15)

function attachMic(hand) {
  const shape = new Shapes()
  const { x, y, z } = grille
  shape.rod([x, y, -0.119], [x, y, z - 0.029], 0.017, 0.022, 0x17171e)
  shape.rod([x, y, 0.096], [x, y, 0.105], 0.023, 0.023, 0xe9b870, 'metal')
  shape.oval(x, y, z, 0.03, 0.03, 0.034, 0x403e44, undefined, 0, 24)
  shape.rod([x, y, z - 0.002], [x, y, z + 0.002], 0.032, 0.032, 0x15141a)
  shape.build(hand)
}

// Solve the elbow in chest space so the hand keeps the grille near the moving lips.
export function createMicArm({ RightArm: arm, RightForearm: elbow, RightElbow: joint, RightHand: hand, Head: head }) {
  attachMic(hand)
  const upper = elbow.position.clone().normalize()
  const lower = hand.position.clone().normalize()
  const a = elbow.position.length(), b = hand.position.length()
  const axis = new Vector3(0.45, 0.68, -0.58).normalize()
  const palm = new Vector3().crossVectors(axis, new Vector3(-0.34, -0.35, -0.87)).normalize()
  const across = new Vector3().crossVectors(palm, axis)
  const grip = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(across, palm, axis))
  const target = new Vector3(), offset = new Vector3(), bend = new Vector3(), reach = new Vector3()
  const lowered = new Vector3(-0.055, -0.263, 0.248)
  const rotation = new Quaternion()

  return drop => {
    target.set(-0.055, 0.047, 0.188).applyQuaternion(head.quaternion)
      .lerp(lowered, drop).add(head.position).sub(arm.position)
    target.sub(offset.copy(grille).applyQuaternion(grip))
    const distance = Math.min(a + b - 0.001, target.length())
    target.setLength(distance)
    const along = (a * a + distance * distance - b * b) / (2 * distance)
    bend.set(-0.55, -1, 0)
    bend.addScaledVector(target, -bend.dot(target) / (distance * distance))
      .setLength(Math.sqrt(Math.max(0, a * a - along * along))).addScaledVector(target, along / distance)
    arm.quaternion.setFromUnitVectors(upper, reach.copy(bend).normalize())
    reach.subVectors(target, bend).normalize().applyQuaternion(rotation.copy(arm.quaternion).invert())
    elbow.quaternion.setFromUnitVectors(lower, reach)
    joint.quaternion.identity().slerp(elbow.quaternion, 0.5)
    hand.quaternion.multiplyQuaternions(arm.quaternion, elbow.quaternion).invert().multiply(grip)
  }
}
