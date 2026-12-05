"""Bastion Charter infantry: a soldier in plate over webbing, helmet with a lit visor lens, a pack on the back.
COLONY_SLOT picks the kit: 0 rifle and radio, 1 heavy gun and crate, 3 hammer, shield and tanks, 5 heavy gun, tanks and cape.
Faces +X; the game's z is Blender's -y, so the gun hand (game z +0.2) is at y -0.2."""
import math
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(__file__))
from common import X, Y, ball, box, capsule, cyl, done, finish, group, pivot, point, ring, rod, start, sweep  # noqa: E402
from bastion import palette  # noqa: E402

SLOT = int(os.environ.get('COLONY_SLOT', '0'))
k, gun, pack, shield, cape = {0: (1.0, 'rifle', 'radio', False, False), 1: (1.15, 'heavy', 'crate', False, False),
                              3: (1.3, 'hammer', 'tank', True, False), 5: (1.2, 'heavy', 'tank', False, True)}[SLOT]
start()
HULL, PANEL, DARK, STEEL, RUST, SOOT, CRATE, SKIN, GOLD, CLOTH, ACCENT, LENS, TYRE = palette()

for name, s in (('legL', 1), ('legR', -1)):
    group(name)
    y = s * 0.13 * k
    pivot(name, (0, y, 0.64))
    capsule(CLOTH, 0.08 * k, (0, y, 0.62), (0.03, y, 0.37))
    capsule(CLOTH, 0.07 * k, (0.03, y, 0.37), (0, y, 0.12))
    ball(PANEL, 0.085 * k, (0.07, y, 0.38), (1, 1, 0.75))
    box(DARK, (0.27, 0.15 * k, 0.11), (0.04, y, 0.055), bevel=0.04)
    box(PANEL, (0.06, 0.14 * k, 0.12), (0.07, y, 0.52), bevel=0.02)

group('body')
box(DARK, (0.3 * k, 0.4 * k, 0.13), (0, 0, 0.67), bevel=0.04)
box(CLOTH, (0.3 * k, 0.44 * k, 0.42), (0, 0, 0.9), bevel=0.09, segments=3, taper=(1, 1.06))
box(HULL, (0.1, 0.38 * k, 0.32), (0.13 * k, 0, 0.94), bevel=0.05, segments=3)
box(ACCENT, (0.03, 0.32 * k, 0.06), (0.185 * k, 0, 1.0), bevel=0.01)
for y in (-0.12, 0.02, 0.15):
    box(CRATE, (0.06, 0.08, 0.1), (0.18 * k, y * k, 0.76), bevel=0.015)
rod(DARK, (0.16 * k, -0.2 * k, 1.08), (0.17 * k, 0.15 * k, 0.72), 0.02)  # Webbing strap across the chest.
for s in (-1, 1):
    y = s * 0.31 * k
    ball(HULL, 0.13 * k, (0, y, 1.06), (1.15, 1, 0.65))
    ring(ACCENT, 0.12 * k, 0.014, (0, y, 1.01))
# Head: face, a rounded helmet with a brim, the lit visor lens.
cyl(SKIN, 0.07, 0.1, (0.02, 0, 1.1), bevel=0.01)
ball(SKIN, 0.1, (0.03, 0, 1.2), (1, 0.95, 1.1))
ball(HULL, 0.135, (0.0, 0, 1.25), (1.05, 1, 0.8))
ring(DARK, 0.135, 0.018, (0.0, 0, 1.22))
box(ACCENT, (0.22, 0.04, 0.03), (0, 0, 1.36), bevel=0.01)
box(DARK, (0.05, 0.17, 0.06), (0.12, 0, 1.2), bevel=0.02)
box(LENS, (0.02, 0.14, 0.035), (0.145, 0, 1.2), bevel=0)
# On the back.
if pack == 'radio':
    box(CRATE, (0.18, 0.32, 0.34), (-0.23 * k, 0, 0.94), bevel=0.04)
    cyl(DARK, 0.012, 0.6, (-0.27 * k, 0.11, 1.35), top=0.005, verts=6, bevel=0)
    ball(LENS, 0.025, (-0.27 * k, 0.11, 1.66))
    for z in (0.86, 1.0):
        box(DARK, (0.19, 0.33, 0.02), (-0.23 * k, 0, z), bevel=0)
