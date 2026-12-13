# Model Creation Instructions

How to turn a reference image of **several low-poly objects** into separate React models
in this library. Follow the steps in order. Do not start building before the user has
confirmed the object list (Step 1).

Progress is recorded in [MODEL_TRACKER.md](MODEL_TRACKER.md). Update it after every model.

---

## Step 0: Receive the image

1. The user uploads an image (a "sheet") that shows several low-poly objects.
2. Give the sheet a short kebab-case name, e.g. `forest-pack`, `village-set-01`.
3. If the image file is on disk, copy it to `public/references/<sheet-name>.png`.
   If it exists only in the chat, ask the user to save it there so the viewer can show it.
4. If you can, crop each object to `public/references/<sheet-name>/<model-id>.png`
   (e.g. with a short Python/Pillow script). If you can't crop, every model from the sheet
   uses the full sheet as its reference.

## Step 1: List the objects (inventory)

Study the whole image and list **every** distinct object before writing any code.
Name objects by what they are, not by where they sit on the sheet.

Show the user this table:

| # | Name | Component | Category | Main shapes | Colours | Size |
|---|------|-----------|----------|-------------|---------|------|
| 1 | Oak Tree | `OakTree` | Nature | jittered icosphere canopy, 6-sided trunk | #4f8f3f, #7a4b2a | M |
| 2 | Wooden Barrel | `WoodenBarrel` | Props | 8-sided cylinder, 2 rings | #9a6435, #555 | S |
| … | | | | | | |

**Total objects found: N**

- **Name**: what users see in the gallery. **Component**: PascalCase file and component name.
  It must be unique across `src/models/**`; check the existing files first.
- **Category**: reuse a category already in the library if one fits. Otherwise pick a short,
  broad one (e.g. `Nature`, `Buildings`, `Props`, `Vehicles`, `Characters`, `Food`).
- **Size** (complexity): **S** = 1–4 parts, **M** = 5–12 parts, **L** = 13+ parts or
  detailed silhouettes.
- If the same object appears several times in different colours or sizes, list it **once**
  and turn the differences into params (colour, size, variant `select`).
- Mention anything unclear (hidden parts, objects that are hard to make out) below the table.

Then ask the user to confirm, rename, merge or drop items. **Wait for the reply.**

## Step 2: Plan the phases

Split the confirmed list into phases of **3–4 models** (fewer if they are all L):

- Phase 1 holds the simplest objects (S), so the shared palette and scale settle early.
- Keep related objects together (all trees, all buildings) so they share helpers and colours.
- Big or detailed objects (L) get a phase of their own, or share one with a single S object.

Show the plan, write it to `MODEL_TRACKER.md` (Step 5) and start Phase 1. You don't need to
wait for approval between phases unless the user has asked you to.

```
Phase 1 (3): Wooden Barrel, Crate, Rock Small
Phase 2 (3): Oak Tree, Pine Tall, Bush
Phase 3 (2): Windmill, Market Stall
```

## Step 3: Build a phase

For **each** model in the phase:

1. Copy `src/models/_Template.jsx` to `src/models/<category-folder>/<Component>.jsx`.
   Folder names are lower-case (`nature`, `buildings`, `props`, `vehicles`, …).
2. Fill in `meta`:
   ```js
   export const meta = {
     name: 'Oak Tree',
     category: 'Nature',
     tags: ['tree', 'forest', '<sheet-name>'],   // always tag the sheet name
     description: 'One sentence on the shape.',
     reference: '/references/<sheet-name>/oak-tree.png', // or the full sheet
     params: { ... },
   }
   ```
3. Build the shape following the **modelling rules** below.
4. Compare it with the reference in the viewer (Reference → Overlay on view) and adjust
   proportions and colours until the silhouette matches.

After the whole phase:

5. Run `npx vite build`. It must succeed with no errors.
6. If a browser is available, open `http://localhost:5173`, check that every new card renders,
   and check the browser console for errors.
7. Update `MODEL_TRACKER.md`.
8. Report the phase to the user (Step 6).

## Step 4: Modelling rules

**Geometry**
- Only low-segment primitives: `Box`, `Cylinder`/`Cone` (5–8 radial segments),
  `Icosahedron` (detail 0–1), `Octahedron`, `Sphere` (≤ 8×5), `Extrude` for custom profiles
  (roofs, signs, blades), `Lathe` (≤ 8 segments) for turned shapes such as pots and bottles.
- Use `jitter(geometry, amount, seed)` on organic shapes (foliage, rocks, terrain).
  Keep hard-surface objects (buildings, furniture, vehicles) straight-edged.
- Create every generated geometry inside `useGeometry(() => …, [deps])`, never directly in
  the render body.
- Triangle budget: **S ≤ 300, M ≤ 1,000, L ≤ 3,000**. The viewer shows the count.

**Materials and colour**
- Every mesh is a `<Part color=…>` (or uses `<Flat>`). Don't add textures or other materials.
- Take colours from the reference. Each meaningful colour becomes a `color` param.
- Use `material={{ emissive, emissiveIntensity }}` only for things that glow (lamps, crystals,
  fire).

**Scale and placement**
- The model stands on `y = 0`, centred on X/Z, with its front facing **+Z**.
- 1 unit ≈ 1 metre at game scale. Typical heights: barrel 0.8, person 1.7, tree 2–4,
  house 2.5–3.5. Keep objects from one sheet in scale with each other.

**Params**
- Offer **3–7 params**: main colours, one or two proportions (height, width, count),
  `boolean` for optional parts, `seed` whenever randomness is involved.
- Defaults must reproduce the reference exactly.
- Param types: `number`, `int`, `color`, `boolean`, `seed`, `select` (with `options`).

**Code**
- One model per file. The default export is the component and it spreads `...props` onto the
  root `<group>`.
- Reuse helpers from `src/lib/`. If two or more models need the same new helper, add it to
  `src/lib/` instead of copying it.

### Definition of done (per model)
- [ ] It appears in the gallery under the right category, with name, description and tags
- [ ] The default look matches the reference silhouette and colours
- [ ] It sits on the ground and faces +Z, at a scale consistent with the rest of its sheet
- [ ] It stays within its triangle budget
- [ ] Every param works without breaking the shape at its min and max values
- [ ] The build passes, with no console errors

## Step 5: Keep track of the count

`MODEL_TRACKER.md` is the single record of progress. After each model:

- Set its status: `⬜ todo` → `🔨 building` → `✅ done` (or `⚠️ needs review` / `❌ dropped`).
- Fill in the file path and triangle count.
- Update the counter line: `Built: X / Y` (dropped items don't count toward Y).
- Update the library total at the top (all models in `src/models/**` except `_Template`).

Each sheet gets its own section. Never delete finished sections.

## Step 6: Report to the user

After each phase, send a short update:

```
Phase 2 of 4 done: Oak Tree, Pine Tall, Bush
Progress: 6 / 11 models built (sheet: forest-pack) · library total: 11
Notes: Bush uses the same jitter seed style as Oak Tree; canopy colour exposed as a param.
Next: Phase 3: Windmill, Market Stall
```

When all phases are done, send a final summary: all models built, total count, anything
marked ⚠️, and a suggestion to push to the `dev_jason` branch.
