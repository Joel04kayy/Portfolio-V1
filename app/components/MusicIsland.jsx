'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { SPOTIFY_LINK } from '../config/music'
import { toSpotifyUri, uriToUrl } from '../lib/spotify'

// A Dynamic Island for music on the left edge of the screen, after the iPhone
// and the Mac app Alcove.
//
//   collapsed  a black pill: album art in a progress ring, plus level bars
//   peek       when a new song starts, it stretches out to show the title
//   open       on hover (or tap) it springs open into Spotify's own player
//
// The player inside is Spotify's embed, shown as Spotify provides it: their
// Widget Terms require it to be displayed unaltered, so the island only
// frames it and listens to its playback events to drive the collapsed view.
// Visitors signed in to Spotify hear full songs; everyone else gets
// Spotify's 30-second previews.

const SCRIPT_SRC = 'https://open.spotify.com/embed/iframe-api/v1'
const EMBED_HEIGHT = 352
const LOAD_DELAY_MS = 1500
const OPEN_DELAY_MS = 110
const CLOSE_DELAY_MS = 450
const PEEK_MS = 3200

const metaCache = new Map()

async function lookUp(uri) {
  const url = uriToUrl(uri)
  if (!url) return null
  if (metaCache.has(url)) return metaCache.get(url)
  try {
    const response = await fetch(`/api/spotify/oembed?url=${encodeURIComponent(url)}`)
    if (!response.ok) return null
    const meta = await response.json()
    metaCache.set(url, meta)
    return meta
  } catch {
    return null
  }
}

// Average colour of the artwork, brightened, for the ring and level bars
// (the real Dynamic Island tints them to the album too). Falls back to
// white if the image can't be read.
function accentFrom(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null)
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = 12
        canvas.height = 12
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, 12, 12)
        const data = ctx.getImageData(0, 0, 12, 12).data
        let r = 0, g = 0, b = 0, n = 0
        for (let i = 0; i < data.length; i += 4) {
          // Skip near-black and near-white pixels, which wash the colour out
          const max = Math.max(data[i], data[i + 1], data[i + 2])
          const min = Math.min(data[i], data[i + 1], data[i + 2])
          if (max < 40 || min > 225) continue
          r += data[i]; g += data[i + 1]; b += data[i + 2]; n++
        }
        if (!n) return resolve(null)
        resolve(vividColor(r / n, g / n, b / n))
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = src
  })
}

// RGB average -> a brighter, more saturated HSL colour that reads on black
export function vividColor(r, g, b) {
  const rn = r / 255, gn = g / 255, bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  const d = max - min
  let h = 0
  let s = 0
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1))
    if (max === rn) h = ((gn - bn) / d) % 6
    else if (max === gn) h = (bn - rn) / d + 2
    else h = (rn - gn) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  const sat = Math.min(100, s * 100 * 1.3)
  const light = Math.max(62, l * 100)
  return `hsl(${Math.round(h)} ${Math.round(sat)}% ${Math.round(light)}%)`
}

