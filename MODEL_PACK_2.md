# Model Pack 2: Countryside

- **Sheet:** `countryside` (5 sheets)
- **References:** [sheet 1](public/references/countryside-1.png) · [sheet 2](public/references/countryside-2.png) · [sheet 3](public/references/countryside-3.png) · [sheet 4](public/references/countryside-4.png) · [sheet 5](public/references/countryside-5.png)
- **Received:** 2026-12-13
- **Status:** building · 19 / 41 built ahead of phase order from their turnarounds: Horse, Waterfall Rock, Wooden Chair, Plank Bench, Market Table, Fishing Table, Fishing Net, Dock Lantern, Mooring Post, Hand Cart, Rail Cart, Dock Platform, Pier, Lookout Tower, Rope Bridge, Rock Ridge, Dead Brush, Rowboat, Fir Tree
- **Workflow:** [CREATION_INSTRUCTIONS.md](CREATION_INSTRUCTIONS.md) · Progress: [MODEL_TRACKER.md](MODEL_TRACKER.md) · Prompts: [prompts-8view.json](public/references/countryside/prompts-8view.json)

Sheets: 1 forest wildlife and rocks · 2 farm animals and rocks · 3 docks, bridge and broadleaf trees · 4 mountains, pines and pebbles · 5 carts, boats, bushes and small props.

Where an object appears several times in different colours, shapes or poses, it is listed once and the difference is a setting (param).

**Total objects: 41** (S: 17 · M: 13 · L: 11)

## Nature

| # | Name | Component | Main shapes | Settings (variants seen in the sheets) | Sheet | Size |
|---|------|-----------|-------------|------------------|-------|------|
| 1 | Pine Tree | `PineTree` | 6-sided trunk; tiers of separate drooping needle blades narrowing to a point | Height, tier count, shade (light / mid / dark), slim or full | 1-5 | M |
| 2 | Fir Tree | `FirTree` | 3-4 solid faceted cones stacked, short trunk | Height, tiers, shade | 1-4 | S |
| 3 | Poplar Tree | `PoplarTree` | Tall narrow jittered foliage column on a short trunk | Height, colour (yellow-green poplar / green cypress) | 2, 4 | S |
| 4 | Broadleaf Tree | `BroadleafTree` | Forked trunk; canopy of 3-6 jittered faceted clumps | Canopy shape (round / wide / tall / layered / dense), size, seed | 3 | M |
| 5 | Dead Tree | `DeadTree` | Bare trunk with thin branching twigs | Size, branch count, seed | 3 | S |
| 6 | Broken Trunk | `BrokenTrunk` | Snapped trunk with jagged top and flared roots | Height (stub / tall), seed | 3 | S |
| 7 | Bush | `Bush` | Jittered faceted ball or spiky mound | Colour (green / autumn yellow / orange), shape (round / spiky), berries on/off | 5 | S |
| 8 | Grass Tuft | `GrassTuft` | Fan of thin pointed blades | Blade count, height, colour | 5 | S |
| 9 | Leafy Plant | `LeafyPlant` | Rosette of 4-6 broad flat leaves | Leaf count, size, colour | 5 | S |
| 10 | Rock Scatter | `RockScatter` | 3-7 small faceted pebbles | Count, colour (grey / snow white), grass tufts on/off, seed | 1, 2, 4, 5 | S |
| 11 | Boulder Cluster | `BoulderCluster` | 2-5 big blocky boulders with chips at the foot | Count, one cool-tinted boulder, colour, seed | 2, 4 | L |
| 12 | Stone Slabs | `StoneSlabs` | Two thick flat chamfered slabs stacked offset | Layers (1-3), colour | 2 | S |
| 13 | Rock Ledge | `RockLedge` | Long flat slab with chipped edges | Raised (stepped block on top) / low (flat with cracks) | 1, 2 | M |
| 14 | Boulder Outcrop | `BoulderOutcrop` | Big rounded jittered mass with a stepped crown | Size, seed | 1 | M |
| 15 | Rock Pillar | `RockPillar` | Tall cracked block, smaller block beside it, lower step | Height, seed | 1, 2 | M |
| 16 | Stepped Pedestal | `RockPedestal` | Cracked cube on a wide flat slab with a lower step | Size | 1 | M |
| 17 | Rune Stone | `RuneStone` | Tall faceted standing stone with a carved spiral | Carving on/off, height | 5 | S |
| 18 | Stone Wall Ruin | `StoneWall` | Rows of pale bricks, stepped broken top | Length, rows, seed | 5 | S |
| 19 | Rock Plateau | `RockPlateau` | Wide flat-topped craggy mass with steep sides | Size, seed | 4 | L |
| 20 | Mountain Spire | `MountainSpire` | Tall jagged peak on a broad craggy base | Height, seed | 4 | L |
| 21 | Rock Ridge | `RockRidge` | Wide mound with 2-4 jagged peaks | Peak count, seed | 4 | L |
| 22 | Waterfall Rock | `WaterfallRock` | Two rock mounds with a stream channel and pool | Water on/off | 4 | L |
| 30 | Dead Brush | `DeadBrush` | Low tangle of thin bare twigs | Size, seed | 3 | L |

## Props

