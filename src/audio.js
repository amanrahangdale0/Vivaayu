import { wedding } from './data/weddingConfig'
let ctx,
  master,
  bed,
  loop,
  muted = false,
  started = false
const buffers = {},
  last = {},
  levels = { chime: 0.094, whoosh: 0.067, flutter: 0.11, tap: 0.15 }
async function decode(src) {
  const response = await fetch(src)
  if (!response.ok) throw Error('Missing audio ' + src)
  return ctx.decodeAudioData(await response.arrayBuffer())
}
function play(buffer, gain, repeat = false) {
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = repeat
  source.connect(gain)
  source.start()
  return source
}
export function unlock() {
  if (started) {
    ctx?.resume()
    return
  }
  const Context = window.AudioContext || window.webkitAudioContext
  if (!Context) return
  ctx = new Context()
  ctx.resume()
  started = true
  master = ctx.createGain()
  master.connect(ctx.destination)
  master.gain.value = muted ? 0 : 1
  bed = ctx.createGain()
  bed.gain.value = 0
  bed.connect(master)
  Object.entries(wedding.effects).forEach(async ([key, url]) => {
    try {
      buffers[key] = await decode(url)
      if (key === 'tap') sfx(key)
    } catch (e) {
      console.warn(e)
    }
  })
  decode(wedding.backgroundMusic)
    .then((buffer) => {
      loop = play(buffer, bed, true)
      bed.gain.linearRampToValueAtTime(0.45, ctx.currentTime + 2.4)
    })
    .catch(console.warn)
}
export function silence(value) {
  muted = value
  if (!ctx) return
  if (!value) ctx.resume()
  master.gain.setTargetAtTime(value ? 0 : 1, ctx.currentTime, 0.05)
}
export function sfx(key) {
  const now = performance.now()
  if (
    !buffers[key] ||
    muted ||
    document.hidden ||
    now - (last[key] ?? -Infinity) < 600
  )
    return
  last[key] = now
  const g = ctx.createGain()
  g.gain.value = levels[key]
  g.connect(master)
  play(buffers[key], g).onended = () => g.disconnect()
  if (!loop) return
  const vol = bed.gain,
    t = ctx.currentTime
  const current = vol.value
  vol.cancelScheduledValues(t)
  vol.setValueAtTime(current, t)
  vol.linearRampToValueAtTime(Math.min(0.23, current), t + 0.08)
  vol.setTargetAtTime(0.45, t + 0.35, 0.4)
}
document.addEventListener('visibilitychange', () => {
  if (ctx) document.hidden ? ctx.suspend() : ctx.resume()
})
