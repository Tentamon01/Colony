"""The Bastion Charter's materials: olive and sand armour, webbing, steel, and warm lamp lenses."""
from common import mat


def palette():
    return (
        mat('hull', 0xa9a392, 0.3, 0.6), mat('panel', 0x827e70, 0.3, 0.65), mat('dark', 0x2a2d33, 0.4, 0.7),
        mat('steel', 0x5d6572, 0.8, 0.4), mat('rust', 0x7a4526, 0.3, 0.8), mat('soot', 0x15120f, 0.2, 0.9),
        mat('crate', 0x6b6a3c, 0.1, 0.8), mat('skin', 0xc79a78, 0, 0.7), mat('gold', 0xd9ac3a, 0.8, 0.35),
        mat('cloth', 0x6b6248, 0, 0.9), mat('accent', 0xe0a526, 0.3, 0.5), mat('glow_lens', 0xffc766),
        mat('tyre', 0x1d1c1b, 0.1, 0.9),
    )
