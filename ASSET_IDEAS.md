# Asset Ideas: 200 Models by Build Difficulty

These are new low-poly models that can be built in this library from procedural primitives (boxes,
cylinders, cones, spheres, flat shading). None of them repeat a model already in `src/models/`.

Tiers are sorted by how hard the model is to build:

| Tier | Difficulty | What it means |
|------|-----------|---------------|
| 1 | Easy | One silhouette, about 2–10 primitives, no posing, little careful proportioning |
| 2 | Medium | About 10–30 parts, repeated elements, or simple creature or building shapes |
| 3 | Hard | Many parts, exact proportions, legs or limbs, detailed buildings, or machines |

Tick an item when it is built and logged in [MODEL_TRACKER.md](MODEL_TRACKER.md).

---

## Reuse rule: build from what is already there

Before writing any new geometry, check this list and the item's **Reuses** note. If an existing
model or helper already makes a part, import it and use it. Do not copy and edit it into the new
file. A model can be placed inside another model, as these already are:

- `HandCart` uses `Crate` and `Barrel`
- `BarrelStack` uses `Barrel`
- `PlankStall` uses `OpenCrate`
- `WatermillHouse` uses `WaterWheel`
- `RockScatter` uses `GrassTuft`

Import with the `@` alias: `import Barrel from '@/models/containers/Barrel'`.

If a part sits inside an existing model but is not exported (a canopy, a roof, a leg), move it
into its own export or into `src/lib/` first. Then make both the old model and the new one use
it, and check that the old model still looks the same.

### Shared helpers in `src/lib/`

| Helper | File | Use for |
|--------|------|---------|
| `Flat`, `Part` | `materials.jsx` | Every mesh's flat-shaded material |
| `Box`, `Beam` | `parts.jsx` | Boxes, and posts or rails between two points |
| `board`, `roundPost`, `tint`, `tints` | `wood.js` | Planks, posts, logs, wood colour variation |
| `hull`, `blobPoints`, `boxPoints`, `limb`, `polarMound`, `clampGround` | `rock.js` | Rocks, crystals, mounds, branches, simple limbs |
| `loftRings`, `jitterRings`, `skin`, `paintedGeometry` | `creature.js` | Animal and character bodies (see `Cow`, `Horse`, `Bear`) |
| `delaunay`, `topSurface`, `sideStrip`, `insidePolygon` | `terrain.js` | Island and ground tops (see `MeadowIsland`) |
| `Fire`, `flameGeometry` | `fire.jsx` | Flames: torches, candles, forge, lanterns |
| `ribbon` | `cloth.js` | Cloth: flags, banners, sails, tents, awnings |
| `seeded`, `range`, `jitter`, `useGeometry` | `geometry.js` | Seeded randomness, vertex jitter, cached geometry |

### Existing models to reuse

- **Containers:** Barrel, BarrelStack, Bucket, ClayPot, BrokenPot, StoragePot, Crate, OpenCrate, TreasureChest
- **Nature:** BroadleafTree, PoplarTree, PineTree, FirTree, DeadTree, BrokenTrunk, Bush, LeafyPlant, GrassTuft, DeadBrush, all Rock* models, BoulderCluster, StoneSlabs, RuneStone, CloudCluster, FloatingIsland, SkyIslet, MeadowIsland, RiverIsland, WaterfallRock
- **Props:** Campfire, ChoppingStump, Firewood, Kindling, LogPile, HollowLog, HayBale, DockLantern, MooringPost, FishingNet, FishingTable, MarketTable, PlankBench, WoodenChair, SpitRoast, Sparkle
- **Structures:** Fence, StoneWall, Ladder, WoodenStairs, Signpost, Pier, DockPlatform, RopeBridge, MarketStall, PlankStall, HideRack, LookoutTower, WaterWheel, WatermillHouse, Observatory
- **Animals:** Bear, Bird, Cow, Deer, Horse
- **Vehicles:** HandCart, RailCart, Rowboat, HotAirBalloon

---

Each tier is split into 5 phases. A model that another model reuses is always in an earlier phase or tier, so build the phases in order. One phase is one build-and-check round, as in [CREATION_INSTRUCTIONS.md](CREATION_INSTRUCTIONS.md).

## Phase overview

