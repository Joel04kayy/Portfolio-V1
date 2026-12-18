'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import Image from 'next/image'
import { stepSpring } from '../lib/liquidGlass'

const navItems = [
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Projects' },
  { href: '/experience', label: 'Experience' },
  { href: 'https://www.nextbuildpcs.com/', label: 'Next Build PCs', external: true },
  { href: '/contact', label: 'Contact' },
]

// Spring tuning for the selection lens. The edge heading toward the target
// is stiff and the trailing edge is loose, so the lens stretches like a drop
// of liquid as it travels, then pulls itself back together.
const LEAD = { stiffness: 1100, damping: 52 }
const TRAIL = { stiffness: 340, damping: 30 }
const LIFT = { stiffness: 520, damping: 26 }
const LIFT_SCALE_X = 0.12
const LIFT_SCALE_Y = 0.24
// How far the lens lifts while it's just following the mouse (1 = pressed)
const HOVER_LIFT = 0.4

const linkSizes = 'px-3 py-2 text-[0.82rem] md:px-4 md:text-[0.95rem]'

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [selectedHref, setSelectedHref] = useState(pathname)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setSelectedHref(pathname)
  }, [pathname])

  // Tab bar navigation swaps content in place, like switching tabs on iOS.
  // (Push and pop slides are for drilling into a page; see PushLink.)
  // The lens animation runs live on the real DOM, which a view transition
  // would freeze, so tabs deliberately skip the View Transitions API.
  const navigate = useCallback((href) => {
    if (href === pathname) return
    setSelectedHref(href)
    window.sessionStorage.setItem('page-transition-direction', 'tab')
    router.push(href)
  }, [pathname, router])

  const navbar = (
    <nav className="fixed inset-x-0 top-0 z-50 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-4 sm:pt-4 lg:px-6">
      <div className="nav-shell mx-auto max-w-5xl sm:px-3 sm:py-2.5">
        {/* The bar's glass is its own layer behind the content, not a
            backdrop-filter on the shell. An element with a backdrop-filter
            hides the real page from anything inside it, and the link
            track below needs to see the page to frost it. */}
        <div className="nav-shell-glass" data-glass="bar" aria-hidden="true" />
        <div className="relative z-[1] flex items-center justify-between gap-3">
          <Link
            href="/"
            aria-label="Home"
            data-glass="control"
            className="nav-home nav-action-bubble glass glass-pill lg-press h-[52px] w-[52px] shrink-0 sm:h-12 sm:w-12 md:h-[51px] md:w-[51px]"
            onClick={(event) => {
              event.preventDefault()
              navigate('/')
            }}
          >
            <Image
              src="/JKlogo.png"
              alt=""
              width={60}
              height={60}
              priority
              draggable={false}
              className="h-[34px] w-[34px] sm:h-8 sm:w-8 md:h-[34px] md:w-[34px]"
            />
          </Link>

          <TabBar
            selectedHref={selectedHref}
            pathname={pathname}
            onNavigate={navigate}
          />

          <MorphMenu
            open={menuOpen}
            setOpen={setMenuOpen}
            selectedHref={selectedHref}
            onNavigate={navigate}
          />
        </div>
      </div>
    </nav>
  )

  return mounted ? createPortal(navbar, document.body) : null
}

