"""Null Choir motor works, the Chantry of Forms: a ring of tall pale ribs round a glowing void where hulls are
sung together, on a dark dais with an arch gate. About 4 across. One part."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, mat, ball, box, cyl, done, group, lathe, point, ring, rod, start, sweep  # noqa: E402
from choir import palette  # noqa: E402
start()
VOID, SHELL, SLATE, PALE, DEEP, ACCENT, GLOW, WHITE = palette()
group('body')
cyl(DEEP, 2.2, 0.14, (0, 0, 0.07), verts=36, bevel=0.03); cyl(VOID, 2.0, 0.1, (0, 0, 0.19), verts=36, bevel=0.02)
ring(ACCENT, 2.0, 0.025, (0, 0, 0.25))
for n in range(10):
    a = n / 10 * TAU
    if abs(math.atan2(math.sin(a), math.cos(a))) < 0.32: continue                                   # leave the gate open
    sweep(PALE, [(math.cos(a) * 1.6, math.sin(a) * 1.6, 0.2), (math.cos(a) * 1.5, math.sin(a) * 1.5, 1.4), (math.cos(a) * 1.05, math.sin(a) * 1.05, 2.3)], 0.12, sizes=[1.3, 1.0, 0.05], flat=0.5)
    sweep(SHELL, [(math.cos(a) * 1.65, math.sin(a) * 1.65, 0.2), (math.cos(a) * 1.56, math.sin(a) * 1.56, 1.3)], 0.07, sizes=[1.2, 0.5])
for z, r in ((0.8, 1.5), (1.5, 1.38)): ring(SLATE, r, 0.03, (0, 0, z))
ring(ACCENT, 1.0, 0.03, (0, 0, 2.2))
lathe(VOID, [(0.0, 0.2), (0.5, 0.24), (0.7, 0.5), (0.4, 0.8), (0.0, 0.84)], sides=24)
ball(mat('glow_voice', 0xc39bff), 0.32, (0, 0, 1.0)); ball(mat('glow_voice2', 0xf2e9ff), 0.14, (0, 0, 1.0))
for k in range(3): ring(mat('glow_voice', 0xc39bff), 0.45 + k * 0.1, 0.012, (0, 0, 0.7 + k * 0.28))
box(DEEP, (1.0, 0.8, 0.04), (1.8, 0, 0.23), bevel=0.01); box(mat('glow_gate', 0xc39bff), (1.0, 0.1, 0.02), (1.8, 0, 0.26), bevel=0)
done(view=6.6, look=(0, 0, 0.9))
