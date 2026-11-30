/**
 * Procedural particle shapes for the hero morph — each returns N points (xyz, Float32Array) inside
 * roughly [-1.7, 1.7]. 3D objects are generated mathematically; flat icons are drawn on a 2D canvas,
 * sampled, and given a little depth. Client-only (uses document for canvas sampling).
 */

export const SHAPES = ['neural', 'trophy', 'laptop', 'chess', 'shield', 'dna', 'track', 'belt'] as const
export type ShapeName = (typeof SHAPES)[number]

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const TAU = Math.PI * 2

type Writer = (x: number, y: number, z: number) => void

function make(n: number, fill: (put: Writer, count: number) => void) {
  const out = new Float32Array(n * 3)
  let i = 0
  const put: Writer = (x, y, z) => {
    if (i >= n) return
    out[i * 3] = x
    out[i * 3 + 1] = y
    out[i * 3 + 2] = z
    i++
  }
  fill(put, n)
  // pad (rounding) by repeating random existing points with jitter
  while (i < n) {
    const j = Math.floor(Math.random() * Math.max(1, i))
    put(out[j * 3] + rand(-0.01, 0.01), out[j * 3 + 1] + rand(-0.01, 0.01), out[j * 3 + 2])
  }
  return out
}

/** Sample filled pixels of a canvas drawing → points on a plane with some depth. */
function fromCanvas(
  draw: (c: CanvasRenderingContext2D, s: number) => void,
  n: number,
  { scale = 3.2, depth = 0.14, offsetY = 0 } = {}
) {
  const S = 240
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = S
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.fillStyle = '#fff'
  c.strokeStyle = '#fff'
  c.lineCap = 'round'
  c.lineJoin = 'round'
  draw(c, S)
  const data = c.getImageData(0, 0, S, S).data
  const px: number[] = []
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (data[(y * S + x) * 4 + 3] > 110) px.push(x, y)
  const count = px.length / 2
  return make(n, (put) => {
    for (let k = 0; k < n; k++) {
      const p = Math.floor(Math.random() * count) * 2
      put(((px[p] + Math.random()) / S - 0.5) * scale, (0.5 - (px[p + 1] + Math.random()) / S) * scale + offsetY, rand(-depth, depth))
    }
  })
}

function sphereSurface(cx: number, cy: number, cz: number, r: number, put: Writer) {
  const u = rand(-1, 1)
  const a = rand(0, TAU)
  const s = Math.sqrt(1 - u * u)
  put(cx + r * s * Math.cos(a), cy + r * u, cz + r * s * Math.sin(a))
}

function neural(n: number) {
  const layers = [3, 5, 5, 4, 2]
  const nodes: [number, number, number][][] = layers.map((count, li) =>
    Array.from({ length: count }, (_, j) => [
      -1.6 + (3.2 * li) / (layers.length - 1),
      (j - (count - 1) / 2) * 0.6,
      0.3 * Math.sin(j * 1.7 + li),
    ])
  )
  return make(n, (put) => {
    for (let k = 0; k < n; k++) {
      if (Math.random() < 0.38) {
        const L = nodes[Math.floor(Math.random() * nodes.length)]
        const [x, y, z] = L[Math.floor(Math.random() * L.length)]
        sphereSurface(x, y, z, rand(0.07, 0.11), put)
      } else {
        const li = Math.floor(Math.random() * (nodes.length - 1))
        const a = nodes[li][Math.floor(Math.random() * nodes[li].length)]
        const b = nodes[li + 1][Math.floor(Math.random() * nodes[li + 1].length)]
        const t = Math.random()
        put(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)
      }
    }
  })
}

