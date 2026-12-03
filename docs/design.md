# Game design: systems and mechanics

The ideas and numbers of the earlier project, written without any other game's names, art or
content. Names here are plain placeholders to be replaced with the new game's own.

## View and controls
- Fixed angled (isometric-style) camera. It scrolls and follows; it never rotates.
- Pixel-art look. Fog of war in every mode: unexplored ground is black, enemies under it are
  hidden, harvesters only mine discovered deposits.
- Survivor: WASD / arrows / stick / touch drag; weapons fire alone; Esc pauses; B builds.
- Base: camera on WASD / arrows only (no edge scrolling), right-drag pans, drag-box selection,
  right-click move, orders Stay / Scout / Patrol (checkpoints) / Auto; units walk around buildings.

## First launch
The game always starts in base mode; Survivor is entered from within it (no mode choice at start).
Username (2-24 characters) -> choose a faction -> choose one of five small maps -> drive the
command vehicle anywhere and deploy it (E, button, or click it again) into the headquarters.
No troops or raids before that. A new player has only the command vehicle (which becomes the
headquarters) and 0 credits; goals unlock units and more buildings.
Units and buildings are locked to their faction. A new account has exactly one playable unit.

## Survivor mode
- 10-minute run; final boss at 10:00; destroying it wins. Mid-boss at 5:00.
- Unit roster with unlock + recruit cost; secret units; each has health, speed, armour, starting weapons
  and sometimes a perk (damage per 10 levels, extra experience, flies over terrain).
- Ore pickups give experience: next level needs round(5 + 4.5l + 0.3l^2), l = level - 1.
- Up to 6 weapons (8 levels) and 6 passives (5 levels). Max weapon + its partner passive + a supply
  drop = evolved weapon.

| Weapon type | Cooldown (s) | Damage | Count | Notes |
|---|---|---|---|---|
| Rapid gun | 0.5-0.24 | 13-34 | 1, +1 at 3 and 6 | range 6.5 |
| Cannon | 1.05-0.55 | 32-85 | 1, +1 at 3 and 6 | blast 0.55 |
| Chain lightning | 1.7-0.9 | 26-70 | 2 + level jumps | |
| Homing missiles | 2.3-1.25 | 22-48 | 1 + level | blast 0.9 |
| Piercing beam | 2.6-1.3 | 45-120 | 1, 3 at 4, 5 at 7 | line |
| Aura | 0.5 | 11-26 | - | radius 1.6-3.4, pushes back |
| Orbiting drones | 0.45 | 16-38 | 1 + level/2 | |
| Planted bombs | 3-1.6 | 60-150 | 1 + (level-1)/2 | blast 1.5-2.4 |
| Rocket strike | 8-4 | 160-420 | 1, 2 at 5 | hits densest crowd |

Passives: +20 HP and +1 armour; +8% speed; +10% experience; +30% pickup range; -6% cooldowns;
+12% blast and +5% damage; +0.5 HP/s.

- Enemy tiers per faction: infantry, fast, infantry II, special, fast vehicle, elite, light vehicle,
  heavy vehicle, plus mid and final boss. Tiers start at 0, 40, 90, 150, 170, 260, 330, 390 s.
- Hordes: rings at 2:00, 3:20, 7:00, 8:30. Caps: 420 enemies, 450 pickups.
- You never fight your own faction.
- Ranks, shown by size and colour (soldiers share one base height; vehicles keep their size):
  normal x1; rare x1.15 blue; champion x1.3 green; elite x1.45 purple; mini-boss x1.8 orange;
  final boss x2.3 gold.
- Difficulties (health / spawn / damage): easy 0.75/0.8/0.7, normal 1/1/1, hard 1.35/1.2/1.3.
- Random events every 3-5 minutes: enemy air drop, lightning storm, friendly reinforcements,
  nuclear warning, invulnerability, time slow, ore boom, supply air drop, drone swarm.
- Supply crates (heal, magnet, bomb, supplies), credit drops, a secret boss with its own condition.
- Mini build (B), paid with the run's credits: mini refinery (only within 6 cells of discovered ore;
  slow truck, speed 1.3, 4 s mining, 60 credits and 4 experience per load, gems double) and a small
  defence that enemies can wear down. Limits: 2 refineries, 4 defences.
- Faint glowing bullets so shots can be seen and dodged. Units drawn between simulation ticks.

## Progression
- Credits persist. About 37 long-term goals (survive times, levels, kills, bosses, supply drops,
  evolutions, stages, hard wins, builds, secrets with cryptic hints) unlock units, weapons,
  passives, stages and buildings.
- Six stages, each unlocked by the previous; story briefings per chapter and an archive.
- Results screen with unlocks; records of best time, kills, level, wins.

## Base
- Each faction has its own base and ranks; credits are shared.
- Headquarters supplies 50 power and can be plundered but never destroyed.
- Upgrade buildings give permanent run bonuses (ranks, first price):
  damage +5% (5, 200); health +10% (3, 200); armour +1 (3, 600); repair +0.1 HP/s (5, 200);
  credits +10% (5, 200); experience +3% (5, 900); pickup +25% (2, 300); cooldown -2.5% (2, 900);
  blast +5% (2, 300); speed +5% (2, 600); luck +10% (3, 600); extra projectile (1, 5000, locked);
  revival (1, 10000, locked); tougher enemies for more reward +10% (5, 1666, locked).
- Free placement near existing buildings (radius 7), upgrade, sell, repair (1 credit per 4 HP).
  A destroyed building loses its ranks.
- Power plants supply 100 + 75 x rank. Short of power: powered defences stop, others fire half
  speed, radar goes dark.
- Defences (cost, HP, range, damage/s, power): gun post 500,500,5,14,0; beam tower
  1500,700,7,40,75; missile battery 1000,800,8,22,50; lightning tower 1500,700,6.5,45,75;
  gatling 700,800,6,22,25.
- Refinery sends harvesters (1, 2 at rank 3, 3 at rank 5); a load is 150 x (1 + 0.15 x (rank-1)),
  gems double. Maps keep only a few ore fields (about 3).
- Guards and scouts come with the barracks and respawn.
- Raids: rare (first after 5-8 minutes, then every 8-15), warned, can strike during a run and are
  fought out and reported on return. Peaceful mode: no raids, offline.
- Building looks ("skins") can be chosen without changing what a building does.
- Radar minimap, side panel with build buttons, spoken announcements.

## Online
- Account with username and password (scrypt hashes, 5 wrong tries = 5-minute lock).
- Publish your base; attack others with your chosen unit for up to 3 minutes.
- Stars: half destroyed, headquarters plundered, fully destroyed. Loot: up to 20% of the
  defender's credits (max 5000), x min(1, 0.7 x destruction + 0.3 if plundered).
- One star or more wins; the defender gets a 4-hour shield. Win/loss ranking and leaderboard,
  inbox of attacks, deterministic replays (seed + inputs).
- Server validates everything it stores.

## Factions
- Several playable factions, each with its own roster, base, announcer and music; buildings that do
  the same job are one building with other looks.
- Faction War (later): players of a faction build a shared super base; factions fight each other.

## Tools and extras
- Developer-only in-game editor (F2): rewrite any text on screen, change any game value; saved to
  one file that every build applies.
- Jukebox, sound and music volume, damage numbers option.

## Player's wording preferences
- Headquarters: "Enemies can damage and steal resources but will never be destroyed."
- Bomb weapon: "Plants bombs on enemies."

## Wanted next (not built)
Custom base screen with room for more buttons; password reset; remembered content folders; offline
raids, walls, damage states; squad attacks and revenge from the inbox; public hosting with HTTPS.
