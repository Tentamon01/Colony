"""Bastion Charter vehicles. COLONY_SLOT 2: the Dust Buggy, an open four-wheeler with a roll cage and a gun on top.
COLONY_SLOT 4: the Hauler Tank, a broad tracked hull and turret. The moving parts are their own groups.
Faces +X; the game's z is Blender's -y."""
import math
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, capsule, cyl, done, finish, group, pivot, point, ring, rod, start, sweep  # noqa: E402
from bastion import palette  # noqa: E402

SLOT = int(os.environ.get('COLONY_SLOT', '2'))
start()
HULL, PANEL, DARK, STEEL, RUST, SOOT, CRATE, SKIN, GOLD, CLOTH, ACCENT, LENS, TYRE = palette()


def flag(x, y, z):
    """A whip aerial with a pennant, which snaps in the wind."""
    group('body')
    cyl(DARK, 0.014, 0.8, (x, y, z + 0.4), verts=8, bevel=0)
    group('flag')
    pivot('flag', (x, y, z + 0.68))
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x - 0.17, y, z + 0.68), rotation=(math.pi / 2, 0, 0))
    f = bpy.context.object
    f.scale = (0.32, 0.18, 1)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.subdivide(number_cuts=6)
    bpy.ops.object.mode_set(mode='OBJECT')
    for v in f.data.vertices:
        d = 0.16 - v.co.x
        v.co.y += math.sin(d * 18) * 0.1 * d
        v.co.z *= 1 - d * 1.8
    f.modifiers.new('solid', 'SOLIDIFY').thickness = 0.01
    finish(f, ACCENT)
    group('body')