export default function MusicIsland() {
  const uri = toSpotifyUri(SPOTIFY_LINK)
  const islandRef = useRef(null)
  const embedHostRef = useRef(null)
  const controllerRef = useRef(null)
  const timers = useRef({})
  const modeRef = useRef('collapsed')
  const [mode, setModeState] = useState('collapsed')
  const [status, setStatus] = useState('loading') // loading | ready | failed
  const [playback, setPlayback] = useState({ isPaused: true, position: 0, duration: 0 })
  const [now, setNow] = useState({ title: '', thumbnail: '', accent: null })

  const setMode = useCallback((next) => {
    modeRef.current = next
    setModeState(next)
  }, [])

  const clearTimer = (name) => {
    clearTimeout(timers.current[name])
    timers.current[name] = null
  }

  const showMeta = useCallback(async (spotifyUri) => {
    const meta = await lookUp(spotifyUri)
    if (!meta) return false
    const accent = await accentFrom(meta.thumbnail)
    setNow({ title: meta.title, thumbnail: meta.thumbnail, accent })
    return true
  }, [])

  // Before anything plays, show the playlist's own cover
  useEffect(() => {
    if (uri) showMeta(uri)
  }, [uri, showMeta])

  // Load Spotify's script once the page has settled, then create the player
  useEffect(() => {
    if (!uri) return undefined
    let cancelled = false

    const onTrackStart = async (playingUri) => {
      const shown = await showMeta(playingUri)
      if (!shown || cancelled || modeRef.current !== 'collapsed') return
      // Alcove-style peek: stretch out with the song title, then tuck away
      setMode('peek')
      clearTimer('peek')
      timers.current.peek = setTimeout(() => {
        if (modeRef.current === 'peek') setMode('collapsed')
      }, PEEK_MS)
    }

    const create = (IFrameAPI) => {
      if (cancelled || !embedHostRef.current || controllerRef.current) return
      IFrameAPI.createController(
        embedHostRef.current,
        { uri, width: '100%', height: EMBED_HEIGHT },
        (controller) => {
          controllerRef.current = controller
          controller.addListener('ready', () => setStatus('ready'))
          controller.addListener('playback_update', (event) => {
            const { isPaused, position, duration } = event.data
            setPlayback({ isPaused, position, duration })
          })
          controller.addListener('playback_started', (event) => onTrackStart(event.data.playingURI))
        },
      )
    }

    const start = () => {
      if (window.SpotifyIframeApi) {
        create(window.SpotifyIframeApi)
        return
      }
      const previous = window.onSpotifyIframeApiReady
      window.onSpotifyIframeApiReady = (IFrameAPI) => {
        window.SpotifyIframeApi = IFrameAPI
        previous?.(IFrameAPI)
        create(IFrameAPI)
      }
      if (!document.querySelector(`script[src="${SCRIPT_SRC}"]`)) {
        const script = document.createElement('script')
        script.src = SCRIPT_SRC
        script.async = true
        script.onerror = () => setStatus('failed')
        document.body.appendChild(script)
      }
      // Blocked by an extension or the network: offer a link instead
      timers.current.fail = setTimeout(() => {
        if (!controllerRef.current) setStatus('failed')
      }, 12000)
    }

    timers.current.load = setTimeout(start, LOAD_DELAY_MS)

    return () => {
      cancelled = true
      Object.values(timers.current).forEach(clearTimeout)
      controllerRef.current?.destroy?.()
      controllerRef.current = null
    }
  }, [uri, setMode, showMeta])

  // Close when tapping elsewhere or pressing Escape
  useEffect(() => {
    if (mode !== 'open') return undefined
    const onPointerDown = (event) => {
      if (!islandRef.current?.contains(event.target)) setMode('collapsed')
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setMode('collapsed')
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [mode, setMode])

  if (!uri) return null

  const onPointerEnter = (event) => {
    if (event.pointerType !== 'mouse') return
    clearTimer('close')
    clearTimer('open')
    timers.current.open = setTimeout(() => setMode('open'), OPEN_DELAY_MS)
  }

  const onPointerLeave = (event) => {
    if (event.pointerType !== 'mouse') return
    clearTimer('open')
    clearTimer('close')
    timers.current.close = setTimeout(() => setMode('collapsed'), CLOSE_DELAY_MS)
  }

  const playing = !playback.isPaused
  const progress = playback.duration ? Math.min(1, playback.position / playback.duration) : 0
  const label = now.title ? `Music: ${now.title}` : 'Music'

  const art = (size) => (
    <span className="island-art" style={{ '--size': `${size}px` }}>
      {now.thumbnail ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={now.thumbnail} alt="" draggable={false} />
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="island-note">
          <path fill="currentColor" d="M9 17.5a2.5 2.5 0 1 1-2.5-2.5H9V5.5l10-2v11a2.5 2.5 0 1 1-2.5-2.5H19V7.4l-8 1.6v8.5Z" />
        </svg>
      )}
    </span>
  )

  const bars = (
    <span className={`island-bars ${playing ? 'is-playing' : ''}`} aria-hidden="true">
      <i /><i /><i /><i />
    </span>
  )

  return (
    <div
      ref={islandRef}
      className="music-island"
      data-mode={mode}
      data-status={status}
      style={{ '--accent': now.accent || '#ffffff', '--progress': progress }}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <button
        type="button"
        className="island-face island-pill"
        aria-label={`${label}. Open player`}
        aria-expanded={mode === 'open'}
        onClick={() => setMode('open')}
        tabIndex={mode === 'open' ? -1 : 0}
      >
        <span className="island-ring">{art(28)}</span>
        {bars}
      </button>

      <div className="island-face island-peek" aria-hidden="true">
        {art(40)}
        <span className="island-peek-text">
          <span className="island-peek-label">Now playing</span>
          <span className="island-peek-title">{now.title}</span>
        </span>
        {bars}
      </div>

      <div className="island-face island-player" inert={mode !== 'open'}>
        <div ref={embedHostRef} className="island-embed" />
        {status === 'failed' && (
          <a className="island-fallback" href={uriToUrl(uri)} target="_blank" rel="noopener noreferrer">
            {art(64)}
            <span>{now.title || 'My playlist'}</span>
            <span className="island-fallback-link">Open in Spotify ↗</span>
          </a>
        )}
      </div>
    </div>
  )
}
