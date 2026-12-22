import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import { ChevronDown, Menu, Music2, Volume2, VolumeX, X } from 'lucide-react'
import { wedding as w, prettyDate, scenes } from './data/weddingConfig'
import { silence, unlock, playClick } from './audio'
import { Landscape, useMotion } from './components/Landscape'
import { Story } from './components/Story'
import { Journey } from './components/Details'
import '@fontsource/great-vibes/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cinzel/latin-500.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/noto-serif-devanagari/devanagari-500.css'
import 'lenis/dist/lenis.css'
import './styles.css'
import './journey.css'
import './scenery.css'

function Lotus() {
  return (
    <svg
      className="lotus"
      viewBox="0 0 180 60"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M90 43C76 32 81 23 90 10C99 23 104 32 90 43ZM90 35C86 30 87 26 90 21C93 26 94 30 90 35Z" />
      <circle cx="90" cy="4" r="1.6" fill="currentColor" />
      {[1, -1].map((x) => (
        <g key={x} transform={x === 1 ? '' : 'translate(180 0) scale(-1 1)'}>
          <path d="M90 43Q70 41 68 18Q78 21 81 27M90 43Q68 50 57 30Q69 30 74 36M90 43Q70 57 53 44Q61 40 67 41M53 44C39 35 32 51 20 44M90 48Q79 55 72 53" />
          <path
            fill="currentColor"
            d="M51 39Q41 40 37 33Q47 33 51 39M48 46Q38 45 32 51Q42 52 48 46M26 45Q18 46 14 42Q22 41 26 45"
          />
          <circle cx="8" cy="43" r="1" fill="currentColor" />
          <circle cx="68" cy="53" r=".8" />
        </g>
      ))}
      <path fill="currentColor" d="M90 49l3 4-3 4-3-4z" />
    </svg>
  )
}
const chapters = [
  ['welcome', 'Invitation'],
  ['story', 'Our story'],
  ...scenes.map((s) => [s.id, s.menu || s.title]),
]
function App() {
  const [started, setStarted] = useState(false),
    [mute, setMute] = useState(false),
    [menu, setMenu] = useState(false)
  const { motion, go, reduced } = useMotion()
  const menuRef = useRef()
  useEffect(() => {
    document.title = w.groom + ' & ' + w.bride + ' · ' + prettyDate(w.ceremony)
    function dismiss(e) {
      if (!menuRef.current?.contains(e.target) || e.key === 'Escape')
        setMenu(false)
    }
    window.addEventListener('pointerdown', dismiss)
    window.addEventListener('keydown', dismiss)
    return () => {
      window.removeEventListener('keydown', dismiss)
      window.removeEventListener('pointerdown', dismiss)
    }
  }, [])
  useEffect(() => {
    if (started) return
    // A click includes taps and keyboard activations. Scrolling alone stays
    // silent, and a browser that blocks playback can retry on the next tap.
    function startMusic() {
      // Let a second tap mute the piano even while its first notes buffer.
      setStarted(true)
      unlock().catch(() => setStarted(false))
    }
    window.addEventListener('click', startMusic)
    return () => window.removeEventListener('click', startMusic)
  }, [started])
  function jump(id) {
    setMenu(false)
    playClick()
    go(id)
  }
  return (
    <>
      <Landscape motion={motion} reduced={reduced} />
      <button
        type="button"
        className="round sound"
        aria-label={
          !started
            ? 'Play invitation music'
            : mute
              ? 'Unmute invitation'
              : 'Mute invitation'
        }
        aria-pressed={mute}
        onClick={() => {
          if (!started) return
          silence(!mute)
          setMute(!mute)
        }}
      >
        {!started ? <Music2 /> : mute ? <VolumeX /> : <Volume2 />}
      </button>
      <div className="menu" ref={menuRef}>
        <button
          className="round"
          aria-label={menu ? 'Close menu' : 'Open menu'}
          aria-expanded={menu}
          onClick={() => {
            setMenu(!menu)
            playClick()
          }}
        >
          {menu ? <X /> : <Menu />}
        </button>
        {menu && (
          <nav aria-label="Invitation chapters" data-lenis-prevent>
            {chapters.map(([id, label]) => (
              <button key={id} onClick={() => jump(id)}>
                {label}
              </button>
            ))}
          </nav>
        )}
      </div>
      <main>
        <section id="welcome" className="gate">
          <div className="invite">
            <Lotus />
            <p className="eyebrow">The wedding of</p>
            <h1>
              <span>{w.groom}</span> <i>&amp;</i> <span>{w.bride}</span>
            </h1>
            <p className="date">
              <time dateTime={w.ceremony}>{prettyDate(w.ceremony)}</time>
            </p>
            <p className="scroll-cue">
              Scroll <ChevronDown size={19} aria-hidden="true" />
            </p>
          </div>
        </section>
        <Story reduced={reduced} />
        <Journey jump={jump} Lotus={Lotus} />
      </main>
      {import.meta.env.PROD && <Analytics />}
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
