"""Bastion Charter flak wagon: a wheeled-track carrier with a rotating mount of twin autocannon barrels and a
radar-less open sight. Parts: chassis, treads, wheel0-3, sprocket, body, gun. Faces +X; about 1.7 long."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, pivot, point, ring, rod, start  # noqa: E402
from bastion import palette  # noqa: E402
start()
HULL, PANEL, DARK, STEEL, RUST, SOOT, CRATE, SKIN, GOLD, CLOTH, ACCENT, LENS, TYRE = palette()
for s in (-1, 1):
    y = s * 0.5
    group('chassis')
    box(TYRE, (1.7, 0.28, 0.38), (0, y, 0.19), bevel=0.17, segments=8)
    for i in range(4):
        box(PANEL if i % 2 else HULL, (0.34, 0.03, 0.18), (-0.55 + i * 0.37, s * 0.66, 0.33), bevel=0.012)
    group('treads')
    for i in range(26):
        box(DARK, (0.04, 0.3, 0.026), (-0.8 + i * 0.0625, y, 0.39), bevel=0)
    for i in range(4):
        x = -0.55 + i * 0.37
        group(f'wheel{i}'); pivot(f'wheel{i}', (x, 0, 0.17))
        cyl(STEEL, 0.13, 0.3, (x, y, 0.17), Y, bevel=0.03); cyl(DARK, 0.05, 0.33, (x, y, 0.17), Y)
    group('sprocket'); pivot('sprocket', (0.76, 0, 0.21))
    cyl(RUST, 0.16, 0.05, (0.76, y, 0.21), Y, bevel=0.01)
group('body')
box(HULL, (1.45, 0.86, 0.24), (-0.05, 0, 0.55), bevel=0.06, segments=3, taper=(0.92, 0.96))
box(PANEL, (0.4, 0.84, 0.16), (0.68, 0, 0.5), rot=(0, 0.4, 0), bevel=0.04)
for s in (-1, 1):
    ball(LENS, 0.04, (0.8, s * 0.26, 0.58)); box(ACCENT, (0.8, 0.018, 0.07), (-0.05, s * 0.435, 0.57), bevel=0.005)
    box(CRATE, (0.4, 0.16, 0.16), (-0.5, s * 0.5, 0.7), bevel=0.03)
    cyl(RUST, 0.045, 0.2, (-0.74, s * 0.2, 0.72), X, bevel=0.008)
cyl(DARK, 0.38, 0.07, (0.0, 0, 0.7), bevel=0.012)
for i in range(5): box(DARK, (0.03, 0.5, 0.012), (-0.5 + i * 0.07, 0, 0.69), bevel=0)
group('gun')
pivot('gun', (0.0, 0, 0.9))
cyl(HULL, 0.34, 0.16, (0.0, 0, 0.8), bevel=0.04)                                       # turntable drum
box(PANEL, (0.6, 0.62, 0.22), (-0.02, 0, 0.98), bevel=0.07, taper=(0.9, 0.9))          # gun house
box(STEEL, (0.14, 0.5, 0.2), (0.3, 0, 1.0), bevel=0.04)
for s in (-1, 1):
    cyl(DARK, 0.04, 0.9, (0.78, s * 0.14, 1.12), rot=(0, 0.33, 0), bevel=0.006)     # barrels, angled up
    cyl(STEEL, 0.06, 0.12, (1.14, s * 0.14, 1.22), rot=(0, 0.33, 0), bevel=0.008)
    cyl(DARK, 0.028, 0.5, (0.62, s * 0.3, 1.05), rot=(0, 0.33, 0), bevel=0.004)
    box(CRATE, (0.22, 0.12, 0.2), (-0.2, s * 0.34, 1.0), bevel=0.03)                  # ammo boxes
box(ACCENT, (0.2, 0.2, 0.02), (-0.1, 0, 1.1), bevel=0.003)
box(LENS, (0.012, 0.14, 0.05), (0.38, 0, 1.12), bevel=0)
cyl(DARK, 0.12, 0.09, (-0.15, 0.1, 1.12), bevel=0.02)
point('muzzle', (1.2, 0, 1.25))
done(view=3.0, look=(0.1, 0, 0.8))
