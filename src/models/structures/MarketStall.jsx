/**
 * Awning Market Stall: four posts, a pitched striped cloth awning with a scalloped valance,
 * a planked front counter and four bins of produce. Built from its 8-view turnaround.
 */
import { Part } from '@/lib/materials'
import { jitter, seeded, useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Awning Market Stall',
  category: 'Structures',
  tags: ['stall', 'market', 'awning', 'shop', 'produce', 'medieval-market'],
  description: 'Market stall with a pitched striped awning, planked front counter and four produce bins.',
  reference: '/references/medieval-market/market-stall.png',
  params: {
    woodColor: { type: 'color', default: '#8a5a3c', label: 'Wood' },
    stripeA: { type: 'color', default: '#2f5fb0', label: 'Stripe A' },
    stripeB: { type: 'color', default: '#f0c23c', label: 'Stripe B' },
    produceColor: { type: 'color', default: '#6fb24a', label: 'Produce' },
    stripes: { type: 'int', min: 5, max: 9, default: 7, label: 'Stripes' },
    produce: { type: 'boolean', default: true, label: 'Produce' },
    seed: { type: 'seed', default: 2, label: 'Seed' },
  },
}

const W = 2.0, D = 1.2 // footprint between post centres
const POST = 0.1, POST_H = 2.0
const COUNTER_Y = 0.9, COUNTER_D = 0.5
const RIDGE_Y = 2.4, EAVE_Y = 2.0
const OVERHANG = 0.12 // awning past the posts on every side
const VALANCE = 0.16
const BINS = 4, BIN_H = 0.14

