"""Projectiles and blasts, separate from the muzzle flashes: the muzzle only flashes, and what leaves it is one of these.

shot_<faction>_<slot>   the round a unit fires: its own look, one for every unit. Loops, drawn standing still; the game
                        carries it along the shot's path and turns it to face the way it flies.
wpn_<weapon>            what a survivor weapon throws (cannon shell, missile).
boom_<size>             an explosion, played once where a blast goes off.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from efk import build, node  # noqa: E402
import muzzle_bastion as bast  # noqa: E402
import muzzles as m  # noqa: E402

LIFE, EVERY = 30, 29  # One lasts 30 frames and the next starts at 29: it never shows a gap.


def lasting(name, **kw):
    return node(name, life=LIFE, count=None, every=EVERY, **kw)


def both(name, **kw):
    """A flat sprite seen from the side and across it, so that it reads from any way the camera looks."""
    return [lasting(name, billboard=4, rotation=(90, 0, 0), **kw), lasting(name + '2', billboard=4, **kw)]


def tint(c, a):
    return (c[0], c[1], c[2], a)


def trail(position, length, width, color):
    return both('trail', texture=m.STREAK, position=position, scale=(length, width, 1), color=color)


# ---- units: every one has its own round -------------------------------------------------------------------------------
def motes(color, count_every=3, reach=0.16, size=0.07):
    """Specks shed along the flight: they stay where they fall, so they trail behind a moving shot."""
    return node('motes', life=(10, 18), count=None, every=count_every, texture=m.SPARK, spread=reach, blend=1,
                velocity=((-0.01, 0.002), (-0.006, 0.01), (-0.008, 0.008)), scale=(size, size, 1), color=(color, (*color[:3], 0)))


def orb(name, halo, core, size, trail_color, trail_len=1.1, speck=None, extra=()):
    nodes = [
        lasting('halo', texture=m.GLOW, scale=(size * 2.1,) * 3, color=tint(halo, 150)),
        lasting('core', texture=m.GLOW, scale=(size,) * 3, color=core),
        *trail((-size * 1.8, 0, 0), trail_len, size * 0.4, trail_color),
        *extra,
    ]
    if speck:
        nodes.append(motes(speck))
    build(name, nodes, frames=LIFE)


# Bastion Charter: brass, iron, rivets and shell. -----------------------------------------------------------------------
# 0 Surveyor: a hot brass slug with a glowing trail and a few sparks.
build('shot_amber_0', [
    *both('slug', blend=1, texture=bast.SLUG, scale=(0.5, 0.19, 1), color=(255, 214, 120, 255)),
    lasting('heat', texture=m.GLOW, scale=(0.32, 0.32, 0.32), color=(255, 170, 60, 120)),
    *trail((-0.6, 0, 0), 1.0, 0.1, (255, 160, 60, 190)), motes((255, 190, 90, 255)),
], frames=LIFE)
# 1 Rivet Gunner: three small tracers abreast, each with its own streak: the rotary's burst.
build('shot_amber_1', [
    *[n for k, z in enumerate((-0.14, 0, 0.14)) for n in (
        lasting(f'r{k}', texture=bast.SLUG, billboard=4, rotation=(90, 0, 0), blend=1, position=(-0.12 * k, 0, z), scale=(0.32, 0.1, 1), color=(255, 226, 150, 255)),
        lasting(f'r{k}b', texture=bast.SLUG, billboard=4, blend=1, position=(-0.12 * k, z, 0), scale=(0.32, 0.1, 1), color=(255, 226, 150, 255)),
        lasting(f't{k}', texture=m.STREAK, billboard=4, rotation=(90, 0, 0), position=(-0.45 - 0.12 * k, 0, z), scale=(0.7, 0.06, 1), color=(255, 170, 70, 170)),
    )],
    motes((255, 200, 100, 255), 4),
], frames=LIFE)
# 2 Dust Buggy: a light tracer that kicks up dust behind it.
build('shot_amber_2', [
    *both('dart', blend=1, texture=bast.SLUG, scale=(0.4, 0.13, 1), color=(255, 232, 170, 255)),
    *trail((-0.5, 0, 0), 0.9, 0.07, (255, 190, 110, 170)),
    node('dust', life=22, count=None, every=2, texture=bast.SMOKE, billboard=4, position=(-0.3, 0, 0), velocity=((-0.004, 0.002), (0, 0.006), (-0.004, 0.004)),
         grow=((0.12, 0.12, 1), (0.4, 0.4, 1)), color=((176, 142, 100, 140), (140, 110, 80, 0))),
], frames=LIFE)
# 3 Breacher: a cluster of heavy pellets that tumble: the breaching charge.
build('shot_amber_3', [
    *[n for k, (x, y, z) in enumerate(((0, 0, 0), (-0.14, 0.1, 0.1), (-0.12, -0.1, 0.12), (-0.2, 0.08, -0.12), (-0.08, -0.08, -0.12))) for n in (
        lasting(f'p{k}', texture=m.GLOW, blend=1, position=(x, y, z), scale=(0.16, 0.16, 0.16), color=(255, 196, 96, 255)),
        lasting(f'c{k}', texture=m.GLOW, position=(x, y, z), scale=(0.3, 0.3, 0.3), color=(255, 120, 30, 110)),
    )],
    motes((255, 170, 70, 255), 3, 0.25, 0.09),
], frames=LIFE)
# 4 Hauler Tank: a long shell with a fire-glow and a plume.
build('shot_amber_4', [
    *both('shell', blend=1, texture=bast.SLUG, scale=(0.8, 0.3, 1), color=(168, 148, 112, 255)),
    lasting('glow', texture=m.GLOW, scale=(0.6, 0.6, 0.6), color=(255, 140, 40, 150)),
    node('smoke', life=20, count=None, every=2, texture=bast.SMOKE, billboard=4, position=(-0.55, 0, 0), velocity=((-0.004, 0.004), (0.004, 0.012), (-0.004, 0.004)),
         grow=((0.2, 0.2, 1), (0.7, 0.7, 1)), color=((130, 120, 108, 150), (70, 64, 58, 0))), motes((255, 180, 80, 255)),
], frames=LIFE)
# 5 Old Foreman: a huge rivet, glowing red, with a ring of sparks.
build('shot_amber_5', [
    *both('rivet', blend=1, texture=bast.SLUG, scale=(0.95, 0.38, 1), color=(255, 196, 120, 255)),
    lasting('heat', texture=m.GLOW, scale=(0.9, 0.9, 0.9), color=(255, 90, 20, 140)),
    node('ring', life=14, count=None, every=7, texture=m.RING, billboard=4, grow=((0.2, 0.2, 1), (0.8, 0.8, 1)), color=((255, 170, 60, 200), (255, 90, 20, 0))),
    *trail((-0.8, 0, 0), 1.5, 0.18, (255, 110, 30, 190)), motes((255, 190, 90, 255), 2, 0.22, 0.1),
], frames=LIFE)

# Cinder Tribunal: embers, arcs, slag. ----------------------------------------------------------------------------------
# 0 Warden: a molten ember with a tail.
orb('shot_teal_0', (255, 140, 30, 255), (255, 235, 170, 255), 0.28, (255, 110, 20, 170), 0.95, (255, 170, 60, 255))
# 1 Arc Technician: a crackling zigzag of lightning.
build('shot_teal_1', [
    *[lasting(f'b{k}', texture=m.BOLT, billboard=4, rotation=(90, 0, 0), position=(-0.15, 0, 0), scale=(0.9, 0.28, 1), color=(170, 255, 240, 255), spin=(0, 0)) for k in range(1)],
    lasting('b2', texture=m.BOLT, billboard=4, position=(-0.2, 0, 0), scale=(0.9, 0.28, 1), color=(170, 255, 240, 255)),
    lasting('core', texture=m.GLOW, scale=(0.3, 0.3, 0.3), color=(220, 255, 250, 255)),
    lasting('halo', texture=m.GLOW, scale=(0.7, 0.7, 0.7), color=(60, 220, 200, 140)),
    node('forks', life=(3, 6), count=None, every=1, texture=m.BOLT, billboard=4, spread=0.18, scale=(0.35, 0.12, 1), color=(150, 255, 235, 220)),
], frames=LIFE)
# 2 Skimmer: two small darts, side by side, flickering orange.
build('shot_teal_2', [
    *[n for k, z in enumerate((-0.1, 0.1)) for n in (
        lasting(f'c{k}', texture=m.GLOW, position=(0, 0, z), scale=(0.2, 0.2, 0.2), color=(255, 225, 150, 255)),
        lasting(f'h{k}', texture=m.GLOW, position=(0, 0, z), scale=(0.42, 0.42, 0.42), color=(255, 130, 30, 130)),
        lasting(f't{k}', texture=m.STREAK, billboard=4, rotation=(90, 0, 0), position=(-0.35, 0, z), scale=(0.7, 0.07, 1), color=(255, 110, 20, 170)),
    )], motes((255, 170, 60, 255), 4),
], frames=LIFE)
# 3 Bulwark: a rolling ball of flame.
build('shot_teal_3', [
    node('fire', life=18, count=None, every=2, texture=m.LICK, billboard=4, spin=(-8, 8), grow=((0.3, 0.3, 1), (0.75, 0.75, 1)), color=((255, 190, 70, 230), (200, 50, 5, 0))),
    node('fire2', life=22, count=None, every=3, delay=1, texture=m.LICK, billboard=4, spread=0.12, spin=(-8, 8), grow=((0.25, 0.25, 1), (0.6, 0.6, 1)), color=((255, 120, 30, 200), (120, 20, 0, 0))),
    lasting('core', texture=m.GLOW, scale=(0.3, 0.3, 0.3), color=(255, 245, 200, 255)),
    motes((255, 150, 40, 255), 2, 0.22, 0.09),
], frames=LIFE)
# 4 Lancer Walker: a blob of slag that drips as it flies.
build('shot_teal_4', [
    lasting('ball', texture=m.GLOW, scale=(0.55, 0.55, 0.55), color=(255, 120, 20, 255)),
    lasting('core', texture=m.GLOW, scale=(0.3, 0.3, 0.3), color=(255, 240, 180, 255)),
    lasting('halo', texture=m.GLOW, scale=(1.0, 1.0, 1.0), color=(255, 70, 0, 110)),
    node('drips', life=(16, 28), count=None, every=2, blend=1, texture=m.SPARK, spread=0.15, velocity=((-0.01, 0), (-0.02, -0.004), (-0.006, 0.006)), accel=(0, -0.002, 0),
         scale=(0.13, 0.13, 1), color=((255, 190, 70, 255), (190, 45, 0, 0))),
    *trail((-0.6, 0, 0), 1.1, 0.2, (255, 80, 10, 160)),
], frames=LIFE)
# 5 First Delegate: a great slag shell wreathed in rings of heat.
build('shot_teal_5', [
    lasting('ball', texture=m.GLOW, scale=(0.8, 0.8, 0.8), color=(255, 140, 40, 255)),
    lasting('core', texture=m.GLOW, scale=(0.42, 0.42, 0.42), color=(255, 250, 210, 255)),
    lasting('halo', texture=m.GLOW, scale=(1.5, 1.5, 1.5), color=(255, 60, 0, 100)),
    node('ring', life=14, count=None, every=5, texture=m.RING, billboard=4, grow=((0.3, 0.3, 1), (1.1, 1.1, 1)), color=((255, 200, 120, 220), (200, 60, 0, 0))),
    node('slag', life=(16, 30), count=None, every=2, blend=1, texture=m.SPARK, spread=0.25, velocity=((-0.012, 0), (-0.02, 0.004), (-0.01, 0.01)), accel=(0, -0.002, 0),
         scale=(0.15, 0.15, 1), color=((255, 200, 80, 255), (190, 45, 0, 0))),
    *trail((-0.9, 0, 0), 1.6, 0.3, (255, 70, 10, 150)),
], frames=LIFE)

# Null Choir: light, sound and silence. ---------------------------------------------------------------------------------
# 0 Acolyte: a bright orb in a violet halo with a thin streak.
orb('shot_violet_0', m.V_A, m.V_C, 0.3, tint(m.V_A, 170), 1.1, m.V_A)
# 1 Hush Lancer: a needle of pale light with a cross-shaped glint on its tip.
build('shot_violet_1', [
    *trail((-0.1, 0, 0), 2.2, 0.1, (245, 235, 255, 255)),
    *trail((-0.1, 0, 0), 1.6, 0.04, (255, 255, 255, 255)),
    lasting('tip', texture=m.GLOW, position=(0.5, 0, 0), scale=(0.26, 0.26, 0.26), color=m.V_C),
    lasting('glint', texture=m.CROSS, billboard=4, position=(0.5, 0, 0), scale=(0.6, 0.6, 1), color=tint(m.V_A, 230)),
    lasting('halo', texture=m.GLOW, scale=(0.5, 0.5, 0.5), color=tint(m.V_B, 120)),
], frames=LIFE)
# 2 Wisp Runner: three small wisps that wander round each other.
build('shot_violet_2', [
    *[n for k, (x, y, z) in enumerate(((0, 0.07, 0), (-0.15, -0.08, 0.1), (-0.3, 0.02, -0.1))) for n in (
        lasting(f'w{k}', texture=m.GLOW, position=(x, y, z), scale=(0.2, 0.2, 0.2), color=m.V_C),
        lasting(f'h{k}', texture=m.GLOW, position=(x, y, z), scale=(0.42, 0.42, 0.42), color=tint(m.V_A, 140)),
    )], motes(m.V_A, 3, 0.22),
    *trail((-0.5, 0, 0), 0.9, 0.08, tint(m.V_A, 130)),
], frames=LIFE)
# 3 Bell Breaker: ring after ring of sound, travelling out ahead of a dark core.
build('shot_violet_3', [
    lasting('core', texture=m.GLOW, scale=(0.34, 0.34, 0.34), color=(70, 30, 160, 255)),
    lasting('halo', texture=m.GLOW, scale=(0.8, 0.8, 0.8), color=tint(m.V_B, 170)),
    node('rings', life=14, count=None, every=4, texture=m.RING, billboard=4, rotation=(90, 90, 0), velocity=(0.03, 0, 0), grow=((0.2, 0.2, 1), (1.0, 1.0, 1)), color=(m.V_A, m.V_B)),
    node('rings2', life=14, count=None, every=4, delay=2, texture=m.RING, billboard=4, velocity=(0.03, 0, 0), grow=((0.2, 0.2, 1), (1.0, 1.0, 1)), color=(m.V_A, m.V_B)),
    motes(m.V_A, 3, 0.2),
], frames=LIFE)
# 4 Dirge Engine: a large dark sphere ringed with violet, shedding slow spirals.
build('shot_violet_4', [
    lasting('shell', texture=m.GLOW, scale=(0.75, 0.75, 0.75), color=(50, 18, 120, 255)),
    lasting('halo', texture=m.GLOW, scale=(1.5, 1.5, 1.5), color=tint(m.V_B, 190)),
    lasting('eye', texture=m.GLOW, scale=(0.3, 0.3, 0.3), color=m.V_C),
    node('ring', life=16, count=None, every=5, texture=m.RING, billboard=4, grow=((0.4, 0.4, 1), (1.4, 1.4, 1)), color=(m.V_A, m.V_B)),
    *trail((-0.9, 0, 0), 1.7, 0.3, tint(m.V_B, 190)), motes(m.V_A, 2, 0.3, 0.1),
], frames=LIFE)
# 5 The Cantor: a white-violet star that turns, with a veil of motes.
build('shot_violet_5', [
    node('star', life=30, count=None, every=29, texture=m.CROSS, billboard=4, spin=(10, 10), grow=((0.7, 0.7, 1), (0.8, 0.8, 1)), color=(255, 250, 255, 255)),
    node('star2', life=30, count=None, every=29, texture=m.CROSS, billboard=4, rotation=(0, 0, 45), spin=(-6, -6), scale=(0.5, 0.5, 1), color=tint(m.V_A, 220)),
    lasting('core', texture=m.GLOW, scale=(0.4, 0.4, 0.4), color=m.V_C),
    lasting('halo', texture=m.GLOW, scale=(1.2, 1.2, 1.2), color=tint(m.V_A, 120)),
    *trail((-0.8, 0, 0), 1.5, 0.22, tint(m.V_A, 170)), motes(m.V_C, 2, 0.28, 0.09),
], frames=LIFE)

# ---- weapons: the sample --------------------------------------------------------------------------------------------
# Cannon shell: a heavy dark round with a fire-orange glow and a drift of smoke.
build('wpn_cannon', [
    *both('shell', blend=1, texture=bast.SLUG, scale=(0.7, 0.34, 1), color=(70, 62, 58, 255)),
    lasting('glow', texture=m.GLOW, scale=(0.55, 0.55, 0.55), color=(255, 120, 30, 140)),
    node('smoke', life=18, count=None, every=2, texture=bast.SMOKE, billboard=4, position=(-0.5, 0, 0),
         velocity=((-0.004, 0.004), (0.004, 0.012), (-0.004, 0.004)), grow=((0.2, 0.2, 1), (0.6, 0.6, 1)), color=((120, 112, 104, 150), (60, 56, 52, 0))),
], frames=LIFE)

# Missile: a slim body, a white-hot flame behind it and a long grey plume.
build('wpn_missiles', [
    *both('body', blend=1, texture=bast.SLUG, scale=(0.62, 0.2, 1), color=(215, 218, 224, 255)),
    *both('flame', texture=m.STREAK, position=(-0.45, 0, 0), scale=(0.7, 0.2, 1), color=(255, 190, 90, 255)),
    lasting('glow', texture=m.GLOW, position=(-0.5, 0, 0), scale=(0.4, 0.4, 0.4), color=(255, 150, 50, 180)),
    node('plume', life=28, count=None, every=2, texture=bast.SMOKE, billboard=4, position=(-0.7, 0, 0),
         velocity=((-0.003, 0.003), (0.003, 0.01), (-0.004, 0.004)), grow=((0.18, 0.18, 1), (0.55, 0.55, 1)), color=((235, 235, 235, 160), (110, 110, 110, 0))),
], frames=LIFE)


# ---- explosions -----------------------------------------------------------------------------------------------------
def boom(name, size, hot, cool):
    """A flash, a fireball, a ring of dust racing out, sparks and a column of smoke. Plays once."""
    flat = (90, 0, 0)
    build(name, [
        node('flash', life=5, texture=m.GLOW, billboard=4, grow=((0.5 * size,) * 3, (2.6 * size,) * 3), color=((255, 255, 235, 255), (255, 200, 120, 0))),
        node('fire', life=(14, 22), count=6, texture=m.LICK, billboard=4, spread=0.3 * size, spin=(-6, 6),
             velocity=((-0.02, 0.02), (0.01, 0.05), (-0.02, 0.02)), grow=((0.5 * size, 0.5 * size, 1), (1.5 * size, 1.5 * size, 1)), color=(hot, cool)),
        node('ring', life=14, texture=m.RING, billboard=0, rotation=flat, grow=((0.4 * size,) * 3, (3.0 * size,) * 3), color=((255, 220, 160, 220), (160, 100, 50, 0))),
        node('sparks', life=(14, 30), count=22, blend=1, texture=m.SPARK, velocity=((-0.12, 0.12), (0.03, 0.17), (-0.12, 0.12)),
             accel=(0, -0.007, 0), scale=(0.1, 0.1, 1), color=((255, 210, 110, 255), (200, 60, 10, 0))),
        node('chunks', life=(20, 34), count=10, blend=1, texture=m.SPARK, velocity=((-0.07, 0.07), (0.05, 0.14), (-0.07, 0.07)), accel=(0, -0.008, 0),
             scale=(0.13, 0.13, 1), color=((90, 78, 66, 255), (40, 34, 30, 0))),
        node('ring2', life=18, delay=3, texture=m.RING, billboard=0, rotation=flat, grow=((0.3 * size,) * 3, (4.0 * size,) * 3), color=((255, 240, 220, 120), (200, 170, 130, 0))),
        node('scorch', life=50, blend=1, texture=m.GLOW, billboard=0, rotation=flat, position=(0, 0.03, 0), fade_out=30, scale=(1.5 * size, 1.5 * size, 1), color=(24, 20, 18, 170)),
        node('smoke', life=(34, 54), count=8, texture=bast.SMOKE, billboard=4, spread=0.35 * size, delay=4,
             velocity=((-0.008, 0.008), (0.015, 0.04), (-0.008, 0.008)), grow=((0.5 * size, 0.5 * size, 1), (1.7 * size, 1.7 * size, 1)), color=((70, 62, 56, 200), (40, 36, 34, 0))),
    ], frames=60)


boom('boom_small', 0.7, (255, 190, 80, 255), (200, 60, 10, 0))
boom('boom_large', 1.6, (255, 170, 60, 255), (180, 40, 5, 0))


# ---- the other weapons ----------------------------------------------------------------------------------------------
# Spans (lightning, beam) are drawn one unit long from where they are played, +x towards the target; the game stretches
# them to the real length.
def span(name, texture, width, color, forks=None, life=8):
    nodes = [
        node('a', life=life, texture=texture, billboard=4, rotation=(90, 0, 0), position=(0.5, 0, 0), scale=(1, width, 1), fade_out=3, color=color),
        node('b', life=life, texture=texture, billboard=4, position=(0.5, 0, 0), scale=(1, width, 1), fade_out=3, color=color),
    ]
    if forks:
        nodes += forks
    build(name, nodes, frames=24)


span('wpn_lightning', m.BOLT, 0.55, (190, 225, 255, 255), forks=[
    node('c', life=6, texture=m.BOLT, billboard=4, position=(0.5, 0.05, 0.05), scale=(0.9, 0.3, 1), delay=2, color=(120, 170, 255, 220)),
    node('flare', life=7, texture=m.GLOW, billboard=4, position=(0.02, 0, 0), grow=((0.3, 0.3, 1), (0.8, 0.8, 1)), color=((220, 240, 255, 255), (120, 170, 255, 0))),
    node('hit', life=8, texture=m.GLOW, billboard=4, position=(1.0, 0, 0), grow=((0.1, 0.1, 1), (0.1, 0.1, 1)), color=(200, 230, 255, 0)),
])
span('wpn_beam', m.STREAK, 0.5, (255, 255, 255, 255), forks=[
    node('c', life=10, texture=m.STREAK, billboard=4, rotation=(90, 0, 0), position=(0.5, 0, 0), scale=(1, 0.18, 1), color=(255, 245, 255, 255)),
    node('d', life=10, texture=m.STREAK, billboard=4, position=(0.5, 0, 0), scale=(1, 0.18, 1), color=(255, 245, 255, 255)),
    node('flare', life=9, texture=m.GLOW, billboard=4, position=(0.02, 0, 0), grow=((0.6, 0.6, 1), (1.2, 1.2, 1)), color=((255, 240, 255, 255), (150, 120, 255, 0))),
], life=10)

# Aura: a ring of pale light on the ground, breathing, with motes rising. Pale so that the game can tint it with the unit's colour.
build('wpn_aura', [
    node('ring', life=60, count=None, every=30, texture=m.RING, billboard=0, rotation=(-90, 0, 0), position=(0, 0.04, 0), grow=((0.88, 0.88, 1), (1.0, 1.0, 1)), fade_in=15, fade_out=30, color=(255, 255, 255, 200)),
    node('floor', life=60, count=None, every=30, texture=m.GLOW, billboard=0, rotation=(-90, 0, 0), position=(0, 0.03, 0), scale=(1.0, 1.0, 1), fade_in=15, fade_out=30, color=(255, 255, 255, 50)),
    node('motes', life=(30, 60), count=None, every=2, texture=m.SPARK, circle=(0.2, 0.95), blend=1, velocity=((-0.002, 0.002), (0.01, 0.02), (-0.002, 0.002)), scale=(0.06, 0.06, 1), color=((255, 255, 255, 220), (255, 255, 255, 0))),
], frames=60)

# Bomb: a dark charge that blinks red faster and faster, ticking.
build('wpn_bomb', [
    lasting('body', texture=m.GLOW, scale=(0.28, 0.28, 0.28), color=(40, 36, 34, 255)),
    node('blink', life=10, count=None, every=9, texture=m.GLOW, billboard=4, position=(0, 0.2, 0), grow=((0.1, 0.1, 1), (0.5, 0.5, 1)), color=((255, 60, 40, 255), (255, 40, 20, 0))),
    node('ring', life=30, count=None, every=29, texture=m.RING, billboard=0, rotation=(-90, 0, 0), position=(0, 0.04, 0), grow=((0.3, 0.3, 1), (1.0, 1.0, 1)), color=((255, 80, 50, 120), (255, 40, 20, 0))),
], frames=30)

# Drone: a small bright core with a glowing wake, for each blade.
build('wpn_drone', [
    lasting('core', texture=m.GLOW, scale=(0.22, 0.22, 0.22), color=(220, 255, 255, 255)),
    lasting('halo', texture=m.GLOW, scale=(0.5, 0.5, 0.5), color=(255, 255, 255, 120)),
    node('wake', life=(10, 16), count=None, every=1, blend=1, texture=m.SPARK, velocity=((-0.004, 0.004), (-0.004, 0.004), (-0.004, 0.004)), scale=(0.1, 0.1, 1), color=((255, 255, 255, 220), (255, 255, 255, 0))),
], frames=LIFE)

# Rocket strike: streaks falling out of the sky onto the target, then a ring where they land.
build('wpn_rockets', [
    node('fall', life=6, count=5, every=2, texture=m.STREAK, billboard=4, rotation=(0, 0, 90), spread=0.9, position=(0, 0, 0), velocity=(0, -0.9, 0),
         grow=((0.1, 2.0, 1), (0.1, 2.0, 1)), color=((255, 220, 150, 255), (255, 120, 40, 0))),
    node('mark', life=12, texture=m.RING, billboard=0, rotation=(-90, 0, 0), position=(0, 0.06, 0), grow=((2.4, 2.4, 1), (1.0, 1.0, 1)), color=((255, 90, 50, 220), (255, 90, 50, 0))),
], frames=24)