| Tier | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Phase 5 |
|---|---|---|---|---|---|
| **1 Easy (73)** | Trees and plants (13) | Rocks, terrain and sky pieces (12) | Food and containers (14) | Tools, weapons, lights and magic (16) | Signs, small structures and characters (18) |
| **2 Medium (85)** | Plants, terrain and sky pieces (16) | Small animals (15) | Furniture, lights and farm props (17) | Gear, containers, vehicles and creatures (17) | Buildings and landmarks (20) |
| **3 Hard (42)** | Four-legged animals, first set (6) | Dog, Fox, Wolf, Boar and the base Villager figure (5) | Characters from the Villager (9) | Large buildings (12) | Machines, vehicles and large fantasy (10) |

---

## Tier 1: Easy (73 models)

### Phase 1: Trees and plants (13)
- [x] Oak Tree (wide round canopy). Reuses: BroadleafTree trunk and canopy method
- [x] Birch Tree (white trunk, black marks). Reuses: PoplarTree trunk, BroadleafTree canopy
- [x] Autumn Maple (orange canopy). Reuses: BroadleafTree with an autumn palette
- [x] Snowy Pine. Reuses: PineTree / FirTree with snow caps on the tiers
- [x] Cactus (saguaro). Reuses: `limb` (rock.js) for the arms
- [x] Cactus Cluster (prickly pear). Reuses: `blobPoints` + `hull` for the pads
- [x] Mushroom Cluster. Reuses: `seeded`, `jitter`
- [x] Giant Toadstool. Reuses: Mushroom Cluster cap and stem, scaled up
- [x] Tree Stump with Mushrooms. Reuses: ChoppingStump or BrokenTrunk, plus Mushroom Cluster
- [x] Reeds / Cattails. Reuses: GrassTuft blade method
- [x] Lily Pads with Flower. Reuses: `seeded` scatter
- [x] Flower Patch (mixed colours). Reuses: GrassTuft, LeafyPlant
- [x] Berry Bush. Reuses: Bush, plus berries

### Phase 2: Rocks, terrain and sky pieces (12)
- [x] Mossy Rock. Reuses: BoulderCluster / `boxPoints` + `hull`, with moss colour on the top faces
- [x] Crystal Cluster. Reuses: `hull` for each crystal
- [x] Small Hill / Mound. Reuses: `polarMound` (rock.js), GrassTuft
- [x] Stalagmite Group. Reuses: RockPillar / RockScatter method
- [x] Iceberg. Reuses: RockLedge / `boxPoints` + `hull` with an ice palette
- [x] Seashells and Starfish. Reuses: RockScatter layout
- [x] Desert Dune Rocks. Reuses: RockPlateau, RockRidge with a sand palette
- [x] Pond (water disc with a stone rim). Reuses: RockScatter stones, GrassTuft, the water material from RiverIsland
- [x] Floating Rock Chunk. Reuses: SkyIslet / FloatingIsland underside
- [x] Cloud Platform. Reuses: CloudCluster
- [x] Rune Pillar. Reuses: RuneStone, RockPillar
- [x] Portal Ring. Reuses: StoneWall blocks, Sparkle

### Phase 3: Food and containers (14)
- [x] Sack of Grain. Reuses: `jitter` on a soft box
- [x] Flour Sacks Stack. Reuses: Sack of Grain
- [x] Pumpkin. Reuses: `seeded`, `jitter`
- [x] Cheese Wheel. Reuses: MarketTable for display
- [x] Bread Loaves on a Board. Reuses: `board` (wood.js)
- [x] Kettle. Reuses: ClayPot body method
- [x] Mug and Tankard. Reuses: Bucket / Barrel stave method
- [x] Wine Bottle Set. Reuses: StoragePot lathe method
- [x] Wicker Basket. Reuses: Bucket shape
- [x] Amphora. Reuses: StoragePot / ClayPot lathe method
- [x] Water Trough. Reuses: `board`, the water material
- [x] Coin Pile and Sack. Reuses: TreasureChest coins, Sack of Grain
- [x] Wooden Bin / Compost Box. Reuses: Crate / OpenCrate
- [x] Keg on a Stand. Reuses: Barrel, `Beam`

