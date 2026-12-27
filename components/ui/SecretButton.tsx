'use client'

import { SECRET_EVENT } from '@/components/ui/KonamiCode'

/** Footer easter-egg door: opens the capture-the-flag overlay. Deliberately easy to miss. */
export default function SecretButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(SECRET_EVENT))}
      className="meta text-paper-faint transition-colors hover:text-accent"
      aria-label="Open the secret capture-the-flag challenge"
      data-cursor="?"
    >
      ctf_
    </button>
  )
}
