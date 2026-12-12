"""Cinder Tribunal bomber, the Furnace Wing: a heavy flying wing with a glowing furnace belly, four smoking engines
with propellers and a spiked ram nose. Parts: body, prop0-3. Faces +X."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, pivot, point, ring, rod, start, sweep  # noqa: E402
from cinder import palette  # noqa: E402
start()
IRON, PLATE, DARK, STEEL, RUST, TREAD, BRASS, HAZARD, ACCENT, COAL, EMBER, HOT, LAMP, SOOT, GLASS = palette()
group('body')
sweep(IRON, [(1.4, 0, 0.72), (0.9, 0, 0.78), (0.0, 0, 0.8), (-1.0, 0, 0.76), (-1.5, 0, 0.74)], 0.4, sizes=[0.3, 0.9, 1.0, 0.8, 0.5], flat=0.6)   # thick centre section
for s in (-1, 1):
    box(IRON, (1.3, 1.6, 0.14), (-0.1, s * 1.2, 0.76), rot=(s * 0.05, 0, 0), bevel=0.04, taper=(0.9, 0.98))
    box(PLATE, (0.4, 1.5, 0.05), (-0.55, s * 1.25, 0.74), bevel=0.012)
    box(HAZARD, (0.5, 0.45, 0.016), (0.1, s * 1.95, 0.84), bevel=0.003)
    for k in range(5): cyl(STEEL, 0.035, 0.12, (0.55, s * (0.7 + k * 0.28), 0.84), top=0.004, verts=6, bevel=0)
    for k, y in enumerate((0.55, 1.3)):
        cyl(DARK, 0.2, 0.8, (0.35, s * y, 0.72), X, bevel=0.05)                                             # engines
        ball(STEEL, 0.2, (0.78, s * y, 0.72), scale=(0.6, 1, 1))
        cyl(DARK, 0.07, 0.5, (0.1, s * y, 1.0), verts=12, bevel=0.012)
        ball(EMBER, 0.05, (0.1, s * y, 1.27), scale=(1, 1, 0.3))
        ring(RUST, 0.2, 0.02, (0.1, s * y, 0.72), (0, math.pi / 2, 0))
box(DARK, (1.0, 0.8, 0.06), (0.0, 0, 0.4), bevel=0.02)                                                      # furnace belly
box(EMBER, (0.8, 0.6, 0.02), (0.0, 0, 0.365), bevel=0)
for k in range(5): box(STEEL, (0.02, 0.62, 0.025), (-0.3 + k * 0.15, 0, 0.35), bevel=0)
cyl(STEEL, 0.06, 0.5, (1.5, 0, 0.72), X, top=0.004, verts=8, bevel=0)                                      # ram spike
box(PLATE, (0.5, 0.3, 0.2), (1.0, 0, 0.98), bevel=0.05, taper=(0.7, 0.8)); box(GLASS, (0.05, 0.22, 0.07), (1.22, 0, 1.0), rot=(0, 0.5, 0), bevel=0)
box(ACCENT, (0.5, 0.5, 0.012), (-0.7, 0, 0.862), bevel=0.003)
for s in (-1, 1): box(IRON, (0.4, 0.05, 0.7), (-1.5, s * 0.4, 1.1), rot=(s * 0.1, 0.25, 0), bevel=0.012)
n = 0
for s in (-1, 1):
    for y in (0.55, 1.3):
        group(f'prop{n}'); pivot(f'prop{n}', (0.8, s * y, 0.72))
        cyl(STEEL, 0.07, 0.1, (0.82, s * y, 0.72), X, bevel=0.02)
        for b in range(3):
            a = b * TAU / 3 + n * 0.4
            sweep(DARK, [(0.84, s * y, 0.72), (0.84, s * y + math.cos(a) * 0.46, 0.72 + math.sin(a) * 0.46)], 0.03, sizes=[1.0, 0.7], flat=0.4)
        n += 1
point('muzzle', (1.7, 0, 0.72))
done(view=5.4, look=(0, 0, 0.7))
