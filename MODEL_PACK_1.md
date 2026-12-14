# Model Pack 1: Medieval Market

- **Sheet:** `medieval-market`
- **Reference:** [public/references/medieval-market.png](public/references/medieval-market.png)
- **Received:** 2026-12-13
- **Status:** all 24 built · Clay Pot and Broken Pot (from the sheet) and the Phase 1 rebuilds still need a look in the viewer
- **Workflow:** [CREATION_INSTRUCTIONS.md](CREATION_INSTRUCTIONS.md) · Progress: [MODEL_TRACKER.md](MODEL_TRACKER.md)

Where an object appears several times in different colours, shapes or states, it is listed
once and the difference is a setting (param).

**Total objects: 24** (S: 15 · M: 6 · L: 3)

## Structures

| # | Name | Component | Main shapes | Settings (variants seen in image) | Size |
|---|------|-----------|-------------|---------------------------|------|
| 1 | Awning Market Stall | `MarketStall` | Pole frame, striped cloth awning, counter | Stripe colours (blue/yellow, red/white, purple/white, plain orange); goods: produce bins / meat counter / crates | L |
| 2 | Plank-Roof Stall | `PlankStall` | Pole frame, plank roof, table | Goods: crates on table / hanging fish + knives / sacks & pots | L |
| 3 | Hide Drying Rack | `HideRack` | A-frame poles, hanging hide | Hide colour | M |
| 4 | Wooden Ladder | `Ladder` | 2 rails + rungs | Height, rung count | S |
| 5 | Wooden Stairs | `WoodenStairs` | Stepped treads, curved side rails | Step count | M |
| 6 | Fence Section | `Fence` | Posts + 2 rails | Straight / broken (tilted rail), length | S |
| 7 | Signpost | `Signpost` | Post + arrow boards | 1–3 arrows, arrow colours (blue/red/white/wood) | M |

## Containers

| # | Name | Component | Main shapes | Settings (variants seen in image) | Size |
|---|------|-----------|-------------|---------------------------|------|
| 8 | Barrel | `Barrel` | 8-sided bulged cylinder, metal hoops | Wood colour, upright / lying | S |
| 9 | Barrel Stack | `BarrelStack` | 6 lying barrels in a pyramid | Barrel count | M |
| 10 | Crate | `Crate` | Box with frame + X-brace or planks | Style (X-brace / planked), colour (wood, orange, yellow) | S |
| 11 | Open Crate | `OpenCrate` | Open tray box | Contents: empty / cabbages / fish | S |
| 12 | Treasure Chest | `TreasureChest` | Box + domed lid, metal bands, lock | Wood / band colours | M |
| 13 | Clay Pot | `ClayPot` | Lathe-turned body | Shape: round pot / jug / tall vase; group of 1–3 | S |
| 14 | Broken Pot | `BrokenPot` | Pot base + scattered shards | Shard count | S |
| 15 | Filled Storage Pot | `StoragePot` | Wide pot with filled top | Contents colour (grain, herbs, coal) | S |
| 16 | Water Bucket | `Bucket` | Tapered staves, hoop, handle, water | Water on/off | S |

## Props

| # | Name | Component | Main shapes | Settings (variants seen in image) | Size |
|---|------|-----------|-------------|---------------------------|------|
| 17 | Spit Roast | `SpitRoast` | Stone base, crossed poles, pig on spit, fire | Fire on/off | L |
| 18 | Hay Bale | `HayBale` | Large jittered cylinder | Size, colour | S |
| 19 | Log Pile | `LogPile` | Stacked logs held by posts | Rows, length | M |
| 20 | Campfire | `Campfire` | Stone ring, logs, flame cones | Fire on/off | S |
| 21 | Hollow Log | `HollowLog` | Hollow 7-sided cylinder, branch stub | Length | S |
| 22 | Firewood Bundle | `Firewood` | Small stacked split logs | Log count | S |
| 23 | Chopping Stump | `ChoppingStump` | Short stump + split log beside it | — | S |
| 24 | Kindling Sticks | `Kindling` | Thin sticks | Loose pile / tripod | S |

## Build phases (proposed)

| Phase | Models | Count |
|-------|--------|-------|
| 1 | Barrel, Crate, Open Crate, Bucket | 4 |
| 2 | Clay Pot, Broken Pot, Storage Pot, Treasure Chest | 4 |
| 3 | Fence, Ladder, Signpost, Wooden Stairs | 4 |
| 4 | Hay Bale, Hollow Log, Firewood Bundle, Chopping Stump, Kindling | 5 |
| 5 | Campfire, Log Pile, Barrel Stack, Hide Drying Rack | 4 |
| 6 | Spit Roast | 1 |
| 7 | Plank-Roof Stall | 1 |
| 8 | Awning Market Stall | 1 |
| | **Total** | **24** |

## Open questions

- **Merges:** the 4 striped stalls are merged into #1 and the 3 plank-roof stalls into #2.
  Splitting them into separate models would make the total 29.
- **Hay Bale (#18):** the large pale-yellow block in the centre could be a cheese wheel instead.
- **Hidden details:** small hidden parts (goods under the stalls, tools near the spit) will be
  approximated.
- **References:** every model uses the full sheet as its reference. Objects are not cropped
  individually.
