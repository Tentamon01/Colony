"""Cinder Tribunal motor works, the Foundry Hall: a hulking iron hall with three smoking stacks, a glowing furnace
mouth, a molten channel and a gantry. About 4 square. One part."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, mat, ball, box, cyl, done, group, point, ring, rod, start, sweep  # noqa: E402
from cinder import palette  # noqa: E402
start()
IRON, PLATE, DARK, STEEL, RUST, TREAD, BRASS, HAZARD, ACCENT, COAL, EMBER, HOT, LAMP, SOOT, GLASS = palette()
group('body')
box(DARK, (4.2, 3.8, 0.16), (0, 0, 0.08), bevel=0.03)
box(IRON, (3.7, 3.2, 1.5), (-0.1, 0, 0.9), bevel=0.06)
box(PLATE, (3.8, 3.3, 0.12), (-0.1, 0, 1.7), bevel=0.02)
box(DARK, (3.2, 2.9, 0.4), (-0.3, 0, 1.95), rot=(0, 0.0, 0), bevel=0.08, taper=(0.8, 0.85))
for i in range(5): box(STEEL, (0.06, 3.3, 0.06), (-1.6 + i * 0.8, 0, 1.78), bevel=0.01)
for s in (-1, 1):
    for i in range(6):
        box(PLATE, (0.4, 0.05, 1.2), (-1.5 + i * 0.6, s * 1.62, 0.9), bevel=0.012)
        box(STEEL, (0.07, 0.07, 1.3), (-1.8 + i * 0.6, s * 1.64, 0.9), bevel=0.01)
    box(HAZARD, (3.2, 0.014, 0.08), (-0.1, s * 1.605, 0.3), bevel=0.003)
for k, y in enumerate((-1.0, 0.0, 1.0)):
    cyl(DARK, 0.26 - k * 0.02, 2.3, (-1.5, y, 2.2), verts=20, bevel=0.03)
    ring(RUST, 0.27 - k * 0.02, 0.025, (-1.5, y, 1.6)); ring(RUST, 0.25 - k * 0.02, 0.025, (-1.5, y, 2.6))
    ball(mat('glow_stack', 0xff7a2a), 0.15, (-1.5, y, 3.38), scale=(1, 1, 0.3))
box(DARK, (0.12, 2.0, 1.1), (1.76, 0, 0.7), bevel=0.02)                              # furnace mouth
box(mat('glow_furnace', 0xff6a1a), (0.05, 1.6, 0.7), (1.8, 0, 0.62), bevel=0)
box(mat('glow_furnace', 0xffc24a), (0.05, 1.0, 0.35), (1.81, 0, 0.55), bevel=0)
box(ACCENT, (0.08, 2.4, 0.1), (1.8, 0, 1.42), bevel=0.005); box(HAZARD, (0.08, 2.4, 0.07), (1.8, 0, 1.3), bevel=0.003)
sweep(mat('glow_slag', 0xff8a2a), [(1.8, 0, 0.18), (2.4, 0.1, 0.17), (3.0, -0.3, 0.17)], 0.06, flat=0.3)   # molten channel
box(DARK, (1.4, 0.3, 0.08), (2.5, 0, 0.12), bevel=0.02)
for s in (-1, 1): box(STEEL, (0.14, 0.14, 1.5), (2.2, s * 1.3, 0.86), bevel=0.02)
box(STEEL, (0.2, 2.8, 0.16), (2.2, 0, 1.6), bevel=0.02); box(DARK, (0.3, 0.3, 0.2), (2.2, -0.3, 1.45), bevel=0.04)
rod(STEEL, (2.2, -0.3, 1.4), (2.2, -0.3, 0.9), 0.02); cyl(IRON, 0.12, 0.2, (2.2, -0.3, 0.8), verts=12, bevel=0.02)
for n in range(4): cyl(RUST if n % 2 else COAL, 0.12, 0.3, (2.3, 1.3 + (n % 2) * 0.28, 0.3 + (n // 2) * 0.3), verts=12, bevel=0.02)
done(view=8.0, look=(0.4, 0, 0.9))
