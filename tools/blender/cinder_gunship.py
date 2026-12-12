"""Cinder Tribunal gunship, the Cinder Hawk: a boxy armoured cabin with bar-guarded glass, a smoking twin exhaust
stack, flame pods on short wings and a heavy spiked rotor. Parts: body, gun, rotor, tailrotor. Faces +X."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, cyl, done, group, pivot, point, ring, rod, start, sweep  # noqa: E402
from cinder import palette  # noqa: E402
start()
IRON, PLATE, DARK, STEEL, RUST, TREAD, BRASS, HAZARD, ACCENT, COAL, EMBER, HOT, LAMP, SOOT, GLASS = palette()
group('body')
box(IRON, (1.5, 0.8, 0.52), (0.0, 0, 0.7), bevel=0.1, segments=4, taper=(0.82, 0.88))                 # armoured cabin
box(PLATE, (0.6, 0.76, 0.34), (0.82, 0, 0.62), rot=(0, 0.5, 0), bevel=0.07)                           # sloped nose
box(GLASS, (0.04, 0.5, 0.2), (1.0, 0, 0.78), rot=(0, 0.6, 0), bevel=0.004)
for k in range(4): rod(STEEL, (0.96, -0.24 + k * 0.16, 0.66), (1.06, -0.24 + k * 0.16, 0.86), 0.014)   # bar guards
box(DARK, (0.8, 0.84, 0.1), (0.0, 0, 0.44), bevel=0.03)
for s in (-1, 1):
    box(HAZARD, (0.5, 0.012, 0.06), (0.1, s * 0.405, 0.6), bevel=0.003); box(ACCENT, (0.6, 0.012, 0.07), (-0.3, s * 0.405, 0.78), bevel=0.003)
    box(PLATE, (0.3, 0.02, 0.26), (0.2, s * 0.405, 0.74), bevel=0.008)
    cyl(DARK, 0.1, 0.56, (-0.4, s * 0.22, 1.18), verts=14, bevel=0.015); ring(RUST, 0.105, 0.018, (-0.4, s * 0.22, 1.0))
    ball(EMBER, 0.07, (-0.4, s * 0.22, 1.47), scale=(1, 1, 0.3))
    box(IRON, (0.4, 0.7, 0.08), (0.0, s * 0.62, 0.68), rot=(s * 0.06, 0, 0), bevel=0.025)              # short wings
    cyl(DARK, 0.12, 0.6, (0.12, s * 0.9, 0.6), X, bevel=0.025)                                         # flame pod
    cyl(IRON, 0.14, 0.1, (0.0, s * 0.9, 0.6), X, bevel=0.02)
    cyl(SOOT, 0.07, 0.02, (0.43, s * 0.9, 0.6), X, bevel=0)
    cyl(EMBER, 0.05, 0.015, (0.44, s * 0.9, 0.6), X, bevel=0)
    sweep(STEEL, [(0.6, s * 0.34, 0.12), (0.2, s * 0.36, 0.08), (-0.5, s * 0.36, 0.08), (-0.8, s * 0.34, 0.16)], 0.032)   # skids
    for x in (0.25, -0.45): rod(STEEL, (x, s * 0.36, 0.1), (x, s * 0.24, 0.44), 0.026)
sweep(IRON, [(-0.7, 0, 0.74), (-1.3, 0, 0.8), (-2.0, 0, 0.88)], 0.11, sizes=[1.0, 0.75, 0.5])           # tail boom
box(IRON, (0.4, 0.05, 0.5), (-2.0, 0, 1.04), rot=(0, 0.4, 0), bevel=0.012)
box(HAZARD, (0.2, 0.052, 0.1), (-2.04, 0, 1.22), rot=(0, 0.4, 0), bevel=0.004)
for k in range(3): cyl(STEEL, 0.03, 0.14, (0.5 - k * 0.1, 0, 1.0 + k * 0.001), rot=(0, 0, 0), top=0.004, verts=6, bevel=0)
ball(EMBER, 0.04, (1.0, 0.2, 0.52)); ball(EMBER, 0.04, (1.0, -0.2, 0.52))
group('gun')
pivot('gun', (0.9, 0, 0.42))
ball(DARK, 0.11, (0.9, 0, 0.42))
cyl(STEEL, 0.045, 0.34, (1.1, 0, 0.4), X, bevel=0.006); cyl(DARK, 0.06, 0.1, (1.28, 0, 0.4), X, bevel=0.01)
point('muzzle', (1.34, 0, 0.4))
group('rotor')
pivot('rotor', (0.0, 0, 1.12))
cyl(DARK, 0.08, 0.24, (0.0, 0, 1.0), bevel=0.01); cyl(STEEL, 0.14, 0.08, (0.0, 0, 1.14), bevel=0.02)
for n in range(3):
    a = n * TAU / 3
    sweep(DARK, [(0.12 * math.cos(a), 0.12 * math.sin(a), 1.17), (1.55 * math.cos(a), 1.55 * math.sin(a), 1.17)], 0.045, sizes=[1.0, 0.85], flat=0.28)
    cyl(STEEL, 0.03, 0.18, (1.62 * math.cos(a), 1.62 * math.sin(a), 1.2), rot=(0, 0, 0), top=0.004, verts=6, bevel=0)
group('tailrotor')
pivot('tailrotor', (-2.1, 0.1, 0.95))
cyl(DARK, 0.035, 0.08, (-2.1, 0.08, 0.95), Y, bevel=0.005)
for n in range(3):
    a = n * TAU / 3
    box(DARK, (0.03, 0.012, 0.32), (-2.1 + 0.16 * math.sin(a), 0.12, 0.95 + 0.16 * math.cos(a)), (0, -a, 0), bevel=0.002)
done(view=4.4, look=(-0.2, 0, 0.75))
