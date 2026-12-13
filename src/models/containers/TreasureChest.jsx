/**
 * Treasure Chest: planked wooden box with a five-facet domed lid, dark metal straps, edge
 * trim, corner plates, a front lock plate and two back hinges. The lid can open.
 */
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Treasure Chest',
  category: 'Containers',
  tags: ['chest', 'treasure', 'wood', 'metal', 'storage', 'medieval-market'],
  description: 'Wooden chest with a five-facet domed lid, two metal straps, riveted corner plates and a lock.',
  reference: '/references/medieval-market/treasure-chest.png',
  params: {
    woodColor: { type: 'color', default: '#9a6a48', label: 'Body wood' },
    lidColor: { type: 'color', default: '#b07a55', label: 'Lid wood' },
    metalColor: { type: 'color', default: '#4f5054', label: 'Metal' },
    width: { type: 'number', min: 0.5, max: 1.4, step: 0.05, default: 0.8, label: 'Width' },
    open: { type: 'number', min: 0, max: 100, step: 1, default: 0, label: 'Lid open %' },
  },
}

const ARC = 5 // facets on the dome

/** Half-dome profile: short vertical lip then a five-facet arch. Shape x = depth, y = height. */
function domeShape(r, lip) {
  const s = new THREE.Shape()
  s.moveTo(-r, 0)
  for (let i = 0; i <= ARC; i++) {
    const a = Math.PI - (i / ARC) * Math.PI
    s.lineTo(Math.cos(a) * r, lip + Math.sin(a) * r)
  }
  s.lineTo(r, 0)
  s.closePath()
  return s
}

/** C-shaped half ring (outer arch minus inner arch) for the metal edging on the lid ends. */
function ringShape(rOut, rIn, lip) {
  const s = new THREE.Shape()
  s.moveTo(-rOut, 0)
  for (let i = 0; i <= ARC; i++) {
    const a = Math.PI - (i / ARC) * Math.PI
    s.lineTo(Math.cos(a) * rOut, lip + Math.sin(a) * rOut)
  }
  s.lineTo(rOut, 0)
  s.lineTo(rIn, 0)
  for (let i = ARC; i >= 0; i--) {
    const a = Math.PI - (i / ARC) * Math.PI
    s.lineTo(Math.cos(a) * rIn, lip + Math.sin(a) * rIn)
  }
  s.closePath()
  return s
}

/** Extrude a YZ-plane shape along X, centred on x = 0. */
function extrudeX(shape, length) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false })
  g.rotateY(Math.PI / 2)
  g.translate(-length / 2, 0, 0)
  return g
}

