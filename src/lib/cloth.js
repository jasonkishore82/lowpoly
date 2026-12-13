import * as THREE from 'three'

/**
 * A flat ribbon swept along a 2D path in the YZ plane ([z, y] points) between x0 and x1:
 * a cloth runner lying over a table and hanging down its edges. `sub` splits it across X;
 * `wave(x, t)` returns a Z offset that ripples the hanging parts (t = 0 on the table top,
 * 1 at a free hem). Render it double-sided.
 */
export function ribbon(path, x0, x1, { sub = 2, wave = () => 0, hang = () => 0 } = {}) {
  const pos = []
  const idx = []
  const cols = sub + 1
  path.forEach(([z, y], k) => {
    const t = hang(k)
    for (let i = 0; i < cols; i++) {
      const x = x0 + ((x1 - x0) * i) / sub
      pos.push(x, y, z + Math.sign(z || 1) * wave(x, t))
    }
  })
  for (let k = 0; k < path.length - 1; k++) {
    for (let i = 0; i < sub; i++) {
      const a = k * cols + i, b = a + 1, c = a + cols, d = c + 1
      idx.push(a, c, b, b, c, d)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
