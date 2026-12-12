"""Bastion Charter gunship (the game's 'gunship'): a rotor craft with a teardrop fuselage, a glazed nose, stub wings
carrying rocket pods and a gun chin turret, skids and a tail boom. Parts: body, rotor (spins), tailrotor (spins), gun.
Faces +X; about 2.4 long."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, mat, ball, box, cyl, done, group, lathe, pivot, point, ring, rod, start, sweep  # noqa: E402
from bastion import palette  # noqa: E402

start()
HULL, PANEL, DARK, STEEL, RUST, SOOT, CRATE, SKIN, GOLD, CLOTH, ACCENT, LENS, TYRE = palette()

group('body')
# Fuselage: a smooth teardrop swept along x, deep at the cockpit and slim at the tail.
sweep(HULL, [(0.95, 0, 0.62), (0.55, 0, 0.68), (0.0, 0, 0.7), (-0.6, 0, 0.66), (-1.1, 0, 0.7)], 0.3, sizes=[0.25, 0.85, 1.0, 0.7, 0.18], flat=0.92)
sweep(PANEL, [(0.7, 0, 0.5), (0.2, 0, 0.46), (-0.5, 0, 0.5)], 0.25, sizes=[0.6, 1.0, 0.7], flat=0.5)           # belly
# Cockpit glass and its frame.
GLASS = mat('glass', 0x1b2733, 0.7, 0.12)
ball(GLASS, 0.26, (0.62, 0, 0.8), scale=(1.25, 0.95, 0.72))
ball(LENS, 0.05, (0.78, 0.0, 0.93), scale=(2.2, 1.2, 0.5))
for s in (-1, 1):
    rod(DARK, (0.4, s * 0.2, 0.7), (0.9, s * 0.04, 0.78), 0.016)
rod(DARK, (0.62, 0, 1.0), (0.62, 0, 0.66), 0.014)
# Engine housing and exhausts behind the rotor mast.
sweep(PANEL, [(0.0, 0, 0.98), (-0.45, 0, 0.98), (-0.85, 0, 0.88)], 0.17, sizes=[1.0, 1.0, 0.45])
for s in (-1, 1):
    cyl(RUST, 0.05, 0.26, (-0.88, s * 0.16, 0.92), X, bevel=0.01)
    box(ACCENT, (0.8, 0.012, 0.07), (-0.1, s * 0.3, 0.7), bevel=0.003)                                         # faction stripe
    box(PANEL, (0.4, 0.02, 0.2), (0.15, s * 0.29, 0.72), bevel=0.008)                                          # access panel
# Tail boom, fin and tailplane.
sweep(HULL, [(-1.0, 0, 0.72), (-1.5, 0, 0.78), (-2.0, 0, 0.86)], 0.1, sizes=[1.0, 0.7, 0.5])
box(HULL, (0.4, 0.04, 0.46), (-2.0, 0, 1.0), rot=(0, 0.45, 0), bevel=0.012)
box(ACCENT, (0.22, 0.045, 0.1), (-2.04, 0, 1.2), rot=(0, 0.45, 0), bevel=0.004)
for s in (-1, 1):
    box(PANEL, (0.3, 0.3, 0.025), (-1.82, s * 0.16, 0.84), bevel=0.008)
# Stub wings with pods.
for s in (-1, 1):
    box(HULL, (0.42, 0.78, 0.06), (0.0, s * 0.5, 0.68), rot=(s * 0.05, 0, 0), bevel=0.02)
    cyl(STEEL, 0.1, 0.62, (0.12, s * 0.76, 0.58), X, bevel=0.02)                                               # rocket pod
    ball(DARK, 0.1, (0.46, s * 0.76, 0.58), scale=(0.5, 1, 1))
    for n in range(7):
        a = n / 7 * TAU
        ball(RUST, 0.02, (0.43, s * 0.76 + math.cos(a) * 0.06, 0.58 + math.sin(a) * 0.06))
    cyl(DARK, 0.03, 0.1, (0.1, s * 0.76, 0.66), Y, bevel=0.005)
# Skids.
for s in (-1, 1):
    sweep(STEEL, [(0.7, s * 0.34, 0.14), (0.3, s * 0.36, 0.1), (-0.5, s * 0.36, 0.1), (-0.8, s * 0.34, 0.2)], 0.03)
    for x in (0.3, -0.45):
        rod(STEEL, (x, s * 0.36, 0.11), (x, s * 0.22, 0.46), 0.024)
# Lamps and stowage.
for s in (-1, 1):
    ball(GOLD, 0.03, (0.9, s * 0.1, 0.55))
box(CRATE, (0.2, 0.14, 0.1), (-0.4, 0.2, 0.96), bevel=0.02)

group('gun')
pivot('gun', (0.78, 0, 0.44))
ball(DARK, 0.1, (0.78, 0, 0.44))
cyl(STEEL, 0.03, 0.34, (0.98, 0, 0.42), X, bevel=0.006)
cyl(DARK, 0.045, 0.1, (1.15, 0, 0.42), X, bevel=0.01)
point('muzzle', (1.2, 0, 0.42))

group('rotor')
pivot('rotor', (0.0, 0, 1.16))
cyl(DARK, 0.06, 0.2, (0.0, 0, 1.06), bevel=0.01)
cyl(STEEL, 0.1, 0.07, (0.0, 0, 1.18), bevel=0.02)
for n in range(4):
    a = n * TAU / 4
    sweep(DARK, [(0.1 * math.cos(a), 0.1 * math.sin(a), 1.2), (1.5 * math.cos(a), 1.5 * math.sin(a), 1.2)], 0.035, sizes=[1.0, 0.8], flat=0.3)
    box(ACCENT, (0.12, 0.05, 0.012), (1.4 * math.cos(a), 1.4 * math.sin(a), 1.215), (0, 0, a), bevel=0)

group('tailrotor')
pivot('tailrotor', (-2.1, 0.08, 0.9))
cyl(DARK, 0.03, 0.08, (-2.1, 0.07, 0.9), Y, bevel=0.005)
for n in range(3):
    a = n * TAU / 3
    box(DARK, (0.03, 0.01, 0.3), (-2.1 + 0.15 * math.sin(a), 0.1, 0.9 + 0.15 * math.cos(a)), (0, -a, 0), bevel=0.002)
done(view=4.2, look=(-0.2, 0, 0.7))
