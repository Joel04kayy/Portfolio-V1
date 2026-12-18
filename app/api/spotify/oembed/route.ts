import { NextResponse } from 'next/server'

// Looks up a song's (or playlist's) title and artwork through Spotify's
// public oEmbed endpoint, for the collapsed music island. Runs on the server
// so the browser doesn't hit CORS, and only accepts Spotify content links so
// it can't be used as an open proxy.
const ALLOWED = /^https:\/\/open\.spotify\.com\/(track|album|playlist|episode)\/[A-Za-z0-9]{10,40}$/

export async function GET(request: Request) {
  const url = new URL(request.url).searchParams.get('url') || ''
  if (!ALLOWED.test(url)) {
    return NextResponse.json({ error: 'Not a Spotify content link' }, { status: 400 })
  }

  try {
    const response = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`, {
      next: { revalidate: 60 * 60 * 24 },
    })
    if (!response.ok) throw new Error(`oEmbed ${response.status}`)
    const data = await response.json()
    return NextResponse.json(
      { title: data.title ?? '', thumbnail: data.thumbnail_url ?? '' },
      { headers: { 'Cache-Control': 'public, max-age=86400' } },
    )
  } catch {
    return NextResponse.json({ title: '', thumbnail: '' }, { status: 502 })
  }
}
