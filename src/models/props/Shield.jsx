/**
 * Shield: a round or kite shield of upright planks (each a strip of the outline, extruded),
 * an iron rim and, on the round one, a domed boss. Planks can be painted in alternate stripes.
 * Stands upright on its rim, or leans back on a small wooden display stand.
 * `shieldGeometry()` is shared with the weapon rack.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { limb, trisGeometry } from '@/lib/rock'
import { Beam, footOn } from '@/lib/parts'
import { board, tint, tints } from '@/lib/wood'

export const meta = {
  name: 'Shield',
  category: 'Props',
  tags: ['shield', 'kite', 'round', 'weapon', 'knight', 'viking', 'wood', 'asset-ideas'],
  description: 'Round or kite shield of painted planks with an iron rim, on a small display stand.',
  reference: null,
  params: {
    woodColor: { type: 'color', default: '#a7714f', label: 'Wood' },
    paintColor: { type: 'color', default: '#b23a3a', label: 'Paint' },
    rimColor: { type: 'color', default: '#6d7178', label: 'Rim and boss' },
    shape: { type: 'select', options: ['round', 'kite'], default: 'round', label: 'Shape' },
    size: { type: 'number', min: 0.4, max: 1.2, step: 0.05, default: 0.7, label: 'Height' },
    painted: { type: 'boolean', default: true, label: 'Painted stripes' },
    stand: { type: 'boolean', default: true, label: 'Display stand' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

const PLANKS = 5

/**
 * Shield facing +Z, centred on the origin. { planks: [geometry], rim, boss?, bottom, thick }
 * where `bottom` is how far the rim reaches below the centre.
 */
export function shieldGeometry(shape, S) {
  const kite = shape === 'kite'
  const hw = kite ? S * 0.31 : S / 2
  const top = kite ? (x) => S * 0.3 + S * 0.05 * (1 - (x / hw) ** 2) : (x) => Math.sqrt(Math.max(0, (S / 2) ** 2 - x * x))
  const bot = kite ? (x) => -S * 0.65 * (1 - Math.abs(x / hw) ** 1.4) : (x) => -top(x)
  const T = S * 0.035
  const planks = []
  for (let i = 0; i < PLANKS; i++) {
    const x0 = -hw + (2 * hw * i) / PLANKS + 0.002, x1 = -hw + (2 * hw * (i + 1)) / PLANKS - 0.002
    const xs = [0, 0.5, 1].map((f) => x0 + (x1 - x0) * f)
    const s = new THREE.Shape()
    xs.forEach((x, k) => s[k ? 'lineTo' : 'moveTo'](x, bot(x)))
    ;[...xs].reverse().forEach((x) => s.lineTo(x, top(x)))
    planks.push(new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false }).translate(0, 0, -T / 2))
  }
  // Rim: a chain of prisms round the outline.
  const outline = []
  const N = kite ? 6 : 16
  for (let k = 0; k <= N; k++) { const x = -hw + (2 * hw * k) / N; outline.push([x, top(x)]) }
  for (let k = N - 1; k > 0; k--) { const x = -hw + (2 * hw * k) / N; outline.push([x, bot(x)]) }
  if (kite) { outline.splice(N + 1, 0, [hw, S * 0.15]); outline.push([-hw, S * 0.15]) } // straight sides
  const r = S * 0.022
  const rim = []
  outline.forEach(([x, y], k) => {
    const [x2, y2] = outline[(k + 1) % outline.length]
    limb(rim, new THREE.Vector3(x, y, 0), new THREE.Vector3(x2, y2, 0), r, r, { sides: 4 })
  })
  const boss = kite ? null : new THREE.SphereGeometry(S * 0.11, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).translate(0, 0, T / 2)
  // The rim prisms run a little past each corner: measure how low the shield really reaches.
  const rimGeo = trisGeometry(rim)
  rimGeo.computeBoundingBox()
  return { planks, rim: rimGeo, boss, bottom: -rimGeo.boundingBox.min.y, thick: T }
}

export default function Shield({
  woodColor = '#a7714f', paintColor = '#b23a3a', rimColor = '#6d7178', shape = 'round', size = 0.7,
  painted = true, stand = true, seed = 4, ...props
}) {
  const S = size
  const LEAN = stand ? 0.22 : 0 // leans back on the stand
  const geo = useGeometry(() => ({
    ...shieldGeometry(shape, S),
    base: board([S * 0.8, S * 0.04, S * 0.38], { seed, wobble: 0.05 }),
    lip: board([S * 0.8, S * 0.05, S * 0.04], { seed: seed + 1, wobble: 0.05 }),
  }), [shape, S, seed])

  const sh = tints(PLANKS, seed)
  const baseH = stand ? S * 0.04 : 0
  // The rim's lowest point rests on the base board (or the ground), the shield leaning back.
  // Leaning back swings the bottom forward of the centre: put the bottom at zb.
  const zb = stand ? S * 0.06 : 0
  const cy = baseH + geo.bottom * Math.cos(LEAN)
  const cz = zb - geo.bottom * Math.sin(LEAN)
  // Prop: from the back of the base up to the shield's back face, 0.55 of the way up.
  const back = new THREE.Vector3(0, geo.bottom * 0.1, -geo.thick / 2 - S * 0.02)
    .applyEuler(new THREE.Euler(-LEAN, 0, 0)).add(new THREE.Vector3(0, cy, cz))
  const propA = [S * 0.05, S * 0.05]

  return (
    <group {...props}>
      <group position={[0, cy, cz]} rotation={[-LEAN, 0, 0]}>
        {geo.planks.map((g, i) => (
          <Part key={i} geometry={g} color={painted && i % 2 ? paintColor : tint(woodColor, sh[i])} />
        ))}
        <Part color={rimColor} geometry={geo.rim} material={{ metalness: 0.4, roughness: 0.5 }} />
        {geo.boss && <Part color={rimColor} geometry={geo.boss} material={{ metalness: 0.4, roughness: 0.5 }} />}
      </group>
      {stand && (
        <>
          <Part color={tint(woodColor, -0.08)} geometry={geo.base} position={[0, S * 0.02, zb - S * 0.1]} />
          <Part color={tint(woodColor, -0.05)} geometry={geo.lip} position={[0, baseH + S * 0.025, zb + S * 0.045]} />
          <Beam from={footOn(back.toArray(), [0, baseH, zb - S * 0.25], propA)} to={back.toArray()} a={propA}
            color={tint(woodColor, -0.1)} />
        </>
      )}
    </group>
  )
}
