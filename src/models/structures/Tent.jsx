/**
 * Tent (canvas): an A-frame tent whose two sagging canvas sides are one `ribbon` (cloth.js)
 * over a ridge pole on two upright poles (`roundPost`), with a closed back, a front whose
 * flaps can be tied open to show the dark inside, and guy ropes out to pegs at each end.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, useGeometry } from '@/lib/geometry'
import { ribbon } from '@/lib/cloth'
import { Beam } from '@/lib/parts'
import { roundPost, tint } from '@/lib/wood'

export const meta = {
  name: 'Tent (canvas)',
  category: 'Structures',
  tags: ['tent', 'camp', 'canvas', 'a-frame', 'camping', 'explorer', 'asset-ideas'],
  description: 'A-frame canvas tent on a ridge pole with guy ropes, its front flaps tied open.',
  reference: null,
  params: {
    canvasColor: { type: 'color', default: '#d9c9a3', label: 'Canvas' },
    poleColor: { type: 'color', default: '#8a5a3c', label: 'Poles' },
    ropeColor: { type: 'color', default: '#e2d3a2', label: 'Ropes' },
    length: { type: 'number', min: 1.2, max: 3, step: 0.05, default: 2, label: 'Length' },
    width: { type: 'number', min: 1, max: 2.4, step: 0.05, default: 1.6, label: 'Width' },
    height: { type: 'number', min: 0.8, max: 2, step: 0.05, default: 1.3, label: 'Height' },
    open: { type: 'boolean', default: true, label: 'Flaps open' },
  },
}

/** Triangle (or any polygon) in the XY plane from [x, y] points. */
const poly = (pts) => {
  const s = new THREE.Shape()
  pts.forEach(([x, y], k) => s[k ? 'lineTo' : 'moveTo'](x, y))
  return new THREE.ShapeGeometry(s)
}

export default function Tent({
  canvasColor = '#d9c9a3', poleColor = '#8a5a3c', ropeColor = '#e2d3a2', length = 2, width = 1.6, height = 1.3, open = true, ...props
}) {
  const L = length, w = width / 2, h = height
  const sag = h * 0.04
  const geo = useGeometry(() => {
    // Cross-section [x, y] from one side's foot over the ridge to the other's; the ribbon runs
    // along X, then is turned so the tent's length runs front to back (Z).
    const path = [[-w, 0], [-w / 2, h / 2 - sag], [0, h], [w / 2, h / 2 - sag], [w, 0]]
    const sides = ribbon(path, -L / 2, L / 2, { sub: 4 }).rotateY(-Math.PI / 2)
    const back = poly([[-w, 0], [w, 0], [0, h]]).translate(0, 0, -L / 2)
    // Front: whole, or two flaps folded back to the sides with a dark doorway between.
    const front = open
      ? merge([poly([[-w, 0], [-w * 0.55, 0], [0, h]]), poly([[w * 0.55, 0], [w, 0], [0, h]])]).translate(0, 0, L / 2)
      : poly([[-w, 0], [w, 0], [0, h]]).translate(0, 0, L / 2)
    const inside = poly([[-w * 0.55, 0.002], [w * 0.55, 0.002], [0, h * 0.98]]).translate(0, 0, L / 2 - 0.25)
    const p = roundPost(0.03, h + 0.06, { seed: 2, sides: 6 })
    const pegs = []
    for (const z of [-1, 1]) for (const x of [-1, 1]) pegs.push(new THREE.BoxGeometry(0.03, 0.08, 0.03).translate(x * (w + 0.06), 0.04, z * (L / 2 - 0.05)))
    for (const z of [-1, 1]) pegs.push(new THREE.BoxGeometry(0.03, 0.08, 0.03).translate(0, 0.04, z * (L / 2 + 0.6)))
    return { sides, back, front, inside, pole: merge([p.body, p.cap]), pegs: merge(pegs) }
  }, [L, w, h, sag, open])

  const ds = { side: THREE.DoubleSide }
  return (
    <group {...props}>
      <Part color={canvasColor} geometry={geo.sides} material={ds} />
      <Part color={tint(canvasColor, -0.05)} geometry={geo.back} material={ds} />
      <Part color={tint(canvasColor, -0.03)} geometry={geo.front} material={ds} />
      {open && <Part color="#3a3128" geometry={geo.inside} material={ds} />}
      {[-1, 1].map((z) => <Part key={z} color={poleColor} geometry={geo.pole} position={[0, 0, z * (L / 2 + 0.03)]} />)}
      <Beam from={[0, h + 0.01, -L / 2 - 0.05]} to={[0, h + 0.01, L / 2 + 0.05]} a={[0.04, 0.04]} color={tint(poleColor, 0.04)} />
      {[-1, 1].map((z) => (
        <Beam key={z} from={[0, h + 0.03, z * (L / 2 + 0.04)]} to={[0, 0.07, z * (L / 2 + 0.6)]} a={[0.012, 0.012]} color={ropeColor} />
      ))}
      <Part color={tint(poleColor, -0.06)} geometry={geo.pegs} />
    </group>
  )
}
