"""Cinder Tribunal tank, the Slag Crusher: a squat iron slab on broad tracks with a dozer ram, spiked skirts, twin
glowing stacks and a stubby furnace cannon. Parts: chassis, treads, wheel0-4, sprocket, body, gun. Faces +X."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, pivot, point, ring, rod, start  # noqa: E402
from cinder import palette  # noqa: E402
start()
IRON, PLATE, DARK, STEEL, RUST, TREAD, BRASS, HAZARD, ACCENT, COAL, EMBER, HOT, LAMP, SOOT, GLASS = palette()
for s in (-1, 1):
    y = s * 0.62
    group('chassis')
    box(TREAD, (2.0, 0.34, 0.44), (0, y, 0.22), bevel=0.2, segments=8)
    box(IRON, (1.9, 0.06, 0.08), (0, s * 0.82, 0.52), bevel=0.02)
    for i in range(6):                                                                   # spiked skirt plates
        box(PLATE if i % 2 else IRON, (0.3, 0.05, 0.26), (-0.78 + i * 0.31, s * 0.82, 0.38), bevel=0.014)
        cone_x = -0.78 + i * 0.31
        cyl(STEEL, 0.045, 0.16, (cone_x, s * 0.9, 0.38), rot=(s * math.pi / 2, 0, 0), top=0.004, verts=6, bevel=0)
    group('treads')
    for i in range(30): box(COAL, (0.04, 0.36, 0.03), (-0.94 + i * 0.0625, y, 0.45), bevel=0)
    for i in range(5):
        x = -0.72 + i * 0.36
        group(f'wheel{i}'); pivot(f'wheel{i}', (x, 0, 0.2))
        cyl(STEEL, 0.16, 0.38, (x, y, 0.2), Y, bevel=0.03); cyl(DARK, 0.06, 0.41, (x, y, 0.2), Y)
        for n in range(6):
            a = n / 6 * TAU; ball(BRASS, 0.02, (x + math.cos(a) * 0.11, y + s * 0.2, 0.2 + math.sin(a) * 0.11))
    group('sprocket'); pivot('sprocket', (0.9, 0, 0.25))
    cyl(RUST, 0.2, 0.07, (0.9, y, 0.25), Y, bevel=0.01)
group('body')
box(IRON, (1.7, 1.1, 0.3), (-0.05, 0, 0.66), bevel=0.05, segments=3, taper=(0.92, 0.96))
box(PLATE, (0.55, 1.06, 0.24), (0.88, 0, 0.58), rot=(0, 0.45, 0), bevel=0.05)
# The ram: a heavy angled blade with ember-lit seams.
box(DARK, (0.14, 1.5, 0.42), (1.18, 0, 0.36), rot=(0, 0.2, 0), bevel=0.04)
box(IRON, (0.1, 1.5, 0.12), (1.26, 0, 0.58), rot=(0, 0.2, 0), bevel=0.03)
for i in range(7): box(STEEL, (0.04, 0.05, 0.3), (1.21, -0.66 + i * 0.22, 0.36), rot=(0, 0.2, 0), bevel=0.01)
box(EMBER, (0.02, 1.1, 0.03), (1.23, 0, 0.3), rot=(0, 0.2, 0), bevel=0)
for s in (-1, 1):
    box(HAZARD, (0.4, 0.015, 0.05), (0.0, s * 0.555, 0.62), bevel=0.003)
    box(ACCENT, (0.5, 0.015, 0.06), (-0.5, s * 0.555, 0.7), bevel=0.003)
    cyl(DARK, 0.14, 0.9, (-0.8, s * 0.38, 0.95), verts=18, bevel=0.02)                    # glowing stacks
    ring(RUST, 0.145, 0.02, (-0.8, s * 0.38, 1.0))
    cyl(EMBER, 0.11, 0.03, (-0.8, s * 0.38, 1.4), verts=16, bevel=0)
    box(COAL, (0.3, 0.2, 0.18), (-0.5, s * 0.58, 0.82), bevel=0.03)                        # coal bunkers
    for i in range(3): cyl(STEEL, 0.03, 0.18, (0.35 + i * 0.001, s * 0.52, 0.8 + i * 0.12), rot=(s * 0.5, 0, 0), top=0.004, verts=6, bevel=0)
for i in range(5): box(DARK, (0.04, 0.7, 0.014), (-0.55 + i * 0.1, 0, 0.82), bevel=0)    # grilles over the engine
cyl(DARK, 0.45, 0.08, (0.15, 0, 0.83), bevel=0.012)
group('gun')
pivot('gun', (0.15, 0, 1.0))
box(IRON, (0.78, 0.8, 0.3), (0.12, 0, 1.0), bevel=0.1, segments=3, taper=(0.78, 0.82))
box(PLATE, (0.4, 0.5, 0.06), (0.0, 0, 1.18), bevel=0.02)
cyl(DARK, 0.17, 0.5, (0.62, 0, 1.0), X, bevel=0.03)                                        # stubby furnace cannon
cyl(IRON, 0.22, 0.2, (0.52, 0, 1.0), X, bevel=0.04)
for i in range(4): ring(RUST, 0.18, 0.015, (0.55 + i * 0.1, 0, 1.0), (0, math.pi / 2, 0))
cyl(SOOT, 0.12, 0.03, (0.9, 0, 1.0), X, bevel=0)
cyl(EMBER, 0.09, 0.02, (0.92, 0, 1.0), X, bevel=0)
for s in (-1, 1): box(EMBER, (0.2, 0.012, 0.03), (0.56, s * 0.175, 1.1), bevel=0)           # heat vents
box(STEEL, (0.14, 0.12, 0.1), (0.1, -0.24, 1.22), bevel=0.02); box(LAMP, (0.012, 0.08, 0.04), (0.18, -0.24, 1.22), bevel=0)
cyl(DARK, 0.13, 0.08, (-0.18, 0.15, 1.2), bevel=0.02)
box(IRON, (0.2, 0.62, 0.22), (-0.42, 0, 0.98), bevel=0.04)
point('muzzle', (0.98, 0, 1.0))
done(view=3.4, look=(0.1, 0, 0.7))
