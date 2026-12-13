/**
 * Firewood Bundle: two split half-logs lying side by side along Z (flat side down), with two
 * split wedges laid across them along X. Every cut end shows a bark rim around a lighter
 * face. Built from its 8-view turnaround.
 */
import { Flat, Part } from '@/lib/materials'
import { jitter, useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Firewood Bundle',
  category: 'Props',
  tags: ['firewood', 'logs', 'split', 'wood', 'medieval-market'],
  description: 'Two split half-logs with two split wedges stacked across them.',
  reference: '/references/medieval-market/firewood.png',
  params: {
    barkColor: { type: 'color', default: '#8a5a3c', label: 'Bark' },
    cutColor: { type: 'color', default: '#c98a62', label: 'Cut rim' },
    faceColor: { type: 'color', default: '#e3a37f', label: 'Cut face' },
    length: { type: 'number', min: 0.35, max: 1, step: 0.05, default: 0.62, label: 'Length' },
    seed: { type: 'seed', default: 7, label: 'Seed' },
  },
}

const R = 0.13

/** Section of a log cut flat at y = cut (relative to the centre), as a closed shape. */
function lowSection(r, cut) {
  const a0 = Math.asin(cut / r)
  const s = new THREE.Shape()
  const n = 7
  for (let i = 0; i <= n; i++) {
    const a = a0 + (i / n) * (Math.PI - 2 * a0)
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
  }
  s.closePath()
  return s
}

/** Wedge (a split quarter): apex at the top, bark arc underneath. */
function wedgeSection(r, spread) {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  const n = 4
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 - spread / 2 + (i / n) * spread
    s.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  s.closePath()
  return s
}

const extrude = (shape, len, seedN) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth: len, steps: 2, bevelEnabled: false })
  g.translate(0, 0, -len / 2)
  return jitter(g, 0.006, seedN, [1, 1, 0]) // bend across, never along, so the ends stay flat
}

/** Lighter inner face for a cut end: the section shrunk toward its centre. */
const innerFace = (shape, k, cy) => {
  const g = new THREE.ShapeGeometry(shape)
  g.translate(0, -cy, 0); g.scale(k, k, 1); g.translate(0, cy, 0)
  return g
}

function Piece({ body, face, len, bark, rim, light }) {
  return (
    <group>
      <mesh geometry={body} castShadow receiveShadow>
        <Flat attach="material-0" color={rim} />
        <Flat attach="material-1" color={bark} />
      </mesh>
      <Part color={light} geometry={face} position={[0, 0, len / 2 + 0.002]} />
      <Part color={light} geometry={face} position={[0, 0, -len / 2 - 0.002]} rotation={[0, Math.PI, 0]} />
    </group>
  )
}

export default function Firewood({
  barkColor = '#8a5a3c', cutColor = '#c98a62', faceColor = '#e3a37f', length = 0.62, seed = 7, ...props
}) {
  const cut = -R * 0.38 // the bottom logs are flattened below this line
  const lowH = R - cut // height of a bottom log
  const wedgeR = R * 1.2, spread = 1.75

  const geo = useGeometry(() => {
    const low = lowSection(R, cut)
    const wedge = wedgeSection(wedgeR, spread)
    return {
      low: extrude(low, length * 1.03, seed),
      lowFace: innerFace(low, 0.78, (R + cut) / 2),
      wedge: extrude(wedge, length, seed + 1),
      wedgeFace: innerFace(wedge, 0.75, -wedgeR * 0.55),
    }
  }, [length, seed])

  const lowX = R + 0.025
  const pieceProps = { bark: barkColor, rim: cutColor, light: faceColor }
  // Wedge apex height so the bark arc's lowest point rests on top of the bottom logs.
  const wedgeY = lowH + wedgeR * 0.93 // tilting outward lifts the arc a little; this keeps it seated

  return (
    <group {...props}>
      {[-lowX, lowX].map((x) => (
        <group key={x} position={[x, -cut, 0]}>
          <Piece body={geo.low} face={geo.lowFace} len={length * 1.03} {...pieceProps} />
        </group>
      ))}
      {[[-0.15, 0.33], [0.15, -0.33]].map(([z, tilt]) => (
        // Lying along X across the bottom logs, tipped outward as in the side views.
        <group key={z} position={[0, wedgeY, z]} rotation={[tilt, Math.PI / 2, 0]}>
          <Piece body={geo.wedge} face={geo.wedgeFace} len={length} {...pieceProps} />
        </group>
      ))}
    </group>
  )
}
