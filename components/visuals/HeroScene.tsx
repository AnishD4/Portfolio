'use client'

/**
 * Hero — particles that morph between objects from the résumé, in sync with the role line:
 * neural network → trophy → laptop </> → chess king → shield + padlock → DNA helix → running track → black belt.
 *
 *  • morph   — each particle swirls out along an arc and re-forms, on its own small delay
 *  • idle    — the object turns slowly so you can read its depth; particles shimmer
 *  • hover   — particles under the cursor scatter away from it; move off and they glide back
 *  • scroll  — scrolling past the hero disperses it; the secret breach (Konami) blows it apart
 * Shapes are procedural (lib/particleShapes) — no image files. One draw call, motion in the shader.
 */

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useInView } from 'react-intersection-observer'
import * as THREE from 'three'
import { scrollState } from '@/lib/scroll'
import { SHAPES, SHAPE_COLORS, getShape, prebuildShapes } from '@/lib/particleShapes'

// fewer particles on phones: same look at that size, half the work
const COUNT = typeof window !== 'undefined' && window.innerWidth < 768 ? 3500 : 7000
const CAM_Z = 6.2
const FOV = 40
const PALETTE = Object.fromEntries(
  SHAPES.map((s) => [s, [new THREE.Color(SHAPE_COLORS[s][0]), new THREE.Color(SHAPE_COLORS[s][1])]])
) as Record<(typeof SHAPES)[number], [THREE.Color, THREE.Color]>

const VS = /* glsl */ `
uniform float uMorph;
uniform float uTime;
uniform float uSize;
uniform float uPixelRatio;
uniform float uSpread;
uniform float uAspect;
uniform vec2 uMouse;
uniform float uHover;
uniform vec3 uColA;
uniform vec3 uColB;
attribute vec3 aFrom;
attribute vec3 aTo;
attribute vec3 aRandom;
varying vec3 vColor;
varying float vAlpha;

void main() {
  // per-particle staggered, eased morph
  float t = clamp((uMorph - aRandom.x * 0.35) / 0.65, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  vec3 p = mix(aFrom, aTo, t);

  // swirl out along an arc mid-transition
  float arc = sin(3.14159265 * t);
  vec3 dir = normalize(aRandom - 0.5);
  p += dir * arc * (0.55 + aRandom.y * 0.9);
  float sw = arc * 1.2 * (aRandom.z - 0.5);
  p.xz = mat2(cos(sw), -sin(sw), sin(sw), cos(sw)) * p.xz;

  // idle shimmer + scroll dispersal
  p += (aRandom - 0.5) * 0.02 * sin(uTime * 1.6 + aRandom.y * 40.0);
  p += dir * uSpread * (1.0 + aRandom.z * 2.5);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;

  // hover: particles inside a wide circle around the cursor scatter outward by a random amount —
  // some all the way to the rim, others only a little — leaving just a tiny clear spot under the
  // pointer. Screen space, so it sits exactly under the cursor; uHover fades so they glide back.
  vec2 ndc = clip.xy / clip.w;
  vec2 toP = (ndc - uMouse) * vec2(uAspect, 1.0);
  float d = length(toP);
  const float R = 0.2;
  float r2 = fract(aRandom.x * 7.13 + aRandom.y * 3.71);          // independent per-particle random
  float reach = 0.05 + 0.95 * pow(r2, 1.4);                          // how far this one gets pushed
  float nd = d + max(R - d, 0.0) * reach;                            // new distance from the cursor
  nd = max(nd, d < R ? 0.018 + aRandom.z * 0.012 : 0.0);            // minimal clear spot
  nd = mix(d, nd, uHover);
  float push = (nd - d) / R;
  vec2 dir2 = toP / max(d, 1e-4);
  vec2 offs = dir2 * (nd - d) + vec2(-dir2.y, dir2.x) * push * 0.02 * (aRandom.y - 0.5);
  clip.xy += vec2(offs.x / uAspect, offs.y) * clip.w;
  gl_Position = clip;

  gl_PointSize = uSize * uPixelRatio * (0.55 + aRandom.z * 0.9) / -mv.z;
  vColor = mix(uColA, uColB, aRandom.y) * (0.75 + 0.45 * aRandom.z) * (1.0 + arc * 0.5 + push * 0.5);
  vAlpha = 1.0 - smoothstep(0.6, 1.4, uSpread);
}`

