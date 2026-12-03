import { Engine } from '@engine/index';
import { ColonyScene } from './colonyScene';
import { firstLaunch } from './firstLaunch';
import { hub } from './hub';
import { RunScene } from './survivor/runScene';
import { runSetup } from './survivor/setup';
import { PixelRenderer } from './pixelRenderer';
import { clearProfile, loadProfile, saveProfile } from './profile';
import { clearSave, loadSave } from './storage';

const el = (id: string) => document.querySelector<HTMLElement>(id)!;
const canvas = document.querySelector<HTMLCanvasElement>('#game')!;
const engine = new Engine({ canvas, renderer: new PixelRenderer() });
engine.start();
if (import.meta.env.DEV) Object.assign(window, { engine });

// The title screen.
let profile = loadProfile();
el('#profile').textContent = profile ? `${profile.name} · ${profile.faction.name} · ${profile.map.name} · ${loadSave().credits} credits` : '';
el('#restart').hidden = !profile;
el('#restart').addEventListener('click', () => {
  if (!confirm('Erase your saved base, credits and unlocks?')) return;
  clearProfile(); clearSave(); location.reload();
});
el('#title').hidden = false;
const mode = await new Promise<'base' | 'survivor'>((resolve) => {
  el('#playBase').addEventListener('click', () => resolve('base'), { once: true });
  el('#playSurvivor').addEventListener('click', () => resolve('survivor'), { once: true });
});
el('#title').hidden = true;

if (!profile) { profile = await firstLaunch(); clearSave(); saveProfile(profile); }
const save = loadSave();
if (mode === 'base') {
  document.body.classList.add('playing');
  el('#panel').hidden = false;
  el('#who').textContent = `${profile.name} · ${profile.faction.name}`;
  // Leaving the page saves the base.
  el('#toTitle').addEventListener('click', () => location.reload());
  hub(save, profile.faction.id);
  await engine.scenes.goto(new ColonyScene(profile, save));
} else {
  const { unit, difficulty, stage } = await runSetup(save, profile.faction.id);
  el('#hud').hidden = true;
  await engine.scenes.goto(new RunScene(profile, save, unit, difficulty, stage));
}
canvas.focus();
