import React, { useEffect, useRef, useState } from 'react'
import { Expand, X } from 'lucide-react'
import { wedding as w } from '../data/weddingConfig'
import { playClick } from '../audio'

const photos = w.photos
const count = photos.length
const delay = 4500

// Keep each print mounted as it moves from the right, through the
// centre, to the left. The wraparound happens behind the visible stack.
function slotFor(photo, active) {
  const offset = (photo - active + count) % count
  if (offset === 0) return 'center'
  if (offset === 1) return 'right'
  if (offset === count - 1) return 'left'
  return offset < count / 2 ? 'after' : 'before'
}

export function Story({ reduced }) {
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(false)
  const [viewing, setViewing] = useState(false)
  const [holding, setHolding] = useState(false)
  const [keyboard, setKeyboard] = useState(false)
  const gallery = useRef(null)
  const modal = useRef(null)
  const start = useRef(null)
  const dragged = useRef(false)
  const wheel = useRef({ distance: 0, last: 0, changed: false })
  const photo = photos[index]

  function change(delta) {
    setIndex((i) => (i + delta + count) % count)
  }

  useEffect(() => {
    let inView = false
    const update = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.55
        update()
      },
      { threshold: 0.55 },
    )
    observer.observe(gallery.current)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  useEffect(() => {
    if (reduced || !visible || viewing || holding || keyboard || count < 2)
      return
    const timer = setTimeout(() => change(1), delay)
    return () => clearTimeout(timer)
  }, [index, visible, viewing, holding, keyboard, reduced])

  function down(e) {
    if (!e.isPrimary || e.button !== 0) return
    start.current = { x: e.clientX, y: e.clientY, pointer: e.pointerId }
    dragged.current = false
    e.target.setPointerCapture(e.pointerId)
    setHolding(true)
  }
  function move(e) {
    if (start.current?.pointer !== e.pointerId) return
    const dx = e.clientX - start.current.x
    if (
      Math.abs(dx) < 7 ||
      Math.abs(dx) < Math.abs(e.clientY - start.current.y)
    )
      return
    dragged.current = true
    if (!reduced && !viewing) {
      gallery.current.style.setProperty(
        '--drag',
        Math.max(-52, Math.min(52, dx * 0.5)) + 'px',
      )
    }
  }
  function up(e) {
    if (start.current?.pointer !== e.pointerId) return
    const dx = e.clientX - start.current.x
    const dy = e.clientY - start.current.y
    if (
      e.type === 'pointerup' &&
      Math.abs(dx) > Math.max(32, Math.abs(dy) * 1.2)
    ) {
      dragged.current = true
      change(dx < 0 ? 1 : -1)
    }
    start.current = null
    gallery.current.style.removeProperty('--drag')
    setHolding(false)
  }
  function swipeWheel(e) {
    if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
    const gesture = wheel.current
    if (e.timeStamp - gesture.last > 180) {
      gesture.distance = 0
      gesture.changed = false
    }
    gesture.last = e.timeStamp
    gesture.distance += e.deltaX
    if (!gesture.changed && Math.abs(gesture.distance) > 38) {
      gesture.changed = true
      change(gesture.distance > 0 ? 1 : -1)
    }
  }
  const gestures = {
    onClickCapture(e) {
      // A horizontal mouse drag can still generate a click on release.
      if (e.detail && dragged.current) e.stopPropagation()
    },
    onPointerDown: down,
    onPointerMove: move,
    onPointerUp: up,
    onPointerCancel: up,
    onLostPointerCapture: up,
    onWheel: swipeWheel,
  }
  return (
    <section
      id="story"
      className="chapter"
      onKeyDown={(e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
        e.preventDefault()
        if (!viewing) setKeyboard(true)
        change(e.key === 'ArrowLeft' ? -1 : 1)
      }}
    >
      <div className="reveal">
        <p className="eyebrow">With love from the {w.family} family</p>
        <h2>Our story</h2>
        <p className="verse">
          A rose, a ring, and a lifetime to come. Join us as we celebrate the
          wedding of Dr. {w.groom} {w.family} and Dr. {w.bride} {w.brideFamily}.
        </p>
      </div>
      <div
        className="gallery reveal"
        ref={gallery}
        role="group"
        aria-roledescription="carousel"
        aria-label="Family photos"
        {...gestures}
      >
        {photos.map((item, i) => (
          <div
            className={'slot ' + slotFor(i, index)}
            key={item.src}
            aria-hidden={i !== index}
          >
            <div className="print">
              <img
                src={item.small || item.src}
                loading="lazy"
                alt={item.alt}
                draggable="false"
                style={{ objectPosition: item.position }}
              />
              <span>{item.caption}</span>
              <Expand size={16} aria-hidden="true" />
            </div>
          </div>
        ))}
        <button
          type="button"
          className="enlarge"
          aria-label="Enlarge photo"
          aria-describedby="photo-position"
          aria-keyshortcuts="ArrowLeft ArrowRight"
          onFocus={(e) =>
            setKeyboard(e.currentTarget.matches(':focus-visible'))
          }
          onBlur={() => setKeyboard(false)}
          onClick={() => {
            playClick()
            setViewing(true)
            modal.current.showModal()
          }}
        />
      </div>
      <div className="photo-progress" aria-hidden="true">
        {photos.map((item, i) => (
          <i key={item.src} className={i === index ? 'current' : ''} />
        ))}
      </div>
      <span
        className="sr-only"
        id="photo-position"
        aria-live={keyboard ? 'polite' : 'off'}
      >
        {photo.caption}, {index + 1} of {count}. Swipe or use the left and right
        arrow keys.
      </span>
      <dialog
        ref={modal}
        aria-label="Wedding photo viewer"
        data-lenis-prevent
        onClose={() => setViewing(false)}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close()
        }}
      >
        <button
          type="button"
          className="round close"
          onClick={() => modal.current.close()}
          aria-label="Close photo"
        >
          <X />
        </button>
        {viewing && (
          <img
            src={photo.src}
            alt={photo.alt}
            draggable="false"
            {...gestures}
          />
        )}
        <p className="photo-count" aria-live="polite">
          {String(index + 1).padStart(2, '0')}　/　
          {String(count).padStart(2, '0')}
        </p>
      </dialog>
    </section>
  )
}
