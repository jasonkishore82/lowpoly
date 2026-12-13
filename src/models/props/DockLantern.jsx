/**
 * Dock Lantern: a square wooden lantern. A wide base slab, four corner posts with top and
 * bottom rails framing four cream glass panes, a wide cap slab, a four-sided pyramid roof,
 * a small finial and an iron ring to hang it by. Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Dock Lantern',
  category: 'Props',
  tags: ['lantern', 'light', 'lamp', 'dock', 'countryside'],
  description: 'Square wooden lantern with four glass panes, pyramid roof and an iron hanging ring.',
  reference: '/references/countryside/dock-lantern.png',
  params: {
    frameColor: { type: 'color', default: '#6e412b', label: 'Frame' },
    glassColor: { type: 'color', default: '#ecdca4', label: 'Glass' },
    metalColor: { type: 'color', default: '#55585b', label: 'Iron' },
    lit: { type: 'boolean', default: true, label: 'Lit' },
    glow: { type: 'number', min: 0, max: 2, step: 0.05, default: 0.45, label: 'Glow' },
    scale: { type: 'number', min: 0.5, max: 3, step: 0.05, default: 1, label: 'Scale' },
  },
}

const BASE = { w: 0.3, h: 0.055 }
const BODY = { w: 0.24, h: 0.29 } // outer width of the posts, height of the glass section
const POST = 0.036
const RAIL = 0.03
const CAP = { w: 0.31, h: 0.045 }
const ROOF = { w: 0.29, h: 0.12 }

export default function DockLantern({
  frameColor = '#6e412b', glassColor = '#ecdca4', metalColor = '#55585b', lit = true,
  glow = 0.45, scale = 1, ...props
}) {
  const y0 = BASE.h // bottom of the body
  const y1 = y0 + BODY.h // top of the body
  const yCap = y1 + CAP.h
  const yRoof = yCap + ROOF.h
  const pc = BODY.w / 2 - POST / 2 // post centre offset
  const ringR = 0.042

  const geo = useGeometry(() => {
    const roof = new THREE.ConeGeometry((ROOF.w / 2) * Math.SQRT2, ROOF.h, 4, 1)
    roof.rotateY(Math.PI / 4)
    const knob = new THREE.CylinderGeometry(0.022, 0.03, 0.035, 6)
    const ring = new THREE.TorusGeometry(ringR, 0.009, 4, 9)
    return { roof, knob, ring }
  }, [])

  const wood = frameColor
  const glass = lit ? { emissive: glassColor, emissiveIntensity: glow } : undefined
  return (
    <group {...props}>
      <group scale={scale}>
        <Part color={wood} position={[0, BASE.h / 2, 0]}><boxGeometry args={[BASE.w, BASE.h, BASE.w]} /></Part>
        {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz]) => (
          <Part key={`${sx}${sz}`} color={wood} position={[sx * pc, (y0 + y1) / 2, sz * pc]}>
            <boxGeometry args={[POST, BODY.h, POST]} />
          </Part>
        ))}
        {/* Top and bottom rails on all four sides, flush with the outside of the posts. */}
        {[y0 + RAIL / 2, y1 - RAIL / 2].map((y) => [0, 1].map((r) => (
          <group key={`${y}${r}`} rotation={[0, (r * Math.PI) / 2, 0]}>
            {[1, -1].map((s) => (
              <Part key={s} color={wood} position={[0, y, s * (BODY.w / 2 - POST / 2)]}>
                <boxGeometry args={[BODY.w - 2 * POST, RAIL, POST * 0.9]} />
              </Part>
            ))}
          </group>
        )))}
        <Part color={glassColor} material={glass} position={[0, (y0 + y1) / 2, 0]}>
          <boxGeometry args={[BODY.w - POST * 0.9, BODY.h - 0.004, BODY.w - POST * 0.9]} />
        </Part>
        <Part color={wood} position={[0, y1 + CAP.h / 2, 0]}><boxGeometry args={[CAP.w, CAP.h, CAP.w]} /></Part>
        <Part color={wood} geometry={geo.roof} position={[0, yCap + ROOF.h / 2, 0]} />
        <Part color={wood} geometry={geo.knob} position={[0, yRoof - 0.006, 0]} />
        <Part color={metalColor} geometry={geo.ring} position={[0, yRoof + 0.006 + ringR, 0]} />
      </group>
    </group>
  )
}
