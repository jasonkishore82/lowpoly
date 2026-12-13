/**
 * Plank-Roof Stall: four rough square posts, a beam frame on top, a flat roof of wide planks
 * running front to back with small gaps, and a low planked table underneath carrying slatted
 * crates. Built from its 8-view turnaround.
 */
import { Part } from '@/lib/materials'
import { jitter, range, seeded, useGeometry } from '@/lib/geometry'
import OpenCrate from '@/models/containers/OpenCrate'
import * as THREE from 'three'

export const meta = {
  name: 'Plank-Roof Stall',
  category: 'Structures',
  tags: ['stall', 'market', 'shelter', 'table', 'crates', 'medieval-market'],
  description: 'Open market stall with a flat plank roof on four posts and a low table of crates.',
  reference: '/references/medieval-market/plank-stall.png',
  params: {
    frameColor: { type: 'color', default: '#8c5634', label: 'Posts & beams' },
    roofColor: { type: 'color', default: '#a46a42', label: 'Roof planks' },
    tableColor: { type: 'color', default: '#b98352', label: 'Table' },
    crateColor: { type: 'color', default: '#ad7a4c', label: 'Crates' },
    planks: { type: 'int', min: 4, max: 7, default: 5, label: 'Roof planks' },
    crates: { type: 'boolean', default: true, label: 'Crates' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

// Proportions read off the front and side views (1 unit = 1 m).
const ROOF_W = 2.3, ROOF_D = 2.1, ROOF_T = 0.07, GAP = 0.035
const POST = 0.13, POST_X = 0.95, POST_Z = 0.8, POST_H = 1.98
const BEAM = 0.12
const TABLE_L = 1.55, TABLE_D = 0.78, TABLE_H = 0.72, TOP_T = 0.06, LEG = 0.08

export default function PlankStall({
  frameColor = '#8c5634', roofColor = '#a46a42', tableColor = '#b98352', crateColor = '#ad7a4c',
  planks = 5, crates = true, seed = 4, ...props
}) {
  const plankW = (ROOF_W - GAP * (planks - 1)) / planks
  const roofY = POST_H + BEAM // underside of the roof planks

  const geo = useGeometry(() => {
    const rand = seeded(seed)
    // Rough posts: two height segments, sides nudged so they read hand-hewn, ends kept flat.
    const posts = Array.from({ length: 4 }, (_, i) =>
      jitter(new THREE.BoxGeometry(POST, POST_H, POST, 1, 2, 1), 0.012, seed + i, [1, 0, 1]))
    const roof = Array.from({ length: planks }, (_, i) => ({
      g: jitter(new THREE.BoxGeometry(plankW, ROOF_T, ROOF_D, 1, 1, 2), 0.01, seed + 10 + i, [1, 0.3, 0]),
      dz: range(rand, -0.04, 0.04), dy: range(rand, 0, 0.012), yaw: range(rand, -0.012, 0.012),
    }))
    return {
      posts, roof,
      beamX: new THREE.BoxGeometry(ROOF_W + 0.08, BEAM, BEAM), // front/back beams, ends poke out
      beamZ: new THREE.BoxGeometry(BEAM * 0.85, BEAM * 0.85, POST_Z * 2 - BEAM), // side beams between them
      tableTop: new THREE.BoxGeometry(TABLE_L, TOP_T, TABLE_D / 3 - 0.012),
      leg: new THREE.BoxGeometry(LEG, TABLE_H - TOP_T, LEG),
      apron: new THREE.BoxGeometry(TABLE_L - 0.2, 0.08, 0.03),
    }
  }, [planks, plankW, seed])

  const posts = [[-POST_X, -POST_Z], [POST_X, -POST_Z], [-POST_X, POST_Z], [POST_X, POST_Z]]
  const legX = TABLE_L / 2 - 0.12, legZ = TABLE_D / 2 - 0.08

  return (
    <group {...props}>
      {posts.map(([x, z], i) => (
        <Part key={i} color={frameColor} geometry={geo.posts[i]} position={[x, POST_H / 2, z]} />
      ))}
      <Part color={frameColor} geometry={geo.beamX} position={[0, POST_H + BEAM / 2, POST_Z]} />
      <Part color={frameColor} geometry={geo.beamX} position={[0, POST_H + BEAM / 2, -POST_Z]} />
      <Part color={frameColor} geometry={geo.beamZ} position={[-POST_X, POST_H + BEAM * 0.575, 0]} />
      <Part color={frameColor} geometry={geo.beamZ} position={[POST_X, POST_H + BEAM * 0.575, 0]} />

      {geo.roof.map((p, i) => (
        <Part key={i} color={roofColor} geometry={p.g}
          position={[-ROOF_W / 2 + plankW / 2 + i * (plankW + GAP), roofY + ROOF_T / 2 + p.dy, p.dz]}
          rotation={[0, p.yaw, 0]} />
      ))}

      {/* Low table: three planks along its length, four legs, front and back aprons. */}
      {[-1, 0, 1].map((k) => (
        <Part key={k} color={tableColor} geometry={geo.tableTop}
          position={[0, TABLE_H - TOP_T / 2, (k * TABLE_D) / 3]} />
      ))}
      {[[-legX, -legZ], [legX, -legZ], [-legX, legZ], [legX, legZ]].map(([x, z], i) => (
        <Part key={i} color={tableColor} geometry={geo.leg} position={[x, (TABLE_H - TOP_T) / 2, z]} />
      ))}
      <Part color={tableColor} geometry={geo.apron} position={[0, TABLE_H - TOP_T - 0.04, legZ + LEG / 2 - 0.015]} />
      <Part color={tableColor} geometry={geo.apron} position={[0, TABLE_H - TOP_T - 0.04, -legZ - LEG / 2 + 0.015]} />

      {/* Crates as in the front view: a stacked pair on the left, a small tray, one on the right. */}
      {crates && (
        <group position={[0, TABLE_H, 0]}>
          <OpenCrate contents="empty" woodColor={crateColor} width={0.42} position={[-0.42, 0, -0.02]} rotation={[0, 0.06, 0]} />
          <OpenCrate contents="empty" woodColor={crateColor} width={0.4} position={[-0.43, 0.165, 0.0]} rotation={[0, -0.1, 0]} />
          <OpenCrate contents="empty" woodColor={crateColor} width={0.24} position={[-0.08, 0, 0.18]} rotation={[0, 0.18, 0]} />
          <OpenCrate contents="empty" woodColor={crateColor} width={0.44} position={[0.38, 0, 0.02]} rotation={[0, -0.05, 0]} />
        </group>
      )}
    </group>
  )
}
