/**
 * Axe in a Stump: a woodcutter's axe with its blade sunk into the cut top of a Chopping Stump,
 * the handle rising out over the side, and a small pile of Firewood beside it.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { limb, trisGeometry } from '@/lib/rock'
import ChoppingStump from '@/models/props/ChoppingStump'
import Firewood from '@/models/props/Firewood'

export const meta = {
  name: 'Axe in a Stump',
  category: 'Props',
  tags: ['axe', 'stump', 'woodcutter', 'chopping', 'firewood', 'tool', 'asset-ideas'],
  description: 'Woodcutter\'s axe sunk into a chopping stump, with split firewood stacked beside it.',
  reference: null,
  params: {
    headColor: { type: 'color', default: '#7d8288', label: 'Axe head' },
    handleColor: { type: 'color', default: '#a8784e', label: 'Handle' },
    height: { type: 'number', min: 0.35, max: 0.9, step: 0.05, default: 0.55, label: 'Stump height' },
    firewood: { type: 'boolean', default: true, label: 'Firewood' },
    seed: { type: 'seed', default: 12, label: 'Seed' },
  },
}

/**
 * Axe along +Y from the handle end at the origin, head at the top with the blade towards +X.
 * The blade edge's middle is at (0.2, 0.635) x k. Returns { head, handle }.
 */
export function axeGeometry(k = 1) {
  const s = new THREE.Shape()
  const pts = [[-0.045, 0.6], [0.04, 0.615], [0.14, 0.565], [0.19, 0.535], [0.2, 0.635], [0.19, 0.735],
    [0.14, 0.715], [0.04, 0.695], [-0.045, 0.705]]
  pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x * k, y * k))
  const head = new THREE.ExtrudeGeometry(s, { depth: 0.05 * k, bevelEnabled: false })
  head.translate(0, 0, -0.025 * k)
  // Thin the blade towards its edge.
  const p = head.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / k
    if (x > 0.05) p.setZ(i, p.getZ(i) * (1 - Math.min(1, (x - 0.05) / 0.15) * 0.85))
  }
  head.computeVertexNormals()
  const h = []
  const V = (x, y) => new THREE.Vector3(x * k, y * k, 0)
  limb(h, V(0, 0), V(0.012, 0.36), 0.024 * k, 0.02 * k, { sides: 6, capStart: true })
  limb(h, V(0.012, 0.36), V(0, 0.72), 0.02 * k, 0.018 * k, { sides: 6 })
  return { head, handle: trisGeometry(h) }
}

export default function AxeInStump({
  headColor = '#7d8288', handleColor = '#a8784e', height = 0.55, firewood = true, seed = 12, ...props
}) {
  const H = height, k = H / 0.55
  const geo = useGeometry(() => {
    const { head, handle } = axeGeometry(k)
    // Blade down into the top, the handle rising away from the stump at about 30 degrees.
    const th = -Math.PI / 2 - 0.5
    const e = new THREE.Vector3(0.2 * k, 0.635 * k, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), th)
    const m = new THREE.Matrix4().makeRotationZ(th).setPosition(0.06 * k - e.x, H - 0.045 * k - e.y, 0)
    head.applyMatrix4(m)
    handle.applyMatrix4(m)
    return { head, handle }
  }, [H, k])

  return (
    <group {...props}>
      <ChoppingStump height={H} seed={seed} />
      <group rotation={[0, 0.9, 0]}>
        <Part color={headColor} geometry={geo.head} />
        <Part color={handleColor} geometry={geo.handle} />
      </group>
      {firewood && <Firewood length={0.5 * k} seed={seed} position={[-0.85 * k, 0, -0.7 * k]} rotation={[0, 0.35, 0]} />}
    </group>
  )
}
