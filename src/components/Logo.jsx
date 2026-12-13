/**
 * Low Poly Library logo.
 *
 * Wordmark: "lowpoly" in solid, chamfered letterforms (no curves, so the type is
 * itself low-poly), with the first "o" replaced by the faceted cube mark.
 * Letters use currentColor; the cube keeps its brand blues.
 *
 *   <Logo />                         wordmark, 24px tall
 *   <Logo variant="mark" size={32} /> cube only (favicon, tight spaces)
 */

// Cube: an isometric hexagon split into six triangles, two shades per face.
function cubeFacets(cx, cy, r) {
  const w = r * 0.866
  const T = [cx, cy - r], UR = [cx + w, cy - r / 2], LR = [cx + w, cy + r / 2]
  const B = [cx, cy + r], LL = [cx - w, cy + r / 2], UL = [cx - w, cy - r / 2], C = [cx, cy]
  const tri = (a, b, c) => `M${a} L${b} L${c} Z`
  return [
    [tri(T, UR, C), '#8ad9f5'], [tri(T, C, UL), '#6ccbef'], // top
    [tri(UL, C, LL), '#1d9bd1'], [tri(C, B, LL), '#1789bd'], // left
    [tri(UR, LR, C), '#0f6b94'], [tri(C, LR, B), '#0b587b'], // right
  ]
}

const Cube = ({ cx, cy, r }) => cubeFacets(cx, cy, r).map(([d, fill]) => <path key={d} d={d} fill={fill} />)

export function LogoMark({ size = 22, title }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="logo-mark"
      role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <Cube cx={12} cy={12} r={10} />
    </svg>
  )
}

// Solid letterforms on a 28-unit grid: ascender y=0, x-height y=8, baseline y=22,
// descender y=28. 45-degree chamfers instead of curves; counters cut with evenodd.
const pts = (list) => 'M' + list.map((p) => p.join(' ')).join(' L') + ' Z'
const LETTERS = [
  pts([[0, 2], [2, 0], [4, 0], [4, 22], [0, 22]]), // l
  // o is the cube
  pts([[21, 8], [25, 8], [27, 16], [28.5, 11], [31.5, 11], [33, 16], [35, 8], [39, 8], [35, 22], [31.2, 22], [30, 17.5], [28.8, 22], [25, 22]]), // w
  pts([[41, 8], [51, 8], [55, 12], [55, 18], [51, 22], [45, 22], [45, 28], [41, 28]]) +
    pts([[45, 12], [49.5, 12], [51, 13.5], [51, 16.5], [49.5, 18], [45, 18]]), // p
  pts([[61, 8], [67, 8], [71, 12], [71, 18], [67, 22], [61, 22], [57, 18], [57, 12]]) +
    pts([[62.5, 12], [65.5, 12], [67, 13.5], [67, 16.5], [65.5, 18], [62.5, 18], [61, 16.5], [61, 13.5]]), // o
  pts([[73, 2], [75, 0], [77, 0], [77, 22], [73, 22]]), // l
  pts([[78.5, 8], [82.5, 8], [86, 16.4], [89, 8], [93, 8], [84.2, 28], [80.2, 28], [83.3, 19.8]]), // y
]

export function Wordmark({ height = 24, title = 'Low Poly Library' }) {
  return (
    <svg height={height} viewBox="-0.5 -0.5 94 29" className="logo-wordmark" role="img" aria-label={title}>
      <path d={LETTERS.join(' ')} fill="currentColor" fillRule="evenodd" />
      <Cube cx={12.6} cy={15} r={7.6} />
    </svg>
  )
}

export default function Logo({ variant = 'full', size = 24 }) {
  if (variant === 'mark') return <LogoMark size={size} title="Low Poly Library" />
  return <Wordmark height={size} />
}
