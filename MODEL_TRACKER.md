# Model Tracker

Progress log for models built from reference sheets.
Workflow: [CREATION_INSTRUCTIONS.md](CREATION_INSTRUCTIONS.md).

**Library total: 3 models** (excluding `_Template`)

Status key: ⬜ todo · 🔨 building · ✅ done · ⚠️ needs review · ❌ dropped

---


## Sheet: medieval-market
Reference: `public/references/medieval-market.png` · Received: 2026-12-13 · Pack: [MODEL_PACK_1.md](MODEL_PACK_1.md)

**Built: 3 / 24**

### Phase plan
- Phase 1 (4): Barrel, Crate, Open Crate, Water Bucket (Crate ✅, Open Crate ✅ rebuilt from its turnaround image; Barrel and Bucket were removed on 2026-12-13 and are back to todo)
- Phase 2 (4): Clay Pot, Broken Pot, Storage Pot, Treasure Chest (chest ✅, built from its turnaround image)
- Phase 3 (4): Fence, Ladder, Signpost, Wooden Stairs
- Phase 4 (5): Hay Bale, Hollow Log, Firewood Bundle, Chopping Stump, Kindling
- Phase 5 (4): Campfire, Log Pile, Barrel Stack, Hide Drying Rack
- Phase 6 (1): Spit Roast
- Phase 7 (1): Plank-Roof Stall
- Phase 8 (1): Awning Market Stall

| # | Name | Component | Category | Phase | Status | File | Tris |
|---|------|-----------|----------|-------|--------|------|------|
| 8 | Barrel | `Barrel` | Containers | 1 | ⬜ todo |  |  |
| 10 | Crate | `Crate` | Containers | 1 | ✅ done | `src/models/containers/Crate.jsx` | 252 |
| 11 | Open Crate | `OpenCrate` | Containers | 1 | ✅ done | `src/models/containers/OpenCrate.jsx` | 156 (empty) · 476 (fish, M budget) · 276 (cabbages) |
| 16 | Water Bucket | `Bucket` | Containers | 1 | ⬜ todo |  |  |
| 13 | Clay Pot | `ClayPot` | Containers | 2 | ⬜ todo |  |  |
| 14 | Broken Pot | `BrokenPot` | Containers | 2 | ⬜ todo |  |  |
| 15 | Filled Storage Pot | `StoragePot` | Containers | 2 | ⬜ todo |  |  |
| 12 | Treasure Chest | `TreasureChest` | Containers | 2 | ✅ done | `src/models/containers/TreasureChest.jsx` | 880 |
| 6 | Fence Section | `Fence` | Structures | 3 | ⬜ todo |  |  |
| 4 | Wooden Ladder | `Ladder` | Structures | 3 | ⬜ todo |  |  |
| 7 | Signpost | `Signpost` | Structures | 3 | ⬜ todo |  |  |
| 5 | Wooden Stairs | `WoodenStairs` | Structures | 3 | ⬜ todo |  |  |
| 18 | Hay Bale | `HayBale` | Props | 4 | ⬜ todo |  |  |
| 21 | Hollow Log | `HollowLog` | Props | 4 | ⬜ todo |  |  |
| 22 | Firewood Bundle | `Firewood` | Props | 4 | ⬜ todo |  |  |
| 23 | Chopping Stump | `ChoppingStump` | Props | 4 | ⬜ todo |  |  |
| 24 | Kindling Sticks | `Kindling` | Props | 4 | ⬜ todo |  |  |
| 20 | Campfire | `Campfire` | Props | 5 | ⬜ todo |  |  |
| 19 | Log Pile | `LogPile` | Props | 5 | ⬜ todo |  |  |
| 9 | Barrel Stack | `BarrelStack` | Containers | 5 | ⬜ todo |  |  |
| 3 | Hide Drying Rack | `HideRack` | Structures | 5 | ⬜ todo |  |  |
| 17 | Spit Roast | `SpitRoast` | Props | 6 | ⬜ todo |  |  |
| 2 | Plank-Roof Stall | `PlankStall` | Structures | 7 | ⬜ todo |  |  |
| 1 | Awning Market Stall | `MarketStall` | Structures | 8 | ⬜ todo |  |  |

Notes:
- Phase 1 verified by `npx vite build` and a node triangle count. The browser extension was not connected, so the gallery render was not checked visually.

<!-- Copy this block for each new reference sheet -->
<!--
## Sheet: <sheet-name>
Reference: `public/references/<sheet-name>.png` · Received: YYYY-MM-DD

**Built: 0 / N**

### Phase plan
- Phase 1 (n): …
- Phase 2 (n): …

| # | Name | Component | Category | Phase | Status | File | Tris |
|---|------|-----------|----------|-------|--------|------|------|
| 1 |  |  |  | 1 | ⬜ todo |  |  |
-->
