import { scenes } from './data/weddingConfig'
import {
  clamp,
  ease,
  paintingOpacity,
  position,
  shot,
  still,
} from './cameraJourney'
import { createScenery } from './sceneryTimeline'

const q = (s) => document.querySelector(s)
const move = (x, y, zoom, roll = 0) =>
  `translate3d(${x}%,${y}%,0) scale(${zoom}) rotate(${roll}deg)`

// Only transforms and opacity change during a scroll. Measure the actual
// chapter anchors on refresh, including after font and orientation changes.
export function createDirector(motion, reduced) {
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const lake = q('.lake'),
    valley = q('.valley'),
    veil = q('.veil'),
    simple = q('.simple')
  const story = q('#story'),
    journey = q('.journey')
  const scenery = !reduced && createScenery(loadArtwork)
  const parts = scenes.map(({ id }) => {
    const plate = q('[data-plate="' + id + '"]')
    const moment = q('[data-moment="' + id + '"]')
    return {
      id,
      plate,
      moment,
      stop: document.getElementById(id),
      letter: moment.querySelector('.letter'),
      canopy: plate?.querySelector('.canopy'),
      vista: plate?.querySelector('.vista'),
      coast: plate?.querySelector('.coast'),
      artwork: [],
    }
  })
  let y = scrollY,
    lastTime = performance.now(),
    lastScroll,
    geometry
  function measure() {
    geometry = {
      anchors: parts.map(({ stop }) => journey.offsetTop + stop.offsetTop),
      storyStart: story.offsetTop,
    }
    for (const part of parts) part.artwork = pendingImages(part.plate)
    lastScroll = undefined
  }
  function update() {
    const top = scrollY
    // Ignore the new CSS chapter heights until React replaces this director.
    if (preference.matches !== reduced || top === lastScroll) return
    lastScroll = top
    const now = performance.now()
    const speed = Math.abs(top - y) / Math.max(10, now - lastTime)
    y = top
    lastTime = now
    const { anchors, storyStart } = geometry
    const { step, time } = position(top, anchors)
    const gate = clamp(top / storyStart)
    const flight = clamp((time + 7) / 14)
    const into = ease(-8, -1, time)
    const finish = ease(88, 99, time)
    const travel = (gate * 8 + Math.max(-8, time) + 8) / 116
    Object.assign(motion, {
      flight,
      step,
      travel,
      wind: Math.min(3, speed),
      pulse: Math.sin(ease(0.2, 0.8, step - Math.floor(step)) * Math.PI),
    })
    const zoom = reduced ? 1 : 1 + (0.36 * gate + 0.32 * into) * (1 - finish)
    lake.classList.toggle('idle', time > 11 && time < 89)
    lake.style.transform = move(0, 0, zoom)
    const descent = ease(3, 11, time)
    valley.style.opacity = into * (1 - ease(10, 11, time))
    valley.style.transform = reduced
      ? 'none'
      : move(
          (0.5 - flight) * 9 * flight,
          -22 * descent,
          1 + 0.61 * flight + 0.38 * descent,
        )
    veil.style.opacity = gate * 0.67 * (1 - into) + finish * 0.26
    simple.classList.toggle('idle', flight <= 0 || flight >= 0.96)
    simple.style.opacity = reduced
      ? into * (1 - ease(6, 10, time))
      : ease(0, 0.22, flight) * (1 - ease(0.75, 0.96, flight))
    simple.style.transform = reduced
      ? 'none'
      : `translate3d(${(flight - 0.5) * 141}vw,${Math.sin(flight * 7) * 6}vh,0)`
    if (scenery) scenery(time)

    parts.forEach(
      ({ id, moment, letter, plate, canopy, vista, coast, artwork }, i) => {
        const delta = step - i
        if (Math.abs(delta) < 1.8 && artwork.length) {
          loadArtwork(artwork)
          artwork.length = 0
        }
        const view = reduced ? still(id, delta) : shot(id, time)
        const visible = view && view.caption > 0
        moment.style.visibility = visible ? 'visible' : 'hidden'
        const disabled = !visible || view.caption < 0.4
        if (moment.inert !== disabled) moment.inert = disabled
        if (plate) {
          plate.style.visibility = view ? 'visible' : 'hidden'
          plate.classList.toggle('idle', !view)
        }
        if (!view) return
        const { x, y, zoom, roll, z, caption } = view
        const dir = i % 2 === 0 ? -1 : 1
        if (visible) {
          moment.style.opacity = caption
          letter.style.transform = reduced
            ? 'none'
            : `translate3d(${-z * dir * 12}vw,${-z * 14}vh,${z * 370}px) rotateY(${dir * z * 21}deg)`
        }
        if (!plate) return
        plate.style.opacity = reduced ? view.opacity : paintingOpacity(id, time)
        // Keep the edge of each painting outside the viewport even when the
        // camera looks down. The canopy is anchored to the upper edge.
        const pan = Math.sign(x) * Math.min(Math.abs(x), 1.8 + zoom * 46)
        const tilt = Math.max(-1.5 - zoom * 38, y)
        vista.style.transform = move(pan, tilt, 1.04 + zoom, roll)
        // A fixed Baraat procession, with the road and bunting still drifting.
        const breeze = reduced ? 0 : 2 * Math.max(-1, Math.min(delta * 3, 1))
        canopy.style.transform = move(
          1.2 * pan + dir * breeze,
          -Math.abs(y) * 0.76 - Math.abs(breeze) - Math.abs(roll) * 2,
          1.08 + zoom * 1.4,
          roll,
        )
        if (coast)
          coast.style.transform = move(
            pan * 0.38 - breeze,
            tilt * 0.4,
            1.1 + zoom * 0.48,
          )
      },
    )
  }
  measure()
  return { update, measure }
}

// Portrait layouts don't draw the desktop shoreline. Re-evaluate on rotation.
function pendingImages(plate) {
  if (!plate) return []
  const wide = matchMedia('(min-aspect-ratio: 1.08/1)').matches
  return [...plate.querySelectorAll('img[data-src]:not([src])')].filter(
    (img) => wide || !img.closest('.coast'),
  )
}

function loadArtwork(images) {
  // The canopy, reflections and painting often use the same WebP. Warm
  // one copy ahead of the transition, while the layer is still hidden.
  const queued = new Set()
  for (const image of images) {
    if (image.hasAttribute('src')) continue
    const src = image.dataset.src
    image.src = src
    if (queued.has(src)) continue
    queued.add(src)
    image.decode?.().catch(() => {})
  }
}

export function preloadChapter(id) {
  const plate = q('[data-plate="' + id + '"]')
  loadArtwork(pendingImages(plate))
}
