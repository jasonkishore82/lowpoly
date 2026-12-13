/**
 * Open Crate: shallow slatted tray with four corner posts standing above the rim.
 * Optionally filled with a row of fish (heads to the front) or a heap of cabbages.
 */
import { Part } from '@/lib/materials'
import { jitter, seeded, range, useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Open Crate',
  category: 'Containers',
  tags: ['crate', 'tray', 'fish', 'cabbage', 'market', 'medieval-market'],
  description: 'Open slatted tray crate with corner posts, empty or filled with fish or cabbages.',
  reference: '/references/medieval-market/open-crate.png',
  params: {
    contents: { type: 'select', options: ['empty', 'fish', 'cabbages'], default: 'fish', label: 'Contents' },
    woodColor: { type: 'color', default: '#a97752', label: 'Wood' },
    fishColor: { type: 'color', default: '#aab9c6', label: 'Fish' },
    cabbageColor: { type: 'color', default: '#6fb24a', label: 'Cabbage' },
    width: { type: 'number', min: 0.4, max: 1, step: 0.05, default: 0.6, label: 'Width' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

export default function OpenCrate({
  contents = 'fish',
  woodColor = '#a97752',
  fishColor = '#aab9c6',
  cabbageColor = '#6fb24a',
  width = 0.6,
  seed = 3,
  ...props
}) {
  const W = width
  const D = W * 0.74
  const t = W * 0.035 // slat thickness
  const sh = W * 0.115 // slat height
  const gap = W * 0.07 // gap between the two slats
  const post = W * 0.085 // post thickness
  const postH = sh * 2 + gap + W * 0.09
  const fishLen = D * 0.9
  const fishR = W * 0.07

  const geo = useGeometry(() => {
    const floor = new THREE.BoxGeometry(W - 2 * t, t, D - 2 * t)
    const slatX = new THREE.BoxGeometry(W, sh, t) // front / back
    const slatZ = new THREE.BoxGeometry(t, sh, D - 2 * t) // left / right, between the long slats
    const postG = new THREE.BoxGeometry(post, postH, post)
    // Fish body: 6-sided lathe along Z with a nose, a fat belly and a thin tail base.
    // Lathe x = radius, y = position along the fish (0 = nose, 1 = tail base).
    const prof = [[0, 0], [0.55, 0.16], [1, 0.42], [0.8, 0.68], [0.3, 0.9], [0.18, 1]]
    const fish = new THREE.LatheGeometry(
      prof.map(([r, z]) => new THREE.Vector2(Math.max(r * fishR, 0.0001), z * fishLen)), 6)
    fish.rotateX(-Math.PI / 2) // nose toward +Z, tail toward -Z
    fish.translate(0, 0, fishLen / 2) // centre on z = 0
    fish.scale(0.6, 1, 1) // fish are taller than they are wide
    // Tail: a forked fin standing vertically, extruded thin along X.
    const tailShape = new THREE.Shape()
    tailShape.moveTo(0, 0)
    tailShape.lineTo(-fishR * 1.1, fishR * 0.9)
    tailShape.lineTo(-fishR * 0.75, 0)
    tailShape.lineTo(-fishR * 1.1, -fishR * 0.9)
    tailShape.closePath()
    const tail = new THREE.ExtrudeGeometry(tailShape, { depth: fishR * 0.12, bevelEnabled: false })
    tail.rotateY(-Math.PI / 2) // shape x -> z, extrusion along x
    tail.translate(fishR * 0.06, 0, 0) // centre the thin extrusion on x = 0
    // Dorsal fin: small triangle on the back.
    const finShape = new THREE.Shape()
    finShape.moveTo(fishR * 0.35, 0)
    finShape.lineTo(-fishR * 0.1, fishR * 0.55)
    finShape.lineTo(-fishR * 0.4, 0)
    finShape.closePath()
    const fin = new THREE.ExtrudeGeometry(finShape, { depth: fishR * 0.1, bevelEnabled: false })
    fin.rotateY(-Math.PI / 2)
    fin.translate(fishR * 0.05, 0, 0)
    const cabbage = jitter(new THREE.IcosahedronGeometry(W * 0.12, 0), W * 0.02, seed)
    return { floor, slatX, slatZ, post: postG, fish, tail, fin, cabbage }
  }, [W, D, t, sh, gap, post, postH, fishLen, fishR, seed])

  const slatY = [sh / 2, sh * 1.5 + gap]
  const px = W / 2 - t - post / 2
  const pz = D / 2 - t - post / 2

  const items = []
  if (contents === 'fish') {
    const rand = seeded(seed)
    const n = 4
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * (W * 0.215) + range(rand, -0.01, 0.01) * W
      const y = t + fishR * 0.95
      const z = D * 0.03 + range(rand, -0.015, 0.015) * W
      items.push(
        <group key={i} position={[x, y, z]} rotation={[0, range(rand, -0.06, 0.06), (i % 2 ? 1 : -1) * 0.12]}>
          <Part color={fishColor} geometry={geo.fish} />
          <Part color={fishColor} geometry={geo.tail} position={[0, 0, -fishLen / 2]} />
          <Part color={fishColor} geometry={geo.fin} position={[0, fishR * 0.9, fishLen * 0.05]} />
        </group>,
      )
    }
  } else if (contents === 'cabbages') {
    const rand = seeded(seed)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) {
        const x = (i - 1) * W * 0.27 + range(rand, -0.015, 0.015) * W
        const z = (j - 0.5) * D * 0.45 + range(rand, -0.015, 0.015) * W
        items.push(
          <Part key={`c${i}${j}`} color={cabbageColor} geometry={geo.cabbage}
            position={[x, t + W * 0.1, z]} rotation={[rand() * 3, rand() * 3, 0]} />,
        )
      }
  }

  return (
    <group {...props}>
      <Part color={woodColor} geometry={geo.floor} position={[0, t / 2, 0]} />
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <Part key={`p${sx}${sz}`} color={woodColor} geometry={geo.post} position={[sx * px, postH / 2, sz * pz]} />
        )),
      )}
      {slatY.map((y, i) => (
        <group key={i}>
          <Part color={woodColor} geometry={geo.slatX} position={[0, y, D / 2 - t / 2]} />
          <Part color={woodColor} geometry={geo.slatX} position={[0, y, -D / 2 + t / 2]} />
          <Part color={woodColor} geometry={geo.slatZ} position={[W / 2 - t / 2, y, 0]} />
          <Part color={woodColor} geometry={geo.slatZ} position={[-W / 2 + t / 2, y, 0]} />
        </group>
      ))}
      {items}
    </group>
  )
}
