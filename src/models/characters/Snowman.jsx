/**
 * Snowman: three faceted snowballs (`hull` over `blobPoints`), each settled onto the one below,
 * coal eyes, smile and buttons set exactly on the snow (`hullRay`), a carrot nose, a knitted
 * scarf with a hanging end, forked twig arms (Kindling's sticks, as `limb` chains) and an
 * optional top hat.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, seeded, useGeometry } from '@/lib/geometry'
import { blobPoints, hull, hullRay, limb, trisGeometry } from '@/lib/rock'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Snowman',
  category: 'Characters',
  tags: ['snowman', 'snow', 'winter', 'christmas', 'carrot', 'scarf', 'hat', 'asset-ideas'],
  description: 'Three-ball snowman with coal eyes, a carrot nose, a red scarf, twig arms and a top hat.',
  reference: null,
  params: {
    snowColor: { type: 'color', default: '#f4f8fb', label: 'Snow' },
    scarfColor: { type: 'color', default: '#c23b3b', label: 'Scarf' },
    height: { type: 'number', min: 0.6, max: 2.4, step: 0.05, default: 1.3, label: 'Height' },
    hat: { type: 'boolean', default: true, label: 'Top hat' },
    arms: { type: 'boolean', default: true, label: 'Twig arms' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

export default function Snowman({
  snowColor = '#f4f8fb', scarfColor = '#c23b3b', height = 1.3, hat = true, arms = true, seed = 4, ...props
}) {
  const H = height
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    // Radii, and centres stacked so each ball sinks a little into the one below.
    const r = [0.25, 0.19, 0.14].map((k) => k * H)
    const c = [r[0] * 0.9]
    c.push(c[0] + (r[0] + r[1]) * 0.82, c[0] + (r[0] + r[1]) * 0.82 + (r[1] + r[2]) * 0.82)
    const balls = r.map((rr, i) => hull(blobPoints(rand, [0, c[i], 0], [rr, rr * 0.96, rr], 30, 0.05), { ground: i === 0 }))
    const V = (x, y, z) => new THREE.Vector3(x, y, z)
    // A point on ball i's surface, seen from its centre in direction (dx, dy, dz).
    const on = (i, dx, dy, dz) => hullRay(balls[i], V(0, c[i], 0), V(dx, dy, dz).normalize()).point
    const coal = []
    const lump = (p, s) => coal.push(new THREE.OctahedronGeometry(s, 0).translate(p.x, p.y, p.z))
    lump(on(2, -0.35, 0.3, 1), H * 0.022)
    lump(on(2, 0.35, 0.3, 1), H * 0.022)
    for (let k = 0; k < 5; k++) lump(on(2, (k - 2) * 0.22, -0.42 + Math.abs(k - 2) * 0.08, 1), H * 0.011)
    for (let k = 0; k < 3; k++) lump(on(1, 0, 0.35 - k * 0.38, 1), H * 0.018)
    const nose = on(2, 0, 0.05, 1)
    const carrot = new THREE.ConeGeometry(H * 0.025, H * 0.13, 6).rotateX(Math.PI / 2).translate(nose.x, nose.y, nose.z + H * 0.055)
    // Scarf: a thick ring at the neck, its end hanging down the front-left.
    const neckY = c[1] + r[1] * 0.78
    const scarf = merge([
      new THREE.TorusGeometry(r[2] * 0.9, H * 0.03, 4, 10).rotateX(Math.PI / 2).translate(0, neckY, 0),
      new THREE.BoxGeometry(H * 0.07, H * 0.2, H * 0.025).rotateZ(0.15).translate(-r[2] * 0.45, neckY - H * 0.1, r[2] * 0.82),
    ])
    const t = []
    if (arms) {
      for (const s of [-1, 1]) {
        const root = on(1, s, 0.25, 0)
        const elbow = V(s * (r[1] + H * 0.15), c[1] + H * 0.1, H * 0.03)
        const hand = V(s * (r[1] + H * 0.28), c[1] + H * 0.22, 0)
        limb(t, root.clone().addScaledVector(V(s, 0, 0), -H * 0.03), elbow, H * 0.012, H * 0.009, { sides: 4 })
        limb(t, elbow, hand, H * 0.009, H * 0.006, { sides: 4 })
        limb(t, elbow, V(elbow.x + s * H * 0.09, elbow.y - H * 0.04, H * 0.05), H * 0.007, H * 0.004, { sides: 4 })
        limb(t, hand, V(hand.x + s * H * 0.02, hand.y + H * 0.08, 0), H * 0.006, H * 0.003, { sides: 4 })
      }
    }
    const top = c[2] + r[2] * 0.9
    return {
      balls, coal: merge(coal), carrot, scarf, twigs: t.length ? trisGeometry(t) : null,
      hat: merge([
        new THREE.CylinderGeometry(r[2] * 1.05, r[2] * 1.05, H * 0.018, 10).translate(0, top, 0),
        new THREE.CylinderGeometry(r[2] * 0.68, r[2] * 0.72, H * 0.17, 10).translate(0, top + H * 0.085, 0),
      ]),
      band: new THREE.CylinderGeometry(r[2] * 0.73, r[2] * 0.73, H * 0.03, 10).translate(0, top + H * 0.03, 0),
    }
  }, [H, arms, seed])

  return (
    <group {...props}>
      {geo.balls.map((g, i) => <Part key={i} color={tint(snowColor, -i * 0.01)} geometry={g} />)}
      <Part color="#1d1f24" geometry={geo.coal} />
      <Part color="#ee7d2b" geometry={geo.carrot} />
      <Part color={scarfColor} geometry={geo.scarf} />
      {geo.twigs && <Part color="#6b4a2e" geometry={geo.twigs} />}
      {hat && (
        <>
          <Part color="#25262b" geometry={geo.hat} />
          <Part color={scarfColor} geometry={geo.band} />
        </>
      )}
    </group>
  )
}
