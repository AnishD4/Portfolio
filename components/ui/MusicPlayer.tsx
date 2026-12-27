'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EASE_OUT } from '@/components/ui/Motion'
import { isSoundEnabled, setSoundEnabled, subscribeSound } from '@/lib/sound'

type Track = { id: string; title: string; artist: string }
type Controller = {
  loadUri: (uri: string) => void
  play: () => void
  togglePlay: () => void
  pause: () => void
  resume: () => void
  addListener: (ev: string, cb: (e: { data: { isPaused: boolean; position: number; duration: number } }) => void) => void
  destroy: () => void
}
type IFrameAPI = {
  createController: (el: HTMLElement, opts: { uri: string; width: string | number; height: number }, cb: (c: Controller) => void) => void
}
export type MusicState = { available: boolean; playing: boolean; open: boolean; title?: string; artist?: string }
export const MUSIC_TOGGLE = 'music:toggle'
export const MUSIC_STATE = 'music:state'

declare global {
  interface Window {
    __music?: MusicState
    onSpotifyIframeApiReady?: (api: IFrameAPI) => void
    __spotifyApi?: Promise<IFrameAPI>
  }
}

/** Loads Spotify's embed API once and resolves with it. */
function spotifyApi() {
  if (!window.__spotifyApi) {
    window.__spotifyApi = new Promise((resolve) => {
      window.onSpotifyIframeApiReady = resolve
      const s = document.createElement('script')
      s.src = 'https://open.spotify.com/embed/iframe-api/v1'
      s.async = true
      document.body.appendChild(s)
    })
  }
  return window.__spotifyApi
}

/**
 * Background music from Atharv's Spotify playlist, always on shuffle. The "Music" button in the header
 * toggles it (via MUSIC_TOGGLE), and the site's Sound switch mutes/unmutes it too; nothing from Spotify
 * loads until one of them is pressed. It opens Spotify's own player under the
 * header on a random track and moves to another random one when each ends. Visitors not signed in to
 * Spotify hear 30-second previews.
 */
