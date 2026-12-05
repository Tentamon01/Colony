"""Cinder Tribunal scout, the Wheel Runner: one great spiked wheel with a furnace slung in its hub and a gun each side.
The 'wheel' part turns about the hub as it moves."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, pivot, point, ring, rod, start  # noqa: E402
from cinder import palette  # noqa: E402

start()
IRON, PLATE, DARK, STEEL, RUST, RUBBER, BRASS, HAZARD, ACCENT, COAL, EMBER, HOT, LAMP, SOOT, GLASS = palette()
HUB = (0, 0, 0.68)

group('wheel')
pivot('wheel', HUB)
for y in (-0.2, 0.2):
    ring(IRON, 0.6, 0.07, (0, y, 0.68), Y)
    ring(RUST, 0.52, 0.025, (0, y * 1.05, 0.68), Y)
for i in range(16):
    a = i / 16 * TAU
    c, s = math.cos(a), math.sin(a)
    box(DARK, (0.13, 0.5, 0.08), (c * 0.64, 0, 0.68 + s * 0.64), (0, -a + math.pi / 2, 0), bevel=0.02)
    cyl(STEEL, 0.035, 0.12, (c * 0.74, 0, 0.68 + s * 0.74), (0, math.pi / 2 - a, 0), top=0, verts=8, bevel=0)
for i in range(8):
    a = i / 8 * TAU + 0.2
    for y in (-0.2, 0.2):
        rod(DARK, (math.cos(a) * 0.24, y, 0.68 + math.sin(a) * 0.24), (math.cos(a) * 0.56, y, 0.68 + math.sin(a) * 0.56), 0.025)

group('body')
# The hub: a round furnace on an axle, a glowing band, the faction's colour, a grate at the front.
cyl(STEEL, 0.07, 0.86, HUB, Y, bevel=0.01)
ball(PLATE, 0.28, HUB)
ring(ACCENT, 0.27, 0.025, HUB, Y)
cyl(EMBER, 0.24, 0.05, HUB, Y, bevel=0)
box(DARK, (0.06, 0.2, 0.14), (0.27, 0, 0.7), bevel=0.02)
for y in (-0.06, 0, 0.06):
    box(HOT, (0.02, 0.025, 0.1), (0.3, y, 0.7), bevel=0)
# Arms out to the guns, each with a drum of fuel, and the chimneys trailing behind.
for s in (-1, 1):
    y = s * 0.36
    box(IRON, (0.22, 0.08, 0.1), (0.05, y, 0.62), bevel=0.03)
    cyl(DARK, 0.055, 0.8, (0.55, y, 0.62), X, bevel=0.01)
    cyl(STEEL, 0.075, 0.12, (0.96, y, 0.62), X, top=0.06, bevel=0.01)
    cyl(EMBER, 0.04, 0.01, (1.02, y, 0.62), X, bevel=0)
    cyl(RUST, 0.08, 0.22, (0.15, y * 1.15, 0.5), X, bevel=0.03)
    rod(DARK, (-0.2, s * 0.36, 0.75), (-0.75, s * 0.4, 1.15), 0.05, verts=12)
    ring(RUST, 0.055, 0.012, (-0.48, s * 0.38, 0.95), (0, -0.9, 0))
    cyl(STEEL, 0.06, 0.07, (-0.75, s * 0.4, 1.13), (0, -0.9, 0), top=0.08, bevel=0)
    cyl(EMBER, 0.065, 0.01, (-0.78, s * 0.4, 1.16), (0, -0.9, 0), bevel=0)
# A skid behind keeps it upright.
rod(DARK, (-0.15, 0, 0.5), (-0.65, 0, 0.08), 0.04)
box(STEEL, (0.3, 0.16, 0.04), (-0.72, 0, 0.04), bevel=0.015)

point('muzzle', (1.05, -0.36, 0.62))
done(view=3.0, look=(0.1, 0, 0.6))
