# Faction War: design sheet (draft for approval)

Faction War is **online only**. Every player of a faction shares **one super base on a massive map**. The factions get **one week to prepare**, then the three bases go to war. Command only: you build and order troops, you do not drive a unit.

## The cycle: one war a week-long season
| Phase | Length | What happens |
|---|---|---|
| **Preparation** | 7 days | Each faction's players build their super base together. The bases are walled off from each other by fog and distance: no fighting. |
| **War** | about 1 to 2 hours, fixed start time | The borders open. The three factions fight on the same map. A side wins by destroying every enemy Core, or by holding the most Core health at the final bell. |
| **Aftermath** | a day | Results, rewards and ranking posted. Damage is partly repaired, then the next season starts with a fresh map. |

- **The base is persistent.** It lives on the server the whole week, whether anyone is logged in or not. Players drop in and out; the work stays.
- **Preparation is the real game.** What you built, trained and researched in seven days decides the war. Nothing you do in the war itself can be saved up from before it.
- **No offline mode.** Faction War is not in the single-player game. A local test harness exists only for developers.

## The massive map
- One map per season, much larger than the base-game and Survivor maps, with three large regions (one per faction), each with its own ore, ground and approach lanes. Mirror-balanced in resources, not in looks.
- A neutral middle ground with contested ore and chokepoints. The war is fought here and at the borders.
- Fog of war for each side, shared by everyone on it.

## The super base
- **One Core per side**, the faction's headquarters at a larger scale. Everyone on the side builds around it.
- **One shared pool** of credits, power and research for the side. Harvesters and refineries feed it around the clock.
- **Many hands at once.** Dozens of players place, upgrade, sell and repair at the same time. Every action is an order to the server; the server keeps the one true base.
- **Build rights.** Any member may place buildings inside the base ring. A player owns what they place (shown on hover), and the side's **Marshal** may override anything.
- **Zones and claims.** To stop players overlapping, the base is split into **zones** (power, economy, defence, production, research). A member *claims* a zone to plan it; others can still add to it. Claims expire after a day of inactivity.
- **Build queue and limits.** Big structures take real time and a shared pool of **build slots**, so one player cannot flood the base, and many hands add up to something large over a week.
- **Contribution record.** The server logs what each member built, paid and trained. It drives rewards and answers "who sold the refinery".

## Roles
- **Marshal:** sets the plan with map pings and zone claims, may sell anything, calls the attack. Chosen by election at the start of each season; can be re-elected or replaced by a vote.
- **Builder / Quartermaster / Commander:** not locked positions, but the interface groups tools this way. Anyone can do any of them.
- **Command only:** the side panel, radar and build menus of the base game, plus group orders, rally points, and map pings the whole side sees.

## Units and balance
- Each faction trains its own roster (the 6 troops of each faction already built). The war is decided by what was **trained and kept alive** through the week, by research, and by the army you bring to the bell.
- **Counters, not numbers:** each troop is strong against one type and weak against another. Three sides means each faction counters one rival and is countered by the other.
- **No friendly fire.** Troops auto-fight what they see; orders override.
- **Army cap** scales with the side's power and barracks, so a few active players can still field an army, and a crowd cannot field an infinite one.

## Online
- **Authoritative server.** The server holds the world and runs the simulation; clients send orders and draw the result. Nobody can cheat by editing their client.
- **Persistent world and saves.** The base is saved to disk every few seconds. A crash costs seconds, not a week.
- **Offline progress.** While nobody is logged in, harvesters keep mining, factories finish, research completes. No fighting can happen during preparation, so nothing is lost.
- **Lots of orders:** orders are small and batched each server tick. The server sends each client only what its side can see.
- **Deterministic sim** so the war can be replayed from the saved orders and spectated afterwards.
- **Accounts** as in the Online section of `design.md` (username, password, scrypt hashes, lockouts), and a faction chosen at account creation or at the start of a season.
- **Disconnects:** your troops keep fighting on auto, you rejoin at any time.
- **Rewards:** credits, stars and a rank in the war ranking; contribution counts for as much as the result. A war loss never costs your personal base.

## Build order (each step playable and testable)
1. **World server:** accounts, one persistent shared base, orders and snapshots. Two testers can build the same base.
2. **The massive map and the shared-base rules:** zones, claims, build slots, Marshal, contribution log.
3. **Preparation week loop:** offline progress, saving, the clock and the season state, with the war locked.
4. **The war:** borders open, three sides fight, win conditions, results screen.
5. **Polish:** replays, spectators, ranking, rewards, reconnection, load testing with many bots.

## What this needs that does not exist yet
- **A game server.** The repo has no server code today. This needs a stack choice and, per `CLAUDE.md`, **your OK before I install any packages**. I would suggest Node with a plain WebSocket library, since the game and its tools are already TypeScript.
- **A database or save format** for the persistent world.
- **A massive three-region map**, much larger than `WAR_HALF = 220`.
- **A season scheduler** (the clock for the week and the war bell).
- **Hosting.** The server has to be up for a full week. `design.md` already lists public hosting with HTTPS as not built.

## Open questions for you
1. Is the war a **fixed time** (for example, Sunday at a set hour for everyone), or when a side is ready?
2. How **big** is "massive"? Suggestion: 4 times each side of `WAR_HALF` per region, which keeps the map loadable.
3. Can players **switch faction** between seasons?
4. Should the neutral ground be fought over **during** preparation (small raids), or only in the war?
5. Which server stack and where does it run? (Node plus WebSocket, on a hosting service you choose.)
