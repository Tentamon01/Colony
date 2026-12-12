"""Bastion Charter airfield: a worn concrete apron with four marked pads at (+-1.1, +-1.1), a glazed control tower,
an arched hangar, fuel tanks, a windsock and beacon lamps. About 5.4 square. One part, with glowing pad lamps."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, lathe, mat, pivot, point, ring, rod, start, sweep  # noqa: E402
from bastion import palette  # noqa: E402

start()
HULL, PANEL, DARK, STEEL, RUST, SOOT, CRATE, SKIN, GOLD, CLOTH, ACCENT, LENS, TYRE = palette()
CONCRETE = mat('concrete', 0x8a867a, 0.1, 0.85)
group('body')
# The apron: a slab with a raised kerb, patched and stained.
box(DARK, (5.5, 5.5, 0.14), (0, 0, 0.07), bevel=0.04)
box(CONCRETE, (5.3, 5.3, 0.06), (0, 0, 0.17), bevel=0.02)
for (x, y, w, d) in ((-1.4, 1.9, 0.9, 0.6), (1.6, -1.7, 0.7, 0.8), (0.3, 2.2, 1.1, 0.4), (-2.2, -0.9, 0.5, 0.7)):
    box(PANEL, (w, d, 0.012), (x, y, 0.205), bevel=0)                                                          # patches
box(mat('stain', 0x4a463e, 0, 0.95), (0.7, 0.45, 0.006), (-0.2, 0.1, 0.2), bevel=0)                                                         # oil stain
for sx in (-1, 1):
    for sy in (-1, 1):
        cx, cy_ = sx * 1.1, sy * 1.1
        ring(PANEL, 0.62, 0.025, (cx, cy_, 0.21))
        box(mat('glow_pad', 0xffc766), (0.7, 0.05, 0.012), (cx, cy_, 0.215), bevel=0)
        box(mat('glow_pad', 0xffc766), (0.05, 0.7, 0.012), (cx, cy_, 0.215), bevel=0)
        for n in range(8):
            a = n / 8 * TAU
            ball(mat('glow_pad', 0xffc766), 0.025, (cx + math.cos(a) * 0.62, cy_ + math.sin(a) * 0.62, 0.22))
# Control tower, at the back left: a round shaft, a glazed cab with a ringed roof and a mast.
cyl(HULL, 0.3, 1.7, (-2.2, -2.2, 1.05), verts=20, bevel=0.03)
for z in (0.6, 1.1, 1.6):
    ring(STEEL, 0.31, 0.022, (-2.2, -2.2, z))
box(DARK, (0.08, 0.5, 0.3), (-1.9, -2.2, 0.5), bevel=0.01)
cyl(PANEL, 0.52, 0.12, (-2.2, -2.2, 1.95), top=0.4, verts=20, bevel=0.02)
cyl(LENS, 0.43, 0.34, (-2.2, -2.2, 2.17), verts=20, bevel=0.01)
for n in range(8):
    a = n / 8 * TAU
    rod(DARK, (-2.2 + math.cos(a) * 0.43, -2.2 + math.sin(a) * 0.43, 2.0), (-2.2 + math.cos(a) * 0.43, -2.2 + math.sin(a) * 0.43, 2.34), 0.012)
cyl(HULL, 0.56, 0.07, (-2.2, -2.2, 2.4), top=0.3, verts=20, bevel=0.015)
rod(STEEL, (-2.2, -2.2, 2.4), (-2.2, -2.2, 3.0), 0.02)
ball(ACCENT, 0.04, (-2.2, -2.2, 3.02))
box(ACCENT, (0.3, 0.02, 0.1), (-2.2, -2.2, 1.95 - 0.28), bevel=0.003)
# Hangar along the right edge: concrete walls and an arched roof, doors on the apron side.
box(HULL, (1.0, 3.0, 0.8), (2.2, 0.2, 0.62), bevel=0.04)
cyl(PANEL, 0.52, 3.0, (2.2, 0.2, 1.0), Y, verts=32, bevel=0.02)
for y in (-1.1, -0.4, 0.3, 1.0, 1.5):
    ring(STEEL, 0.525, 0.018, (2.2, y, 1.0), (math.pi / 2, 0, 0))
box(DARK, (0.06, 2.2, 0.7), (1.68, 0.2, 0.6), bevel=0.01)
for i in range(7):
    box(STEEL, (0.02, 0.025, 0.66), (1.645, -0.8 + i * 0.33, 0.6), bevel=0)
box(ACCENT, (0.04, 1.2, 0.08), (1.66, 0.2, 0.98), bevel=0.004)
for y in (-0.9, 0.9, 1.4):
    cyl(RUST, 0.07, 0.22, (2.2, y, 1.56), bevel=0.01)
# Fuel tanks, a pump shed and drums at the front right.
for (x, y) in ((1.5, -2.3), (2.1, -2.3)):
    cyl(STEEL, 0.28, 0.62, (x, y, 0.5), verts=20, bevel=0.03)
    ring(RUST, 0.285, 0.015, (x, y, 0.68))
    ball(PANEL, 0.28, (x, y, 0.81), scale=(1, 1, 0.45))
box(CRATE, (0.5, 0.4, 0.34), (0.7, -2.45, 0.37), bevel=0.04)
for n in range(3):
    cyl(RUST if n % 2 else CRATE, 0.1, 0.28, (-0.7 + n * 0.22, -2.45, 0.34), verts=14, bevel=0.015)
# Windsock and beacon lamps at the corners.
rod(STEEL, (-2.4, 2.2, 0.2), (-2.4, 2.2, 1.3), 0.018)
sweep(ACCENT, [(-2.4, 2.2, 1.28), (-2.1, 2.2, 1.24), (-1.8, 2.2, 1.18)], 0.075, sizes=[1.0, 0.8, 0.5])
for (x, y) in ((2.5, 2.5), (-2.5, 2.5), (2.5, -2.5)):
    cyl(DARK, 0.04, 0.3, (x, y, 0.35), verts=8, bevel=0)
    ball(mat('glow_beacon', 0xff7a3a), 0.06, (x, y, 0.55))
done(view=7.4, look=(0, 0, 0.6))
