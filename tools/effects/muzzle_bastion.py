"""The Bastion rifle's muzzle flash: an ordinary firearm, well kept. A sharp yellow-white star, a short tongue ahead,
two jets out of the brake's side ports, a tracer leaving, a brass case flicked from the breech and thin grey smoke.
It fires along +x from the muzzle."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from efk import build, glow, node, noise, smooth, texture  # noqa: E402

rough = noise(31)


def jet(u, v):
    """A clean spearhead, widest a little way out from its base (left)."""
    t = (u + 1) / 2
    width = max(1e-3, math.sin(min(1.0, t * 0.8 + 0.12) * math.pi) ** 0.8 * (1 - t * 0.55))
    return (1 - smooth((abs(v) - width * 0.35) / (width * 0.5))) * (1 - smooth((t - 0.75) / 0.25))


def cross(u, v):
    """Four thin points round a small bright middle."""
    arm = max((1 - smooth(abs(v) / 0.14)) * (1 - abs(u)), (1 - smooth(abs(u) / 0.14)) * (1 - abs(v)))
    return max(arm, (1 - smooth(math.hypot(u, v) / 0.4)))


def streak(u, v):
    return (1 - smooth(abs(v))) * smooth((u + 1) / 1.6) * (1 - smooth((u - 0.8) / 0.2))


def slug(u, v):
    """A bullet flying right: a rounded nose on a short solid body."""
    x = max(0.0, u - 0.2) / 0.8
    return 1 - smooth((math.hypot(x, v) - 0.75) / 0.2) if u > -0.7 else 0.0


def case(u, v):
    return 1 - smooth((max(abs(u) * 0.9, abs(v)) - 0.7) / 0.2)


def smoke(u, v):
    d = math.hypot(u, v) * (0.8 + 0.4 * rough(u * 0.7, v * 0.7))
    return (1 - smooth(d)) * (0.55 + 0.45 * rough(u, v))


GLOW = texture('soft_glow.png', (64, 64), glow)
JET = texture('muzzle_jet.png', (128, 64), jet)
CROSS = texture('flash_cross.png', (64, 64), cross)
STREAK = texture('tracer.png', (64, 8), streak)
SLUG = texture('bullet.png', (32, 16), slug)


def bullet(name, length, position, speed, spread=0.0, **kw):
    """A round in flight along +x: the solid slug and the glowing trail behind it, moving together."""
    v = (speed, (-spread, spread), (-spread * 2, spread * 2)) if spread else (speed, 0, 0)
    flat = dict(texture=SLUG, billboard=0, velocity=v, **kw)
    size = (length, length * 0.38, 1)
    trail = (position[0] - length * 1.4, position[1], position[2])
    return [
        node(name, life=7, blend=1, position=position, grow=(size, size), color=(255, 214, 120, 255), **flat),
        node(name + '_trail', life=7, position=trail, grow=((length * 2.2, length * 0.22, 1), (length * 2.2, length * 0.1, 1)),
             color=((255, 200, 90, 220), (255, 120, 20, 40)), **{**flat, 'texture': STREAK}),
    ]
CASE = texture('brass_case.png', (16, 8), case)
SMOKE = texture('smoke_puff.png', (64, 64), smoke)

HOT, COOL = (255, 225, 130, 255), (255, 140, 20, 0)


def side(name, yaw):
    """A short jet from a side port, `yaw` degrees off the barrel, lying flat."""
    a = math.radians(yaw)
    return node(name, life=3, texture=JET, billboard=4, rotation=(90, yaw, 0),
                position=(math.cos(a) * 0.13 - 0.03, 0, -math.sin(a) * 0.13),
                grow=((0.2, 0.09, 1), (0.28, 0.11, 1)), color=(HOT, COOL))


build('muzzle_bastion', [
    node('core', life=3, texture=GLOW, grow=((0.22, 0.22, 0.22), (0.4, 0.4, 0.4)), color=((255, 220, 130, 255), (255, 130, 20, 0))),
    node('cross', life=3, texture=CROSS, spin=(0, 0), grow=((0.4, 0.4, 1), (0.52, 0.52, 1)), color=(HOT, COOL)),
    node('flat', life=4, texture=JET, billboard=4, rotation=(90, 0, 0), position=(0.24, 0, 0),
         grow=((0.38, 0.16, 1), (0.55, 0.18, 1)), color=(HOT, COOL)),
    node('upright', life=4, texture=JET, billboard=4, position=(0.24, 0, 0),
         grow=((0.38, 0.16, 1), (0.55, 0.18, 1)), color=(HOT, COOL)),
    side('left', 65),
    side('right', -65),
    *bullet('round', 0.12, (0.5, 0, 0), 0.38),
    # The case leaves the breech, back along the rifle, tumbling out and down.
    node('case', life=26, blend=1, texture=CASE, position=(-0.6, 0.03, 0.04),
         velocity=((-0.012, -0.004), (0.022, 0.032), (0.018, 0.028)), accel=(0, -0.0028, 0),
         spin=(18, 30), scale=(0.065, 0.032, 1), color=(200, 155, 65, 255)),
    node('smoke', life=(26, 40), count=3, every=1, delay=2, blend=1, texture=SMOKE, position=(0.08, 0, 0),
         velocity=((0.006, 0.016), (0.003, 0.009), (-0.004, 0.004)), spin=(-1, 1),
         grow=((0.1, 0.1, 1), ((0.28, 0.42), (0.28, 0.42), 1)), color=((150, 145, 138, 130), (170, 166, 160, 0))),
], frames=45)
