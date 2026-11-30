'use client'

/**
 * Liquid-glass surface (iOS-26 style refraction) — dependency-free.
 *
 * Technique (researched from rdev/liquid-glass-react [MIT], shuding/liquid-glass [MIT],
 * kube.io "Liquid Glass in the browser" — ideas only, own implementation):
 *   1. A size-matched displacement map (SVG data URL): red = x-offset, blue = y-offset,
 *      with a blurred 50%-grey inset so only the rim refracts.
 *   2. feDisplacementMap ×3 with slightly different scales per RGB channel → chromatic aberration.
 *   3. Applied as `backdrop-filter: url(#id)` — Chromium only. Safari/Firefox get a frosted
 *      blur fallback; the specular + tint layers carry most of the look there.
 */

import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type AllHTMLAttributes,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from 'react'

let chromiumCache: boolean | null = null
function isChromium() {
  if (chromiumCache !== null) return chromiumCache
  if (typeof navigator === 'undefined') return false
  const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands
  chromiumCache = !!brands?.some((b) => b.brand === 'Chromium')
  return chromiumCache
}

function displacementMap(w: number, h: number, r: number, bezel: number) {
  const inner = `hsl(0 0% 50% / .93)`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
<defs>
<linearGradient id="r" x1="100%" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="red"/></linearGradient>
<linearGradient id="b" x1="0" y1="0" x2="0" y2="100%"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="blue"/></linearGradient>
</defs>
<rect width="${w}" height="${h}" fill="#000"/>
<rect width="${w}" height="${h}" rx="${r}" fill="url(#r)"/>
<rect width="${w}" height="${h}" rx="${r}" fill="url(#b)" style="mix-blend-mode:difference"/>
<rect x="${bezel}" y="${bezel}" width="${Math.max(w - 2 * bezel, 0)}" height="${Math.max(h - 2 * bezel, 0)}" rx="${Math.max(r - bezel, 0)}" fill="${inner}" style="filter:blur(${bezel * 0.6}px)"/>
</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export type LiquidGlassProps = {
  as?: ElementType
  children?: ReactNode
  className?: string
  style?: CSSProperties
  /** corner radius in px (use 9999 for pills; clamped to half the height) */
  radius?: number
  /** refraction strength — negative values pull the backdrop inward like a convex lens */
  strength?: number
  /** width of the refracting rim, px */
  bezel?: number
  /** frost amount (px) on top of the refraction */
  blur?: number
  /** tint alpha 0–1 */
  tint?: number
  /** follow the pointer with a soft specular glint */
  glint?: boolean
} & Omit<AllHTMLAttributes<HTMLElement>, 'as' | 'style' | 'className' | 'children'> & {
  [dataAttr: `data-${string}`]: string | undefined
}

const LiquidGlass = forwardRef<HTMLElement, LiquidGlassProps>(function LiquidGlass(
  {
    as: Tag = 'div',
    children,
    className = '',
    style,
    radius = 24,
    strength = -60,
    bezel,
    blur = 1.5,
    tint = 0.08,
    glint = true,
    ...rest
  },
  forwarded
) {
  const ref = useRef<HTMLElement>(null)
  useImperativeHandle(forwarded, () => ref.current as HTMLElement)
  const id = 'lg' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [refract, setRefract] = useState(false)

  useEffect(() => {
    setRefract(isChromium())
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      const box = entry.borderBoxSize?.[0]
      setSize({
        w: Math.round(box ? box.inlineSize : width),
        h: Math.round(box ? box.blockSize : height),
      })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!glint) return
    const el = ref.current
    if (!el) return
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      el.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`)
      el.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`)
    }
    el.addEventListener('pointermove', move)
    return () => el.removeEventListener('pointermove', move)
  }, [glint])

  const r = Math.min(radius, size.h / 2 || radius)
  const b = bezel ?? Math.max(6, Math.min(size.w, size.h) * 0.18)
  const ready = refract && size.w > 0 && size.h > 0
  // Scale refraction with element size so big cards and small buttons look consistent
  const s = strength * Math.min(1.6, Math.max(0.6, Math.min(size.w, size.h) / 56))

  const backdrop = ready
    ? `url(#${id}) blur(${blur}px) saturate(165%) brightness(1.06)`
    : `blur(${Math.max(blur * 8, 12)}px) saturate(180%)`

  return (
    <Tag
      ref={ref}
      className={`liquid-glass relative isolate ${className}`}
      style={{ borderRadius: r, ...style }}
      {...rest}
    >
      {ready && (
        <svg aria-hidden width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
          <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage
              href={displacementMap(size.w, size.h, r, b)}
              x="0"
              y="0"
              width={size.w}
              height={size.h}
              preserveAspectRatio="none"
              result="map"
            />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={s} xChannelSelector="R" yChannelSelector="B" result="dR" />
            <feColorMatrix in="dR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="R" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={s * 0.92} xChannelSelector="R" yChannelSelector="B" result="dG" />
            <feColorMatrix in="dG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="G" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={s * 0.84} xChannelSelector="R" yChannelSelector="B" result="dB" />
            <feColorMatrix in="dB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="B" />
            <feBlend in="R" in2="G" mode="screen" result="RG" />
            <feBlend in="RG" in2="B" mode="screen" result="out" />
            <feGaussianBlur in="out" stdDeviation="0.5" />
          </filter>
        </svg>
      )}
      {/* 1 · refraction / frost */}
      <span
        aria-hidden
        className="liquid-glass__refract pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        style={{ borderRadius: 'inherit', backdropFilter: backdrop, WebkitBackdropFilter: backdrop }}
      />
      {/* 2 · tint */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ borderRadius: 'inherit', background: `rgba(255,255,255,${tint})` }}
      />
      {/* 3 · specular rim + pointer glint */}
      <span aria-hidden className="liquid-glass__specular pointer-events-none absolute inset-0" style={{ borderRadius: 'inherit' }} />
      {children}
    </Tag>
  )
})

export default LiquidGlass
