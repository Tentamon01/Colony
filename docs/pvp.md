# PvP matches: design sheet (draft for approval)

Classic real-time strategy, player against player: **1v1, 2v2, 3v3, 1v1v1, 1v1v1v1, 2v2v2** and any other split up to 8 players. Each player starts with a command vehicle, deploys a base, builds, trains and fights until one side is left.

This is the foundation for Faction War: it builds the server, the live simulation and the lobby that Faction War then reuses at a larger scale. It comes first.

## A match
- **Start:** every player gets a command vehicle on a start point of a **mirrored map** (the 12 war maps today have two corners; PvP needs 2 to 8 start points). Deploy it into the headquarters, as in the base game.
- **Economy:** ore, refineries and harvesters, power, as the base game plays. Start credits are a lobby setting.
- **Build and train:** the player's chosen faction's buildings and troops. Fog of war for everyone; allies share vision.
- **Win:** a side wins when every enemy headquarters and production building is destroyed. Players who lose all buildings are out and may keep watching.
- **Teams:** allies share vision and can give each other credits and units. Allies cannot hurt each other.
- **Draw and surrender:** a vote to draw if every player agrees; any player can concede.
- **Length:** 10 to 30 minutes typically.

## Setups
| Setup | Players | Notes |
|---|---|---|
| 1v1 | 2 | The ranked default. |
| 2v2, 3v3 | 4, 6 | Teams share vision, can send credits. |
| 1v1v1, 1v1v1v1 | 3, 4 | Free for all; alliances are not allowed. |
| Mixed (2v1v1, 2v2v2) | any up to 8 | Custom games only. |

## Factions and balance
- Any player may play **any of the three factions** (Bastion Charter, Cinder Tribunal, Null Choir), with its own roster, buildings, base and music. Mirror matches are allowed.
- **Roles, not copies:** the factions differ in how they play (Bastion armoured and slow, Cinder aggressive and heavy, Null Choir fast and fragile). Strengths and counters are set in one balance table, kept in a data file, so it can be tuned without a new build.
- **No hidden randomness** in combat, so every result is explained by what the players did.

## Command
- **Command only.** Select, move, attack, attack-move, guard, patrol, set a rally point, group on number keys, queue builds, sell, repair.
- **Camera:** the base game's. The minimap pings alerts (under attack, building complete).
- **Chat and pings** for teams; quick-chat lines for the rest.

## Online
- **Authoritative server.** The server runs the simulation. Clients send orders and draw the result. No client can cheat.
- **Deterministic simulation.** Same map seed plus same orders gives the same match, so replays, spectating and reconnect all come from the order log. The simulation uses fixed-step integer maths, never `Math.random()` or frame time.
- **Tick rate:** 20 simulation ticks per second on the server, clients draw smoothly between them.
- **Lobbies:** create or join, pick faction, colour and team, host picks the map and setup, everyone readies, countdown.
- **Matchmaking:** a ranked queue for 1v1 and 2v2, with a rating.
- **Disconnect:** the match keeps running; the player's army fights on auto-defend, and they may rejoin. A player gone for 90 seconds is counted as having conceded.
- **Accounts** as in the Online section of `design.md`.
- **Replays and spectators** from the order log.

## Maps
- The 12 war maps get a start-point count of 2 (existing). New maps for **3, 4, 6 and 8 players**: mirrored or rotated so no start is favoured, each with a safe ore field and a contested one.
- Map sizes: small (1v1, 2 start points), medium (2v2 and 3 to 4 players), large (6 to 8 players).

## Build order (each step playable and testable)
1. **A deterministic simulation core**, separated from drawing, that runs a whole match from a seed and orders (testable without a screen).
2. **Local skirmish with computer commanders** on one machine, to prove the rules, balance and AI before any network. For developers and testing only; the shipped mode is online.
3. **Game server:** accounts, lobby, authoritative ticks, orders and snapshots, between two clients.
4. **More players and teams:** 3 to 8 players, allies, shared vision, credit and unit gifts.
5. **Matchmaking, ranking, replays, spectating, reconnect.**
6. **Balance pass** on all three factions, with the table in data.

## What this needs that does not exist yet
- A **game server** and, per `CLAUDE.md`, **your OK before I install any packages**. I would suggest Node with a plain WebSocket library, since everything is already TypeScript.
- A **deterministic simulation core**. Survivor's simulation is local and real-time; the base game's is not made to be re-run from orders. This is the largest piece of new code.
- Maps with 3 to 8 start points.
- A **computer commander** (for testing and for filling a slot after a disconnect).
- **Hosting** (not yet built, listed in `design.md`).

## Open questions for you
1. Max players: is **8** right, or should it stop at 4?
2. **All three factions in every match**, or should a match pick from a smaller set at start (a "draft")?
3. Should there be a **ranked ladder** from the start, or only custom games first?
4. Computer opponents in the shipped game, or **PvP only**?
5. Which server stack, and where will it be hosted?
