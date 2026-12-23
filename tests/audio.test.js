import test from 'node:test'
import assert from 'node:assert/strict'
import { connectMusic } from '../src/audio.js'
import { wedding } from '../src/data/weddingConfig.js'

function player(t, blocked = false) {
  const button = new EventTarget()
  globalThis.window = new EventTarget()
  globalThis.document = new EventTarget()
  let track
  globalThis.Audio = class {
    paused = true
    attempts = 0
    constructor() {
      track = this
    }
    async play() {
      this.attempts++
      if (blocked && this.attempts === 1)
        throw new DOMException('Activation required', 'NotAllowedError')
      this.paused = false
    }
    pause() {
      this.paused = true
    }
  }
  const states = []
  const disconnect = connectMusic(button, (status) => states.push(status))
  t.after(() => {
    disconnect()
    delete globalThis.window
    delete globalThis.document
    delete globalThis.Audio
  })
  return {
    track,
    states,
    input: (type) => window.dispatchEvent(new Event(type)),
    toggle: () => button.dispatchEvent(new Event('click')),
    hide(hidden) {
      document.hidden = hidden
      document.dispatchEvent(new Event('visibilitychange'))
    },
  }
}

test('The first scroll plays only the family piano and mute survives new input', async (t) => {
  const { track, input, toggle, hide } = player(t)
  hide(true)
  hide(false)
  assert.equal(track.attempts, 0)
  input('scroll')
  await Promise.resolve()
  assert.equal(track.src, wedding.backgroundMusic)
  assert.equal(track.loop, true)
  assert.equal(track.paused, false)
  input('wheel')
  input('click')
  assert.equal(track.attempts, 1)
  hide(true)
  assert.ok(track.paused)
  hide(false)
  assert.ok(!track.paused)
  toggle()
  input('keydown')
  hide(true)
  hide(false)
  assert.ok(track.paused)
  toggle()
  assert.ok(!track.paused)
})

test('A blocked swipe retries on release without replaying on each scroll frame', async (t) => {
  const { track, states, input } = player(t, true)
  input('touchmove')
  await new Promise((resolve) => setImmediate(resolve))
  assert.equal(states.at(-1), 'blocked')
  input('scroll')
  input('scroll')
  assert.equal(track.attempts, 1)
  input('touchend')
  assert.equal(track.attempts, 2)
  assert.equal(states.at(-1), 'playing')
})
