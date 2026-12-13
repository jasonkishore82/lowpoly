/**
 * Fishing Table: a heavy plank workbench. Four planks on aprons and four thick adze-cut
 * legs with iron corner brackets, a slatted lower shelf, a wooden vise with an iron screw
 * and hanging handle on the front left, a tall split post bolted to the back, and a tin
 * pail and a small open box on top. Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { board, tint, tints } from '@/lib/wood'

export const meta = {
  name: 'Fishing Table',
  category: 'Props',
  tags: ['workbench', 'table', 'vise', 'bucket', 'dock', 'furniture', 'countryside'],
  description: 'Plank workbench with iron brackets, a lower shelf, a front vise, a tall split back post, a pail and a box.',
  reference: '/references/countryside/fishing-table.png',
  params: {
    woodColor: { type: 'color', default: '#8b5a3d', label: 'Wood' },
    metalColor: { type: 'color', default: '#5f6266', label: 'Iron' },
    post: { type: 'boolean', default: true, label: 'Back post' },
    vise: { type: 'boolean', default: true, label: 'Vise' },
    props: { type: 'boolean', default: true, label: 'Pail and box' },
    seed: { type: 'seed', default: 6, label: 'Seed' },
  },
}

const W = 1.45
const D = 0.78
const H = 0.86
const T = 0.06
const PLANKS = 4
const GAP = 0.012
const LEG = 0.11
const LX = W / 2 - 0.15
const LZ = D / 2 - 0.1
const APRON = 0.1
const SHELF_Y = 0.2
const POST = { x: 0.36, w: 0.11, d: 0.09, h: 1.65, split: 0.3 }
const PAIL = { x: 0.06, z: -0.14, h: 0.2 }
const BOX = { x: 0.4, z: -0.12, w: 0.27, h: 0.1, d: 0.17, t: 0.016, rot: -0.35 }
const VISE = { x: -0.37, w: 0.38 }

export default function FishingTable({
  woodColor = '#8b5a3d', metalColor = '#5f6266', post = true, vise = true, props: showProps = true,
  seed = 6, ...props
}) {
  const pw = (D - (PLANKS - 1) * GAP) / PLANKS
  const under = H - T
  const geo = useGeometry(() => {
    const planks = Array.from({ length: PLANKS }, (_, i) => board([W, T, pw], { seed: seed * 19 + i, wobble: 0.1, segs: 3 }))
    const legs = [0, 1, 2, 3].map((i) => board([LEG, under, LEG], { seed: seed * 23 + i, wobble: 0.15, segs: 3 }))
    const apronX = board([2 * LX, APRON, 0.05], { seed: seed + 2, wobble: 0.05, segs: 1 })
    const apronZ = board([0.05, APRON, 2 * LZ], { seed: seed + 3, wobble: 0.05, segs: 1 })
    const slats = [0, 1, 2].map((i) => board([2 * LX + LEG, 0.035, (2 * LZ + LEG - 0.04) / 3], { seed: seed * 7 + i, wobble: 0.08, segs: 3 }))
    const railX = board([2 * LX, 0.06, 0.045], { seed: seed + 11, wobble: 0.08, segs: 2 })
    const railZ = board([0.045, 0.06, 2 * LZ], { seed: seed + 12, wobble: 0.08, segs: 1 })
    // Post: solid lower part and two prongs split by a narrow slot at the top.
    const postLow = board([POST.w, POST.h - POST.split, POST.d], { seed: seed + 13, wobble: 0.06, segs: 3 })
    const prong = new THREE.BoxGeometry((POST.w - 0.014) / 2, POST.split, POST.d)
    // Tin pail: tapered octagon, open, with a rolled rim and a bail handle.
    const pail = new THREE.LatheGeometry([[0, 0.012], [0.072, 0.012], [0.072, 0], [0.098, PAIL.h], [0.106, PAIL.h], [0.09, PAIL.h - 0.012], [0.066, 0.012]]
      .map(([r, y]) => new THREE.Vector2(r, y)), 8)
    const bail = new THREE.TorusGeometry(0.104, 0.005, 3, 6, Math.PI)
    const handle = new THREE.CylinderGeometry(0.014, 0.014, 0.24, 6)
    const cap = new THREE.CylinderGeometry(0.02, 0.02, 0.03, 6)
    const screw = new THREE.CylinderGeometry(0.022, 0.022, 0.06, 6).rotateX(Math.PI / 2)
    return { planks, legs, apronX, apronZ, slats, railX, railZ, postLow, prong, pail, bail, handle, cap, screw }
  }, [pw, under, seed])

  const sh = tints(PLANKS + 4, seed)
  const wood = (d = 0) => tint(woodColor, d)
  const iron = metalColor
  const plate = (x, y, z, ry) => (
    <group key={`${x}${z}${ry}`} position={[x, y, z]} rotation={[0, ry, 0]}>
      <Part color={iron}><boxGeometry args={[0.16, 0.075, 0.012]} /></Part>
      <Part color={tint(iron, -0.08)} position={[0.035, 0, 0.01]}><boxGeometry args={[0.025, 0.025, 0.012]} /></Part>
    </group>
  )
  const plateY = under - APRON / 2
  return (
    <group {...props}>
      {geo.planks.map((g, i) => (
        <Part key={i} geometry={g} color={wood(sh[i])} position={[0, H - T / 2, -D / 2 + pw / 2 + i * (pw + GAP)]} />
      ))}
      {geo.legs.map((g, i) => {
        const sx = i % 2 ? 1 : -1, sz = i < 2 ? 1 : -1
        return (
          <group key={i}>
            <Part geometry={g} color={wood(sh[PLANKS + i] - 0.04)} position={[sx * LX, under / 2, sz * LZ]} />
            {/* Iron corner brackets on the outer front/back face and the outer side face. */}
            {plate(sx * (LX - 0.02), plateY, sz * (LZ + LEG / 2 + 0.006), 0)}
            {plate(sx * (LX + LEG / 2 + 0.006), plateY, sz * (LZ - 0.02), Math.PI / 2)}
          </group>
        )
      })}
      {[1, -1].map((s) => (
        <group key={s}>
          <Part geometry={geo.apronX} color={wood(-0.05)} position={[0, plateY, s * (LZ + 0.02)]} />
          <Part geometry={geo.apronZ} color={wood(-0.05)} position={[s * (LX + 0.02), plateY, 0]} />
          <Part geometry={geo.railX} color={wood(-0.04)} position={[0, SHELF_Y - 0.045, s * LZ]} />
          <Part geometry={geo.railZ} color={wood(-0.04)} position={[s * LX, SHELF_Y - 0.045, 0]} />
        </group>
      ))}
      {geo.slats.map((g, i) => {
        const sw = (2 * LZ + LEG - 0.04) / 3
        return <Part key={i} geometry={g} color={wood(sh[i] - 0.02)} position={[0, SHELF_Y, -LZ - LEG / 2 + sw / 2 + i * (sw + 0.02)]} />
      })}
      {vise && (
        <group position={[VISE.x, H - 0.055, D / 2 + 0.03]}>
          <Part color={wood(0.02)}><boxGeometry args={[VISE.w, 0.11, 0.06]} /></Part>
          <Part color={iron} position={[0, -0.005, 0.034]}><boxGeometry args={[0.22, 0.05, 0.01]} /></Part>
          <Part color={tint(iron, -0.05)} geometry={geo.screw} position={[0.02, -0.005, 0.06]} />
          <Part color={wood(-0.02)} geometry={geo.handle} position={[0.02, -0.125, 0.085]} />
          <Part color={iron} geometry={geo.cap} position={[0.02, -0.005, 0.085]} />
          <Part color={iron} geometry={geo.cap} position={[0.02, -0.25, 0.085]} />
        </group>
      )}
      {post && (
        <group position={[POST.x, 0, -D / 2 - POST.d / 2 + 0.005]}>
          <Part geometry={geo.postLow} color={wood(0.02)} position={[0, (POST.h - POST.split) / 2, 0]} />
          {[1, -1].map((s) => (
            <Part key={s} geometry={geo.prong} color={wood(0.02 + s * 0.015)}
              position={[s * (POST.w + 0.014) / 4, POST.h - POST.split / 2, 0]} />
          ))}
          {[plateY, SHELF_Y + 0.12].map((y) => (
            <Part key={y} color={iron} position={[0, y, -POST.d / 2 - 0.004]}><boxGeometry args={[0.028, 0.028, 0.012]} /></Part>
          ))}
        </group>
      )}
      {showProps && (
        <>
          <group position={[PAIL.x, H, PAIL.z]}>
            <Part color={tint(iron, 0.12)} geometry={geo.pail} material={{ side: THREE.DoubleSide }} />
            <Part color={iron} geometry={geo.bail} position={[0, PAIL.h - 0.005, 0]} rotation={[-0.25, 0, 0]} />
          </group>
          <group position={[BOX.x, H, BOX.z]} rotation={[0, BOX.rot, 0]}>
            <Part color={wood(0.04)} position={[0, BOX.t / 2, 0]}><boxGeometry args={[BOX.w, BOX.t, BOX.d]} /></Part>
            {[1, -1].map((s) => (
              <group key={s}>
                <Part color={wood(0.02)} position={[0, BOX.h / 2, s * (BOX.d / 2 - BOX.t / 2)]}><boxGeometry args={[BOX.w, BOX.h, BOX.t]} /></Part>
                <Part color={wood(0)} position={[s * (BOX.w / 2 - BOX.t / 2), BOX.h / 2, 0]}><boxGeometry args={[BOX.t, BOX.h, BOX.d - 2 * BOX.t]} /></Part>
              </group>
            ))}
          </group>
        </>
      )}
    </group>
  )
}
