"""Null Choir flak wagon, the Chorus Spire: a floating pedestal carrying a crown of upright pale needles that sing
at aircraft. Parts: body, fan0 (the crown turns). Faces +X."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, lathe, pivot, point, ring, rod, start, sweep  # noqa: E402
from choir import palette  # noqa: E402
start()
VOID, SHELL, SLATE, PALE, DEEP, ACCENT, GLOW, WHITE = palette()
group('body')
lathe(VOID, [(0.0, 0.3), (0.34, 0.34), (0.5, 0.5), (0.42, 0.66), (0.22, 0.74), (0.0, 0.76)], sides=28)
ring(ACCENT, 0.5, 0.02, (0, 0, 0.5)); ring(GLOW, 0.34, 0.014, (0, 0, 0.33))
for n in range(3): sweep(SLATE, [(math.cos(n * 2.1) * 0.3, math.sin(n * 2.1) * 0.3, 0.7), (math.cos(n * 2.1) * 0.42, math.sin(n * 2.1) * 0.42, 1.0)], 0.06, sizes=[1.2, 0.7])
ball(SHELL, 0.26, (0, 0, 1.05), (1, 1, 0.8)); ball(GLOW, 0.1, (0.0, 0, 1.08))
group('fan0'); pivot('fan0', (0, 0, 1.2))
for n in range(8):
    a = n / 8 * TAU
    sweep(PALE, [(math.cos(a) * 0.22, math.sin(a) * 0.22, 1.1), (math.cos(a) * 0.3, math.sin(a) * 0.3, 1.6), (math.cos(a) * 0.2, math.sin(a) * 0.2, 2.05)], 0.035, sizes=[1.2, 0.8, 0.1])
    ball(GLOW, 0.025, (math.cos(a) * 0.2, math.sin(a) * 0.2, 2.07))
ring(ACCENT, 0.3, 0.016, (0, 0, 1.55)); ring(SLATE, 0.26, 0.012, (0, 0, 1.2))
point('muzzle', (0.0, 0, 2.1))
done(view=3.4, look=(0, 0, 1.0))
