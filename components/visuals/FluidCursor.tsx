'use client'

/**
 * Liquid cursor — a compact, real-time Navier–Stokes fluid that follows the pointer.
 *
 * Algorithm adapted from Pavel Dobryakov's WebGL-Fluid-Simulation (MIT License, © 2017 Pavel Dobryakov,
 * https://github.com/PavelDoGreat/WebGL-Fluid-Simulation): advection → curl/vorticity → divergence →
 * Jacobi pressure solve → gradient subtraction, with splats injected at the pointer.
 *
 * Tuned for a portfolio: low sim resolution, fast dissipation, idles itself when the pointer is still,
 * WebGL2-only (no fallback needed — the native cursor remains), disabled on touch & reduced motion.
 */

import { useEffect, useRef } from 'react'

const CONFIG = {
  SIM_RES: 128,
  DYE_RES: 512,
  DENSITY_DISSIPATION: 2.6,
  VELOCITY_DISSIPATION: 1.6,
  PRESSURE: 0.15,
  PRESSURE_ITERATIONS: 12,
  CURL: 22,
  SPLAT_RADIUS: 0.18,
  SPLAT_FORCE: 5200,
  COLOR_INTENSITY: 0.11,
  IDLE_MS: 4500,
}

// Brand palette (linear-ish RGB, 0–1)
const PALETTE: [number, number, number][] = [
  [0.85, 0.04, 0.12], // blood red
  [0.16, 0.3, 0.95], // navy-electric blue
  [0.55, 0.02, 0.08], // deep crimson
  [0.62, 0.7, 0.92], // steel blue
]

