"""Shared pieces for the model scripts: materials, rounded shapes, named parts, export and a preview render.

A script calls start(), builds with the shapes below (group() names the part that what follows belongs to),
marks points with point(), then calls done(). Run:
    blender --background --python tools/blender/<model>.py -- <out.glb> [<preview.png>]
Blender is Z-up with the model facing +X; the export turns it Y-up for the game.

Parts: 'body' unless group() says otherwise. The game moves named parts for poses: legL/legR swing at their
origin (the hip), armR swings at the shoulder, turret turns. Points (empties) carry places such as 'muzzle'.
Materials: 'accent' is repainted in the owner's colour; glow_* shine by themselves.
"""
import math
import sys

import bmesh  # noqa: F401  (used by the scripts)
import bpy
from mathutils import Vector

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
X = (0, math.pi / 2, 0)   # lying along x
Y = (math.pi / 2, 0, 0)   # lying along y
TAU = math.tau

_mats = {}
_group = ['body']
_made = []  # (object, group)


def start():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()
    _made.clear()
    _group[0] = 'body'


def linear(h):
    def c(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (c((h >> 16) & 255), c((h >> 8) & 255), c(h & 255), 1)


def mat(name, color, metal=0.55, rough=0.6):
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name)
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = linear(color)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    if name.startswith('glow_'):
        b.inputs['Emission Color'].default_value = linear(color)
        b.inputs['Emission Strength'].default_value = 4
    _mats[name] = m
    return m


def group(name):
    """Everything made after this belongs to the part `name`."""
    _group[0] = name


def _keep(o):
    _made.append((o, _group[0]))
    return o


def finish(o, material, bevel=0.0, segments=2, smooth=True):
    o.data.materials.append(material)
    if bevel:
        b = o.modifiers.new('bevel', 'BEVEL')
        b.width = bevel
        b.segments = segments
        b.limit_method = 'ANGLE'
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
        o.modifiers.new('normals', 'WEIGHTED_NORMAL').keep_sharp = True
    return _keep(o)


def box(material, size, loc, rot=(0, 0, 0), bevel=0.03, taper=None, segments=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if taper:  # (part of the top face kept along x, along y): sloped, armoured shapes.
        for v in o.data.vertices:
            if v.co.z > 0:
                v.co.x *= taper[0]
                v.co.y *= taper[1]
    return finish(o, material, bevel, segments)


def cyl(material, r, depth, loc, rot=(0, 0, 0), top=None, verts=None, bevel=0.015):
    verts = verts or (24 if r > 0.2 else 16 if r > 0.08 else 8)
    if top is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=top, depth=depth, location=loc, rotation=rot)
    return finish(bpy.context.object, material, bevel)


def ring(material, major, minor, loc, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=28 if major > 0.2 else 12,
                                     minor_segments=6 if major > 0.05 else 4, location=loc, rotation=rot)
    return finish(bpy.context.object, material)


def ball(material, r, loc, scale=(1, 1, 1), rot=(0, 0, 0)):
    big = r * max(scale) > 0.1
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20 if big else 8, ring_count=10 if big else 4, radius=r, location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = scale
    return finish(o, material)


def capsule(material, r, a, b):
    """A rounded limb from point a to point b."""
    a, b = Vector(a), Vector(b)
    d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=r, depth=d.length, location=(a + b) / 2)
    o = bpy.context.object
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    finish(o, material)
    ball(material, r, a)
    ball(material, r, b)
    return o


def rod(material, a, b, r, verts=8):
    a, b = Vector(a), Vector(b)
    d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d.length, location=(a + b) / 2)
    o = bpy.context.object
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    return finish(o, material)


def rock(material, r, loc, seed):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r, location=loc, rotation=(seed, seed * 1.7, seed * 0.3))
    o = bpy.context.object
    o.scale = (1, 0.9 + (seed % 3) * 0.1, 0.7)
    return finish(o, material, smooth=False)


