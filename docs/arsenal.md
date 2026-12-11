# Arsenal for matches: air, sea, walls, towers and more (DRAFT for approval, nothing built)

Today a match has 5 buildings (headquarters, power plant, refinery, barracks, gun post) and 3 units
(hauler, trooper, heavy). This sheet is what to add. It builds on `docs/roster.md`, which lists the
faction-specific names; here the focus is the rules each piece needs. Every piece is shared by the three
factions at first (each faction keeps its multipliers and its own look), and gets faction names and
models once the rules feel right.

## 1. How things move (the foundation)

Three movement kinds, so one rule set serves everything:

| Kind | Walks on | Blocked by | Notes |
|---|---|---|---|
| Land | dry ground, fords | deep water, cliffs, buildings, walls | what we have now |
| Sea | deep water and fords | land, cliffs, buildings | needs lakes and rivers wide enough (Heartlake, Ringwater, Far Shores, Forked Waters) |
| Air | everything | nothing | ignores terrain; only anti-air and air units can hit it; needs an airfield to rearm and land |

Cargo: transports carry up to N land units. Load by ordering units to the transport, unload at a spot.
Sea transports unload onto any shore; air transports onto any dry ground.

## 2. New buildings

| Building | Purpose | Needs | Cost | Notes |
|---|---|---|---|---|
| **Fence** | cheap wall, drawn as a line by dragging | none | 25 per piece | stops land units, ships can't cross it; shot through freely by towers behind it |
| **Gate** | opens for your own units | fence | 75 | closed to enemies |
| **Guard tower** | long-range sniper, sees far | barracks | 400 | hits land only; 1 shot, high damage |
| **Gun post** (have) | short-range rapid fire | none | 500 | hits land only |
| **Flak tower** | anti-air | radar | 450 | hits air only |
| **Cannon bastion** | heavy slow big-damage defence | tech centre | 900 | land only, area damage |
| **Motor works** | builds vehicles | refinery | 1000 | tanks, artillery, land transport |
| **Airfield** | builds, rearms and lands aircraft; 4 pads | motor works | 1200 | |
| **Shipyard** | builds ships; must touch deep water | motor works | 1100 | the placement ring turns blue near water; ships spawn in the water |
| **Radar** | shows the whole map on the minimap; unlocks flak and air | power | 700 | needs power or goes dark |
| **Depot** | extra ore storage, units repair here | refinery | 500 | |
| **Tech centre** | unlocks top units and the support power | radar | 1500 | |
| **Superweapon** | one big strike every few minutes | tech centre | 3000 | one per faction, announced to all players |

## 3. New units

| Unit | Kind | Built at | Cost | Role |
|---|---|---|---|---|
| Sapper | land | barracks | 200 | captures an enemy building and is used up doing it |
| Flak trooper | land | barracks | 250 | anti-air infantry |
| Marksman | land | barracks | 300 | long range, weak up close |
| Tank | land | motor works | 700 | main battle |
| Mortar | land | motor works | 650 | artillery, outranges towers, slow |
| Flak wagon | land | motor works | 600 | anti-air vehicle |
| Mule | land | motor works | 500 | carries 6 land units |
| Siege crawler | land | tech centre | 1400 | wrecks buildings |
| Gunship | air | airfield | 900 | fast, hits land and air, must rearm |
| Bomber | air | airfield | 1100 | big damage on buildings, drops once per sortie |
| Skyhook | air | airfield | 800 | carries 4 land units over any terrain |
| Patrol boat | sea | shipyard | 600 | fast, light gun, hits sea and land |
| Gunboat | sea | shipyard | 900 | long range shore bombardment |
| Hull | sea | shipyard | 800 | carries 8 land units to any shore |
| Hunter | sea | shipyard | 1000 | hits sea only, anti-ship |

Counters: flak beats air, air beats ground, ground beats ships on shore, ships beat towers on the coast,
towers beat infantry. Nothing hits everything.

## 4. Rules each piece asks of the simulation

- **Unit kind and movement kind**, plus *can hit* flags (land, sea, air) on every weapon.
- **Pathing**: separate walkability grids for land and sea; air flies straight.
- **Placement**: shipyard needs deep water within reach; fences snap to a grid and place along a drawn line.
- **Cargo and rearm**: `load`, `unload` and `rearm` orders; ammo for air units.
- **Computer commanders** learn: build defences along a ring, build an airfield and fly a group, build ships on water maps, escort transports.
- **Display**: air units draw above everything with a shadow on the ground; ships bob on the water; fences are drawn as joined segments.

## 5. Build order (each step playable and tested headless before the next)

1. Movement kinds and *can hit* flags, then **fences, gates, guard towers, flak tower**.
2. **Motor works and vehicles** (tank, mortar, mule, flak wagon), **cargo**.
3. **Airfield and air units**, rearm, **flak**.
4. **Shipyard and ships**, sea pathing, naval transport; sea maps only get a shipyard button.
5. **Radar, depot, tech centre**, then the **superweapon** and support power.
6. Computer commanders use each step as it lands.

Art follows the rule of `samples-before-bulk`: after step 1 you see sample models for a fence, a tower and
one unit in each faction's style; I go on only once you like them. All models are smooth and worn (no blocky models).

## 6. Open questions for you

1. Shared roster for all three factions with different looks and stat multipliers, or fully different units per faction (as in `roster.md`)?
2. Should there be a population or unit cap per player? 8 players with unlimited units may be heavy.
3. Superweapon in this phase, or later?
4. Naval units on maps that have no water: the shipyard simply can't be placed. Fine?
