import { useEffect, useMemo } from 'react'

/** Deterministic PRNG (LCG). Same seed -> same model, every time. */
export function seeded(seed = 1) {
  let s = Math.floor(seed) >>> 0 || 1
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** Random float in [min, max) from a seeded generator. */
export const range = (rand, min, max) => min + rand() * (max - min)

/**
 * Displace every vertex by a small random offset. Vertices that share a
 * position move together, so faces stay connected (no cracks), which is
 * what gives the hand-made "faceted" low-poly look.
 */
export function jitter(geometry, amount = 0.05, seed = 1, axes = [1, 1, 1]) {
  const pos = geometry.attributes.position
  const rand = seeded(seed)
  const offsets = new Map()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    const key = `${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`
    let d = offsets.get(key)
    if (!d) {
      d = axes.map((a) => (rand() - 0.5) * 2 * amount * a)
      offsets.set(key, d)
    }
    pos.setXYZ(i, x + d[0], y + d[1], z + d[2])
  }
  pos.needsUpdate = true
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

function disposeAll(value) {
  if (!value) return
  if (value.isBufferGeometry) value.dispose()
  else if (Array.isArray(value)) value.forEach(disposeAll)
  else if (typeof value === 'object') Object.values(value).forEach(disposeAll)
}

/**
 * useMemo for generated geometry: rebuilds when deps change and disposes
 * the old buffers. The factory may return a geometry, an array or an object.
 */
export function useGeometry(factory, deps) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(factory, deps)
  useEffect(() => () => disposeAll(value), [value])
  return value
}
