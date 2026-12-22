import { ease } from './cameraJourney.js'

// Coordinates are in the original half-height fantail mesh. The second
// pigeon faces sideways, so its neck extends farther toward the right.
export function rigWings(vertices, pose) {
  const rig = []
  for (let i = 0; i < vertices.length; i += 3) {
    const x = vertices[i]
    const y = vertices[i + 1]
    const reach = Math.max(
      0,
      Math.abs(x) - (x < 0 ? 0.065 : pose ? 0.155 : 0.103),
    )
    // Taper the motion where the outer feathers overlap the tail or head.
    const wing = pose
      ? 1 - ease(x < 0 ? -0.065 : -0.025, 0.105, y)
      : ease(-0.16, 0.035, y)
    const span = reach * wing
    const tip = ease(0.04, 0.32, span)
    const depth = 0.081 * Math.max(0, 1 - Math.abs(x) * 6) * Math.cos(y * 5)
    rig.push({ x, y, span, tip, depth, lag: tip * 0.72 + y * 0.5 })
  }
  return rig
}

export function flapWings(positions, rig, pose, time, bank) {
  const beat = time * (pose ? 9.65 : 8.6) + pose * 2.1
  const strength = 0.2 + 0.035 * Math.sin(time * 2.6 + pose)
  for (let k = 0; k < rig.length; k++) {
    const { x, y, span, tip, depth, lag } = rig[k]
    // The downstroke leads the feather tips. Let them flex as the wing
    // reverses, without displacing the body or stretching the head.
    const phase = beat - lag
    const angle =
      strength * Math.sin(phase) +
      0.032 * tip * Math.sin(2 * phase) +
      bank * 0.05
    positions.setXYZ(
      k,
      x - Math.sign(x) * span * (1 - Math.cos(angle)),
      y + span * Math.sin(angle),
      depth + span * (0.06 + 0.13 * Math.cos(phase)),
    )
  }
  positions.needsUpdate = true
}
