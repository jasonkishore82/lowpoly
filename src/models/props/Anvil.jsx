/**
 * Anvil: a blacksmith's iron anvil (tapered foot, narrow waist, flat face with a stepped heel,
 * a hardy hole and a conical horn) sitting on a Chopping Stump, with a hammer resting on the
 * face. The stump grows with the anvil so the foot always fits on its cut top.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { limb, trisGeometry } from '@/lib/rock'
import { Beam } from '@/lib/parts'
import { tint } from '@/lib/wood'
import ChoppingStump from '@/models/props/ChoppingStump'

export const meta = {
  name: 'Anvil',
  category: 'Props',
  tags: ['anvil', 'blacksmith', 'forge', 'iron', 'stump', 'hammer', 'asset-ideas'],
  description: 'Iron anvil with a horn and stepped heel on a chopping stump, a hammer on its face.',
  reference: null,
  params: {
    metalColor: { type: 'color', default: '#4b4f56', label: 'Iron' },
    handleColor: { type: 'color', default: '#9a6a44', label: 'Hammer handle' },
    size: { type: 'number', min: 0.3, max: 0.9, step: 0.01, default: 0.5, label: 'Anvil length' },
    stump: { type: 'boolean', default: true, label: 'Stump' },
    hammer: { type: 'boolean', default: true, label: 'Hammer' },
    seed: { type: 'seed', default: 12, label: 'Seed' },
  },
}

/** Box from y = 0 to h, bottom wb x db, top wt x dt. */
function frustum(wb, db, wt, dt, h) {
  const g = new THREE.BoxGeometry(1, h, 1).translate(0, h / 2, 0)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const top = p.getY(i) > h / 2
    p.setX(i, p.getX(i) * (top ? wt : wb))
    p.setZ(i, p.getZ(i) * (top ? dt : db))
  }
  g.computeVertexNormals()
  return g
}

export default function Anvil({
  metalColor = '#4b4f56', handleColor = '#9a6a44', size = 0.5, stump = true, hammer = true, seed = 12, ...props
}) {
  const L = size, W = L * 0.32
  // Chopping Stump's cut top has radius 0.53 x its height: make it wide enough for the foot.
  const SH = Math.max(0.42, (Math.hypot(L * 0.36, W * 0.625) + 0.02) / 0.53)
  const base = stump ? SH : 0
  const top = L * 0.46 // the face

  const geo = useGeometry(() => {
    const horn = []
    limb(horn, new THREE.Vector3(L * 0.46, L * 0.39, 0), new THREE.Vector3(L * 0.9, L * 0.435, 0), L * 0.08, L * 0.008, { sides: 6 })
    return {
      foot: frustum(L * 0.72, W * 1.25, L * 0.5, W * 0.85, L * 0.12),
      waist: frustum(L * 0.42, W * 0.7, L * 0.62, W * 0.95, L * 0.19).translate(0, L * 0.12, 0),
      face: new THREE.BoxGeometry(L, L * 0.15, W).translate(0, L * 0.385, 0),
      heel: new THREE.BoxGeometry(L * 0.14, L * 0.09, W * 0.62).translate(-L * 0.56, top - L * 0.045, 0),
      horn: trisGeometry(horn),
      hole: new THREE.BoxGeometry(L * 0.05, 0.004, L * 0.05).translate(-L * 0.36, top + 0.001, 0),
      head: new THREE.BoxGeometry(L * 0.08, L * 0.08, L * 0.2),
    }
  }, [L, W])

  const face = tint(metalColor, 0.05)
  return (
    <group {...props}>
      {stump && <ChoppingStump height={SH} roots={5} splitLog={false} seed={seed} />}
      <group position={[0, base, 0]}>
        <Part color={metalColor} geometry={geo.foot} />
        <Part color={metalColor} geometry={geo.waist} />
        <Part color={face} geometry={geo.face} />
        <Part color={face} geometry={geo.heel} />
        <Part color={face} geometry={geo.horn} />
        <Part color="#25272b" geometry={geo.hole} />
        {hammer && (
          // Head lies on the face; the handle runs from it down to touch the face at its end.
          <group rotation={[0, 0.35, 0]}>
            <Part color={tint(metalColor, -0.04)} geometry={geo.head} position={[-L * 0.3, top + L * 0.04, 0]} />
            <Beam from={[-L * 0.3, top + L * 0.04, 0]} to={[L * 0.2, top + L * 0.0175, 0]}
              a={[L * 0.035, L * 0.035]} color={handleColor} />
          </group>
        )}
      </group>
    </group>
  )
}
