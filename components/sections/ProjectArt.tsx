'use client'

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/**
 * One figure per project, all in the same frame: a hairline plate, the image revealed by a wipe as it
 * enters view, and mono captions underneath.
 */

const STROKE = 'rgba(236,231,220,0.55)'
const FAINT = 'rgba(236,231,220,0.16)'
const ACCENT = '#e23a3f'
const WIPE = [0.76, 0, 0.24, 1] as const

function draw(reduced: boolean | null, delay = 0) {
  return {
    initial: reduced ? false : { pathLength: 0, opacity: 0 },
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true, margin: '0px -10% 0px -10%' },
    transition: { duration: 1.8, delay, ease: [0.65, 0, 0.35, 1] },
  } as const
}

/** 03 — facial landmarks matched to an emote */
function Landmarks() {
  const reduced = useReducedMotion()
  const jaw = Array.from({ length: 17 }, (_, i) => {
    const a = Math.PI * (0.05 + (0.9 * i) / 16)
    return [200 - 112 * Math.cos(a), 170 + 140 * Math.sin(a)]
  })
  const brows = [-1, 1].flatMap((s) => Array.from({ length: 5 }, (_, i) => [200 + s * (30 + i * 15), 138 - Math.sin((i / 4) * Math.PI) * 12]))
  const eyes = [-1, 1].flatMap((s) => Array.from({ length: 6 }, (_, i) => [200 + s * 52 + 18 * Math.cos((i / 6) * Math.PI * 2), 172 + 8 * Math.sin((i / 6) * Math.PI * 2)]))
  const nose = Array.from({ length: 6 }, (_, i) => (i < 4 ? [200, 180 + i * 16] : [200 + (i === 4 ? -14 : 14), 236]))
  const mouth = Array.from({ length: 10 }, (_, i) => [200 + 44 * Math.cos((i / 10) * Math.PI * 2), 268 + 14 * Math.sin((i / 10) * Math.PI * 2)])
  const all = [...jaw, ...brows, ...eyes, ...nose, ...mouth]
  return (
    <>
      <motion.path d={`M${jaw.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' L')}`} fill="none" stroke={FAINT} strokeWidth={1} {...draw(reduced, 0)} />
      {all.map(([x, y], i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r={i >= 17 + 10 + 12 + 6 ? 2.6 : 2}
          fill={i >= 17 + 10 + 12 + 6 ? ACCENT : STROKE}
          initial={reduced ? false : { opacity: 0, scale: 0 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 + i * 0.015 }}
        />
      ))}
    </>
  )
}

/** 02 — the real result: a knee X-ray, the clinician's cartilage mask and the model's, cycling */
const CARTILAGE = [
  { src: '/work/cartilage-xray.webp', label: 'Input X-ray', note: '' },
  { src: '/work/cartilage-clinician.webp', label: 'Clinician mask', note: '4.60% area' },
  { src: '/work/cartilage-model.webp', label: 'U-Net mask', note: '4.78% area' },
]

