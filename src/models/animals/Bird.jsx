/**
 * Bird: a small dark bird in flight, as it glides past the watermill island. A turned
 * (lathe) body, pointed at the beak and tapering into the tail, carries two flat swept wings
 * raised in a shallow V and a fanned tail. The wings hinge at the shoulders on the body's
 * side, so any wing angle keeps them attached. Head faces +Z; the belly's lowest point is
 * on y = 0 at the default pose.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Bird',
  category: 'Animals',
  tags: ['bird', 'animal', 'flying', 'sky', 'watermill-island'],
  description: 'Small dark bird gliding with its wings raised in a shallow V.',
  reference: '/references/watermill-island.png',
  params: {
    color: { type: 'color', default: '#2e3138', label: 'Feathers' },
    beakColor: { type: 'color', default: '#e0a43a', label: 'Beak' },
    wingAngle: { type: 'number', min: -30, max: 70, step: 1, default: 28, label: 'Wing angle (°)' },
    wingspan: { type: 'number', min: 0.25, max: 0.8, step: 0.01, default: 0.46, label: 'Wingspan' },
  },
}

// Body profile along Z (tail -> beak): [radius, z].
const PROFILE = [[0, -0.13], [0.022, -0.105], [0.04, -0.05], [0.046, 0.0], [0.04, 0.045], [0.03, 0.078], [0.012, 0.1], [0, 0.104]]
const BODY_R = 0.046
const SHOULDER = [0.03, 0.06, 0.012] // wing hinge: on the upper side of the body, a little forward

function bodyGeometry() {
  // Lathe around Y, then lay it along Z (rotateX +90°: y -> z).
  const g = new THREE.LatheGeometry(PROFILE.map(([r, z]) => new THREE.Vector2(r, z)), 6)
  g.rotateX(Math.PI / 2)
  g.scale(1, 0.85, 1) // a little flatter than round
  g.translate(0, BODY_R * 0.85, 0)
  return g
}

function wingGeometry(span) {
  // Outline in plan (x out along the wing, z forward), drawn as a flat shape on XZ.
  const half = span / 2 - SHOULDER[0]
  const pts = [[0, 0.04], [0.45, 0.035], [0.9, -0.03], [1, -0.07], [0.6, -0.055], [0.25, -0.05], [0, -0.035]]
  const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x * half, -z)))
  const g = new THREE.ShapeGeometry(shape)
  g.rotateX(-Math.PI / 2) // shape Y -> world -Z, undone by the -z above
  return g
}

function tailGeometry() {
  const shape = new THREE.Shape([[0, -0.09], [0.04, -0.16], [0.012, -0.15], [0, -0.165], [-0.012, -0.15], [-0.04, -0.16]]
    .map(([x, z]) => new THREE.Vector2(x, -z)))
  const g = new THREE.ShapeGeometry(shape)
  g.rotateX(-Math.PI / 2)
  g.translate(0, BODY_R * 0.85, 0)
  return g
}

export default function Bird({ color = '#2e3138', beakColor = '#e0a43a', wingAngle = 28, wingspan = 0.46, ...props }) {
  const geo = useGeometry(() => ({ body: bodyGeometry(), wing: wingGeometry(wingspan), tail: tailGeometry() }), [wingspan])
  const a = THREE.MathUtils.degToRad(wingAngle)
  const side = { side: THREE.DoubleSide }
  // Wings swept down below the belly: lift the bird so the tips stay on or above y = 0.
  const lift = Math.max(0, (wingspan / 2 - SHOULDER[0]) * Math.sin(-a) - SHOULDER[1])
  return (
    <group {...props}>
      <group position={[0, lift, 0]}>
        <Part color={color} geometry={geo.body} />
        <Part color={color} geometry={geo.tail} material={side} />
        {/* Beak: a small cone on the body's nose */}
        <Part color={beakColor} position={[0, BODY_R * 0.85, 0.112]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.009, 0.026, 4]} />
        </Part>
        {/* Wings: hinged at the shoulders, raised by wingAngle */}
        <group position={[SHOULDER[0], SHOULDER[1], SHOULDER[2]]} rotation={[0, 0, a]}>
          <Part color={color} geometry={geo.wing} material={side} />
        </group>
        <group position={[-SHOULDER[0], SHOULDER[1], SHOULDER[2]]} rotation={[0, 0, -a]}>
          <Part color={color} geometry={geo.wing} material={side} scale={[-1, 1, 1]} />
        </group>
      </group>
    </group>
  )
}
