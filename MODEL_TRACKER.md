# Model Tracker

Progress log for models built from reference sheets.
Workflow: [CREATION_INSTRUCTIONS.md](CREATION_INSTRUCTIONS.md).

**Library total: 149 models** (excluding `_Template`)

Status key: ⬜ todo · 🔨 building · ✅ done · ⚠️ needs review · ❌ dropped

---

## Sheet: asset-ideas · Tier 1 Phase 5 (signs, small structures and characters)
Source: [ASSET_IDEAS.md](ASSET_IDEAS.md) (no reference image; built from the idea list) · Built: 2026-12-18

**Built: 18 / 18** · Tier 1 complete (73 / 73)

| # | Name | Component | Category | Phase | Status | File | Tris |
|---|------|-----------|----------|-------|--------|------|------|
| 132 | Mailbox | `Mailbox` | Props | 5 | ✅ done | `src/models/props/Mailbox.jsx` | 208 |
| 133 | Notice Board | `NoticeBoard` | Structures | 5 | ✅ done | `src/models/structures/NoticeBoard.jsx` | 412 |
| 134 | Flag on a Pole | `FlagPole` | Structures | 5 | ✅ done | `src/models/structures/FlagPole.jsx` | 268 |
| 135 | Banner | `Banner` | Structures | 5 | ✅ done | `src/models/structures/Banner.jsx` | 274 |
| 136 | Tombstone Cross | `TombstoneCross` | Structures | 5 | ✅ done | `src/models/structures/TombstoneCross.jsx` | 272 |
| 137 | Tombstone / Grave | `Tombstone` | Structures | 5 | ✅ done | `src/models/structures/Tombstone.jsx` | 248 |
| 138 | Obelisk | `Obelisk` | Structures | 5 | ✅ done | `src/models/structures/Obelisk.jsx` | 158 |
| 139 | Stone Circle | `StoneCircle` | Structures | 5 | ✅ done | `src/models/structures/StoneCircle.jsx` | 598 |
| 140 | Archway (stone) | `StoneArchway` | Structures | 5 | ✅ done | `src/models/structures/StoneArchway.jsx` | 396 |
| 141 | Wooden Gate | `WoodenGate` | Structures | 5 | ✅ done | `src/models/structures/WoodenGate.jsx` | 492 |
| 142 | Picket Fence | `PicketFence` | Structures | 5 | ✅ done | `src/models/structures/PicketFence.jsx` | 280 |
| 143 | Tent (canvas) | `Tent` | Structures | 5 | ✅ done | `src/models/structures/Tent.jsx` | 240 |
| 144 | Teepee | `Teepee` | Structures | 5 | ✅ done | `src/models/structures/Teepee.jsx` | 190 |
| 145 | Outhouse | `Outhouse` | Structures | 5 | ✅ done | `src/models/structures/Outhouse.jsx` | 806 |
| 146 | Floating Lantern | `FloatingLantern` | Props | 5 | ✅ done | `src/models/props/FloatingLantern.jsx` | 474 |
| 147 | Slime Blob | `SlimeBlob` | Characters | 5 | ✅ done | `src/models/characters/SlimeBlob.jsx` | 414 |
| 148 | Ghost | `Ghost` | Characters | 5 | ✅ done | `src/models/characters/Ghost.jsx` | 308 |
| 149 | Snowman | `Snowman` | Characters | 5 | ✅ done | `src/models/characters/Snowman.jsx` | 552 |

Notes:
- Reuse: Picket Fence renders `Fence` (painted); Wooden Gate renders `Fence` wings and uses its post; Stone Circle renders `RuneStone`, `StoneSlabs` and `GrassTuft`; Tombstone Cross and Tombstone render `GrassTuft`; Floating Lantern renders `DockLantern` (dock style) and the shared `Fire`; Obelisk carves Rune Pillar's glyphs; Tombstone carves with `strokeTris()`; Flag, Banner and Tent cloth is `ribbon()`; Mailbox, Notice Board, Flag, Banner and Tent poles are `roundPost()`; Slime Blob and Ghost are `loftRings` + `skin`; Snowman places its coal with `hullRay()`.
- Refactors: Rune Pillar's glyphs moved to `src/lib/rock.js` (`GLYPHS`, `glyphTris()`), checked byte-identical; `Fence` exports `fencePost()` and `POST` (same shape, float rounding only, max 3e-8 m).
- New category **Characters** (`src/models/characters/`).
- Flag on a Pole ripples, Banner sways, Floating Lanterns bob, Slime Blob squashes and Ghost hovers (animated with `useFrame`).
- Checked in eight views with the offline render, every param swept and every select option rendered (no NaN, nothing below y = -0.005).

---

