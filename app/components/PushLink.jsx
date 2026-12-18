'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { navigateWithTransition } from '../lib/navigation'

// A link that slides the next page in from the right (or back out to the
// right with direction="left"), like drilling into a screen on iOS.
export default function PushLink({ href, direction = 'right', children = null, onClick = undefined, ...props }) {
  const router = useRouter()

  return (
    <Link
      href={href}
      {...props}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.button > 0) return
        event.preventDefault()
        navigateWithTransition(router, href, direction)
      }}
    >
      {children}
    </Link>
  )
}
