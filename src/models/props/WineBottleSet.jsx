/**
 * Wine Bottle Set: a few glass wine bottles (lathe-turned: body, rounded shoulder, long neck,
 * lip) with a paper label band and a cork, and a stemmed goblet with wine in it. Bottles
 * alternate green and dark red glass.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { range, seeded, useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Wine Bottle Set',
  category: 'Props',
  tags: ['wine', 'bottle', 'glass', 'goblet', 'drink', 'tavern', 'kitchen', 'asset-ideas'],
  description: 'Green and dark red glass wine bottles with labels and corks, beside a goblet of wine.',
  reference: null,
  params: {
    glassColor: { type: 'color', default: '#2f6b3a', label: 'Glass' },
    glass2Color: { type: 'color', default: '#5a2238', label: 'Second glass' },
    labelColor: { type: 'color', default: '#efe3c4', label: 'Labels' },
    height: { type: 'number', min: 0.15, max: 0.6, step: 0.01, default: 0.3, label: 'Bottle height' },
    bottles: { type: 'int', min: 1, max: 4, default: 3, label: 'Bottles' },
    goblet: { type: 'boolean', default: true, label: 'Goblet' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

const SEG = 8
const BOTTLE = [[0, 0], [0.92, 0], [1, 0.03], [1, 0.58], [0.85, 0.68], [0.42, 0.76], [0.34, 0.8], [0.34, 0.95], [0.42, 0.96], [0.42, 1], [0, 1]]
const GOBLET = [[0, 0], [0.55, 0], [0.5, 0.04], [0.1, 0.08], [0.08, 0.42], [0.3, 0.46], [0.62, 0.6], [0.7, 0.8], [0.66, 1], [0.6, 1], [0.6, 0.8], [0.54, 0.62], [0, 0.5]]

export default function WineBottleSet({
  glassColor = '#2f6b3a', glass2Color = '#5a2238', labelColor = '#efe3c4', height = 0.3, bottles = 3, goblet = true,
  seed = 3, ...props
}) {
  const H = height, R = H * 0.15
  const geo = useGeometry(() => {
    const lathe = (p, r, h) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(Math.max(x * r, 1e-4), y * h)), SEG)
    return {
      bottle: lathe(BOTTLE, R, H),
      label: new THREE.CylinderGeometry(R * 1.02, R * 1.02, H * 0.24, SEG, 1, true).translate(0, H * 0.32, 0),
      cork: new THREE.CylinderGeometry(R * 0.3, R * 0.3, H * 0.06, 6).translate(0, H * 1.02, 0),
      goblet: lathe(GOBLET, H * 0.18, H * 0.5),
      wine: new THREE.CircleGeometry(H * 0.18 * 0.58, SEG).rotateX(-Math.PI / 2).translate(0, H * 0.5 * 0.74, 0),
    }
  }, [H, R])
  const rand = seeded(seed)
  const spots = [[0, 0], [R * 2.3, R * 0.6], [-R * 2.2, R * 0.9], [R * 0.4, -R * 2.2]]
  const list = spots.slice(0, bottles).map(([x, z], i) => ({ x: x + range(rand, -0.1, 0.1) * R, z, rot: rand() * 6.3, c: i % 2 ? glass2Color : glassColor }))
  const glass = { roughness: 0.25, metalness: 0.1 }

  return (
    <group {...props}>
      {list.map((b, i) => (
        <group key={i} position={[b.x, 0, b.z]} rotation={[0, b.rot, 0]}>
          <Part color={b.c} geometry={geo.bottle} material={glass} />
          <Part color={labelColor} geometry={geo.label} material={{ side: THREE.DoubleSide }} />
          <Part color="#b08055" geometry={geo.cork} />
        </group>
      ))}
      {goblet && (
        <group position={[R * 2.6, 0, R * 3.2]}>
          <Part color="#d9dde0" geometry={geo.goblet} material={{ ...glass, side: THREE.DoubleSide }} />
          <Part color="#7a1f30" geometry={geo.wine} />
        </group>
      )}
    </group>
  )
}