## Sheet: asset-ideas · Tier 1 Phase 4 (tools, weapons, lights and magic)
Source: [ASSET_IDEAS.md](ASSET_IDEAS.md) (no reference image; built from the idea list) · Built: 2026-12-18

**Built: 16 / 16**

| # | Name | Component | Category | Phase | Status | File | Tris |
|---|------|-----------|----------|-------|--------|------|------|
| 116 | Anvil | `Anvil` | Props | 4 | ✅ done | `src/models/props/Anvil.jsx` | 308 |
| 117 | Grindstone | `Grindstone` | Props | 4 | ✅ done | `src/models/props/Grindstone.jsx` | 414 |
| 118 | Stool | `Stool` | Props | 4 | ✅ done | `src/models/props/Stool.jsx` | 127 |
| 119 | Shovel | `Shovel` | Props | 4 | ✅ done | `src/models/props/Shovel.jsx` | 166 |
| 120 | Axe in a Stump | `AxeInStump` | Props | 4 | ✅ done | `src/models/props/AxeInStump.jsx` | 520 |
| 121 | Candle / Candelabra | `Candle` | Props | 4 | ✅ done | `src/models/props/Candle.jsx` | 312 (candelabra of 5: 928) |
| 122 | Wall Torch | `WallTorch` | Props | 4 | ✅ done | `src/models/props/WallTorch.jsx` | 680 |
| 123 | Sword | `Sword` | Props | 4 | ✅ done | `src/models/props/Sword.jsx` | 132 |
| 124 | Shield | `Shield` | Props | 4 | ✅ done | `src/models/props/Shield.jsx` | 528 |
| 125 | Helmet | `Helmet` | Props | 4 | ✅ done | `src/models/props/Helmet.jsx` | 524 |
| 126 | Target (archery) | `ArcheryTarget` | Props | 4 | ✅ done | `src/models/props/ArcheryTarget.jsx` | 282 |
| 127 | Anchor | `Anchor` | Props | 4 | ✅ done | `src/models/props/Anchor.jsx` | 706 |
| 128 | Rope Coil | `RopeCoil` | Props | 4 | ✅ done | `src/models/props/RopeCoil.jsx` | 555 |
| 129 | Potion Bottles | `PotionBottles` | Props | 4 | ✅ done | `src/models/props/PotionBottles.jsx` | 624 |
| 130 | Crystal Ball | `CrystalBall` | Props | 4 | ✅ done | `src/models/props/CrystalBall.jsx` | 446 |
| 131 | Cauldron | `Cauldron` | Props | 4 | ✅ done | `src/models/props/Cauldron.jsx` | 958 |

