"""Bastion Charter bomber: a twin-engine propeller bomber with a glazed nose, straight wings, a deep bomb bay and a
twin-fin tail. Parts: body, prop0-1 (props spin). Faces +X; about 3.0 long, 3.4 across."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, mat, ball, box, cyl, done, group, pivot, point, ring, rod, start, sweep  # noqa: E402
from bastion import palette  # noqa: E402
start()
HULL, PANEL, DARK, STEEL, RUST, SOOT, CRATE, SKIN, GOLD, CLOTH, ACCENT, LENS, TYRE = palette()
GLASS = mat('glass', 0x1b2733, 0.7, 0.12)
group('body')
sweep(HULL, [(1.5, 0, 0.7), (1.0, 0, 0.74), (0.0, 0, 0.76), (-1.0, 0, 0.74), (-1.6, 0, 0.78)], 0.34, sizes=[0.35, 0.95, 1.0, 0.75, 0.3], flat=0.95)
ball(GLASS, 0.3, (1.15, 0, 0.8), scale=(1.4, 0.9, 0.7)); ball(LENS, 0.04, (1.4, 0, 0.88), scale=(2, 1, 0.5))
for a in (-0.45, 0.45): rod(DARK, (1.0, a * 0.5, 0.75), (1.4, a * 0.12, 0.84), 0.015)
box(PANEL, (1.3, 0.34, 0.03), (0.0, 0, 0.42), bevel=0.01)                              # bomb bay doors
box(DARK, (1.1, 0.26, 0.02), (0.0, 0, 0.405), bevel=0)
box(mat('glow_bay', 0xffc766), (0.9, 0.18, 0.012), (0.0, 0, 0.395), bevel=0)
box(ACCENT, (1.4, 0.012, 0.09), (-0.3, 0.34, 0.76), bevel=0.003); box(ACCENT, (1.4, 0.012, 0.09), (-0.3, -0.34, 0.76), bevel=0.003)
for s in (-1, 1):
    box(HULL, (0.9, 1.5, 0.08), (0.1, s * 1.0, 0.74), rot=(s * 0.04, 0, 0), bevel=0.03, taper=(0.95, 0.98))   # wings
    box(PANEL, (0.26, 1.4, 0.04), (-0.32, s * 1.0, 0.72), bevel=0.012)                                      # flaps
    box(ACCENT, (0.4, 0.4, 0.09), (0.1, s * 1.55, 0.755), bevel=0.004)                                      # wing tip colour
    cyl(DARK, 0.17, 0.7, (0.3, s * 0.85, 0.7), X, bevel=0.04)                                              # engine nacelle
    ball(STEEL, 0.17, (0.68, s * 0.85, 0.7), scale=(0.6, 1, 1))
    for n in range(5):
        a = n / 5 * TAU
        cyl(RUST, 0.025, 0.12, (0.0, s * 0.85 + math.cos(a) * 0.12, 0.7 + math.sin(a) * 0.12), X, verts=6, bevel=0)
    box(PANEL, (0.22, 0.4, 0.03), (-0.9, s * 0.35, 0.82), bevel=0.01)                                       # tailplane
    box(HULL, (0.3, 0.05, 0.5), (-1.55, s * 0.35, 0.98), rot=(s * 0.08, 0.2, 0), bevel=0.012)                 # twin fins
    box(ACCENT, (0.14, 0.055, 0.12), (-1.6, s * 0.35, 1.18), bevel=0.003)
    for x in (0.5, -0.2):                                                                                    # wheel nacelle blister
        ball(PANEL, 0.09, (x, s * 0.85, 0.5), scale=(1.4, 0.8, 0.7))
box(PANEL, (0.4, 0.4, 0.04), (0.0, 0, 1.12), bevel=0.01)
group('body'); cyl(STEEL, 0.14, 0.05, (0.1, 0, 1.1), bevel=0.01)
for n, s_ in enumerate((-1, 1)):
    group(f'prop{n}')
    pivot(f'prop{n}', (0.82, s_ * 0.85, 0.7))
    cyl(STEEL, 0.07, 0.1, (0.84, s_ * 0.85, 0.7), X, bevel=0.02)
    for b in range(3):
        a = b * TAU / 3 + 0.4
        sweep(DARK, [(0.86, s_ * 0.85, 0.7), (0.86, s_ * 0.85 + math.cos(a) * 0.5, 0.7 + math.sin(a) * 0.5)], 0.03, sizes=[1.0, 0.7], flat=0.4)
        box(ACCENT, (0.02, 0.05, 0.05), (0.86, s_ * 0.85 + math.cos(a) * 0.46, 0.7 + math.sin(a) * 0.46), (a, 0, 0), bevel=0)
point('muzzle', (1.6, 0, 0.8))
done(view=5.0, look=(0, 0, 0.7))
