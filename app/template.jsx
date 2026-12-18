'use client'

import { useEffect, useState } from 'react'

// Animates the incoming page when the browser has no View Transitions API.
// When it does, the Navbar runs the transition and this stays out of the way.
export default function Template({ children }) {
  const [transitionDirection, setTransitionDirection] = useState(null)

  useEffect(() => {
    const direction = window.sessionStorage.getItem('page-transition-direction')
    if (!direction) return

    window.sessionStorage.removeItem('page-transition-direction')

    if (document.documentElement.dataset.viewTransition === 'true') return

    setTransitionDirection(direction)
  }, [])

  return (
    <div className={`page-root${transitionDirection ? ` page-transition-${transitionDirection}` : ''}`}>
      {children}
    </div>
  )
}
