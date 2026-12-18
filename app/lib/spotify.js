// Small helpers for turning Spotify share links into the URIs the embed
// API wants, and back.

const TYPES = ['track', 'album', 'playlist', 'episode', 'show', 'artist']

// "https://open.spotify.com/playlist/ID?si=..." -> "spotify:playlist:ID"
// Already-URI input is returned as is. Returns null for anything else.
export function toSpotifyUri(link) {
  if (!link) return null
  const trimmed = String(link).trim()

  const uri = trimmed.match(/^spotify:([a-z]+):([A-Za-z0-9]+)$/)
  if (uri && TYPES.includes(uri[1])) return trimmed

  try {
    const url = new URL(trimmed)
    if (url.hostname !== 'open.spotify.com') return null
    // Links can carry a locale prefix: /intl-fr/track/ID
    const parts = url.pathname.split('/').filter(Boolean).filter((part) => !part.startsWith('intl-'))
    const [type, id] = parts
    if (!TYPES.includes(type) || !/^[A-Za-z0-9]+$/.test(id || '')) return null
    return `spotify:${type}:${id}`
  } catch {
    return null
  }
}

// "spotify:track:ID" -> "https://open.spotify.com/track/ID"
export function uriToUrl(uri) {
  const match = String(uri || '').match(/^spotify:([a-z]+):([A-Za-z0-9]+)$/)
  return match ? `https://open.spotify.com/${match[1]}/${match[2]}` : null
}