if SLOT == 2:
    for i, x in enumerate((0.58, -0.56)):
        group(f'wheel{i}')
        pivot(f'wheel{i}', (x, 0, 0.3))
        for s in (-1, 1):
            y = s * 0.49
            ring(TYRE, 0.21, 0.085, (x, y, 0.3), Y)
            for n in range(16):
                a = n / 16 * TAU
                box(TYRE, (0.05, 0.19, 0.035), (x + math.cos(a) * 0.29, y, 0.3 + math.sin(a) * 0.29), (0, -a + math.pi / 2, 0), bevel=0.008)
            cyl(PANEL, 0.15, 0.1, (x, y, 0.3), Y, bevel=0.025)
            cyl(DARK, 0.055, 0.15, (x, y + s * 0.01, 0.3), Y, bevel=0.012)
            for n in range(4):
                a = n / 4 * TAU
                ball(STEEL, 0.025, (x + math.cos(a) * 0.1, y + s * 0.06, 0.3 + math.sin(a) * 0.1))
                rod(DARK, (x, y + s * 0.045, 0.3), (x + math.cos(a + 0.78) * 0.15, y + s * 0.045, 0.3 + math.sin(a + 0.78) * 0.15), 0.018)
    group('chassis')
    for x in (0.58, -0.56):  # Axles and springs stay level while the body rides on them.
        cyl(DARK, 0.04, 0.86, (x, 0, 0.3), Y, bevel=0.006)
        for s in (-1, 1):
            for n in range(4):
                ring(STEEL, 0.045, 0.01, (x, s * 0.28, 0.34 + n * 0.035))
    box(DARK, (1.2, 0.34, 0.1), (0, 0, 0.36), bevel=0.03)

    group('body')
    box(STEEL, (1.3, 0.56, 0.1), (0, 0, 0.47), bevel=0.03)
    box(HULL, (0.5, 0.6, 0.24), (0.46, 0, 0.62), bevel=0.07, segments=3, taper=(0.8, 0.88))
    box(PANEL, (0.5, 0.62, 0.22), (-0.42, 0, 0.62), bevel=0.05)
    box(DARK, (0.06, 0.4, 0.17), (0.72, 0, 0.6), bevel=0.012)
    for i in range(5):
        box(STEEL, (0.02, 0.025, 0.15), (0.755, -0.14 + i * 0.07, 0.6), bevel=0.004)
    sweep(DARK, [(0.7, -0.34, 0.48), (0.84, -0.2, 0.5), (0.86, 0.2, 0.5), (0.7, 0.34, 0.48)], 0.028)
    for s in (-1, 1):
        ball(LENS, 0.045, (0.72, s * 0.23, 0.68))
        ring(DARK, 0.048, 0.01, (0.72, s * 0.23, 0.68), X)
        for x in (0.58, -0.56):  # Arched fenders.
            sweep(HULL, [(x - 0.34, s * 0.49, 0.52), (x - 0.18, s * 0.49, 0.66), (x + 0.18, s * 0.49, 0.66), (x + 0.34, s * 0.49, 0.52)], 0.09, flat=0.3)
        box(ACCENT, (0.4, 0.015, 0.06), (-0.4, s * 0.318, 0.66), bevel=0.004)
        rod(SOOT, (0.22, s * 0.29, 0.7), (0.08, s * 0.29, 1.1), 0.028)
        rod(SOOT, (0.08, s * 0.29, 1.1), (-0.36, s * 0.29, 1.1), 0.028)
        rod(SOOT, (-0.36, s * 0.29, 1.1), (-0.52, s * 0.29, 0.7), 0.028)
        cyl(RUST, 0.04, 0.5, (-0.55, s * 0.2, 0.52), X, bevel=0.006)
    for x in (0.08, -0.36):
        rod(SOOT, (x, -0.29, 1.1), (x, 0.29, 1.1), 0.028)
    box(PANEL, (0.04, 0.5, 0.14), (0.2, 0, 0.8), rot=(0, -0.35, 0), bevel=0.01)
    # The driver: helmet and shoulders behind the screen.
    box(CLOTH, (0.18, 0.3, 0.24), (-0.1, 0.08, 0.72), bevel=0.06)
    ball(HULL, 0.1, (-0.08, 0.08, 0.93))
    box(LENS, (0.02, 0.11, 0.025), (0.01, 0.08, 0.93), bevel=0)
    ring(DARK, 0.09, 0.014, (0.08, 0.08, 0.76), (0, 1.1, 0))
    box(CRATE, (0.2, 0.24, 0.18), (-0.5, 0.14, 0.82), bevel=0.03)
    cyl(CLOTH, 0.07, 0.4, (-0.62, 0, 0.78), Y, bevel=0.03)
    ring(TYRE, 0.15, 0.06, (-0.72, -0.08, 0.64), X)
    cyl(DARK, 0.1, 0.08, (-0.14, 0, 1.15), bevel=0.015)
    flag(-0.58, -0.24, 0.72)

    group('gun')
    pivot('gun', (-0.12, 0, 1.28))
    box(DARK, (0.28, 0.14, 0.14), (-0.1, 0, 1.28), bevel=0.03)
    box(HULL, (0.04, 0.34, 0.24), (0.05, 0, 1.3), bevel=0.012)
    for s in (-1, 1):
        cyl(SOOT, 0.028, 0.52, (0.32, s * 0.045, 1.28), X, bevel=0.004)
        cyl(STEEL, 0.04, 0.07, (0.58, s * 0.045, 1.28), X, bevel=0.006)
    box(CRATE, (0.14, 0.12, 0.12), (-0.12, 0.13, 1.27), bevel=0.02)
    point('muzzle', (0.64, 0, 1.28))
    done(view=3.0, look=(0, 0, 0.7))