// Desktop tab bar with an iOS 26 style selection lens.
// The lens is made of the same liquid glass as the nav bar itself (same
// fill, rim light, shadow and, in Chromium, the same edge refraction), so
// the labels it slides over bend at its rim. It follows the mouse,
// stretches as it travels and lifts off the bar while hovered or pressed.
function TabBar({ selectedHref, pathname, onNavigate }) {
  const menuRef = useRef(null)
  const rowRef = useRef(null)
  const lensRef = useRef(null)
  const physics = useRef({
    left: { x: 0, v: 0 },
    right: { x: 0, v: 0 },
    lift: { x: 0, v: 0 },
    target: { left: 0, right: 0, lift: 0 },
    frame: null,
    last: 0,
    placed: false,
    visible: true,
  })
  const drag = useRef(null)
  const suppressClick = useRef(false)

  // Item bounds in the menu's own (untransformed) coordinates.
  const itemBounds = useCallback(() => {
    const row = rowRef.current
    if (!row) return []
    return Array.from(row.children).map((node, index) => ({
      index,
      href: node.getAttribute('href'),
      external: node.dataset.external === 'true',
      left: row.offsetLeft + node.offsetLeft,
      right: row.offsetLeft + node.offsetLeft + node.offsetWidth,
    }))
  }, [])

  const render = useCallback(() => {
    const p = physics.current
    const lens = lensRef.current
    const row = rowRef.current
    if (!lens || !row) return

    const left = p.left.x
    const width = Math.max(0, p.right.x - left)
    const lift = Math.max(0, p.lift.x)
    const speed = Math.abs((p.left.v + p.right.v) / 2)
    const squash = 1 - Math.min(speed / 5000, 0.14)
    const scaleX = 1 + LIFT_SCALE_X * lift
    const scaleY = (1 + LIFT_SCALE_Y * lift) * squash

    lens.style.width = `${width}px`
    // Position goes on `translate`, not `transform`: CSS applies `scale`
    // after `transform`, which would scale the offset too and shift the
    // lens sideways while it's lifted. `translate` is applied after `scale`.
    lens.style.translate = `${left}px 0`
    lens.style.scale = `${scaleX} ${scaleY}`
    lens.style.setProperty('--lift', lift.toFixed(3))
  }, [])

  const animate = useCallback(() => {
    const p = physics.current
    if (p.frame) return

    const tick = (now) => {
      const dt = Math.min((now - (p.last || now)) / 1000, 1 / 30) || 1 / 60
      p.last = now
      const movingRight = p.target.left + p.target.right > p.left.x + p.right.x
      const leftSpring = movingRight ? TRAIL : LEAD
      const rightSpring = movingRight ? LEAD : TRAIL
      let moving = false
      // Two half steps keep the stiff spring stable at low frame rates.
      for (let i = 0; i < 2; i++) {
        moving = stepSpring(p.left, p.target.left, leftSpring.stiffness, leftSpring.damping, dt / 2) || moving
        moving = stepSpring(p.right, p.target.right, rightSpring.stiffness, rightSpring.damping, dt / 2) || moving
        moving = stepSpring(p.lift, p.target.lift, LIFT.stiffness, LIFT.damping, dt / 2) || moving
      }
      render()
      if (moving) {
        p.frame = requestAnimationFrame(tick)
      } else {
        p.frame = null
        p.last = 0
      }
    }

    p.frame = requestAnimationFrame(tick)
  }, [render])

  const moveLensTo = useCallback((left, right, { instant = false } = {}) => {
    const p = physics.current
    p.target.left = left
    p.target.right = right
    if (instant || !p.placed) {
      p.left = { x: left, v: 0 }
      p.right = { x: right, v: 0 }
      p.placed = true
      render()
      return
    }
    animate()
  }, [animate, render])

  const setLift = useCallback((value) => {
    physics.current.target.lift = value
    animate()
  }, [animate])

  const showLens = useCallback((visible) => {
    physics.current.visible = visible
    if (lensRef.current) lensRef.current.style.opacity = visible ? '1' : '0'
    render()
  }, [render])

  const snapToSelected = useCallback((options) => {
    const target = itemBounds().find((item) => item.href === selectedHref)
    if (!target) {
      showLens(false)
      return
    }
    showLens(true)
    moveLensTo(target.left, target.right, options)
  }, [itemBounds, moveLensTo, selectedHref, showLens])

  useLayoutEffect(() => {
    snapToSelected()
  }, [snapToSelected])

  useEffect(() => {
    const onResize = () => snapToSelected({ instant: true })
    window.addEventListener('resize', onResize)
    document.fonts?.ready.then(() => snapToSelected({ instant: true }))
    return () => {
      window.removeEventListener('resize', onResize)
      cancelAnimationFrame(physics.current.frame)
    }
  }, [snapToSelected])

  // Pointer x in the menu's own coordinates, even while the bar is scaled
  // down by the minimize animation.
  const localX = (clientX) => {
    const menu = menuRef.current
    const rect = menu.getBoundingClientRect()
    return (clientX - rect.left) * (menu.offsetWidth / rect.width)
  }

  const nearestItem = (x) => {
    const items = itemBounds()
    return items.reduce((best, item) => {
      const distance = Math.abs((item.left + item.right) / 2 - x)
      return !best || distance < best.distance ? { ...item, distance } : best
    }, null)
  }

  const followPointer = (clientX) => {
    const items = itemBounds()
    if (!items.length) return
    const x = localX(clientX)
    const width = (() => {
      const item = nearestItem(x)
      return item.right - item.left
    })()
    const min = items[0].left
    const max = items[items.length - 1].right
    const center = Math.min(Math.max(x, min + width / 2), max - width / 2)
    moveLensTo(center - width / 2, center + width / 2)
  }

  // Mouse: the lens lifts and glides after the cursor while it's over the
  // bar, then springs back to the current page when the cursor leaves.
  // Touch screens have no hover, so they keep press-and-drag.
  const onPointerMove = (event) => {
    if (event.pointerType !== 'mouse' || drag.current) return
    if (!physics.current.visible) {
      const start = nearestItem(localX(event.clientX))
      if (start) moveLensTo(start.left, start.right, { instant: true })
      showLens(true)
    }
    if (physics.current.target.lift !== HOVER_LIFT) setLift(HOVER_LIFT)
    followPointer(event.clientX)
  }

  const onPointerLeave = (event) => {
    if (event.pointerType !== 'mouse' || drag.current) return
    setLift(0)
    snapToSelected()
  }

  const onPointerDown = (event) => {
    if (event.button > 0) return
    drag.current = { id: event.pointerId, x0: event.clientX, moved: false }
    if (!physics.current.visible) {
      // Coming from a page with no tab (home): grow the lens in place.
      const start = nearestItem(localX(event.clientX))
      if (start) moveLensTo(start.left, start.right, { instant: true })
      showLens(true)
    }
    setLift(1)
    followPointer(event.clientX)

    const onMove = (moveEvent) => {
      const d = drag.current
      if (!d || moveEvent.pointerId !== d.id) return
      if (Math.abs(moveEvent.clientX - d.x0) > 5) d.moved = true
      followPointer(moveEvent.clientX)
    }

    const onUp = (upEvent) => {
      const d = drag.current
      if (!d || upEvent.pointerId !== d.id) return
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      drag.current = null
      const stillHovering = upEvent.pointerType === 'mouse' && menuRef.current?.matches(':hover')
      setLift(stillHovering ? HOVER_LIFT : 0)

      const item = nearestItem(localX(upEvent.clientX))
      if (d.moved) {
        // Releasing a dragged lens picks whatever it was dropped on.
        suppressClick.current = true
        setTimeout(() => { suppressClick.current = false }, 0)
        if (item && !item.external && item.href !== pathname) {
          moveLensTo(item.left, item.right)
          onNavigate(item.href)
          return
        }
        snapToSelected()
        return
      }

      if (item && !item.external) {
        moveLensTo(item.left, item.right)
      } else {
        // External link: the lens visits it, then the click opens the site
        // and the lens settles back on the current page.
        setTimeout(() => snapToSelected(), 260)
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  const labels = () => navItems.map((item) => {
    const isActive = !item.external && selectedHref === item.href
    const shared = {
      href: item.href,
      'data-external': item.external ? 'true' : undefined,
      className: `nav-link inline-flex items-center justify-center rounded-full ${linkSizes}`,
    }

    if (item.external) {
      return (
        <a
          key={item.label}
          {...shared}
          target="_blank"
          rel="noopener noreferrer"
          draggable={false}
          onClick={(event) => {
            if (suppressClick.current) event.preventDefault()
          }}
        >
          {item.label}
        </a>
      )
    }

    return (
      <Link
        key={item.label}
        {...shared}
        draggable={false}
        data-active={isActive}
        aria-current={isActive ? 'page' : undefined}
        onClick={(event) => {
          event.preventDefault()
          if (suppressClick.current) return
          onNavigate(item.href)
        }}
      >
        {item.label}
      </Link>
    )
  })

  return (
    <div
      ref={menuRef}
      className="nav-menu relative hidden p-1.5 sm:flex"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <div ref={rowRef} className="nav-row relative flex items-center md:gap-0.5">
        {labels()}
      </div>

      <div ref={lensRef} className="nav-lens" data-glass="lens" aria-hidden="true" />
    </div>
  )
}

// Mobile: the menu button itself grows into the menu, the way iOS 26
// controls morph into the options they reveal.
function MorphMenu({ open, setOpen, selectedHref, onNavigate }) {
  const shellRef = useRef(null)
  const listRef = useRef(null)
  const [size, setSize] = useState({ width: 52, height: 52 })

  useLayoutEffect(() => {
    if (!open) {
      setSize({ width: 52, height: 52 })
      return
    }
    const list = listRef.current
    const width = Math.min(296, window.innerWidth - 24)
    setSize({ width, height: list?.offsetHeight || 260 })
  }, [open])

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event) => {
      if (!shellRef.current?.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, setOpen])

  return (
    <div className="relative h-[52px] w-[52px] shrink-0 sm:hidden">
      <div
        ref={shellRef}
        className="nav-morph glass lg-press"
        data-glass="menu"
        data-press-scale="1.08"
        data-open={open}
        style={{ width: size.width, height: size.height }}
      >
        <button
          type="button"
          className="nav-morph-toggle"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen(!open)}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
            <path strokeLinecap="round" d={open ? 'm6 6 12 12M18 6 6 18' : 'M4 8h16M4 16h16'} />
          </svg>
        </button>

        <div ref={listRef} id="mobile-navigation" className="nav-morph-list" inert={!open}>
          {navItems.map((item, index) => {
            const isActive = !item.external && selectedHref === item.href
            const style = { '--i': index }

            if (item.external) {
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nav-mobile-link lg-press justify-between"
                  style={style}
                  data-press-scale="1.04"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 opacity-50">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M8 7h9v9" />
                  </svg>
                </a>
              )
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                data-active={isActive}
                className="nav-mobile-link lg-press"
                style={style}
                data-press-scale="1.04"
                onClick={(event) => {
                  event.preventDefault()
                  setOpen(false)
                  onNavigate(item.href)
                }}
              >
                {item.label}
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
