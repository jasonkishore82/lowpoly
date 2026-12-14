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

Then ask the user to confirm, rename, merge or drop items. **Wait for the reply.** After the
reply, go straight to Step 1b: the user always gets image prompts before any building.

## Step 1b: Hand over image-generation prompts (turnaround sheets): ALWAYS, before every phase

A single sheet shows each object from one angle only. Hidden sides have to be guessed.
So the user generates a clean multi-angle product shot per model, and you build from that.
**This step is mandatory and repeats before every phase.** Never start building a phase
before the prompts for it have been handed over and the user has replied.

> **Current format:** write prompts by [IMAGE_PROMPT_GUIDE.md](IMAGE_PROMPT_GUIDE.md)
> (8 views, 4x2 grid, 2:1, saved as `prompts-8view.json`). The 4-view template below is the
> older format, kept for reference.

1. Right after the user confirms the list, write all prompts to
   `public/references/<sheet-name>/prompts.json` (an array, one entry per model, in phase
   order).
2. Before **each** phase (including Phase 1), show the prompts for that phase in chat as a
   JSON code block: `model_id`, `save_as`, `prompt`, `negative`, `aspect_ratio` per model.
3. Ask the user to generate the images and save each one as
   `public/references/<sheet-name>/<model-id>.png` (the `model-id` is the kebab-case
   component name, e.g. `open-crate.png`). **Wait for the reply.**
4. Build the phase only when the user says the images are saved (check that the files
   exist), or when the user explicitly says to skip the images for this phase.
5. If the image exists, set `meta.reference` to it and compare the model with every view.
   Otherwise, fall back to the full sheet.

Use this template. Fill `subject` from the inventory row (shapes and colours), keep the rest
as it is so every sheet in the library looks the same:

```json
{
  "model_id": "open-crate",
  "prompt": "Product turnaround sheet of a single low-poly 3D model: <subject>. Four views of the same object arranged in a 2x2 grid, each clearly separated: front view, left side view, back view, top-down view (labelled). Faceted flat-shaded low-poly style, hard edges, no textures, solid colours only: <colours>. Plain light-grey studio background, soft even lighting, no shadows on the ground, no other objects, no text except the view labels.",
  "subject": "<one sentence: what it is, its main parts and proportions, as seen on the sheet>",
  "colours": ["#9a6a48 wood", "#6fb24a cabbage"],
  "style": "low-poly, flat shading, faceted, game asset, isometric-friendly",
  "views": ["front", "left side", "back", "top"],
  "layout": "2x2 grid, equal cell size, object centred and same scale in every cell",
  "background": "plain light grey #e6e6e6, no gradient",
  "lighting": "soft studio, slight key light from top-left, no cast shadows",
  "negative": "textures, text other than labels, extra props, people, blur, realistic materials, dramatic lighting, perspective distortion",
  "aspect_ratio": "1:1",
  "reference_image": "public/references/<sheet-name>.png (crop or note: the object at <position on sheet>)"
}
```

Rules for the prompts:
- One object per prompt. Variants (colour, contents, broken/straight) are covered by the
  default variant only; the params handle the rest.
- Name every visible part so the generator does not invent new ones.
- The `reference_image` field tells the user which part of the original sheet to attach or
  crop if their generator accepts an image input.

## Step 2: Plan the phases

Split the confirmed list into phases of **3–4 models** (fewer if they are all L):

- Phase 1 holds the simplest objects (S), so the shared palette and scale settle early.
- Keep related objects together (all trees, all buildings) so they share helpers and colours.
- Big or detailed objects (L) get a phase of their own, or share one with a single S object.

Show the plan, write it to `MODEL_TRACKER.md` (Step 5), then hand over the Phase 1 prompts
(Step 1b) and wait for the images. Every phase starts the same way: prompts first, images,
then build.

```
Phase 1 (3): Wooden Barrel, Crate, Rock Small
Phase 2 (3): Oak Tree, Pine Tall, Bush
Phase 3 (2): Windmill, Market Stall
```

## Step 3: Build a phase

First read [LESSONS.md](LESSONS.md) and apply every rule in it. Then, for **each** model in
the phase:

1. Copy `src/models/_Template.jsx` to `src/models/<category-folder>/<Component>.jsx`.
   Folder names are lower-case (`nature`, `buildings`, `props`, `vehicles`, …).
2. Fill in `meta`:
   ```js
   export const meta = {
     name: 'Oak Tree',
     category: 'Nature',
     tags: ['tree', 'forest', '<sheet-name>'],   // always tag the sheet name
     description: 'One sentence on the shape.',
     reference: '/references/<sheet-name>/oak-tree.png', // turnaround from Step 1b, else the full sheet
     params: { ... },
   }
   ```
3. Build the shape following the **modelling rules** below.
4. Compare it with the reference in the viewer (Reference → Overlay on view) and adjust
   proportions and colours until the silhouette matches. With a turnaround sheet, check the
   front, side, back and top views one by one.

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
- Import helpers with the `@` alias (`@/lib/materials`, `@/lib/geometry`); it works from any
  folder depth. If two or more models need the same new helper, add it to
  `src/lib/` instead of copying it.

### Definition of done (per model)
- [ ] Someone has looked at it (you in the browser, or the user from a screenshot)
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

If the user corrected anything in this phase, add an entry to [LESSONS.md](LESSONS.md)
before reporting: what went wrong and the rule that prevents it.

After each phase, send a short update:

```
Phase 2 of 4 done: Oak Tree, Pine Tall, Bush
Progress: 6 / 11 models built (sheet: forest-pack) · library total: 11
Notes: Bush uses the same jitter seed style as Oak Tree; canopy colour exposed as a param.
Next: Phase 3: Windmill, Market Stall. Prompts below; save the images and tell me.
```

Follow the report immediately with the Step 1b prompts for the next phase.

When all phases are done, send a final summary: all models built, total count, anything
marked ⚠️, and a suggestion to push to the `dev_jason` branch.
