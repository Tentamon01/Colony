"""Bastion Charter mule: a six-wheeled troop carrier, a box body with a ramp, bench windows and a sandbagged roof rail.
Parts: body, wheel0-2 (roll). Faces +X; about 2.0 long."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, pivot, point, ring, rod, start  # noqa: E402
from bastion import palette  # noqa: E402
start()
HULL, PANEL, DARK, STEEL, RUST, SOOT, CRATE, SKIN, GOLD, CLOTH, ACCENT, LENS, TYRE = palette()
for i, x in enumerate((0.66, 0.0, -0.66)):
    group(f'wheel{i}'); pivot(f'wheel{i}', (x, 0, 0.26))
    for s in (-1, 1):
        y = s * 0.55
        ring(TYRE, 0.2, 0.09, (x, y, 0.26), Y)
        for n in range(14):
            a = n / 14 * TAU
            box(TYRE, (0.05, 0.19, 0.035), (x + math.cos(a) * 0.28, y, 0.26 + math.sin(a) * 0.28), (0, -a + math.pi / 2, 0), bevel=0.008)
        cyl(PANEL, 0.14, 0.1, (x, y, 0.26), Y, bevel=0.025); cyl(DARK, 0.05, 0.14, (x, y + s * 0.01, 0.26), Y)
group('body')
box(DARK, (1.9, 0.5, 0.12), (0, 0, 0.34), bevel=0.03)                                  # chassis rail
box(HULL, (1.95, 0.98, 0.5), (-0.05, 0, 0.7), bevel=0.07, segments=3, taper=(0.96, 0.96))
box(PANEL, (0.55, 0.96, 0.32), (0.78, 0, 0.62), rot=(0, 0.25, 0), bevel=0.06)         # cab nose
box(HULL, (0.55, 0.98, 0.3), (0.55, 0, 0.98), bevel=0.06, taper=(0.8, 0.9))           # cab roof
box(LENS, (0.04, 0.8, 0.14), (0.78, 0, 0.98), rot=(0, 0.35, 0), bevel=0.005)          # windscreen
for s in (-1, 1):
    for i in range(3):                                                                   # bench windows
        box(LENS, (0.26, 0.015, 0.12), (-0.3 - i * 0.34 + 0.35, s * 0.495, 0.86), bevel=0.003)
    box(ACCENT, (1.3, 0.012, 0.07), (-0.2, s * 0.495, 0.66), bevel=0.003)
    ball(GOLD, 0.045, (0.98, s * 0.3, 0.62))
    for x in (0.66, 0.0, -0.66):                                                         # arched fenders
        box(HULL, (0.55, 0.12, 0.05), (x, s * 0.55, 0.52), rot=(0, 0, 0), bevel=0.02)
    for i in range(5):
        box(CRATE, (0.2, 0.2, 0.12), (-0.8 + i * 0.28, s * 0.38, 1.02), bevel=0.04)    # sandbag rail
rod(DARK, (-1.0, -0.4, 0.96), (-1.0, -0.4, 1.4), 0.014); ball(ACCENT, 0.025, (-1.0, -0.4, 1.4))
box(PANEL, (0.06, 0.7, 0.5), (-1.02, 0, 0.72), rot=(0, -0.28, 0), bevel=0.02)          # rear ramp, folded
box(CLOTH, (0.3, 0.3, 0.2), (-0.1, 0, 1.06), bevel=0.05)
cyl(RUST, 0.05, 0.22, (-0.98, 0.3, 0.9), X, bevel=0.01)
point('muzzle', (0.3, 0, 1.1))
done(view=3.4, look=(0, 0, 0.6))
