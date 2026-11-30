'use client'

/**
 * UI sound engine — Web Audio, no dependencies.
 * Sounds: UI SFX by Romain Simon (https://uisfx.com), CC0 1.0 — "zen", "minimal" and "soft" styles.
 * See /public/sounds/CREDITS.txt.
 *
 * - Off by default; the AudioContext is only created after the visitor opts in (a click).
 * - Files (~26 KB total) are fetched + decoded once, then played with slight pitch variance.
 * - Hover sounds are throttled and only fire for real mouse pointers.
 */

export type SoundName = 'hover' | 'click' | 'pop' | 'toggle-on' | 'toggle-off' | 'whoosh' | 'success' | 'error'

// Base volumes follow the UI SFX manifest defaults (hover is meant to be barely there)
const VOLUME: Record<SoundName, number> = {
  hover: 0.12,
  click: 0.35,
  pop: 0.35,
  'toggle-on': 0.45,
  'toggle-off': 0.45,
  whoosh: 0.22,
  success: 0.5,
  error: 0.4,
}

const STORAGE_KEY = 'sound-enabled'

let ctx: AudioContext | null = null
let master: GainNode | null = null
const buffers = new Map<SoundName, AudioBuffer>()
let loading: Promise<void> | null = null
let enabled = false
let lastHover = 0
const listeners = new Set<(on: boolean) => void>()

function ensureContext() {
  if (ctx) return ctx
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0.8
  master.connect(ctx.destination)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && enabled) ctx?.resume()
  })
  return ctx
}

function preload() {
  if (loading) return loading
  const c = ensureContext()
  if (!c) return Promise.resolve()
  loading = Promise.all(
    (Object.keys(VOLUME) as SoundName[]).map(async (name) => {
      try {
        const res = await fetch(`/sounds/${name}.mp3`)
        buffers.set(name, await c.decodeAudioData(await res.arrayBuffer()))
      } catch {
        /* a missing sound must never break the UI */
      }
    })
  ).then(() => undefined)
  return loading
}

function readStored(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

export function isSoundEnabled() {
  return enabled
}

export function setSoundEnabled(on: boolean) {
  enabled = on
  try {
    window.localStorage.setItem(STORAGE_KEY, String(on))
  } catch {}
  if (on) {
    ensureContext()
      ?.resume()
      .then(preload)
      .then(() => play('toggle-on'))
  }
  listeners.forEach((fn) => fn(on))
}

export function subscribeSound(fn: (on: boolean) => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

/** Restore the stored preference. The context is resumed on the first gesture (autoplay policy). */
export function initSound() {
  enabled = readStored()
  listeners.forEach((fn) => fn(enabled))
  if (!enabled) return
  const unlock = () => {
    ensureContext()?.resume()
    preload()
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
  }
  window.addEventListener('pointerdown', unlock, { once: true })
  window.addEventListener('keydown', unlock, { once: true })
}

export function play(name: SoundName, opts: { volume?: number } = {}) {
  if (!enabled || !ctx || !master || ctx.state !== 'running') return
  const buffer = buffers.get(name)
  if (!buffer) return
  if (name === 'hover') {
    const now = performance.now()
    if (now - lastHover < 70) return
    lastHover = now
  }
  const src = ctx.createBufferSource()
  src.buffer = buffer
  src.playbackRate.value = 0.97 + Math.random() * 0.06
  const gain = ctx.createGain()
  gain.gain.value = VOLUME[name] * (opts.volume ?? 1)
  src.connect(gain).connect(master)
  src.start()
}