const VS = `
precision highp float;
attribute vec2 aPosition;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform vec2 texelSize;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

const HEAD = `precision highp float; precision highp sampler2D;
varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;`

const FS = {
  clear: `${HEAD} uniform sampler2D uTexture; uniform float value;
    void main () { gl_FragColor = value * texture2D(uTexture, vUv); }`,
  splat: `${HEAD} uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 point; uniform float radius;
    void main () {
      vec2 p = vUv - point.xy; p.x *= aspectRatio;
      vec3 splat = exp(-dot(p, p) / radius) * color;
      gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + splat, 1.0);
    }`,
  advection: `${HEAD} uniform sampler2D uVelocity; uniform sampler2D uSource; uniform vec2 texelSize; uniform float dt; uniform float dissipation;
    void main () {
      vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
      gl_FragColor = texture2D(uSource, coord) / (1.0 + dissipation * dt);
    }`,
  divergence: `${HEAD} uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uVelocity, vL).x; float R = texture2D(uVelocity, vR).x;
      float T = texture2D(uVelocity, vT).y; float B = texture2D(uVelocity, vB).y;
      vec2 C = texture2D(uVelocity, vUv).xy;
      if (vL.x < 0.0) { L = -C.x; } if (vR.x > 1.0) { R = -C.x; }
      if (vT.y > 1.0) { T = -C.y; } if (vB.y < 0.0) { B = -C.y; }
      gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
    }`,
  curl: `${HEAD} uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uVelocity, vL).y; float R = texture2D(uVelocity, vR).y;
      float T = texture2D(uVelocity, vT).x; float B = texture2D(uVelocity, vB).x;
      gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
    }`,
  vorticity: `${HEAD} uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform float curl; uniform float dt;
    void main () {
      float L = texture2D(uCurl, vL).x; float R = texture2D(uCurl, vR).x;
      float T = texture2D(uCurl, vT).x; float B = texture2D(uCurl, vB).x;
      float C = texture2D(uCurl, vUv).x;
      vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
      force /= length(force) + 0.0001; force *= curl * C; force.y *= -1.0;
      vec2 v = texture2D(uVelocity, vUv).xy + force * dt;
      gl_FragColor = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
    }`,
  pressure: `${HEAD} uniform sampler2D uPressure; uniform sampler2D uDivergence;
    void main () {
      float L = texture2D(uPressure, vL).x; float R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x; float B = texture2D(uPressure, vB).x;
      float d = texture2D(uDivergence, vUv).x;
      gl_FragColor = vec4((L + R + B + T - d) * 0.25, 0.0, 0.0, 1.0);
    }`,
  gradient: `${HEAD} uniform sampler2D uPressure; uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uPressure, vL).x; float R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x; float B = texture2D(uPressure, vB).x;
      vec2 v = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
      gl_FragColor = vec4(v, 0.0, 1.0);
    }`,
  display: `${HEAD} uniform sampler2D uTexture;
    void main () {
      vec3 c = texture2D(uTexture, vUv).rgb;
      float a = max(c.r, max(c.g, c.b));
      gl_FragColor = vec4(c, a);
    }`,
}

type Program = { program: WebGLProgram; u: Record<string, WebGLUniformLocation> }
type FBO = {
  texture: WebGLTexture
  fbo: WebGLFramebuffer
  width: number
  height: number
  attach: (id: number) => number
}
type DoubleFBO = { read: FBO; write: FBO; swap: () => void; width: number; height: number }

export default function FluidCursor() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduced) return

    // A fresh canvas per mount: a context we lose in cleanup must never be reused
    // (React StrictMode mounts effects twice in dev; a lost context paints as an opaque sheet).
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    canvas.className = 'pointer-events-none fixed inset-0 z-[60] h-screen w-screen mix-blend-screen'
    host.appendChild(canvas)

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
    })
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) {
      canvas.remove()
      return
    }
    gl.clearColor(0, 0, 0, 0)

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s))
      return s
    }
    const vs = compile(gl.VERTEX_SHADER, VS)
    const make = (fs: string): Program => {
      const program = gl.createProgram()!
      gl.attachShader(program, vs)
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fs))
      gl.bindAttribLocation(program, 0, 'aPosition')
      gl.linkProgram(program)
      const u: Record<string, WebGLUniformLocation> = {}
      const n = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS)
      for (let i = 0; i < n; i++) {
        const name = gl.getActiveUniform(program, i)!.name
        u[name] = gl.getUniformLocation(program, name)!
      }
      return { program, u }
    }
    const P = {
      clear: make(FS.clear),
      splat: make(FS.splat),
      advection: make(FS.advection),
      divergence: make(FS.divergence),
      curl: make(FS.curl),
      vorticity: make(FS.vorticity),
      pressure: make(FS.pressure),
      gradient: make(FS.gradient),
      display: make(FS.display),
    }

    // Full-screen quad
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.enableVertexAttribArray(0)

    const blit = (target: FBO | null) => {
      if (target) {
        gl.viewport(0, 0, target.width, target.height)
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo)
      } else {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      }
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0)
    }

    const createFBO = (w: number, h: number): FBO => {
      gl.activeTexture(gl.TEXTURE0)
      const texture = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null)
      const fbo = gl.createFramebuffer()!
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
      gl.viewport(0, 0, w, h)
      gl.clear(gl.COLOR_BUFFER_BIT)
      return {
        texture,
        fbo,
        width: w,
        height: h,
        attach(id) {
          gl.activeTexture(gl.TEXTURE0 + id)
          gl.bindTexture(gl.TEXTURE_2D, texture)
          return id
        },
      }
    }
    const createDouble = (w: number, h: number): DoubleFBO => {
      const d = {
        read: createFBO(w, h),
        write: createFBO(w, h),
        width: w,
        height: h,
        swap() {
          const t = d.read
          d.read = d.write
          d.write = t
        },
      }
      return d
    }

    const resolution = (res: number) => {
      let aspect = gl.drawingBufferWidth / gl.drawingBufferHeight
      if (aspect < 1) aspect = 1 / aspect
      const min = Math.round(res)
      const max = Math.round(res * aspect)
      return gl.drawingBufferWidth > gl.drawingBufferHeight ? { w: max, h: min } : { w: min, h: max }
    }

    let dye: DoubleFBO, velocity: DoubleFBO, pressure: DoubleFBO, divergence: FBO, curl: FBO
    const initFramebuffers = () => {
      const sim = resolution(CONFIG.SIM_RES)
      const dyeR = resolution(CONFIG.DYE_RES)
      dye = createDouble(dyeR.w, dyeR.h)
      velocity = createDouble(sim.w, sim.h)
      pressure = createDouble(sim.w, sim.h)
      divergence = createFBO(sim.w, sim.h)
      curl = createFBO(sim.w, sim.h)
    }

    const resize = () => {
      const dpr = 1 // the ink is soft — full-DPR output is wasted fill-rate
      const w = Math.floor(canvas.clientWidth * dpr)
      const h = Math.floor(canvas.clientHeight * dpr)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        initFramebuffers()
      }
    }
    resize()

    const bindProgram = (p: Program) => {
      gl.useProgram(p.program)
      return p.u
    }

    const splat = (x: number, y: number, dx: number, dy: number, color: [number, number, number]) => {
      const aspect = canvas.width / canvas.height
      let u = bindProgram(P.splat)
      gl.uniform1i(u.uTarget, velocity.read.attach(0))
      gl.uniform1f(u.aspectRatio, aspect)
      gl.uniform2f(u.point, x, y)
      gl.uniform3f(u.color, dx, dy, 0)
      gl.uniform1f(u.radius, (CONFIG.SPLAT_RADIUS / 100) * (aspect > 1 ? aspect : 1))
      blit(velocity.write)
      velocity.swap()

      u = bindProgram(P.splat)
      gl.uniform1i(u.uTarget, dye.read.attach(0))
      gl.uniform3f(u.color, color[0], color[1], color[2])
      blit(dye.write)
      dye.swap()
    }

    const step = (dt: number) => {
      gl.disable(gl.BLEND)
      const ts = (f: { width: number; height: number }) => [1 / f.width, 1 / f.height] as const

      let u = bindProgram(P.curl)
      gl.uniform2f(u.texelSize, ...ts(velocity))
      gl.uniform1i(u.uVelocity, velocity.read.attach(0))
      blit(curl)

      u = bindProgram(P.vorticity)
      gl.uniform2f(u.texelSize, ...ts(velocity))
      gl.uniform1i(u.uVelocity, velocity.read.attach(0))
      gl.uniform1i(u.uCurl, curl.attach(1))
      gl.uniform1f(u.curl, CONFIG.CURL)
      gl.uniform1f(u.dt, dt)
      blit(velocity.write)
      velocity.swap()

      u = bindProgram(P.divergence)
      gl.uniform2f(u.texelSize, ...ts(velocity))
      gl.uniform1i(u.uVelocity, velocity.read.attach(0))
      blit(divergence)

      u = bindProgram(P.clear)
      gl.uniform1i(u.uTexture, pressure.read.attach(0))
      gl.uniform1f(u.value, CONFIG.PRESSURE)
      blit(pressure.write)
      pressure.swap()

      u = bindProgram(P.pressure)
      gl.uniform2f(u.texelSize, ...ts(velocity))
      gl.uniform1i(u.uDivergence, divergence.attach(0))
      for (let i = 0; i < CONFIG.PRESSURE_ITERATIONS; i++) {
        gl.uniform1i(u.uPressure, pressure.read.attach(1))
        blit(pressure.write)
        pressure.swap()
      }

      u = bindProgram(P.gradient)
      gl.uniform2f(u.texelSize, ...ts(velocity))
      gl.uniform1i(u.uPressure, pressure.read.attach(0))
      gl.uniform1i(u.uVelocity, velocity.read.attach(1))
      blit(velocity.write)
      velocity.swap()

      u = bindProgram(P.advection)
      gl.uniform2f(u.texelSize, ...ts(velocity))
      const vId = velocity.read.attach(0)
      gl.uniform1i(u.uVelocity, vId)
      gl.uniform1i(u.uSource, vId)
      gl.uniform1f(u.dt, dt)
      gl.uniform1f(u.dissipation, CONFIG.VELOCITY_DISSIPATION)
      blit(velocity.write)
      velocity.swap()

      gl.uniform1i(u.uVelocity, velocity.read.attach(0))
      gl.uniform1i(u.uSource, dye.read.attach(1))
      gl.uniform1f(u.dissipation, CONFIG.DENSITY_DISSIPATION)
      blit(dye.write)
      dye.swap()
    }

    const render = () => {
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.enable(gl.BLEND)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.clear(gl.COLOR_BUFFER_BIT)
      const u = bindProgram(P.display)
      gl.uniform1i(u.uTexture, dye.read.attach(0))
      blit(null)
    }

    // Pointer input
    const pointer = { x: 0, y: 0, px: 0, py: 0, moved: false, init: false }
    let colorIdx = 0
    let color = PALETTE[0]
    let colorTimer = 0
    let lastInput = 0
    const pickColor = () => {
      colorIdx = (colorIdx + 1) % PALETTE.length
      const c = PALETTE[colorIdx]
      color = [c[0] * CONFIG.COLOR_INTENSITY, c[1] * CONFIG.COLOR_INTENSITY, c[2] * CONFIG.COLOR_INTENSITY]
    }
    pickColor()

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const x = e.clientX / window.innerWidth
      const y = 1 - e.clientY / window.innerHeight
      if (!pointer.init) {
        pointer.px = x
        pointer.py = y
        pointer.init = true
      }
      pointer.x = x
      pointer.y = y
      pointer.moved = true
      lastInput = performance.now()
      if (!running) start()
    }
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const x = e.clientX / window.innerWidth
      const y = 1 - e.clientY / window.innerHeight
      const c = PALETTE[Math.floor(Math.random() * PALETTE.length)]
      const k = CONFIG.COLOR_INTENSITY * 4
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2
        splat(x, y, Math.cos(a) * 700, Math.sin(a) * 700, [c[0] * k * 0.3, c[1] * k * 0.3, c[2] * k * 0.3])
      }
      lastInput = performance.now()
      if (!running) start()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('resize', resize)

    let raf = 0
    let running = false
    let last = performance.now()
    const loop = () => {
      const now = performance.now()
      const dt = Math.min((now - last) / 1000, 0.016666)
      last = now
      resize()

      colorTimer += dt * 0.6
      if (colorTimer >= 1) {
        colorTimer = 0
        pickColor()
      }

      if (pointer.moved) {
        pointer.moved = false
        const dx = (pointer.x - pointer.px) * CONFIG.SPLAT_FORCE
        const dy = (pointer.y - pointer.py) * CONFIG.SPLAT_FORCE
        pointer.px = pointer.x
        pointer.py = pointer.y
        if (Math.abs(dx) + Math.abs(dy) > 0) splat(pointer.x, pointer.y, dx, dy, color)
      }

      step(dt)
      render()

      // Idle: stop the loop once the ink has faded — zero GPU cost while reading
      if (now - lastInput > CONFIG.IDLE_MS) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        gl.clear(gl.COLOR_BUFFER_BIT)
        running = false
        return
      }
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      running = true
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('resize', resize)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    }
  }, [])

  return <div ref={hostRef} aria-hidden className="contents" />
}
