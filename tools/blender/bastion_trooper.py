"""Bastion Charter infantry in jointed power armour: field-worn plate over webbing, a rounded helmet with a lit
visor. COLONY_SLOT picks the kit: 0 rifle and radio, 1 heavy gun and ammunition crate, 3 breaching cannon, tower
shield and tanks, 5 heavy gun, tanks and cape. All ranged. Faces +X; the game's z is Blender's -y."""
import math
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(__file__))
from common import X, Y, ball, box, cyl, done, finish, group, pivot, point, ring, rod, start, sweep  # noqa: E402
from bastion import palette  # noqa: E402
from armour import Kit, arm, dome, legs, pauldrons, rivets, shell, torso, waist  # noqa: E402

SLOT = int(os.environ.get('COLONY_SLOT', '0'))
k, gun, pack = {0: (1.0, 'rifle', 'radio'), 1: (1.12, 'heavy', 'crate'), 3: (1.25, 'breach', 'tank'), 5: (1.15, 'heavy', 'tank')}[SLOT]
start()
HULL, PANEL, DARK, STEEL, RUST, SOOT, CRATE, SKIN, GOLD, CLOTH, ACCENT, LENS, TYRE = palette()

kit = Kit(plate=HULL, plate2=PANEL, suit=CLOTH, dark=DARK, steel=STEEL, trim=STEEL, belt=CRATE, pouch=CRATE,
          accent=ACCENT, glow=LENS, vent_glow=False, buckle_glow=False, shoulder_spikes=False)
legs(kit, k)
waist(kit, k)
torso(kit, k)
pauldrons(kit, k * 0.86)  # Smaller than the Tribunal's.

group('torso')
# Helmet: a rounded shell with a brim, a faceplate, the visor band lit, filters at the jaw, a lamp.
ball(DARK, 0.11, (0.03, 0, 1.4))
dome(HULL, 0.145, (0.02, 0, 1.43), (1.08, 1, 0.95), cut=-0.1)
ring(PANEL, 0.148, 0.018, (0.02, 0, 1.425))
box(ACCENT, (0.24, 0.035, 0.025), (0.0, 0, 1.565), bevel=0.01)
box(PANEL, (0.07, 0.17, 0.11), (0.12, 0, 1.36), bevel=0.03)
box(SOOT, (0.02, 0.17, 0.045), (0.155, 0, 1.415), bevel=0.008)
box(LENS, (0.012, 0.145, 0.022), (0.168, 0, 1.415), bevel=0)
for s in (-1, 1):
    cyl(STEEL, 0.032, 0.06, (0.155, s * 0.055, 1.335), X, bevel=0.008)
    cyl(DARK, 0.045, 0.035, (0.02, s * 0.14, 1.4), Y, bevel=0.008)
cyl(STEEL, 0.022, 0.05, (0.09, -0.135, 1.5), X, bevel=0.004)
ball(LENS, 0.014, (0.12, -0.135, 1.5))

bx = -0.28 * k
if pack == 'radio':
    # The radio pack: a case with straps, a bedroll on top, a whip aerial, cells and a cable to the helmet.
    box(CRATE, (0.2, 0.36, 0.36), (-0.28, 0, 1.08), bevel=0.04)
    box(PANEL, (0.03, 0.28, 0.24), (-0.39, 0, 1.08), bevel=0.012)
    for z in (0.99, 1.15):
        box(DARK, (0.21, 0.37, 0.022), (-0.28, 0, z), bevel=0)
    cyl(CLOTH, 0.07, 0.4, (-0.28, 0, 1.31), Y, bevel=0.03)
    for y in (-0.12, 0.12):
        ring(DARK, 0.072, 0.01, (-0.28, y, 1.31), Y)
        cyl(STEEL, 0.035, 0.14, (-0.34, y * 1.7, 1.0), bevel=0.008)
    ball(LENS, 0.014, (-0.41, 0.09, 1.16))
    cyl(DARK, 0.009, 0.62, (-0.34, 0.15, 1.58), top=0.004, verts=6, bevel=0)
    ball(ACCENT, 0.018, (-0.34, 0.15, 1.89))
    sweep(DARK, [(-0.2, 0.1, 1.24), (-0.16, 0.18, 1.36), (-0.02, 0.15, 1.4)], 0.01)

