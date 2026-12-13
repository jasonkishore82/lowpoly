/**
 * Barrel Stack: lying barrels stacked in a pyramid, lids facing the front (+Z).
 * Reuses the Barrel model so hoops, bulge and colours stay identical.
 */
import Barrel from './Barrel'

export const meta = {
  name: 'Barrel Stack',
  category: 'Containers',
  tags: ['barrel', 'stack', 'pyramid', 'storage', 'medieval-market'],
  description: 'Lying wooden barrels stacked in a pyramid with their lids facing front.',
  reference: '/references/medieval-market/barrel-stack.png',
  params: {
    woodColor: { type: 'color', default: '#9a6540', label: 'Wood' },
    lidColor: { type: 'color', default: '#ad7a52', label: 'Lids' },
    hoopColor: { type: 'color', default: '#4a4b4f', label: 'Hoops' },
    rows: { type: 'int', min: 2, max: 4, default: 3, label: 'Rows' },
    height: { type: 'number', min: 0.5, max: 1.2, step: 0.05, default: 0.8, label: 'Barrel length' },
  },
}

const BULGE = 1.22 // less belly than a single barrel, so stacked barrels pack tightly
const HOOP_T = 0.03 // must match Barrel's default hoopDepth; used for the packing radius

export default function BarrelStack({
  woodColor = '#9a6540', lidColor = '#ad7a52', hoopColor = '#4a4b4f', rows = 3, height = 0.8, ...props
}) {
  // Same radius formula as Barrel (widest point plus the proud hoops). Neighbours overlap
  // a little at the belly so the lids read as a tight pyramid with no daylight between them.
  const R = height * 0.36 * BULGE + HOOP_T * height
  const pitch = 2 * R * 0.9 // centre-to-centre spacing within a row
  const rise = Math.sqrt(pitch * pitch - (pitch / 2) * (pitch / 2)) // row-to-row height
  const barrels = []
  for (let r = 0; r < rows; r++) {
    const count = rows - r
    for (let i = 0; i < count; i++) {
      barrels.push({ x: (i - (count - 1) / 2) * pitch, y: r * rise })
    }
  }
  return (
    // Barrel lies along X; turn the stack so the lids face +Z.
    <group {...props} rotation={[0, Math.PI / 2, 0]}>
      {barrels.map(({ x, y }, i) => (
        <Barrel key={i} lying height={height} bulge={BULGE} hoopDepth={HOOP_T}
          woodColor={woodColor} lidColor={lidColor} hoopColor={hoopColor}
          position={[0, y, x]} />
      ))}
    </group>
  )
}
