"""Builds Effekseer effects from Python: nodes as nested dicts, written as an .efkproj (the editor's XML project),
then exported to .efk with the Effekseer editor's command line. Textures are drawn here too, so every effect is our own.

    python tools/effects/<effect>.py

Times are in frames at 60 a second; distances in game units (a soldier is about 1.55 tall). The effect's +x is the
way a unit faces, +y is up. Only settings that differ from the editor's defaults need writing.
Projects are written in the 1.6 layout (colour under Sprite/ColorAll*); the editor converts them as it loads.

Some of the editor's codes:
  DrawingValues/Type          0 nothing, 2 sprite (default), 3 ribbon, 4 ring, 5 model, 6 track
  Sprite/Billboard            0 faces the camera, 2 turns about its direction, 3 upright, 4 fixed in the effect
  AlphaBlend                  0 opaque, 1 blend (default), 2 add, 3 subtract, 4 multiply
  ColorAll                    0 fixed, 1 random, 2 easing
  LocationValues/Type         0 fixed, 1 position-velocity-acceleration, 2 easing
  ScalingValues/Type          0 fixed, 1 PVA, 2 easing
  GenerationLocationValues    Type 0 point, 1 sphere, 3 circle, 4 line
"""
import math
import os
import random
import subprocess
from xml.sax.saxutils import escape

from PIL import Image

EDITOR = r'G:\GitHub\Effekseer1.80.7Win\Tool\Effekseer.exe'
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BUILD = os.path.join(ROOT, 'tools', 'effects', 'build')
OUT = os.path.join(ROOT, 'public', 'effects')


# ---- values ------------------------------------------------------------------------------------------------------

def rng(lo, hi=None):
    """A random range: rng(3) is exactly 3, rng(2, 4) anywhere between."""
    hi = lo if hi is None else hi
    return {'Center': (lo + hi) / 2, 'Max': hi, 'Min': lo}


def xyz(x=None, y=None, z=None):
    return {k: v for k, v in (('X', x), ('Y', y), ('Z', z)) if v is not None}


def rgba(r, g, b, a=255):
    return {'R': r, 'G': g, 'B': b, 'A': a}


def rgba_rng(c):
    """A colour as a range for each channel (what easing colours want)."""
    return {k: rng(v) for k, v in zip('RGBA', c)}


def easing(start, end, start_speed=0, end_speed=0):
    """From start to end over the life; speeds -30..30 bend the curve (positive: fast start / fast end)."""
    out = {'Start': start, 'End': end}
    if start_speed: out['StartSpeed'] = start_speed
    if end_speed: out['EndSpeed'] = end_speed
    return out


# ---- nodes -------------------------------------------------------------------------------------------------------

def node(name, *, life, count=1, every=0, delay=0, texture=None, blend=2, billboard=0, color=None,
         position=None, velocity=None, accel=None, spread=None, circle=None, rotation=None, spin=None, spin_axis='Z',
         scale=None, grow=None, fade_in=0, fade_out=0, children=(), z_write=False, draw=True):
    """One emitter. `life` frames (or (lo, hi)); `count` particles, one every `every` frames, starting after `delay`.
    color: (r,g,b,a) fixed, or ((r,g,b,a), (r,g,b,a)) start to end.
    position (x,y,z) fixed; or velocity (vx,vy,vz) per frame, each a value or (lo, hi), with accel per frame.
    count=None never stops (a looping effect, until the game stops it).
    spread: radius of a sphere they start in; circle: radius of a flat ring round the up axis they start on.
    rotation (x,y,z) degrees fixed; spin (lo, hi) degrees per frame about spin_axis, from `rotation` if given, else from
    a random turn about it.
    scale (x,y,z) fixed; grow ((x,y,z), (x,y,z)) from-to, each axis a value or (lo, hi)."""
    def r(v):
        return rng(*v) if isinstance(v, tuple) else rng(v)

    n = {'Name': name, 'CommonValues': {
        'MaxGeneration': {'Infinite': True} if count is None else {'Value': count},
        'Life': r(life if isinstance(life, tuple) else life),
        'GenerationTime': rng(every),
        **({'GenerationTimeOffset': rng(delay)} if delay else {}),
    }}
    if not draw:
        n['DrawingValues'] = {'Type': 0}
    if velocity is not None:
        n['LocationValues'] = {'Type': 1, 'PVA': {
            'Velocity': {k: r(v) for k, v in zip('XYZ', velocity)},
            **({'Acceleration': {k: r(v) for k, v in zip('XYZ', accel)}} if accel else {}),
            **({'Location': {k: r(v) for k, v in zip('XYZ', position)}} if position else {}),
        }}
    elif position is not None:
        n['LocationValues'] = {'Fixed': {'Location': xyz(*position)}}
    if spread:
        n['GenerationLocationValues'] = {'Type': 1, 'Sphere': {'Radius': rng(spread)}}
    if circle:
        n['GenerationLocationValues'] = {'Type': 3, 'Circle': {'AxisDirection': 1, 'Radius': r(circle)}}
    if spin is not None:
        start = {k: rng(v) for k, v in zip('XYZ', rotation)} if rotation else {spin_axis: rng(0, 360)}
        n['RotationValues'] = {'Type': 1, 'PVA': {'Rotation': start, 'Velocity': {spin_axis: r(spin)}}}
    elif rotation is not None:
        n['RotationValues'] = {'Fixed': {'Rotation': xyz(*rotation)}}
    if grow is not None:
        (a, b) = grow
        n['ScalingValues'] = {'Type': 2, 'Easing': {
            'Start': {k: r(v) for k, v in zip('XYZ', a)}, 'End': {k: r(v) for k, v in zip('XYZ', b)}, 'EndSpeed': 20}}
    elif scale is not None:
        n['ScalingValues'] = {'Fixed': {'Scale': xyz(*scale)}}
    if draw:
        sprite = {'Billboard': billboard}
        if color and isinstance(color[0], tuple):
            sprite['ColorAll'] = 2
            sprite['ColorAll_Easing'] = {'Start': rgba_rng(color[0]), 'End': rgba_rng(color[1])}
        elif color:
            sprite['ColorAll_Fixed'] = rgba(*color)
        n['DrawingValues'] = {'Sprite': sprite}
        common = {'AlphaBlend': blend}
        if texture: common['ColorTexture'] = 'Texture/' + texture
        if z_write: common['ZWrite'] = True
        if fade_in: common.update({'FadeInType': 1, 'FadeIn': {'Frame': fade_in}})
        if fade_out: common.update({'FadeOutType': 1, 'FadeOut': {'Frame': fade_out}})
        n['RendererCommonValues'] = common
    n['Children'] = list(children)
    return n


