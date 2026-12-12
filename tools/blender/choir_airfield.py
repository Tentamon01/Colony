"""Null Choir airfield: a dark round platform with four glowing ring-pads at (+-1.1, +-1.1), a floating pale
monolith for a tower and a crystal hangar. About 5.4 across. One part."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, mat, ball, box, cyl, done, group, lathe, point, ring, rod, start, sweep  # noqa: E402
from choir import palette  # noqa: E402
start()
VOID, SHELL, SLATE, PALE, DEEP, ACCENT, GLOW, WHITE = palette()
group('body')
cyl(DEEP, 2.9, 0.12, (0, 0, 0.06), verts=40, bevel=0.03)
cyl(VOID, 2.7, 0.08, (0, 0, 0.16), verts=40, bevel=0.02)
ring(ACCENT, 2.7, 0.03, (0, 0, 0.21)); ring(SLATE, 1.7, 0.015, (0, 0, 0.21))
for sx in (-1, 1):
    for sy in (-1, 1):
        cx, cy_ = sx * 1.1, sy * 1.1
        cyl(SHELL, 0.55, 0.04, (cx, cy_, 0.22), verts=28, bevel=0.008)
        ring(mat('glow_pad', 0xc39bff), 0.5, 0.025, (cx, cy_, 0.25)); ring(mat('glow_pad', 0xc39bff), 0.3, 0.015, (cx, cy_, 0.25)); ball(WHITE, 0.04, (cx, cy_, 0.26))
# A floating monolith tower, back left.
for k in range(3): ring(SLATE, 0.28 - k * 0.04, 0.012, (-2.0, -2.0, 0.5 + k * 0.5))
sweep(PALE, [(-2.0, -2.0, 0.9), (-2.0, -2.0, 2.2), (-2.0, -2.0, 2.9)], 0.22, sizes=[1.0, 0.9, 0.05], flat=0.6)
sweep(VOID, [(-2.0, -2.0, 0.9), (-2.0, -2.0, 2.2)], 0.12, sizes=[1.0, 0.8], flat=0.6)
ball(mat('glow_tower', 0xf2e9ff), 0.1, (-2.0, -2.0, 2.0)); ring(ACCENT, 0.3, 0.02, (-2.0, -2.0, 1.6))
# Hangar: a leaning crystal vault.
for i in range(5):
    a = (i - 2) * 0.32
    sweep(SHELL, [(2.0, math.sin(a) * 1.6, 0.2), (2.3, math.sin(a) * 1.6, 1.0), (2.0, math.sin(a) * 1.3, 1.8)], 0.2, sizes=[1.4, 1.2, 0.05], flat=0.5)
    sweep(PALE, [(1.95, math.sin(a) * 1.55, 0.2), (2.2, math.sin(a) * 1.5, 0.9), (1.95, math.sin(a) * 1.25, 1.7)], 0.05, sizes=[1.0, 0.8, 0.05], flat=0.4)
box(DEEP, (0.1, 2.0, 0.8), (1.75, 0, 0.6), bevel=0.01); box(mat('glow_gate', 0xc39bff), (0.04, 1.6, 0.06), (1.72, 0, 1.05), bevel=0)
for (x, y) in ((2.4, 2.4), (-2.4, 2.4), (2.4, -2.4)):
    sweep(PALE, [(x, y, 0.2), (x, y, 0.8)], 0.06, sizes=[1.2, 0.1]); ball(mat('glow_beacon', 0xc39bff), 0.07, (x, y, 0.84))
done(view=7.4, look=(0, 0, 0.7))
