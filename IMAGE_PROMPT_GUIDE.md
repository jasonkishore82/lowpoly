# Image Prompt Guide (JSON turnaround prompts)

How to write the JSON prompts that the user pastes into an image generator to get a
**turnaround sheet** for one model. A model is built from that sheet, so a vague prompt
makes a vague model. Follow this guide every time
[CREATION_INSTRUCTIONS.md](CREATION_INSTRUCTIONS.md) Step 1b asks for prompts.

The live example of the current format is
[prompts-8view.json](public/references/medieval-market/prompts-8view.json).

---

## 1. Where prompts live

| What | Where |
|------|-------|
| All prompts for a sheet | `public/references/<sheet-name>/prompts-8view.json` (a JSON array, phase order) |
| The generated image | `public/references/<sheet-name>/<model-id>.png` (the `save_as` field) |
| Status of each image | [REFERENCE_QUEUE.md](REFERENCE_QUEUE.md) |

Before each phase, show only that phase's entries in chat as a ```json block and wait for
the user to say the images are saved.

## 2. The entry format

One object per model. Every field is required unless marked optional.

```json
{
  "order": 1,
  "model_id": "hay-bale",
  "phase": 4,
  "save_as": "public/references/medieval-market/hay-bale.png",
  "subject": "a large round hay bale: a short fat cylinder with jittered faceted sides, standing upright like a drum",
  "colours": ["#e8df8e pale straw"],
  "views": [
    "front view",
    "back view",
    "left side view",
    "right side view",
    "front-left three-quarter view",
    "back-right three-quarter view",
    "top-down view",
    "low front three-quarter view"
  ],
  "layout": "4x2 grid",
  "aspect_ratio": "2:1",
  "prompt": "Product turnaround sheet of a single low-poly 3D model: <subject>. Eight views ... solid colours only: <colours>. ...",
  "negative": "textures, text other than labels, extra props, people, blur, realistic materials, dramatic lighting, perspective distortion, cast shadows, cropped object",
  "reference_image": "public/references/medieval-market.png: the bale at the far left of the second row (optional)"
}
```

| Field | Rule |
|-------|------|
| `order` | Position in the whole list, 1, 2, 3 … Never reuse a number. |
| `model_id` | Kebab-case of the component name (`OpenCrate` → `open-crate`). Must match the file name. |
| `phase` | The build phase from MODEL_TRACKER.md. |
| `save_as` | Exactly `public/references/<sheet-name>/<model-id>.png`. |
| `subject` | One sentence; see section 3. It is pasted verbatim into `prompt`. |
| `colours` | `"#hex name"` strings, one per meaningful colour. Same hexes as the model's default params. |
| `views` | The fixed list of 8 above, in that order. Do not change it per model. |
| `layout` / `aspect_ratio` | `"4x2 grid"` / `"2:1"`. Large or tall objects still use these; the object is scaled to fit. |
| `prompt` | The full text the user pastes. Built from the fixed template in section 4. |
| `negative` | For generators with a negative-prompt box. Add model-specific items (see section 5). |
| `reference_image` | Optional. Which crop of the original sheet to attach, for generators that take an image. |

## 3. Writing the `subject`

The subject is the only part that changes between models, and it decides what gets built.

**Formula:** `a <size word> <object>: <main body shape>, <each attached part with its count and
position>, <pose or orientation>.`

Do:
- **Count every repeated part**: "four split logs", "three iron bands", "five rungs". The
  generator invents parts you leave unnamed, and leaves out parts you don't count.
- **Name shapes in modelling terms**: "7-sided tube", "short fat cylinder", "flat cut top",
  "pointed planks", "lathe-turned body with a narrow neck". These map straight onto the
  primitives in Step 4 of CREATION_INSTRUCTIONS.
- **Say how parts connect**: "handle passes through the two tall ear staves", "legs set into
  the underside", "lid resting on the rim". Joints are where past models broke
  (see LESSONS: Water Bucket, Spit Roast, Horse).
- **Say what touches the ground**: "stands on four flat feet", "lies on its side, resting on
  two logs". Ground contact is the most common thing a sheet hides (see LESSONS: Wooden
  Stairs, Kindling).
