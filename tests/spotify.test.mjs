// Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toSpotifyUri, uriToUrl } from '../app/lib/spotify.js'

test('share links become embed URIs, tracking params dropped', () => {
  assert.equal(
    toSpotifyUri('https://open.spotify.com/playlist/37i9dQZF1DZ06evO2fAoGH?si=f58ab76778244b07'),
    'spotify:playlist:37i9dQZF1DZ06evO2fAoGH',
  )
  assert.equal(toSpotifyUri('https://open.spotify.com/track/0LQ6iwyXHpYPhWaVc26cX2'), 'spotify:track:0LQ6iwyXHpYPhWaVc26cX2')
})

test('localised links work too', () => {
  assert.equal(toSpotifyUri('https://open.spotify.com/intl-fr/album/4cyNmYcLqNUnSEFJLQVtuz'), 'spotify:album:4cyNmYcLqNUnSEFJLQVtuz')
})

test('URIs pass straight through', () => {
  assert.equal(toSpotifyUri('spotify:playlist:abc123'), 'spotify:playlist:abc123')
})

test('anything that is not Spotify content is rejected', () => {
  assert.equal(toSpotifyUri('https://evil.example.com/playlist/abc'), null)
  assert.equal(toSpotifyUri('https://open.spotify.com/user/someone'), null)
  assert.equal(toSpotifyUri('not a link'), null)
  assert.equal(toSpotifyUri(''), null)
})

test('URIs map back to web links for the oEmbed lookup', () => {
  assert.equal(uriToUrl('spotify:track:0LQ6iwyXHpYPhWaVc26cX2'), 'https://open.spotify.com/track/0LQ6iwyXHpYPhWaVc26cX2')
  assert.equal(uriToUrl('garbage'), null)
})