elif pack == 'crate':  # An ammunition crate with a bedroll, feeding the gun by a belt.
    box(CRATE, (0.26, 0.44, 0.44), (bx - 0.02, 0, 1.08), bevel=0.04)
    box(GOLD, (0.27, 0.45, 0.04), (bx - 0.02, 0, 1.16), bevel=0.01)
    for y in (-0.14, 0.14):
        box(DARK, (0.28, 0.035, 0.45), (bx - 0.02, y, 1.08), bevel=0.008)
    cyl(CLOTH, 0.08, 0.5, (bx - 0.02, 0, 1.37), Y, bevel=0.035)
    sweep(GOLD, [(bx, -0.22, 0.96), (bx + 0.2, -0.34, 0.84), (0.1, -0.34, 0.78)], 0.028)
else:  # Twin tanks with valves and a hose over the shoulder.
    for y in (-0.11, 0.11):
        cyl(STEEL, 0.095, 0.44, (bx, y, 1.08), bevel=0.04)
        ball(STEEL, 0.095, (bx, y, 1.3), (1, 1, 0.8))
        for z in (0.94, 1.2):
            ring(ACCENT if z > 1 else DARK, 0.097, 0.012, (bx, y, z))
        cyl(DARK, 0.025, 0.07, (bx, y, 1.4), bevel=0.006)
    sweep(DARK, [(bx, -0.11, 1.44), (bx + 0.12, -0.2, 1.42), (-0.05, -0.28, 1.3)], 0.016)
if SLOT == 5:  # The cape is its own part, so it can stream behind.
    group('cape')
    pivot('cape', (-0.4, 0, 1.28))
    bpy.ops.mesh.primitive_plane_add(size=1, location=(-0.43, 0, 0.88), rotation=(math.pi / 2, 0, math.pi / 2))
    c = bpy.context.object
    c.scale = (0.54, 0.8, 1)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.subdivide(number_cuts=8)
    bpy.ops.object.mode_set(mode='OBJECT')
    for v in c.data.vertices:
        drop = 0.4 - v.co.z
        v.co.x += math.sin(v.co.y * 14) * 0.025 * drop * 2 - drop * 0.12
        if v.co.z < -0.3:  # A ragged hem.
            v.co.z -= abs(math.sin(v.co.y * 31)) * 0.07
    c.modifiers.new('solid', 'SOLIDIFY').thickness = 0.014
    finish(c, ACCENT)
    box(GOLD, (0.05, 0.56, 0.04), (-0.42, 0, 1.28), bevel=0.012)

# The arms hold the rifle and swing together.
group('arms')
pivot('arms', (0.0, -0.33 * k, 1.12))
y = -0.22 * k
arm(kit, k, -1, (0.3, y, 0.86))
arm(kit, k, 1, (0.5, -y * 0.1, 0.88))
if gun == 'rifle':
    box(DARK, (0.4, 0.07, 0.12), (0.4, y, 0.89), bevel=0.02)
    box(PANEL, (0.22, 0.08, 0.08), (0.62, y, 0.9), bevel=0.015)
    for i in range(4):
        box(SOOT, (0.018, 0.085, 0.03), (0.56 + i * 0.045, y, 0.9), bevel=0)
    cyl(STEEL, 0.026, 0.3, (0.86, y, 0.91), X, bevel=0.004)
    cyl(DARK, 0.038, 0.09, (1.02, y, 0.91), X, bevel=0.006)
    box(CRATE, (0.09, 0.06, 0.17), (0.45, y, 0.76), rot=(0, 0.2, 0), bevel=0.015)
    box(DARK, (0.07, 0.05, 0.13), (0.28, y, 0.8), rot=(0, 0.35, 0), bevel=0.012)
    box(CRATE, (0.2, 0.055, 0.11), (0.12, y, 0.9), bevel=0.02)
    cyl(DARK, 0.028, 0.18, (0.42, y, 0.99), X, bevel=0.005)
    ball(LENS, 0.018, (0.515, y, 0.99))
    rod(DARK, (0.35, y, 0.94), (0.35, y, 0.97), 0.012)
    muzzle = (1.08, y, 0.91)
