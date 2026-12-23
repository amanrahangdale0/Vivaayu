import { wedding } from './data/weddingConfig.js'

let click
let muted = false

export function playClick() {
  if (muted || document.hidden) return
  if (!click) {
    click = new Audio(wedding.clickSound)
    click.volume = 0.15
  }
  if (click.currentTime > 0) click.currentTime = 0
  click.play().catch(() => {})
}

export function connectMusic(button, setStatus) {
  const music = new Audio()
  music.preload = 'metadata'
  music.loop = true
  music.volume = 0.45
  music.src = wedding.backgroundMusic
  let gestures
  let resume = false
  let disposed = false

  function listen() {
    if (gestures) return
    gestures = new AbortController()
    const options = { capture: true, passive: true, signal: gestures.signal }
    let triedScroll = false
    function firstScroll() {
      if (triedScroll) return
      triedScroll = true
      start()
    }
    // A wheel or swipe can produce hundreds of events. Try once, then
    // retry directly inside an activation event on stricter browsers.
    for (const type of ['wheel', 'scroll', 'touchmove']) {
      window.addEventListener(type, firstScroll, { ...options, once: true })
    }
    for (const type of [
      'pointerdown',
      'pointerup',
      'touchend',
      'keydown',
      'click',
    ]) {
      window.addEventListener(type, interact, options)
    }
  }
  function interact(event) {
    // A finger activates audio on release, a mouse on press.
    if (event.type === 'pointerdown' && event.pointerType !== 'mouse') return
    if (event.type === 'pointerup' && event.pointerType === 'mouse') return
    // The music button handles its own tap so it cannot start and mute at once.
    if (!event.composedPath().includes(button)) start()
  }
  function stopListening() {
    gestures?.abort()
    gestures = undefined
  }
  function start() {
    if (muted || document.hidden || !music.paused) return
    const playback = music.play()
    // Allow mute immediately, even on a slow connection.
    if (!music.paused) setStatus('playing')
    playback.then(stopListening).catch((error) => {
      if (disposed || muted || document.hidden || !music.paused) return
      setStatus(error.name === 'NotAllowedError' ? 'blocked' : 'idle')
      listen()
    })
  }
  function toggle() {
    if (music.paused) {
      muted = false
      start()
    } else {
      muted = true
      music.pause()
      click?.pause()
      setStatus('muted')
    }
  }
  function visibility() {
    if (document.hidden) {
      resume = !music.paused
      music.pause()
      click?.pause()
    } else if (resume) {
      resume = false
      start()
    }
  }
  listen()
  button.addEventListener('click', toggle)
  document.addEventListener('visibilitychange', visibility)
  return () => {
    disposed = true
    stopListening()
    button.removeEventListener('click', toggle)
    document.removeEventListener('visibilitychange', visibility)
    music.pause()
    muted = false
  }
}
