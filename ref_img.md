# Building models from a single reference image

How to build models when the only input is one scene image, with no turnaround sheet: one
camera angle, objects hiding each other, no back views. Use this together with
[CREATION_INSTRUCTIONS.md](CREATION_INSTRUCTIONS.md), which covers the inventory, phases and
tracker, and [LESSONS.md](LESSONS.md), which covers mistakes already made. It was written while
building the floating-observatory and watermill-island sheets.

---

## 1. Read the image before writing code

1. **Inventory.** List every distinct object, once. A repeat that differs only in colour or
   size becomes a param: three tree shades make one `FirTree` with a `shade` select, and four
   islets make one `SkyIslet` with `radius` and `pond`. Check the library first
   (`src/models/**`, the tracker) and reuse a model that is already there, even from another
   sheet. Skip tiny props and people unless the user asks for them.
2. **Split composites.** A scene object made of reusable parts becomes separate models plus a
   thin composite that imports them. For example, `WatermillHouse` imports `WaterWheel` and
   has an on/off `wheel` param. The composite never copies the part's code.
3. **Pick a scale anchor.** Find one thing whose real size you know: a door is about 1.8 m,
   a person about 1.7 m (sitting about 1.2 m), a stair step about 0.18 m. Measure everything
   else in pixels against it. Read both lengths along the same direction in the picture, so
   the perspective squash roughly cancels.
4. **Measure ratios, not absolutes.** Measure ratios such as eave height to gable width, wheel
   diameter to wall height, roof rise to half-span (that gives the pitch angle), and island
   underside depth to radius. Put each ratio in a named constant with a comment saying where
   it came from.
5. **Infer the hidden sides.**
   - Back and far sides repeat the visible side's language: the same boards and the same
     window frame, with fewer details.
   - Undersides follow the visible silhouette. An island's rock taper is visible at the edges,
     so continue it to a point.
   - Do not invent features on hidden sides; keep them quiet.
   - Record each guess in the file's doc comment.
6. **Colours.** Sample the lit face and the shaded face of each material. Use the lit colour
   as the default. Produce the shaded look with `tint()` offsets, never with a second
   hard-coded colour. Keep in mind that the image's lighting brightens tops: a wall that
   looks bright yellow under sun is a strong yellow, not a pale one.

## 2. Co-ordinate with the other session

Two sessions often work in this repo at once. Before building:

- Run `git status` and read the tracker. If the sheet already has a section, see what is
  claimed (🔨 building) and which files exist.
- If another session owns the sheet, split it by model through a cross-session message:
  name the exact files each side will write, and agree who edits the tracker. Edit only
  your own files. Never commit the other session's files.
- When a composite uses the other session's model, ask for its pivot and orientation and
  build against that, not against a guess. For example: the wheel's axle runs along local
  Z, its back end is at z ≈ -0.95, and its hub is at y = R + 0.18.

## 3. Build in the library's own language

- **Units and pose.** 1 unit is 1 m. The model sits on y = 0, is centred and faces +Z. A
  wall that something else attaches to gets a fixed side (the wheel goes on +X) and the doc
  comment says so.
- **Budgets.** S ≤ 300, M ≤ 1000, L ≤ 3000 triangles. Composites report the house alone and
  with its parts separately.
- **Few meshes.** Collect solids into colour buckets: one `BufferGeometry` per colour,
  `computeVertexNormals` on non-indexed triangles. Wind each face against the solid's
  centre (see `builder()` in [WatermillHouse.jsx](src/models/structures/WatermillHouse.jsx)),
  so corners can come in any order and faces never end up inside-out.

### Technique catalogue

