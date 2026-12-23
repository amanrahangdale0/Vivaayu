// Time is a percentage of the scroll distance from the valley to the farewell.
// Each hold has a native document anchor. The same coordinates drive the menu,
// the captions, the paintings and the independent foreground layers.
export const stops = [0, 15, 28, 39, 58, 70, 85, 100]
// Fade in, fully cover the painting swap, fade out.
export const passages = {
  haveli: [18, 21, 22.5, 26],
  marigolds: [30.8, 32.9, 34.5, 36.7],
  dusk: [42, 44.9, 52, 55.8],
  road: [60.6, 63, 64.7, 67.2],
  clouds: [73.6, 76.4, 79.3, 83.7],
}
export const clamp = (x) => Math.max(0, Math.min(1, x))

// The sunset spans almost two screens, while Mandap to Haldi is just over
// one. Scale arrow timing with distance and keep menu navigation shorter.
export function travelSeconds(screens, source) {
  if (source === 'advance') return Math.min(3.85, 1.55 + Math.max(0.9, screens))
  return Math.min(3.6, 1.35 + 0.62 * Math.log2(1 + screens))
}

// Ease the speed up and down over the outer quarters. A steady middle
// keeps the camera from racing through the artwork at the halfway point.
export function glide(t) {
  const ramp = 0.25
  const edge = Math.min(t, 1 - t)
  const x = edge / ramp
  const distance = edge < ramp ? ramp * x ** 3 * (1 - x / 2) : edge - ramp / 2
  const progress = distance / (1 - ramp)
  return t < 0.5 ? progress : 1 - progress
}

export function ease(a, b, time) {
  const t = clamp((time - a) / (b - a))
  return t * t * (3 - 2 * t)
}

// Preserve the continuous chapter index used by the existing WebGL particles.
// Interpolate between measured anchor offsets to avoid rounding on phones.
export function position(top, anchors) {
  const last = anchors.length - 1
  if (top >= anchors[last]) return { step: last, time: 100 }
  if (top < anchors[0]) {
    const step = (top - anchors[0]) / (anchors[1] - anchors[0])
    return { step, time: step * stops[1] }
  }
  const i = anchors.findIndex((offset) => offset > top) - 1
  const f = (top - anchors[i]) / (anchors[i + 1] - anchors[i])
  return { step: i + f, time: stops[i] + f * (stops[i + 1] - stops[i]) }
}

// In, at rest, release, out. Poses describe the view relative to its
// resting composition in x%, y%, extra zoom and degrees of roll.
const shots = {
  flight: { at: [-6, -1, 3, 9] },
  twirl: {
    at: [6, 13, 17, 21],
    from: [0, 19, 0.08, 0],
    to: [-18, 15, 0.36, 0],
  },
  mandap: {
    at: [22, 27, 29.5, 33],
    from: [9, -12, 0.18, 0],
    to: [-12, -32, 0.57, -3],
  },
  haldi: {
    at: [33.5, 38, 41, 45],
    from: [4, -13, 0.19, 1.5],
    to: [0, 48, 0.13, 0],
  },
  sangeet: {
    at: [51, 57, 59.5, 63.5],
    from: [0, 36, 0.16, 0],
    to: [-38, 2, 0.23, 0],
  },
  baraat: {
    at: [63.5, 68, 73.5, 78],
    from: [22, 0, 0.45, 0],
    to: [0, 54, 0.18, 0],
  },
  wedding: {
    at: [78, 84, 88, 94],
    from: [0, 12, 0.25, 0],
    to: [0, -8, 0.34, 0],
  },
  venue: { at: [91, 98, 101, 102] },
}

export function shot(id, time) {
  const {
    at: [start, land, release, end],
    from,
    to,
  } = shots[id]
  if (time <= start || time >= end) return null
  const entry = 1 - ease(start, land, time)
  const exit = ease(release, end, time)
  const z = exit - entry
  const [x, y, zoom, roll] = (exit ? to : from) || [0, 0, 0, 0]
  const amount = Math.abs(z)
  // The camera settles first. The text then turns into view as before.
  const caption = ease(0.43, 0.98, 1 - entry) * (1 - ease(0, 0.53, exit))
  return {
    x: x * amount,
    y: y * amount,
    zoom: zoom * amount,
    roll: roll * amount,
    z,
    caption,
  }
}

// Reduced motion blends consecutive paintings without moving the camera.
export function still(id, delta) {
  if (Math.abs(delta) >= 0.64) return null
  return {
    x: 0,
    y: 0,
    zoom: 0,
    roll: 0,
    z: 0,
    caption: 1 - ease(0.36, 0.5, Math.abs(delta)),
    opacity:
      ease(-0.64, -0.36, delta) *
      (id === 'wedding' ? 1 - ease(0.36, 0.64, delta) : 1),
  }
}

// The brief overlaps between paintings are hidden behind the passing scenery.
// The first descent and last return blend directly into the underlying lake.
export function paintingOpacity(id, time) {
  if (id === 'twirl') return ease(6, 10, time)
  if (id === 'wedding') return 1 - ease(89, 94, time)
  return 1
}
