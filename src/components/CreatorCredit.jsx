import React, { useRef } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, Heart, X } from 'lucide-react'
import { playClick } from '../audio'
import './creatorCredit.css'

const socialLinks = [
  ['Instagram', 'https://www.instagram.com/amanrhangdale/'],
  ['LinkedIn', 'https://www.linkedin.com/in/amanrahangdale0/'],
  ['GitHub', 'https://github.com/amanrahangdale0'],
]

export function CreatorCredit() {
  const dialog = useRef(null)

  function openCredit() {
    playClick()
    dialog.current.showModal()
  }

  return (
    <footer className="creator-credit">
      <button type="button" aria-haspopup="dialog" onClick={openCredit}>
        <Heart size={13} aria-hidden="true" /> Made by Aman
      </button>
      {createPortal(
        <dialog
          className="creator-dialog"
          ref={dialog}
          aria-labelledby="creator-name"
          aria-describedby="creator-bio"
          data-lenis-prevent
          onClick={(event) => {
            if (event.target === event.currentTarget) dialog.current.close()
          }}
        >
          <div className="creator-card">
            <button
              className="creator-close"
              type="button"
              aria-label="Close creator credit"
              onClick={() => dialog.current.close()}
            >
              <X size={20} aria-hidden="true" />
            </button>
            <p className="eyebrow">Built for #Vivayu</p>
            <h2 id="creator-name">Aman Rahangdale</h2>
            <p id="creator-bio">
              I’m Aman. I built this invite for Vivek and Ayushi and may have
              spent more time getting the pigeons to fly than picking my
              wedding outfit.
            </p>
            <ul className="creator-socials" aria-label="Aman’s profiles">
              {socialLinks.map(([label, url]) => (
                <li key={label}>
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    {label} <ArrowUpRight size={16} aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </dialog>,
        document.body,
      )}
    </footer>
  )
}
