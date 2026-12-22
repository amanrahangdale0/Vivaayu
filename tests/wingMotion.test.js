import assert from 'node:assert/strict'
import test from 'node:test'
import { Float32BufferAttribute } from 'three'
import { flapWings, rigWings } from '../src/wingMotion.js'

test('Both fantails repeat their wingbeats while the body and head stay still', () => {
  for (const pose of [0, 1]) {
    const tipY = pose ? -0.14 : 0.12
    const points = new Float32BufferAttribute(
      [0, 0, 0, pose ? 0.19 : 0.045, 0.12, 0, -0.3, tipY, 0, 0.36, tipY, 0],
      3,
    )
    const rig = rigWings(points.array, pose)
    const paths = [[], []]
    for (let i = 0; i < 180; i++) {
      flapWings(points, rig, pose, i / 60, 0.4)
      assert.equal(points.getY(0), 0)
      assert.equal(points.getY(1), rig[1].y)
      paths.forEach((path, wing) => path.push(points.getY(wing + 2) - tipY))
    }
    for (const path of paths) {
      const beats = path.filter((y, i) => y > 0 && path[i - 1] <= 0)
      assert.ok(beats.length >= 3)
      assert.ok(Math.max(...path) > 0.025 && Math.min(...path) < -0.025)
      assert.ok(path.every((y) => Math.abs(y) < 0.08))
    }
  }
})
