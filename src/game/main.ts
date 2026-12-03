import { Engine } from '@engine/index';
import { ColonyScene } from './colonyScene';
import { firstLaunch } from './firstLaunch';
import { hub } from './hub';
import { decorate } from './icons';
import { PixelRenderer } from './pixelRenderer';
import { clearProfile, loadProfile, saveProfile } from './profile';
import { clearSave, loadSave, writeSave } from './storage';
import { RunScene } from './survivor/runScene';
import { runSetup } from './survivor/setup';

/** Set for one reload: the player asked to go out from the base. */
const GO = 'colony.survivor';

const el = (id: string) => document.querySelector<HTMLElement>(id)!;
const canvas = document.querySelector<HTMLCanvasElement>('#game')!;
const engine = new Engine({ canvas, renderer: new PixelRenderer() });
engine.start();
if (import.meta.env.DEV) Object.assign(window, { engine });

let profile = loadProfile();
if (!profile) { profile = await firstLaunch(); clearSave(); saveProfile(profile); }
const save = loadSave();

// The game always starts in the base. Survivor is entered from there; reloading the page saves the base first.
const goingOut = sessionStorage.getItem(GO) === '1';
sessionStorage.removeItem(GO);
const setup = goingOut ? await runSetup(save, profile.faction.id) : null;

if (setup) {
  el('#hud').hidden = true;
  await engine.scenes.goto(new RunScene(profile, save, setup.unit, setup.difficulty, setup.stage, setup.area));
} else {
  document.body.classList.add('playing');
  el('#panel').hidden = false;
  el('#who').textContent = `${profile.name} · ${profile.faction.name}`;
  el('#playSurvivor').addEventListener('click', () => { sessionStorage.setItem(GO, '1'); location.reload(); });
  const peaceful = document.querySelector<HTMLInputElement>('#peaceful')!;
  peaceful.checked = !!save.peaceful;
  peaceful.addEventListener('change', () => { save.peaceful = peaceful.checked; writeSave(save); peaceful.blur(); });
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
