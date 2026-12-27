'use client'

/**
 * Background: a floating steel spiral staircase in a navy night, with a curtain of light in the sky behind it.
 *
 *  • Staircase — cantilevered brushed-steel treads (no railings) with a chrome nosing, a blood-red light
 *    strip at each outer edge, and steel collars on the centre pole. All instanced.
 *  • Sky ribbon — a constant, wispy curtain of light fixed in the sky behind the staircase
 *    (aurora-shaped, in white / navy / blood-red); it doesn't scroll or spin with the stairs.
 *  • Embers — blood-red sparks drifting up the stairwell like heat from a forge (Points, additive).
 *  • Scroll = descent: top-down view into the stairwell → camera sinks and pulls out while orbiting.
 *
 * Perf: instancing, environment baked once, DPR 1, pauses with the tab.
 */

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { onScroll, scrollState } from '@/lib/scroll'

const STEPS = 150
const RISE = 0.19 // height per tread
const TURN = 0.36 // radians per tread (~17.5 treads per revolution)
const R_IN = 0.24 // pole radius
const R_OUT = 2.1 // outer edge of the treads
const TREAD_LEN = R_OUT - R_IN
const TOTAL = STEPS * RISE
const POLE_TOP = 0.9
const NAVY = '#081029'

function useInstances(count: number, place: (i: number, o: THREE.Object3D) => void) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const o = new THREE.Object3D()
    for (let i = 0; i < count; i++) {
      o.position.set(0, 0, 0)
      o.rotation.set(0, 0, 0)
      o.scale.set(1, 1, 1)
      place(i, o)
      o.updateMatrix()
      mesh.setMatrixAt(i, o.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count])
  return ref
}

/** Position helper: a point `r` out from the pole along tread i, with local offset `side` along the tread's width. */
function onTread(i: number, r: number, side: number, y: number, o: THREE.Object3D) {
  const a = i * TURN
  const ox = Math.cos(a)
  const oz = Math.sin(a)
  // tangent (direction of travel) is perpendicular to the radial direction
  o.position.set(ox * r - oz * side, -i * RISE + y, oz * r + ox * side)
  o.rotation.y = -a
}

function Staircase() {
  const treads = useInstances(STEPS, (i, o) => onTread(i, R_IN + TREAD_LEN / 2, 0, 0, o))
  const nosings = useInstances(STEPS, (i, o) => onTread(i, R_IN + TREAD_LEN / 2, 0.36, 0.005, o))
  const lights = useInstances(STEPS, (i, o) => onTread(i, R_OUT + 0.012, 0, 0.002, o))
  const collars = useInstances(STEPS, (i, o) => {
    o.position.set(0, -i * RISE, 0)
  })

  return (
    <group>
      {/* centre pole — capped just above the first tread so the opening shot looks down the well */}
      <mesh position={[0, (POLE_TOP - TOTAL - 4) / 2, 0]}>
        <cylinderGeometry args={[R_IN, R_IN, POLE_TOP + TOTAL + 4, 40, 1]} />
        <meshStandardMaterial color="#cfd4de" metalness={1} roughness={0.16} />
      </mesh>
      {/* treads: thick brushed-steel slabs, slightly wider at the outer end feel via nosing */}
      <instancedMesh ref={treads} args={[undefined, undefined, STEPS]}>
        <boxGeometry args={[TREAD_LEN, 0.09, 0.72]} />
        <meshStandardMaterial color="#9aa3b5" metalness={0.92} roughness={0.36} envMapIntensity={1.6} />
      </instancedMesh>
      {/* polished chrome nosing on the leading edge */}
      <instancedMesh ref={nosings} args={[undefined, undefined, STEPS]}>
        <boxGeometry args={[TREAD_LEN, 0.1, 0.035]} />
        <meshStandardMaterial color="#eef1f6" metalness={1} roughness={0.08} />
      </instancedMesh>
      {/* blood-red light strip on each outer edge */}
      <instancedMesh ref={lights} args={[undefined, undefined, STEPS]}>
        <boxGeometry args={[0.03, 0.06, 0.68]} />
        <meshStandardMaterial color="#c8102e" emissive="#e0132f" emissiveIntensity={2.4} toneMapped={false} />
      </instancedMesh>
      {/* steel collars where treads meet the pole */}
      <instancedMesh ref={collars} args={[undefined, undefined, STEPS]}>
        <cylinderGeometry args={[R_IN + 0.06, R_IN + 0.06, 0.12, 24, 1]} />
        <meshStandardMaterial color="#8e95a3" metalness={1} roughness={0.25} />
      </instancedMesh>
    </group>
  )
}

/* ───────────────────────────── Sky ribbon ───────────────────────────── */

// A constant, wispy curtain of light fixed in the sky BEHIND the staircase (screen space — it doesn't
// scroll or spin with the stairs). Shaped like an aurora — a sharp bright lower edge, fibrous streaks
// rising and fading, a second fainter ribbon — but in white / navy-electric / blood-red, drifting slowly.
const SKY_VS = /* glsl */ `
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`

