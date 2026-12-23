import React from 'react'
import { MapPin, CalendarPlus, ChevronDown } from 'lucide-react'
import { wedding as w, scenes, prettyDate, clock } from '../data/weddingConfig'
import { playClick } from '../audio'
import { stops } from '../cameraJourney'
import { CreatorCredit } from './CreatorCredit'
function calendar() {
  const start = new Date(w.ceremony)
  const fmt = (d) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const url = new URL('https://calendar.google.com/calendar/render')
  url.search = new URLSearchParams({
    action: 'TEMPLATE',
    text: w.groom + ' & ' + w.bride + ' · Wedding Ceremony',
    location: w.venue + ', ' + w.address,
    details: w.map,
    dates: fmt(start) + '/' + fmt(new Date(+start + 3600000)),
  })
  return url.href
}

function Rule() {
  return (
    <svg
      className="rule"
      viewBox="0 0 190 20"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      strokeWidth="1"
    >
      <path d="M2 10H66q7 0 12-5q5 5 12 5q-7 0-12 5q-5-5-12-5M188 10H124q-7 0-12-5q-5 5-12 5q7 0 12 5q5-5 12-5" />
      <path d="M95 2q0 6 6 8q-6 2-6 8q0-6-6-8q6-2 6-8" fill="currentColor" />
    </svg>
  )
}
function Farewell({ Lotus }) {
  return (
    <div className="farewell">
      <Lotus />
      <p className="eyebrow">The wedding venue</p>
      <h2>{w.venue}</h2>
      <p>{w.address}</p>
      <p className="when">
        {prettyDate(w.ceremony)} · {clock} IST
      </p>
      <div className="links">
        <a
          href={w.map}
          target="_blank"
          rel="noopener noreferrer"
          onClick={playClick}
        >
          <MapPin />
          Open in Maps
        </a>
        <a
          href={calendar()}
          target="_blank"
          rel="noopener noreferrer"
          onClick={playClick}
        >
          <CalendarPlus />
          Add to calendar
        </a>
      </div>
      <Rule />
      <p className="thanks">
        Thank you for blessing us as we begin
        <br />
        our life together.
      </p>
      <p className="signature">
        {w.groom} &amp; {w.bride}
      </p>
    </div>
  )
}
function Caption({ scene: s, Lotus }) {
  if (s.id === 'venue') return <Farewell Lotus={Lotus} />
  if (s.id === 'flight')
    return (
      <>
        <p className="eyebrow">A promise</p>
        <h2>{s.title}</h2>
        <p className="verse">
          I’ll save you the seat by the window
          <br />
          and take the long way home with you.
        </p>
      </>
    )
  if (s.id === 'twirl')
    return (
      <>
        <p className="eyebrow">Together with our families</p>
        <h2>{s.title}</h2>
        <Rule />
        <p className="verse">
          Join us for three days of music,
          <br />
          laughter and wedding rituals.
        </p>
      </>
    )
  return (
    <>
      <p className="hindi" lang="hi">
        {s.hindi}
      </p>
      <h2>{s.title}</h2>
      <Rule />
      <time dateTime={s.date}>{prettyDate(s.date, true)}</time>
      {s.time && (
        <p className="where">
          {s.main
            ? s.venue + ' · ' + s.time
            : 'Departs ' + s.venue + ' at ' + s.time}
        </p>
      )}
    </>
  )
}
export function Journey({ jump, Lotus }) {
  return (
    <div className="journey">
      <div className="stage">
        {scenes.map((s, i) => {
          const next = scenes[i + 1]
          return (
            <section
              className={'moment show-' + s.id}
              data-moment={s.id}
              key={s.id}
              style={{ '--ink': s.color, '--accent': s.gold }}
            >
              <div className="letter">
                <Caption scene={s} Lotus={Lotus} />
                {s.description && (
                  <span className="sr-only">{s.description}</span>
                )}
              </div>
              {next ? (
                <button
                  type="button"
                  className="round advance"
                  aria-label={'Continue to ' + next.title}
                  onClick={() => jump(next.id, 'advance')}
                >
                  <ChevronDown />
                </button>
              ) : (
                <CreatorCredit />
              )}
            </section>
          )
        })}
      </div>
      {scenes.map((s, i) => (
        <div
          key={s.id}
          id={s.id}
          className="stop"
          aria-hidden="true"
          style={
            i + 1 < stops.length
              ? { '--distance': stops[i + 1] - stops[i] }
              : undefined
          }
        />
      ))}
    </div>
  )
}