function trophy(n: number) {
  return make(n, (put) => {
    for (let k = 0; k < n; k++) {
      const r = Math.random()
      const a = rand(0, TAU)
      if (r < 0.46) {
        // bowl: widens toward the rim
        const y = rand(0.1, 1.35)
        const rad = 0.22 + 0.62 * Math.sqrt((y - 0.1) / 1.25)
        put(rad * Math.cos(a), y, rad * Math.sin(a))
      } else if (r < 0.54) {
        // rim ring
        put(0.84 * Math.cos(a), 1.35 + rand(-0.02, 0.02), 0.84 * Math.sin(a))
      } else if (r < 0.64) {
        // stem
        const y = rand(-0.6, 0.1)
        const rad = 0.1 + 0.06 * Math.abs(y + 0.25)
        put(rad * Math.cos(a), y, rad * Math.sin(a))
      } else if (r < 0.82) {
        // stepped base
        const top = Math.random() < 0.35
        const y = top ? -0.6 : rand(-1.05, -0.6)
        const rad = top ? rand(0, 0.55) : 0.55
        put(rad * Math.cos(a), y, rad * Math.sin(a))
      } else {
        // handles
        const side = Math.random() < 0.5 ? -1 : 1
        const phi = rand(-Math.PI / 2, Math.PI / 2)
        const R = 0.34
        put(side * (0.78 + Math.cos(phi) * R) + rand(-0.03, 0.03), 0.8 + Math.sin(phi) * R, rand(-0.04, 0.04))
      }
    }
  })
}

function laptop(n: number) {
  // screen glyph "</>" sampled from canvas in screen-local UV
  const S = 200
  const cv = document.createElement('canvas')
  cv.width = cv.height = S
  const c = cv.getContext('2d', { willReadFrequently: true })!
  c.fillStyle = '#fff'
  c.font = `700 ${S * 0.42}px ui-monospace, Menlo, Consolas, monospace`
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('</>', S / 2, S / 2)
  const d = c.getImageData(0, 0, S, S).data
  const glyph: number[] = []
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 110) glyph.push(x / S, y / S)

  const W = 2.7
  const Hs = 1.7
  const tilt = (12 * Math.PI) / 180
  const hinge = { y: -0.7, z: -0.55 }
  const screen = (u: number, v: number): [number, number, number] => [
    (u - 0.5) * W,
    hinge.y + v * Hs * Math.cos(tilt),
    hinge.z - v * Hs * Math.sin(tilt),
  ]
  const base = (u: number, w: number): [number, number, number] => [(u - 0.5) * (W + 0.1), hinge.y - 0.04, hinge.z + w * 1.55]

  return make(n, (put) => {
    for (let k = 0; k < n; k++) {
      const r = Math.random()
      let p: [number, number, number]
      if (r < 0.26) {
        // screen bezel outline
        const e = Math.random() * 4
        const t = e % 1
        p = e < 1 ? screen(t, 0) : e < 2 ? screen(t, 1) : e < 3 ? screen(0, t) : screen(1, t)
      } else if (r < 0.58) {
        // </> glyph
        const g = Math.floor(Math.random() * (glyph.length / 2)) * 2
        p = screen(0.15 + glyph[g] * 0.7 + rand(-0.003, 0.003), 0.15 + (1 - glyph[g + 1]) * 0.7)
        p[2] += 0.02
      } else if (r < 0.64) {
        p = screen(Math.random(), Math.random()) // faint screen glow
      } else if (r < 0.74) {
        // base outline
        const e = Math.random() * 4
        const t = e % 1
        p = e < 1 ? base(t, 0) : e < 2 ? base(t, 1) : e < 3 ? base(0, t) : base(1, t)
      } else {
        // keyboard: 4 rows × 12 keys + trackpad
        if (Math.random() < 0.82) {
          const row = Math.floor(Math.random() * 4)
          const col = Math.floor(Math.random() * 12)
          p = base(0.08 + (col + rand(0.15, 0.85)) * (0.84 / 12), 0.08 + (row + rand(0.2, 0.8)) * (0.5 / 4))
        } else {
          const e = Math.random() * 4
          const t = e % 1
          const tu = (u: number, w: number) => base(0.38 + u * 0.24, 0.66 + w * 0.26)
          p = e < 1 ? tu(t, 0) : e < 2 ? tu(t, 1) : e < 3 ? tu(0, t) : tu(1, t)
        }
      }
      put(p[0], p[1] + 0.15, p[2])
    }
  })
}

