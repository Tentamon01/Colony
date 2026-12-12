"""Bastion Charter skyhook: a twin-rotor lifter with a slung cargo pod on struts. Parts: body, rotor0-1 are the two
rotors (named fan0/fan1 so they spin counter to each other). Faces +X; about 2.8 long."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, mat, ball, box, cyl, done, group, pivot, point, ring, rod, start, sweep  # noqa: E402
from bastion import palette  # noqa: E402
start()
HULL, PANEL, DARK, STEEL, RUST, SOOT, CRATE, SKIN, GOLD, CLOTH, ACCENT, LENS, TYRE = palette()
GLASS = mat('glass', 0x1b2733, 0.7, 0.12)
group('body')
sweep(HULL, [(1.1, 0, 1.05), (0.6, 0, 1.1), (-0.3, 0, 1.1), (-1.0, 0, 1.08), (-1.45, 0, 1.12)], 0.36, sizes=[0.4, 1.0, 1.0, 0.7, 0.25], flat=0.78)
ball(GLASS, 0.28, (0.82, 0, 1.2), scale=(1.3, 1.0, 0.7)); ball(LENS, 0.04, (1.02, 0, 1.3), scale=(2, 1, 0.5))
for s in (-1, 1):
    box(ACCENT, (1.6, 0.012, 0.08), (-0.1, s * 0.345, 1.05), bevel=0.003)
    box(PANEL, (0.6, 0.02, 0.3), (-0.2, s * 0.34, 1.1), bevel=0.01)
    for x in (0.55, -0.7):                                                                # stub pylons and rotor towers
        box(HULL, (0.3, 0.5, 0.1), (x, s * 0.5, 1.3), bevel=0.03)
        cyl(DARK, 0.09, 0.28, (x, s * 0.68, 1.4), bevel=0.02)
    cyl(RUST, 0.06, 0.3, (-1.05, s * 0.2, 1.22), X, bevel=0.01)
box(HULL, (0.5, 0.06, 0.55), (-1.5, 0, 1.38), rot=(0, 0.3, 0), bevel=0.012)
box(ACCENT, (0.2, 0.065, 0.1), (-1.56, 0, 1.64), rot=(0, 0.3, 0), bevel=0.004)
# Cargo pod slung under the belly on four struts and a cradle.
box(PANEL, (1.4, 0.78, 0.5), (0.0, 0, 0.55), bevel=0.1, segments=3, taper=(0.9, 0.9))
box(DARK, (0.08, 0.66, 0.4), (0.68, 0, 0.55), bevel=0.01)
box(mat('glow_pod', 0xffc766), (0.03, 0.4, 0.07), (0.72, 0, 0.62), bevel=0)
for s in (-1, 1):
    box(ACCENT, (1.0, 0.012, 0.06), (0.0, s * 0.395, 0.62), bevel=0.003)
    for x in (-0.5, 0.45):
        rod(STEEL, (x, s * 0.3, 0.8), (x * 0.9, s * 0.3, 1.05), 0.028)
    box(CRATE, (0.3, 0.02, 0.24), (-0.2, s * 0.395, 0.5), bevel=0.01)
for x in (-0.5, 0.45):
    box(STEEL, (0.08, 0.7, 0.05), (x, 0, 0.82), bevel=0.012)
for n, x in enumerate((0.55, -0.7)):
    group(f'fan{n}'); pivot(f'fan{n}', (x, 0, 1.62))
    cyl(STEEL, 0.14, 0.12, (x, 0, 1.56), bevel=0.03)
    for b in range(3):
        a = b * TAU / 3 + n * 0.5
        sweep(DARK, [(x + 0.12 * math.cos(a), 0.12 * math.sin(a), 1.62), (x + 1.05 * math.cos(a), 1.05 * math.sin(a), 1.62)], 0.045, sizes=[1.0, 0.75], flat=0.3)
        box(ACCENT, (0.1, 0.07, 0.015), (x + 0.95 * math.cos(a), 0.95 * math.sin(a), 1.635), (0, 0, a), bevel=0)
point('muzzle', (1.0, 0, 1.0))
done(view=5.0, look=(0, 0, 0.9))