- **Say which way leaning parts lean**: "ladder leaning against the front edge, foot forward
  of the deck" (see LESSONS: Lookout Tower).
- **Give rough proportions** when they matter: "about twice as long as it is tall",
  "roof overhangs the counter by a third".
- **Pick one variant**: the default one. Colour and contents variants come from params, not
  from separate images.

Don't:
- Mention the scene, story or mood ("in a busy market at dusk").
- Describe more than one object, unless it is part of the model (a log leaning on a stump is
  part of the Chopping Stump).
- Use texture words ("wood grain", "rusty", "weathered"); they add surface detail the model
  can't have. Use a second colour instead ("#d9916e lighter cut face").

| Weak | Strong |
|------|--------|
| "a wooden bucket" | "a wooden bucket: 12 tapered staves wider at the top, two iron bands, two taller pointed ear staves opposite each other, a rope handle passing through holes in the ears" |
| "a pile of logs" | "a pile of six round logs, three on the ground, two resting in the gaps above, one on top, all ends cut flat and lighter in colour" |
| "a market stall" | "a market stall: a plank counter on four square posts, two taller back posts carrying a sloped plank roof that overhangs the front, an empty shelf under the counter" |

## 4. The fixed prompt template

Copy this and fill only the two `<…>` slots. Keep every other word, so all sheets in the
library come out with the same style, background and layout.

```text
Product turnaround sheet of a single low-poly 3D model: <subject>. Eight views of the same object arranged in a 4x2 grid, each clearly separated and labelled: front view, back view, left side view, right side view, front-left three-quarter view, back-right three-quarter view, top-down view, low front three-quarter view. The object is centred and at the same scale in every cell. Faceted flat-shaded low-poly style, hard edges, no textures, solid colours only: <colours joined with ", ">. Plain light-grey studio background, soft even lighting, no shadows on the ground, no other objects, no text except the view labels.
```

Why each part is there:
- **"single … model"** and **"no other objects"**: one model per image, nothing to separate.
- **Eight views, same scale**: hidden sides (back, underside edges, top) are where guesses
  went wrong; same scale lets the viewer overlay compare proportions.
- **"labelled"**: so front/left/right can't be confused when building with front = +Z.
- **"flat-shaded, solid colours only" + hex list**: colours can be read straight off the image
  into params.
- **"no shadows on the ground"**: a cast shadow hides where the object really touches y = 0.

## 5. The `negative` field

Start from the base list and add anything this model tends to grow by mistake:

```text
textures, text other than labels, extra props, people, blur, realistic materials, dramatic lighting, perspective distortion, cast shadows, cropped object
```

Examples of additions: `"lid"` for an open crate, `"fire, smoke"` for an unlit campfire,
`"wheels"` for a sledge, `"ground plane, grass"` for anything natural.

If the generator has no negative-prompt box, the user can ignore this field; the template
already says the most important "no" items.

## 6. Checklist before handing prompts over

- [ ] `model_id` matches the component name, and `save_as` uses it.
- [ ] Every visible part is named and every repeated part is counted.
- [ ] The subject says what touches the ground and how parts join.
- [ ] Hex colours match the planned default params.
- [ ] `prompt` is the template word for word, with only the subject and colours filled in.
- [ ] The file is valid JSON (`python -c "import json;json.load(open('<file>'))"`).
- [ ] The phase's entries are shown in chat as one ```json block, then **wait** for images.
- [ ] REFERENCE_QUEUE.md has a row per model with status `waiting for image`.

## 7. When an image comes back wrong

Ask for a regenerate (don't build from it) if:
- Views show different objects (part counts or colours change between cells).
- Fewer than 8 cells, missing labels, or the object is cropped.
- Strong perspective, cast shadows or textures make shapes unreadable.

To fix it, tighten the `subject` (add the count or connection the generator got wrong) or add
the stray item to `negative`, update the entry in the JSON file, and hand the single entry
over again. If a fix to a prompt came from a user correction, add it to
[LESSONS.md](LESSONS.md).
