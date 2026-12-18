// Liquid glass helpers: refraction maps, browser detection and the spring
// used by the nav lens. Kept framework-free so it's easy to test.

// Real refraction needs `backdrop-filter: url(#svg-filter)`, which only
// Chromium renders. Safari parses it and silently draws nothing, so a CSS
// @supports check lies; we have to sniff the engine instead.
export function canRefract() {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') return false
  const brands = navigator.userAgentData?.brands || []
  const isChromium = brands.some((b) => /Chromium|Google Chrome|Microsoft Edge|Opera|Brave/i.test(b.brand))
  const reduced = window.matchMedia('(prefers-reduced-transparency: reduce)').matches
  return isChromium && !reduced
}

// How each kind of glass bends light.
//   bezel:   width of the curved rim in px (where refraction happens)
//   edge:    how far, in px, the rim pulls the background inward
//   magnify: extra zoom across the whole surface (lens effect)
export const GLASS_PRESETS = {
  bar: { bezel: 22, edge: 26, magnify: 0 },
  control: { bezel: 16, edge: 18, magnify: 0 },
  // Edge bend only: zooming the labels under a moving lens made text double
  lens: { bezel: 12, edge: 12, magnify: 0 },
  menu: { bezel: 24, edge: 28, magnify: 0 },
  dock: { bezel: 20, edge: 24, magnify: 0 },
}

// Signed distance from point (px, py) to a rounded rectangle centred on the
// origin. Negative inside. Also returns the unit vector pointing inward.
export function roundedRect(px, py, hw, hh, r) {
  const qx = Math.abs(px) - (hw - r)
  const qy = Math.abs(py) - (hh - r)
  const ox = Math.max(qx, 0)
  const oy = Math.max(qy, 0)
  const outside = Math.hypot(ox, oy)
  const inside = Math.min(Math.max(qx, qy), 0)
  const dist = outside + inside - r

  let nx
  let ny
  if (qx > 0 && qy > 0) {
    const len = outside || 1
    nx = (qx / len) * Math.sign(px)
    ny = (qy / len) * Math.sign(py)
  } else if (qx > qy) {
    nx = Math.sign(px)
    ny = 0
  } else {
    nx = 0
    ny = Math.sign(py)
  }

  return { dist, inX: -nx || 0, inY: -ny || 0 }
}

// Builds a displacement map image for a surface of w x h px with corner
// radius r. Red = x offset, green = y offset, 128 = no movement.
// Returns the data URL plus the feDisplacementMap scale that decodes it.
export function buildDisplacementMap(w, h, r, preset) {
  const { bezel, edge, magnify } = preset
  const res = Math.min(1, 480 / Math.max(w, h))
  const mw = Math.max(2, Math.round(w * res))
  const mh = Math.max(2, Math.round(h * res))
  const radius = Math.min(r, w / 2, h / 2)
  const hw = w / 2
  const hh = h / 2
  const maxOffset = edge + magnify * Math.max(hw, hh)

  const canvas = document.createElement('canvas')
  canvas.width = mw
  canvas.height = mh
  const ctx = canvas.getContext('2d')
  const img = ctx.createImageData(mw, mh)
  const data = img.data

  for (let y = 0; y < mh; y++) {
    const py = ((y + 0.5) / mh) * h - hh
    for (let x = 0; x < mw; x++) {
      const px = ((x + 0.5) / mw) * w - hw
      const { dist, inX, inY } = roundedRect(px, py, hw, hh, radius)
      const depth = -dist
      let vx = 0
      let vy = 0

      if (depth > 0 && depth < bezel) {
        // Convex rim: the bend is strongest right at the edge and fades
        // smoothly to flat glass, like the profile of a rounded lens.
        const t = depth / bezel
        const bend = 1 - Math.sqrt(1 - (1 - t) * (1 - t))
        vx += inX * bend * edge
        vy += inY * bend * edge
      }

      if (magnify) {
        // Sample closer to the centre so the middle reads as zoomed in.
        vx += -px * magnify
        vy += -py * magnify
      }

      const i = (y * mw + x) * 4
      data[i] = 128 + Math.max(-127, Math.min(127, (vx / maxOffset) * 127))
      data[i + 1] = 128 + Math.max(-127, Math.min(127, (vy / maxOffset) * 127))
      data[i + 2] = 128
      data[i + 3] = 255
    }
  }

  ctx.putImageData(img, 0, 0)
  return { url: canvas.toDataURL(), scale: maxOffset * 2 }
}

// Semi-implicit Euler spring, mass 1. Returns true while still moving.
export function stepSpring(s, target, stiffness, damping, dt) {
  const a = -stiffness * (s.x - target) - damping * s.v
  s.v += a * dt
  s.x += s.v * dt
  return Math.abs(s.x - target) > 0.05 || Math.abs(s.v) > 0.05
}

// iOS rubber banding: movement keeps responding but gives less the further
// you pull, so it never runs away.
export function rubberBand(offset, limit) {
  return limit * Math.tanh(offset / (limit * 2.2))
}
