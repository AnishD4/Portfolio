'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import LiquidGlass from './LiquidGlass'
import { play } from '@/lib/sound'

type Props = {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
}

/** Shared liquid-glass dialog: Esc to close, focus moved in/out, page scroll locked. */
export default function Modal({ open, onClose, title, subtitle, children }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCloseRef.current()
    document.addEventListener('keydown', onKey)
    document.documentElement.dataset.lock = '1'
    document.body.style.overflow = 'hidden'
    play('pop')
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      delete document.documentElement.dataset.lock
      document.body.style.overflow = ''
      prev?.focus?.()
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20, filter: 'blur(8px)' }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.95, y: 10, filter: 'blur(6px)' }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="w-full max-w-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <LiquidGlass radius={32} tint={0.1} blur={14} strength={-90} glint={false} className="max-h-[85vh] overflow-hidden">
              <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
                <div>
                  <h3 className="font-display text-xl font-bold text-white md:text-2xl">{title}</h3>
                  {subtitle && <p className="mt-1 text-sm text-[#ff8a95]">{subtitle}</p>}
                </div>
                <button
                  ref={closeRef}
                  onClick={onClose}
                  className="liquid-press grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="max-h-[calc(85vh-90px)] overflow-y-auto px-6 py-6" data-lenis-prevent>
                {children}
              </div>
            </LiquidGlass>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
