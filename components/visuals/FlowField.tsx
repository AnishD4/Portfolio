'use client'

import { useEffect, useRef } from 'react'
import { scrollState } from '@/lib/scroll'

/**
 * The page's ground: slowly drifting topographic contour lines, drawn by one small WebGL2 shader.
 * It sits behind every section and moves with scroll at ~a third of the page's speed, so it reads as
 * one continuous surface underneath. Every fifth line is an "index" line (as on a survey map), and one
 * faint red contour wanders through in the accent colour.
 *
 * Cheap on purpose: rendered at reduced resolution, capped at 30 fps, paused when the tab is hidden;
 * reduced motion → it only redraws when you scroll. No WebGL2 → nothing (the page is unchanged).
 */

const VERT = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;      // drawing-buffer size
uniform float uTime;
uniform float uScroll;  // page scroll, in viewport heights
out vec4 outColor;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes.y;           // square units, 1 = viewport height
  vec2 p = uv * 1.6;
  p.y -= uScroll * 0.55;                         // the surface travels with the page, slower than it
  float t = uTime * 0.035;
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, -t * 0.8)));
  float f = fbm(p + 1.7 * q + vec2(t * 0.4, 0.0));

  float v = f * 13.0;
  float w = fwidth(v);
  float d = abs(fract(v - 0.5) - 0.5) / max(w, 1e-4);
  float line = 1.0 - smoothstep(0.6, 1.6, d);
  float index = step(mod(floor(v + 0.5), 5.0), 0.5); // every 5th contour

  // one red contour band that drifts through the field
  float band = smoothstep(0.022, 0.0, abs(f - (0.53 + 0.05 * sin(t * 2.0 + uScroll * 0.7))));

  vec3 paper = vec3(0.925, 0.906, 0.863);
  vec3 accent = vec3(0.886, 0.227, 0.247);
  float a = line * mix(0.055, 0.11, index);
  vec3 col = mix(paper, accent, band);
  a = max(a, line * band * 0.24);

  // calmer at the very top and bottom of the screen, where the header and edges sit
  float y = gl_FragCoord.y / uRes.y;
  a *= smoothstep(0.0, 0.12, y) * smoothstep(1.0, 0.82, y);
  outColor = vec4(col * a, a);
}`

export default function FlowField() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' })
    if (!gl) return
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uRes = gl.getUniformLocation(prog, 'uRes')
    const uTime = gl.getUniformLocation(prog, 'uTime')
    const uScroll = gl.getUniformLocation(prog, 'uScroll')

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // ~0.75 of CSS resolution: the lines are soft anyway, and it's a fraction of the pixels
    const resize = () => {
      const s = Math.min(window.devicePixelRatio || 1, 2) * 0.75
      canvas.width = Math.round(window.innerWidth * s)
      canvas.height = Math.round(window.innerHeight * s)
      gl.viewport(0, 0, canvas.width, canvas.height)
      draw(performance.now())
    }
    const t0 = performance.now()
    const draw = (now: number) => {
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, reduced ? 0 : (now - t0) / 1000)
      gl.uniform1f(uScroll, (scrollState.y || window.scrollY) / window.innerHeight)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    let raf = 0
    let last = 0
    let lastScroll = -1
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const y = scrollState.y || window.scrollY
      const moved = y !== lastScroll
      if (reduced && !moved) return
      if (!moved && now - last < 33) return // 30 fps is plenty for something this slow
      last = now
      lastScroll = y
      draw(now)
    }
    const start = () => {
      if (!raf) raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }
    const onVis = () => (document.visibilityState === 'visible' ? start() : stop())
    resize()
    start()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      stop()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVis)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-20 h-full w-full animate-[fade-in_1.6s_ease_both]"
    />
  )
}