const SKY_FS = /* glsl */ `
uniform vec2 uRes;
uniform float uTime;
uniform float uBoost;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), u.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y);
}
// perf: octave counts are the minimum that still look the same (this runs for every pixel, every frame)
float fbm4(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.02 + 7.3; a *= 0.5; }
  return v * 1.07;
}
float fbm2(vec2 p){ return (noise(p) * 0.5 + noise(p * 2.02 + 7.3) * 0.25) * 1.33; }

// one curtain: lower edge follows a slow curve; light rises above it in wisps
vec3 curtain(vec2 p, float base, float tilt, float amp, float seed, float t, float strength) {
  float edge = base + tilt * (p.x - 0.8)
             + amp * sin(p.x * 1.7 + t * 0.9 + seed)
             + amp * 0.45 * sin(p.x * 4.3 - t * 1.3 + seed * 2.0)
             + 0.03 * (noise(vec2(p.x * 3.0 + t, seed)) - 0.5);
  float d = p.y - edge;                                   // height above the lower edge

  float fibres = fbm4(vec2(p.x * 26.0 - t * 2.0, p.y * 1.4 + seed));   // fine vertical wisps
  float drift  = fbm2(vec2(p.x * 3.5 + t * 1.2, p.y * 0.8 - t * 0.6 + seed));
  float height = 0.08 + 0.16 * drift;                     // how high the wisps reach, varies along x

  float lower = smoothstep(-0.012, 0.012, d);
  float rise  = exp(-max(d, 0.0) / height);
  float body  = lower * rise * (0.25 + 1.1 * pow(fibres, 1.6)) * (0.5 + 0.8 * drift);
  float rim   = exp(-pow(d / 0.005, 2.0)) * (0.4 + 0.8 * fibres);   // bright lower edge

  vec3 white = vec3(0.92, 0.95, 1.0);
  vec3 navy  = vec3(0.18, 0.34, 1.0);
  vec3 red   = vec3(0.78, 0.05, 0.17);
  vec3 col = mix(white, navy, smoothstep(0.0, 0.05, d));
  col = mix(col, red, smoothstep(0.07, 0.24, d));
  return (col * body * 0.85 + white * rim * 0.7) * strength;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = vec2(uv.x * uRes.x / uRes.y, uv.y);           // aspect-correct
  float t = uTime * 0.05;
  vec3 col = curtain(p, 0.56, -0.16, 0.07, 0.0, t, 1.0)
           + curtain(p, 0.34, 0.10, 0.05, 3.7, t * 0.8, 0.45);
  col *= 1.0 + uBoost * 1.6;
  gl_FragColor = vec4(col, 1.0);
}`

function SkyRibbon() {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const { gl, size } = useThree()
  const uniforms = useMemo(() => ({ uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uBoost: { value: 0 } }), [])
  useFrame(({ clock }) => {
    const m = mat.current
    if (!m) return
    const dpr = gl.getPixelRatio()
    m.uniforms.uRes.value.set(size.width * dpr, size.height * dpr)
    m.uniforms.uTime.value = clock.elapsedTime
    m.uniforms.uBoost.value = scrollState.boost
  })
  // opaque + renderOrder -10 → drawn first, so the staircase always renders in front of it
  return (
    <mesh frustumCulled={false} renderOrder={-10}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        vertexShader={SKY_VS}
        fragmentShader={SKY_FS}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

/* ─────────────────────────────── Embers ─────────────────────────────── */

const EMBER_COUNT = 320

function Embers({ reduced }: { reduced: boolean }) {
  const points = useRef<THREE.Points>(null)
  const { positions, speeds, sway } = useMemo(() => {
    const positions = new Float32Array(EMBER_COUNT * 3)
    const speeds = new Float32Array(EMBER_COUNT)
    const sway = new Float32Array(EMBER_COUNT)
    for (let i = 0; i < EMBER_COUNT; i++) {
      const a = Math.random() * Math.PI * 2
      const r = 0.6 + Math.random() * 5.5
      positions[i * 3] = Math.cos(a) * r
      positions[i * 3 + 1] = 2 - Math.random() * (TOTAL + 6)
      positions[i * 3 + 2] = Math.sin(a) * r
      speeds[i] = 0.15 + Math.random() * 0.45
      sway[i] = Math.random() * Math.PI * 2
    }
    return { positions, speeds, sway }
  }, [])

  const texture = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const g = c.getContext('2d')!
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    grd.addColorStop(0, 'rgba(255,220,200,1)')
    grd.addColorStop(0.25, 'rgba(255,60,60,0.85)')
    grd.addColorStop(1, 'rgba(120,0,10,0)')
    g.fillStyle = grd
    g.fillRect(0, 0, 64, 64)
    return new THREE.CanvasTexture(c)
  }, [])

  useFrame(({ clock }, dt) => {
    if (reduced || !points.current) return
    const pos = points.current.geometry.attributes.position as THREE.BufferAttribute
    const arr = pos.array as Float32Array
    const t = clock.elapsedTime
    for (let i = 0; i < EMBER_COUNT; i++) {
      const k = i * 3
      arr[k + 1] += speeds[i] * dt
      arr[k] += Math.sin(t * 0.6 + sway[i]) * 0.0025
      arr[k + 2] += Math.cos(t * 0.5 + sway[i]) * 0.0025
      if (arr[k + 1] > 3) arr[k + 1] = -TOTAL - 4 // recycle from the depths
    }
    pos.needsUpdate = true
  })

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        size={0.09}
        sizeAttenuation
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        color="#ff3344"
      />
    </points>
  )
}

