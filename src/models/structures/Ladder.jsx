/**
 * Ladder: two straight rails with octagonal rungs whose ends poke through the rails,
 * leaning back slightly. Built from its turnaround sheet.
 */
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Ladder',
  category: 'Structures',
  tags: ['ladder', 'wood', 'climb', 'medieval-market'],
  description: 'Tall wooden ladder with two rails and round rungs, leaning slightly back.',
  reference: '/references/medieval-market/ladder.png',
  params: {
    woodColor: { type: 'color', default: '#8a5a3c', label: 'Wood' },
    height: { type: 'number', min: 1.2, max: 4, step: 0.1, default: 2.4, label: 'Height' },
    width: { type: 'number', min: 0.35, max: 0.9, step: 0.05, default: 0.5, label: 'Width' },
    rungs: { type: 'int', min: 3, max: 12, default: 7, label: 'Rungs' },
    lean: { type: 'number', min: 0, max: 25, step: 1, default: 10, label: 'Lean (deg)' },
  },
}

const RAIL_W = 0.06, RAIL_D = 0.045 // rail cross-section (x, z)
const RUNG_R = 0.022

export default function Ladder({
  woodColor = '#8a5a3c', height = 2.4, width = 0.5, rungs = 7, lean = 10, ...props
}) {
  const geo = useGeometry(() => ({
    rail: new THREE.BoxGeometry(RAIL_W, height, RAIL_D),
    // Octagonal rung, open ended; its ends sit flush with the rails' outer faces.
    rung: new THREE.CylinderGeometry(RUNG_R, RUNG_R, width + RAIL_W, 8, 1, true).rotateZ(Math.PI / 2),
  }), [height, width])

  const railX = width / 2 // rails are centred on ±railX; rungs span between them
  const step = height / (rungs + 1)
  const tilt = THREE.MathUtils.degToRad(lean)

  return (
    <group {...props}>
      {/* Pivot at the feet so the ladder still stands on y = 0 when leaning back (-Z). */}
      <group rotation={[-tilt, 0, 0]}>
        <Part color={woodColor} geometry={geo.rail} position={[-railX, height / 2, 0]} />
        <Part color={woodColor} geometry={geo.rail} position={[railX, height / 2, 0]} />
        {Array.from({ length: rungs }, (_, i) => (
          <Part key={i} color={woodColor} geometry={geo.rung} position={[0, step * (i + 1), 0]}
            material={{ side: THREE.DoubleSide }} />
        ))}
      </group>
    </group>
  )
}
