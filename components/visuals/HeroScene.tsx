'use client'

/**
 * Hero — particles that morph between objects from the résumé, in sync with the role line:
 * neural network → trophy → laptop </> → chess king → shield + padlock → DNA helix → running track → black belt.
 *
 *  • morph   — each particle swirls out along an arc and re-forms, on its own small delay
 *  • idle    — the object turns slowly so you can read its depth; particles shimmer
 *  • hover   — particles under the cursor scatter away from it; move off and they glide back
 *  • scroll  — scrolling past the hero disperses it; the secret breach (Konami) blows it apart
 *              (pushed out fast, released slowly — the cursor leaves a fading trail of push points)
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
// cursor trail: slot 0 follows the pointer, the rest are spots it left behind. Each remembers when it
// started pushing and when it was let go; the shader eases every particle back on its own clock.
const TRAIL = 40
const PUSH_TIME = 0.45 // seconds to get pushed out
const RETURN_MIN = 1.4 // each particle takes a random time in [min, max] seconds to settle back
const RETURN_MAX = 3.4
const DROP_EVERY = 0.03 // NDC distance the pointer moves before it leaves a trail point
const DROP_GAP = 0.09 // …and at most this often (s), so a slot is never reused before it has settled
const MORPH_TIME = 1.9 // seconds for one shape to flow into the next
const HELD = 1e6 // "not released yet"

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
uniform float uNow;
uniform vec4 uTrail[${TRAIL}]; // xy = cursor point (NDC), z = push start time, w = release time
uniform vec3 uColA;
uniform vec3 uColB;
attribute vec3 aFrom;
attribute vec3 aTo;
attribute vec3 aRandom;
varying vec3 vColor;
varying float vAlpha;

void main() {
  // per-particle staggered, eased morph
  float t = clamp((uMorph - aRandom.x * 0.45) / 0.55, 0.0, 1.0);
  t = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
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

  // hover: particles near the cursor scatter outward by a random amount, leaving a small clear spot.
  // The edge isn't a circle — its radius wobbles with angle and slowly over time — and each particle
  // is thrown a little off-radial. Pushing is quick; letting go is slower, eased, and every particle
  // takes its own random time to settle. Every trail point pushes; the strongest push wins.
  vec2 ndc = clip.xy / clip.w;
  float r2 = fract(aRandom.x * 7.13 + aRandom.y * 3.71);          // independent per-particle randoms
  float r3 = fract(aRandom.z * 5.31 + aRandom.x * 2.17);
  float r4 = fract(aRandom.y * 9.73 + aRandom.z * 1.37);
  float reach = 0.05 + 0.95 * pow(r2, 1.4);                          // how far this one gets pushed
  float back = mix(${RETURN_MIN.toFixed(2)}, ${RETURN_MAX.toFixed(2)}, r3);                    // its own return time (s)
  float delay = r4 * 0.25;                                           // and a small head start / lag
  float skew = (r4 - 0.5) * 0.9;                                     // off-radial throw (radians)
  vec2 offs = vec2(0.0);
  float push = 0.0;   // strongest single push (sets the overall size)
  for (int i = 0; i < ${TRAIL}; i++) {
    vec4 tr = uTrail[i];
    float rel = clamp((uNow - tr.w - delay) / back, 0.0, 1.0);
    if (rel >= 1.0) continue;
    float grow = clamp((uNow - tr.z) / ${PUSH_TIME.toFixed(2)}, 0.0, 1.0);
    grow = 1.0 - pow(1.0 - grow, 3.0);                               // ease out: quick but soft shove
    rel = rel * rel * rel * (rel * (rel * 6.0 - 15.0) + 10.0);       // smootherstep: gentle start + landing
    float s = grow * (1.0 - rel);
    vec2 toP = (ndc - tr.xy) * vec2(uAspect, 1.0);
    float d = length(toP);
    if (d >= 0.34) continue;
    float ang = atan(toP.y, toP.x);
    float seed = dot(tr.xy, vec2(3.1, 5.7));
    float R = 0.19 * (1.0 + 0.24 * sin(3.0 * ang + seed + uNow * 0.7)
                          + 0.14 * sin(5.0 * ang - seed * 1.7 - uNow * 0.5)
                          + 0.08 * sin(9.0 * ang + seed * 2.3));
    R *= 0.85 + 0.3 * r3;                                            // ragged, not a clean rim
    if (d >= R) continue;
    float nd = d + (R - d) * reach;                                  // new distance from the cursor
    nd = max(nd, 0.018 + aRandom.z * 0.012);                         // minimal clear spot
    float amt = (nd - d) * s * smoothstep(R, R * 0.7, d);             // soft rim, no hard edge
    vec2 dir2 = toP / max(d, 1e-4);
    float c = cos(skew), sn = sin(skew);
    dir2 = vec2(c * dir2.x - sn * dir2.y, sn * dir2.x + c * dir2.y);
    // a gentle swirl while drifting back, so the return curls instead of sliding straight in
    vec2 swirl = vec2(-dir2.y, dir2.x) * amt * 0.55 * sin(3.14159265 * rel) * (r2 > 0.5 ? 1.0 : -1.0);
    offs += dir2 * amt + swirl;                                      // blend every trail point …
    push = max(push, amt);
  }
  float L = length(offs);
  if (L > push) offs *= push / L;                                    // … but never further than the strongest one
  push /= 0.19;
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
  const dropped = useRef(new THREE.Vector2(9, 9)) // where the last trail point was left
  const wasInside = useRef(false)
  const lastDrop = useRef(0)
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
      uNow: { value: 0 },
      uTrail: { value: Array.from({ length: TRAIL }, () => new THREE.Vector4(9, 9, 0, -HELD)) },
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

    // morph progress
    m.uniforms.uMorph.value = reduced ? 1 : Math.min(1, m.uniforms.uMorph.value + dt / MORPH_TIME)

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
    const now = clock.elapsedTime
    const trail = m.uniforms.uTrail.value as THREE.Vector4[]
    const head = trail[0]
    // leave a released copy of the head behind, in the slot that has been let go the longest
    const drop = () => {
      let slot = 1
      for (let i = 2; i < TRAIL; i++) if (trail[i].w < trail[slot].w) slot = i
      trail[slot].set(head.x, head.y, head.z, now)
      dropped.current.copy(mouse.current)
      lastDrop.current = now
    }
    if (inside) {
      if (!wasInside.current) {
        // fresh entry: whatever the head was still doing keeps releasing; a new push starts here
        if (head.w < HELD) drop()
        mouse.current.set(pointer.x, pointer.y)
        head.set(pointer.x, pointer.y, now, HELD)
        dropped.current.copy(mouse.current)
      } else {
        mouse.current.lerp(pointer, 1 - Math.exp(-dt * 9)) // glide after the pointer
        if (mouse.current.distanceTo(dropped.current) > DROP_EVERY && now - lastDrop.current > DROP_GAP) drop() // spot it moved off starts releasing
        head.x = mouse.current.x
        head.y = mouse.current.y
      }
    } else if (wasInside.current) {
      head.w = now // let go
    }
    wasInside.current = inside

    // colours ease toward the current shape's pair
    const [a, b] = PALETTE[SHAPES[current.current]]
    colA.current.lerp(a, 0.06)
    colB.current.lerp(b, 0.06)

    // slow turn so the 3D reads; tiny lean toward the cursor when over it
    const t = clock.elapsedTime
    const sway = reduced ? 0 : Math.sin(t * 0.35) * 0.42
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, sway + (inside ? pointer.x * 0.08 : 0) + scrollState.boost * 4, 3, dt)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, (reduced ? 0 : Math.sin(t * 0.27) * 0.12) + k * 0.4, 3, dt)

    // the CTF breach kicks boost to 1; let it fade so the object re-forms (it never reset before)
    if (scrollState.boost > 0) scrollState.boost = scrollState.boost < 0.005 ? 0 : THREE.MathUtils.damp(scrollState.boost, 0, 1.4, dt)

    m.uniforms.uTime.value = reduced ? 0 : t
    m.uniforms.uNow.value = now
    m.uniforms.uSpread.value = THREE.MathUtils.damp(m.uniforms.uSpread.value, Math.max(0, k - 0.3) * 1.6 + scrollState.boost * 0.6, 5, dt)
    m.uniforms.uAspect.value = aspect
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
