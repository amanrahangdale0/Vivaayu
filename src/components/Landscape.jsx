import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scenes } from '../data/weddingConfig'
import { createDirector, preloadChapter } from '../director'
import { Scenery, Shore } from './Scenery'
import Lenis from 'lenis'
gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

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
    if (scroller.current) {
      // Give the sunset time to unfold when using Continue. Menu jumps
      // still take the short route, and manual scrolling never snaps.
      const next = scenes[Math.round(motion.current.step) + 1]?.id === id
      // Focusing a control can scroll the page before Lenis receives the
      // native scroll event. Use the document coordinate from this frame.
      const destination = Math.round(scrollY + el.getBoundingClientRect().top)
      scroller.current.scrollTo(destination, {
        duration: next ? (id === 'sangeet' ? 2.45 : 1.95) : 1.42,
        easing: (t) => (1 - Math.cos(Math.PI * t)) / 2,
      })
    } else el.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
  }
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const handle = () => set(mq.matches)
    mq.addEventListener('change', handle)
    return () => mq.removeEventListener('change', handle)
  }, [])
  useLayoutEffect(() => {
    if (!open) return
    // The motion preference changes chapter heights. Keep the same
    // ceremony in view if a guest switches the preference mid-journey.
    if (wasOpen.current && motion.current.step >= 0) {
      const scene = scenes[Math.round(motion.current.step)]
      document.getElementById(scene.id).scrollIntoView({ behavior: 'instant' })
    }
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
          {!reduced && <Scenery />}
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
            <Shore scene={s.id} />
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
            {s.id === 'twirl' && (
              <div className="lake-mirror">
                <img data-src={s.image} alt="" decoding="async" />
              </div>
            )}
          </div>
        ))}
    </div>
  )
}