### Phase 4: Tools, weapons, lights and magic (16)
- [x] Anvil. Reuses: ChoppingStump as the base
- [x] Grindstone. Reuses: `roundPost`, `Beam` for the frame
- [x] Stool. Reuses: WoodenChair legs and seat
- [x] Shovel. Reuses: `roundPost` for the handle
- [x] Axe in a Stump. Reuses: ChoppingStump
- [x] Candle / Candelabra. Reuses: `Fire` (fire.jsx)
- [x] Wall Torch. Reuses: `Fire`, `roundPost`
- [x] Sword. Reuses: `Box`
- [x] Shield. Reuses: `board` planks
- [x] Helmet. Reuses: `Flat` metal palette
- [x] Target (archery). Reuses: HayBale, `roundPost` legs
- [x] Anchor. Reuses: `Beam`
- [x] Rope Coil. Reuses: the rope from RopeBridge / FishingNet
- [x] Potion Bottles. Reuses: StoragePot / ClayPot lathe method
- [x] Crystal Ball. Reuses: Crystal Cluster stand idea, Sparkle
- [x] Cauldron. Reuses: ClayPot body, `Fire`, Kindling

### Phase 5: Signs, small structures and characters (18)
- [x] Mailbox. Reuses: `roundPost`, Signpost post
- [x] Notice Board. Reuses: Signpost posts, `board`
- [x] Flag on a Pole. Reuses: `ribbon` (cloth.js), `roundPost`
- [x] Banner. Reuses: `ribbon`, `Beam`
- [x] Tombstone Cross. Reuses: StoneSlabs stone palette
- [x] Tombstone / Grave. Reuses: StoneSlabs, RuneStone
- [x] Obelisk. Reuses: RuneStone carving method
- [x] Stone Circle. Reuses: RuneStone, StoneSlabs
- [x] Archway (stone). Reuses: StoneWall blocks
- [x] Wooden Gate. Reuses: Fence posts and rails
- [x] Picket Fence. Reuses: Fence
- [x] Tent (canvas). Reuses: `ribbon`, `roundPost`
- [x] Teepee. Reuses: `roundPost` poles, `ribbon`
- [x] Outhouse. Reuses: `board`, PlankStall roof
- [x] Floating Lantern. Reuses: DockLantern, `Fire`
- [x] Slime Blob. Reuses: `loftRings` + `skin` (creature.js)
- [x] Ghost. Reuses: `loftRings` + `skin`, `ribbon` for the hem
- [x] Snowman. Reuses: `blobPoints` + `hull`, Twig arms from Kindling

---

## Tier 2: Medium (85 models)

### Phase 1: Plants, terrain and sky pieces (16)
- [ ] Willow Tree (drooping strands). Reuses: BroadleafTree trunk, `ribbon` for the strands
- [ ] Palm Tree. Reuses: `limb` for a curved trunk, LeafyPlant leaf method
- [ ] Fern. Reuses: LeafyPlant
- [ ] Sunflowers. Reuses: LeafyPlant leaves, `roundPost` stems
- [ ] Bamboo Grove. Reuses: `roundPost` segments, GrassTuft
- [ ] Hanging Vines. Reuses: `ribbon`, LeafyPlant leaves
- [ ] Small Volcano. Reuses: MountainSpire / `polarMound`, `Fire`
- [ ] Cliff Arch. Reuses: RockLedge, RockRidge
- [ ] Coral Reef Chunk. Reuses: RockScatter base, `limb` branches
- [ ] Crystal Island. Reuses: FloatingIsland / SkyIslet, Crystal Cluster
- [ ] Magic Tree (glowing leaves). Reuses: BroadleafTree, Sparkle
- [ ] Rainbow Arch. Reuses: CloudCluster at each end
- [ ] Waterfall Cascade (stepped). Reuses: WaterfallRock, RockLedge
- [ ] Sky Anchor Chain. Reuses: SkyIslet, Anchor
- [ ] Wind Spirit Swirl. Reuses: `ribbon`, Sparkle
- [ ] Dragon Egg Nest. Reuses: Kindling / DeadBrush twigs, egg via `blobPoints`

### Phase 2: Small animals (15)
Animals reuse the body method of `Cow`, `Horse`, `Deer`, `Bear` and `Bird` (`loftRings`, `skin`, `paintedGeometry`).

- [ ] Fish (on a stand or swimming). Reuses: Bird body loft
- [ ] Snail. Reuses: creature loft, `limb`
- [ ] Frog. Reuses: Bird body, Bear legs
- [ ] Turtle. Reuses: Bear legs, `hull` shell
- [ ] Crab. Reuses: `limb` legs
- [ ] Butterfly. Reuses: Bird body, `ribbon` wings
- [ ] Beehive with Bees. Reuses: HayBale / ClayPot shape, MooringPost stand
- [ ] Chicken. Reuses: Bird
- [ ] Duck. Reuses: Bird
- [ ] Penguin. Reuses: Bird
- [ ] Seagull. Reuses: Bird
- [ ] Owl. Reuses: Bird
- [ ] Rabbit. Reuses: Deer / Bear body method
- [ ] Pig. Reuses: Cow body and legs
- [ ] Sheep. Reuses: Cow body and legs, `blobPoints` for the wool

