import * as THREE from 'three'

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
export const lerp = (a, b, t) => a + (b - a) * t
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
// Frame-rate independent approach to a target.
export const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt))

// A damped spring. k is stiffness, c is damping; critical damping is 2 * sqrt(k).
export class Spring {
  constructor(k = 120, c = 18, x = 0) {
    this.k = k
    this.c = c
    this.x = x
    this.v = 0
    this.t = x
  }
  step(dt) {
    // Two half steps keep stiff springs stable when a frame runs long.
    for (let i = 0; i < 2; i++) {
      const h = dt / 2
      this.v += (-this.k * (this.x - this.t) - this.c * this.v) * h
      this.x += this.v * h
    }
    return this.x
  }
}

// Returns a function of time giving eye openness, 1 open to 0 shut.
export function blinker(min, max, dur) {
  let next = min * 0.6 + Math.random() * (max - min)
  let t0 = -1
  return (t) => {
    if (t > next) {
      t0 = t
      next = t + min + Math.random() * (max - min)
    }
    if (t0 < 0) return 1
    const u = (t - t0) / dur
    return u >= 1 ? 1 : 1 - Math.pow(Math.sin(u * Math.PI), 0.7)
  }
}

export function radialTexture(stops, size = 256) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  for (const [o, col] of stops) g.addColorStop(o, col)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
