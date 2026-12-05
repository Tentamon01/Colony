"""Null Choir craft. COLONY_SLOT 2: the Wisp, a low crescent of pale blades round one light.
COLONY_SLOT 4: the Dirge Engine, a broad hovering ray carrying one great upright ring with its voice at the middle."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, ball, cyl, done, group, lathe, pivot, point, ring, rod, start, sweep  # noqa: E402
from choir import palette  # noqa: E402

SLOT = int(os.environ.get('COLONY_SLOT', '2'))
start()
VOID, SHELL, SLATE, PALE, DEEP, ACCENT, GLOW, WHITE = palette()
group('body')

if SLOT == 2:
    lathe(VOID, [(0.0, 0.42), (0.16, 0.45), (0.32, 0.56), (0.34, 0.62), (0.26, 0.72), (0.12, 0.8), (0.0, 0.82)], sides=24)
    ring(ACCENT, 0.335, 0.02, (0, 0, 0.61))
    ring(GLOW, 0.2, 0.015, (0, 0, 0.44))
    ball(SHELL, 0.16, (0.2, 0, 0.7), (1.2, 1, 0.8))
    ball(GLOW, 0.11, (0.32, 0, 0.7))
    ball(WHITE, 0.05, (0.4, 0, 0.72))
    for s, wing in ((1, 'wingL'), (-1, 'wingR')):
        group(wing)
        pivot(wing, (0, s * 0.24, 0.64))
        sweep(SLATE, [(-0.05, s * 0.22, 0.64), (0.15, s * 0.6, 0.68), (0.35, s * 0.72, 0.67)], 0.08, [1, 1.2, 1], flat=0.45)
        sweep(PALE, [(0.3, s * 0.72, 0.67), (0.65, s * 0.62, 0.66), (0.95, s * 0.42, 0.64), (1.15, s * 0.2, 0.62)], 0.08, [1.1, 0.9, 0.55, 0.05], flat=0.35)
        sweep(SLATE, [(-0.2, s * 0.14, 0.65), (-0.55, s * 0.24, 0.72), (-0.95, s * 0.36, 0.82)], 0.06, [1, 0.7, 0.1], flat=0.4)
    point('muzzle', (1.2, 0, 0.65))
    done(view=3.0, look=(0.1, 0, 0.6))
else:
    ring(GLOW, 0.5, 0.04, (0, 0, 0.14))
    lathe(VOID, [(0.0, 0.3), (0.22, 0.32), (0.58, 0.48), (0.62, 0.56), (0.5, 0.7), (0.3, 0.8), (0.0, 0.84)], loc=(-0.15, 0, 0), sides=32)
    ring(ACCENT, 0.625, 0.03, (-0.15, 0, 0.56))
    ring(SLATE, 0.45, 0.02, (-0.15, 0, 0.72))
    for s, wing in ((1, 'wingL'), (-1, 'wingR')):
        group(wing)
        pivot(wing, (0, s * 0.45, 0.65))
        sweep(SHELL, [(-0.3, s * 0.4, 0.62), (-0.05, s * 0.8, 0.65), (0.15, s * 1.05, 0.66)], 0.16, [1.2, 1.1, 0.9], flat=0.4)
        sweep(PALE, [(0.1, s * 1.05, 0.66), (0.5, s * 1.05, 0.63), (0.95, s * 0.88, 0.59), (1.4, s * 0.55, 0.54)], 0.12, [1, 0.9, 0.55, 0.05], flat=0.35)
        sweep(SLATE, [(-0.4, s * 0.35, 0.6), (-0.85, s * 0.55, 0.66), (-1.35, s * 0.8, 0.76)], 0.09, [1, 0.7, 0.1], flat=0.45)
        group('body')
        sweep(SLATE, [(0.05, s * 0.42, 0.75), (0.12, s * 0.55, 0.98), (0.2, s * 0.66, 1.18)], 0.06, [1, 0.9, 0.7])
        sweep(SLATE, [(-0.8, s * 0.55, 0.75), (-0.92, s * 0.62, 1.05), (-1.0, s * 0.64, 1.4)], 0.07, [1, 0.6, 0.05])
    # The great ring, upright and facing forward, with four spokes to the voice at its middle.
    group('halo')
    pivot('halo', (0.2, 0, 1.38))
    ring(PALE, 0.7, 0.1, (0.2, 0, 1.38), X)
    ring(GLOW, 0.58, 0.02, (0.24, 0, 1.38), X)
    for i in range(16):
        a = i / 16 * TAU
        ball(SLATE, 0.03, (0.32, math.cos(a) * 0.7, 1.38 + math.sin(a) * 0.7))
    for i in range(4):
        a = i / 4 * TAU + 0.78
        sweep(PALE, [(0.2, math.cos(a) * 0.64, 1.38 + math.sin(a) * 0.64), (0.28, math.cos(a) * 0.4, 1.38 + math.sin(a) * 0.4), (0.34, math.cos(a) * 0.22, 1.38 + math.sin(a) * 0.22)], 0.05, [1, 0.8, 0.5])
    group('voice')
    pivot('voice', (0.34, 0, 1.38))
    ball(GLOW, 0.17, (0.34, 0, 1.38))
    ball(WHITE, 0.08, (0.46, 0.04, 1.42))
    group('body')
    rod(SLATE, (0.0, 0, 0.82), (0.2, 0, 0.7 + 0.0), 0.05)
    point('muzzle', (0.8, 0, 1.38))
    done(view=3.8, look=(0, 0, 0.8))
