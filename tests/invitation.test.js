import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import {
  wedding as w,
  events,
  scenes,
  prettyDate,
} from '../src/data/weddingConfig.js'
test('Every local invitation asset exists', () => {
  const paths = [
    ...w.photos.flatMap((p) => [p.src, p.small]),
    ...scenes.map((e) => e.image),
    w.backgroundMusic.split('?')[0],
    '/art/fantails.webp',
    ...Object.values(w.effects),
    '/art/lake-wide.webp',
    '/art/lake-tall.webp',
    '/art/valley.webp',
  ]
  for (const path of paths.filter(Boolean)) {
    if (!/^https?:/.test(path))
      assert.ok(statSync('public' + path).size > 50, path)
  }
})
test('The ceremony card agrees with the cover and has directions', () => {
  assert.equal(events.filter((e) => e.main).length, 1)
  const main = events.find((e) => e.main)
  assert.equal(prettyDate(main.date), prettyDate(w.ceremony))
  assert.equal(main.venue, w.venue)
  assert.equal(new URL(main.map).protocol, 'https:')
  assert.ok(!isNaN(Date.parse(w.ceremony)))
})
test('All six portraits are configured', () => {
  assert.equal(w.photos.length, 6)
  for (const item of w.photos) assert.ok(item.alt && item.src && item.caption)
})

test('The illustrated programme is in order and the venue closes the story', () => {
  assert.deepEqual(
    scenes.map((s) => s.id),
    [
      'flight',
      'twirl',
      'mandap',
      'haldi',
      'sangeet',
      'baraat',
      'wedding',
      'venue',
    ],
  )
  assert.deepEqual(
    events.map((e) => e.date),
    ['2027-01-16', '2027-01-17', '2027-01-17', '2027-01-18', '2027-01-18'],
  )
  assert.deepEqual(
    events.filter((e) => e.time).map((e) => e.time),
    ['1:00 PM', '7:30 PM'],
  )
  assert.equal(new Set(scenes.map((s) => s.image).filter(Boolean)).size, 6)
  assert.equal(new Set(w.photos.map((p) => p.src)).size, 6)
})