| # | Name | Component | Main shapes | Settings (variants seen in the sheets) | Sheet | Size |
|---|------|-----------|-------------|------------------|-------|------|
| 23 | Wooden Chair | `WoodenChair` | Plank seat, 4 legs, slatted back | Wood colour | 5 | S |
| 24 | Plank Bench | `PlankBench` | Low table of 3-4 planks on 4 legs | Length, height | 5 | S |
| 25 | Market Table | `MarketTable` | Plank table with striped runner and pottery | Cloth colours, pots on/off | 5 | M |
| 26 | Fishing Table | `FishingTable` | Workbench with a back post, bucket and box | Props on/off | 3 | M |
| 27 | Fishing Net | `FishingNet` | Draped net heap with a few floats | Colour | 3 | L |
| 28 | Dock Lantern | `DockLantern` | Square lantern box with glass and handle | Lit on/off | 3 | S |
| 29 | Mooring Post | `MooringPost` | Round post with rope wraps | Height, rope on/off | 3 | M |

## Vehicles

| # | Name | Component | Main shapes | Settings (variants seen in the sheets) | Sheet | Size |
|---|------|-----------|-------------|------------------|-------|------|
| 31 | Rowboat | `Rowboat` | Pointed hull, 2-3 thwarts | Type (rowboat / skiff / longboat), oars on/off | 3, 5 | L |
| 32 | Hand Cart | `HandCart` | Plank box on two solid wheels with long handles | Contents (empty / logs / crates and barrel / grain heap / fruit crates and pots) | 5 | M |
| 33 | Rail Cart | `RailCart` | Railed sides, spoked wheels, long shaft | Rail height | 5 | M |

## Structures

| # | Name | Component | Main shapes | Settings (variants seen in the sheets) | Sheet | Size |
|---|------|-----------|-------------|------------------|-------|------|
| 34 | Dock Platform | `DockPlatform` | Plank deck on round posts with light cut tops | Width, length, height, steps on/off | 3 | M |
| 35 | Pier | `Pier` | Long plank walkway on posts with rope railings | Length, rope rail on/off | 3 | L |
| 36 | Lookout Tower | `LookoutTower` | Tall four-post platform with ladder and lower deck | Height | 3 | L |
| 37 | Rope Bridge | `RopeBridge` | Sagging plank walkway with rope rails | Length, sag | 3 | M |

## Animals

| # | Name | Component | Main shapes | Settings (variants seen in the sheets) | Sheet | Size |
|---|------|-----------|-------------|------------------|-------|------|
| 38 | Deer | `Deer` | Faceted body, long thin legs, neck and head | Stag / doe, head up / lowered | 1 | L |
| 39 | Brown Bear | `Bear` | Heavy body with shoulder hump | Walking / standing, adult / cub | 1 | L |
| 40 | Horse | `Horse` | Long body, slender legs, arched neck, mane, tail | Coat (bay / black / pinto), blaze, standing / grazing / lying | 2 | L |
| 41 | Cow | `Cow` | Boxy body, short legs, small horns | Coat (black and white / brown and white), standing / grazing | 2 | L |

## Build phases

| Phase | Theme | Models | Count |
|-------|-------|--------|-------|
| 1 | Trees and plants | Pine Tree, Fir Tree, Poplar Tree, Broadleaf Tree, Dead Tree, Broken Trunk, Bush, Grass Tuft, Leafy Plant | 9 |
| 2 | Rocks | Rock Scatter, Boulder Cluster, Stone Slabs, Rock Ledge, Boulder Outcrop, Rock Pillar, Stepped Pedestal, Rune Stone, Stone Wall Ruin | 9 |
| 3 | Mountains | Rock Plateau, Mountain Spire, Rock Ridge, Waterfall Rock | 4 |
| 4 | Furniture and small props | Wooden Chair, Plank Bench, Market Table, Fishing Table, Fishing Net, Dock Lantern, Mooring Post, Dead Brush | 8 |
| 5 | Boats and carts | Rowboat, Hand Cart, Rail Cart | 3 |
| 6 | Docks and bridge | Dock Platform, Pier, Lookout Tower, Rope Bridge | 4 |
| 7 | Wild animals | Deer, Brown Bear | 2 |
| 8 | Farm animals | Horse, Cow | 2 |
| | | **Total** | **41** |

## Already in the library (reused, not rebuilt)

- **Barrel, Crate**: the barrels and crates on the docks and carts use the Medieval Market models.
- **Log Pile / Firewood**: the small stacks of cut logs on sheet 5 are covered by the existing Log Pile and Firewood models.

## Open questions

- **Merges:** all bladed pines are one model, all clumped broadleaf trees one, the doe and both stag poses are the Deer, the cub and standing bear are the Bear, the lying pinto is the Horse, the five loaded carts are one Hand Cart with a contents setting, and the three boats are one Rowboat with a type setting. The dock pieces (platforms, steps) are one Dock Platform plus the Pier, Lookout Tower and Rope Bridge.
- **Animals** are sculpted meshes in the sheets; they will be stylised low-poly builds from shaped primitives, with coat patches painted per face from seeded shapes.
- **Mountains** (phase 3) are large terrain pieces at a different scale from props; they get a scale setting so they can be used as backdrops.
