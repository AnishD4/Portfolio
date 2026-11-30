'use client'

import { Component, useEffect, useState, type ReactNode } from 'react'

let cached: boolean | null = null
export function hasWebGL() {
  if (cached !== null) return cached
  try {
    const c = document.createElement('canvas')
    cached = !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    cached = false
  }
  return cached
}

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err: unknown) {
    console.warn('[WebGL layer disabled]', err)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/**
 * Renders a WebGL layer only when WebGL exists, and swaps in `fallback` if it throws
 * (lost context, blocklisted GPU, shader compile failure…) instead of crashing the page.
 */
export default function WebGLSafe({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const [ok, setOk] = useState<boolean | null>(null)
  useEffect(() => setOk(hasWebGL()), [])
  if (!ok) return <>{fallback}</>
  return <Boundary fallback={fallback}>{children}</Boundary>
}