export default function MarketStall({
  woodColor = '#8a5a3c', stripeA = '#2f5fb0', stripeB = '#f0c23c', produceColor = '#6fb24a',
  stripes = 7, produce = true, seed = 2, ...props
}) {
  const halfW = W / 2 + OVERHANG, halfD = D / 2 + OVERHANG
  const slope = Math.hypot(halfD, RIDGE_Y - EAVE_Y)
  const pitch = Math.atan2(RIDGE_Y - EAVE_Y, halfD)
  const stripeW = (2 * halfW) / stripes
  const binW = (W - POST) / BINS

  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const pick = () => jitter(new THREE.IcosahedronGeometry(0.075, 0), 0.012, Math.floor(rand() * 1e4))
    // Valance scallop: a point-down triangle under each stripe, extruded thin.
    const tri = new THREE.Shape()
    tri.moveTo(-stripeW / 2, 0); tri.lineTo(stripeW / 2, 0); tri.lineTo(0, -VALANCE); tri.closePath()
    const scallop = new THREE.ExtrudeGeometry(tri, { depth: 0.02, bevelEnabled: false })
    scallop.translate(0, 0, -0.01)
    return {
      post: new THREE.BoxGeometry(POST, POST_H, POST),
      beam: new THREE.BoxGeometry(W + POST, 0.08, 0.08), // front/back eave beams
      sideBeam: new THREE.BoxGeometry(0.08, 0.08, D + POST),
      ridge: new THREE.BoxGeometry(W + POST, 0.08, 0.08),
      kingPost: new THREE.BoxGeometry(0.08, RIDGE_Y - EAVE_Y, 0.08),
      panel: new THREE.BoxGeometry(stripeW, 0.03, slope), // one stripe of one roof slope
      scallop,
      plank: new THREE.BoxGeometry((W - POST) / 7 - 0.02, COUNTER_Y - 0.05, 0.04),
      counterTop: new THREE.BoxGeometry(W - POST, 0.06, COUNTER_D),
      counterBack: new THREE.BoxGeometry(W - POST, COUNTER_Y - 0.05, 0.03), // board behind the planks: no see-through gaps
      counterSide: new THREE.BoxGeometry(0.04, COUNTER_Y - 0.05, COUNTER_D - 0.08),
      binSide: new THREE.BoxGeometry(binW - 0.04, BIN_H, 0.03),
      binEnd: new THREE.BoxGeometry(0.03, BIN_H, 0.34),
      binBase: new THREE.BoxGeometry(binW - 0.04, 0.03, 0.34),
      produce: Array.from({ length: BINS * 5 }, pick),
      railBack: new THREE.BoxGeometry(W - POST, 0.06, 0.04),
      railSide: new THREE.BoxGeometry(0.04, 0.06, D - POST),
    }
  }, [stripeW, slope, binW, seed])

  const posts = [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]]
  const frontZ = D / 2 - COUNTER_D / 2 // counter sits against the front posts
  const colors = [stripeA, stripeB]

  return (
    <group {...props}>
      {posts.map(([x, z], i) => <Part key={i} color={woodColor} geometry={geo.post} position={[x, POST_H / 2, z]} />)}
      {/* Frame: eave beams front/back and sides, ridge on two king posts. */}
      <Part color={woodColor} geometry={geo.beam} position={[0, EAVE_Y, D / 2]} />
      <Part color={woodColor} geometry={geo.beam} position={[0, EAVE_Y, -D / 2]} />
      <Part color={woodColor} geometry={geo.sideBeam} position={[-W / 2, EAVE_Y, 0]} />
      <Part color={woodColor} geometry={geo.sideBeam} position={[W / 2, EAVE_Y, 0]} />
      <Part color={woodColor} geometry={geo.kingPost} position={[-W / 2, (EAVE_Y + RIDGE_Y) / 2, 0]} />
      <Part color={woodColor} geometry={geo.kingPost} position={[W / 2, (EAVE_Y + RIDGE_Y) / 2, 0]} />
      <Part color={woodColor} geometry={geo.ridge} position={[0, RIDGE_Y, 0]} />

      {/* Awning: striped panels on both slopes, scalloped valance along both eaves. */}
      {Array.from({ length: stripes }, (_, i) => {
        const x = -halfW + stripeW * (i + 0.5)
        const c = colors[i % 2]
        return (
          <group key={i}>
            <Part color={c} geometry={geo.panel} position={[x, (RIDGE_Y + EAVE_Y) / 2 + 0.04, halfD / 2]} rotation={[pitch, 0, 0]} />
            <Part color={c} geometry={geo.panel} position={[x, (RIDGE_Y + EAVE_Y) / 2 + 0.04, -halfD / 2]} rotation={[-pitch, 0, 0]} />
            <Part color={c} geometry={geo.scallop} position={[x, EAVE_Y + 0.04, halfD]} material={{ side: THREE.DoubleSide }} />
            <Part color={c} geometry={geo.scallop} position={[x, EAVE_Y + 0.04, -halfD]} material={{ side: THREE.DoubleSide }} />
          </group>
        )
      })}

      {/* Front counter: vertical planks, top, sides. Low rails at the back and sides. */}
      {Array.from({ length: 7 }, (_, i) => (
        <Part key={i} color={woodColor} geometry={geo.plank}
          position={[-(W - POST) / 2 + ((W - POST) / 7) * (i + 0.5), (COUNTER_Y - 0.05) / 2, D / 2 + 0.02]} />
      ))}
      <Part color={woodColor} geometry={geo.counterBack} position={[0, (COUNTER_Y - 0.05) / 2, D / 2 - 0.01]} />
      <Part color={woodColor} geometry={geo.counterTop} position={[0, COUNTER_Y - 0.03, frontZ]} />
      <Part color={woodColor} geometry={geo.counterSide} position={[-(W - POST) / 2 + 0.02, (COUNTER_Y - 0.05) / 2, frontZ - 0.02]} />
      <Part color={woodColor} geometry={geo.counterSide} position={[(W - POST) / 2 - 0.02, (COUNTER_Y - 0.05) / 2, frontZ - 0.02]} />
      <Part color={woodColor} geometry={geo.railBack} position={[0, 0.5, -D / 2]} />
      <Part color={woodColor} geometry={geo.railSide} position={[-W / 2, 0.5, 0]} />
      <Part color={woodColor} geometry={geo.railSide} position={[W / 2, 0.5, 0]} />

      {/* Bins on the counter, each a tray with five produce heads. */}
      {Array.from({ length: BINS }, (_, b) => {
        const x = -(W - POST) / 2 + binW * (b + 0.5)
        const y = COUNTER_Y
        return (
          <group key={b} position={[x, y, frontZ]} rotation={[0.12, 0, 0]}>
            <Part color={woodColor} geometry={geo.binBase} position={[0, 0.015, 0]} />
            <Part color={woodColor} geometry={geo.binSide} position={[0, BIN_H / 2, 0.17]} />
            <Part color={woodColor} geometry={geo.binSide} position={[0, BIN_H / 2, -0.17]} />
            <Part color={woodColor} geometry={geo.binEnd} position={[-(binW - 0.04) / 2, BIN_H / 2, 0]} />
            <Part color={woodColor} geometry={geo.binEnd} position={[(binW - 0.04) / 2, BIN_H / 2, 0]} />
            {produce && [[-0.12, 0.08], [0, 0.09], [0.12, 0.08], [-0.06, -0.08], [0.07, -0.08]].map(([px, pz], k) => (
              <Part key={k} color={produceColor} geometry={geo.produce[b * 5 + k]} position={[px, BIN_H - 0.01, pz]} />
            ))}
          </group>
        )
      })}
    </group>
  )
}