### Phase 3: Furniture, lights and farm props (17)
- [ ] Wooden Table. Reuses: MarketTable, PlankBench
- [ ] Workbench. Reuses: FishingTable, MarketTable
- [ ] Bed (wooden frame). Reuses: PlankBench frame, HayBale mattress
- [ ] Bookshelf. Reuses: `board`, OpenCrate shelves
- [ ] Street Lamp. Reuses: DockLantern, MooringPost
- [ ] Lantern (hanging). Reuses: DockLantern
- [ ] Wheelbarrow. Reuses: HandCart wheel and tray
- [ ] Plough. Reuses: HandCart wheel, `Beam`
- [ ] Pitchfork and Rake. Reuses: `roundPost`, `Beam`
- [ ] Apple Basket. Reuses: Wicker Basket / Bucket
- [ ] Cabbage / Vegetable Crate. Reuses: OpenCrate, Bush / LeafyPlant for the cabbages
- [ ] Pumpkin Patch. Reuses: Pumpkin, LeafyPlant, GrassTuft
- [ ] Cooking Pot on a Tripod. Reuses: Campfire, SpitRoast tripod, ClayPot
- [ ] Fishing Rod. Reuses: FishingTable / FishingNet line
- [ ] Ship Wheel. Reuses: WaterWheel spoke method
- [ ] Bell (hanging). Reuses: ClayPot lathe, `Beam` frame
- [ ] Well Bucket and Rope. Reuses: Bucket, RopeBridge rope

### Phase 4: Gear, containers, vehicles and creatures (17)
- [ ] Training Dummy. Reuses: HayBale, `roundPost`
- [ ] Weapon Rack. Reuses: HideRack, Sword, Shield
- [ ] Bow and Quiver. Reuses: `limb`, Bucket for the quiver
- [ ] Spellbook on a Lectern. Reuses: Signpost post, `board`
- [ ] Gem Chest (open, overflowing). Reuses: TreasureChest, Crystal Cluster
- [ ] Toolbox. Reuses: Crate, Shovel / Pitchfork handles
- [ ] Jar Shelf. Reuses: StoragePot, ClayPot, Bookshelf
- [ ] Mimic Chest (with teeth). Reuses: TreasureChest
- [ ] Canoe. Reuses: Rowboat hull
- [ ] Raft. Reuses: LogPile logs, Rowboat oars
- [ ] Sled. Reuses: `board`, `Beam`
- [ ] Minecart on a Track. Reuses: RailCart
- [ ] Hay Wagon. Reuses: HandCart wheels and bed, HayBale
- [ ] Sailboat. Reuses: Rowboat hull, `ribbon` sail
- [ ] Hand Glider. Reuses: `ribbon`, `Beam`
- [ ] Mushroom Creature. Reuses: Giant Toadstool, `limb` legs
- [ ] Golem (stone). Reuses: BoulderCluster / `boxPoints` + `hull`, `limb`

### Phase 5: Buildings and landmarks (20)
- [ ] Well (stone, with a bucket and winch). Reuses: StoneWall blocks, Bucket, `Beam`, PlankStall roof
- [ ] Shed / Tool Shack. Reuses: PlankStall, `board`
- [ ] Chicken Coop. Reuses: Shed, Ladder, Fence
- [ ] Cottage (thatched roof). Reuses: WatermillHouse walls and windows, HayBale thatch colour
- [ ] Log Cabin. Reuses: LogPile / `roundPost` logs, WatermillHouse roof
- [ ] Yurt. Reuses: `ribbon`, `roundPost`
- [ ] Gazebo. Reuses: MarketStall roof, Fence rails
- [ ] Torii-style Gate. Reuses: `roundPost`, `Beam`
- [ ] Ruined Columns. Reuses: RockPillar, StoneSlabs
- [ ] Stone Bridge (arched). Reuses: StoneWall blocks
- [ ] Wooden Bridge (flat). Reuses: Pier, DockPlatform, Fence rails
- [ ] Castle Wall Segment. Reuses: StoneWall
- [ ] Guard Tower. Reuses: LookoutTower, StoneWall
- [ ] Watchtower Ruin. Reuses: Guard Tower, RockScatter rubble
- [ ] Bell Tower. Reuses: LookoutTower, Bell
- [ ] Lighthouse. Reuses: Observatory tower, DockLantern
- [ ] Mine Entrance. Reuses: RockLedge, `Beam` frame, RailCart
- [ ] Granary / Silo. Reuses: Barrel staves, Observatory dome
- [ ] Fountain. Reuses: StoneWall blocks, WaterfallRock water
- [ ] Scarecrow. Reuses: `roundPost`, Sack of Grain head, HayBale

