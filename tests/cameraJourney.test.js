import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { scenes } from '../src/data/weddingConfig.js'
import {
  passages,
  position,
  shot,
  still,
  stops,
  paintingOpacity,
} from '../src/cameraJourney.js'

test('Each measured chapter lands on a single settled, readable scene', () => {
  const offsets = [1733, 3000, 4096, 5023, 6628, 7640, 8906, 10173]
  assert.equal(stops.length, scenes.length)
  for (const [i, { id }] of scenes.entries()) {
    const { time, step } = position(offsets[i], offsets)
    assert.equal(step, i)
    assert.equal(time, stops[i])
    const view = shot(id, time)
    assert.equal(view.caption, 1)
    assert.equal(view.z, 0)
    assert.equal(paintingOpacity(id, time), 1)
    assert.equal(scenes.filter((s) => shot(s.id, time)?.caption).length, 1)
  }
  assert.ok(position(offsets[0] - 1, offsets).time < 0)
  assert.equal(position(offsets.at(-1) + 50, offsets).time, 100)
  for (let i = offsets.length - 1; i > 0; i--) {
    const half = position((offsets[i] + offsets[i - 1]) / 2, offsets)
    assert.equal(half.step, i - 0.5)
    assert.equal(half.time, (stops[i] + stops[i - 1]) / 2)
  }
})

test('Scenery covers every gap between paintings without covering a settled caption', () => {
  const paintings = scenes.filter((s) => s.image)
  for (let tick = 100; tick <= 890; tick++) {
    const t = tick / 10
    const fullyCovered = Object.values(passages).some(
      ([, start, end]) => t >= start && t <= end,
    )
    const visible = paintings.map((s) => shot(s.id, t)).filter(Boolean)
    assert.ok(fullyCovered || visible.length === 1, 'gap at ' + t)
    if (fullyCovered)
      assert.ok(
        !visible.some((v) => v.caption > 0),
        'caption under scenery at ' + t,
      )
  }
  for (const name of ['haveli', 'marigolds', 'twilight', 'road', 'cloud']) {
    assert.ok(statSync('public/art/' + name + '.webp').size > 100, name)
  }
})

test('The mandap rolls down, Haldi lifts into the sky and the Baraat stays pinned before release', () => {
  assert.ok(shot('mandap', 31).roll < 0)
  assert.ok(shot('mandap', 31).y < 0)
  assert.ok(shot('haldi', 43).y > 0)
  assert.deepEqual(shot('baraat', 68), shot('baraat', 73.5))
  assert.ok(shot('baraat', 75).y > 0)
  assert.equal(paintingOpacity('wedding', 94), 0)
})

test('Reduced motion crossfades without pan, zoom, tilt or roll', () => {
  for (const { id } of scenes) {
    assert.equal(still(id, 0).caption, 1)
    assert.equal(still(id, 0).opacity, 1)
    assert.equal(still(id, 0.7), null)
    assert.equal(still(id, -0.7), null)
    for (const delta of [-0.5, 0, 0.5]) {
      const { x, y, zoom, roll, z } = still(id, delta)
      assert.deepEqual([x, y, zoom, roll, z], [0, 0, 0, 0, 0])
    }
    assert.equal(still(id, -0.5).opacity, 0.5)
  }
  assert.equal(still('wedding', 0.5).opacity, 0.5)
})
