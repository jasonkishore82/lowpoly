# Lessons Log

Shortcomings and mistakes from past work, with the rule that prevents a repeat.
**Read this before building any model. Append an entry after every correction from the
user.** Newest at the top. Never delete entries; mark one `(fixed in code)` if a helper or
rule now prevents it.

Format: date · model or area · what went wrong · rule.

---

## 2026-12-16 · Broken Pot · shards stood upright through the ground, fragment floated
- **What went wrong:** the loose shards and the big neck fragment were placed with typed
  positions and Euler rotations. The rotations stood the shards on edge, half below y = 0, and
  the fragment both pierced the ground and floated. The model shipped like that because the
  sweep's minY warning (-0.10 to -0.19) was not acted on before committing.
- **Rule:** anything lying loose (shards, fragments, dropped tools) is laid by a helper:
  turn the piece's outer face (the middle of its arc) to face down, add yaw and a small tilt,
  bake to world space, then translate so its lowest point touches y = 0 and clamp y >= 0.
  Never type a resting height or a lying rotation. A sweep minY below -0.005 blocks the
  commit; fix it first.

## 2026-12-13 · Lookout Tower, Dock Platform, Hand Cart · leaning members tilted the wrong way
- **What went wrong:** ladder rails, step stringers and rest legs were rotated about X by a
  positive angle. That tips a box's top toward +Z, so the rails stood with their foot under
  the deck and their top in the air while the rungs ran the other way.
- **Rule:** for a member standing along Y, `rotation.x = -angle` moves its **foot** toward
  +Z (front) and `+angle` moves its **top** toward +Z. Decide which end moves, then set the
  sign. Place the member's centre at the midpoint of its two end points and check that both
  ends land where the connecting parts (rungs, treads, deck edge) are.

## 2026-12-13 · Wooden Chair · see-through seam between the seat planks
- **What went wrong:** the two seat planks were built with `board()`, which jittered every
  short side, including the edges where the planks meet. The edges wandered apart and
  opened a gap you could see the floor through.
- **Rule:** never jitter a face that butts against another part. Pass `board()` a per-axis
  `wobble` with 0 across the joint (`wobble: [0, 0.05, 0]`) and size the parts to meet.
  Gaps between planks must be deliberate and set by a constant, never left to random jitter.

## 2026-12-13 · Kindling · sticks floating above the pile
- **What went wrong:** each stick's end heights were typed in by eye from the front and
  side views. Without a check that anything held them up, the raised sticks hovered over
  the ones below with visible gaps, and some cap corners poked into the ground.
- **Rule:** stacked or piled loose parts (sticks, logs, stones, sacks) are **placed by a
  settling pass**, never by typed heights. Drop each part in order onto the ground and the
  parts already placed, and let it rest on its two lowest supports with its centre between
  them. Overlap contacts by ~10% of the thickness so jitter can't open hairline gaps, and
  bake the parts to world space and clamp to y >= 0 so nothing pierces the ground. Check
  side views for daylight under every raised part.

## 2026-12-13 · Horse · tail buried in the rump looked like a black crack
- **What went wrong:** the tail path started inside the body and ran down through the rump,
  so only a thin dark edge of it poked out of the brown surface. Seen from behind it read as
  a black slit in the rump, not a tail.
- **Rule:** an appendage (tail, ear, branch stub, handle) has its root **just inside** the
  surface and every other section **clear outside** it. Check the join against the reference
  view that shows it best (here the back view), and look at the model from behind and below,
  not only from the default angle.

## 2026-12-13 · Reference watchdog · overwrote a reference on its first run
- **What went wrong:** the drop-folder watchdog renamed files by keyword and used
  `rename` onto `<id>.png` without checking for an existing file. A plank-roof stall sheet
  named "Market stall" landed on top of the awning stall sheet, which was lost.
- **Rule:** automation that moves user files must **never overwrite**: on a name clash keep
  the new file under a suffix and flag it for a human. Test a watcher against an empty
  folder first, because it processes whatever is already there the moment it starts.

## 2026-12-13 · Wooden Stairs · side boards floated at the back and rocked at the front
- **What went wrong:** the side-board profile was drawn as one curve from the top-back corner
  down to the front foot. Its back end stopped 0.6 units above the ground, and the front
  touched the ground at a single curved point, so the stairs did not sit.
- **Rule:** every piece that carries a model must have a **flat face on y = 0**, and a
  profile's two ends must be checked separately. Draw feet and legs as explicit flat
  segments first, then cut decorative curves between them. Compare against the reference's
  back and side views, which show what reaches the ground.

## 2026-12-13 · Water Bucket · "water physics" was a sine wobble on a 13-vertex fan
- **What went wrong:** the first pass moved the vertices of a plain 12-segment circle with
  sine functions. A fan has no interior vertices, so any displacement folds the disc into two
  flat halves; it read as two semicircles, not water.
- **Rule:** a surface that must deform needs interior vertices (rings or a grid), and
  "physics" means a simulation (wave equation / springs driven by real motion of the
  object), not a canned animation. Spend the triangles on the surface and say so if it
  moves the model up a budget class.

## 2026-12-13 · Water Bucket · handle did not pass through the ear staves
- **What went wrong:** the stave ring was rotated by half a step for looks, so the two
  "ear" staves (indices 3 and 9) ended up at 105° and 285° while the handle was built in the
  X axis plane. The ears were also plain thin boxes, not the wider pointed planks in the
  reference, and the handle ends hung outside them.