export default function TreasureChest({
  woodColor = '#9a6a48',
  lidColor = '#b07a55',
  metalColor = '#4f5054',
  width = 0.8,
  open = 0,
  ...props
}) {
  const W = width
  const D = W * 0.68
  const H = W * 0.5 // body height
  const r = D / 2 // dome radius
  const lip = W * 0.06 // vertical part of the lid
  const t = W * 0.035 // trim width
  const p = W * 0.012 // how far metal stands proud of the wood
  const strapW = W * 0.09
  const strapX = W * 0.26

  const geo = useGeometry(() => {
    const body = new THREE.BoxGeometry(W, H, D)
    const grooveX = new THREE.BoxGeometry(W - 2 * t, W * 0.012, p * 0.6)
    const grooveZ = new THREE.BoxGeometry(p * 0.6, W * 0.012, D - 2 * t)
    const lid = extrudeX(domeShape(r, lip), W)
    const lidStrap = extrudeX(domeShape(r + p, lip), strapW)
    const lidRing = extrudeX(ringShape(r + p, r - t * 1.3, lip), t * 1.4)
    const bodyStrap = new THREE.BoxGeometry(strapW, H, p)
    // Trim: horizontal rails along the bottom and top edges, vertical corner posts.
    const railX = new THREE.BoxGeometry(W + 2 * p, t, D + 2 * p)
    const railZ = railX
    const post = new THREE.BoxGeometry(t, H, t)
    // Corner plate: right triangle, legs along +x and +y, extruded towards the viewer.
    const tri = new THREE.Shape()
    const L = W * 0.14
    tri.moveTo(0, 0); tri.lineTo(L, 0); tri.lineTo(0, L); tri.closePath()
    const plate = new THREE.ExtrudeGeometry(tri, { depth: p, bevelEnabled: false })
    const rivet = new THREE.CylinderGeometry(W * 0.016, W * 0.016, p, 4)
    rivet.rotateX(Math.PI / 2)
    const lock = new THREE.BoxGeometry(W * 0.17, W * 0.19, p * 1.5)
    const keyHead = new THREE.CylinderGeometry(W * 0.018, W * 0.018, p, 6)
    keyHead.rotateX(Math.PI / 2)
    const keySlot = new THREE.BoxGeometry(W * 0.016, W * 0.04, p)
    const hinge = new THREE.BoxGeometry(strapW, W * 0.09, p * 2)
    return { body, grooveX, grooveZ, lid, lidStrap, lidRing, bodyStrap, railX, railZ, post, plate, rivet, lock, keyHead, keySlot, hinge }
  }, [W, D, H, r, lip, t, p, strapW])

  const metal = metalColor
  const groove = '#7a4b32' // plank seam lines on the body
  const openAngle = -(open / 100) * (Math.PI * 0.6)

  // Four body faces: [position of face centre, rotation about Y, face width]
  const faces = [
    { pos: [0, 0, D / 2], ry: 0, fw: W },
    { pos: [0, 0, -D / 2], ry: Math.PI, fw: W },
    { pos: [W / 2, 0, 0], ry: Math.PI / 2, fw: D },
    { pos: [-W / 2, 0, 0], ry: -Math.PI / 2, fw: D },
  ]
  const L = W * 0.14
  const inset = t * 1.1
  const corners = (fw) => [
    { pos: [-fw / 2 + inset, inset], rz: 0, riv: [L * 0.3, L * 0.3] },
    { pos: [fw / 2 - inset, inset], rz: Math.PI / 2, riv: [-L * 0.3, L * 0.3] },
    { pos: [fw / 2 - inset, H - inset], rz: Math.PI, riv: [-L * 0.3, -L * 0.3] },
    { pos: [-fw / 2 + inset, H - inset], rz: -Math.PI / 2, riv: [L * 0.3, -L * 0.3] },
  ]

  return (
    <group {...props}>
      {/* Body */}
      <Part color={woodColor} geometry={geo.body} position={[0, H / 2, 0]} />
      {[H / 3, (2 * H) / 3].map((y) => (
        <group key={y}>
          <Part color={groove} geometry={geo.grooveX} position={[0, y, D / 2]} />
          <Part color={groove} geometry={geo.grooveX} position={[0, y, -D / 2]} />
          <Part color={groove} geometry={geo.grooveZ} position={[W / 2, y, 0]} />
          <Part color={groove} geometry={geo.grooveZ} position={[-W / 2, y, 0]} />
        </group>
      ))}
      {/* Bottom and top rails (one box each: a slab that frames the edge) */}
      <Part color={metal} geometry={geo.railX} position={[0, t / 2, 0]} />
      <Part color={metal} geometry={geo.railZ} position={[0, H - t / 2, 0]} />
      {/* Corner posts */}
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <Part key={`p${sx}${sz}`} color={metal} geometry={geo.post}
            position={[sx * (W / 2 + p - t / 2), H / 2, sz * (D / 2 + p - t / 2)]} />
        )),
      )}
      {/* Body straps front and back */}
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <Part key={`s${sx}${sz}`} color={metal} geometry={geo.bodyStrap}
            position={[sx * strapX, H / 2, sz * (D / 2 + p / 2)]} />
        )),
      )}
      {/* Corner plates with rivets on all four faces */}
      {faces.map((f, i) => (
        <group key={i} position={f.pos} rotation={[0, f.ry, 0]}>
          {corners(f.fw).map((c, j) => (
            <group key={j} position={[c.pos[0], c.pos[1], 0]}>
              <Part color={metal} geometry={geo.plate} rotation={[0, 0, c.rz]} />
              <Part color={metal} geometry={geo.rivet} position={[c.riv[0], c.riv[1], p * 1.2]} />
            </group>
          ))}
        </group>
      ))}
      {/* Lock on the front */}
      <Part color={metal} geometry={geo.lock} position={[0, H - W * 0.02, D / 2 + p * 0.75]} />
      <Part color="#1d1d1f" geometry={geo.keyHead} position={[0, H - W * 0.005, D / 2 + p * 1.6]} />
      <Part color="#1d1d1f" geometry={geo.keySlot} position={[0, H - W * 0.035, D / 2 + p * 1.6]} />
      {/* Lid, hinged along the back top edge */}
      <group position={[0, H, -D / 2]} rotation={[openAngle, 0, 0]}>
        <group position={[0, 0, D / 2]}>
          <Part color={lidColor} geometry={geo.lid} />
          <Part color={metal} geometry={geo.lidStrap} position={[strapX, 0, 0]} />
          <Part color={metal} geometry={geo.lidStrap} position={[-strapX, 0, 0]} />
          <Part color={metal} geometry={geo.lidRing} position={[W / 2 - t * 0.6, 0, 0]} />
          <Part color={metal} geometry={geo.lidRing} position={[-W / 2 + t * 0.6, 0, 0]} />
          {/* Lip band around the lid base */}
          <Part color={metal} geometry={geo.railX} position={[0, lip / 2, 0]} scale={[1, lip / t, 1]} />
          {/* Hinges */}
          <Part color={metal} geometry={geo.hinge} position={[strapX, lip * 0.4, -D / 2 - p]} />
          <Part color={metal} geometry={geo.hinge} position={[-strapX, lip * 0.4, -D / 2 - p]} />
        </group>
      </group>
    </group>
  )
}
