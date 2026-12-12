"""Bastion Charter motor works: a broad vehicle hangar with a sawtooth roof, a roller door with a lit bay, a gantry
crane, chimney stacks and parked parts. About 4 square. One part."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, mat, ball, box, cyl, done, group, point, ring, rod, start, sweep  # noqa: E402
from bastion import palette  # noqa: E402
start()
HULL, PANEL, DARK, STEEL, RUST, SOOT, CRATE, SKIN, GOLD, CLOTH, ACCENT, LENS, TYRE = palette()
group('body')
box(DARK, (4.1, 3.7, 0.14), (0, 0, 0.07), bevel=0.03)
box(HULL, (3.7, 3.2, 1.3), (0, 0, 0.8), bevel=0.06)
for i in range(4):                                                                     # sawtooth roof
    x = -1.35 + i * 0.9
    box(PANEL, (0.9, 3.3, 0.06), (x + 0.05, 0, 1.55), rot=(0, -0.28, 0), bevel=0.015)
    box(mat('glow_skylight', 0xffd890), (0.02, 3.0, 0.3), (x + 0.5, 0, 1.68), bevel=0)
    box(HULL, (0.06, 3.3, 0.34), (x + 0.5, 0, 1.58), bevel=0.01)
box(DARK, (0.1, 2.3, 1.0), (1.86, 0, 0.62), bevel=0.02)                                # roller door
for i in range(8):
    box(STEEL, (0.02, 2.3, 0.02), (1.92, 0, 0.2 + i * 0.12), bevel=0)
box(mat('glow_bay', 0xffc766), (0.04, 2.0, 0.07), (1.93, 0, 1.18), bevel=0)
box(ACCENT, (0.06, 2.6, 0.1), (1.88, 0, 1.34), bevel=0.005)
for s in (-1, 1):
    for i in range(5):
        box(PANEL, (0.5, 0.05, 0.7), (-1.4 + i * 0.7, s * 1.62, 0.8), bevel=0.012)       # wall buttresses
        box(STEEL, (0.08, 0.06, 0.8), (-1.75 + i * 0.7, s * 1.64, 0.8), bevel=0.01)
    cyl(DARK, 0.22, 2.1, (-1.5, s * 1.1, 2.0), verts=18, bevel=0.03)                   # chimney stacks
    ring(RUST, 0.23, 0.02, (-1.5, s * 1.1, 2.7)); ring(RUST, 0.23, 0.02, (-1.5, s * 1.1, 1.5))
    ball(mat('glow_stack', 0xffa040), 0.12, (-1.5, s * 1.1, 3.06), scale=(1, 1, 0.3))
# Gantry crane out front over a parked chassis.
for s in (-1, 1):
    box(STEEL, (0.14, 0.14, 1.5), (1.95, s * 1.15, 0.85), bevel=0.02)
box(STEEL, (0.2, 2.5, 0.16), (1.95, 0, 1.6), bevel=0.02)
box(DARK, (0.3, 0.3, 0.2), (1.95, 0.3, 1.45), bevel=0.04)
rod(STEEL, (1.95, 0.3, 1.4), (1.95, 0.3, 0.95), 0.02)
box(RUST, (0.12, 0.2, 0.1), (1.95, 0.3, 0.9), bevel=0.02)
box(HULL, (0.8, 0.5, 0.16), (2.6, -0.4, 0.2), bevel=0.05)                              # parked chassis
for x in (2.35, 2.85):
    for s in (-1, 1): cyl(TYRE, 0.13, 0.12, (x, -0.4 + s * 0.3, 0.17), Y, bevel=0.02)
box(CRATE, (0.5, 0.4, 0.36), (2.5, 1.3, 0.28), bevel=0.05)
for n in range(3): cyl(RUST if n % 2 else CRATE, 0.1, 0.28, (2.3 + n * 0.22, 1.45, 0.3), verts=14, bevel=0.015)
done(view=7.0, look=(0.3, 0, 0.8))
