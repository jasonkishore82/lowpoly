/**
 * Spit Roast: a rectangular ring of chamfered stones around a fire of crossed logs, two
 * crossed pole pairs standing on the side stones, and a spit with a crank carrying a pig.
 * The spit runs through the pig's mouth and out at the tail, as in the front view.
 * Built from its 8-view turnaround.
 */
import { Flat, Part } from '@/lib/materials'
import { Fire, flameGeometry } from '@/lib/fire'
import { jitter, range, seeded, useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Spit Roast',
  category: 'Props',
  tags: ['spit', 'roast', 'pig', 'fire', 'cooking', 'medieval-market'],
  description: 'Pig on a cranked spit over a log fire, inside a ring of stones, on crossed pole stands.',
  reference: '/references/medieval-market/spit-roast.png',
  params: {
    stoneColor: { type: 'color', default: '#9a9a9a', label: 'Stone' },
    poleColor: { type: 'color', default: '#8a5634', label: 'Poles & logs' },
    pigColor: { type: 'color', default: '#f0a8b4', label: 'Pig' },
    flameColor: { type: 'color', default: '#f08a3c', label: 'Flame' },
    fire: { type: 'boolean', default: true, label: 'Fire' },
    pig: { type: 'boolean', default: true, label: 'Pig' },
    seed: { type: 'seed', default: 6, label: 'Seed' },
  },
}

// Layout (1 unit = 1 m), read off the front, side and top views.
const BASE_W = 2.0, BASE_D = 1.8 // outer size of the stone ring
const STONE_T = 0.3, STONE_H = 0.28 // ring thickness and stone height
const POLE_R = 0.045, POLE_X = BASE_W / 2 - STONE_T / 2 // poles stand on the side stones
const FOOT_Z = 0.62 // feet of each pole pair, in front of and behind the spit
const SPIT_Y = 1.42, SPIT_R = 0.028
const LEG_LEN = 0.34 // hip to hoof; about half of it is buried in the body
const SPIT_X0 = -1.08, SPIT_X1 = 1.16 // spit ends; the crank is at +X
const LOG_CUT = '#c99266'
const EMBER = '#ffd05a'

/** Chamfered block for one stone (bevelled extrusion), centred, sitting on y = 0. */
function stoneGeometry(len, seedN) {
  const b = 0.035
  const s = new THREE.Shape()
  s.moveTo(-len / 2 + b, -STONE_T / 2 + b); s.lineTo(len / 2 - b, -STONE_T / 2 + b)
  s.lineTo(len / 2 - b, STONE_T / 2 - b); s.lineTo(-len / 2 + b, STONE_T / 2 - b); s.closePath()
  const g = new THREE.ExtrudeGeometry(s, {
    depth: STONE_H - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1,
  })
  g.rotateX(-Math.PI / 2) // extrusion now points up; shape lies in XZ
  g.translate(0, b, 0)
  return jitter(g, 0.018, seedN)
}

/**
 * Pig body as a lathe along its length, snout at 0 and tail at the end, so the spit can run
 * straight down its axis. Profile = [distance along body, radius].
 */
const PIG = [
  [0, 0], [0, 0.07], [0.07, 0.085], [0.12, 0.13], [0.24, 0.2], [0.36, 0.25], [0.55, 0.29],
  [0.78, 0.3], [0.96, 0.27], [1.06, 0.18], [1.1, 0],
]
const PIG_LEN = 1.1

/** Body radius at distance d along the pig, interpolated from the lathe profile. */
function pigRadius(d) {
  for (let i = 1; i < PIG.length; i++) {
    const [d0, r0] = PIG[i - 1], [d1, r1] = PIG[i]
    if (d <= d1) return r0 + ((r1 - r0) * (d - d0)) / (d1 - d0)
  }
  return 0
}

function pigBody(seedN) {
  // Lathe revolves around Y; lay the body along +X afterwards, then make it a little taller
  // than wide and flatten the belly side so it reads as a pig, not a sausage.
  const g = new THREE.LatheGeometry(PIG.map(([d, r]) => new THREE.Vector2(r, d)), 8)
  g.rotateZ(-Math.PI / 2)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i)
    p.setY(i, y > 0 ? y * 1.12 : y * 0.95)
    p.setZ(i, p.getZ(i) * 0.9)
  }
  g.computeVertexNormals()
  return jitter(g, 0.012, seedN)
}

