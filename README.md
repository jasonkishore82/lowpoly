# Low Poly Library

A React + three.js library of procedural low-poly models, with a gallery and an inspector.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve dist/ locally
```

## Adding a model
1. Put the reference image in `public/references/` (optional).
2. Copy `src/models/_Template.jsx` to `src/models/<category>/<ModelName>.jsx`.
3. Fill in `meta` (name, category, tags, params, `reference: '/references/x.png'`) and build
   the shape from low-segment primitives with `<Part>`. Use `jitter()` for a faceted, organic look.
   Import helpers via the `@` alias (`@/lib/materials`), which works from any folder depth.

New files appear in the gallery automatically, with no registration step.
4. Run `npm run thumbs` to pre-render its gallery picture into `src/assets/thumbs/` and commit
   the result. Only models whose source (or anything they import) changed are rendered again;
   `npm run thumbs -- --all` redoes every one. `npm run build` runs it first anyway.
The Inspector generates its controls from `meta.params`. A model that throws during render
shows an error card instead of breaking the page.

### Param types
`number` / `int` (min, max, step), `color`, `boolean`, `seed`, `select` (options).

## Viewer features
Orbit, auto-rotate, wireframe, grid, backgrounds, reference overlay, triangle count,
`.glb` export, PNG screenshot and "Copy JSX".

## Performance design
- Gallery cards are still images, pre-rendered at build time by `tools/thumbs/render.mjs`
  (headless Chrome + the gallery's own offscreen renderer in `src/lib/snapshots.jsx`) and
  shipped as hashed .webp files. A model without a picture is rendered once in the browser
  instead; the dev server always renders live so edits show immediately. The same offscreen
  renderer builds a model on demand for each card's .glb download button.
- The viewer is code-split and loaded on first open. `three`, the react-three stack and React
  ship as separate long-cached chunks, so adding a model only changes the small app chunk.
- The viewer renders one frame on demand for screenshots instead of preserving the drawing
  buffer every frame.
- Routing is hash-based, so the app works on any static host with no rewrite rules.
  Routes: `#/`, `#/library`, `#/library/<Category>`, `#/model/<id>`.

## Deploying
The site is a static build. `VITE_BASE` sets the public path (default `/`).

**GitHub Pages (automatic):** `.github/workflows/deploy.yml` builds and publishes on every push to
`main` or `deploy`. One-time setup: repository *Settings → Pages → Build and deployment →
Source: GitHub Actions*. The site then lives at `https://<user>.github.io/lowpoly/`.

**Any other static host** (Netlify, Vercel, Cloudflare Pages, S3): build command `npm run build`,
publish directory `dist`. Leave `VITE_BASE` unset when serving from the domain root.

## Layout
```
src/lib/geometry.js       seeded RNG, jitter(), useGeometry()
src/lib/materials.jsx     <Flat> material, <Part> mesh, wireframe context
src/lib/exporters.js      GLB / PNG export, tri counts
src/lib/hooks.js          useHash(), useInView()
src/lib/ErrorBoundary.jsx per-model render error isolation
src/models/index.js       auto-discovering registry (ids, search text, base-path-aware refs)
src/models/**             one file per model
src/components/           Gallery, ModelViewer (lazy), Inspector, Landing
src/lib/routes.js         libraryHref()
src/lib/snapshots.jsx     offscreen thumbnail renderer and card .glb download
src/assets/thumbs/        pre-rendered gallery pictures + manifest.json (source hashes)
tools/thumbs/             `npm run thumbs`: build-time thumbnail renderer
src/styles.css            soft-UI theme: tokens (--raise*, --inset*) for light and dark
.github/workflows/        GitHub Pages deploy
```
