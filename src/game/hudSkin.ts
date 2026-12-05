/**
 * Each faction's command panel has its own body: crest, frame, edge, meters, buttons and radar bezel. The styles are in
 * `hud.css`; this adds the ornaments they hang on. The team colour is only trim; the faction decides the look.
 */
import './hud.css';
import type { Faction } from './profile';

const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${body}</svg>`;

/** Bastion Charter: a shield on a bolted nameplate, laurel bars either side. */
const bastionCrest = svg(244, 64, `
  <defs><linearGradient id="hc-p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6545"/><stop offset="1" stop-color="#2b301f"/></linearGradient>
  <linearGradient id="hc-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2d58a"/><stop offset="1" stop-color="#8e6a22"/></linearGradient></defs>
  <path d="M4 18h84l8-10h52l8 10h84v34h-84l-8 8h-52l-8-8H4z" fill="url(#hc-p)" stroke="#11130c" stroke-width="2"/>
  <path d="M8 22h78M158 22h78M8 48h78M158 48h78" stroke="#c9a24e" stroke-width="1.5" opacity=".7"/>
  ${[14, 30, 46, 62, 78].map((x) => `<path d="M${x} 28l6 7-6 7M${244 - x} 28l-6 7 6 7" fill="none" stroke="url(#hc-b)" stroke-width="2.5"/>`).join('')}
  ${[[10, 24], [10, 46], [234, 24], [234, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#d8c07a" stroke="#11130c"/>`).join('')}
  <path d="M100 6h44v26c0 16-10 25-22 30-12-5-22-14-22-30z" fill="#1f2416" stroke="url(#hc-b)" stroke-width="3"/>
  <path d="M108 20l14 9 14-9M108 30l14 9 14-9M108 40l14 9 14-9" fill="none" style="stroke:var(--accent)" stroke-width="3.5" stroke-linejoin="miter"/>`);

/** The Cinder Tribunal: a toothed iron gear around a fire, spikes along the beam. */
const cinderCrest = svg(244, 64, `
  <defs><radialGradient id="hc-f" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#ffe08a"/><stop offset=".45" stop-color="#ff6a1a"/><stop offset="1" stop-color="#6e1406"/></radialGradient>
  <linearGradient id="hc-i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3e3430"/><stop offset="1" stop-color="#120d0c"/></linearGradient></defs>
  <path d="M0 26h244v14H0z" fill="url(#hc-i)" stroke="#000" stroke-width="2"/>
  ${Array.from({ length: 13 }, (_, i) => i * 19 + 2).filter((x) => x < 92 || x > 150).map((x) => `<path d="M${x} 26l7-14 7 14z" fill="#2a2120" stroke="#000"/>`).join('')}
  <path d="M0 40h244" stroke="#ff5a14" stroke-width="1" opacity=".6"/>
  <g transform="translate(122 32)">
    ${Array.from({ length: 12 }, (_, i) => `<rect x="-5" y="-31" width="10" height="10" fill="#2a2120" stroke="#000" transform="rotate(${i * 30})"/>`).join('')}
    <circle r="24" fill="url(#hc-i)" stroke="#000" stroke-width="2"/><circle r="17" fill="#0a0606" stroke="#7a2f17" stroke-width="2"/>
    <path d="M0 13c-9 0-11-7-8-13 2 4 4 4 4 1 0-6 4-10 4-16 4 5 9 10 9 17 0 7-3 11-9 11z" fill="url(#hc-f)"/>
  </g>`);

/** The Null Choir: a pointed window of rings, a single slit at its heart. */
const choirCrest = svg(244, 64, `
  <defs><radialGradient id="hc-g" cx=".5" cy=".55" r=".5"><stop offset="0" style="stop-color:var(--accent)" stop-opacity=".9"/><stop offset="1" style="stop-color:var(--accent)" stop-opacity="0"/></radialGradient></defs>
  <path d="M0 50h88M156 50h88" style="stroke:var(--accent)" stroke-width="1" opacity=".7"/>
  <path d="M10 50l4-4 4 4-4 4zM226 50l4-4 4 4-4 4zM60 50l3-3 3 3-3 3zM178 50l3-3 3 3-3 3z" style="fill:var(--accent)"/>
  <circle cx="122" cy="38" r="30" fill="url(#hc-g)" opacity=".5"/>
  ${[0, 7, 14].map((d) => `<path d="M${98 + d} 62V${36 + d * 0.4}Q${98 + d} ${8 + d * 1.3} 122 ${2 + d * 1.4}Q${146 - d} ${8 + d * 1.3} ${146 - d} ${36 + d * 0.4}V62" fill="none" style="stroke:var(--accent)" stroke-width="${d ? 1 : 1.6}" opacity="${1 - d / 24}"/>`).join('')}
  <path d="M122 22q3 12 0 30q-3-18 0-30z" fill="#fff" opacity=".9"/>`);

const CRESTS: Record<Faction['id'], string> = { amber: bastionCrest, teal: cinderCrest, violet: choirCrest };

/** The radar's bezel ornaments: bolts, spikes or ring ticks. */
const BEZEL: Record<Faction['id'], string> = {
  amber: '<i class="bolt"></i><i class="bolt"></i><i class="bolt"></i><i class="bolt"></i><b class="plate">Radar</b>',
  teal: '<i class="spike"></i><i class="spike"></i><i class="spike"></i><i class="spike"></i><b class="plate">Watch</b>',
  violet: '<i class="ring"></i><b class="plate">Listening</b>',
};

/** A faction's crest, as an element. Inline, so it can take the team colour from --accent. */
export function crestOf(id: Faction['id']): HTMLElement {
  const crest = document.createElement('div');
  crest.className = 'crest';
  crest.innerHTML = CRESTS[id].replace('<svg ', '<svg aria-hidden="true" ');
  return crest;
}

/** Puts the whole page (panel, Survivor screen, menus, settings) in the faction's look and the team's colour. */
export function wearFaction(faction: Faction): void {
  document.body.dataset.faction = faction.id;
  document.body.style.setProperty('--accent', `#${faction.accent.toString(16).padStart(6, '0')}`);
}

/** The command panel's crest and radar bezel. */
export function skinHud(faction: Faction): void {
  wearFaction(faction);
  const panel = document.querySelector<HTMLElement>('#panel')!;
  panel.querySelector('.crest')?.remove();
  panel.prepend(crestOf(faction.id));

  const map = document.querySelector<HTMLCanvasElement>('#minimap')!;
  let scope = map.parentElement!;
  if (!scope.classList.contains('scope')) { scope = document.createElement('div'); scope.className = 'scope'; map.replaceWith(scope); scope.append(map); }
  scope.querySelectorAll('i, b').forEach((e) => e.remove());
  scope.insertAdjacentHTML('beforeend', BEZEL[faction.id]);
}
