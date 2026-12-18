'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { notifyRouteChange } from '../lib/navigation'
import { buildDisplacementMap, canRefract, GLASS_PRESETS, rubberBand } from '../lib/liquidGlass'

const SVG_NS = 'http://www.w3.org/2000/svg'

// One component in the layout drives everything glass-related that isn't
// tied to a single widget:
//   1. Refraction: any element with data-glass="<preset>" gets its own SVG
//      displacement filter, rebuilt whenever it changes size (Chromium only).
//   2. Light: a single light angle that follows the pointer (or scrolling on
//      touch screens) so every rim highlight on the page agrees.
//   3. Press: anything with .lg-press swells, glows where you touch it and
//      stretches toward your finger, then springs back on release.
//   4. Minimize: bars shrink while scrolling down and expand on the way up.
export default function LiquidGlassRuntime() {
  const pathname = usePathname()

  // Lets a pending push/pop transition know the new page is on screen.
  useEffect(() => {
    notifyRouteChange()
  }, [pathname])

  useEffect(() => {
    const root = document.documentElement
    const cleanups = []
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

    if (canRefract()) {
      root.dataset.liquid = 'refract'
      cleanups.push(setUpRefraction())
    }

    if (!reduceMotion) {
      cleanups.push(setUpLight(root, finePointer))
    }

    cleanups.push(setUpPress(reduceMotion))
    cleanups.push(setUpMinimize(root))
    cleanups.push(setUpScrollFade(root))

    return () => cleanups.forEach((fn) => fn())
  }, [])

  return null
}

function setUpRefraction() {
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.style.position = 'absolute'
  svg.style.pointerEvents = 'none'
  const defs = document.createElementNS(SVG_NS, 'defs')
  svg.appendChild(defs)
  document.body.appendChild(svg)

  const entries = new Map()
  const mapCache = new Map()
  const pending = new Set()
  let frame = null
  let uid = 0

  const filterFor = (el) => {
    let entry = entries.get(el)
    if (entry) return entry

    const id = `lg-${++uid}`
    const filter = document.createElementNS(SVG_NS, 'filter')
    filter.setAttribute('id', id)
    filter.setAttribute('filterUnits', 'userSpaceOnUse')
    filter.setAttribute('color-interpolation-filters', 'sRGB')
    filter.setAttribute('x', '0')
    filter.setAttribute('y', '0')

    // A single displacement pass. (A three-pass version split red, green
    // and blue for a rainbow fringe, but it had to rerun on every frame of
    // the moving wallpaper and caused dropped frames.)
    filter.innerHTML = `
      <feImage x="0" y="0" preserveAspectRatio="none" result="map" />
      <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" />
    `
    defs.appendChild(filter)
    entry = { id, filter, key: '' }
    entries.set(el, entry)
    el.style.setProperty('--lg-filter', `url(#${id})`)
    return entry
  }

  const update = (el) => {
    if (!el.isConnected) return
    const preset = GLASS_PRESETS[el.dataset.glass] || GLASS_PRESETS.control
    // offsetWidth ignores transforms, so presses and scale animations
    // don't trigger a rebuild.
    const w = Math.round(el.offsetWidth / 2) * 2
    const h = Math.round(el.offsetHeight / 2) * 2
    if (!w || !h) return

    const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0
    const r = Math.min(radius, w / 2, h / 2)
    const key = `${el.dataset.glass}:${w}x${h}:${Math.round(r)}`
    const entry = filterFor(el)
    if (entry.key === key) return
    entry.key = key

    let map = mapCache.get(key)
    if (!map) {
      map = buildDisplacementMap(w, h, r, preset)
      // The tab lens changes width every frame while it moves, so maps are
      // cached by size and each width is only ever built once.
      mapCache.set(key, map)
      if (mapCache.size > 400) mapCache.delete(mapCache.keys().next().value)
    }

    const { filter } = entry
    filter.setAttribute('width', w)
    filter.setAttribute('height', h)
    const image = filter.querySelector('feImage')
    image.setAttribute('href', map.url)
    image.setAttribute('width', w)
    image.setAttribute('height', h)
    filter.querySelector('feDisplacementMap').setAttribute('scale', map.scale)
  }

  const flush = () => {
    frame = null
    pending.forEach(update)
    pending.clear()
  }

  const schedule = (el) => {
    pending.add(el)
    if (!frame) frame = requestAnimationFrame(flush)
  }

  const resizeObserver = new ResizeObserver((list) => list.forEach((item) => schedule(item.target)))

  const track = (el) => {
    if (entries.has(el)) return
    filterFor(el)
    resizeObserver.observe(el)
    schedule(el)
  }

  const untrack = (el) => {
    const entry = entries.get(el)
    if (!entry) return
    resizeObserver.unobserve(el)
    entry.filter.remove()
    entries.delete(el)
  }

  document.querySelectorAll('[data-glass]').forEach(track)

  const mutationObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType !== 1) return
        if (node.matches('[data-glass]')) track(node)
        node.querySelectorAll?.('[data-glass]').forEach(track)
      })
      mutation.removedNodes.forEach((node) => {
        if (node.nodeType !== 1) return
        if (entries.has(node)) untrack(node)
        node.querySelectorAll?.('[data-glass]').forEach(untrack)
      })
    }
  })
  mutationObserver.observe(document.body, { childList: true, subtree: true })

  return () => {
    mutationObserver.disconnect()
    resizeObserver.disconnect()
    if (frame) cancelAnimationFrame(frame)
    svg.remove()
  }
}

