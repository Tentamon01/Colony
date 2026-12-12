"""Null Choir bomber, the Dirge Manta: a broad dark ray with long pale tail-blades and a glowing ring-womb
under it that drops its payload. Parts: body, fan0 (the womb ring turns). Faces +X."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, lathe, pivot, point, ring, rod, start, sweep  # noqa: E402
from choir import palette  # noqa: E402
start()
VOID, SHELL, SLATE, PALE, DEEP, ACCENT, GLOW, WHITE = palette()
group('body')
ball(VOID, 0.8, (0.0, 0, 0.8), (1.6, 1.4, 0.2))
for s in (-1, 1):
    sweep(SHELL, [(0.4, s * 0.2, 0.84), (0.0, s * 1.2, 0.8), (-0.6, s * 2.0, 0.74)], 0.14, sizes=[1.5, 1.2, 0.2], flat=0.2)
    sweep(PALE, [(-0.2, s * 0.4, 0.88), (-0.5, s * 1.4, 0.82), (-1.1, s * 2.2, 0.76)], 0.05, sizes=[1.0, 0.8, 0.05], flat=0.3)
    ring(ACCENT, 0.6, 0.02, (0.2, s * 0.9, 0.78))
ball(SHELL, 0.32, (0.5, 0, 0.92), (1.5, 1, 0.55)); ball(GLOW, 0.1, (0.82, 0, 0.94)); ball(WHITE, 0.04, (0.9, 0, 0.95))
sweep(PALE, [(-0.8, 0, 0.8), (-1.6, 0, 0.78), (-2.3, 0, 0.74)], 0.06, sizes=[1.5, 0.8, 0.05], flat=0.9)
sweep(DEEP, [(0.0, 0, 0.66), (0.0, 0, 0.5)], 0.45, sizes=[1.0, 0.8], flat=0.3)
group('fan0'); pivot('fan0', (0.0, 0, 0.4))
ring(GLOW, 0.5, 0.03, (0.0, 0, 0.4)); ring(WHITE, 0.36, 0.02, (0.0, 0, 0.4)); ball(GLOW, 0.14, (0.0, 0, 0.4))
point('muzzle', (1.0, 0, 0.9))
done(view=5.6, look=(0, 0, 0.7))
