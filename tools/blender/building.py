"""Buildings remade smooth from their code-built designs: every piece in records/<name>.json (written by
record_buildings.mjs) in the same place and size, with rounded edges and true round drums.
    blender --background --python tools/blender/building.py -- <records folder> <out folder>"""
import glob
import json
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
import common  # noqa: E402
from common import X, Y, ball, box, cyl, done, finish, group, mat, pivot, start  # noqa: E402

SOURCE, OUT = common.ARGS[0], common.ARGS[1]


def at(p):  # Game (y up, z to the side) to Blender (z up).
    return (p[0], -p[2], p[1])


def material(piece):
    c = piece['c']
    if piece['glow']:
        return mat(f'glow_{c & 0xffffff:06x}', c if c >= 0 else 0xe0a526)
    return mat('accent', 0xe0a526) if c < 0 else mat(f'c_{c:06x}', c)


def make(piece):
    m, kind = material(piece), piece['t']
    if kind == 'box':
        w, h, d = piece['size']
        small = min(w, h, d)
        # Beads and slivers keep their sharp edges: rounding them costs much and shows nothing.
        box(m, (w, d, h), at(piece['at']), (piece['tip'], 0, piece['yaw']), bevel=min(0.035, small * 0.28) if small > 0.06 else 0, segments=2)
    elif kind == 'drum':
        r1, r2, h, sides = piece['bottom'], piece['top'], piece['h'], piece['sides']
        x, y, z = at(piece['at'])
        big = max(r1, r2)
        verts = sides if sides <= 4 or (sides <= 8 and big > 0.25) else 32 if big > 0.15 else 20  # Shapes meant to have flat sides keep them.
        cyl(m, r1, h, (x, y, z + h / 2), top=None if r1 == r2 else r2, verts=verts, bevel=min(0.02, h * 0.2, big * 0.2) if h > 0.05 else 0)
    elif kind == 'ball':
        r = piece['r']
        if r > 0.12:
            ball(m, r, at(piece['at']))
        else:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=r, location=at(piece['at']))
            finish(bpy.context.object, m)
    elif kind == 'pipe':
        r = piece['r']
        cyl(m, r, piece['length'], at(piece['at']), X if piece['axis'] == 'x' else Y, verts=24 if r > 0.1 else 14, bevel=min(0.015, r * 0.2, piece['length'] * 0.2))
    elif kind == 'rod':
        a, b = Vector(at(piece['a'])), Vector(at(piece['b']))
        d, t = b - a, piece['thick']
        if d.length > 1e-4:
            cyl(m, t * 0.55, d.length, tuple((a + b) / 2), d.to_track_quat('Z', 'Y').to_euler(), verts=10, bevel=min(0.012, t * 0.2))
    else:  # Shapes made by hand in the game, taken as they are.
        p = piece['p']
        verts = [at(p[i:i + 3]) for i in range(0, len(p), 3)]
        mesh = bpy.data.meshes.new('raw')
        mesh.from_pydata(verts, [], [(i, i + 1, i + 2) for i in range(0, len(verts), 3)])
        o = bpy.data.objects.new('raw', mesh)
        bpy.context.collection.objects.link(o)
        finish(o, m, smooth=False)


os.makedirs(OUT, exist_ok=True)
for path in sorted(glob.glob(os.path.join(SOURCE, '*.json'))):
    name = os.path.splitext(os.path.basename(path))[0]
    data = json.load(open(path))
    start()
    for m in data['moves']:
        group(m['group'])
        pivot(m['group'], at(m['at']))
    for piece in data['pieces']:
        group(piece['group'])
        make(piece)
    common.ARGS[:] = [os.path.join(OUT, name + '.glb')]
    done()
    print('BUILT', name)
