"""The Cinder Tribunal's Furnace Engine: a furnace on tracks behind a toothed ram. See common.py for how to run it."""
import math
import os
import sys

import bmesh
import bpy

sys.path.insert(0, os.path.dirname(__file__))
from common import X, Y, ball, box, cyl, done, finish, group, pivot, point, ring, rock, start  # noqa: E402
from cinder import palette  # noqa: E402

start()
IRON, PLATE, DARK, STEEL, RUST, RUBBER, BRASS, HAZARD, ACCENT, COAL, EMBER, HOT, LAMP, SOOT, GLASS = palette()


# The parts that move are their own groups: tread links, each pair of wheels, the hull above, the gun and the flag.
group('chassis')
# Running gear on each side: a rounded track belt, road wheels with hubs, a toothed sprocket, a skirt.
for s in (-1, 1):
    y = s * 0.58
    group('chassis')
    belt = box(RUBBER, (2.0, 0.3, 0.42), (0, y, 0.21), bevel=0.19, segments=8)
    group('treads')
    for i in range(26):
        x = -0.92 + i * 0.074
        box(DARK, (0.035, 0.32, 0.03), (x, y, 0.425), bevel=0)
    for i in range(6):
        x = -0.7 + i * 0.27
        group(f'wheel{i}')
        pivot(f'wheel{i}', (x, 0, 0.17))
        cyl(STEEL, 0.14, 0.33, (x, y, 0.17), Y, bevel=0.03)
        cyl(DARK, 0.06, 0.35, (x, y, 0.17), Y, verts=12)
        for n in range(4):  # Bolts round the hub, so the turning shows.
            a = n / 4 * math.tau
            ball(BRASS, 0.025, (x + math.cos(a) * 0.095, y + s * 0.17, 0.17 + math.sin(a) * 0.095))
    group('sprocket')
    pivot('sprocket', (0.92, 0, 0.24))
    cyl(DARK, 0.17, 0.31, (0.92, y, 0.24), Y, bevel=0.02)
    for side in (-0.12, 0.12):
        cyl(RUST, 0.2, 0.05, (0.92, y + side, 0.24), Y, verts=40, bevel=0.01)
        for i in range(12):
            a = i / 12 * math.tau
            box(RUST, (0.05, 0.05, 0.06), (0.92 + math.cos(a) * 0.22, y + side, 0.24 + math.sin(a) * 0.22), (0, -a, 0), bevel=0.012)
    cyl(BRASS, 0.05, 0.36, (0.92, y, 0.24), Y, verts=12, bevel=0.01)
    group('chassis')
    box(PLATE, (1.85, 0.05, 0.2), (-0.03, s * 0.76, 0.36), bevel=0.02)
    for i in range(9):
        ball(BRASS, 0.022, (-0.85 + i * 0.21, s * 0.79, 0.42))
    for i in range(4):
        box(HAZARD if i % 2 == 0 else DARK, (0.08, 0.02, 0.12), (0.6 + i * 0.08, s * 0.79, 0.34), bevel=0.005)

group('body')
# The hull: an armoured tub with a sloped front.
box(IRON, (1.75, 1.04, 0.3), (-0.05, 0, 0.55), bevel=0.06, segments=4, taper=(0.94, 0.95))
box(PLATE, (1.6, 0.98, 0.06), (-0.08, 0, 0.72), bevel=0.025)

# The boiler: a long drum with rounded ends, rust bands, rivet rings, gauges and a hatch.
cyl(PLATE, 0.4, 1.05, (-0.32, 0, 1.12), X, verts=40, bevel=0.08)
for x in (-0.74, -0.44, -0.14, 0.16):
    ring(RUST, 0.405, 0.03, (x, 0, 1.12), X)
for x in (-0.6, -0.29, 0.0):
    for i in range(14):
        a = i / 14 * math.tau
        ball(BRASS, 0.018, (x, math.cos(a) * 0.41, 1.12 + math.sin(a) * 0.41))
for y in (-0.42, 0.42):
    box(DARK, (0.16, 0.06, 0.32), (-0.3, y, 0.86), bevel=0.02)
