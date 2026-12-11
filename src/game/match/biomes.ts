/** The look of a land: colours of ground, shore, water and rock. Purely how it is drawn; the rules never read this. */
export type BiomeId = 'dust' | 'frost' | 'moss' | 'ember' | 'salt';

export interface Biome {
  id: BiomeId; name: string; about: string;
  low: number; high: number;
  /** Shore, lake bed, deep bed, ford. */
  shore: number; bed: number; deepBed: number; ford: number;
  /** Water sheet: colour, opacity, and whether it glows (lava). */
  water: [number, number, number]; opacity: number; glows: boolean;
  rockLow: number; rockHigh: number;
}

export const BIOMES: Biome[] = [
  { id: 'dust', name: 'Dust Waste', about: 'Sun-baked dust and sand.', low: 0x7d5a3e, high: 0xa98457, shore: 0xc9b27a, bed: 0x1f4a5c, deepBed: 0x102c3c, ford: 0x6fa39a, water: [0.16, 0.42, 0.55], opacity: 0.62, glows: false, rockLow: 0x7d5a3e, rockHigh: 0xa98457 },
  { id: 'frost', name: 'Frostfield', about: 'Snow, ice and cold dark water.', low: 0xc4d0da, high: 0xf0f5fa, shore: 0xa9c8da, bed: 0x2f5d78, deepBed: 0x17384f, ford: 0xaed8ea, water: [0.3, 0.55, 0.72], opacity: 0.55, glows: false, rockLow: 0x5d6873, rockHigh: 0x8794a2 },
  { id: 'moss', name: 'Mossveil', about: 'Wet green lowland and still black pools.', low: 0x40592f, high: 0x72934a, shore: 0x8f8654, bed: 0x244637, deepBed: 0x112a1d, ford: 0x6f9a6a, water: [0.12, 0.36, 0.3], opacity: 0.72, glows: false, rockLow: 0x5c5b4c, rockHigh: 0x838168 },
  { id: 'ember', name: 'Emberwaste', about: 'Black ash with rivers of molten rock.', low: 0x2a2220, high: 0x4a3a34, shore: 0x5a2c1c, bed: 0x6a1d08, deepBed: 0x3a0d04, ford: 0x7a4624, water: [1, 0.4, 0.08], opacity: 0.92, glows: true, rockLow: 0x161313, rockHigh: 0x372d29 },
  { id: 'salt', name: 'Saltmere', about: 'White salt flats beside a shallow turquoise sea.', low: 0xd2cab6, high: 0xf0ebdc, shore: 0xf6f1e2, bed: 0x3a8a9a, deepBed: 0x1b5a70, ford: 0x9ad0cc, water: [0.25, 0.7, 0.78], opacity: 0.5, glows: false, rockLow: 0x9e927e, rockHigh: 0xc2b69c },
];

export const biomeOf = (id: BiomeId | undefined): Biome => BIOMES.find((b) => b.id === id) ?? BIOMES[0]!;
