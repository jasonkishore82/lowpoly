# Low Poly Library

A React + three.js library of procedural low-poly models, with a gallery and an inspector.

```bash
npm install
npm run dev     # http://localhost:5173
npm run build
```

## Adding a model
1. Put the reference image in `public/references/` (optional).
2. Copy `src/models/_Template.jsx` to `src/models/<category>/<ModelName>.jsx`.
3. Fill in `meta` (name, category, tags, params, `reference: '/references/x.png'`) and build
   the shape from low-segment primitives with `<Part>`. Use `jitter()` for a faceted, organic look.

New files appear in the gallery automatically, with no registration step.
The Inspector generates its controls from `meta.params`.

### Param types
`number` / `int` (min, max, step), `color`, `boolean`, `seed`, `select` (options).

## Viewer features
Orbit, auto-rotate, wireframe, grid, backgrounds, reference overlay, triangle count,
`.glb` export, PNG screenshot and "Copy JSX".

## Layout
```
src/lib/geometry.js     seeded RNG, jitter(), useGeometry()
src/lib/materials.jsx   <Flat> material, <Part> mesh, wireframe context
src/lib/exporters.js    GLB / PNG export, tri counts
src/models/index.js     auto-discovering registry
src/models/**           one file per model
src/components/         Gallery, ModelViewer, Inspector
```
