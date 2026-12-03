# Colony

An original game. Read `docs/design.md` first: it holds the systems, mechanics and numbers.

- Setting: space colonies. Full 3D with a fixed camera, pixel-art look.
- `src/engine` is a copy of the user's Anaroch engine. Use the engine only, none of Anaroch's art,
  audio or game code.
- Everything is original: no names, units, art, sound, screen layout or look from any existing game.
- Art tools: Blockbench (`G:\GitHub\Blockbench`, export GLB) and Aseprite
  (`D:\program files (x86)\steam\steamapps\common\Aseprite\Aseprite.exe`).
- Earlier original prototype, for reference: `G:\GitHub\Survivor`.
- State: command vehicle drive-and-deploy works in `src/game` (`npm run dev`, port 5187); including first-launch username,
  faction and map choice, and first base building (`base.ts`), saved progression, goals and faction rosters (`progression.ts`; names and numbers are placeholders). A first Survivor run (`survivor/`) records runs and pays credits. The game starts in the base; Survivor is entered from inside it (user's rule: no base/Survivor choice at start). Ask before downloading packages (`npm install`). Don't push without permission.
