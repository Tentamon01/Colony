"""Cinder Tribunal skyhook, the Chain Crane: a stocky twin-rotor frame with a stack, hung with chains and an open
iron cage for cargo. Parts: body, fan0-1. Faces +X."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, pivot, point, ring, rod, start, sweep  # noqa: E402
from cinder import palette  # noqa: E402
start()
IRON, PLATE, DARK, STEEL, RUST, TREAD, BRASS, HAZARD, ACCENT, COAL, EMBER, HOT, LAMP, SOOT, GLASS = palette()
group('body')
box(IRON, (1.9, 0.9, 0.5), (0, 0, 1.15), bevel=0.09, segments=3, taper=(0.88, 0.92))
box(PLATE, (0.5, 0.86, 0.3), (1.0, 0, 1.08), rot=(0, 0.45, 0), bevel=0.06)
box(GLASS, (0.04, 0.5, 0.16), (1.16, 0, 1.22), rot=(0, 0.6, 0), bevel=0.003)
for k in range(4): rod(STEEL, (1.12, -0.24 + k * 0.16, 1.08), (1.2, -0.24 + k * 0.16, 1.28), 0.012)
for s in (-1, 1):
    box(HAZARD, (0.6, 0.012, 0.06), (0.1, s * 0.455, 1.08), bevel=0.003); box(ACCENT, (0.6, 0.012, 0.07), (-0.6, s * 0.455, 1.22), bevel=0.003)
    for x in (0.6, -0.7):
        box(IRON, (0.3, 0.6, 0.1), (x, s * 0.65, 1.42), bevel=0.03); cyl(DARK, 0.1, 0.3, (x, s * 0.88, 1.55), bevel=0.02)
    cyl(DARK, 0.1, 0.7, (-0.2, s * 0.22, 1.82), verts=14, bevel=0.015); ball(EMBER, 0.06, (-0.2, s * 0.22, 2.18), scale=(1, 1, 0.3))
box(IRON, (0.6, 0.05, 0.55), (-1.5, 0, 1.4), rot=(0, 0.3, 0), bevel=0.012); sweep(IRON, [(-0.9, 0, 1.1), (-1.6, 0, 1.2)], 0.12, sizes=[1.0, 0.5])
# Chains and the cage underneath.
for x in (0.6, -0.5):
    for s in (-1, 1):
        for k in range(6): rod(STEEL, (x, s * 0.35, 0.9 - k * 0.1), (x, s * 0.35, 0.82 - k * 0.1), 0.022)
box(DARK, (1.5, 0.9, 0.08), (0.05, 0, 0.35), bevel=0.02)
for x in (-0.65, 0.75):
    for s in (-1, 1): rod(IRON, (x, s * 0.42, 0.35), (x, s * 0.42, 0.78), 0.035)
box(IRON, (1.5, 0.06, 0.06), (0.05, 0.42, 0.78), bevel=0.01); box(IRON, (1.5, 0.06, 0.06), (0.05, -0.42, 0.78), bevel=0.01)
for x in (-0.3, 0.05, 0.4):
    for s in (-1, 1): rod(STEEL, (x, s * 0.42, 0.36), (x, s * 0.42, 0.78), 0.02)
box(EMBER, (0.7, 0.4, 0.015), (0.05, 0, 0.395), bevel=0)
for n, x in enumerate((0.6, -0.7)):
    group(f'fan{n}'); pivot(f'fan{n}', (x, 0, 1.9))
    cyl(STEEL, 0.14, 0.12, (x, 0, 1.84), bevel=0.03)
    for b in range(4):
        a = b * TAU / 4 + n * 0.4
        sweep(DARK, [(x + 0.12 * math.cos(a), 0.12 * math.sin(a), 1.9), (x + 1.0 * math.cos(a), 1.0 * math.sin(a), 1.9)], 0.045, sizes=[1.0, 0.8], flat=0.3)
        cyl(STEEL, 0.025, 0.14, (x + 1.05 * math.cos(a), 1.05 * math.sin(a), 1.93), top=0.004, verts=6, bevel=0)
    rod(DARK, (x, 0, 1.4), (x, 0, 1.84), 0.06)
point('muzzle', (1.2, 0, 1.1))
done(view=5.2, look=(0, 0, 1.0))
