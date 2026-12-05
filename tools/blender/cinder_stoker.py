"""Cinder Tribunal infantry: power armour of black iron with a furnace on the back, a forge mask with a burning slit.
COLONY_SLOT picks the kit: 0 Warden (slag rifle), 1 Arc Technician (arc projector), 3 Bulwark (tower shield and
slag thrower), 5 First Delegate (hand cannon and standard). All ranged. Faces +X; the game's z is Blender's -y."""
import math
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(__file__))
from common import TAU, X, Y, ball, box, capsule, cyl, done, finish, group, mat, pivot, point, ring, rod, start, sweep  # noqa: E402
from cinder import palette  # noqa: E402
from armour import Kit, arm, dome, legs, pauldrons, rivets, shell, torso, waist  # noqa: E402

SLOT = int(os.environ.get('COLONY_SLOT', '0'))
k, gun = {0: (1.0, 'rifle'), 1: (1.0, 'arc'), 3: (1.25, 'thrower'), 5: (1.15, 'cannon')}[SLOT]

start()
IRON, PLATE, DARK, STEEL, RUST, RUBBER, BRASS, HAZARD, ACCENT, COAL, EMBER, HOT, LAMP, SOOT, GLASS = palette()
LEATHER = mat('leather', 0x4a3226, 0.1, 0.85)
SUIT = mat('suit', 0x2a2321, 0.2, 0.8)

kit = Kit(plate=IRON, plate2=PLATE, suit=SUIT, dark=DARK, steel=STEEL, trim=BRASS, belt=LEATHER, pouch=LEATHER,
          accent=ACCENT, glow=EMBER, vent_glow=True, buckle_glow=True, shoulder_spikes=True)
legs(kit, k)
waist(kit, k)
torso(kit, k)
pauldrons(kit, k)

group('torso')
# The forge mask: a rounded iron skull, a faceplate of two plates meeting at a ridge, a burning slit,
# a grilled rebreather under it, bolts at the temples, a crest, and two hoses down to the furnace.
ball(IRON, 0.12, (0.04, 0, 1.42), (1.05, 0.95, 1.05))
for s in (-1, 1):
    box(PLATE, (0.04, 0.12, 0.2), (0.13, s * 0.05, 1.41), rot=(0, 0.08, s * 0.45), bevel=0.015)
    cyl(STEEL, 0.03, 0.03, (0.05, s * 0.118, 1.44), Y, bevel=0.005)
    ball(BRASS, 0.012, (0.05, s * 0.133, 1.44))
box(PLATE, (0.03, 0.025, 0.2), (0.165, 0, 1.41), bevel=0.008)
box(SOOT, (0.02, 0.17, 0.04), (0.16, 0, 1.46), bevel=0.006)
box(EMBER, (0.012, 0.15, 0.018), (0.172, 0, 1.46), bevel=0)
cyl(DARK, 0.05, 0.07, (0.15, 0, 1.33), X, bevel=0.01)
for i in range(4):
    ring(STEEL, 0.05, 0.006, (0.13 + i * 0.016, 0, 1.33), X)
box(IRON, (0.18, 0.03, 0.04), (0.02, 0, 1.54), bevel=0.012)
for s in (-1, 1):
    sweep(RUBBER, [(0.15, s * 0.05, 1.31), (0.12, s * 0.16, 1.24), (-0.05, s * 0.2, 1.3), (-0.2, s * 0.12, 1.32)], 0.018, resolution=8)
    for t in range(6):
        pass

# The furnace on the back: a banded boiler, a glowing grate each side, valves, a gauge, and two chimneys.
group('torso')
bx = -0.27 * k
cyl(IRON, 0.18 * k, 0.48, (bx, 0, 1.08), bevel=0.04)
ball(IRON, 0.18 * k, (bx, 0, 1.32), (1, 1, 0.45))
for z in (0.9, 1.04, 1.2):
    ring(RUST, 0.182 * k, 0.016, (bx, 0, z))
for s in (-1, 1):
    box(DARK, (0.14, 0.03, 0.12), (bx, s * 0.18 * k, 1.08), bevel=0.012)
    box(HOT, (0.1, 0.01, 0.07), (bx, s * 0.195 * k, 1.08), bevel=0)
    for i in range(4):
        box(SOOT, (0.012, 0.015, 0.1), (bx - 0.045 + i * 0.03, s * 0.2 * k, 1.08), bevel=0)
cyl(BRASS, 0.05, 0.02, (bx - 0.18 * k, 0.06, 1.12), X, bevel=0.004)
cyl(GLASS, 0.04, 0.022, (bx - 0.18 * k, 0.06, 1.12), X, bevel=0)
box(SOOT, (0.004, 0.005, 0.03), (bx - 0.193 * k, 0.06, 1.13), bevel=0)
for y in (-0.08, 0.08):
    ring(BRASS, 0.03, 0.008, (bx - 0.17 * k, y, 0.96), X)
