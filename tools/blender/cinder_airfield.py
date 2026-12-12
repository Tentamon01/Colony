"""Cinder Tribunal airfield: a riveted iron deck with four flame-deflector pads at (+-1.1, +-1.1), a chimney control
tower, a blast-door hangar and fuel bunkers. About 5.4 square. One part."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, mat, ball, box, cyl, done, group, point, ring, rod, start, sweep  # noqa: E402
from cinder import palette  # noqa: E402
start()
IRON, PLATE, DARK, STEEL, RUST, TREAD, BRASS, HAZARD, ACCENT, COAL, EMBER, HOT, LAMP, SOOT, GLASS = palette()
group('body')
box(DARK, (5.5, 5.5, 0.16), (0, 0, 0.08), bevel=0.04)
box(IRON, (5.3, 5.3, 0.06), (0, 0, 0.19), bevel=0.02)
for i in range(-5, 6):                                                                  # plate seams and rivets
    box(DARK, (5.2, 0.015, 0.01), (0, i * 0.48, 0.225), bevel=0)
    for j in range(-5, 6):
        if (i + j) % 2 == 0: ball(STEEL, 0.016, (j * 0.48, i * 0.48, 0.23))
for sx in (-1, 1):
    for sy in (-1, 1):
        cx, cy_ = sx * 1.1, sy * 1.1
        cyl(DARK, 0.62, 0.05, (cx, cy_, 0.24), verts=28, bevel=0.01)
        ring(HAZARD, 0.6, 0.025, (cx, cy_, 0.27))
        box(mat('glow_pad', 0xff6a1a), (0.8, 0.06, 0.012), (cx, cy_, 0.275), bevel=0); box(mat('glow_pad', 0xff6a1a), (0.06, 0.8, 0.012), (cx, cy_, 0.275), bevel=0)
        box(PLATE, (0.04, 0.9, 0.28), (cx - sx * 0.7, cy_, 0.4), rot=(0, sx * -0.3, 0), bevel=0.01)   # flame deflector fins
# Chimney tower, back left, with a lamp room.
cyl(IRON, 0.34, 2.2, (-2.2, -2.2, 1.3), top=0.26, verts=20, bevel=0.03)
for z in (0.6, 1.2, 1.8): ring(RUST, 0.3, 0.025, (-2.2, -2.2, z))
box(DARK, (0.08, 0.5, 0.34), (-1.88, -2.2, 0.5), bevel=0.01)
cyl(PLATE, 0.5, 0.12, (-2.2, -2.2, 2.4), top=0.42, verts=20, bevel=0.02)
cyl(mat('glow_lamp2', 0xffa646), 0.3, 0.3, (-2.2, -2.2, 2.6), verts=16, bevel=0)
for n in range(8):
    a = n / 8 * TAU; rod(STEEL, (-2.2 + math.cos(a) * 0.3, -2.2 + math.sin(a) * 0.3, 2.45), (-2.2 + math.cos(a) * 0.3, -2.2 + math.sin(a) * 0.3, 2.75), 0.014)
cyl(IRON, 0.5, 0.08, (-2.2, -2.2, 2.8), top=0.12, verts=20, bevel=0.01); ball(EMBER, 0.07, (-2.2, -2.2, 2.9))
# Hangar: iron walls, a sloped roof and a blast door.
box(IRON, (1.1, 3.0, 0.9), (2.2, 0.2, 0.68), bevel=0.04)
box(PLATE, (1.2, 3.1, 0.12), (2.2, 0.2, 1.2), rot=(0, 0, 0), bevel=0.02)
box(DARK, (0.8, 3.1, 0.1), (2.3, 0.2, 1.3), rot=(0.0, -0.12, 0), bevel=0.02)
box(DARK, (0.14, 2.2, 0.8), (1.62, 0.2, 0.62), bevel=0.02)
for i in range(6): box(STEEL, (0.03, 0.04, 0.8), (1.54, -0.7 + i * 0.28, 0.62), bevel=0)
box(HAZARD, (0.05, 2.3, 0.06), (1.56, 0.2, 1.04), bevel=0.003)
box(ACCENT, (0.05, 1.2, 0.07), (1.56, 0.2, 1.14), bevel=0.003)
for y in (-0.8, 0.2, 1.2): cyl(DARK, 0.1, 0.6, (2.4, y, 1.7), verts=12, bevel=0.01); ball(EMBER, 0.05, (2.4, y, 2.02), scale=(1, 1, 0.3))
# Fuel bunkers and lamps.
for (x, y) in ((1.4, -2.3), (2.0, -2.3)):
    cyl(DARK, 0.28, 0.7, (x, y, 0.56), rot=(0, 0, 0), verts=20, bevel=0.03); ring(RUST, 0.285, 0.018, (x, y, 0.8)); ball(IRON, 0.28, (x, y, 0.9), scale=(1, 1, 0.4))
for n in range(4): cyl(RUST if n % 2 else IRON, 0.1, 0.3, (-0.8 + n * 0.22, -2.45, 0.38), verts=14, bevel=0.015)
for (x, y) in ((2.5, 2.5), (-2.5, 2.5), (2.5, -2.5)):
    cyl(DARK, 0.05, 0.4, (x, y, 0.4), verts=8, bevel=0); ball(mat('glow_beacon', 0xff7a3a), 0.07, (x, y, 0.66))
done(view=7.4, look=(0, 0, 0.8))