---

## Tier 3: Hard (42 models)

### Phase 1: Four-legged animals, first set (6)
Animals reuse the body, leg and head method of `Cow`, `Horse`, `Deer` and `Bear`.

- [ ] Rooster. Reuses: Chicken (built in Tier 2)
- [ ] Squirrel. Reuses: Bear body method, scaled down
- [ ] Cat. Reuses: Deer / Horse legs, Bear head
- [ ] Goat. Reuses: Deer
- [ ] Donkey. Reuses: Horse
- [ ] Moose. Reuses: Deer, with wider antlers

### Phase 2: Animals built from Phase 1, plus the base figure (5)
- [ ] Dog. Reuses: Cat (built first)
- [ ] Fox. Reuses: Dog
- [ ] Wolf. Reuses: Dog
- [ ] Boar. Reuses: Pig (built in Tier 2)
- [ ] Villager (blocky). Reuses: `loftRings` + `skin`, `limb`

### Phase 3: Characters from the Villager (9)
Every character reuses the Villager from Phase 2 and changes only its props and colours.

- [ ] Farmer. Reuses: Villager, Pitchfork
- [ ] Knight. Reuses: Villager, Helmet, Sword, Shield
- [ ] Wizard. Reuses: Villager, `ribbon` robe, Spellbook
- [ ] Archer. Reuses: Villager, Bow and Quiver
- [ ] Merchant. Reuses: Villager, Coin Pile and Sack
- [ ] Fisherman. Reuses: Villager, Fishing Rod
- [ ] Blacksmith. Reuses: Villager, Anvil
- [ ] Skeleton. Reuses: Villager joints, `limb` bones
- [ ] Goblin. Reuses: Villager, scaled and recoloured

### Phase 4: Large buildings (12)
- [ ] Windmill. Reuses: WatermillHouse, WaterWheel hub, `ribbon` sails
- [ ] Barn. Reuses: Shed, HayBale, Ladder
- [ ] Blacksmith Forge. Reuses: Anvil, `Fire`, StoneWall, PlankStall roof
- [ ] Tavern. Reuses: WatermillHouse walls and windows, Signpost sign, Barrel
- [ ] Chapel / Small Church. Reuses: WatermillHouse walls, Bell Tower
- [ ] Castle Gate. Reuses: Castle Wall Segment, Guard Tower, Wooden Gate
- [ ] Treehouse. Reuses: BroadleafTree, DockPlatform, Ladder, RopeBridge
- [ ] Stilt House. Reuses: Pier posts, WatermillHouse, Ladder
- [ ] Greenhouse. Reuses: `Beam` frame, LeafyPlant, ClayPot
- [ ] Pagoda (small). Reuses: Gazebo roof, `roundPost`
- [ ] Statue on a Plinth. Reuses: StoneSlabs plinth, a character body
- [ ] Wizard Tower. Reuses: Observatory, LookoutTower, Sparkle

### Phase 5: Machines, vehicles and large fantasy (10)
- [ ] Wagon (covered). Reuses: HandCart wheels, `ribbon` cover
- [ ] Carriage. Reuses: Covered Wagon chassis, WatermillHouse windows
- [ ] Pirate Ship (small). Reuses: Rowboat hull method, Sailboat sail, Flag on a Pole
- [ ] Bicycle. Reuses: WaterWheel spoke method, `Beam` frame
- [ ] Tractor. Reuses: HandCart / WaterWheel wheels
- [ ] Steam Train Engine. Reuses: RailCart, Barrel boiler shape
- [ ] Airship. Reuses: HotAirBalloon envelope and basket, Rowboat hull
- [ ] Hot Rod Car. Reuses: Tractor wheels
- [ ] Small Dragon. Reuses: Horse / Deer body method, Bird wings, `ribbon`
- [ ] Hanging Garden Island. Reuses: MeadowIsland, Hanging Vines, Flower Patch