sweep(RUST, [(bx + 0.1, -0.12 * k, 1.25), (bx + 0.2, -0.2 * k, 1.22), (0.0, -0.3 * k, 1.2)], 0.02)
sweep(RUST, [(bx + 0.1, 0.12 * k, 1.25), (bx + 0.2, 0.2 * k, 1.22), (0.0, 0.3 * k, 1.2)], 0.02)
for y in (-0.09, 0.09):
    top = (bx - 0.1, y * 1.4, 1.72)
    rod(DARK, (bx, y, 1.3), top, 0.045, verts=14)
    ring(RUST, 0.05, 0.012, (bx - 0.03, y * 1.1, 1.42), rot=(0, -0.3, 0))
    ring(RUST, 0.05, 0.012, (bx - 0.065, y * 1.25, 1.58), rot=(0, -0.3, 0))
    cyl(STEEL, 0.05, 0.07, (top[0], top[1], top[2] - 0.02), rot=(0, -0.3, 0), top=0.07, bevel=0.005)
    cyl(EMBER, 0.056, 0.008, (top[0] - 0.012, top[1], top[2] + 0.02), rot=(0, -0.3, 0), bevel=0)
    for i in range(5):
        a = i / 5 * TAU
        cyl(DARK, 0.012, 0.07, (top[0] - 0.01 + math.cos(a) * 0.065, top[1] + math.sin(a) * 0.065, top[2] + 0.05), top=0, verts=6, bevel=0)

# The arms hold the weapon and swing together at the right shoulder.
group('arms')
pivot('arms', (0.0, -0.33 * k, 1.12))
y = -0.22 * k
arm(kit, k, -1, (0.3, y, 0.84))
arm(kit, k, 1, (0.34, -y * 0.2, 0.86))
if gun == 'rifle':  # Slag rifle: a finned barrel shroud, a fuel canister with a hose, a sight.
    box(DARK, (0.36, 0.07, 0.12), (0.36, y, 0.86), bevel=0.02)
    cyl(IRON, 0.045, 0.5, (0.78, y, 0.88), X, bevel=0.008)
    for i in range(6):
        ring(STEEL, 0.05, 0.008, (0.62 + i * 0.05, y, 0.88), X)
    cyl(STEEL, 0.06, 0.08, (1.05, y, 0.88), X, top=0.045, bevel=0.006)
    cyl(EMBER, 0.03, 0.01, (1.09, y, 0.88), X, bevel=0)
    cyl(RUST, 0.055, 0.2, (0.36, y - 0.07, 0.76), X, bevel=0.015)
    ring(BRASS, 0.057, 0.008, (0.3, y - 0.07, 0.76), X)
    sweep(RUBBER, [(0.27, y - 0.07, 0.76), (0.1, y - 0.15, 0.8), (-0.2, -0.15 * k, 1.0)], 0.012)
    box(DARK, (0.12, 0.03, 0.04), (0.4, y, 0.95), bevel=0.008)
    cyl(GLASS, 0.015, 0.03, (0.47, y, 0.95), X, bevel=0)
    box(DARK, (0.08, 0.05, 0.16), (0.2, y, 0.8), rot=(0, 0.3, 0), bevel=0.015)
    muzzle = (1.1, y, 0.88)
elif gun == 'arc':  # Arc projector: two prongs, coils of brass, a capacitor drum, the spark between.
    box(DARK, (0.3, 0.08, 0.1), (0.38, y, 0.86), bevel=0.02)
    cyl(STEEL, 0.06, 0.18, (0.32, y - 0.08, 0.86), X, bevel=0.01)
    for i in range(5):
        ring(BRASS, 0.055, 0.01, (0.56 + i * 0.045, y, 0.88), X)
    cyl(DARK, 0.04, 0.3, (0.65, y, 0.88), X, bevel=0.005)
    for dz in (-0.04, 0.04):
        sweep(STEEL, [(0.78, y, 0.88 + dz), (0.92, y, 0.88 + dz * 1.4), (1.02, y, 0.88 + dz * 0.8)], 0.012, [1, 0.9, 0.4])
    ball(HOT, 0.035, (1.0, y, 0.88))
    sweep(RUBBER, [(0.3, y - 0.12, 0.86), (0.1, y - 0.18, 0.9), (-0.2, -0.15 * k, 1.0)], 0.014)
    muzzle = (1.05, y, 0.88)