/** Chess king — a lathed profile (base, collars, tapering body, crown) topped with a cross. */
function chess(n: number) {
  // [y, radius] profile from the foot up
  const P: [number, number][] = [
    [-1.3, 0.74], [-1.12, 0.74], [-1.06, 0.62], [-0.96, 0.6], [-0.9, 0.47], [-0.82, 0.4],
    [0.3, 0.2], [0.36, 0.36], [0.44, 0.36], [0.5, 0.24], [0.6, 0.27], [0.92, 0.46], [0.98, 0.3], [1.06, 0.0],
  ]
  // weight each segment by its surface area so the density is even
  const w = P.slice(1).map(([y, r], i) => Math.hypot(y - P[i][0], r - P[i][1]) * (r + P[i][1]))
  const total = w.reduce((a, b) => a + b, 0)
  return make(n, (put) => {
    for (let k = 0; k < n; k++) {
      const pick = Math.random()
      if (pick < 0.12) {
        // the cross (solid, with depth)
        const vertical = Math.random() < 0.6
        const x = vertical ? rand(-0.07, 0.07) : rand(-0.26, 0.26)
        const y = vertical ? rand(1.06, 1.62) : rand(1.3, 1.42)
        put(x, y, rand(-0.07, 0.07))
      } else if (pick < 0.2) {
        // foot disc
        const a = rand(0, TAU)
        const r = 0.74 * Math.sqrt(Math.random())
        put(r * Math.cos(a), -1.3, r * Math.sin(a))
      } else {
        let t = Math.random() * total
        let i = 0
        while (i < w.length - 1 && t > w[i]) t -= w[i++]
        const f = Math.random()
        const y = P[i][0] + (P[i + 1][0] - P[i][0]) * f
        const r = P[i][1] + (P[i + 1][1] - P[i][1]) * f
        const a = rand(0, TAU)
        put(r * Math.cos(a), y, r * Math.sin(a))
      }
    }
  })
}

function shield(n: number) {
  return fromCanvas(
    (c, S) => {
      // shield outline
      c.lineWidth = S * 0.045
      c.beginPath()
      c.moveTo(S * 0.5, S * 0.06)
      c.quadraticCurveTo(S * 0.7, S * 0.16, S * 0.88, S * 0.16)
      c.quadraticCurveTo(S * 0.9, S * 0.68, S * 0.5, S * 0.95)
      c.quadraticCurveTo(S * 0.1, S * 0.68, S * 0.12, S * 0.16)
      c.quadraticCurveTo(S * 0.3, S * 0.16, S * 0.5, S * 0.06)
      c.closePath()
      c.stroke()
      // padlock shackle
      c.lineWidth = S * 0.05
      c.beginPath()
      c.arc(S * 0.5, S * 0.44, S * 0.1, Math.PI, 0)
      c.lineTo(S * 0.6, S * 0.5)
      c.moveTo(S * 0.4, S * 0.44)
      c.lineTo(S * 0.4, S * 0.5)
      c.stroke()
      // padlock body with keyhole cut out
      c.fillRect(S * 0.33, S * 0.5, S * 0.34, S * 0.25)
      c.globalCompositeOperation = 'destination-out'
      c.beginPath()
      c.arc(S * 0.5, S * 0.59, S * 0.035, 0, TAU)
      c.fill()
      c.fillRect(S * 0.485, S * 0.6, S * 0.03, S * 0.08)
      c.globalCompositeOperation = 'source-over'
    },
    n,
    { scale: 3.3, depth: 0.16 }
  )
}

function dna(n: number) {
  const turns = 2.6
  const R = 0.72
  return make(n, (put) => {
    for (let k = 0; k < n; k++) {
      if (Math.random() < 0.62) {
        const s = Math.random()
        const a = s * turns * TAU + (Math.random() < 0.5 ? 0 : Math.PI)
        const y = -1.65 + 3.3 * s
        put(R * Math.cos(a) + rand(-0.03, 0.03), y + rand(-0.03, 0.03), R * Math.sin(a) + rand(-0.03, 0.03))
      } else {
        // base-pair rungs
        const rung = Math.floor(Math.random() * 26)
        const s = (rung + 0.5) / 26
        const a = s * turns * TAU
        const t = Math.random()
        const x1 = R * Math.cos(a)
        const z1 = R * Math.sin(a)
        put(x1 + (-2 * x1) * t, -1.65 + 3.3 * s, z1 + (-2 * z1) * t)
      }
    }
  })
}