function Cartilage() {
  const reduced = useReducedMotion()
  const [step, setStep] = useState(reduced ? 2 : 0)
  useEffect(() => {
    if (reduced) return
    const id = window.setInterval(() => setStep((s) => (s + 1) % CARTILAGE.length), 2600)
    return () => window.clearInterval(id)
  }, [reduced])

  return (
    <figure className="flex h-full flex-col">
      <div className="relative mx-auto aspect-square h-full max-h-full min-h-0 max-w-full flex-1 overflow-hidden border border-rule">
        {/* all three are stacked; only the opacity changes, so the knee never shifts */}
        {CARTILAGE.map((c, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={c.src}
            src={c.src}
            alt={i === 2 ? 'Knee X-ray with the cartilage outlined by the U-Net model' : ''}
            aria-hidden={i !== 2}
            loading="lazy"
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i <= step ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
      </div>
      <figcaption className="mt-4 grid grid-cols-3 gap-3">
        {CARTILAGE.map((c, i) => (
          <button
            key={c.label}
            type="button"
            onClick={() => setStep(i)}
            className={`border-t pt-2 text-left transition-colors ${i === step ? 'border-paper text-paper' : 'border-rule text-paper-faint hover:text-paper-dim'}`}
          >
            <span className="meta block text-[10px] !text-current">{c.label}</span>
            {c.note && <span className="mt-0.5 block font-serif text-lg italic leading-tight">{c.note}</span>}
          </button>
        ))}
      </figcaption>
    </figure>
  )
}

/** An image that wipes up into its frame the first time it's seen. */
function Reveal({ src, alt, className = '', fit = 'object-cover' }: { src: string; alt: string; className?: string; fit?: string }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className={`relative overflow-hidden ${className}`}
      initial={reduced ? false : { clipPath: 'inset(100% 0 0 0)' }}
      whileInView={{ clipPath: 'inset(0% 0 0 0)' }}
      viewport={{ once: true, margin: '0px -8% -10% -8%' }}
      transition={{ duration: 1.1, ease: WIPE }}
    >
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`h-full w-full ${fit}`}
        initial={reduced ? false : { scale: 1.12 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
      />
    </motion.div>
  )
}

function Captions({ items }: { items: { label: string; note?: string; active?: boolean }[] }) {
  return (
    <figcaption className="mt-4 grid gap-3" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((c) => (
        <p key={c.label} className={`border-t pt-2 ${c.active ? 'border-paper text-paper' : 'border-rule text-paper-faint'}`}>
          <span className="meta block text-[10px] !text-current">{c.label}</span>
          {c.note && <span className="mt-0.5 block font-serif text-lg italic leading-tight">{c.note}</span>}
        </p>
      ))}
    </figcaption>
  )
}

/** 01 — the "fingerprint" the model reads for each molecule */
function Fingerprint() {
  return (
    <figure className="flex h-full flex-col">
      <Reveal
        src="/work/fingerprint.webp"
        alt="Illustration of a glowing fingerprint, standing in for a molecule's chemical fingerprint"
        className="mx-auto aspect-square max-h-full min-h-0 max-w-full flex-1 border border-rule"
      />
      <Captions
        items={[
          { label: 'Molecule', note: 'fingerprint' },
          { label: 'Target', note: 'cancer protein' },
          { label: 'Output', note: 'blocks / doesn’t', active: true },
        ]}
      />
    </figure>
  )
}

/** 03 — a face's landmarks, matched to the emote it's closest to */
function EmoteMatch() {
  return (
    <figure className="flex h-full flex-col">
      <div className="grid min-h-0 flex-1 grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="relative aspect-[4/5] border border-rule">
          <svg viewBox="60 90 280 260" className="absolute inset-0 h-full w-full p-3" role="img" aria-label="Facial landmarks">
            <Landmarks />
          </svg>
        </div>
        <span aria-hidden className="meta text-accent">→</span>
        <div className="relative grid aspect-[4/5] place-items-center border border-rule bg-ink-raised/60">
          <Reveal src="/work/emote.webp" alt="The laughing King emote from Clash Royale" className="w-[78%]" fit="object-contain" />
        </div>
      </div>
      <Captions
        items={[
          { label: 'Live face', note: 'landmarks' },
          { label: 'Closest emote', note: 'laughing king', active: true },
        ]}
      />
    </figure>
  )
}

/** 04 — the hackathon site itself, in a bare browser frame */
function Hackathon() {
  return (
    <figure className="flex h-full flex-col">
      <div className="flex min-h-0 flex-1 items-center">
        <div className="w-full border border-rule">
          <div className="flex items-center gap-1.5 border-b border-rule px-3 py-2.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-1.5 w-1.5 rounded-full bg-paper-faint" />
            ))}
            <span className="meta ml-3 truncate text-[10px]">Academies Hacks 2026</span>
          </div>
          {/* the frame takes the screenshot's own shape, so nothing is cropped */}
          <Reveal src="/work/hackathon.webp" alt="The Academies Hacks 2026 website home page" className="aspect-[1135/875] w-full" />
        </div>
      </div>
      <Captions
        items={[
          { label: 'Built', note: '23 features' },
          { label: 'Reached', note: '1,200 users', active: true },
        ]}
      />
    </figure>
  )
}

const FIGURES = [Fingerprint, Cartilage, EmoteMatch, Hackathon]

export default function ProjectArt({ index }: { index: number }) {
  const Figure = FIGURES[index % FIGURES.length]
  return <Figure />
}