// Specular highlights face the light. On desktop the light sits where the
// pointer is; on touch screens it drifts as you scroll, a bit like tilting
// a phone.
function setUpLight(root, finePointer) {
  let target = -45
  let current = -45
  let frame = null

  const tick = () => {
    const diff = ((target - current + 540) % 360) - 180
    current += diff * 0.14
    root.style.setProperty('--light-angle', `${current.toFixed(1)}deg`)
    frame = Math.abs(diff) > 0.3 ? requestAnimationFrame(tick) : null
  }

  const aim = (angle) => {
    target = angle
    if (!frame) frame = requestAnimationFrame(tick)
  }

  const onPointerMove = (event) => {
    const dx = event.clientX - window.innerWidth / 2
    const dy = event.clientY - window.innerHeight / 2
    aim((Math.atan2(dx, -dy) * 180) / Math.PI)
  }

  const onScroll = () => aim(-45 + window.scrollY * 0.06)

  if (finePointer) {
    window.addEventListener('pointermove', onPointerMove, { passive: true })
  } else {
    window.addEventListener('scroll', onScroll, { passive: true })
  }

  return () => {
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('scroll', onScroll)
    if (frame) cancelAnimationFrame(frame)
  }
}

// Pressing glass: it swells, lights up from the touch point, and stretches
// toward wherever you drag before snapping back with a little wobble.
function setUpPress(reduceMotion) {
  let active = null

  const setVars = (el, vars) => {
    Object.entries(vars).forEach(([key, value]) => el.style.setProperty(key, value))
  }

  const release = () => {
    if (!active) return
    const { el } = active
    delete el.dataset.pressed
    setVars(el, { '--tx': '0px', '--ty': '0px', '--sx': '1', '--sy': '1' })
    active = null
  }

  const onPointerDown = (event) => {
    if (event.button > 0) return
    const el = event.target.closest?.('.lg-press')
    if (!el || el.getAttribute('aria-disabled') === 'true') return

    const rect = el.getBoundingClientRect()
    const size = Math.max(rect.width, rect.height)
    const grow = Number(el.dataset.pressScale) || (size > 120 ? 1.08 : 1.16)

    active = { el, x0: event.clientX, y0: event.clientY, id: event.pointerId, size, grow }
    el.dataset.pressed = 'true'
    setVars(el, {
      '--px': `${event.clientX - rect.left}px`,
      '--py': `${event.clientY - rect.top}px`,
      '--sx': reduceMotion ? '1' : String(grow),
      '--sy': reduceMotion ? '1' : String(grow),
    })
  }

  const onPointerMove = (event) => {
    if (!active || event.pointerId !== active.id || reduceMotion) return
    const { el, x0, y0, size, grow } = active
    const limit = Math.min(14, size * 0.18)
    const tx = rubberBand(event.clientX - x0, limit)
    const ty = rubberBand(event.clientY - y0, limit)
    // Stretch along the drag, thin out across it, like a drop of liquid.
    const pull = Math.hypot(tx, ty) / Math.max(size, 1)
    const alongX = Math.abs(tx) >= Math.abs(ty)
    const stretch = 1 + pull * 1.4
    const squeeze = 1 - pull * 0.8
    const rect = el.getBoundingClientRect()

    setVars(el, {
      '--tx': `${tx.toFixed(1)}px`,
      '--ty': `${ty.toFixed(1)}px`,
      '--sx': (grow * (alongX ? stretch : squeeze)).toFixed(3),
      '--sy': (grow * (alongX ? squeeze : stretch)).toFixed(3),
      '--px': `${event.clientX - rect.left}px`,
      '--py': `${event.clientY - rect.top}px`,
    })
  }

  const onPointerUp = (event) => {
    if (active && event.pointerId === active.id) release()
  }

  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerup', onPointerUp, { passive: true })
  window.addEventListener('pointercancel', onPointerUp, { passive: true })
  window.addEventListener('blur', release)

  return () => {
    window.removeEventListener('pointerdown', onPointerDown)
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerUp)
    window.removeEventListener('blur', release)
  }
}

// iOS 26 tab bars shrink while you scroll down through content and spring
// back the moment you scroll up.
function setUpMinimize(root) {
  let lastY = window.scrollY
  let frame = null

  const onScroll = () => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = null
      const y = window.scrollY
      if (y < 80 || y < lastY - 6) delete root.dataset.chrome
      else if (y > lastY + 6) root.dataset.chrome = 'minimized'
      lastY = y
    })
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  return () => {
    window.removeEventListener('scroll', onScroll)
    if (frame) cancelAnimationFrame(frame)
    delete root.dataset.chrome
  }
}

// Feeds the scroll position and viewport height to the content fade mask
// in globals.css (see "Scroll edge effect").
function setUpScrollFade(root) {
  // Written straight from the scroll event (not deferred to the next
  // animation frame) so the fade never trails a frame behind fast scrolling.
  const update = () => {
    root.style.setProperty('--scroll-y', `${Math.round(window.scrollY)}px`)
    root.style.setProperty('--viewport-h', `${window.innerHeight}px`)
  }

  update()
  root.dataset.scrollFade = 'on'
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)

  return () => {
    window.removeEventListener('scroll', update)
    window.removeEventListener('resize', update)
    delete root.dataset.scrollFade
  }
}