def sweep(material, points, radius, sizes=None, flat=1.0, resolution=6):
    """A smooth tube along points (blades, ribbons, tails). `sizes` scales the radius at each point, to taper it;
    `flat` below 1 squashes it into a blade."""
    data = bpy.data.curves.new('sweep', 'CURVE')
    data.dimensions = '3D'
    data.bevel_depth = radius
    data.bevel_resolution = 2
    data.resolution_u = resolution
    data.use_fill_caps = True
    spline = data.splines.new('NURBS')
    spline.points.add(len(points) - 1)
    for i, (pt, size) in enumerate(zip(points, sizes or [1] * len(points))):
        spline.points[i].co = (*pt, 1)
        spline.points[i].radius = size
    spline.use_endpoint_u = True
    spline.order_u = min(4, len(points))
    o = bpy.data.objects.new('sweep', data)
    bpy.context.scene.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH')
    o = bpy.context.object
    if flat != 1:  # Squash about its own middle, not the world's.
        bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
        o.scale = (1, 1, flat)
        bpy.ops.object.transform_apply(scale=True)
    return finish(o, material)


def lathe(material, profile, loc=(0, 0, 0), sides=24, folds=0, fold=0.0):
    """Turns a profile of (radius, height) round the upright axis: robes, hoods, pods. `folds` ripples it like cloth."""
    import bmesh as bm_
    mesh = bpy.data.meshes.new('lathe')
    b = bm_.new()
    rings = []
    for r, z in profile:
        ring_ = []
        for i in range(sides):
            a = i / sides * TAU
            rr = r * (1 + fold * math.cos(a * folds)) if folds else r
            ring_.append(b.verts.new((loc[0] + math.cos(a) * rr, loc[1] + math.sin(a) * rr, loc[2] + z)))
        rings.append(ring_)
    for lo, hi in zip(rings, rings[1:]):
        for i in range(sides):
            j = (i + 1) % sides
            b.faces.new((lo[i], lo[j], hi[j], hi[i]))
    if profile[0][0] > 0:
        b.faces.new(list(reversed(rings[0])))
    if profile[-1][0] > 0:
        b.faces.new(rings[-1])
    b.to_mesh(mesh)
    b.free()
    o = bpy.data.objects.new('lathe', mesh)
    bpy.context.scene.collection.objects.link(o)
    return finish(o, material)


_points = {}


def point(name, loc):
    """A named place the game reads: where shots leave, where a part turns."""
    _points[name] = loc


def pivot(name, loc):
    """Where the part `name` turns: the game reads it from the part's origin."""
    _points['pivot_' + name] = loc


def done(view=4.4, look=(0, 0, 0.9)):
    out = ARGS[0] if ARGS else 'model.glb'
    scene = bpy.context.scene
    groups = {}
    for o, g in _made:
        groups.setdefault(g, []).append(o)
    for g, objects in groups.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in objects:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        bpy.ops.object.convert(target='MESH')
        if len(objects) > 1:
            bpy.ops.object.join()
        joined = bpy.context.object
        joined.name = g
        if 'pivot_' + g in _points:  # The origin goes to the turning point, so the game knows where it is.
            scene.cursor.location = _points['pivot_' + g]
            bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    for name, loc in _points.items():
        if name.startswith('pivot_'):
            continue
        e = bpy.data.objects.new(name, None)
        e.location = loc
        scene.collection.objects.link(e)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_yup=True)
    faces = sum(len(o.data.polygons) for o in scene.objects if o.type == 'MESH')
    print('exported', out, faces, 'faces', sorted(groups))
    if len(ARGS) > 1:
        _preview(ARGS[1], view, look)
    _points.clear()


def _preview(path, view, look):
    scene = bpy.context.scene
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
    bpy.context.object.data.materials.append(mat('ground', 0xa8704c, 0, 0.95))
    sun = bpy.data.lights.new('sun', 'SUN')
    sun.energy = 4.5
    sun.color = (1, 0.85, 0.68)
    sun.angle = 0.05
    so = bpy.data.objects.new('sun', sun)
    scene.collection.objects.link(so)
    so.rotation_mode = 'QUATERNION'
    so.rotation_quaternion = Vector((0.75, -0.25, 0.62)).to_track_quat('Z', 'Y')
    world = bpy.data.worlds.new('w')
    scene.world = world
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.55, 0.6, 0.75, 1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.5
    cam = bpy.data.cameras.new('cam')
    cam.type = 'ORTHO'
    cam.ortho_scale = view
    co = bpy.data.objects.new('cam', cam)
    scene.collection.objects.link(co)
    co.location = (30 + look[0], -30 + look[1], 34 + look[2])
    co.rotation_mode = 'QUATERNION'
    co.rotation_quaternion = (Vector(look) - co.location).to_track_quat('-Z', 'Y')
    scene.camera = co
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x = 700
    scene.render.resolution_y = 600
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
