"""Null Choir gunship, the Hollow Wing: a thin crescent of pale blades round one light, silent, with two violet
lances under it. Parts: body, fan0 (the halo of blades turns). Faces +X."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, lathe, pivot, point, ring, rod, start, sweep  # noqa: E402
from choir import palette  # noqa: E402
start()
VOID, SHELL, SLATE, PALE, DEEP, ACCENT, GLOW, WHITE = palette()
group('body')
lathe(VOID, [(0.0, 0.5), (0.2, 0.52), (0.36, 0.66), (0.3, 0.8), (0.14, 0.86), (0.0, 0.86)], sides=24)
ball(GLOW, 0.14, (0.3, 0, 0.74)); ball(WHITE, 0.05, (0.4, 0, 0.76)); ring(ACCENT, 0.36, 0.02, (0, 0, 0.64))
for s in (-1, 1):
    sweep(SHELL, [(0.0, s * 0.2, 0.7), (-0.3, s * 0.7, 0.78), (-0.8, s * 1.1, 0.86)], 0.08, sizes=[1.2, 1.0, 0.1], flat=0.4)
    sweep(PALE, [(0.3, s * 0.2, 0.7), (0.4, s * 0.75, 0.74), (0.1, s * 1.25, 0.78), (-0.5, s * 1.5, 0.84)], 0.06, sizes=[1.0, 0.8, 0.5, 0.05], flat=0.3)
    sweep(DEEP, [(0.2, s * 0.14, 0.5), (0.9, s * 0.18, 0.46), (1.4, s * 0.2, 0.44)], 0.03, sizes=[1.2, 0.9, 0.1]); ball(GLOW, 0.025, (1.42, s * 0.2, 0.44))
sweep(SLATE, [(-0.3, 0, 0.66), (-0.9, 0, 0.74), (-1.4, 0, 0.9)], 0.08, sizes=[1.0, 0.7, 0.05], flat=0.4)
group('fan0'); pivot('fan0', (0.0, 0, 1.05))
ring(PALE, 0.8, 0.018, (0.0, 0, 1.05)); ring(ACCENT, 0.7, 0.012, (0.0, 0, 1.05))
for n in range(5):
    a = n / 5 * TAU
    sweep(PALE, [(math.cos(a) * 0.3, math.sin(a) * 0.3, 1.05), (math.cos(a) * 0.8, math.sin(a) * 0.8, 1.05)], 0.035, sizes=[1.0, 0.3], flat=0.3)
sweep(SLATE, [(0.0, 0, 0.86), (0.0, 0, 1.05)], 0.04)
point('muzzle', (1.45, 0, 0.44))
done(view=4.6, look=(0, 0, 0.7))