elif pack == 'crate':
    box(CRATE, (0.28, 0.44, 0.42), (-0.29 * k, 0, 0.94), bevel=0.04)
    box(GOLD, (0.29, 0.45, 0.04), (-0.29 * k, 0, 1.0), bevel=0.01)
    cyl(PANEL, 0.075, 0.5, (-0.29 * k, 0, 1.22), Y, bevel=0.02)
else:
    for y in (-0.1, 0.1):
        cyl(STEEL, 0.09, 0.4, (-0.24 * k, y, 0.94), bevel=0.04)
        ball(STEEL, 0.09, (-0.24 * k, y, 1.14), (1, 1, 0.8))
        ring(ACCENT, 0.092, 0.012, (-0.24 * k, y, 0.98))
    rod(DARK, (-0.24 * k, -0.1, 1.18), (-0.15 * k, 0, 1.26), 0.015)
if cape:
    bpy.ops.mesh.primitive_plane_add(size=1, location=(-0.36 * k, 0, 0.76))
    c = bpy.context.object
    c.rotation_euler = (math.pi / 2, 0, math.pi / 2)
    c.scale = (0.5 * k, 0.72, 1)
    bpy.ops.object.transform_apply(rotation=True, scale=True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.subdivide(number_cuts=6)
    bpy.ops.object.mode_set(mode='OBJECT')
    for v in c.data.vertices:
        drop = 0.36 - v.co.z
        v.co.x += math.sin(v.co.y * 14) * 0.02 - drop * 0.12
    c.modifiers.new('solid', 'SOLIDIFY').thickness = 0.015
    finish(c, ACCENT)
    box(GOLD, (0.06, 0.5 * k, 0.05), (-0.33 * k, 0, 1.1), bevel=0.01)
if shield:
    box(PANEL, (0.06, 0.46, 0.86), (0.38, 0.36 * k, 0.62), bevel=0.03, segments=3)
    box(ACCENT, (0.065, 0.47, 0.09), (0.385, 0.36 * k, 0.86), bevel=0.01)
    box(DARK, (0.07, 0.2, 0.06), (0.39, 0.36 * k, 0.98), bevel=0.01)
    for z in (0.4, 0.62):
        for d in (-0.16, 0.16):
            ball(STEEL, 0.02, (0.415, 0.36 * k + d, z))

group('armR')
pivot('armR', (0.02, -0.3 * k, 1.04))
y = -0.2 * k
for s in (-1, 1):
    sy = s * 0.31 * k
    hand = (0.28, y if s < 0 else -y * 0.3, 0.77)
    capsule(CLOTH, 0.06 * k, (0.01, sy, 1.0), (0.08, sy * 0.95, 0.82))
    capsule(CLOTH, 0.055 * k, (0.08, sy * 0.95, 0.82), hand)
    ball(DARK, 0.06, hand)
if gun == 'rifle':
    box(DARK, (0.5, 0.07, 0.11), (0.32, y, 0.79), bevel=0.02)
    cyl(SOOT, 0.026, 0.36, (0.73, y, 0.81), X, bevel=0)
    box(CRATE, (0.08, 0.06, 0.14), (0.34, y, 0.68), (0, 0.2, 0), bevel=0.015)
    cyl(STEEL, 0.025, 0.16, (0.33, y, 0.88), X, bevel=0)
    muzzle = (0.93, y, 0.81)
elif gun == 'heavy':
    box(STEEL, (0.42, 0.16, 0.2), (0.34, y, 0.76), bevel=0.04)
    cyl(CRATE, 0.09, 0.16, (0.22, y, 0.6), Y, bevel=0.02)
    for dz in (-0.05, 0.05):
        for dy in (-0.045, 0.045):
            cyl(SOOT, 0.024, 0.42, (0.74, y + dy, 0.78 + dz), X, bevel=0)
    ring(DARK, 0.09, 0.015, (0.6, y, 0.78), X)
    muzzle = (0.98, y, 0.78)
else:
    cyl(STEEL, 0.03, 0.85, (0.38, y, 0.76), X, bevel=0)
    box(DARK, (0.2, 0.36, 0.24), (0.84, y, 0.76), bevel=0.04)
    box(ACCENT, (0.21, 0.37, 0.05), (0.84, y, 0.76), bevel=0.01)
    muzzle = (0.98, y, 0.76)

point('muzzle', muzzle)
done(view=2.6, look=(0.1, 0, 0.85))
