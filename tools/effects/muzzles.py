"""The other muzzle flashes, each to suit its weapon. All fire along +x from the muzzle.
Bastion: rotary, breach, cannon. Cinder: arc, flame, slagcannon. Null Choir: pulse, lance, toll."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from efk import build, glow, node, noise, smooth, texture  # noqa: E402
import muzzle_bastion as bast  # noqa: E402  (shares its textures; importing rebuilds the rifle too)

rough = noise(53)


def ring_tex(u, v):
    d = math.hypot(u, v)
    return (1 - smooth(abs(d - 0.78) / 0.16)) + 0.25 * (1 - smooth(abs(d - 0.5) / 0.1))


def bolt(u, v):
    """A jagged thread of lightning along u."""
    at = (rough(u * 2.3, 0.1) - 0.5) * 1.4 * (1 - u * u)
    return (1 - smooth(abs(v - at) / 0.22)) * (1 - smooth((abs(u) - 0.8) / 0.2))


def lick(u, v):
    d = math.hypot(u, v) * (0.65 + 0.7 * rough(u, v))
    return 1 - smooth(d)


RING = texture('sound_ring.png', (64, 64), ring_tex)
BOLT = texture('arc_bolt.png', (128, 32), bolt)
LICK = texture('flame_lick.png', (64, 64), lick)
GLOW, JET, CROSS, STREAK, CASE, SMOKE = bast.GLOW, bast.JET, bast.CROSS, bast.STREAK, bast.CASE, bast.SMOKE
SPARK = texture('spark.png', (16, 16), lambda u, v: (1 - smooth(math.hypot(u, v) / 0.6)) ** 2)

HOT, COOL = (255, 225, 130, 255), (255, 130, 20, 0)
FLAT, FACE = (90, 0, 0), (0, 90, 0)  # A sheet lying level; a sheet standing across the line of fire.


def flash(size, colors=(HOT, COOL), life=4):
    """The common start of a gunshot: core light, a star, and a tongue as two crossed sheets."""
    a, b = colors
    tongue = dict(life=life, texture=JET, billboard=4, position=(0.26 * size, 0, 0),
                  grow=((0.4 * size, 0.18 * size, 1), (0.6 * size, 0.22 * size, 1)), color=(a, b))
    return [
        node('core', life=life, texture=GLOW, grow=((0.25 * size,) * 3, (0.5 * size,) * 3), color=(a, b)),
        node('cross', life=3, texture=CROSS, spin=(0, 0), grow=((0.4 * size, 0.4 * size, 1), (0.55 * size, 0.55 * size, 1)), color=(a, b)),
        node('flat', rotation=FLAT, **tongue),
        node('upright', **tongue),
    ]


def smoke(size, count, tint=(140, 136, 130)):
    return node('smoke', life=(30, 48), count=count, every=1, delay=2, blend=1, texture=SMOKE, position=(0.12 * size, 0, 0),
                velocity=((0.004, 0.018 * size), (0.003, 0.01), (-0.006, 0.006)), spin=(-1, 1),
                grow=((0.14 * size, 0.14 * size, 1), ((0.35 * size, 0.55 * size), (0.35 * size, 0.55 * size), 1)),
                color=((*tint, 150), (*tint, 0)))


def sparks(count, speed, color=(255, 200, 100, 255)):
    return node('sparks', life=(8, 18), count=count, texture=SPARK, velocity=((speed * 0.5, speed), (-0.02, 0.035), (-0.035, 0.035)),
                accel=(-0.002, -0.0025, 0), scale=(0.06, 0.06, 1), color=(color, (color[0], color[1] // 3, 0, 0)))


def side(name, yaw, size):
    a = math.radians(yaw)
    return node(name, life=4, texture=JET, billboard=4, rotation=(90, yaw, 0),
                position=(math.cos(a) * 0.18 * size - 0.05, 0, -math.sin(a) * 0.18 * size),
                grow=((0.3 * size, 0.13 * size, 1), (0.42 * size, 0.16 * size, 1)), color=(HOT, COOL))


# ---- Bastion ----
build('muzzle_rotary', flash(0.8, life=3) + [
    *bast.bullet('rounds', 0.1, (0.4, 0, 0), 0.38, count=3, every=2),
    node('cases', life=22, count=3, every=2, blend=1, texture=CASE, position=(-0.55, -0.02, 0.1),
         velocity=((-0.012, 0.0), (0.012, 0.026), (0.014, 0.028)), accel=(0, -0.0028, 0), spin=(16, 30),
         scale=(0.06, 0.03, 1), color=(200, 155, 65, 255)),
    smoke(0.8, 2),
], frames=40)

build('muzzle_breach', flash(1.7, life=5) + [
    side('left', 40, 1.1), side('right', -40, 1.1),
    sparks(22, 0.12),
    node('shock', life=7, texture=RING, billboard=4, rotation=FACE, position=(0.14, 0, 0),
         grow=((0.2, 0.2, 1), (0.95, 0.95, 1)), color=((255, 220, 170, 170), (200, 150, 100, 0))),
    smoke(1.5, 6, (105, 98, 90)),
], frames=55)

build('muzzle_cannon', flash(2.4, life=5) + [
    side('left', 80, 1.7), side('right', -80, 1.7),
    sparks(16, 0.14),
    *bast.bullet('shell', 0.3, (0.9, 0, 0), 0.45),
    smoke(2.1, 8),
], frames=60)

# ---- Cinder Tribunal ----
ARC_A, ARC_B = (190, 235, 255, 255), (40, 120, 255, 0)
build('muzzle_arc', [
    node('core', life=5, texture=GLOW, grow=((0.25,) * 3, (0.55,) * 3), color=(ARC_A, ARC_B)),
    node('main', life=3, count=3, every=2, texture=BOLT, billboard=4, position=(0.45, 0, 0),
         rotation=FLAT, scale=(0.9, 0.2, 1), color=(ARC_A, ARC_B)),
    node('main2', life=3, count=3, every=2, delay=1, texture=BOLT, billboard=4, position=(0.45, 0, 0),
         scale=(0.9, 0.2, 1), color=(ARC_A, ARC_B)),
    node('forks', life=(3, 6), count=5, every=1, texture=BOLT, billboard=4, position=(0.06, 0, 0), spread=0.14,
         spin=(0, 0), spin_axis='X', scale=(0.34, 0.1, 1), color=(ARC_A, ARC_B)),
    sparks(10, 0.07, (180, 225, 255, 255)),
], frames=30)

build('muzzle_flame', [
    node('core', life=5, texture=GLOW, grow=((0.2,) * 3, (0.4,) * 3), color=((255, 200, 110, 255), (255, 80, 0, 0))),
    node('fire', life=(10, 17), count=14, every=0.5, texture=LICK, position=(0.05, 0, 0),
         velocity=((0.055, 0.085), (-0.004, 0.012), (-0.012, 0.012)), accel=(-0.002, 0.0006, 0), spin=(-8, 8),
         grow=((0.12, 0.12, 1), ((0.32, 0.5), (0.32, 0.5), 1)), color=((255, 175, 60, 235), (180, 30, 0, 0))),
    sparks(8, 0.08),
    node('soot', life=(28, 40), count=3, delay=6, blend=1, texture=SMOKE, position=(0.7, 0, 0),
         velocity=((0.004, 0.012), (0.007, 0.014), (-0.004, 0.004)), spin=(-1, 1),
         grow=((0.25, 0.25, 1), (0.65, 0.65, 1)), color=((38, 32, 30, 170), (80, 74, 70, 0))),
], frames=60)

SLAG_A, SLAG_B = (255, 170, 60, 255), (200, 35, 0, 0)
build('muzzle_slagcannon', flash(2.1, (SLAG_A, SLAG_B), life=6) + [
    node('fire', life=(10, 18), count=8, texture=LICK, position=(0.15, 0, 0),
         velocity=((0.03, 0.09), (-0.012, 0.018), (-0.02, 0.02)), accel=(-0.002, 0.0006, 0), spin=(-6, 6),
         grow=((0.2, 0.2, 1), (0.55, 0.55, 1)), color=(SLAG_A, SLAG_B)),
    node('slag', life=(18, 34), count=20, blend=1, texture=SPARK, velocity=((0.04, 0.13), (-0.01, 0.055), (-0.045, 0.045)),
         accel=(-0.0015, -0.003, 0), scale=(0.1, 0.1, 1), color=((255, 195, 80, 255), (190, 45, 0, 0))),
    smoke(2.0, 7, (45, 38, 34)),
], frames=60)

# ---- Null Choir ----
V_A, V_B, V_C = (225, 190, 255, 255), (110, 40, 220, 0), (255, 245, 255, 255)


def hoop(name, speed, size, delay=0, life=14):
    return node(name, life=life, delay=delay, texture=RING, billboard=4, rotation=FACE, velocity=(speed, 0, 0),
                grow=((size * 0.25, size * 0.25, 1), (size, size, 1)), color=(V_A, V_B))


def motes(count, reach):
    return node('motes', life=(14, 28), count=count, texture=SPARK, spread=reach,
                velocity=((0.004, 0.03), (-0.008, 0.016), (-0.012, 0.012)), scale=(0.07, 0.07, 1), color=(V_A, V_B))


def heart(size, life=7):
    return [
        node('core', life=life, texture=GLOW, grow=((0.25 * size,) * 3, (0.6 * size,) * 3), color=(V_A, V_B)),
        node('spot', life=life, texture=GLOW, grow=((0.3 * size,) * 3, (0.06,) * 3), color=(V_C, V_A)),
    ]


build('muzzle_pulse', heart(1.0) + [
    hoop('hoop', 0.05, 0.5), hoop('hoop2', 0.035, 0.34, delay=3),
    node('shot', life=10, texture=GLOW, velocity=(0.28, 0, 0), scale=(0.22, 0.22, 0.22), color=(V_C, V_B)),
    motes(10, 0.1),
], frames=40)

build('muzzle_lance', heart(0.8) + [
    node('beam', life=8, texture=STREAK, billboard=4, rotation=(90, 0, 0), position=(1.1, 0, 0),
         grow=((2.2, 0.16, 1), (2.4, 0.02, 1)), color=(V_C, V_B)),
    node('beam2', life=8, texture=STREAK, billboard=4, position=(1.1, 0, 0),
         grow=((2.2, 0.16, 1), (2.4, 0.02, 1)), color=(V_C, V_B)),
    hoop('hoop', 0.02, 0.42), motes(8, 0.08),
], frames=40)

build('muzzle_toll', heart(1.7, 9) + [
    hoop('hoop', 0.045, 1.1, life=20), hoop('hoop2', 0.045, 0.85, delay=4, life=20), hoop('hoop3', 0.045, 0.6, delay=8, life=20),
    motes(18, 0.25),
], frames=55)