export default function MusicPlayer() {
  const [tracks, setTracks] = useState<Track[]>([])
  const [current, setCurrent] = useState<Track | null>(null)
  const [playing, setPlaying] = useState(false)
  const [open, setOpen] = useState(false)
  const host = useRef<HTMLDivElement>(null)
  const ctl = useRef<Controller | null>(null)
  const history = useRef<string[]>([])
  const ended = useRef(false)
  const last = useRef({ pos: 0, dur: 0, playing: false }) // the previous playback update

  useEffect(() => {
    const load = () =>
      fetch('/api/music')
        .then((r) => (r.ok ? r.json() : { tracks: [] }))
        .then((d: { tracks: Track[] }) => setTracks(d.tracks || []))
        .catch(() => {})
    const id = window.setTimeout(load, 1800) // after first paint; it's a small JSON file
    return () => window.clearTimeout(id)
  }, [])

  // random track, avoiding the last dozen played
  const pick = useCallback(() => {
    const recent = new Set(history.current.slice(-Math.min(12, tracks.length - 1)))
    const pool = tracks.filter((t) => !recent.has(t.id))
    const t = pool[Math.floor(Math.random() * pool.length)] ?? tracks[0]
    history.current.push(t.id)
    return t
  }, [tracks])

  const next = useCallback(() => {
    if (!ctl.current) return
    const t = pick()
    ended.current = false
    last.current = { pos: 0, dur: 0, playing: false }
    setCurrent(t)
    ctl.current.loadUri(`spotify:track:${t.id}`)
    ctl.current.play()
  }, [pick])

  const nextRef = useRef(next)
  nextRef.current = next

  // tell the header what's going on
  useEffect(() => {
    const state: MusicState = { available: tracks.length > 0, playing, open, title: current?.title, artist: current?.artist }
    window.__music = state
    window.dispatchEvent(new CustomEvent(MUSIC_STATE, { detail: state }))
  }, [tracks.length, playing, open, current])

  const starting = useRef(false)
  const start = async () => {
    setOpen(true)
    if (ctl.current || starting.current) return
    starting.current = true
    const t = pick()
    setCurrent(t)
    const api = await spotifyApi()
    const el = document.createElement('div')
    host.current!.replaceChildren(el)
    api.createController(el, { uri: `spotify:track:${t.id}`, width: '100%', height: 80 }, (c) => {
      ctl.current = c
      c.addListener('ready', () => c.play())
      // Move on when a track (or its 30-second preview) finishes. Spotify's updates arrive about once a
      // second and the last one can land just before the end, or report a pause back at 0 — so either
      // "almost at the end" or "stopped by itself right after being near the end" counts as finished.
      c.addListener('playback_update', ({ data }) => {
        setPlaying(!data.isPaused)
        const nearEnd = (pos: number, dur: number) => dur > 0 && pos >= dur - 1500
        const finished =
          (!data.isPaused && nearEnd(data.position, data.duration)) ||
          (data.isPaused && last.current.playing && nearEnd(last.current.pos, last.current.dur))
        last.current = { pos: data.position, dur: data.duration, playing: !data.isPaused }
        // never advance while the site is muted (that pause is ours)
        if (finished && !ended.current && isSoundEnabled()) {
          ended.current = true
          window.setTimeout(() => nextRef.current(), 300)
        }
      })
    })
  }

  useEffect(() => () => ctl.current?.destroy(), [])

  // header button: first press starts the music and shows the player; later presses show/hide it
  const startRef = useRef(start)
  startRef.current = start
  useEffect(() => {
    const onToggle = () => {
      if (!isSoundEnabled()) {
        setSoundEnabled(true) // unmuting starts/resumes the music (below)
        setOpen(true)
      } else if (!ctl.current) startRef.current()
      else setOpen((o) => !o)
    }
    window.addEventListener(MUSIC_TOGGLE, onToggle)
    return () => window.removeEventListener(MUSIC_TOGGLE, onToggle)
  }, [])

  // the site's Sound switch is the music's mute too
  const tracksReady = tracks.length > 0
  useEffect(() => {
    if (!tracksReady) return
    return subscribeSound((on) => {
      if (ctl.current) setPlaying(on) // show it straight away; Spotify confirms a moment later
      if (!on) ctl.current?.pause()
      else if (ctl.current) ctl.current.resume()
      else startRef.current()
    })
  }, [tracksReady])

  // the player tucks itself away once you scroll on (the music keeps playing); Esc hides it too
  useEffect(() => {
    if (!open) return
    const y0 = window.scrollY
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onScroll = () => Math.abs(window.scrollY - y0) > 160 && setOpen(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll)
    }
  }, [open])

  if (!tracks.length) return null

  return (
    // Spotify's player stays mounted while hidden so the music keeps going
    <div
      role="region"
      aria-label="Music player"
      className={`fixed right-4 top-[68px] z-[55] w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-rule bg-ink/95 shadow-[0_18px_50px_rgba(0,0,0,0.55)] backdrop-blur transition-[opacity,transform] duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] sm:right-8 lg:right-12 ${
        open && current ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'
      }`}
    >
      <div className="flex items-center justify-between gap-3 px-3.5 pb-2.5 pt-3">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={current?.id || 'none'}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
            className="min-w-0 truncate"
          >
            <span className="meta text-[10px]">
              <span className="mr-2 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-accent align-middle" />
              Right now
            </span>
          </motion.p>
        </AnimatePresence>
        <div className="flex shrink-0 items-center gap-3">
          <button type="button" onClick={next} className="meta text-[10px] text-paper hover:text-accent" aria-label="Play another random song">
            Skip →
          </button>
          <button type="button" onClick={() => setOpen(false)} className="meta text-[10px] hover:text-paper" aria-label="Hide the player (music keeps playing)">
            Hide
          </button>
        </div>
      </div>
      <div ref={host} className="h-20 [&_iframe]:block" />
    </div>
  )
}
