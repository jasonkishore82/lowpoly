/**
 * Pier: a long plank walkway (along Z) on round posts, with posts rising above the deck on
 * both sides and a sagging rope rail strung between their tops. Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { Box } from '@/lib/parts'
import { useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Pier',
  category: 'Structures',
  tags: ['pier', 'dock', 'walkway', 'jetty', 'rope', 'water', 'countryside'],
  description: 'Long plank walkway on round posts, with rope rails sagging between the post tops.',
  reference: '/references/countryside/pier.png',
  params: {
    woodColor: { type: 'color', default: '#a7714f', label: 'Wood' },
    ropeColor: { type: 'color', default: '#d8c38c', label: 'Rope' },
    length: { type: 'number', min: 2, max: 10, step: 0.5, default: 6, label: 'Length' },
    width: { type: 'number', min: 0.8, max: 2, step: 0.1, default: 1.1, label: 'Width' },
    height: { type: 'number', min: 0.4, max: 1.2, step: 0.05, default: 0.8, label: 'Deck height' },
    ropes: { type: 'boolean', default: true, label: 'Rope rails' },
  },
}

const POST_R = 0.065
const RAIL_H = 0.55 // post height above the deck
const PLANK_T = 0.045

export default function Pier({
  woodColor = '#a7714f', ropeColor = '#d8c38c', length = 6, width = 1.1, height = 0.8, ropes = true, ...props
}) {
  const L = length, W = width, H = height
  const bays = Math.max(1, Math.round(L / 1.2))
  const postZ = Array.from({ length: bays + 1 }, (_, i) => (i / bays - 0.5) * (L - 0.2))
  const postX = W / 2 + POST_R * 0.4
  const topY = H + PLANK_T + RAIL_H

  const geo = useGeometry(() => {
    const post = new THREE.CylinderGeometry(POST_R, POST_R * 1.08, topY, 8)
    post.translate(0, topY / 2, 0)
    const wrap = new THREE.TorusGeometry(POST_R + 0.012, 0.016, 3, 8)
    wrap.rotateX(Math.PI / 2)
    const ropeSegs = []
    for (let i = 0; i < bays; i++) {
      const z0 = postZ[i], z1 = postZ[i + 1]
      const pts = []
      for (let k = 0; k <= 6; k++) {
        const t = k / 6
        pts.push(new THREE.Vector3(0, topY - 0.05 - Math.sin(t * Math.PI) * 0.14, z0 + (z1 - z0) * t))
      }
      ropeSegs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 6, 0.014, 4, false))
    }
    return { post, wrap, ropeSegs }
  }, [topY, bays, L])

  const wood = woodColor
  const planks = Math.round(L / 0.2)
  const plankD = (L / planks) * 0.84

  return (
    <group {...props}>
      {/* Beams under the deck */}
      {[-1, 1].map((s) => <Box key={s} a={[0.09, 0.1, L]} color={wood} position={[s * (W / 2 - 0.1), H - 0.05, 0]} />)}
      {/* Planks across */}
      {Array.from({ length: planks }, (_, i) => (
        <Box key={i} a={[W, PLANK_T, plankD]} color={wood} position={[0, H + PLANK_T / 2, (i / (planks - 1) - 0.5) * (L - plankD)]} />
      ))}
      {/* Posts on both sides, with cross bearers between each pair */}
      {postZ.map((z, i) => (
        <group key={i}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * postX, 0, z]}>
              <Part color={wood} geometry={geo.post} />
              {ropes && <Part color={ropeColor} geometry={geo.wrap} position={[0, topY - 0.05, 0]} />}
              {ropes && <Part color={ropeColor} geometry={geo.wrap} position={[0, topY - 0.09, 0]} />}
            </group>
          ))}
          <Box a={[W + 2 * POST_R, 0.08, 0.08]} color={wood} position={[0, H - 0.14, z]} />
        </group>
      ))}
      {ropes && geo.ropeSegs.map((g, i) => (
        [-1, 1].map((s) => <Part key={`${i}${s}`} color={ropeColor} geometry={g} position={[s * postX, 0, 0]} />)
      ))}
    </group>
  )
}