else:
    for s in (-1, 1):
        y = s * 0.54
        group('chassis')
        box(TYRE, (1.9, 0.3, 0.4), (0, y, 0.2), bevel=0.18, segments=8)
        group('treads')
        for i in range(24):
            box(DARK, (0.035, 0.32, 0.03), (-0.88 + i * 0.074, y, 0.405), bevel=0)
        for i in range(5):
            x = -0.64 + i * 0.29
            group(f'wheel{i}')
            pivot(f'wheel{i}', (x, 0, 0.17))
            cyl(STEEL, 0.135, 0.33, (x, y, 0.17), Y, bevel=0.03)
            cyl(DARK, 0.055, 0.35, (x, y, 0.17), Y)
            for n in range(4):
                a = n / 4 * TAU
                ball(GOLD, 0.023, (x + math.cos(a) * 0.09, y + s * 0.17, 0.17 + math.sin(a) * 0.09))
        group('sprocket')
        pivot('sprocket', (0.82, 0, 0.22))
        for side in (-0.12, 0.12):
            cyl(RUST, 0.17, 0.05, (0.82, y + side, 0.22), Y, bevel=0.01)
            for n in range(12):
                a = n / 12 * TAU
                box(RUST, (0.045, 0.05, 0.055), (0.82 + math.cos(a) * 0.185, y + side, 0.22 + math.sin(a) * 0.185), (0, -a, 0), bevel=0.01)
        group('chassis')
        box(HULL, (1.8, 0.36, 0.06), (-0.02, s * 0.56, 0.48), bevel=0.022)
        for i in range(4):
            box(PANEL, (0.4, 0.03, 0.17), (-0.66 + i * 0.43, s * 0.73, 0.38), bevel=0.012)
            for dx in (-0.15, 0.15):
                ball(STEEL, 0.018, (-0.66 + i * 0.43 + dx, s * 0.748, 0.42))

    group('body')
    box(HULL, (1.6, 0.8, 0.28), (-0.04, 0, 0.62), bevel=0.06, segments=3, taper=(0.88, 0.96))
    box(PANEL, (0.4, 0.76, 0.18), (0.78, 0, 0.55), rot=(0, 0.35, 0), bevel=0.04)
    for s in (-1, 1):
        ball(LENS, 0.045, (0.9, s * 0.28, 0.62))
        ring(DARK, 0.048, 0.01, (0.9, s * 0.28, 0.62), X)
        box(ACCENT, (0.7, 0.015, 0.07), (-0.1, s * 0.402, 0.62), bevel=0.004)
        box(CRATE, (0.34, 0.14, 0.14), (-0.5, s * 0.52, 0.58), bevel=0.025)
        cyl(RUST, 0.055, 0.2, (-0.88, s * 0.22, 0.7), X, bevel=0.012)
    cyl(CLOTH, 0.08, 0.62, (-0.84, 0, 0.8), Y, bevel=0.035)
    for i in range(5):
        box(DARK, (0.04, 0.4, 0.015), (-0.62 + i * 0.07, 0, 0.768), bevel=0.003)
    # The turret.
    cyl(DARK, 0.42, 0.08, (-0.08, 0, 0.79), bevel=0.015)
    box(HULL, (0.76, 0.66, 0.3), (-0.12, 0, 0.98), bevel=0.1, segments=3, taper=(0.82, 0.82))
    box(PANEL, (0.4, 0.5, 0.06), (-0.2, 0, 1.15), bevel=0.02)
    cyl(DARK, 0.14, 0.09, (-0.26, 0.13, 1.19), bevel=0.02)
    box(STEEL, (0.14, 0.1, 0.09), (0.02, -0.18, 1.19), bevel=0.018)
    box(LENS, (0.012, 0.07, 0.04), (0.095, -0.18, 1.19), bevel=0)
    box(PANEL, (0.18, 0.52, 0.2), (-0.56, 0, 0.98), bevel=0.04)
    for s in (-1, 1):
        box(RUST if s > 0 else PANEL, (0.26, 0.025, 0.16), (-0.14, s * 0.31, 0.97), bevel=0.008)
        for i in range(3):
            cyl(DARK, 0.03, 0.1, (0.1 + i * 0.001, s * (0.27 + i * 0.001), 1.02 + i * 0.001), rot=(s * -0.6, 0.5, 0), bevel=0.006) if i == 0 else None
    flag(-0.5, 0.22, 1.08)

    group('gun')
    pivot('gun', (0.2, 0, 0.98))
    box(STEEL, (0.2, 0.3, 0.22), (0.26, 0, 0.98), bevel=0.07)
    cyl(DARK, 0.075, 0.9, (0.78, 0, 0.98), X, bevel=0.01)
    cyl(HULL, 0.1, 0.2, (0.64, 0, 0.98), X, bevel=0.03)
    box(DARK, (0.17, 0.2, 0.15), (1.26, 0, 0.98), bevel=0.035)
    cyl(SOOT, 0.055, 0.02, (1.35, 0, 0.98), X, bevel=0)
    cyl(SOOT, 0.025, 0.3, (0.42, 0.17, 1.0), X, bevel=0.003)
    point('muzzle', (1.38, 0, 0.98))
    done(view=3.4, look=(0.1, 0, 0.7))
