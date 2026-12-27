'use client'

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/**
 * One drawn figure per project — a diagram of what the project actually does, not a stock image.
 * Strokes draw themselves in when the panel enters view.
 */

const STROKE = 'rgba(236,231,220,0.55)'
const FAINT = 'rgba(236,231,220,0.16)'
const ACCENT = '#e23a3f'

function draw(reduced: boolean | null, delay = 0) {
  return {
    initial: reduced ? false : { pathLength: 0, opacity: 0 },
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true, margin: '0px -10% 0px -10%' },
    transition: { duration: 1.8, delay, ease: [0.65, 0, 0.35, 1] },
  } as const
}

/** 01 — a molecule docking into a binding pocket */
function Molecule() {
  const reduced = useReducedMotion()
  const hex = (cx: number, cy: number, r: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i + Math.PI / 6
      return `${i ? 'L' : 'M'}${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
    }).join(' ') + 'Z'
  const rings = [
    [150, 170],
    [202, 200],
    [254, 170],
    [202, 260],
  ]
  return (
    <>
      <motion.path d="M60,330 C60,250 120,230 120,300 S200,360 200,300 S280,240 280,300 S340,360 340,320" fill="none" stroke={FAINT} strokeWidth={1} strokeDasharray="3 5" {...draw(reduced, 0)} />
      {rings.map(([x, y], i) => (
        <motion.path key={i} d={hex(x, y, 30)} fill="none" stroke={STROKE} strokeWidth={1.2} {...draw(reduced, 0.2 + i * 0.15)} />
      ))}
      <motion.path d="M254,170 L300,140 L330,150 M150,170 L104,140 M202,260 L202,310" fill="none" stroke={STROKE} strokeWidth={1.2} {...draw(reduced, 0.9)} />
      {[
        [300, 140],
        [330, 150],
        [104, 140],
        [202, 310],
      ].map(([x, y], i) => (
        <motion.circle key={i} cx={x} cy={y} r={4} fill={i === 3 ? ACCENT : 'none'} stroke={i === 3 ? ACCENT : STROKE} {...draw(reduced, 1.2 + i * 0.1)} />
      ))}
      <motion.circle cx={202} cy={318} r={22} fill="none" stroke={ACCENT} strokeWidth={1} strokeDasharray="2 4" {...draw(reduced, 1.6)} />
    </>
  )
}

/** 02 — segmentation contours over an X-ray, with the predicted mask */
function Contours() {
  const reduced = useReducedMotion()
  const blob = (s: number, j: number) => {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 10
      const r = s * (1 + 0.12 * Math.sin(a * 3 + j) + 0.06 * Math.cos(a * 5 + j * 2))
      return [200 + r * Math.cos(a) * 1.25, 205 + r * Math.sin(a) * 0.8]
    })
    // closed Catmull-Rom → cubic Bézier
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[(i - 1 + pts.length) % pts.length]
      const p1 = pts[i]
      const p2 = pts[(i + 1) % pts.length]
      const p3 = pts[(i + 2) % pts.length]
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
    }
    return d + 'Z'
  }
  return (
    <>
      {[150, 125, 100, 76, 54].map((s, i) => (
        <motion.path key={s} d={blob(s, i * 0.7)} fill="none" stroke={i === 2 ? ACCENT : i % 2 ? FAINT : STROKE} strokeWidth={i === 2 ? 1.6 : 1} {...draw(reduced, i * 0.18)} />
      ))}
      <motion.path
        d={blob(100, 1.4)}
        fill={ACCENT}
        initial={reduced ? false : { opacity: 0 }}
        whileInView={{ opacity: 0.12 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, delay: 1.4 }}
      />
      <motion.path d="M40,205 H360 M200,60 V350" stroke={FAINT} strokeWidth={1} strokeDasharray="2 6" {...draw(reduced, 0.4)} />
    </>
  )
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
      <motion.rect x={70} y={95} width={260} height={235} fill="none" stroke={STROKE} strokeWidth={1} strokeDasharray="4 4" {...draw(reduced, 0.8)} />
      <text x={70} y={86} fill={STROKE} fontSize={10} fontFamily="var(--font-mono)" letterSpacing={1}>
        MATCH · LAUGH
      </text>
    </>
  )
}

/** 04 — the 23 interactive features, as a build grid */
function Grid() {
  const reduced = useReducedMotion()
  const cells = Array.from({ length: 24 }, (_, i) => i)
  return (
    <>
      {cells.map((i) => {
        const x = 70 + (i % 6) * 45
        const y = 105 + Math.floor(i / 6) * 50
        const on = i !== 17
        const hot = i === 4 || i === 9 || i === 20
        return (
          <motion.rect
            key={i}
            x={x}
            y={y}
            width={36}
            height={40}
            fill={hot ? ACCENT : on ? 'rgba(236,231,220,0.08)' : 'none'}
            stroke={on ? STROKE : FAINT}
            strokeWidth={1}
            strokeDasharray={on ? undefined : '3 3'}
            initial={reduced ? false : { opacity: 0, y: y + 10 }}
            whileInView={{ opacity: 1, y }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 + ((i * 7) % 24) * 0.04, ease: [0.16, 1, 0.3, 1] }}
          />
        )
      })}
      <text x={70} y={92} fill={STROKE} fontSize={10} fontFamily="var(--font-mono)" letterSpacing={1}>
        23 / 24 SHIPPED
      </text>
    </>
  )
}

const ART = [Molecule, Contours, Landmarks, Grid]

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

export default function ProjectArt({ index }: { index: number }) {
  if (index % ART.length === 1) return <Cartilage />
  const Art = ART[index % ART.length]
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" role="img" aria-hidden>
      <Art />
    </svg>
  )
}
