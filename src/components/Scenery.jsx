import React from 'react'

function Painting({ name, className }) {
  return (
    <img
      className={className}
      data-src={'/art/' + name + '.webp'}
      alt=""
      decoding="async"
      fetchPriority="low"
    />
  )
}

// Extend the setting into the empty lower corner on broad screens. Only a
// landscape is repeated, never a second copy of the couple.
const settings = {
  twirl: 'valley',
  mandap: 'haveli',
  haldi: 'marigolds',
  sangeet: 'twilight',
  baraat: 'road',
  wedding: 'lake-wide',
}
export function Shore({ scene }) {
  return (
    <>
      <div className="coast">
        <Painting name={settings[scene]} />
      </div>
      {scene === 'sangeet' && (
        <div className="fairy-lights">
          <Stars />
        </div>
      )}
      {scene === 'haldi' && <div className="haldi-light" />}
      {scene === 'baraat' && (
        <div className="dust">
          <Stars />
        </div>
      )}
    </>
  )
}

function Water() {
  return (
    <div className="water-lines">
      {[0, 1, 2].map((i) => (
        <i key={i} />
      ))}
    </div>
  )
}

// A single path for each scattering of stars keeps the DOM small.
const starlight = [0, 1].map((group) =>
  Array.from({ length: 96 }, (_, i) => {
    const x = (i * 503 + 71 * group + i * i * 3) % 1000
    const y = (i * 197 + 51 * group + 21 * i * i) % 600
    const r = i % 7 === 0 ? 1.6 : 0.65 + (i % 4) * 0.15
    return `M${x} ${y}a${r} ${r} 0 1 0 0 .01Z`
  }).join(''),
)

function Stars() {
  return (
    <svg
      viewBox="0 0 1000 600"
      preserveAspectRatio="xMidYMid slice"
      className="stars"
    >
      {starlight.map((path, group) => (
        <g key={group} fill={group ? '#ffe8b7' : '#fff'}>
          <path d={path} />
        </g>
      ))}
    </svg>
  )
}

function Dusk() {
  return (
    <div className="passage dusk">
      <div className="horizon">
        <Painting name="twilight" className="lake-palace" />
        <div className="sunset" />
        <div className="blue-hour">
          <Stars />
        </div>
        <div className="setting-sun" />
        <div className="moon" />
        <div className="high-cloud">
          <Painting name="cloud" />
        </div>
        <div className="golden-path" />
      </div>
      <div className="night-haze" />
    </div>
  )
}

function Clouds() {
  return (
    <div className="clouds">
      <div className="fog-light" />
      {['high', 'middle', 'low'].map((layer) => (
        <div key={layer} className={'bank bank-' + layer}>
          <Painting name="cloud" />
        </div>
      ))}
    </div>
  )
}

function Passage({ name, children }) {
  return (
    <div className={'passage ' + name}>
      <div className="view">
        <Painting name={name} />
      </div>
      <div className="near">
        <Painting name={name} />
      </div>
      {children}
      <div className="sunbeams" />
    </div>
  )
}

// The fallback flight and the distant birds share the two original poses.
export function Fantails() {
  return (
    <>
      <i className="pigeon">
        <span />
      </i>
      <i className="pigeon">
        <span />
      </i>
    </>
  )
}

export function Scenery() {
  return (
    <div className="scenery">
      <div className="shore-mist">
        <div className="drift" />
        <Water />
      </div>
      <Passage name="haveli">
        <div className="arches-light" />
        <Water />
      </Passage>
      <Passage name="marigolds" />
      <Dusk />
      <Passage name="road">
        <div className="last-night" />
      </Passage>
      <Clouds />
      <div className="homecoming">
        <div className="evening-light" />
        <div className="drift" />
        <div className="return-flight">
          <Fantails />
        </div>
        <Water />
      </div>
    </div>
  )
}
