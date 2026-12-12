"""Bastion Charter battle tank (the game's 'tank'): a low sloped hull on long tracks, a cast turret with a heavy
gun, side skirts, stowage and a whip aerial. Parts: chassis, treads, wheel0-4 (spin), sprocket, body, gun.
Faces +X; length about 2.0 so it matches the game's tank radius."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, pivot, point, ring, rod, start  # noqa: E402
from bastion import palette  # noqa: E402

start()
HULL, PANEL, DARK, STEEL, RUST, SOOT, CRATE, SKIN, GOLD, CLOTH, ACCENT, LENS, TYRE = palette()

for s in (-1, 1):
    y = s * 0.56
    group('chassis')
    box(TYRE, (2.0, 0.3, 0.42), (0, y, 0.21), bevel=0.19, segments=8)           # track frame
    for i in range(4):                                                             # return rollers
        cyl(STEEL, 0.05, 0.3, (-0.7 + i * 0.45, y, 0.46), Y, bevel=0.01)
    box(HULL, (1.9, 0.05, 0.07), (0, s * 0.72, 0.5), bevel=0.02)                   # track guard
    for i in range(5):                                                             # skirt plates, a little battered
        box(PANEL if i % 2 else HULL, (0.34, 0.035, 0.22), (-0.74 + i * 0.37, s * 0.74, 0.37), rot=(0, 0, s * 0.02 * (i % 3 - 1)), bevel=0.014)
        for dz in (-0.07, 0.07):
            ball(STEEL, 0.014, (-0.74 + i * 0.37, s * 0.76, 0.37 + dz))
    group('treads')
    for i in range(30):
        x = -0.94 + i * 0.0625
        box(DARK, (0.04, 0.32, 0.028), (x, y, 0.43), bevel=0)
        box(DARK, (0.04, 0.32, 0.028), (x, y, 0.005 + 0.02), bevel=0)
    for i in range(5):
        x = -0.72 + i * 0.36
        group(f'wheel{i}')
        pivot(f'wheel{i}', (x, 0, 0.19))
        cyl(STEEL, 0.15, 0.34, (x, y, 0.19), Y, bevel=0.03)
        cyl(DARK, 0.06, 0.37, (x, y, 0.19), Y)
        for n in range(5):
            a = n / 5 * TAU
            ball(GOLD, 0.02, (x + math.cos(a) * 0.1, y + s * 0.18, 0.19 + math.sin(a) * 0.1))
    group('sprocket')
    pivot('sprocket', (0.9, 0, 0.24))
    cyl(RUST, 0.19, 0.06, (0.9, y, 0.24), Y, bevel=0.01)
    for n in range(14):
        a = n / 14 * TAU
        box(RUST, (0.05, 0.07, 0.06), (0.9 + math.cos(a) * 0.205, y, 0.24 + math.sin(a) * 0.205), (0, -a, 0), bevel=0.01)

group('body')
box(HULL, (1.75, 0.92, 0.26), (-0.02, 0, 0.62), bevel=0.06, segments=3, taper=(0.9, 0.95))   # upper hull
box(PANEL, (0.62, 0.9, 0.2), (0.86, 0, 0.55), rot=(0, 0.42, 0), bevel=0.05)                   # sloped glacis
box(DARK, (0.5, 0.78, 0.05), (0.98, 0, 0.44), rot=(0, 0.42, 0), bevel=0.01)
box(STEEL, (0.1, 0.5, 0.06), (1.12, 0, 0.45), bevel=0.02)                                       # towing bar
for s in (-1, 1):
    ball(LENS, 0.05, (1.04, s * 0.32, 0.66)); ring(DARK, 0.055, 0.012, (1.04, s * 0.32, 0.66), X)
    box(ACCENT, (0.9, 0.02, 0.09), (-0.05, s * 0.465, 0.66), bevel=0.006)                     # faction stripe
    box(CRATE, (0.42, 0.16, 0.16), (-0.6, s * 0.56, 0.74), bevel=0.03)                         # stowage on the fenders
    cyl(CLOTH, 0.07, 0.5, (-0.2, s * 0.5, 0.78), Y, bevel=0.03)                                  # rolled canvas
    box(PANEL, (0.3, 0.14, 0.05), (0.52, s * 0.5, 0.78), bevel=0.012)
    for dx in (-0.82, -0.7):
        cyl(RUST, 0.05, 0.2, (dx, s * 0.24, 0.8), X, bevel=0.01)                                # exhausts
box(PANEL, (0.34, 0.8, 0.05), (-0.78, 0, 0.77), bevel=0.012)                                    # engine deck
for i in range(6):
    box(DARK, (0.035, 0.6, 0.012), (-0.9 + i * 0.07, 0, 0.8), bevel=0)
cyl(DARK, 0.4, 0.07, (0.05, 0, 0.77), bevel=0.012)                                              # turret ring
rod(DARK, (-0.95, -0.3, 0.8), (-0.95, -0.3, 1.5), 0.012)                                       # aerial
ball(ACCENT, 0.025, (-0.95, -0.3, 1.5))

group('gun')
pivot('gun', (0.05, 0, 0.95))
box(HULL, (0.9, 0.7, 0.3), (0.05, 0, 0.97), bevel=0.11, segments=4, taper=(0.74, 0.8))          # cast turret
box(PANEL, (0.34, 0.5, 0.07), (-0.1, 0, 1.15), bevel=0.025)
box(STEEL, (0.3, 0.34, 0.26), (0.5, 0, 0.96), bevel=0.08)                                        # mantlet
cyl(DARK, 0.07, 1.1, (1.1, 0, 0.97), X, bevel=0.01)                                              # barrel
cyl(HULL, 0.095, 0.3, (0.76, 0, 0.97), X, bevel=0.03)                                            # recoil sleeve
box(DARK, (0.22, 0.17, 0.15), (1.66, 0, 0.97), bevel=0.04)                                       # muzzle brake
box(STEEL, (0.02, 0.1, 0.06), (1.66, 0, 0.97), bevel=0)
cyl(DARK, 0.15, 0.09, (-0.2, 0.17, 1.2), bevel=0.02)                                             # commander's hatch
ring(STEEL, 0.15, 0.015, (-0.2, 0.17, 1.245))
box(STEEL, (0.15, 0.1, 0.1), (0.2, -0.2, 1.17), bevel=0.02)                                      # sight block
box(LENS, (0.012, 0.08, 0.045), (0.28, -0.2, 1.17), bevel=0)
box(PANEL, (0.24, 0.56, 0.22), (-0.5, 0, 0.97), bevel=0.05)                                      # turret bustle
for s in (-1, 1):
    box(RUST if s > 0 else PANEL, (0.34, 0.03, 0.18), (0.0, s * 0.37, 0.95), bevel=0.01)
    for i in range(3):
        cyl(DARK, 0.03, 0.12, (0.18 + i * 0.001, s * 0.34, 1.03), rot=(s * -0.6, 0.5, 0), bevel=0.006) if i == 0 else None
point('muzzle', (1.78, 0, 0.97))
done(view=3.2, look=(0.1, 0, 0.6))
