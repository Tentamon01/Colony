import { skinHud, wearFaction } from './hudSkin';
import { preloadUnits } from './art/smoothUnits';
import { preloadSmooth } from './art/smoothModels';
import { preloadCrafted } from './art/crafted';
import { Engine } from '@engine/index';
import { ColonyScene } from './colonyScene';
import { firstLaunch } from './firstLaunch';
import { hub } from './hub';
import { decorate } from './icons';
import { PixelRenderer } from './pixelRenderer';
import { clearProfile, loadProfile, saveProfile } from './profile';
import { clearSave, loadSave, writeSave } from './storage';
import { initSound, openSettings } from './sound';
import { RunScene } from './survivor/runScene';
import { runSetup } from './survivor/setup';
import { skirmishSetup } from './match/skirmishSetup';
import { SkirmishScene } from './match/skirmishScene';

/** Set for one reload: the player asked to go out from the base. */
const GO = 'colony.survivor';
const SKIRMISH = 'colony.skirmish';

const el = (id: string) => document.querySelector<HTMLElement>(id)!;
const canvas = document.querySelector<HTMLCanvasElement>('#game')!;
// Right click belongs to the game: never the browser's menu.
document.addEventListener('contextmenu', (e) => e.preventDefault());
const engine = new Engine({ canvas, renderer: new PixelRenderer() });
engine.start();
// Units made in Blender are fetched before any scene needs them.
await Promise.all([preloadUnits(), preloadSmooth(), preloadCrafted()]);
if (import.meta.env.DEV) Object.assign(window, { engine });

let profile = loadProfile();
if (!profile) { profile = await firstLaunch(); clearSave(); saveProfile(profile); }
const save = loadSave();
wearFaction(profile.faction);

// The game always starts in the base. Survivor is entered from there; reloading the page saves the base first.
const goingOut = sessionStorage.getItem(GO) === '1';
sessionStorage.removeItem(GO);
const goingToWar = sessionStorage.getItem(SKIRMISH) === '1';
sessionStorage.removeItem(SKIRMISH);
const setup = goingOut ? await runSetup(save, profile.faction.id) : null;
const skirmish = goingToWar ? await skirmishSetup(profile) : null;
initSound(setup || skirmish ? 'combat' : 'base', profile.faction.id);

if (skirmish) {
  el('#hud').hidden = false;
  skinHud(profile.faction);
  decorate(document);
  await engine.scenes.goto(new SkirmishScene(profile, skirmish));
} else if (setup) {
  el('#hud').hidden = true;
  await engine.scenes.goto(new RunScene(profile, save, setup.unit, setup.difficulty, setup.stage, setup.area));
} else {
  document.body.classList.add('playing');
  skinHud(profile.faction);
  el('#panel').hidden = false;
  el('#who').textContent = `${profile.name} · ${profile.faction.name}`;
  el('#playSurvivor').addEventListener('click', () => { sessionStorage.setItem(GO, '1'); location.reload(); });
  el('#playSkirmish').addEventListener('click', () => { sessionStorage.setItem(SKIRMISH, '1'); location.reload(); });
  const peaceful = document.querySelector<HTMLInputElement>('#peaceful')!;
  peaceful.checked = !!save.peaceful;
  peaceful.addEventListener('change', () => { save.peaceful = peaceful.checked; writeSave(save); peaceful.blur(); });
  el('#openSettings').addEventListener('click', openSettings);
  el('#restart').addEventListener('click', () => {
    if (!confirm('Erase your saved base, credits and unlocks?')) return;
    // The base saves itself as the page closes: stop that first.
    engine.scenes.pop(); clearProfile(); clearSave(); location.reload();
  });
  hub(save, profile.faction.id);
  decorate(document);
  await engine.scenes.goto(new ColonyScene(profile, save));
}
canvas.focus();