/** One log with lighter cut ends (cylinder groups: 0 bark, 1 and 2 the end caps). */
function Log({ geometry, color, ...props }) {
  return (
    <mesh geometry={geometry} castShadow receiveShadow {...props}>
      <Flat attach="material-0" color={color} />
      <Flat attach="material-1" color={LOG_CUT} />
      <Flat attach="material-2" color={LOG_CUT} />
    </mesh>
  )
}

export default function SpitRoast({
  stoneColor = '#9a9a9a', poleColor = '#8a5634', pigColor = '#f0a8b4', flameColor = '#f08a3c',
  fire = true, pig = true, seed = 6, ...props
}) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    // Stone ring: 6 stones along the front and back, 4 between them on each side.
    const stones = []
    const runX = 6, lenX = BASE_W / runX
    const runZ = 4, lenZ = (BASE_D - 2 * STONE_T) / runZ
    for (let i = 0; i < runX; i++) {
      const x = -BASE_W / 2 + lenX * (i + 0.5)
      for (const z of [BASE_D / 2 - STONE_T / 2, -BASE_D / 2 + STONE_T / 2]) {
        stones.push({ g: stoneGeometry(lenX - 0.012, seed * 31 + stones.length), pos: [x, 0, z], yaw: 0 })
      }
    }
    for (let i = 0; i < runZ; i++) {
      const z = -BASE_D / 2 + STONE_T + lenZ * (i + 0.5)
      for (const x of [BASE_W / 2 - STONE_T / 2, -BASE_W / 2 + STONE_T / 2]) {
        stones.push({ g: stoneGeometry(lenZ - 0.012, seed * 31 + stones.length), pos: [x, 0, z], yaw: Math.PI / 2 })
      }
    }

    // Fire: logs laid in a star, leaning in toward the centre, ends raised.
    const logs = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2 + range(rand, -0.2, 0.2)
      const len = range(rand, 0.52, 0.66)
      return {
        a, len,
        g: new THREE.CylinderGeometry(0.06, 0.065, len, 6).rotateZ(Math.PI / 2),
        lift: range(rand, 0.28, 0.42),
      }
    })
    const flame = (r, h, s) => flameGeometry(r, h, s)
    const flames = [
      { r: 0.17, h: 0.62, pos: [0, 0.12, 0], tx: 0, tz: 0, inner: false },
      { r: 0.12, h: 0.46, pos: [0.16, 0.1, 0.06], tx: 0.1, tz: -0.25, inner: false },
      { r: 0.12, h: 0.44, pos: [-0.15, 0.1, -0.04], tx: -0.08, tz: 0.28, inner: false },
      { r: 0.1, h: 0.38, pos: [0.02, 0.1, -0.16], tx: -0.3, tz: 0, inner: false },
      { r: 0.1, h: 0.34, pos: [-0.02, 0.1, 0.16], tx: 0.3, tz: 0.05, inner: false },
      { r: 0.09, h: 0.42, pos: [0, 0.14, 0], tx: 0, tz: 0, inner: true },
    ].map((f, i) => ({ ...f, g: flame(f.r, f.h, seed * 7 + i) }))
    const embers = [[0.2, 0.05], [-0.18, 0.1], [0.05, -0.2]].map(([x, z]) => ({ x, z }))

    // Pole stands: each pole runs from a foot on the side stones up through the crossing
    // point just under the spit, then on a little past it.
    const cross = new THREE.Vector3(0, SPIT_Y - SPIT_R - POLE_R, 0)
    const foot = new THREE.Vector3(0, STONE_H, FOOT_Z)
    const dir = cross.clone().sub(foot)
    const poleLen = dir.length() + 0.34
    const tilt = Math.atan2(FOOT_Z, cross.y - STONE_H)

    return {
      stones,
      floor: new THREE.BoxGeometry(BASE_W - 2 * STONE_T + 0.02, 0.04, BASE_D - 2 * STONE_T + 0.02),
      logs, flames, embers,
      ember: new THREE.OctahedronGeometry(0.035, 0),
      pole: new THREE.CylinderGeometry(POLE_R, POLE_R * 1.1, poleLen, 6),
      poleLen, tilt,
      spit: new THREE.CylinderGeometry(SPIT_R, SPIT_R, SPIT_X1 - SPIT_X0, 6).rotateZ(Math.PI / 2),
      crankArm: new THREE.CylinderGeometry(SPIT_R, SPIT_R, 0.24, 6),
      crankGrip: new THREE.CylinderGeometry(SPIT_R * 1.4, SPIT_R * 1.4, 0.2, 6).rotateZ(Math.PI / 2),
      body: pigBody(seed),
      // Pivot at the hip (top) so the leg can be rotated about the point buried in the body.
      leg: new THREE.CylinderGeometry(0.06, 0.036, LEG_LEN, 5).translate(0, -LEG_LEN / 2, 0),
      ear: new THREE.ConeGeometry(0.055, 0.12, 4),
      tail: new THREE.TorusGeometry(0.035, 0.012, 3, 6, Math.PI * 1.5),
      eye: new THREE.BoxGeometry(0.02, 0.025, 0.012),
    }
  }, [seed])

  // Pig: snout at -X, spit along the body axis (which is the lathe axis).
  const pigX = -0.62
  // Legs: hips sit inside the body, derived from the profile so the leg root is always
  // buried. Front legs stretch toward the snout, back legs toward the tail, as tied on a spit.
  const legs = [[0.36, -1], [0.82, 1]].flatMap(([d, dir]) => {
    const r = pigRadius(d)
    return [1, -1].map((side) => ({
      pos: [d, -r * 0.95 * 0.5, side * r * 0.9 * 0.45],
      rot: [-side * 0.15, 0, dir * 0.42],
    }))
  })

  return (
    <group {...props}>
      {geo.stones.map((s, i) => (
        <Part key={i} color={stoneColor} geometry={s.g} position={s.pos} rotation={[0, s.yaw, 0]} />
      ))}
      <Part color="#7d7d7d" geometry={geo.floor} position={[0, 0.02, 0]} />

      {geo.logs.map((l, i) => (
        <group key={i} rotation={[0, l.a, 0]}>
          {/* Inner end rests near the centre and is raised; outer end on the floor. */}
          <Log geometry={l.g} color={poleColor} position={[l.len * 0.32, 0.1 + l.lift * 0.3, 0]}
            rotation={[0, 0, -l.lift * 0.9]} />
        </group>
      ))}
      {fire && <Fire flames={geo.flames} color={flameColor} innerColor={EMBER} embers={geo.embers} emberY={0.55} emberRise={0.55} lightY={0.6} />}

      {/* Two crossed pole pairs, one at each end, offset in X so they do not intersect. */}
      {[-POLE_X, POLE_X].flatMap((x, i) => [1, -1].map((side) => (
        <Log key={`${i}${side}`} geometry={geo.pole} color={poleColor}
          position={[
            x + side * POLE_R * 1.1,
            STONE_H + (geo.poleLen / 2) * Math.cos(geo.tilt),
            side * (FOOT_Z - (geo.poleLen / 2) * Math.sin(geo.tilt)),
          ]}
          rotation={[-side * geo.tilt, 0, 0]} />
      )))}

      {/* Spit with a crank: arm drops from the +X end, grip runs back along X. */}
      <Part color={poleColor} geometry={geo.spit} position={[(SPIT_X0 + SPIT_X1) / 2, SPIT_Y, 0]} />
      <Part color={poleColor} geometry={geo.crankArm} position={[SPIT_X1, SPIT_Y - 0.12, 0]} />
      <Part color={poleColor} geometry={geo.crankGrip} position={[SPIT_X1 + 0.1, SPIT_Y - 0.24, 0]} />

      {pig && (
        <group position={[pigX, SPIT_Y, 0]}>
          <Part color={pigColor} geometry={geo.body} />
          {legs.map((l, i) => (
            <Part key={i} color={pigColor} geometry={geo.leg} position={l.pos} rotation={l.rot} />
          ))}
          {[1, -1].map((s) => (
            <group key={s}>
              <Part color={pigColor} geometry={geo.ear} position={[0.2, 0.22, s * 0.09]} rotation={[s * 0.35, 0, 0.55]} />
              <Part color="#3a2a26" geometry={geo.eye} position={[0.13, 0.1, s * 0.115]} />
            </group>
          ))}
          <Part color={pigColor} geometry={geo.tail} position={[PIG_LEN - 0.01, 0.12, 0]} rotation={[0, Math.PI / 2, 0]} />
        </group>
      )}
    </group>
  )
}