cyl(STEEL, 0.14, 0.08, (-0.45, 0, 1.54), bevel=0.02)
cyl(DARK, 0.1, 0.06, (-0.45, 0, 1.6), bevel=0.015)
for x in (-0.1, -0.6):
    cyl(BRASS, 0.07, 0.04, (x, -0.3, 1.47), bevel=0.01)
    cyl(GLASS, 0.055, 0.045, (x, -0.3, 1.48), verts=20, bevel=0)
ring(BRASS, 0.09, 0.015, (-0.75, -0.47, 0.86), Y)

# The firebox at the front: an iron face with the faction band and a glowing barred grate.
box(DARK, (0.32, 0.86, 0.64), (0.36, 0, 1.0), bevel=0.05)
box(ACCENT, (0.34, 0.88, 0.06), (0.36, 0, 1.33), bevel=0.015)
box(EMBER, (0.02, 0.5, 0.28), (0.525, 0, 0.9), bevel=0)
box(HOT, (0.02, 0.3, 0.12), (0.53, 0, 0.85), bevel=0)
for i in range(-2, 3):
    cyl(DARK, 0.018, 0.32, (0.545, i * 0.1, 0.9), verts=8, bevel=0)
for y in (-0.36, 0.36):
    cyl(DARK, 0.06, 0.08, (0.54, y, 1.22), X, bevel=0.01)
    cyl(LAMP, 0.045, 0.02, (0.585, y, 1.22), X, bevel=0)

# Twin chimneys, tapered, banded and flared, leaning back.
for y in (-0.24, 0.24):
    lean = (0, -0.33, 0)
    base = (-0.72, y * 1.15, 1.32)
    cyl(DARK, 0.12, 0.85, (base[0] - 0.13, base[1], base[2] + 0.4), lean, top=0.1, bevel=0.01)
    for k in (0.25, 0.6):
        ring(RUST, 0.115, 0.018, (base[0] - 0.27 * k, base[1], base[2] + 0.8 * k), lean)
    cyl(STEEL, 0.1, 0.12, (-0.99, base[1], 2.12), lean, top=0.15, bevel=0.01)
    cyl(EMBER, 0.11, 0.01, (-1.01, base[1], 2.18), lean, bevel=0)
    for i in range(5):
        a = i / 5 * math.tau
        cyl(DARK, 0.02, 0.12, (-1.01 + math.cos(a) * 0.14, base[1] + math.sin(a) * 0.14, 2.24), lean, top=0, verts=6, bevel=0)

group('gun')
pivot('gun', (0.12, 0, 1.68))
# The gun: a rounded mantlet on a ring, a long barrel with a bore evacuator and a slotted muzzle brake.
cyl(DARK, 0.27, 0.08, (0.15, 0, 1.52), bevel=0.02)
ball(IRON, 0.3, (0.12, 0, 1.68), (1.0, 0.85, 0.6))
ring(ACCENT, 0.27, 0.02, (0.12, 0, 1.6))
cyl(STEEL, 0.13, 0.3, (0.45, 0, 1.68), X, bevel=0.02)
cyl(DARK, 0.075, 0.85, (0.88, 0, 1.68), X, verts=24, bevel=0.01)
cyl(RUST, 0.105, 0.16, (0.75, 0, 1.68), X, bevel=0.03)
box(DARK, (0.2, 0.22, 0.18), (1.32, 0, 1.68), bevel=0.04)
for y in (-0.112, 0.112):
    box(SOOT, (0.04, 0.01, 0.12), (1.3, y, 1.68), bevel=0)
cyl(SOOT, 0.06, 0.02, (1.42, 0, 1.68), X, bevel=0)

group('chassis')
# The ram: a curved blade of iron with teeth, braced to the hull, striped along the top.
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=1.0, depth=0.5, location=(0.2, 0, 0.36))
blade = bpy.context.object
bm = bmesh.new()
bm.from_mesh(blade.data)
bmesh.ops.delete(bm, geom=[f for f in bm.faces if len(f.verts) > 4], context='FACES')
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.x < 0.78], context='VERTS')
bm.to_mesh(blade.data)
bm.free()
blade.modifiers.new('solid', 'SOLIDIFY').thickness = 0.06
finish(blade, STEEL, bevel=0.012)
for i in range(-3, 4):
    y = i * 0.2
    x = 0.2 + math.sqrt(max(0, 1 - y * y)) + 0.02
    cyl(STEEL, 0.06, 0.3, (x + 0.1, y, 0.14), (0, math.pi / 2 + 0.25, 0), top=0, verts=12, bevel=0)
