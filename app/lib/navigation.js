// iOS-style push and pop between pages using the View Transitions API.
// The new route renders asynchronously, so the transition waits until the
// layout reports the path changed (see notifyRouteChange) before it takes
// the "after" snapshot.

let pendingResolve = null

export function notifyRouteChange() {
  if (pendingResolve) {
    pendingResolve()
    pendingResolve = null
  }
}

export function navigateWithTransition(router, href, direction) {
  const root = document.documentElement
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.sessionStorage.setItem('page-transition-direction', direction)

  if (!document.startViewTransition || reduceMotion) {
    delete root.dataset.viewTransition
    router.push(href)
    return
  }

  root.dataset.viewTransition = 'true'
  root.dataset.pageTransitionDirection = direction
  // The leaving and arriving pages get different transition names so each
  // animates from where it actually is, instead of the browser morphing one
  // page's box into the other (which drags a scrolled page around).
  root.dataset.vtPhase = 'out'

  const transition = document.startViewTransition(() => new Promise((resolve) => {
    let done = false
    const finish = () => {
      if (done) return
      done = true
      root.dataset.vtPhase = 'in'
      resolve()
    }
    pendingResolve = finish
    router.push(href)
    // Never hold the screen frozen if navigation is slow.
    setTimeout(finish, 700)
  }))

  transition.finished.finally(() => {
    delete root.dataset.pageTransitionDirection
    delete root.dataset.viewTransition
    delete root.dataset.vtPhase
  })
}
