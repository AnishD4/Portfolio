'use client'

import { Flag } from 'lucide-react'
import { SECRET_EVENT } from '@/components/ui/KonamiCode'

/** Footer easter-egg door: opens the SYSTEM BREACH / CTF overlay. */
export default function SecretButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(SECRET_EVENT))}
      className="group absolute bottom-2 left-2 inline-flex items-center gap-2 rounded-full px-2.5 py-1.5 font-mono text-[11px] text-white/35 ring-1 ring-white/10 transition hover:text-[#ff8a94] hover:ring-[#ff4655]/50"
      aria-label="Open the secret capture-the-flag challenge"
      title="Capture the flag"
    >
      <Flag className="h-3.5 w-3.5 transition-transform group-hover:-rotate-12 group-hover:scale-125" aria-hidden />
      <span>ctf?</span>
    </button>
  )
}
