/** The damage of each hit, rising off the enemy and fading, on a sheet of its own over the game. */
import type { Renderer } from '@engine/index';
import type { Sim } from './sim';

export function damageNumbers(r: Renderer): (hits: Sim['hits'], time: number) => void {
  const sheet = Object.assign(document.createElement('canvas'), { id: 'hits' });
  // Under the HUD and the menus.
  document.querySelector('#runHud')!.before(sheet);
  const draw = sheet.getContext('2d')!;
  return (hits, time) => {
    if (sheet.width !== sheet.clientWidth || sheet.height !== sheet.clientHeight) { sheet.width = sheet.clientWidth; sheet.height = sheet.clientHeight; }
    draw.clearRect(0, 0, sheet.width, sheet.height);
    draw.font = 'bold 15px monospace';
    draw.textAlign = 'center';
    draw.lineWidth = 3;
    draw.strokeStyle = '#140c08';
    draw.fillStyle = '#ffe7a8';
    for (const hit of hits) {
      const age = (time - hit.at) / 0.7;
      const at = r.project([hit.x, 1.2, hit.z]);
      if (!at.visible || age >= 1) continue;
      draw.globalAlpha = 1 - age * age;
      const text = String(Math.max(1, Math.round(hit.amount)));
      draw.strokeText(text, Math.round(at.x), Math.round(at.y - age * 22));
      draw.fillText(text, Math.round(at.x), Math.round(at.y - age * 22));
    }
  };
}