elif gun == 'thrower':  # Slag thrower: a long nozzle with fins, a pressure tank and a pilot flame.
    box(DARK, (0.34, 0.09, 0.12), (0.36, y, 0.84), bevel=0.02)
    cyl(IRON, 0.05, 0.42, (0.72, y, 0.86), X, bevel=0.008)
    cyl(STEEL, 0.065, 0.12, (0.97, y, 0.86), X, top=0.05, bevel=0.006)
    for i in range(4):
        box(STEEL, (0.02, 0.13, 0.13), (0.58 + i * 0.07, y, 0.86), bevel=0.006)
    cyl(EMBER, 0.02, 0.03, (1.04, y, 0.84), X, bevel=0)
    cyl(RUST, 0.07, 0.24, (0.38, y - 0.09, 0.74), X, bevel=0.02)
    ring(HAZARD, 0.072, 0.012, (0.38, y - 0.09, 0.74), X)
    sweep(RUBBER, [(0.26, y - 0.09, 0.74), (0.05, y - 0.2, 0.78), (-0.2, -0.17 * k, 1.0)], 0.016)
    muzzle = (1.06, y, 0.86)
else:  # The Delegate's hand cannon: a heavy banded barrel, a brass muzzle, a drum of shot.
    cyl(IRON, 0.1, 0.62, (0.62, y, 0.86), X, bevel=0.02)
    for x in (0.42, 0.6, 0.78):
        ring(RUST, 0.103, 0.014, (x, y, 0.86), X)
    cyl(BRASS, 0.13, 0.1, (0.95, y, 0.86), X, bevel=0.015)
    cyl(EMBER, 0.06, 0.012, (1.0, y, 0.86), X, bevel=0)
    cyl(RUST, 0.09, 0.14, (0.32, y - 0.06, 0.72), Y, bevel=0.02)
    for i in range(6):
        a = i / 6 * TAU
        ball(BRASS, 0.016, (0.32 + math.cos(a) * 0.06, y - 0.135, 0.72 + math.sin(a) * 0.06))
    box(DARK, (0.14, 0.06, 0.1), (0.3, y, 0.92), bevel=0.02)
    muzzle = (1.02, y, 0.86)

group('arms')  # The shield is held, so it moves with the arms.
if gun == 'thrower':  # The Bulwark's tower shield on the left arm: layered plates, a view slit, the band, spikes.
    sx, sy = 0.34, 0.34 * k
    shell(IRON, 0.55, 0.9, (sx - 0.5, sy, 0.66), arc=(-28, 28), thick=0.04)
    shell(PLATE, 0.565, 0.55, (sx - 0.5, sy, 0.72), arc=(-20, 20), thick=0.02)
    box(ACCENT, (0.03, 0.4, 0.07), (sx + 0.06, sy, 0.98), bevel=0.008)
    box(SOOT, (0.03, 0.18, 0.025), (sx + 0.065, sy, 1.06), bevel=0.004)
    for dz in (0.3, 0.5, 0.7, 0.9):
        for dy in (-0.2, 0.2):
            ball(BRASS, 0.014, (sx + 0.06, sy + dy, dz))
    for dy in (-0.18, -0.06, 0.06, 0.18):
        cyl(DARK, 0.022, 0.14, (sx + 0.04, sy + dy, 1.16), top=0, verts=8, bevel=0)
    box(HAZARD, (0.03, 0.44, 0.04), (sx + 0.06, sy, 0.26), bevel=0.006)
group('torso')
if gun == 'cannon':  # The Delegate's standard on the back.
    cyl(DARK, 0.022, 1.3, (-0.42, 0.22, 1.5), verts=10, bevel=0)
    cyl(BRASS, 0.035, 0.05, (-0.42, 0.22, 2.16), bevel=0.005)
    cyl(DARK, 0.03, 0.2, (-0.42, 0.22, 2.19), top=0, verts=8, bevel=0)
    box(DARK, (0.4, 0.025, 0.025), (-0.6, 0.22, 2.05), bevel=0.005)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(-0.62, 0.22, 1.8))
    cloth = bpy.context.object
    cloth.rotation_euler = (math.pi / 2, 0, 0)
    cloth.scale = (0.38, 0.48, 1)
    bpy.ops.object.transform_apply(rotation=True, scale=True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.subdivide(number_cuts=8)
    bpy.ops.object.mode_set(mode='OBJECT')
    for v in cloth.data.vertices:
        v.co.y += math.sin((v.co.x + 0.19) * 12) * 0.03 * (0.19 - v.co.x) * 2.5
        if v.co.z < -0.12:  # Notched hem.
            v.co.z -= abs(math.sin(v.co.x * 25)) * 0.05
    cloth.modifiers.new('solid', 'SOLIDIFY').thickness = 0.01
    finish(cloth, ACCENT)
    box(SOOT, (0.3, 0.02, 0.05), (-0.62, 0.22, 1.9), bevel=0)
    ring(BRASS, 0.06, 0.012, (-0.62, 0.232, 1.78), Y)

point('muzzle', muzzle)
done(view=2.4, look=(0.1, 0, 1.0))
