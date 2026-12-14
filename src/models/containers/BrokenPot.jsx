/**
 * Broken Pot: the lower bowl of a clay pot still standing with a jagged broken rim, a big
 * curved wall fragment with the neck attached lying beside it, and a few flat shards.
 * Partial lathes (phiLength < 2π) make the curved fragments. Built from the sheet.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, range, useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Broken Pot',
  category: 'Containers',
  tags: ['pot', 'clay', 'broken', 'shards', 'pottery', 'market', 'medieval-market'],
  description: 'Standing lower half of a clay pot with a jagged rim, a large curved fragment and loose shards.',
  reference: '/references/medieval-market.png',
  params: {
    clayColor: { type: 'color', default: '#d08a72', label: 'Clay' },
    innerColor: { type: 'color', default: '#e8b09a', label: 'Inside' },
    size: { type: 'number', min: 0.15, max: 0.6, step: 0.01, default: 0.32, label: 'Pot height' },
    shards: { type: 'int', min: 0, max: 4, step: 1, default: 2, label: 'Shards' },
    seed: { type: 'seed', default: 2, label: 'Seed' },
  },
}

const SEG = 8
// Whole-pot profile [radius, height] fractions, foot to lip (same pot as Clay Pot, round).
const POT = [[0.45, 0], [0.88, 0.22], [1, 0.48], [0.82, 0.74], [0.5, 0.86], [0.44, 0.94], [0.52, 1]]
const V = (x, y) => new THREE.Vector2(x, y)

export default function BrokenPot({
  clayColor = '#d08a72', innerColor = '#e8b09a', size = 0.32, shards = 2, seed = 2, ...props
}) {
  const H = size
  const R = H * 0.56

  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const P = POT.map(([r, y]) => [r * R, y * H])
    // Standing base: foot to just above the belly, then the top ring is torn down unevenly.
    const basePts = [V(0.0001, 0), V(P[0][0], 0), V(P[1][0], P[1][1]), V(P[2][0], P[2][1]), V(P[2][0] * 0.98, H * 0.6)]
    const base = new THREE.LatheGeometry(basePts, SEG)
    const pos = base.attributes.position
    const topY = H * 0.6
    const dips = Array.from({ length: SEG + 1 }, () => range(rand, 0, H * 0.18))
    for (let i = 0; i < pos.count; i++) {
      if (Math.abs(pos.getY(i) - topY) < 1e-6) {
        // Lathe vertices run profile-major: vertex i belongs to ring segment floor(i / profileLength).
        const seg = Math.floor(i / basePts.length)
        pos.setY(i, topY - dips[seg])
      }
    }
    pos.needsUpdate = true
    base.computeVertexNormals()
    // Inner lining so the inside reads lighter than the outside.
    const inner = new THREE.LatheGeometry(basePts.slice(1).map((p) => V(p.x * 0.93, p.y)), SEG)
    const innerPos = inner.attributes.position
    for (let i = 0; i < innerPos.count; i++) {
      if (Math.abs(innerPos.getY(i) - topY) < 1e-6) innerPos.setY(i, topY - dips[Math.floor(i / (basePts.length - 1))] - 0.004)
    }
    innerPos.needsUpdate = true
    inner.computeVertexNormals()
    // Big fragment: shoulder, neck and lip, a little under half the way round.
    const fragPts = [V(P[2][0], P[2][1]), V(P[3][0], P[3][1]), V(P[4][0], P[4][1]), V(P[5][0], P[5][1]), V(P[6][0], P[6][1])]
    const fragment = new THREE.LatheGeometry(fragPts, 4, 0, Math.PI * 0.85)
    fragment.translate(0, -P[2][1], 0)
    // Shards: small curved pieces of the belly wall.
    const shard = new THREE.LatheGeometry([V(P[1][0], P[1][1]), V(P[2][0], P[2][1])], 2, 0, Math.PI * 0.4)
    shard.translate(0, -(P[1][1] + P[2][1]) / 2, 0)
    return { base, inner, fragment, shard }
  }, [H, R, seed])

  const rand = seeded(seed + 11)
  const ds = { side: THREE.DoubleSide }
  const shardList = Array.from({ length: Math.max(0, Math.min(4, shards)) }, (_, i) => {
    const a = range(rand, 0, Math.PI * 2)
    const d = R * range(rand, 1.6, 2.4)
    return { pos: [Math.cos(a) * d, 0.012, Math.sin(a) * d], rot: [Math.PI / 2 + range(rand, -0.25, 0.25), range(rand, 0, Math.PI * 2), 0] }
  })

  return (
    <group {...props}>
      <Part color={clayColor} geometry={geo.base} material={ds} />
      <Part color={innerColor} geometry={geo.inner} material={{ side: THREE.BackSide }} />
      {/* Fragment lying on its side, open face up and toward the viewer */}
      <group position={[R * 1.9, R * 0.62, R * 0.4]} rotation={[0.35, 0.6, Math.PI / 2 + 0.2]}>
        <Part color={clayColor} geometry={geo.fragment} material={ds} />
      </group>
      {shardList.map((s, i) => (
        <Part key={i} color={clayColor} geometry={geo.shard} position={s.pos} rotation={s.rot} material={ds} />
      ))}
    </group>
  )
}