| Need | Technique | Example |
|---|---|---|
| Planks, boards, legs | `board()` from `@/lib/wood`: long axis never jittered (flat ends); per-axis `wobble`, set to 0 on faces that butt another part | PlankBench, WoodenChair |
| Board-to-board variety | `tint()` / `tints()` lightness offsets, 3 shade buckets picked by seeded random | Watermill walls and shingles |
| Gable walls | Boxes whose top corners take y from the roof-line function; an even board count puts a seam under the ridge | WatermillHouse |
| Scalloped shingles | Thin pentagon tiles in staggered rows from the ridge down, rows overlapping about 45%, each tile lifted at its point by the tile thickness; clip the end tiles to the roof edge (convex clip); emit only the faces that show (top face and lower edges) | WatermillHouse |
| Splayed legs | Shear the geometry instead of rotating it, so the feet stay flat on y = 0 | MarketTable, carts |
| Leaning members | `Beam` from `@/lib/parts` (placed by its two end points) | Ladder, LookoutTower |
| Piles | A settling pass: each piece rests on its support pair, with contacts overlapping about 10%; bake to world space and clamp y ≥ 0 | Kindling |
| Things lying on a jittered surface | Raycast down onto the real geometry; never use a typed height | WaterfallRock stream, islet stones |
| Hulls and creatures | Loft rings from a station table (`loftRings`, `skin`) | Rowboat, Horse |
| Terrain and islands | Rings or a Delaunay top (`@/lib/terrain`) over a lobed outline; bands built from the *same* ring points, so they meet without seams; underside tapers to an off-centre tip at y = 0 | MeadowIsland, SkyIslet |
| Cloth, runners, nets | `ribbon()` from `@/lib/cloth` | MarketTable |
| Moving parts | `useFrame` on an inner group, guarded by a `spin`-style boolean; clamp `dt` | WaterWheel, Bucket |

## 4. Check it offline (no browser needed)

The tools in [tools/preview/](tools/preview/) run from the repo root:

```sh
sh tools/preview/preview.sh ./src/models/structures/WatermillHouse.jsx mill '{"wheel":false}'
#   -> tools/preview/out/mill.png  (8 views: front, back, left, right, 3/4 front, 3/4 back, top, low 3/4)
#   prints: tris N  NaN n  size w h d  minY
node tools/preview/sweep.mjs ./src/models/structures/WatermillHouse.jsx
#   defaults, every number/int at min and max, booleans flipped, seed 99; flags NaN and minY < -0.005
npx vite build
```

Open the PNG and compare it with the reference **from the reference's own angle** (usually
the 3/4 front view), then check the views the reference never showed:

- **Back and top:** look for missing walls and holes.
- **Low 3/4 view:** look for floating parts and see-through seams.
- **Proportions against the anchor:** check that the door height to wall height ratio
  matches what you measured.

Fix, re-render, and repeat. A model is reported as ⚠️ needs review until the user has seen it
in the live viewer.

## 5. Pitfalls already paid for (details in LESSONS.md)

- **Jitter opens see-through seams:** wobble 0 across any joint (Wooden Chair).
- **Typed heights float:** settle piles, raycast onto surfaces and bake with a y clamp
  (Kindling, Spit Roast).
- **Rotation signs:** place leaning members by their end points (Lookout Tower).
- **NaN from `pow`/`sqrt`/`acos` of out-of-range inputs:** clamp to [0, 1] (Chopping Stump).
- **Limbs, ears and tails:** root them inside the body at a depth taken from the body
  profile (Horse).
- **Budgets:** count before you report. Cap a param's maximum rather than ship over budget
  (Fishing Net, Treasure Chest).
- **Visual checks:** never ship without looking at the 8-view sheet (Phase 1).

## 6. Checklist

- [ ] Inventory listed; reuse decided; ownership agreed with any other session
- [ ] Scale anchor and measured ratios written as constants with comments
- [ ] Hidden sides inferred and noted in the doc comment
- [ ] `meta` complete (name, category, tags including the sheet name, reference, params)
- [ ] `@/` imports only; geometry inside `useGeometry`
- [ ] 8-view render matches the reference angle; back, top and low views are clean
- [ ] Sweep shows no NaN, minY ≥ 0 and is within budget at the param extremes
- [ ] `npx vite build` passes
- [ ] Tracker row filled (by whoever owns the sheet's tracker section)
