"""Bastion Charter mortar carrier: a short tracked chassis with an elevated heavy mortar tube on a cradle, ammo racks
and a sandbag-style stowage. Parts: chassis, treads, wheel0-3, sprocket, body, gun. Faces +X; about 1.7 long."""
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
    box(HULL, (1.6, 0.05, 0.06), (0, s * 0.65, 0.45), bevel=0.02)
    for i in range(4):
        box(PANEL if i % 2 else HULL, (0.34, 0.03, 0.18), (-0.55 + i * 0.37, s * 0.66, 0.33), bevel=0.012)
    group('treads')
    for i in range(26):
        box(DARK, (0.04, 0.3, 0.026), (-0.8 + i * 0.0625, y, 0.39), bevel=0)
    for i in range(4):
        x = -0.55 + i * 0.37
        group(f'wheel{i}'); pivot(f'wheel{i}', (x, 0, 0.17))
        cyl(STEEL, 0.13, 0.3, (x, y, 0.17), Y, bevel=0.03); cyl(DARK, 0.05, 0.33, (x, y, 0.17), Y)
        for n in range(4):
            a = n / 4 * TAU; ball(GOLD, 0.018, (x + math.cos(a) * 0.09, y + s * 0.16, 0.17 + math.sin(a) * 0.09))
    group('sprocket'); pivot('sprocket', (0.76, 0, 0.21))
    cyl(RUST, 0.16, 0.05, (0.76, y, 0.21), Y, bevel=0.01)
group('body')
box(HULL, (1.45, 0.86, 0.24), (-0.05, 0, 0.55), bevel=0.06, segments=3, taper=(0.92, 0.96))
box(PANEL, (0.4, 0.84, 0.16), (0.68, 0, 0.5), rot=(0, 0.4, 0), bevel=0.04)
for s in (-1, 1):
    ball(LENS, 0.04, (0.8, s * 0.26, 0.58)); box(ACCENT, (0.8, 0.018, 0.07), (-0.05, s * 0.435, 0.57), bevel=0.005)
    box(CRATE, (0.5, 0.18, 0.2), (-0.35, s * 0.52, 0.72), bevel=0.03)                 # ammunition lockers
    for i in range(3): cyl(RUST, 0.045, 0.12, (-0.5 + i * 0.15, s * 0.52, 0.86), verts=10, bevel=0.008)
    box(PANEL, (0.22, 0.02, 0.2), (0.45, s * 0.435, 0.57), bevel=0.006)
cyl(CLOTH, 0.08, 0.7, (-0.62, 0, 0.74), Y, bevel=0.035)                              # rolled canvas
box(DARK, (0.5, 0.5, 0.05), (0.0, 0, 0.69), bevel=0.012)                              # firing deck
cyl(DARK, 0.34, 0.07, (0.0, 0, 0.73), bevel=0.012)
for sx in (-1, 1):
    box(STEEL, (0.08, 0.06, 0.07), (sx * 0.2 - 0.1, 0.4, 0.58), bevel=0.01)
group('gun')
pivot('gun', (-0.05, 0, 0.82))
box(HULL, (0.36, 0.5, 0.2), (-0.1, 0, 0.84), bevel=0.06)                              # cradle
for s in (-1, 1):
    box(STEEL, (0.12, 0.06, 0.4), (-0.02, s * 0.2, 1.05), rot=(0, 0.35, 0), bevel=0.015)
cyl(DARK, 0.15, 1.25, (0.4, 0, 1.3), rot=(0, 0.95, 0), bevel=0.02)                   # the tube, raised
cyl(STEEL, 0.19, 0.14, (-0.02, 0, 0.92), rot=(0, 0.95, 0), bevel=0.03)
cyl(STEEL, 0.2, 0.1, (0.7, 0, 1.52), rot=(0, 0.95, 0), bevel=0.02)                   # muzzle collar
cyl(SOOT, 0.12, 0.02, (0.78, 0, 1.58), rot=(0, 0.95, 0), bevel=0)
point('muzzle', (0.84, 0, 1.62))
done(view=3.0, look=(0.1, 0, 0.8))
