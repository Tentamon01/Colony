"""Null Choir tank, the Hymn Lancer: a hovering dark wedge with a long pale blade-lance, a floating halo and
a violet core. No wheels. Parts: body, fan0 (the halo turns). Faces +X; about 2.2 long."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, lathe, pivot, point, ring, rod, start, sweep  # noqa: E402
from choir import palette  # noqa: E402
start()
VOID, SHELL, SLATE, PALE, DEEP, ACCENT, GLOW, WHITE = palette()
group('body')
sweep(VOID, [(-0.9, 0, 0.5), (-0.3, 0, 0.58), (0.4, 0, 0.56), (1.0, 0, 0.5)], 0.46, sizes=[0.9, 1.15, 0.85, 0.2], flat=0.5)
ball(SHELL, 0.3, (-0.2, 0, 0.7), (1.8, 1.1, 0.5))
ring(ACCENT, 0.5, 0.02, (-0.2, 0, 0.5)); ring(GLOW, 0.36, 0.015, (-0.2, 0, 0.38))
for s in (-1, 1):
    sweep(SLATE, [(-0.7, s * 0.3, 0.55), (-0.1, s * 0.52, 0.6), (0.5, s * 0.34, 0.56)], 0.07, sizes=[1.0, 1.3, 0.6], flat=0.4)
    sweep(PALE, [(-0.9, s * 0.25, 0.68), (-1.2, s * 0.5, 0.86), (-1.45, s * 0.66, 1.02)], 0.05, sizes=[1.0, 0.7, 0.1], flat=0.3)   # swept-back blades
ball(GLOW, 0.14, (-0.15, 0, 0.78)); ball(WHITE, 0.06, (-0.15, 0, 0.84))
sweep(PALE, [(0.2, 0, 0.66), (0.8, 0, 0.7), (1.5, 0, 0.72)], 0.06, sizes=[1.5, 1.0, 0.1], flat=0.9)                        # the lance
ring(ACCENT, 0.09, 0.015, (0.7, 0, 0.7), (0, math.pi / 2, 0)); ring(GLOW, 0.075, 0.012, (1.0, 0, 0.71), (0, math.pi / 2, 0))
ball(GLOW, 0.05, (1.52, 0, 0.72))
group('fan0'); pivot('fan0', (-0.2, 0, 1.0))
ring(PALE, 0.42, 0.02, (-0.2, 0, 1.0)); ring(SLATE, 0.36, 0.014, (-0.2, 0, 1.0))
for n in range(6):
    a = n / 6 * TAU; sweep(PALE, [(-0.2 + math.cos(a) * 0.4, math.sin(a) * 0.4, 1.0), (-0.2 + math.cos(a) * 0.5, math.sin(a) * 0.5, 1.1)], 0.02, sizes=[1.0, 0.1])
point('muzzle', (1.56, 0, 0.72))
done(view=3.6, look=(0.2, 0, 0.7))
