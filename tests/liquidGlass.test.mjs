// Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { GLASS_PRESETS, roundedRect, rubberBand, stepSpring } from '../app/lib/liquidGlass.js'

test('roundedRect: centre is deep inside, edges are at zero, outside is positive', () => {
  // 200 x 100 capsule-ish rect, radius 20
  assert.ok(roundedRect(0, 0, 100, 50, 20).dist < -40)
  assert.ok(Math.abs(roundedRect(100, 0, 100, 50, 20).dist) < 1e-9)
  assert.ok(roundedRect(110, 0, 100, 50, 20).dist > 0)
})

test('roundedRect: inward vector points back toward the middle', () => {
  const right = roundedRect(95, 0, 100, 50, 20)
  assert.deepEqual([right.inX, right.inY], [-1, 0])

  const top = roundedRect(0, -48, 100, 50, 20)
  assert.equal(top.inY, 1)

  // In a corner the vector is diagonal and still unit length
  const corner = roundedRect(-88, -38, 100, 50, 20)
  assert.ok(corner.inX > 0 && corner.inY > 0)
  assert.ok(Math.abs(Math.hypot(corner.inX, corner.inY) - 1) < 1e-9)
})

test('stepSpring settles on its target', () => {
  const s = { x: 0, v: 0 }
  let frames = 0
  while (stepSpring(s, 100, 520, 26, 1 / 120) && frames < 2000) frames++
  assert.ok(frames < 2000, 'spring never came to rest')
  assert.ok(Math.abs(s.x - 100) < 0.1)
})

test('a bouncy spring overshoots before settling (that is the wobble)', () => {
  const s = { x: 0, v: 0 }
  let peak = 0
  for (let i = 0; i < 240; i++) {
    stepSpring(s, 100, 520, 26, 1 / 120)
    peak = Math.max(peak, s.x)
  }
  assert.ok(peak > 100, `expected overshoot, peak was ${peak}`)
})

test('rubberBand never passes its limit and keeps the sign', () => {
  assert.ok(rubberBand(10_000, 14) <= 14)
  assert.ok(rubberBand(-10_000, 14) >= -14)
  assert.ok(rubberBand(5, 14) > 0 && rubberBand(5, 14) < 5)
  assert.equal(rubberBand(0, 14), 0)
})

test('every glass preset has the fields the refraction map needs', () => {
  for (const [name, preset] of Object.entries(GLASS_PRESETS)) {
    for (const key of ['bezel', 'edge', 'magnify']) {
      assert.equal(typeof preset[key], 'number', `${name}.${key}`)
    }
  }
})