const FS = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  float r = length(gl_PointCoord - 0.5);
  if (r > 0.5) discard;
  gl_FragColor = vec4(vColor, smoothstep(0.5, 0.05, r) * vAlpha);
}`

function Morph({ shape, reduced }: { shape: number; reduced: boolean }) {
  const group = useRef<THREE.Group>(null)
  const mat = useRef<THREE.ShaderMaterial>(null)
  const { gl, size } = useThree()
  const mouse = useRef(new THREE.Vector2(9, 9))
  const active = useRef(false)
  const client = useRef({ x: 0, y: 0 })
  const pointerNdc = useRef(new THREE.Vector2())
  const colA = useRef(PALETTE[SHAPES[0]][0].clone())
  const colB = useRef(PALETTE[SHAPES[0]][1].clone())

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    // start as a loose sphere of dust; the first shape forms out of it
    const from = new Float32Array(COUNT * 3)
    for (let i = 0; i < COUNT; i++) {
      const u = Math.random() * 2 - 1
      const a = Math.random() * Math.PI * 2
      const r = 2.2 + Math.random() * 1.5
      const s = Math.sqrt(1 - u * u)
      from.set([r * s * Math.cos(a), r * u, r * s * Math.sin(a)], i * 3)
    }
    const rnd = new Float32Array(COUNT * 3).map(() => Math.random())
    const first = getShape(SHAPES[0], COUNT).slice() // copy — the cache must stay untouched
    // morph endpoints live in custom attributes (aFrom → aTo); `position` is only a static stand-in
    g.setAttribute('position', new THREE.BufferAttribute(first.slice(), 3))
    g.setAttribute('aTo', new THREE.BufferAttribute(first, 3))
    g.setAttribute('aFrom', new THREE.BufferAttribute(from, 3))
    g.setAttribute('aRandom', new THREE.BufferAttribute(rnd, 3))
    return g
  }, [])

  const uniforms = useMemo(
    () => ({
      uMorph: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: 26 },
      uPixelRatio: { value: 1 },
      uSpread: { value: 0 },
      uAspect: { value: 1 },
      uMouse: { value: new THREE.Vector2(9, 9) },
      uHover: { value: 0 },
      uColA: { value: new THREE.Color() },
      uColB: { value: new THREE.Color() },
    }),
    []
  )

  // morph to the next shape whenever the role line changes
  const current = useRef(0)
  useEffect(() => {
    const idx = ((shape % SHAPES.length) + SHAPES.length) % SHAPES.length
    if (idx === current.current) return
    current.current = idx
    const to = geometry.getAttribute('aTo') as THREE.BufferAttribute
    const from = geometry.getAttribute('aFrom') as THREE.BufferAttribute
    ;(from.array as Float32Array).set(to.array as Float32Array) // current target becomes the start
    ;(to.array as Float32Array).set(getShape(SHAPES[idx], COUNT))
    from.needsUpdate = true
    to.needsUpdate = true
    if (mat.current) mat.current.uniforms.uMorph.value = reduced ? 1 : 0
  }, [shape, geometry, reduced])

  useEffect(() => () => geometry.dispose(), [geometry])
  // build the other shapes in idle time so switching is just a buffer copy
  useEffect(() => prebuildShapes(COUNT), [])

  // Track the real mouse in page coordinates. (R3F's own pointer assumed the canvas starts at the page's
  // top-left, but this canvas sits right of the name — so the effect appeared offset from the cursor.)
  useEffect(() => {
    const on = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      active.current = true
      client.current.x = e.clientX
      client.current.y = e.clientY
    }
    const off = (e: PointerEvent) => {
      if (e.type === 'pointerleave' || e.pointerType !== 'mouse') active.current = false
    }
    window.addEventListener('pointermove', on, { passive: true })
    window.addEventListener('pointerup', off, { passive: true })
    document.documentElement.addEventListener('pointerleave', off)
    return () => {
      window.removeEventListener('pointermove', on)
      window.removeEventListener('pointerup', off)
      document.documentElement.removeEventListener('pointerleave', off)
    }
  }, [])

  useFrame(({ clock }, dt) => {
    const m = mat.current
    const g = group.current
    if (!m || !g) return
    const aspect = size.width / size.height
    const k = Math.min(1, scrollState.y / (window.innerHeight * 0.85))

    // morph progress (~1.1 s)
    m.uniforms.uMorph.value = reduced ? 1 : Math.min(1, m.uniforms.uMorph.value + dt / 1.1)

    // hover only over the object (a circle around it on screen). While hovering the bubble follows
    // the pointer; on leaving it stays put and fades out, so the particles ease back into place.
    // cursor → this canvas's NDC, using where the canvas actually is on screen right now
    const rect = gl.domElement.getBoundingClientRect()
    const pointer = pointerNdc.current.set(
      ((client.current.x - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
      -(((client.current.y - rect.top) / Math.max(rect.height, 1)) * 2 - 1)
    )
    const halfH = CAM_Z * Math.tan(((FOV / 2) * Math.PI) / 180)
    const inside = !reduced && active.current && Math.hypot(pointer.x * aspect, pointer.y) < 2.1 / halfH
    const h = m.uniforms.uHover
    if (inside) {
      if (h.value < 0.02) mouse.current.set(pointer.x, pointer.y) // fresh entry: start under the pointer
      else mouse.current.lerp(pointer, 1 - Math.exp(-dt * 18))
    }
    h.value = THREE.MathUtils.damp(h.value, inside ? 1 : 0, inside ? 7 : 2.6, dt)

    // colours ease toward the current shape's pair
    const [a, b] = PALETTE[SHAPES[current.current]]
    colA.current.lerp(a, 0.06)
    colB.current.lerp(b, 0.06)

    // slow turn so the 3D reads; tiny lean toward the cursor when over it
    const t = clock.elapsedTime
    const sway = reduced ? 0 : Math.sin(t * 0.35) * 0.42
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, sway + (inside ? pointer.x * 0.08 : 0) + scrollState.boost * 4, 3, dt)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, (reduced ? 0 : Math.sin(t * 0.27) * 0.12) + k * 0.4, 3, dt)

    m.uniforms.uTime.value = reduced ? 0 : t
    m.uniforms.uSpread.value = THREE.MathUtils.damp(m.uniforms.uSpread.value, Math.max(0, k - 0.3) * 1.6 + scrollState.boost * 0.6, 5, dt)
    m.uniforms.uAspect.value = aspect
    m.uniforms.uMouse.value.copy(mouse.current)
    m.uniforms.uPixelRatio.value = gl.getPixelRatio()
    m.uniforms.uColA.value.copy(colA.current)
    m.uniforms.uColB.value.copy(colB.current)
  })

  return (
    <group ref={group}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={mat}
          vertexShader={VS}
          fragmentShader={FS}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  )
}

export default function HeroScene({ shape = 0 }: { shape?: number }) {
  const { ref, inView } = useInView({ threshold: 0 })
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  return (
    <div ref={ref} className="absolute inset-0">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={!inView ? 'never' : reduced ? 'demand' : 'always'}
        camera={{ position: [0, 0, CAM_Z], fov: FOV }}
        gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none' }}
      >
        <Morph shape={shape} reduced={reduced} />
      </Canvas>
    </div>
  )
}
