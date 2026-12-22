import React, { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scenes } from '../data/weddingConfig'
import { createDirector, preloadChapter } from '../director'
import Lenis from 'lenis'
gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })
// Give a paused transition a legible resting point. A held drag, wheel input
// or navigation action always takes priority over this short final glide.
function finishPassage(lenis, motion) {
  let held = false,
    timer,
    direction = 1,
    previous = scrollY
  function pause() {
    held = true
    clearTimeout(timer)
  }
  function release() {
    held = false
    schedule()
  }
  function schedule() {
    clearTimeout(timer)
    if (held) return
    if (scrollY !== previous) direction = Math.sign(scrollY - previous)
    previous = scrollY
    timer = setTimeout(() => {
      const step = motion.current.step
      if (
        held ||
        lenis.isScrolling === 'smooth' ||
        step < -0.48 ||
        step >= scenes.length - 1
      )
        return
      const fraction = step - Math.floor(step)
      if (fraction < 0.28 || fraction > 0.72) return
      const destination = direction > 0 ? Math.ceil(step) : Math.floor(step)
      if (destination < 0) return
      lenis.scrollTo(document.getElementById(scenes[destination].id), {
        duration: 0.82,
      })
    }, 465)
  }
  const handlers = {
    scroll: schedule,
    touchstart: pause,
    touchend: release,
    touchcancel: release,
    blur: pause,
    focus: release,
  }
  for (const [name, fn] of Object.entries(handlers))
    window.addEventListener(name, fn, { passive: true })
  return () => {
    clearTimeout(timer)
    for (const [name, fn] of Object.entries(handlers))
      window.removeEventListener(name, fn)
  }
}
function prefersLightweightRendering() {
  return Boolean(
    navigator.connection?.saveData ||
    (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4),
  )
}

export function useMotion(open) {
  const [reduced, set] = useState(
    matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [lightweight] = useState(prefersLightweightRendering)
  const motion = useRef({ travel: 0, flight: 0, wind: 0, lightweight })
  const scroller = useRef(),
    wasOpen = useRef(false)
  const go = (id) => {
    preloadChapter(id)
    const el = document.getElementById(id)
    if (scroller.current)
      scroller.current.scrollTo(el, {
        duration: 1.42,
        easing: (t) => (1 - Math.cos(Math.PI * t)) / 2,
      })
    else el.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
  }
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const handle = () => set(mq.matches)
    mq.addEventListener('change', handle)
    return () => mq.removeEventListener('change', handle)
  }, [])
  useEffect(() => {
    if (!open) return
    const lenis = reduced
      ? null
      : new Lenis({ lerp: 0.095, smoothWheel: true, syncTouch: false })
    scroller.current = lenis
    const tick = (time) => lenis?.raf(time * 1000)
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
    }
    const ctx = gsap.context(() => {
      const scene = createDirector(motion.current, reduced)
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: scene.update,
        onRefresh: () => {
          scene.measure()
          scene.update()
        },
      })
      if (!reduced) {
        gsap.to('.invite', {
          opacity: 0,
          y: -55,
          scale: 1.07,
          ease: 'none',
          scrollTrigger: {
            start: 0,
            end: '55%',
            trigger: '#welcome',
            scrub: true,
          },
        })
        gsap.utils.toArray('.reveal').forEach((el) =>
          gsap.from(el, {
            y: 45,
            opacity: 0,
            rotationX: -6,
            duration: 0.84,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 95%', once: true },
          }),
        )
        gsap.fromTo(
          '.gallery',
          { z: -110, rotateY: -4 },
          {
            z: 45,
            rotateY: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: '#story',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          },
        )
      }
      scene.update()
    })
    const detach = lenis && finishPassage(lenis, motion)
    const observer = new ResizeObserver(() => ScrollTrigger.refresh())
    observer.observe(document.querySelector('main'))
    const frame = requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      if (!wasOpen.current) {
        wasOpen.current = true
        go('story')
      }
    })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      detach?.()
      ctx.revert()
      gsap.ticker.remove(tick)
      lenis?.destroy()
      scroller.current = null
    }
  }, [open, reduced])
  return { motion, reduced, go }
}
export function Landscape({ motion, open, reduced }) {
  const canvas = useRef()
  const [flat, setFlat] = useState(true)
  useEffect(() => {
    if (!open || reduced || motion.current.lightweight) {
      setFlat(true)
      return
    }
    let gone = false,
      stop
    const fallback = () => {
      if (gone) return
      motion.current.lightweight = true
      setFlat(true)
    }
    const id = setTimeout(() => {
      import('../world')
        .then(({ createWorld }) => {
          if (gone) return
          stop = createWorld(canvas.current, motion.current, fallback)
          setFlat(false)
        })
        .catch(fallback)
    }, 500)
    return () => {
      gone = true
      clearTimeout(id)
      stop?.()
    }
  }, [open, reduced, motion])
  return (
    <div className={'landscape' + (flat ? ' flat' : '')} aria-hidden="true">
      <div className="lake">
        <picture>
          <source
            media="(orientation: portrait)"
            srcSet="/art/lake-tall.webp"
          />
          <img fetchPriority="high" src="/art/lake-wide.webp" alt="" />
        </picture>
        <div className="shimmer">
          {Array.from({ length: flat ? 4 : 8 }, (_, i) => (
            <i
              key={i}
              style={{
                left: 19 + ((i * 17) % 62) + '%',
                top: 74 + ((i * 11) % 22) + i * 0.43 + '%',
                animationDelay: -i * 0.816 + 's',
              }}
            />
          ))}
        </div>
      </div>
      {open && (
        <>
          <img className="valley" src="/art/valley.webp" alt="" />
          <div className="veil" />
          <Plates />
          <div className="simple">
            <i />
            <i />
          </div>
        </>
      )}
      <canvas ref={canvas} />
      {flat &&
        !reduced &&
        Array.from({ length: 7 }, (_, i) => (
          <i
            key={i}
            className="petal"
            style={{
              left: ((i * 37) % 110) - 7 + '%',
              animationDuration: 10 + (i % 6) + 's',
              animationDelay: -i * 2.7 + 's',
            }}
          />
        ))}
    </div>
  )
}

function Plates() {
  return (
    <div className="plates">
      {scenes
        .filter((s) => s.image)
        .map((s) => (
          <div
            className={'plate art-' + s.id}
            key={s.id}
            data-plate={s.id}
            style={{ '--sky': s.sky, '--light': s.light }}
          >
            <div className="vista">
              <img
                className="painting"
                data-src={s.image}
                alt=""
                fetchPriority="low"
                decoding="async"
              />
            </div>
            <div className="canopy">
              <img
                data-src={s.image}
                alt=""
                fetchPriority="low"
                decoding="async"
              />
              <img
                data-src={s.image}
                alt=""
                fetchPriority="low"
                decoding="async"
              />
            </div>
            <div className="glow" />
          </div>
        ))}
    </div>
  )
}