/* ─────────────────────────────── Camera ─────────────────────────────── */

function CameraRig({ reduced }: { reduced: boolean }) {
  const { camera, size } = useThree()
  const target = useRef(new THREE.Vector3())
  const s = useRef({ p: scrollState.progress, spin: 0 })
  const red = useRef<THREE.PointLight>(null)

  useFrame(({ clock }, dt) => {
    const st = s.current
    st.p = THREE.MathUtils.damp(st.p, scrollState.progress, 3.5, dt)
    scrollState.boost = Math.max(0, scrollState.boost - dt * 0.18) // secret-breach pulse decays over ~5.5s
    st.spin += (reduced ? 0 : 0.035 + Math.min(Math.abs(scrollState.velocity) / 40, 1.2) + scrollState.boost * 6) * dt
    const p = st.p
    const descend = -p * (TOTAL - 9)
    // top: look down the well beside the pole; later: pull out to a three-quarter view
    const k = THREE.MathUtils.smoothstep(p, 0, 0.18)
    // portrait phones: pull the camera back so the staircase sits further away behind the text
    const far = size.width / size.height < 0.8 ? 1.75 : 1
    const radius = THREE.MathUtils.lerp(1.35, 6.4, k) * far
    const height = THREE.MathUtils.lerp(5.0, 1.2, k) * (far > 1 ? 1.4 : 1)
    const angle = p * Math.PI * 7 + st.spin + (reduced ? 0 : Math.sin(clock.elapsedTime * 0.2) * 0.05)

    camera.position.set(Math.cos(angle) * radius, descend + height, Math.sin(angle) * radius)
    target.current.set(0, descend - THREE.MathUtils.lerp(4, 1.2, k), 0)
    camera.lookAt(target.current)
    if (red.current) {
      red.current.position.set(0, descend - 3.5, 0)
      red.current.intensity = 45 + scrollState.boost * 160
    }
  })

  return <pointLight ref={red} color="#e0132f" intensity={45} distance={15} decay={1.6} />
}

export default function StaircaseBackground() {
  const [reduced, setReduced] = useState(false)
  const [visible, setVisible] = useState(true)
  // Hero-only atmosphere: it fades out as the first section arrives, and stops rendering once gone.
  const [onHero, setOnHero] = useState(true)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const onVis = () => setVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onVis)
    const fade = () => {
      const h = window.innerHeight
      const o = Math.max(0, Math.min(1, 1 - scrollState.y / (h * 0.9)))
      if (root.current) root.current.style.opacity = String(o * 0.5)
      setOnHero(o > 0)
    }
    fade()
    const off = onScroll(fade)
    window.addEventListener('scroll', fade, { passive: true })
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('scroll', fade)
      off()
    }
  }, [])

  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" style={{ opacity: 0.5 }}>
      <Canvas
        className="!absolute inset-0 animate-fade-in"
        dpr={1}
        frameloop={visible && onHero ? 'always' : 'never'}
        camera={{ fov: 50, near: 0.1, far: 60, position: [1.3, 5, 0] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={[NAVY]} />
        <fog attach="fog" args={[NAVY, 6, 24]} />
        <ambientLight intensity={0.3} color="#9fb4ff" />
        <directionalLight position={[4, 10, 3]} intensity={2.4} color="#dfe6ff" />
        <directionalLight position={[-6, 2, -4]} intensity={0.9} color="#3d5cff" />

        <Staircase />
        <Embers reduced={reduced} />
        <SkyRibbon />
        <CameraRig reduced={reduced} />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={4} color="#dfe6ff" position={[0, 6, -4]} scale={[10, 1.5, 1]} />
          <Lightformer form="rect" intensity={6} color="#c8102e" position={[6, 0, 0]} rotation-y={-Math.PI / 2} scale={[12, 3, 1]} />
          <Lightformer form="rect" intensity={4} color="#2b4cff" position={[-6, -2, 0]} rotation-y={Math.PI / 2} scale={[12, 2, 1]} />
          <Lightformer form="ring" intensity={2} color="#ffffff" position={[0, -6, 3]} scale={4} />
        </Environment>
      </Canvas>
      {/* readability scrim: darker where text lives, lets the steel and aurora glow at the edges */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#070a12]" />
    </div>
  )
}