- **Rule:** parts that must meet (handle through ears, lid on rim, axle through wheels) derive
  their positions from the **same** constants; never add a cosmetic offset to one of them.
  Before reporting, check the **top view** of the reference against the model: anything that
  should be collinear or coaxial must be so in code.
- **Also:** flat planks arranged on a cone left see-through gaps. Size repeated planks from
  the **largest** chord they must cover and overlap them a few percent; never subtract a
  "gap" from the width unless a liner wall sits behind them.

## 2026-12-13 · Open Crate · fish looked like flat hexagonal slabs
- **What went wrong:** fish bodies were a 6x3 sphere scaled long; with so few segments the
  result was a flat prism, not a fish. The tail fin was offset in the wrong direction after
  `rotateY`, so it floated detached behind the crate, and the fish were longer than the crate.
- **Rule:** organic shapes with a silhouette (fish, bottles, animals) get a **lathe profile or a
  custom shape**, never a stretched low-segment sphere. After any `rotate*()` on a geometry,
  work out where the extrusion ends up and `translate` to centre it. Contents must fit inside
  their container at default params.

## 2026-12-13 · Treasure Chest · over the triangle budget on the first pass
- **What went wrong:** 16 six-sided rivets cost 384 triangles and pushed the model to 1,008
  (M budget is 1,000).
- **Rule:** estimate the triangle count **before** writing the file; anything repeated 8+ times
  (rivets, rungs, slats) uses the cheapest primitive (4-sided cylinder, box).

## 2026-12-13 · Phase 1 · models shipped without a visual check
- **What went wrong:** Barrel, Open Crate and Bucket were reported as done after only a build
  and a triangle count. The browser extension was disconnected, so nobody looked at them. The
  user removed all three.
- **Rule:** a model is not done until someone has looked at it. If the browser is not
  available, say so plainly, ask the user for a screenshot of the card, and do not move to
  the next model or phase until the look is confirmed.

## 2026-12-13 · Phase 2 · started building before handing over the image prompts
- **What went wrong:** began cropping the sheet and modelling pots before giving the user the
  turnaround prompts; the user had to interrupt.
- **Rule:** Step 1b in [CREATION_INSTRUCTIONS.md](CREATION_INSTRUCTIONS.md) is mandatory
  before every phase and every single-model request: prompt first, wait, then build.

## 2026-12-13 · Project rules · missed a CLAUDE.md change made during the session
- **What went wrong:** new models used relative `../../lib` imports after CLAUDE.md had been
  updated (outside this session) to require the `@/lib` alias.
- **Rule:** when `git status` shows files changed that you did not touch, diff CLAUDE.md,
  the template and the instructions before writing the next file.

## 2026-12-13 · Open Crate (first version) · tails and proportions guessed from one angle
- **What went wrong:** built from the crowded sheet, so hidden sides and proportions were
  guesses.
- **Rule:** build from the per-model turnaround image whenever the user provides one, and
  check front, side, back and top views one by one against it.

## 2026-12-13 · Spit Roast · pig legs floating
**What went wrong:** the pig's legs were boxes placed at a hand-typed height under a jittered, faceted, elliptical body. At their z offset the underside was higher than the leg tops, so each leg hung below the body with a visible gap and flat end cap, and the tilt swung the cap further into view.
**Rule:** a limb or any part joined to a curved body is pivoted at its root (geometry translated so the joint is at the origin) and the root is placed *inside* the body, at a depth derived from the body's own profile at that point, never typed by hand. Rotate about that buried pivot so tilting cannot pull the joint out.

## 2026-12-13 · Chopping Stump · blank viewer (NaN geometry)
**What went wrong:** the root taper used `Math.pow(1 - t, 1.4)` with `t = x / len`. Floating-point rounding put the tip slightly past `len`, so `1 - t` was a tiny negative and `pow` returned NaN for about half the roots. One NaN vertex made the bounds NaN, the camera framed to NaN and the whole canvas (grid too) went blank, while the tri count still showed.
**Rule:** clamp every normalised parameter to [0, 1] before `pow`, `sqrt`, `acos` or `log`. After building a model, check every geometry's position array for NaN (not just that it renders without throwing).

## 2026-12-13 · Horse · gaps at leg tops, rump shards, floating ears
**What went wrong:** the Spit Roast rule was applied to the centre line only. Leg tops sat 7 px inside the body's *centre-line* underside, but the legs are offset sideways where the elliptical body is higher, so their flat tops showed as seams. Ears were placed at the poll's centre-line height while the head surface drops away to the sides, so they floated. The smallest rear ring was jittered and capped with a long tip, which made shards on the rump; one mane blade overshot backwards into a spike.
**Rule:** for lofted creatures, start every limb with an extra section deep inside the body (near the body's centre height at that point), and stand ears, horns and antlers on actual ring points of the head, sunk 15-20% towards the ring centre. Never jitter end rings, and keep end-cap tips short (≤ 0.15). Check close-ups from below and behind, not just the side silhouette.

## 2026-12-17 · All new models · reuse existing components
**What went wrong:** nothing was built wrong yet. The user asked that every new model copy and reuse components that already exist, instead of rebuilding them.
**Rule:** before writing new geometry, check the model's **Reuses** note in [ASSET_IDEAS.md](ASSET_IDEAS.md), the helpers in `src/lib/` and the models in `src/models/`. Import an existing model or helper with the `@` alias (as `HandCart` does with `Crate` and `Barrel`) rather than copying its code. If the part needed is buried inside another model, export it or move it into `src/lib/` first, make both models use it, and check that the original model still looks the same.