Notes:
- Reuse: Anvil and Axe in a Stump render `ChoppingStump` (Axe also `Firewood`); Cauldron renders `Kindling`; Crystal Ball renders `Sparkle`; Candle, Wall Torch and Cauldron use the shared `Fire`/`flameGeometry`; Wall Torch's pole is `roundPost()` and its wall is laid like Stone Wall Ruin; Shovel, Sword and Anchor use `hull(blobPoints())` for the dirt, rock and sand; Rope Coil is a tube along a curve like Rope Bridge's ropes; Potion Bottles use the Wine Bottle Set lathe method.
- Exported for later phases: `swordGeometry()`, `shieldGeometry()` (Weapon Rack), `axeGeometry()`, `shovelGeometry()` (Toolbox).
- New helpers: `restOnGround()` in `src/lib/geometry.js` (drop a baked pose onto y = 0) and `footOn()` in `src/lib/parts.jsx` (ground end for a leaning `Beam`).
- Fixed `ChoppingStump`: its leaning split log dipped up to 16 mm below the ground; it is now lifted by exactly the lowest corner of the tilted log.
- `tools/preview/export.mjs` now colours meshes with several materials (Firewood, Chopping Stump's log) per material group; it used to crash on them.
- Checked in eight views with the offline render, every param swept and every select option rendered (no NaN, nothing below y = -0.005). The offline render draws glass opaque, so the potion liquid and the crystal ball core only show in the live viewer.

---

## Sheet: asset-ideas · Tier 1 Phase 3 (food and containers)
Source: [ASSET_IDEAS.md](ASSET_IDEAS.md) (no reference image; built from the idea list) · Built: 2026-12-18

**Built: 14 / 14**

| # | Name | Component | Category | Phase | Status | File | Tris |
|---|------|-----------|----------|-------|--------|------|------|
| 102 | Sack of Grain | `SackOfGrain` | Containers | 3 | ✅ done | `src/models/containers/SackOfGrain.jsx` | 160 |
| 103 | Flour Sacks Stack | `FlourSacksStack` | Containers | 3 | ✅ done | `src/models/containers/FlourSacksStack.jsx` | 1,152 (L: a stack of up to 10 sacks) |
| 104 | Pumpkin | `Pumpkin` | Props | 3 | ✅ done | `src/models/props/Pumpkin.jsx` | 262 |
| 105 | Cheese Wheel | `CheeseWheel` | Props | 3 | ✅ done | `src/models/props/CheeseWheel.jsx` | 180 |
| 106 | Bread Loaves on a Board | `BreadLoaves` | Props | 3 | ✅ done | `src/models/props/BreadLoaves.jsx` | 292 |
| 107 | Kettle | `Kettle` | Props | 3 | ✅ done | `src/models/props/Kettle.jsx` | 364 |
| 108 | Mug and Tankard | `MugAndTankard` | Props | 3 | ✅ done | `src/models/props/MugAndTankard.jsx` | 532 |
| 109 | Wine Bottle Set | `WineBottleSet` | Props | 3 | ✅ done | `src/models/props/WineBottleSet.jsx` | 800 |
| 110 | Wicker Basket | `WickerBasket` | Containers | 3 | ✅ done | `src/models/containers/WickerBasket.jsx` | 346 |
| 111 | Amphora | `Amphora` | Containers | 3 | ✅ done | `src/models/containers/Amphora.jsx` | 444 |
| 112 | Water Trough | `WaterTrough` | Containers | 3 | ✅ done | `src/models/containers/WaterTrough.jsx` | 214 |
| 113 | Coin Pile and Sack | `CoinPile` | Containers | 3 | ✅ done | `src/models/containers/CoinPile.jsx` | 952 |
| 114 | Wooden Bin / Compost Box | `CompostBin` | Containers | 3 | ✅ done | `src/models/containers/CompostBin.jsx` | 807 |
| 115 | Keg on a Stand | `KegOnStand` | Containers | 3 | ✅ done | `src/models/containers/KegOnStand.jsx` | 404 |

Notes:
- Reuse: Keg on a Stand renders `Barrel` (lying) on a `Beam` cradle; Mug and Tankard uses `Barrel` as the tankard; Pumpkin uses `LeafyPlant` for its leaf; Bread Loaves, Water Trough and Compost Bin use `board()`/`roundPost()` from `src/lib/wood.js`; Coin Pile uses `polarMound()` for the heap.
- New helper `src/lib/sack.js` (`sack()`, `layLift()`, `lay()`): shared by Sack of Grain, Flour Sacks Stack and Coin Pile and Sack. Wicker Basket exports `basketGeometry()` for the Tier 2 Apple Basket.
- Checked in eight views with the offline render and every param swept (no NaN, nothing below y = -0.005). Still need a look in the live viewer.

---

## Sheet: asset-ideas · Tier 1 Phase 2 (rocks, terrain and sky pieces)
Source: [ASSET_IDEAS.md](ASSET_IDEAS.md) (no reference image; built from the idea list) · Built: 2026-12-17

**Built: 12 / 12**

| # | Name | Component | Category | Phase | Status | File | Tris |
|---|------|-----------|----------|-------|--------|------|------|
| 90 | Mossy Rock | `MossyRock` | Nature | 2 | ✅ done | `src/models/nature/MossyRock.jsx` | 140 |
| 91 | Crystal Cluster | `CrystalCluster` | Nature | 2 | ✅ done | `src/models/nature/CrystalCluster.jsx` | 180 |
| 92 | Small Hill | `SmallHill` | Nature | 2 | ✅ done | `src/models/nature/SmallHill.jsx` | 366 |
| 93 | Stalagmite Group | `StalagmiteGroup` | Nature | 2 | ✅ done | `src/models/nature/StalagmiteGroup.jsx` | 244 |
| 94 | Iceberg | `Iceberg` | Nature | 2 | ✅ done | `src/models/nature/Iceberg.jsx` | 150 |
| 95 | Seashells and Starfish | `SeashellsStarfish` | Nature | 2 | ✅ done | `src/models/nature/SeashellsStarfish.jsx` | 466 |
| 96 | Desert Dune Rocks | `DesertDuneRocks` | Nature | 2 | ✅ done | `src/models/nature/DesertDuneRocks.jsx` | 1,112 (L: a scene of four models) |
| 97 | Pond | `Pond` | Nature | 2 | ✅ done | `src/models/nature/Pond.jsx` | 852 |
| 98 | Floating Rock Chunk | `FloatingRockChunk` | Nature | 2 | ✅ done | `src/models/nature/FloatingRockChunk.jsx` | 165 |
| 99 | Cloud Platform | `CloudPlatform` | Nature | 2 | ✅ done | `src/models/nature/CloudPlatform.jsx` | 720 |
| 100 | Rune Pillar | `RunePillar` | Structures | 2 | ✅ done | `src/models/structures/RunePillar.jsx` | 112 |
| 101 | Portal Ring | `PortalRing` | Structures | 2 | ✅ done | `src/models/structures/PortalRing.jsx` | 462 |

Notes:
- Reuse: Desert Dune Rocks renders `RockPlateau`, `RockPillar` and `RockScatter` in sandstone; Pond renders `Reeds`, `LilyPads` (water off) and `GrassTuft`; Small Hill renders `GrassTuft` and `RockScatter`; Floating Rock Chunk renders `GrassTuft` and optional `CrystalCluster`; Seashells renders `RockScatter`; Portal Ring renders `Sparkle`; Mossy Rock uses Boulder Cluster's boulder method and `GrassTuft`.
- Refactors checked byte-identical: `CloudCluster` now exports `puffTris()` (used by Cloud Platform, which also clips the top flat); `RuneStone`'s carving strokes moved to `strokeTris()` in `src/lib/rock.js` (used by Rune Pillar and Portal Ring).
- New helper `trisOf()` in `src/lib/creature.js` turns any geometry into triangles for `paintedGeometry()` (moss, snow and grass tops by facet normal).
- Checked in eight views with the offline render and every param swept (no NaN, nothing below y = -0.005). Still need a look in the live viewer.

---

## Sheet: asset-ideas · Tier 1 Phase 1 (trees and plants)
Source: [ASSET_IDEAS.md](ASSET_IDEAS.md) (no reference image; built from the idea list) · Built: 2026-12-17

**Built: 13 / 13**

| # | Name | Component | Category | Phase | Status | File | Tris |
|---|------|-----------|----------|-------|--------|------|------|
| 77 | Oak Tree | `OakTree` | Nature | 1 | ✅ done | `src/models/nature/OakTree.jsx` | 383 |
| 78 | Birch Tree | `BirchTree` | Nature | 1 | ✅ done | `src/models/nature/BirchTree.jsx` | 621 |
| 79 | Autumn Maple | `AutumnMaple` | Nature | 1 | ✅ done | `src/models/nature/AutumnMaple.jsx` | 347 |
| 80 | Snowy Pine | `SnowyPine` | Nature | 1 | ✅ done | `src/models/nature/SnowyPine.jsx` | 170 |
| 81 | Cactus | `Cactus` | Nature | 1 | ✅ done | `src/models/nature/Cactus.jsx` | 410 |
| 82 | Cactus Cluster | `CactusCluster` | Nature | 1 | ✅ done | `src/models/nature/CactusCluster.jsx` | 444 |
| 83 | Mushroom Cluster | `MushroomCluster` | Nature | 1 | ✅ done | `src/models/nature/MushroomCluster.jsx` | 630 |
| 84 | Giant Toadstool | `GiantToadstool` | Nature | 1 | ✅ done | `src/models/nature/GiantToadstool.jsx` | 633 |
| 85 | Stump with Mushrooms | `StumpWithMushrooms` | Props | 1 | ✅ done | `src/models/props/StumpWithMushrooms.jsx` | 924 |
| 86 | Reeds | `Reeds` | Nature | 1 | ✅ done | `src/models/nature/Reeds.jsx` | 392 |
| 87 | Lily Pads | `LilyPads` | Nature | 1 | ✅ done | `src/models/nature/LilyPads.jsx` | 490 |
| 88 | Flower Patch | `FlowerPatch` | Nature | 1 | ✅ done | `src/models/nature/FlowerPatch.jsx` | 699 |
| 89 | Berry Bush | `BerryBush` | Nature | 1 | ✅ done | `src/models/nature/BerryBush.jsx` | 648 |

Notes:
- Built by reusing existing models: Oak Tree and Autumn Maple render `BroadleafTree`; Birch Tree uses its new `broadleafGeometry()`; Snowy Pine renders `FirTree` and uses its new `firTiers()`; Berry Bush renders `Bush` and uses its new `bushClumps()`; Stump with Mushrooms renders `ChoppingStump`; Reeds, Giant Toadstool and Flower Patch use `GrassTuft`; Lily Pads and Flower Patch use `LeafyPlant`.
- Refactors checked byte-identical: `BroadleafTree`, `FirTree` and `Bush` export the same triangles as before.
- New shared helpers: `merge()` in `src/lib/geometry.js`, `hullRay()` / `insideHull()` in `src/lib/rock.js`, and `src/lib/mushroom.jsx` (Mushroom Cluster, Giant Toadstool, Stump with Mushrooms).
- `ChoppingStump` roots are now clamped to y >= 0 (they dipped up to 5 mm at max height). Its leaning split log still dips 9-27 mm below y = 0 (pre-existing, not changed here).
- Checked in eight views with the offline render and every param swept (no NaN, nothing below y = -0.005). Still need a look in the live viewer.

---


## Sheet: watermill-island
Reference: `public/references/watermill-island.png` · Received: 2026-12-13 · Turnarounds: skipped at the user's request, built from the sheet

**Built: 6 / 6**

### Phase plan
- Phase 1 (2): Bird, Sky Islet
- Phase 2 (2): Water Wheel, Watermill House
- Phase 3 (1): River Island
- Phase 4 (1): Deer

| # | Name | Component | Category | Phase | Status | File | Tris |
|---|------|-----------|----------|-------|--------|------|------|
| 50 | Bird | `Bird` | Animals | 1 | ✅ done | `src/models/animals/Bird.jsx` | 106 |
| 51 | Sky Islet | `SkyIslet` | Nature | 1 | ✅ done | `src/models/nature/SkyIslet.jsx` | ~440 · ~770 with pond |
| 52 | Water Wheel | `WaterWheel` | Structures | 2 | ✅ done | `src/models/structures/WaterWheel.jsx` | 888 (16 paddles) · spins |
| 53 | Watermill House | `WatermillHouse` | Structures | 2 | ✅ done | `src/models/structures/WatermillHouse.jsx` | 2,712 (3,600 with the Water Wheel, which can be switched off) · ~3,100 alone at max width and length · built by another session |
| 54 | River Island | `RiverIsland` | Nature | 3 | ✅ done | `src/models/nature/RiverIsland.jsx` | ~1,820 (L) |
| 55 | Deer | `Deer` | Animals | 4 | ✅ done | `src/models/animals/Deer.jsx` | 722 · 794 with antlers |

Notes:
- Pine Tree dropped as a new model: the existing `FirTree` (floating-observatory sheet) is the same stacked-cone pine.
- 2026-12-13: #50-52, #54-55 checked in eight views with an offline z-buffer render (browser extension not connected) and params swept to min/max (no NaN, nothing below y = 0). Still need a look in the live viewer.
- Watermill House was built by another session (checked offline here: wheel axle enters the +X wall, pier on the outer side) and imports `WaterWheel` on its +X wall; the wheel's axle runs along Z, hub at y = radius + 0.18.
- New shared helper `src/lib/terrain.js` (Delaunay top surface, side strips), used by Floating Island, Sky Islet and River Island.

---


## Sheet: sky-island
Reference: `public/references/sky-island.png` · Received: 2026-12-13 · Turnarounds: skipped at the user's request, built from the sheet · Prompts (unused): [prompts-8view.json](public/references/sky-island/prompts-8view.json)

**Built: 3 / 3**

### Phase plan
- Phase 1 (2): Cloud Cluster, Hot Air Balloon
- Phase 2 (1): Floating Island

| # | Name | Component | Category | Phase | Status | File | Tris |
|---|------|-----------|----------|-------|--------|------|------|
| 41 | Cloud Cluster | `CloudCluster` | Nature | 1 | ✅ done | `src/models/nature/CloudCluster.jsx` | 560 (7 puffs) · 320–800 |
| 42 | Hot Air Balloon | `HotAirBalloon` | Vehicles | 1 | ✅ done | `src/models/vehicles/HotAirBalloon.jsx` | 900 (16 gores) · 1,016 at 20 gores |
| 43 | Floating Island | `FloatingIsland` | Nature | 2 | ✅ done | `src/models/nature/FloatingIsland.jsx` | ~870 |

Notes:
- 2026-12-13: all three checked in eight views with an offline z-buffer render of the real geometry (the browser extension was not connected), params swept to min/max (no NaN, nothing below y = 0). Still need a look in the live viewer.
- Floating Island top is a Delaunay triangulation of jittered points (no polar-grid star at the centre); snow follows a smooth patch noise so it lies in fields.
- "Ultrarealistic" read as a crisp, high-detail low-poly look (more facets, clean flat shading), not realistic textures.
- Passengers are part of the balloon, with an on/off param. Cloud Cluster uses a `seed` param for the different clusters.

---


## Sheet: medieval-market
Reference: `public/references/medieval-market.png` · Received: 2026-12-13 · Pack: [MODEL_PACK_1.md](MODEL_PACK_1.md)

**Built: 24 / 24**

### Phase plan
- Phase 1 (4): Barrel, Crate, Open Crate, Water Bucket (Crate ✅, Open Crate ✅ and Barrel ⚠️ rebuilt from turnaround images, awaiting a look; Bucket ⚠️ rebuilt from its turnaround image, awaiting a look)
- Phase 2 (4): Clay Pot, Broken Pot, Storage Pot, Treasure Chest (chest ✅, built from its turnaround image)
- Phase 3 (4): Fence, Ladder, Signpost, Wooden Stairs (all ⚠️ built from turnaround images, awaiting a look)
- Phase 4 (5): Hay Bale, Hollow Log, Firewood Bundle, Chopping Stump, Kindling
- Phase 5 (4): Campfire, Log Pile, Barrel Stack, Hide Drying Rack
- Phase 6 (1): Spit Roast
- Phase 7 (1): Plank-Roof Stall
- Phase 8 (1): Awning Market Stall

| # | Name | Component | Category | Phase | Status | File | Tris |
|---|------|-----------|----------|-------|--------|------|------|
| 8 | Barrel | `Barrel` | Containers | 1 | ✅ done | `src/models/containers/Barrel.jsx` | 176 |
| 10 | Crate | `Crate` | Containers | 1 | ✅ done | `src/models/containers/Crate.jsx` | 252 |
| 11 | Open Crate | `OpenCrate` | Containers | 1 | ✅ done | `src/models/containers/OpenCrate.jsx` | 156 (empty) · 476 (fish, M budget) · 276 (cabbages) |
| 16 | Water Bucket | `Bucket` | Containers | 1 | ✅ done | `src/models/containers/Bucket.jsx` | 342 (M, water mesh) · 282 without water |
| 13 | Clay Pot | `ClayPot` | Containers | 2 | ✅ done | `src/models/containers/ClayPot.jsx` | 144 (one) · 432 (three) |
| 14 | Broken Pot | `BrokenPot` | Containers | 2 | ✅ done | `src/models/containers/BrokenPot.jsx` | ~150 |
| 15 | Filled Storage Pot | `StoragePot` | Containers | 2 | ✅ done | `src/models/containers/StoragePot.jsx` | ~260 |
| 12 | Treasure Chest | `TreasureChest` | Containers | 2 | ✅ done | `src/models/containers/TreasureChest.jsx` | 880 |
| 6 | Fence Section | `Fence` | Structures | 3 | ✅ done | `src/models/structures/Fence.jsx` | 72 |
| 4 | Wooden Ladder | `Ladder` | Structures | 3 | ✅ done | `src/models/structures/Ladder.jsx` | 136 |
| 7 | Signpost | `Signpost` | Structures | 3 | ✅ done | `src/models/structures/Signpost.jsx` | 144 |
| 5 | Wooden Stairs | `WoodenStairs` | Structures | 3 | ✅ done | `src/models/structures/WoodenStairs.jsx` | 212 (both rails) · 176 (one) |
| 18 | Hay Bale | `HayBale` | Props | 4 | ✅ done | `src/models/props/HayBale.jsx` | ~976 |
| 21 | Hollow Log | `HollowLog` | Props | 4 | ✅ done | `src/models/props/HollowLog.jsx` | ~150 |
| 22 | Firewood Bundle | `Firewood` | Props | 4 | ✅ done | `src/models/props/Firewood.jsx` | ~330 |
| 23 | Chopping Stump | `ChoppingStump` | Props | 4 | ✅ done | `src/models/props/ChoppingStump.jsx` | ~420 |
| 24 | Kindling Sticks | `Kindling` | Props | 4 | ✅ done | `src/models/props/Kindling.jsx` | ~300 |
| 20 | Campfire | `Campfire` | Props | 5 | ✅ done | `src/models/props/Campfire.jsx` | ~1,150 |
| 19 | Log Pile | `LogPile` | Props | 5 | ✅ done | `src/models/props/LogPile.jsx` | ~700 |
| 9 | Barrel Stack | `BarrelStack` | Containers | 5 | ✅ done | `src/models/containers/BarrelStack.jsx` | 1,056 (6 × Barrel) |
| 3 | Hide Drying Rack | `HideRack` | Structures | 5 | ✅ done | `src/models/structures/HideRack.jsx` | ~196 |
| 17 | Spit Roast | `SpitRoast` | Props | 6 | ✅ done | `src/models/props/SpitRoast.jsx` | ~1,420 |
| 2 | Plank-Roof Stall | `PlankStall` | Structures | 7 | ✅ done | `src/models/structures/PlankStall.jsx` | ~960 (incl. 4 Open Crates) |
| 1 | Awning Market Stall | `MarketStall` | Structures | 8 | ✅ done | `src/models/structures/MarketStall.jsx` | ~1,200 |

Notes:
- Phase 1 verified by `npx vite build` and a node triangle count. The browser extension was not connected, so the gallery render was not checked visually.

## Sheet: floating-observatory
Reference: `public/references/floating-observatory.png` · Received: 2026-12-13

**Built: 4 / 4** · built straight from the sheet at the user's request (no turnaround images)

| # | Name | Component | Category | Phase | Status | File | Tris |
|---|------|-----------|----------|-------|--------|------|------|
| 1 | Observatory | `Observatory` | Structures | 1 | ✅ done | `src/models/structures/Observatory.jsx` | 1,376 (L) |
| 2 | Meadow Sky Island | `MeadowIsland` | Nature | 1 | ✅ done | `src/models/nature/MeadowIsland.jsx` | 540 · radius covers the islets |
| 3 | Fir Tree | `FirTree` | Nature | 1 | ✅ done | `src/models/nature/FirTree.jsx` | 120 (6 tiers) · also Countryside #2 |
| 4 | Sparkle | `Sparkle` | Props | 1 | ✅ done | `src/models/props/Sparkle.jsx` | 16 |

Notes:
- Hidden sides (back of the observatory, full stair) are inferred from the one view. Checked in eight offline views and swept every param to min/max (no NaN, nothing below y = 0).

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

## Countryside (pack 2) · [MODEL_PACK_2.md](MODEL_PACK_2.md)
Reference sheets: `public/references/countryside-1.png` … `countryside-5.png` · Turnarounds: `public/references/countryside/<model-id>.png`

Built: 41 / 41

| # | Model | Component | Category | Phase | Status | File | Triangles |
|---|-------|-----------|----------|-------|--------|------|-----------|
| 22 | Waterfall Rock | `WaterfallRock` | Nature | 3 | ✅ done | `src/models/nature/WaterfallRock.jsx` | 434 · stream raycast onto the rocks |
| 23 | Wooden Chair | `WoodenChair` | Props | 4 | ✅ done | `src/models/props/WoodenChair.jsx` | 224 |
| 24 | Plank Bench | `PlankBench` | Props | 4 | ✅ done | `src/models/props/PlankBench.jsx` | 284 (4 planks) |
| 25 | Market Table | `MarketTable` | Props | 4 | ✅ done | `src/models/props/MarketTable.jsx` | 960 |
| 26 | Fishing Table | `FishingTable` | Props | 4 | ✅ done | `src/models/props/FishingTable.jsx` | 1,000 (at the M limit) |
| 27 | Fishing Net | `FishingNet` | Props | 4 | ✅ done | `src/models/props/FishingNet.jsx` | 2,388 (L, was listed S: every cord is geometry) |
| 28 | Dock Lantern | `DockLantern` | Props | 4 | ✅ done | `src/models/props/DockLantern.jsx` | 284 |
| 29 | Mooring Post | `MooringPost` | Props | 4 | ✅ done | `src/models/props/MooringPost.jsx` | 554 (M, was listed S: rope tubes) |
| 32 | Hand Cart | `HandCart` | Vehicles | 5 | ✅ done | `src/models/vehicles/HandCart.jsx` | 540 (empty) · 708 (logs) |
| 33 | Rail Cart | `RailCart` | Vehicles | 5 | ✅ done | `src/models/vehicles/RailCart.jsx` | ~990 |
| 34 | Dock Platform | `DockPlatform` | Structures | 6 | ✅ done | `src/models/structures/DockPlatform.jsx` | 668 · rebuilt 2026-12-13 to match the turnaround (hewn planks, solid stringers, chamfered post tops) |
| 35 | Pier | `Pier` | Structures | 6 | ✅ done | `src/models/structures/Pier.jsx` | 2,580 (L) at length 4.5 · grows with length (5,300 at 10) · rebuilt 2026-12-13: 4 bays, rope wraps, pale post tops |
| 36 | Lookout Tower | `LookoutTower` | Structures | 6 | ✅ done | `src/models/structures/LookoutTower.jsx` | 1,088 (L) · rebuilt 2026-12-13: centred ladder through a railing gap, brace on every face |
| 37 | Rope Bridge | `RopeBridge` | Structures | 6 | ✅ done | `src/models/structures/RopeBridge.jsx` | 988 (M) · rebuilt 2026-12-13: no end platforms, posts at the ends, hand rope sags less than the deck |
| 21 | Rock Ridge | `RockRidge` | Nature | 3 | ✅ done | `src/models/nature/RockRidge.jsx` | 224 · rebuilt 2026-12-13 as one continuous faceted ridge |
| 30 | Dead Brush | `DeadBrush` | Nature | 4 | ✅ done | `src/models/nature/DeadBrush.jsx` | 1,260 (L, was listed S: ~13 forked branches) |
| 31 | Rowboat | `Rowboat` | Vehicles | 5 | ✅ done | `src/models/vehicles/Rowboat.jsx` | 1,006 (L, just over M) |
| 2 | Fir Tree | `FirTree` | Nature | 1 | ✅ done | `src/models/nature/FirTree.jsx` | 120 · shared with floating-observatory |
| 40 | Horse | `Horse` | Animals | 8 | ✅ done | `src/models/animals/Horse.jsx` | 1,046 (L) · standing pose; grazing and lying to come |
| 1 | Pine Tree | `PineTree` | Nature | 1 | ✅ done | `src/models/nature/PineTree.jsx` | 300 (7 tiers) · 196–408 by tiers · drooping blade tiers |
| 3 | Poplar Tree | `PoplarTree` | Nature | 1 | ✅ done | `src/models/nature/PoplarTree.jsx` | 96 |
| 4 | Broadleaf Tree | `BroadleafTree` | Nature | 1 | ✅ done | `src/models/nature/BroadleafTree.jsx` | 311 (5 clumps) · 239–383 · round / wide / tall canopy |
| 5 | Dead Tree | `DeadTree` | Nature | 1 | ✅ done | `src/models/nature/DeadTree.jsx` | 449 (M, was listed S: forked twigs) · 293–605 by branches |
| 6 | Broken Trunk | `BrokenTrunk` | Nature | 1 | ✅ done | `src/models/nature/BrokenTrunk.jsx` | 166 · height covers stub to tall |
| 7 | Bush | `Bush` | Nature | 1 | ✅ done | `src/models/nature/Bush.jsx` | 128 (4 clumps) · green / autumn / orange, round / spiky |
| 8 | Grass Tuft | `GrassTuft` | Nature | 1 | ✅ done | `src/models/nature/GrassTuft.jsx` | 30 (10 blades) |
| 9 | Leafy Plant | `LeafyPlant` | Nature | 1 | ✅ done | `src/models/nature/LeafyPlant.jsx` | 30 (5 leaves) |
| 10 | Rock Scatter | `RockScatter` | Nature | 2 | ✅ done | `src/models/nature/RockScatter.jsx` | 118 · 166 with grass tufts · grey / snow |
| 11 | Boulder Cluster | `BoulderCluster` | Nature | 2 | ✅ done | `src/models/nature/BoulderCluster.jsx` | 234 (4 boulders) |
| 12 | Stone Slabs | `StoneSlabs` | Nature | 2 | ✅ done | `src/models/nature/StoneSlabs.jsx` | 132 (2 layers, cracked base) |
| 13 | Rock Ledge | `RockLedge` | Nature | 2 | ✅ done | `src/models/nature/RockLedge.jsx` | 148 raised · 74 low |
| 14 | Boulder Outcrop | `BoulderOutcrop` | Nature | 2 | ✅ done | `src/models/nature/BoulderOutcrop.jsx` | 148 |
| 15 | Rock Pillar | `RockPillar` | Nature | 2 | ✅ done | `src/models/nature/RockPillar.jsx` | 220 · cracked block, side block, step, rubble |
| 16 | Stepped Pedestal | `RockPedestal` | Nature | 2 | ✅ done | `src/models/nature/RockPedestal.jsx` | 192 |
| 17 | Rune Stone | `RuneStone` | Nature | 2 | ✅ done | `src/models/nature/RuneStone.jsx` | 74 · 26 without carving |
| 18 | Stone Wall Ruin | `StoneWall` | Structures | 2 | ✅ done | `src/models/structures/StoneWall.jsx` | 144 · up to 348 at max length (S at default) |
| 19 | Rock Plateau | `RockPlateau` | Nature | 3 | ✅ done | `src/models/nature/RockPlateau.jsx` | 650 |
| 20 | Mountain Spire | `MountainSpire` | Nature | 3 | ✅ done | `src/models/nature/MountainSpire.jsx` | 698 |
| 38 | Deer | `Deer` | Animals | 7 | ✅ done | `src/models/animals/Deer.jsx` | 722 · 794 with antlers · built on the watermill-island sheet |
| 39 | Brown Bear | `Bear` | Animals | 7 | ✅ done | `src/models/animals/Bear.jsx` | 664 walking · 620 standing · cub param |
| 41 | Cow | `Cow` | Animals | 8 | ✅ done | `src/models/animals/Cow.jsx` | 766 · holstein / brown, standing / grazing (lying not built) |

Notes:
- 2026-12-13: #22-29 built from their 8-view turnarounds, ahead of phase order. Each was checked in all eight views with an offline z-buffer render of the real geometry, and every param was swept to min/max (no NaN, nothing below y = 0). Checked by the user on the live site and marked done the same day.
- New shared helpers: `board()` / `tint()` in `src/lib/wood.js` (hand-hewn planks with flat ends), `ribbon()` in `src/lib/cloth.js` (draped cloth strip).
- 2026-12-13: Dead Brush and Rowboat built from their turnarounds and checked in all eight views offline; params swept (no NaN, nothing below y = 0). The two Countryside sections were merged into this one.
