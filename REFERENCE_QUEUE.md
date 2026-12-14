# Reference Queue

Drop turnaround images into [references/](references/) with any file name. Claude identifies
the object, renames the file to `public/references/medieval-market/<model-id>.png`, builds the
model, and strikes the row out here once it is built and checked.

Prompts: [prompts-8view.json](public/references/medieval-market/prompts-8view.json)

| # | Model | Phase | Reference file | Status |
|---|-------|-------|----------------|--------|
| 1 | Hay Bale | 4 | `hay-bale.png` | built, awaiting a look |
| 2 | Hollow Log | 4 | `hollow-log.png` | built, awaiting a look |
| 3 | Firewood Bundle | 4 | `firewood.png` | built, awaiting a look |
| ~~4~~ | ~~Chopping Stump~~ | ~~4~~ | ~~`chopping-stump.png`~~ | ✅ done |
| ~~5~~ | ~~Kindling~~ | ~~4~~ | ~~`kindling.png`~~ | ✅ done |
| 6 | Campfire | 5 | `campfire.png` | built, awaiting a look |
| 7 | Log Pile | 5 | `log-pile.png` | built, awaiting a look |
| ~~8~~ | ~~Barrel Stack~~ | ~~5~~ | ~~`barrel-stack.png`~~ | ✅ done |
| ~~9~~ | ~~Hide Drying Rack~~ | ~~5~~ | ~~`hide-rack.png`~~ | ✅ done |
| ~~10~~ | ~~Spit Roast~~ | ~~6~~ | ~~`spit-roast.png`~~ | ✅ done |
| 11 | Plank-Roof Stall | 7 | `plank-stall.png` | built, awaiting a look |
| 12 | Awning Market Stall | 8 | `market-stall.png` | ✅ done · reference lost to an overwrite, please drop the awning sheet again |
| 13 | Clay Pot | 2 | `clay-pot.png` | waiting for image |
| 14 | Broken Pot | 2 | `broken-pot.png` | waiting for image |
| 15 | Storage Pot | 2 | `storage-pot.png` | built, awaiting a look |

### Sky island · prompts: [prompts-8view.json](public/references/sky-island/prompts-8view.json)
Save to `public/references/sky-island/<file>`.

| # | Model | Phase | Reference file | Status |
|---|-------|-------|----------------|--------|
| 1 | Cloud Cluster | 1 | `cloud-cluster.png` | skipped, built from the sheet, awaiting a look |
| 2 | Hot Air Balloon | 1 | `hot-air-balloon.png` | skipped, built from the sheet, awaiting a look |
| 3 | Floating Island | 2 | `floating-island.png` | skipped, built from the sheet, awaiting a look |

Already built from 4-view sheets (awaiting a visual check): Barrel, Crate, Open Crate,
Water Bucket, Treasure Chest, Ladder, Fence, Signpost, Wooden Stairs.

Status values: `waiting for image` → `image received` → `building` → ~~struck out~~ when done.
