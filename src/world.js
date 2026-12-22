import * as T from 'three'

const pi = Math.PI,
  tau = pi * 2
const clamp = (x) => Math.max(0, Math.min(1, x))
function petalShape() {
  const s = new T.Shape()
  s.moveTo(0, -1)
  s.bezierCurveTo(-1.32, 0.17, -0.54, 1.49, 0, 0.78)
  s.bezierCurveTo(0.58, 1.49, 1.28, 0.17, 0, -1)
  const g = new T.ShapeGeometry(s, 5)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++)
    p.setZ(i, p.getX(i) ** 2 * 0.48 + p.getY(i) ** 2 * 0.19)
  g.computeVertexNormals()
  return g
}

// A pair of projected, shallow relief meshes. The atlas supplies feather
// detail. The camber and banking are evaluated in object space.
function fantail(atlas, index) {
  const geo = new T.PlaneGeometry(1, 0.5, 42, 20)
  const uv = geo.attributes.uv,
    pos = geo.attributes.position
  const rest = pos.array.slice()
  for (let k = 0; k < uv.count; k++) {
    uv.setY(k, uv.getY(k) * 0.5 + (index ? 0 : 0.5))
  }
  const bird = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      map: atlas,
      transparent: true,
      depthWrite: false,
      alphaTest: 0.019,
      side: T.DoubleSide,
    }),
  )
  bird.frustumCulled = false
  bird.userData.glide = (time, bank) => {
    const angle = 0.13 * Math.sin(time * 3.8 + index * 2) + bank * 0.1
    for (let k = 0; k < pos.count; k++) {
      const x = rest[k * 3],
        y = rest[k * 3 + 1]
      const reach = Math.max(0, Math.abs(x) - 0.112)
      const span = reach * clamp((index ? 0.13 - y : y + 0.136) * 7)
      const shoulder = clamp(1 - Math.abs(x) * 6)
      const camber = 0.081 * shoulder * Math.cos(y * 5) - 0.13 * span
      pos.setXYZ(
        k,
        x,
        y * Math.cos(angle) + span * Math.sin(angle),
        camber + span * Math.cos(angle) * 0.19 + y * Math.sin(angle),
      )
    }
    pos.needsUpdate = true
  }
  return bird
}

// Brass pendants and strings of pearl beads, laid across a real perspective
// frustum. At the chapter boundary the camera passes under the next arch.
function toran() {
  const group = new T.Group()
  const brass = new T.MeshStandardMaterial({
    color: 0xe7a14a,
    roughness: 0.24,
    metalness: 0.48,
    emissive: 0x5e2709,
  })
  const bellProfile = [
    [0.001, 0.23],
    [0.04, 0.22],
    [0.045, 0.18],
    [0.068, 0.17],
    [0.065, 0.15],
    [0.096, 0.12],
    [0.104, 0.08],
    [0.12, 0.045],
    [0.155, 0.018],
    [0.157, 0],
    [0.115, 0.012],
    [0.02, 0.07],
    [0.001, 0.07],
  ]
  const bells = new T.InstancedMesh(
    new T.LatheGeometry(
      bellProfile.map((v) => new T.Vector2(...v)),
      24,
    ),
    brass,
    14,
  )
  const beads = new T.InstancedMesh(
    new T.SphereGeometry(1, 8, 6),
    new T.MeshStandardMaterial({ roughness: 0.37, metalness: 0.15 }),
    540,
  )
  const helper = new T.Object3D()
  const color = new T.Color()
  let n = 0,
    m = 0
  function add(mesh, k, x, y, z, r) {
    helper.position.set(x, y, z)
    helper.scale.setScalar(r)
    helper.updateMatrix()
    mesh.setMatrixAt(k, helper.matrix)
  }
  function bead(x, y, z, r, c) {
    add(beads, n, x, y, z, r)
    beads.setColorAt(n++, color.setHex(c))
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const x = (0.154 + j * 0.052) * side,
        z = 0.06 * Math.sin(j * 1.6)
      const base = 0.433 - 0.027 * j - (j % 2) * 0.087
      for (let a = 0; a < 30; a++)
        bead(
          x,
          base + 0.023 + a * 0.0104,
          z,
          a % 6 === 0 ? 0.008 : 0.0053,
          a % 6 === 0 ? 0xffba55 : 0xfff1ca,
        )
      add(bells, m++, x, base, z, 0.104)
      bead(x, base - 0.004, z, 0.006, 0xe4983d)
    }
    for (let i = 0; i < 46; i++) {
      const f = i / 45
      bead(
        side * f * 0.47,
        0.525 - Math.sin(f * 2 * pi) * 0.042 - 0.132 * f,
        0,
        0.0068,
        i % 4 === 0 ? 0xf29a47 : 0xffeaac,
      )
    }
  }
  beads.count = n
  bells.count = m
  group.add(beads, bells)
  group.userData.destroy = () => {
    beads.dispose()
    bells.dispose()
  }
  return group
}

