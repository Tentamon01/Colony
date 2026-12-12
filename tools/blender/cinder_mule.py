"""Cinder Tribunal mule, the Tribunal Van: an armoured wagon on six iron wheels with barred slit windows, a front
ram, a chimney and a rear door with a heavy bar. Parts: body, wheel0-2. Faces +X; about 2.2 long."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, pivot, point, ring, rod, start  # noqa: E402
from cinder import palette  # noqa: E402
start()
IRON, PLATE, DARK, STEEL, RUST, TREAD, BRASS, HAZARD, ACCENT, COAL, EMBER, HOT, LAMP, SOOT, GLASS = palette()
for i, x in enumerate((0.7, 0.0, -0.7)):
    group(f'wheel{i}'); pivot(f'wheel{i}', (x, 0, 0.28))
    for s in (-1, 1):
        y = s * 0.6
        cyl(STEEL, 0.28, 0.16, (x, y, 0.28), Y, bevel=0.04); cyl(TREAD, 0.3, 0.1, (x, y, 0.28), Y, bevel=0.03)
        cyl(DARK, 0.1, 0.2, (x, y, 0.28), Y)
        for n in range(8):
            a = n / 8 * TAU; ball(BRASS, 0.022, (x + math.cos(a) * 0.2, y + s * 0.09, 0.28 + math.sin(a) * 0.2))
group('body')
box(DARK, (2.1, 0.6, 0.12), (0, 0, 0.36), bevel=0.03)
box(IRON, (2.1, 1.1, 0.62), (-0.05, 0, 0.8), bevel=0.06, segments=3, taper=(0.97, 0.97))
box(PLATE, (0.5, 1.06, 0.4), (0.9, 0, 0.7), rot=(0, 0.3, 0), bevel=0.05)
box(DARK, (0.2, 1.2, 0.36), (1.2, 0, 0.5), rot=(0, 0.2, 0), bevel=0.05)                  # ram bumper
for i in range(5): cyl(STEEL, 0.05, 0.2, (1.3, -0.5 + i * 0.25, 0.5), X, top=0.004, verts=6, bevel=0)
for s in (-1, 1):
    for i in range(4):                                                                     # barred slit windows
        box(DARK, (0.3, 0.02, 0.1), (0.45 - i * 0.42, s * 0.555, 0.98), bevel=0.004)
        for b in range(3): rod(STEEL, (0.34 + b * 0.1 - i * 0.42, s * 0.565, 0.93), (0.34 + b * 0.1 - i * 0.42, s * 0.565, 1.03), 0.008)
    box(HAZARD, (0.5, 0.014, 0.06), (0.1, s * 0.555, 0.62), bevel=0.003); box(ACCENT, (0.5, 0.014, 0.07), (-0.6, s * 0.555, 0.62), bevel=0.003)
    box(IRON, (0.7, 0.05, 0.1), (0.1, s * 0.58, 0.52), bevel=0.02)
box(IRON, (0.6, 1.0, 0.14), (0.7, 0, 1.18), bevel=0.04, taper=(0.8, 0.9))
box(GLASS, (0.04, 0.8, 0.1), (0.98, 0, 1.0), rot=(0, 0.3, 0), bevel=0.003)
cyl(DARK, 0.15, 0.85, (-0.5, 0.3, 1.5), verts=16, bevel=0.02)                              # chimney
ring(RUST, 0.155, 0.02, (-0.5, 0.3, 1.2)); cyl(EMBER, 0.11, 0.03, (-0.5, 0.3, 1.93), bevel=0)
box(DARK, (0.06, 0.8, 0.52), (-1.1, 0, 0.82), bevel=0.02)                                   # rear door
box(STEEL, (0.07, 0.9, 0.06), (-1.13, 0, 0.82), bevel=0.01)
for s in (-1, 1): ball(BRASS, 0.04, (-1.14, s * 0.3, 0.9))
for i in range(5): cyl(STEEL, 0.035, 0.12, (0.6 - i * 0.4, 0.45, 1.27), rot=(0.5, 0, 0), top=0.004, verts=6, bevel=0)
box(LAMP, (0.04, 0.1, 0.07), (1.03, 0.4, 0.78), bevel=0); box(LAMP, (0.04, 0.1, 0.07), (1.03, -0.4, 0.78), bevel=0)
done(view=3.6, look=(0, 0, 0.8))
