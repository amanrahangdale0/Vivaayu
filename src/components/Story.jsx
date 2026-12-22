import React, { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ChevronDown, X, Expand } from 'lucide-react'
import { wedding as w } from '../data/weddingConfig'
import { playClick } from '../audio'
const photos = w.photos,
  n = photos.length
export function Story({ jump }) {
  const [index, set] = useState(0)
  const modal = useRef(),
    start = useRef(),
    dragged = useRef(false)
  const change = (delta, withSound = true) => {
    if (withSound) playClick()
    set((i) => (i + delta + n) % n)
  }
  function down(e) {
    start.current = { x: e.clientX, y: e.clientY }
    dragged.current = false
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e) {
    if (!start.current) return
    const x = e.clientX - start.current.x,
      y = e.clientY - start.current.y
    const clamp = (v) => Math.min(12, Math.max(-12, v / 6))
    e.currentTarget.style.transform =
      'rotateY(' + clamp(x) + 'deg) rotateX(' + clamp(-y) + 'deg)'
  }
  function up(e) {
    if (!start.current) return
    const dx = e.clientX - start.current.x
    e.currentTarget.style.transform = ''
    if (Math.abs(dx) > 38 && e.type === 'pointerup') {
      dragged.current = true
      change(dx < 0 ? 1 : -1, false)
    }
    start.current = null
  }
  const arrows = (
    <>
      <button
        className="round"
        aria-label="Previous photo"
        onClick={() => change(-1)}
      >
        <ChevronLeft />
      </button>
      <span aria-live="polite">
        {String(index + 1).padStart(2, '0')}　/　{String(n).padStart(2, '0')}
      </span>
      <button
        className="round"
        aria-label="Next photo"
        onClick={() => change(1)}
      >
        <ChevronRight />
      </button>
    </>
  )
  return (
    <section
      id="story"
      className="chapter"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') change(-1)
        if (e.key === 'ArrowRight') change(1)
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
      <div className="gallery reveal">
        {[-1, 1, 0].slice(n === 1 ? 2 : 0).map((side) => {
          const photo = photos[(index + n + side) % n]
          return (
            <div
              key={side}
              className={
                'slot ' + (side < 0 ? 'left' : side ? 'right' : 'center')
              }
            >
              <button
                className="print"
                key={photo.src}
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
                aria-label={side ? 'Show ' + photo.caption : 'Enlarge photo'}
                onClick={() => {
                  if (dragged.current) {
                    dragged.current = false
                    return
                  }
                  if (side) return change(side)
                  playClick()
                  modal.current.showModal()
                }}
              >
                <img
                  src={photo.small || photo.src}
                  loading="lazy"
                  alt={photo.alt}
                  draggable="false"
                  style={{ objectPosition: photo.position }}
                />
                <span>{photo.caption}</span>
                {!side && <Expand size={16} />}
              </button>
            </div>
          )
        })}
      </div>
      <div className="pager">{arrows}</div>
      <button
        className="story-next"
        type="button"
        onClick={() => jump('flight')}
      >
        Continue <ChevronDown size={16} />
      </button>
      <dialog
        ref={modal}
        aria-label="Wedding photo viewer"
        data-lenis-prevent
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close()
        }}
      >
        <button
          className="round close"
          onClick={() => modal.current.close()}
          aria-label="Close photo"
        >
          <X />
        </button>
        <img
          src={photos[index].src}
          alt={photos[index].alt}
          loading="lazy"
          onPointerDown={down}
          onPointerUp={up}
          onPointerCancel={up}
          draggable="false"
        />
        <div className="pager">{arrows}</div>
      </dialog>
    </section>
  )
}
