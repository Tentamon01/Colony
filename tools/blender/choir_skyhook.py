"""Null Choir skyhook, the Lantern Ring: a wide hovering ring of pale blades holding a lantern-shaped pod on glowing
tethers. Parts: body, fan0 (the great ring turns). Faces +X."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, lathe, pivot, point, ring, rod, start, sweep  # noqa: E402
from choir import palette  # noqa: E402
start()
VOID, SHELL, SLATE, PALE, DEEP, ACCENT, GLOW, WHITE = palette()
group('body')
lathe(VOID, [(0.0, 0.95), (0.24, 0.98), (0.34, 1.12), (0.22, 1.28), (0.0, 1.3)], sides=24)
ball(GLOW, 0.14, (0.26, 0, 1.14)); ring(ACCENT, 0.34, 0.02, (0, 0, 1.1))
lathe(SHELL, [(0.0, 0.3), (0.3, 0.38), (0.5, 0.58), (0.46, 0.8), (0.2, 0.9), (0.0, 0.9)], sides=24)         # the lantern pod
for n in range(6):
    a = n / 6 * TAU; sweep(PALE, [(math.cos(a) * 0.44, math.sin(a) * 0.44, 0.6), (math.cos(a) * 0.28, math.sin(a) * 0.28, 0.9), (math.cos(a) * 0.14, math.sin(a) * 0.14, 1.0)], 0.02, sizes=[1.0, 0.8, 0.3])
ring(GLOW, 0.5, 0.02, (0, 0, 0.62)); ball(WHITE, 0.1, (0, 0, 0.6)); ball(GLOW, 0.2, (0, 0, 0.6))
group('fan0'); pivot('fan0', (0, 0, 1.4))
ring(PALE, 1.0, 0.03, (0, 0, 1.4)); ring(ACCENT, 0.86, 0.016, (0, 0, 1.4))
for n in range(8):
    a = n / 8 * TAU; sweep(PALE, [(math.cos(a) * 0.3, math.sin(a) * 0.3, 1.4), (math.cos(a) * 0.95, math.sin(a) * 0.95, 1.4)], 0.025, sizes=[1.0, 0.5], flat=0.3)
    ball(GLOW, 0.03, (math.cos(a) * 1.0, math.sin(a) * 1.0, 1.4))
point('muzzle', (0.4, 0, 1.1))
done(view=5.0, look=(0, 0, 0.9))