elif gun == 'heavy':  # A rotary heavy gun: a boxed breech, four barrels in bands, a carry handle, the drum below.
    box(STEEL, (0.4, 0.17, 0.2), (0.4, y, 0.86), bevel=0.04)
    box(PANEL, (0.24, 0.18, 0.05), (0.4, y, 0.97), bevel=0.015)
    for dz in (-0.05, 0.05):
        for dy in (-0.045, 0.045):
            cyl(SOOT, 0.026, 0.48, (0.84, y + dy, 0.87 + dz), X, bevel=0.003)
    for x in (0.66, 1.02):
        ring(DARK, 0.095, 0.018, (x, y, 0.87), X)
    cyl(CRATE, 0.1, 0.16, (0.34, y, 0.68), Y, bevel=0.025)
    ring(GOLD, 0.1, 0.01, (0.34, y - 0.085, 0.68), Y)
    rod(DARK, (0.3, y, 0.99), (0.38, y, 1.06), 0.016)
    rod(DARK, (0.38, y, 1.06), (0.54, y, 0.99), 0.016)
    muzzle = (1.1, y, 0.87)
else:  # The breaching cannon: a short fat barrel, heat bands, a flared mouth, a shell magazine.
    box(DARK, (0.34, 0.14, 0.17), (0.36, y, 0.86), bevel=0.035)
    cyl(STEEL, 0.095, 0.44, (0.72, y, 0.87), X, bevel=0.012)
    for x in (0.6, 0.72, 0.84):
        ring(RUST, 0.097, 0.014, (x, y, 0.87), X)
    cyl(DARK, 0.11, 0.1, (0.98, y, 0.87), X, top=0.135, bevel=0.012)
    cyl(SOOT, 0.085, 0.02, (1.035, y, 0.87), X, bevel=0)
    cyl(CRATE, 0.085, 0.14, (0.42, y, 0.71), Y, bevel=0.02)
    box(GOLD, (0.05, 0.15, 0.03), (0.42, y, 0.79), bevel=0.006)
    muzzle = (1.05, y, 0.87)

if gun == 'breach':  # The tower shield on the left arm: layered plates, a view slit, the band, lamps.
    sx, sy = 0.4, 0.32 * k
    shell(PANEL, 0.55, 0.9, (sx - 0.5, sy, 0.68), arc=(-28, 28), thick=0.04)
    shell(HULL, 0.565, 0.56, (sx - 0.5, sy, 0.73), arc=(-20, 20), thick=0.022)
    box(ACCENT, (0.03, 0.4, 0.08), (sx + 0.065, sy, 0.94), bevel=0.008)
    box(SOOT, (0.03, 0.2, 0.03), (sx + 0.07, sy, 1.04), bevel=0.005)
    for z in (0.34, 0.56, 0.78):
        for d in (-0.19, 0.19):
            ball(STEEL, 0.017, (sx + 0.055, sy + d, z))
    for d in (-0.17, 0.17):
        ball(LENS, 0.025, (sx + 0.045, sy + d, 1.13))
    box(DARK, (0.05, 0.46, 0.05), (sx + 0.045, sy, 0.26), bevel=0.012)

point('muzzle', muzzle)
done(view=2.4, look=(0.1, 0, 1.0))
