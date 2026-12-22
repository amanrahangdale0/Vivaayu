import { gsap } from 'gsap'
import { passages } from './cameraJourney'

// This paused timeline is sampled by ScrollTrigger, never by a timer. Each
// passage completely covers the swap of the two original illustrations.
export function createScenery() {
  const timeline = gsap.timeline({
    paused: true,
    defaults: { ease: 'sine.inOut' },
  })
  const layers = []
  function show(selector, start, opaque, depart, end) {
    const el = document.querySelector(selector)
    layers.push({
      el,
      start,
      end,
      images: [...el.querySelectorAll('img[data-src]:not([src])')],
    })
    timeline
      .fromTo(
        selector,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: opaque - start },
        start,
      )
      .to(selector, { autoAlpha: 0, duration: end - depart }, depart)
  }
  function track(selector, from, to, start, end) {
    timeline.fromTo(selector, from, { ...to, duration: end - start }, start)
  }
  function dolly(name, start, end, from, to) {
    track(name + ' .view', from, to, start, end)
    track(
      name + ' .near',
      { ...from, scale: from.scale + 0.07 },
      { ...to, scale: to.scale + 0.015 },
      start,
      end,
    )
  }

  for (const [name, range] of Object.entries(passages))
    show('.' + name, ...range)
  show('.shore-mist', 4.5, 8, 10, 14)
  track('.shore-mist', { yPercent: 25 }, { yPercent: -34 }, 4.5, 14)
  show('.lake-mirror', 8, 10, 11.3, 14)

  dolly(
    '.haveli',
    18,
    21.7,
    { xPercent: 14, yPercent: -8, scale: 1.36 },
    { xPercent: 0, yPercent: 0, scale: 1 },
  )
  // Push through the central arch after panning to face the facade.
  track('.haveli', { scale: 1 }, { scale: 2.15 }, 22, 26)

  dolly(
    '.marigolds',
    30,
    37.5,
    { xPercent: 9, yPercent: 10, rotation: 2.8, scale: 1.35 },
    { xPercent: -6, yPercent: 0, rotation: 0, scale: 1.62 },
  )

  // As the camera lifts, the horizon sinks. Sunset and moonrise share
  // a single short passage, then the lake rises back under the dancers.
  track(
    '.horizon',
    { yPercent: -10, scale: 1.3 },
    { yPercent: 7, scale: 1.16 },
    42,
    48.5,
  )
  timeline.to('.horizon', { yPercent: -9, scale: 1.26, duration: 7 }, 48.5)
  track('.sunset, .golden-path', { opacity: 1 }, { opacity: 0 }, 45.8, 49.8)
  track('.setting-sun', { yPercent: -230 }, { yPercent: 110 }, 44, 48.1)
  track('.setting-sun', { opacity: 1 }, { opacity: 0 }, 47, 48)
  track('.blue-hour, .night-haze', { opacity: 0 }, { opacity: 1 }, 47, 51.5)
  track('.moon', { opacity: 0 }, { opacity: 1 }, 47.6, 49)
  track(
    '.moon',
    { y: '32vh', xPercent: -65 },
    { y: '0vh', xPercent: 0 },
    47.3,
    52.3,
  )
  track(
    '.high-cloud',
    { xPercent: -30, yPercent: -50 },
    { xPercent: 14, yPercent: 45 },
    42,
    56,
  )
  track('.high-cloud', { opacity: 0.54 }, { opacity: 0.12 }, 45, 50)

  dolly(
    '.road',
    60.6,
    64.5,
    { xPercent: 24, scale: 1.55 },
    { xPercent: 0, scale: 1.02 },
  )
  track('.last-night', { opacity: 1 }, { opacity: 0 }, 61.2, 64.6)
  track('.road', { scale: 1 }, { scale: 1.58 }, 64.5, 67.4)

  // The fog fills the entire field of view before the wedding is seen.
  show('.fog-light', 75.1, 77.8, 78.5, 82.3)
  track(
    '.bank-high',
    { xPercent: -25, yPercent: -70 },
    { xPercent: 31, yPercent: 33 },
    73.6,
    83,
  )
  track(
    '.bank-middle',
    { xPercent: 31, yPercent: -28 },
    { xPercent: -45, yPercent: 55 },
    74.3,
    83.7,
  )
  track(
    '.bank-low',
    { xPercent: -35, yPercent: -5 },
    { xPercent: 29, yPercent: 48 },
    74.6,
    82.8,
  )

  track('.homecoming', { autoAlpha: 0 }, { autoAlpha: 1 }, 90, 95)
  layers.push({
    el: document.querySelector('.homecoming'),
    start: 90,
    end: 101,
    images: [],
  })
  track(
    '.homecoming .drift',
    { scale: 2, opacity: 1 },
    { scale: 1, opacity: 0.58 },
    91,
    99,
  )

  return (time) => {
    for (const { el, start, end, images } of layers) {
      el.classList.toggle('idle', time <= start || time >= end)
      if (images.length && start - time < 14 && time - end < 8) {
        for (const img of images) img.src = img.dataset.src
        images.length = 0
      }
    }
    timeline.time(Math.max(0, time), true)
  }
}