function track(n: number) {
  // stadium-shaped running track (6 lanes) tilted toward the viewer
  const L = 2.0 // straight length
  const lanes = 7
  const tilt = (58 * Math.PI) / 180
  const pointOn = (r: number, t: number): [number, number] => {
    const per = 2 * L + TAU * r
    let d = t * per
    if (d < L) return [-L / 2 + d, -r]
    d -= L
    if (d < Math.PI * r) {
      const a = -Math.PI / 2 + d / r
      return [L / 2 + r * Math.cos(a), r * Math.sin(a)]
    }
    d -= Math.PI * r
    if (d < L) return [L / 2 - d, r]
    d -= L
    const a = Math.PI / 2 + d / r
    return [-L / 2 + r * Math.cos(a), r * Math.sin(a)]
  }
  return make(n, (put) => {
    for (let k = 0; k < n; k++) {
      let x: number
      let z: number
      if (Math.random() < 0.9) {
        const lane = Math.floor(Math.random() * lanes)
        const r = 0.45 + lane * 0.14
        ;[x, z] = pointOn(r, Math.random())
      } else {
        // start / finish line across the lanes
        x = -0.2 + rand(-0.015, 0.015)
        z = -(0.45 + Math.random() * 0.14 * (lanes - 1))
      }
      // tilt the track plane toward the camera
      const y = -z * Math.cos(tilt) * 0.95
      const zz = z * Math.sin(tilt) * 0.95
      put(x * 0.95, y - 0.1, zz)
    }
  })
}

function belt(n: number) {
  return fromCanvas(
    (c, S) => {
      // waist band
      c.fillRect(S * 0.04, S * 0.36, S * 0.92, S * 0.11)
      // knot
      c.beginPath()
      c.roundRect(S * 0.4, S * 0.31, S * 0.2, S * 0.21, S * 0.03)
      c.fill()
      // tails hanging from the knot
      const tail = (dir: number) => {
        c.save()
        c.translate(S * 0.5, S * 0.47)
        c.rotate(dir * 0.42)
        c.fillRect(-S * 0.055, 0, S * 0.11, S * 0.43)
        // two degree stripes near the tip (cut out)
        c.globalCompositeOperation = 'destination-out'
        c.fillRect(-S * 0.06, S * 0.3, S * 0.12, S * 0.022)
        c.fillRect(-S * 0.06, S * 0.345, S * 0.12, S * 0.022)
        c.restore()
        c.globalCompositeOperation = 'source-over'
      }
      tail(-1)
      tail(1)
      // stitching gap along the band
      c.globalCompositeOperation = 'destination-out'
      c.fillRect(S * 0.04, S * 0.413, S * 0.36, S * 0.008)
      c.fillRect(S * 0.6, S * 0.413, S * 0.36, S * 0.008)
      c.globalCompositeOperation = 'source-over'
    },
    n,
    { scale: 3.4, depth: 0.12, offsetY: 0.1 }
  )
}

const BUILDERS: Record<ShapeName, (n: number) => Float32Array> = { neural, trophy, laptop, chess, shield, dna, track, belt }

export function buildShape(name: ShapeName, n: number) {
  const pts = BUILDERS[name](n)
  // shuffle so particles cross the stage during a morph instead of sliding in order
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    for (let k = 0; k < 3; k++) {
      const t = pts[i * 3 + k]
      pts[i * 3 + k] = pts[j * 3 + k]
      pts[j * 3 + k] = t
    }
  }
  return pts
}

/** Two-tone colour per shape (A → B mixed per particle). */
export const SHAPE_COLORS: Record<ShapeName, [string, string]> = {
  neural: ['#7fa7ff', '#ffffff'],
  trophy: ['#e3e9f6', '#ff4655'],
  laptop: ['#9fc0ff', '#ffffff'],
  chess: ['#e3e9f6', '#7fa7ff'],
  shield: ['#ff4655', '#ffd6da'],
  dna: ['#5d7cff', '#ff4655'],
  track: ['#ff4655', '#ffffff'],
  belt: ['#ffffff', '#ff4655'],
}

/* Built shapes are cached (and pre-built during idle time) so a morph never stalls a frame. */
const cache = new Map<string, Float32Array>()
export function getShape(name: ShapeName, n: number) {
  const key = `${name}:${n}`
  let pts = cache.get(key)
  if (!pts) {
    pts = buildShape(name, n)
    cache.set(key, pts)
  }
  return pts
}

export function prebuildShapes(n: number) {
  const queue = SHAPES.filter((s) => !cache.has(`${s}:${n}`))
  type IdleWin = Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
  const w = window as IdleWin
  const schedule = () => (w.requestIdleCallback ? w.requestIdleCallback(next, { timeout: 1500 }) : window.setTimeout(next, 60))
  function next() {
    const name = queue.shift()
    if (!name) return
    getShape(name, n)
    schedule()
  }
  schedule()
}
