"""The Cinder Tribunal's headquarters, remade smooth: every piece of the code-built design (cinder_hq.json, written by
record_hq.mjs from art/cinderHq.ts) in the same place and size, with rounded edges and true round drums."""
import json
import os
import sys

from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
from common import X, Y, ball, box, cyl, done, group, mat, pivot, start  # noqa: E402

data = json.load(open(os.path.join(os.path.dirname(__file__), 'cinder_hq.json')))
start()


def at(p):  # Game (y up, z to the side) to Blender (z up).
    return (p[0], -p[2], p[1])


def material(piece):
    c = piece['c']
    if piece['glow']:
        return mat(f'glow_{c:06x}', c)
    return mat('accent', 0xe0a526) if c < 0 else mat(f'c_{c:06x}', c)


for m in data['moves']:
    group(m['group'])
    pivot(m['group'], at(m['at']))

for piece in data['pieces']:
    group(piece['group'])
    m, kind = material(piece), piece['t']
    if kind == 'box':
        w, h, d = piece['size']
        small = min(w, h, d)
        box(m, (w, d, h), at(piece['at']), (piece['tip'], 0, piece['yaw']), bevel=min(0.035, small * 0.28), segments=2)
    elif kind == 'drum':
        r1, r2, h, sides = piece['bottom'], piece['top'], piece['h'], piece['sides']
        x, y, z = at(piece['at'])
        verts = sides if sides <= 4 else 32 if max(r1, r2) > 0.15 else 20  # Spikes stay sharp; drums turn round.
        cyl(m, r1, h, (x, y, z + h / 2), top=None if r1 == r2 else r2, verts=verts, bevel=min(0.02, h * 0.2, max(r1, r2) * 0.2))
    elif kind == 'ball':
        ball(m, piece['r'], at(piece['at']))
    elif kind == 'pipe':
        r = piece['r']
        cyl(m, r, piece['length'], at(piece['at']), X if piece['axis'] == 'x' else Y, verts=24 if r > 0.1 else 14, bevel=min(0.015, r * 0.2, piece['length'] * 0.2))
    else:  # A strut from a to b.
        a, b = Vector(at(piece['a'])), Vector(at(piece['b']))
        d, t = b - a, piece['thick']
        turn = d.to_track_quat('Z', 'Y').to_euler()
        cyl(m, t * 0.55, d.length, tuple((a + b) / 2), turn, verts=12, bevel=min(0.012, t * 0.2))

done(view=8.0, look=(0, 0, 1.2))
