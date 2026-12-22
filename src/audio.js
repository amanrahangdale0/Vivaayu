import { wedding } from './data/weddingConfig'

let music
let click
let muted = false

export function unlock() {
  if (!music) {
    music = new Audio(wedding.backgroundMusic)
    music.loop = true
    music.volume = 0.45
    music.muted = muted

    click = new Audio(wedding.clickSound)
    click.volume = 0.15
  }

  music.play().catch(() => {})
  playClick()
}

export function playClick() {
  if (!click || muted || document.hidden) return
  if (click.currentTime > 0) click.currentTime = 0
  click.play().catch(() => {})
}

export function silence(value) {
  muted = value
  if (music) music.muted = muted
  if (muted && click) click.pause()
  if (!muted && music?.paused && !document.hidden) music.play().catch(() => {})
}

document.addEventListener('visibilitychange', () => {
  if (!music) return
  if (document.hidden) {
    music.pause()
    click.pause()
  } else {
    music.play().catch(() => {})
  }
})
