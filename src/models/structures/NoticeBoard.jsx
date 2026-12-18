/**
 * Notice Board: two log posts carrying a board of horizontal planks with papers pinned to it
 * at slight angles, under a small gabled plank roof. Posts are `roundPost`, planks `board`.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { board, roundPost, tint, tints } from '@/lib/wood'

export const meta = {
  name: 'Notice Board',
  category: 'Structures',
  tags: ['notice board', 'quest board', 'sign', 'village', 'papers', 'wood', 'asset-ideas'],
  description: 'Plank notice board on two posts under a little gabled roof, papers pinned to it.',
  reference: null,
  params: {
    woodColor: { type: 'color', default: '#8a5a3c', label: 'Wood' },
    roofColor: { type: 'color', default: '#a46a42', label: 'Roof' },
    paperColor: { type: 'color', default: '#efe6cf', label: 'Papers' },
    width: { type: 'number', min: 0.8, max: 2, step: 0.05, default: 1.2, label: 'Width' },
    notices: { type: 'int', min: 0, max: 8, default: 5, label: 'Notices' },
    seed: { type: 'seed', default: 9, label: 'Seed' },
  },
}

const POST_H = 1.75, POST_R = 0.06
const B0 = 0.75, B1 = 1.4 // board bottom and top
const PLANKS = 4, T = 0.035

export default function NoticeBoard({
  woodColor = '#8a5a3c', roofColor = '#a46a42', paperColor = '#efe6cf', width = 1.2, notices = 5, seed = 9, ...props
}) {
  const Wd = width
  const px = Wd / 2 + POST_R * 0.6 // post centres, just outside the board
  const ph = (B1 - B0) / PLANKS
  const roofW = 0.32, pitch = 0.5 // each roof slope's width and angle

  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const posts = [0, 1].map((i) => { const p = roundPost(POST_R, POST_H, { seed: seed + i, sides: 7 }); return merge([p.body, p.cap]) })
    const planks = Array.from({ length: PLANKS }, (_, i) => board([Wd, ph - 0.008, T], { seed: seed * 3 + i, wobble: [0, 0, 0.05] }))
    const roof = [0, 1].map((i) => board([Wd + 2 * px - Wd + 0.2, 0.03, roofW], { seed: seed + 20 + i, wobble: 0.05 }))
    // Papers on a grid of slots, a few skipped, each a little skewed.
    const cols = Math.max(2, Math.round(Wd / 0.3)), rows = 2
    const slots = []
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) slots.push([c, r])
    slots.sort(() => rand() - 0.5)
    const papers = [], pins = []
    slots.slice(0, notices).forEach(([c, r]) => {
      const w = range(rand, 0.14, 0.2), h = range(rand, 0.18, 0.24)
      const x = -Wd / 2 + ((c + 0.5) / cols) * Wd + range(rand, -0.03, 0.03)
      const y = B0 + ((r + 0.5) / rows) * (B1 - B0) + range(rand, -0.03, 0.03)
      const g = new THREE.BoxGeometry(w, h, 0.004).rotateZ(range(rand, -0.15, 0.15)).translate(x, y, T / 2 + 0.003)
      papers.push(g)
      pins.push(new THREE.BoxGeometry(0.016, 0.016, 0.012).translate(x, y + h * 0.4, T / 2 + 0.008))
    })
    return { posts, planks, roof, papers: papers.length ? merge(papers) : null, pins: pins.length ? merge(pins) : null }
  }, [Wd, px, ph, notices, seed])

  const sh = tints(PLANKS + 2, seed)
  const ridge = POST_H + 0.12
  return (
    <group {...props}>
      {geo.posts.map((g, i) => <Part key={i} color={tint(woodColor, -0.04)} geometry={g} position={[(i ? 1 : -1) * px, 0, 0]} />)}
      {geo.planks.map((g, i) => (
        <Part key={i} color={tint(woodColor, sh[i] + 0.04)} geometry={g} position={[0, B0 + ph * (i + 0.5), 0]} />
      ))}
      {/* Gable: two planks pitched from the ridge, which sits on the post tops. */}
      {geo.roof.map((g, i) => {
        const s = i ? 1 : -1
        return (
          <Part key={i} color={tint(roofColor, sh[PLANKS + i])} geometry={g}
            position={[0, ridge - Math.sin(pitch) * roofW / 2, s * Math.cos(pitch) * roofW / 2]} rotation={[s * pitch, 0, 0]} />
        )
      })}
      <Part color={tint(woodColor, -0.08)} position={[0, POST_H + 0.03, 0]}>
        <boxGeometry args={[Wd + 2 * px - Wd + 0.1, 0.06, 0.07]} />
      </Part>
      {geo.papers && <Part color={paperColor} geometry={geo.papers} />}
      {geo.pins && <Part color="#c23b3b" geometry={geo.pins} />}
    </group>
  )
}
