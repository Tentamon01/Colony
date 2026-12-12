"""Cinder Tribunal mortar, the Slag Lobber: a tracked cauldron carrier whose upturned crucible glows with molten
slag, with a ladle crane and a fuel tank. Parts: chassis, treads, wheel0-3, sprocket, body, gun. Faces +X."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, lathe, pivot, point, ring, rod, start, sweep  # noqa: E402
from cinder import palette  # noqa: E402
start()
IRON, PLATE, DARK, STEEL, RUST, TREAD, BRASS, HAZARD, ACCENT, COAL, EMBER, HOT, LAMP, SOOT, GLASS = palette()
for s in (-1, 1):
    y = s * 0.55
    group('chassis')
    box(TREAD, (1.7, 0.3, 0.4), (0, y, 0.2), bevel=0.18, segments=8)
    for i in range(4): box(PLATE if i % 2 else IRON, (0.34, 0.04, 0.2), (-0.55 + i * 0.37, s * 0.72, 0.34), bevel=0.012)
    group('treads')
    for i in range(26): box(COAL, (0.04, 0.32, 0.028), (-0.8 + i * 0.0625, y, 0.41), bevel=0)
    for i in range(4):
        x = -0.55 + i * 0.37
        group(f'wheel{i}'); pivot(f'wheel{i}', (x, 0, 0.18))
        cyl(STEEL, 0.14, 0.32, (x, y, 0.18), Y, bevel=0.03); cyl(DARK, 0.05, 0.35, (x, y, 0.18), Y)
    group('sprocket'); pivot('sprocket', (0.76, 0, 0.22))
    cyl(RUST, 0.17, 0.06, (0.76, y, 0.22), Y, bevel=0.01)
group('body')
box(IRON, (1.5, 1.0, 0.26), (-0.05, 0, 0.58), bevel=0.05, segments=3, taper=(0.94, 0.96))
box(PLATE, (0.4, 0.96, 0.16), (0.7, 0, 0.52), rot=(0, 0.4, 0), bevel=0.04)
for s in (-1, 1):
    box(HAZARD, (0.3, 0.014, 0.05), (0.2, s * 0.505, 0.6), bevel=0.003); box(ACCENT, (0.5, 0.014, 0.06), (-0.5, s * 0.505, 0.62), bevel=0.003)
    cyl(DARK, 0.28, 0.55, (-0.55, s * 0.28, 0.98), Y, bevel=0.04)                            # fuel drums
    ring(RUST, 0.285, 0.02, (-0.55, s * 0.28, 0.98), Y)
box(COAL, (0.5, 0.5, 0.16), (-0.1, 0, 0.78), bevel=0.04)
cyl(DARK, 0.4, 0.09, (0.12, 0, 0.82), bevel=0.012)
# Ladle crane at the back.
rod(STEEL, (-0.72, -0.35, 0.72), (-0.72, -0.35, 1.5), 0.045)
sweep(STEEL, [(-0.72, -0.35, 1.5), (-0.4, -0.35, 1.62), (-0.1, -0.2, 1.5)], 0.03)
rod(DARK, (-0.1, -0.2, 1.5), (-0.1, -0.2, 1.28), 0.012)
cyl(IRON, 0.08, 0.1, (-0.1, -0.2, 1.2), bevel=0.02)
group('gun')
pivot('gun', (0.1, 0, 0.9))
box(DARK, (0.5, 0.6, 0.12), (0.1, 0, 0.92), bevel=0.03)
for s in (-1, 1): box(STEEL, (0.08, 0.06, 0.5), (0.0, s * 0.3, 1.14), rot=(0, 0.2, 0), bevel=0.015)
# The crucible: a thick-walled cup, tilted forward, glowing inside.
lathe(IRON, [(0.2, 0.0), (0.46, 0.1), (0.56, 0.55), (0.6, 0.85), (0.5, 0.9), (0.42, 0.85), (0.4, 0.3)], loc=(0.22, 0, 1.0), sides=28)
cyl(EMBER, 0.42, 0.04, (0.22, 0, 1.86), bevel=0)
ring(RUST, 0.58, 0.03, (0.22, 0, 1.6)); ring(BRASS, 0.5, 0.025, (0.22, 0, 1.2))
for n in range(8):
    a = n / 8 * TAU; cyl(STEEL, 0.03, 0.2, (0.22 + math.cos(a) * 0.6, math.sin(a) * 0.6, 1.88), rot=(math.sin(a) * 0.5, -math.cos(a) * 0.5, 0), top=0.004, verts=6, bevel=0)
point('muzzle', (0.22, 0, 1.9))
done(view=3.6, look=(0.1, 0, 1.0))