# ---- writing -----------------------------------------------------------------------------------------------------

def _xml(tag, v, pad):
    if isinstance(v, dict):
        inner = ''.join(_xml(k, x, pad + '  ') for k, x in v.items())
        return f'{pad}<{tag}>\n{inner}{pad}</{tag}>\n'
    if isinstance(v, list):  # A list of nodes.
        inner = ''.join(_xml('Node', x, pad + '  ') for x in v)
        return f'{pad}<{tag}>\n{inner}{pad}</{tag}>\n' if v else f'{pad}<{tag} />\n'
    if isinstance(v, bool):
        v = 'True' if v else 'False'
    if isinstance(v, float):
        v = f'{v:.4f}'.rstrip('0').rstrip('.')
    return f'{pad}<{tag}>{escape(str(v))}</{tag}>\n'


def build(name, nodes, frames=60):
    """Writes the project, exports public/effects/<name>.efk and copies the textures it uses."""
    os.makedirs(BUILD, exist_ok=True)
    os.makedirs(os.path.join(OUT, 'Texture'), exist_ok=True)
    project = {'Root': {'Name': 'Root', 'Children': nodes}, 'ToolVersion': '1.6', 'Version': 3,
               'StartFrame': 0, 'EndFrame': frames, 'IsLoop': True}
    path = os.path.join(BUILD, name + '.efkproj')
    with open(path, 'w', encoding='utf-8') as f:
        f.write('<?xml version="1.0" encoding="utf-8"?>\n' + _xml('EffekseerProject', project, ''))
    out = os.path.join(OUT, name + '.efk')
    subprocess.run([EDITOR, '-cui', '-in', path, '-e', out], check=True, cwd=os.path.dirname(EDITOR))
    print('exported', out, os.path.getsize(out), 'bytes')


# ---- textures ----------------------------------------------------------------------------------------------------
# White shapes in the alpha (and the colour); the effect tints them. Drawn into tools/effects/build/Texture, where the
# projects look for them, and public/effects/Texture, where the game does.

def texture(name, size, fn):
    """fn(u, v) -> brightness 0..1, with u and v from -1 to 1 across the image."""
    w, h = size
    img = Image.new('RGBA', size)
    px = img.load()
    for y in range(h):
        for x in range(w):
            u, v = (x + 0.5) / w * 2 - 1, (y + 0.5) / h * 2 - 1
            a = max(0.0, min(1.0, fn(u, v)))
            px[x, y] = (255, 255, 255, int(a * 255))
    for folder in (os.path.join(BUILD, 'Texture'), os.path.join(OUT, 'Texture')):
        os.makedirs(folder, exist_ok=True)
        img.save(os.path.join(folder, name))
    return name


def smooth(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def glow(u, v):
    """A soft round light, bright in the middle."""
    d = math.hypot(u, v)
    return (1 - smooth(d)) ** 1.6


def noise(seed):
    """Smooth value noise over the square, for ragged edges and smoke."""
    rnd = random.Random(seed)
    grid = [[rnd.random() for _ in range(9)] for _ in range(9)]

    def at(u, v):
        x, y = (u + 1) * 4, (v + 1) * 4
        i, j = min(7, int(x)), min(7, int(y))
        fx, fy = smooth(x - i), smooth(y - j)
        a = grid[j][i] * (1 - fx) + grid[j][i + 1] * fx
        b = grid[j + 1][i] * (1 - fx) + grid[j + 1][i + 1] * fx
        return a * (1 - fy) + b * fy
    return at
