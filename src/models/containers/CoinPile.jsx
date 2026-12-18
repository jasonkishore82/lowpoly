/**
 * Coin Pile and Sack: a heap of gold coins with loose coins lying on it, three short coin
 * stacks beside it, and an open sack (the shared sack from `@/lib/sack`) brimming with gold.
 * The heap is a `polarMound()`; each loose coin is an eight-sided disc tipped to lie on the
 * heap's slope where it sits (six-sided, to keep the count down).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { jitter, merge, range, seeded, useGeometry } from '@/lib/geometry'
import { clampGround, polarMound } from '@/lib/rock'
import { sack } from '@/lib/sack'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Coin Pile and Sack',
  category: 'Containers',
  tags: ['coins', 'gold', 'treasure', 'money', 'sack', 'loot', 'asset-ideas'],
  description: 'Heap of gold coins with loose coins, short coin stacks and an open sack brimming with gold.',
  reference: null,
  params: {
    goldColor: { type: 'color', default: '#f2c443', label: 'Gold' },
    sackColor: { type: 'color', default: '#b08a5c', label: 'Sack' },
    size: { type: 'number', min: 0.2, max: 1.5, step: 0.05, default: 0.5, label: 'Heap width' },
    coins: { type: 'int', min: 0, max: 40, default: 14, label: 'Loose coins' },
    sack: { type: 'boolean', default: true, label: 'Sack' },
    seed: { type: 'seed', default: 6, label: 'Seed' },
  },
}

export default function CoinPile({
  goldColor = '#f2c443', sackColor = '#b08a5c', size = 0.5, coins = 14, sack: sackOn = true, seed = 6, ...props
}) {
  const S = size
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const R = S / 2, Hh = S * 0.32
    const prof = (f) => Hh * Math.pow(Math.max(0, 1 - f), 1.2)
    const heap = polarMound({ rand, seg: 16, fracs: [0.3, 0.6, 1], outline: () => R, height: (f) => prof(f), apex: Hh, jr: 0.06, jy: 0 })
    const cr = S * 0.05, ct = S * 0.012 // coin radius, thickness
    const coin = () => new THREE.CylinderGeometry(cr, cr, ct, 6)
    const loose = []
    for (let i = 0; i < coins; i++) {
      const a = rand() * Math.PI * 2, f = range(rand, 0.05, 0.95)
      const x = Math.cos(a) * R * f, z = Math.sin(a) * R * f
      const slope = Math.atan((Hh * 1.2 * Math.pow(1 - f, 0.2)) / R) // heap slope here
      const g = coin().rotateZ(range(rand, -0.15, 0.15)).rotateX(slope * 0.9)
      g.rotateY(-a + Math.PI / 2)
      loose.push(g.translate(x, prof(f) + ct * 0.2, z))
    }
    // Coin stacks: a few coins each, a little off-true.
    const stacks = []
    for (let s = 0; s < 3; s++) {
      const a = 2.2 + s * 0.6, d = R + cr * 1.6
      const n = 3 + Math.floor(rand() * 4)
      for (let k = 0; k < n; k++) stacks.push(coin().translate(Math.cos(a) * d + range(rand, -0.1, 0.1) * cr, ct / 2 + k * ct, Math.sin(a) * d + range(rand, -0.1, 0.1) * cr))
    }
    const sk = sack({ w: S * 0.55, h: S * 0.7, d: S * 0.5, open: true, seed })
    const { y, a, b } = sk.mouth
    const fill = jitter(new THREE.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(a * 0.95, S * 0.1, b * 0.95).translate(0, y - S * 0.03, 0), S * 0.012, seed)
    return { heap, loose: clampGround(merge(loose)), stacks: merge(stacks), sack: sk.body, fill } // tipped coins must not dip under y = 0
  }, [S, coins, seed])

  return (
    <group {...props}>
      <Part color={goldColor} geometry={geo.heap} material={{ metalness: 0.4, roughness: 0.5 }} />
      <Part color={tint(goldColor, 0.06)} geometry={geo.loose} material={{ metalness: 0.4, roughness: 0.5 }} />
      <Part color={tint(goldColor, -0.04)} geometry={geo.stacks} material={{ metalness: 0.4, roughness: 0.5 }} />
      {sackOn && (
        <group position={[S * 0.62, 0, -S * 0.35]}>
          <Part color={sackColor} geometry={geo.sack} material={{ side: THREE.DoubleSide }} />
          <Part color={goldColor} geometry={geo.fill} material={{ metalness: 0.4, roughness: 0.5 }} />
        </group>
      )}
    </group>
  )
}
