"""The Null Choir's materials: dark shells, pale bone-white blades, violet light."""
from common import mat


def palette():
    return (
        mat('void', 0x1d1832, 0.3, 0.5), mat('shell', 0x433d63, 0.4, 0.45), mat('slate', 0x635d82, 0.5, 0.4),
        mat('pale', 0xd6d0e4, 0.2, 0.35), mat('deep', 0x07060e, 0, 0.9), mat('accent', 0x9a6fe0, 0.3, 0.4),
        mat('glow_choir', 0xc39bff), mat('glow_white', 0xf2e9ff),
    )