export function createWorld(canvas, motion, fallback) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: innerWidth >= 850,
    powerPreference: 'low-power',
  })
  const camera = new T.PerspectiveCamera(48, 1, 0.1, 70)
  const scene = new T.Scene()
  const sun = new T.DirectionalLight(0xfff0e4, 2.15)
  sun.position.set(-4, 7, 4)
  scene.add(new T.HemisphereLight(0xfff9f3, 0xffdbdd, 2.04), sun)
  const petals = new T.InstancedMesh(
    petalShape(),
    new T.MeshLambertMaterial({
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      emissive: 0x411322,
    }),
    136,
  )
  const dots = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({
      color: 0xfff5cc,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    }),
    70,
  )
  petals.frustumCulled = dots.frustumCulled = false
  const arch = toran()
  scene.add(petals, dots, arch)
  let birds = [],
    atlas,
    ready = false,
    archReady = false
  const obj = new T.Object3D(),
    color = new T.Color()
  const seeds = Array.from({ length: petals.count }, (_, i) => [
    Math.random(),
    Math.random(),
    Math.random(),
    Math.random(),
  ])
  const palettes = [
    [0xfa98ac, 0xffc0d4, 0xe3759f, 0xffc4b7],
    [0xffc759, 0xff9144, 0xfff2b0, 0xffdb64],
    [0xfbc4ff, 0xa6afff, 0xfde6b9, 0xffda94],
    [0xd64b57, 0xfcb892, 0xea4f71, 0xffcc82],
  ]
  let tone = -1,
    raf,
    wind = 0,
    t = 0,
    last = 0,
    slow = 0,
    frames = 0,
    previousFrame = 0,
    lowQuality = false,
    lastTravel,
    disposed = false
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio,
        lowQuality ? 0.9 : innerWidth < 850 ? 1.25 : 1.5,
      ),
    )
    renderer.setSize(innerWidth, innerHeight, false)
    petals.count = lowQuality ? 30 : innerWidth < 850 ? 56 : 100
    dots.count = Math.min(petals.count, lowQuality ? 16 : 55)
  }
  function dispose() {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
    document.removeEventListener('visibilitychange', visibility)
    canvas.removeEventListener('webglcontextlost', lost)
    scene.traverse((m) => {
      m.geometry?.dispose()
      m.material?.dispose()
    })
    arch.userData.destroy()
    atlas?.dispose()
    petals.dispose()
    dots.dispose()
    renderer.dispose()
  }
  function lost() {
    dispose()
    fallback()
  }
  function visibility() {
    cancelAnimationFrame(raf)
    last = previousFrame = 0
    frames = slow = 0
    if (!document.hidden) raf = requestAnimationFrame(draw)
  }
  document.addEventListener('visibilitychange', visibility)
  window.addEventListener('resize', resize)
  canvas.addEventListener('webglcontextlost', lost)
  resize()
  function draw(now) {
    const frameTime = previousFrame ? now - previousFrame : 0
    previousFrame = now
    if (frameTime < 500 && frames++ > 18) {
      slow = frameTime > 36 ? slow + 1 : Math.max(0, slow - 0.5)
      if (slow > 16) {
        if (lowQuality) return lost()
        lowQuality = true
        frames = slow = 0
        resize()
      }
    }
    const moving = motion.travel !== lastTravel
    const minFrameTime = moving && !lowQuality ? 0 : 31
    const elapsed = last ? now - last : 16
    if (elapsed < minFrameTime && last) {
      raf = requestAnimationFrame(draw)
      return
    }
    last = now
    lastTravel = motion.travel
    if (!atlas && motion.step >= -1.1 && motion.step < 0.6) {
      atlas = new T.TextureLoader().load(
        '/art/fantails.webp',
        () => {
          if (disposed) return
          renderer.initTexture(atlas)
          ready = true
        },
        undefined,
        lost,
      )
      atlas.colorSpace = T.SRGBColorSpace
      birds = [fantail(atlas, 0), fantail(atlas, 1)]
      scene.add(...birds)
      // Start the bird and bell shaders during the photo gallery, before
      // either object needs to draw its first frame on a scrolling page.
      renderer.compile(scene, camera)
    }
    const dt = Math.min(elapsed, 50) * 0.001
    t += dt
    wind += motion.wind * dt * 0.085
    motion.wind *= 0.9
    const step = motion.step ?? -2,
      p = motion.flight,
      travel = motion.travel,
      turn = motion.pulse || 0,
      a = camera.aspect
    // One camera dolly for each hinge of the story.
    const offset = step - Math.floor(step)
    const cam = camera.position
    const progress = Math.max(0, step + 0.6)
    cam.set(
      0.48 * Math.sin(Math.PI * progress),
      -0.44 * Math.sin(progress * tau),
      12 - 28 * travel,
    )
    const toneNow =
      step > 2.5 && step < 3.5
        ? 1
        : step >= 3.5 && step < 4.5
          ? 2
          : step >= 4.5 && step < 6.6
            ? 3
            : 0
    if (toneNow !== tone) {
      tone = toneNow
      for (let i = 0; i < 136; i++)
        petals.setColorAt(i, color.setHex(palettes[tone][i % 4]))
      petals.instanceColor.needsUpdate = true
    }
    // Hang the bells over the palace and street, leaving the moonrise
    // and the ascent into the clouds unobstructed.
    const passage =
      ((step > 1 && step < 3) || (step > 4 && step < 5)) &&
      offset > 0.24 &&
      offset < 0.82
    // A driver can defer uploading the instanced geometry until its first
    // draw. Warm it once in a quiet gallery frame, then clear that frame
    // with the normal render before it is presented.
    if (!archReady && ready && !moving && step < 0) {
      arch.visible = true
      arch.position.set(cam.x, cam.y, cam.z - 3)
      renderer.setScissorTest(true)
      renderer.setScissor(0, 0, 1, 1)
      renderer.render(scene, camera)
      renderer.setScissorTest(false)
      archReady = true
    }
    arch.visible = passage
    if (passage) {
      archReady = true
      const u = clamp((offset - 0.24) / 0.58),
        dist = 10 - u * 6.6
      const h = 8.9
      arch.position.set(
        cam.x + 0.11 * Math.sin(step * pi),
        cam.y +
          h * (0.365 * (1 - u) ** 3 - 0.105 * Math.sin(u * pi) + 0.18 * u ** 4),
        cam.z - dist,
      )
      arch.scale.set(h * a, h, h * Math.min(a, 1))
      arch.rotation.z = 0.028 * Math.sin(step * pi * 2)
    }
    const inJourney = step > -0.8
    for (let i = 0; i < petals.count; i++) {
      const [u, b, c, d] = seeds[i]
      const depth = 1 + ((c * 19 - 28 * travel + 38) % 19)
      const x =
        (((u + t * 0.009 + wind * 0.16) % 1) - 0.5) * a * 15 +
        Math.sin(t * 0.75 + u * 40) * 0.34
      const y = (0.5 - ((b + t * (0.037 + d * 0.022) + wind * 0.05) % 1)) * 16
      obj.position.set(x, y, cam.z - depth)
      obj.rotation.set(
        t * 0.99 + d * 21,
        0.72 * Math.sin(t + c * 47),
        t * 0.75 + b * 13 + progress,
      )
      const clear =
        Math.abs((x - cam.x) / depth) < a * 0.25 &&
        Math.abs((y - cam.y) / depth - 0.1) < 0.33
      const scale =
        Math.min(0.017 + d * 0.039, depth * 0.011) *
        clamp((depth - 1) * 0.6) *
        clamp(20 - depth)
      obj.scale.setScalar(
        scale * ((clear ? 0.18 : 1) + (inJourney ? turn * 1.1 : 0)),
      )
      obj.updateMatrix()
      petals.setMatrixAt(i, obj.matrix)
      if (i < dots.count) {
        obj.position.set(-x, cam.y - y, cam.z - depth)
        obj.scale.setScalar(
          depth *
            (0.0016 + 0.0014 * Math.sin(i + t * 2)) *
            (tone === 2 ? 1.6 : 0.68),
        )
        obj.updateMatrix()
        dots.setMatrixAt(i, obj.matrix)
      }
    }
    petals.instanceMatrix.needsUpdate = dots.instanceMatrix.needsUpdate = true
    dots.visible = inJourney
    birds.forEach((bird, i) => {
      bird.visible = ready && p > 0.01 && p < 0.99
      if (!bird.visible) return
      const depth = 10 - 6.2 * p + i * 1.15
      const height = depth * 0.89,
        width = height * a
      const size =
        Math.min(width * 0.62, height * 0.48) *
        (i ? 0.85 : 1) *
        (0.58 + 0.92 * p)
      const x =
        width * (p - 0.5) * 1.73 +
        (i ? 1 : -1) * Math.min(width * 0.19, height * 0.2)
      const y =
        height *
        ((i ? -0.14 : 0.032) +
          0.051 * Math.sin(p * tau * 1.3 + i) +
          0.009 * Math.sin(2 * t + i))
      bird.position.set(cam.x + x, cam.y + y, cam.z - depth)
      bird.scale.setScalar(size)
      bird.rotation.set(
        0.04 * Math.sin(t * 2),
        0.18 * Math.sin(p * 6),
        0.095 * Math.sin(t * 1.4 + i) + 0.14 * Math.cos(p * 8 + i),
      )
      bird.userData.glide(t, Math.sin(p * tau))
      bird.material.opacity = clamp(Math.min(p, 1 - p) * 7)
    })
    renderer.render(scene, camera)
    raf = requestAnimationFrame(draw)
  }
  raf = requestAnimationFrame(draw)
  return dispose
}