for i in range(8):
    a = math.asin(-0.56 + i * 0.16)
    box(HAZARD if i % 2 == 0 else DARK, (0.075, 0.16, 0.035), (0.2 + 0.97 * math.cos(a), 0.97 * math.sin(a), 0.625), (0, 0, a), bevel=0.006)
for y in (-0.45, 0.45):
    cyl(DARK, 0.04, 0.42, (0.95, y, 0.55), (0, math.pi / 2 - 0.5, 0), bevel=0)

group('body')
for s in (-1, 1):
    for i in range(7):
        cyl(DARK, 0.035, 0.16, (-0.75 + i * 0.22, s * 0.5, 0.82), (s * -0.35, 0, 0), top=0, verts=6, bevel=0)
cyl(DARK, 0.018, 1.3, (-1.12, 0.38, 1.6), verts=8, bevel=0)
cyl(DARK, 0.02, 0.1, (-1.12, 0.38, 2.3), top=0, verts=6, bevel=0)
group('flag')
pivot('flag', (-1.12, 0.38, 2.02))
bpy.ops.mesh.primitive_plane_add(size=1, location=(-1.32, 0.38, 2.02), rotation=(math.pi / 2, 0, 0))
flag = bpy.context.object
flag.scale = (0.38, 0.4, 1)
bpy.ops.object.transform_apply(scale=True)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.subdivide(number_cuts=8)
bpy.ops.object.mode_set(mode='OBJECT')
for v in flag.data.vertices:
    d = v.co.x + 0.19
    v.co.y += math.sin(d * 9) * 0.04 * d * 3
    if v.co.x < -0.1:  # A swallowtail cut out of the free end.
        v.co.z *= 1 - (abs(v.co.z) < 0.08) * (-0.1 - v.co.x) * 4
flag.modifiers.new('solid', 'SOLIDIFY').thickness = 0.01
finish(flag, ACCENT)
group('body')
for y in (-0.36, 0.36):
    cyl(BRASS, 0.09, 0.02, (0.36, y * 1.22, 0.95), Y, bevel=0.005)
    ring(DARK, 0.055, 0.008, (0.36, y * 1.25, 0.95), Y)
    for i in range(4):
        t = i / 4 * math.tau + 0.78
        ball(DARK, 0.012, (0.36 + math.cos(t) * 0.075, y * 1.25, 0.95 + math.sin(t) * 0.075))

# The coal bunker at the back, heaped, a shovel and a chain looped along the side.
box(PLATE, (0.42, 0.9, 0.3), (-0.96, 0, 0.86), bevel=0.04, taper=(1.08, 1.04))
box(RUST, (0.46, 0.94, 0.04), (-0.96, 0, 1.0), bevel=0.012)
for i in range(14):
    rock(COAL, 0.08 + (i % 3) * 0.02, (-1.06 + (i % 4) * 0.07, -0.33 + (i // 4) * 0.21, 1.04 + (i % 2) * 0.04), i)
cyl(BRASS, 0.015, 0.5, (-0.8, 0.42, 1.2), (0.3, 0, 0), verts=8, bevel=0)
box(STEEL, (0.08, 0.02, 0.1), (-0.8, 0.5, 0.95), bevel=0.01)
for x in (-0.68, -0.12):
    cyl(DARK, 0.02, 0.06, (x, -0.8, 0.64), Y, verts=8, bevel=0)
for i in range(13):
    t = i / 12
    bpy.ops.mesh.primitive_torus_add(major_radius=0.026, minor_radius=0.008, major_segments=10, minor_segments=4,
                                     location=(-0.68 + t * 0.56, -0.83, 0.62 - math.sin(t * math.pi) * 0.13),
                                     rotation=(math.pi / 2 if i % 2 else 0, math.cos(t * math.pi) * 0.4, 0))
    link = bpy.context.object
    link.scale = (1.6, 1, 1)
    finish(link, STEEL)
box(ACCENT, (0.02, 0.2, 0.4), (-1.18, -0.3, 0.62), bevel=0.005)

point('muzzle', (1.45, 0, 1.68))
done()
