"""Null Choir mule, the Pale Vessel: a long hovering capsule of bone-white shell with a dark seam of glow, carried on
a ring of light. Parts: body, fan0 (ring turns slowly). Faces +X; about 2.4 long."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, lathe, pivot, point, ring, rod, start, sweep  # noqa: E402
from choir import palette  # noqa: E402
start()
VOID, SHELL, SLATE, PALE, DEEP, ACCENT, GLOW, WHITE = palette()
group('body')
sweep(PALE, [(-1.2, 0, 0.8), (-0.6, 0, 0.84), (0.6, 0, 0.84), (1.2, 0, 0.8)], 0.5, sizes=[0.3, 1.0, 1.0, 0.3], flat=0.8)
sweep(VOID, [(-1.0, 0, 0.8), (0.0, 0, 0.84), (1.0, 0, 0.8)], 0.47, sizes=[0.4, 1.0, 0.4], flat=0.2)
for s in (-1, 1):
    box(DEEP, (1.6, 0.02, 0.08), (0.0, s * 0.48, 0.84), bevel=0.003); box(GLOW, (1.3, 0.012, 0.03), (0.0, s * 0.49, 0.84), bevel=0)
    for i in range(3): sweep(SLATE, [(-0.5 + i * 0.5, s * 0.3, 0.55), (-0.5 + i * 0.5, s * 0.55, 0.4)], 0.04, sizes=[1, 0.5])
ball(GLOW, 0.12, (1.1, 0, 0.88)); ball(WHITE, 0.05, (1.15, 0, 0.9))
ring(ACCENT, 0.52, 0.02, (-0.3, 0, 0.84), (0, math.pi / 2, 0)); ring(ACCENT, 0.5, 0.02, (0.5, 0, 0.84), (0, math.pi / 2, 0))
group('fan0'); pivot('fan0', (0.1, 0, 0.35))
ring(GLOW, 0.6, 0.02, (0.1, 0, 0.35)); ring(PALE, 0.5, 0.014, (0.1, 0, 0.35))
point('muzzle', (0.6, 0, 1.1))
done(view=3.8, look=(0, 0, 0.7))
