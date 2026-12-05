"""Null Choir infantry: a robed singer that hangs in the air, a hollow hood with one slit of light, a halo behind.
COLONY_SLOT picks the kit (0 fork, 1 lance, 3 bells, 5 staff and crown). Faces +X; game z is Blender -y."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, lathe, pivot, point, ring, rod, start, sweep  # noqa: E402
from choir import palette  # noqa: E402

SLOT = int(os.environ.get('COLONY_SLOT', '0'))
k, arm = {0: (1.0, 'fork'), 1: (1.0, 'lance'), 3: (1.35, 'bells'), 5: (1.15, 'staff')}[SLOT]
crown = arm == 'staff'

start()
VOID, SHELL, SLATE, PALE, DEEP, ACCENT, GLOW, WHITE = palette()

group('body')
# The robe: narrow at the hem (it does not touch the ground), full at the waist, drawn in at the shoulders, with folds.
lathe(SHELL, [(0.0, 0.22), (0.2 * k, 0.2), (0.3 * k, 0.26), (0.28 * k, 0.45), (0.22 * k, 0.72), (0.19 * k, 0.95), (0.23 * k, 1.1), (0.12, 1.2)], folds=9, fold=0.09)
ring(ACCENT, 0.225 * k, 0.022, (0, 0, 0.7))
ring(PALE, 0.235 * k, 0.015, (0, 0, 1.08))
ring(VOID, 0.31 * k, 0.03, (0, 0, 0.27))
# A pale stole down the front and two dark ribbons trailing behind.
for d in (-0.07, 0.07):  # Two pale bands down the front of the robe, lying on it.
    sweep(PALE, [(0.235 * k, d, 1.1), (0.2 * k, d, 0.95), (0.225 * k, d, 0.72), (0.29 * k, d * 1.2, 0.45), (0.31 * k, d * 1.3, 0.3)], 0.022)
group('tails')
pivot('tails', (-0.2 * k, 0, 0.6))
for s in (-1, 1):
    sweep(VOID, [(-0.2 * k, s * 0.12 * k, 0.6), (-0.32 * k, s * 0.16 * k, 0.4), (-0.45 * k, s * 0.2 * k, 0.28), (-0.62 * k, s * 0.22 * k, 0.22)], 0.05, [1, 0.8, 0.6, 0.15], flat=0.5)
group('body')
# Shoulder blades of bone, sweeping up and back.
for s in (-1, 1):
    sweep(PALE, [(0.04, s * 0.18 * k, 1.12), (-0.02, s * 0.32 * k, 1.22), (-0.1, s * 0.46 * k, 1.36)], 0.08, [1, 0.7, 0.15], flat=0.5)
# The hood: a pointed cowl, the face a hollow of darkness with one slit of white light.
lathe(VOID, [(0.0, 1.12), (0.19, 1.16), (0.21, 1.3), (0.17, 1.44), (0.08, 1.56), (0.0, 1.64)], loc=(0.02, 0, 0), sides=20)
ball(DEEP, 0.13, (0.13, 0, 1.3), (0.6, 1, 1.1))
box(WHITE, (0.02, 0.15, 0.03), (0.21, 0, 1.31), bevel=0)
# The halo: a ring of light behind the head, on a thin spine. It turns, so it is its own part.
group('halo')
pivot('halo', (-0.2, 0, 1.36))
ring(GLOW, 0.34, 0.025, (-0.2, 0, 1.36), X)
for i in range(12):
    a = i / 12 * TAU
    ball(WHITE, 0.022, (-0.2, math.cos(a) * 0.34, 1.36 + math.sin(a) * 0.34))
group('body')
rod(SLATE, (-0.12, 0, 1.2), (-0.2, 0, 1.36), 0.02)
if crown:
    for i in range(5):
        a = (i - 2) * 0.5
        sweep(PALE, [(-0.2, math.sin(a) * 0.5, 1.48 + math.cos(a) * 0.28), (-0.22, math.sin(a) * 0.6, 1.62 + math.cos(a) * 0.32)], 0.04, [1, 0.1])

# The sleeves and what they hold swing together at the shoulder.
group('armR')
pivot('armR', (0.02, -0.22 * k, 1.05))
y = -0.28 * k
for s in (-1, 1):
    sy = s * 0.22 * k
    hand = (0.3, y if s < 0 else -y * 0.4, 0.86)
    sweep(SLATE, [(0.02, sy * 1.2, 1.06), (0.12, sy * 1.25, 0.92), hand], 0.075, [1, 1.1, 1.3])
    ball(PALE, 0.045, (hand[0] + 0.05, hand[1], hand[2]))
if arm == 'fork':
    cyl(PALE, 0.035, 1.25, (0.36, y, 0.95), bevel=0)
    rod(PALE, (0.36, y - 0.08, 1.55), (0.36, y + 0.08, 1.55), 0.03)
    for d in (-0.08, 0.08):
        sweep(PALE, [(0.36, y + d, 1.54), (0.36, y + d * 1.2, 1.72), (0.36, y + d * 0.9, 1.9)], 0.03, [1, 0.9, 0.2])
    ball(GLOW, 0.06, (0.36, y, 1.7))
    muzzle = (0.5, y, 1.7)
elif arm == 'lance':
    sweep(PALE, [(-0.1, y, 0.9), (0.5, y, 0.9), (1.0, y, 0.9), (1.25, y, 0.9)], 0.045, [1, 1, 1.1, 0.05])
    cyl(SLATE, 0.08, 0.14, (0.35, y, 0.9), X, bevel=0.01)
    ring(GLOW, 0.07, 0.015, (1.0, y, 0.9), X)
    muzzle = (1.28, y, 0.9)
elif arm == 'bells':
    for s in (-1, 1):
        by = s * 0.5
        sweep(PALE, [(0.2, s * 0.4, 0.9), (0.4, by, 0.75), (0.45, by, 0.62)], 0.03)
        lathe(PALE, [(0.02, 0.62), (0.08, 0.58), (0.12, 0.45), (0.22, 0.3), (0.2, 0.28)], loc=(0.45, by, 0), sides=20)
        ball(GLOW, 0.06, (0.45, by, 0.3))
    muzzle = (0.6, -0.5, 0.3)
else:
    cyl(PALE, 0.045, 1.75, (0.36, y, 1.05), bevel=0)
    ring(PALE, 0.2, 0.035, (0.36, y, 2.08), X)
    ring(GLOW, 0.14, 0.012, (0.36, y, 2.08), X)
    ball(GLOW, 0.085, (0.36, y, 2.08))
    for d in (-1, 1):
        sweep(PALE, [(0.36, y + d * 0.18, 1.95), (0.36, y + d * 0.3, 1.85), (0.36, y + d * 0.28, 1.7)], 0.025, [1, 0.8, 0.1])
    muzzle = (0.55, y, 2.08)

point('muzzle', muzzle)
done(view=2.8, look=(0.1, 0, 1.0))
