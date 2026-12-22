import { scenes } from './data/weddingConfig'

const clamp = (x) => Math.max(0, Math.min(1, x))
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const fade = (a, b, x) => ease((x - a) / (b - a))
const q = (s) => document.querySelector(s)

// Everything uses the same reversible playhead. An integer is the centre
// of a scene. Native document anchors survive orientation and font changes.
export function createDirector(motion, reduced) {
  const lake = q('.lake'),
    valley = q('.valley'),
    veil = q('.veil'),
    simple = q('.simple')
  const flightStop = q('#flight')
  const story = q('#story'),
    journey = q('.journey')
  const parts = scenes.map((s) => {
    const plate = q('[data-plate="' + s.id + '"]')
    const moment = q('[data-moment="' + s.id + '"]')
    return {
      plate,
      moment,
      letter: moment.querySelector('.letter'),
      canopy: plate?.querySelector('.canopy'),
      vista: plate?.querySelector('.vista'),
      glow: plate?.querySelector('.glow'),
      artwork: [...(plate?.querySelectorAll('img[data-src]') ?? [])],
    }
  })
  let y = scrollY
  let time = performance.now()
  let lastScroll
  let lastLightweight
  let geometry
  function measure() {
    geometry = {
      start: journey.offsetTop,
      storyStart: story.offsetTop,
      span: flightStop.offsetHeight,
      ratio: innerWidth / innerHeight,
    }
    lastScroll = undefined
  }
  function update() {
    const now = performance.now(),
      top = scrollY
    const lightweight = motion.lightweight
    if (top === lastScroll && lightweight === lastLightweight) return
    lastScroll = top
    lastLightweight = lightweight
    const speed = Math.abs(top - y) / Math.max(10, now - time)
    y = top
    time = now
    const { start, storyStart, span, ratio } = geometry
    const step = Math.min(parts.length - 1, (top - start) / span)
    const gate = clamp(top / storyStart)
    const current = Math.max(-2, Math.round(step))
    const flight = clamp((step + 0.55) / 1.15)
    const into = fade(-0.77, -0.06, step)
    const finish = fade(parts.length - 1.8, parts.length - 1.25, step)
    const travel =
      (gate * 0.85 + Math.max(-0.78, step) + 0.78) / (parts.length + 0.63)
    const pulse = Math.sin(
      clamp((step - Math.floor(step) - 0.18) / 0.64) * Math.PI,
    )
    Object.assign(motion, {
      flight,
      step,
      wind: Math.min(3, speed),
      travel,
      pulse,
    })
    const zoom =
      1 +
      (reduced ? 0.012 : 0.36) * gate * (1 - finish) +
      0.32 * into * (1 - finish) * (reduced ? 0 : 1) +
      (ratio < 0.7 ? 0.1 : 0) * finish
    lake.style.transform = 'scale(' + zoom + ')'
    valley.style.opacity = into * (1 - fade(0.72, 0.9, step))
    valley.style.transform =
      'scale(' +
      (1 + (reduced ? 0.018 : 0.61) * flight) +
      ') translateX(' +
      (0.5 - flight) * (reduced ? 0 : 9) * flight +
      '%)'
    veil.style.opacity = gate * 0.67 * (1 - into) + finish * 0.26
    simple.style.opacity = reduced
      ? Number(current === 0)
      : fade(0, 0.22, flight) * (1 - fade(0.75, 0.96, flight))
    simple.style.transform =
      'translate(' +
      (reduced ? 0 : flight - 0.5) * 141 +
      'vw,' +
      (reduced ? 0 : Math.sin(flight * 7) * 6) +
      'vh)'
    // A pause around each stop lets guests read while still moving.
    parts.forEach(
      ({ moment, letter, plate, canopy, vista, glow, artwork }, i) => {
        const delta = step - i
        if (Math.abs(delta) < 1.85) loadArtwork(artwork)
        const active = reduced
          ? current === i
          : Math.abs(delta) < 0.84 && (!plate || delta > -0.675)
        moment.style.visibility = active ? 'visible' : 'hidden'
        moment.inert = current !== i
        if (plate) plate.style.visibility = active ? 'visible' : 'hidden'
        if (!active) return
        const wide = ratio >= 1.08
        const arrive = fade(-0.8, -0.28, delta)
        const leave = fade(0.25, 0.8, delta)
        const dir = i % 2 === 0 ? -1 : 1
        const strength = reduced ? 0 : 1
        const z = (leave + arrive - 1) * strength
        const copyFade = reduced
          ? Number(current === i)
          : fade(-0.5, -0.25, delta) * (1 - fade(0.24, 0.48, delta))
        moment.style.opacity = copyFade
        letter.style.transform =
          'translate3d(' +
          -z * dir * 12 +
          'vw,' +
          -z * 14 +
          'vh,' +
          z * 370 +
          'px) rotateY(' +
          dir * z * 21 +
          'deg)'
        if (!plate) return
        // Reveal the next view from the horizon, keeping the two portraits
        // out of a long cross-dissolve when the visitor stops mid-scroll.
        const iris = fade(-0.675, -0.32, delta)
        const radius = iris * 111
        plate.style.maskImage =
          reduced || lightweight || iris === 1
            ? 'none'
            : 'radial-gradient(circle farthest-corner at ' +
              (wide ? '68% 48%' : '50% 58%') +
              ', black ' +
              (radius - 11) +
              '%, transparent ' +
              radius +
              '%)'
        plate.style.opacity = reduced
          ? 1
          : i === parts.length - 2
            ? 1 - fade(0.36, 0.64, delta)
            : lightweight
              ? iris
              : 1
        const depth = strength * (0.115 * delta + leave * 0.67)
        vista.style.transform =
          'translate3d(' +
          -dir * delta * strength * (wide ? 3 : 1) +
          '%,0,0) scale(' +
          (1.082 + depth) +
          ')'
        canopy.style.transform =
          'translate3d(' +
          dir * strength * delta * 4 +
          '%,' +
          -strength * (Math.max(0, delta) * 7 + leave * 27) +
          '%,0) scale(' +
          (1.065 + strength * (Math.max(0, delta) * 0.27 + leave * 0.68)) +
          ')'
        glow.style.opacity =
          reduced || lightweight ? 0 : Math.max(leave, 1 - arrive) * 0.25
      },
    )
  }
  measure()
  return { update, measure }
}

function loadArtwork(images) {
  for (const image of images) {
    if (!image.hasAttribute('src')) image.src = image.dataset.src
  }
}

export function preloadChapter(id) {
  const plate = document.querySelector('[data-plate="' + id + '"]')
  if (plate) loadArtwork(plate.querySelectorAll('img[data-src]'))
}
