# Low Poly Library

React + react-three-fiber library of procedural low-poly models (see README.md).

When the user uploads a reference image of low-poly objects, follow
[CREATION_INSTRUCTIONS.md](CREATION_INSTRUCTIONS.md): list the objects first and wait for
confirmation, then build them as separate models in phases, recording progress and counts in
[MODEL_TRACKER.md](MODEL_TRACKER.md).

Before building any model read [LESSONS.md](LESSONS.md). After every correction from the user,
append what went wrong and the rule that prevents it, so the same mistake is never repeated.

- Turnaround images the user drops into `references/` are renamed to
  `public/references/medieval-market/<model-id>.png`; track them in [REFERENCE_QUEUE.md](REFERENCE_QUEUE.md).
- Dev server: `npm run dev` (http://localhost:5173). Check with `npx vite build`.
- Models import helpers via the `@` alias (`@/lib/materials`), never relative `../lib` paths.
- Deploy: GitHub Pages via `.github/workflows/deploy.yml` on push; `VITE_BASE` sets the sub-path.
- Push to the `dev_jason` branch of github.com/jasonkishore82/lowpoly only when the user asks.
