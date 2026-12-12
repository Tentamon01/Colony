"""Null Choir mortar, the Echo Well: a floating dish tipped skyward over a pale shell, firing slow rings of sound.
Parts: body, gun, fan0 (a ring turns inside the dish). Faces +X."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, lathe, pivot, point, ring, rod, start, sweep  # noqa: E402
from choir import palette  # noqa: E402
start()
VOID, SHELL, SLATE, PALE, DEEP, ACCENT, GLOW, WHITE = palette()
group('body')
lathe(VOID, [(0.0, 0.3), (0.3, 0.34), (0.5, 0.5), (0.46, 0.62), (0.2, 0.66), (0.0, 0.66)], sides=28)
ring(ACCENT, 0.5, 0.02, (0, 0, 0.55)); ring(GLOW, 0.3, 0.015, (0, 0, 0.32))
for n in range(5):
    a = n / 5 * TAU + 0.3; sweep(PALE, [(math.cos(a) * 0.4, math.sin(a) * 0.4, 0.55), (math.cos(a) * 0.62, math.sin(a) * 0.62, 0.38), (math.cos(a) * 0.7, math.sin(a) * 0.7, 0.3)], 0.045, sizes=[1.0, 0.7, 0.1])
group('gun'); pivot('gun', (0.0, 0, 0.9))
sweep(SLATE, [(0.0, 0, 0.66), (0.0, 0, 0.84)], 0.07)
lathe(SHELL, [(0.0, 0.0), (0.2, 0.04), (0.58, 0.4), (0.64, 0.5), (0.54, 0.46), (0.2, 0.1), (0.0, 0.08)], loc=(0.2, 0, 0.95), sides=32)   # the dish
ring(PALE, 0.63, 0.02, (0.35, 0, 1.3)); ring(ACCENT, 0.45, 0.015, (0.3, 0, 1.15))
ball(GLOW, 0.14, (0.22, 0, 1.12)); ball(WHITE, 0.06, (0.24, 0, 1.18))
for s in (-1, 1): sweep(PALE, [(0.0, s * 0.3, 0.9), (0.3, s * 0.56, 1.4), (0.5, s * 0.62, 1.7)], 0.03, sizes=[1.0, 0.8, 0.1])
group('fan0'); pivot('fan0', (0.22, 0, 1.12))
ring(GLOW, 0.3, 0.012, (0.22, 0, 1.12)); ring(WHITE, 0.2, 0.01, (0.22, 0, 1.12))
point('muzzle', (0.6, 0, 1.6))
done(view=3.0, look=(0.2, 0, 0.9))
