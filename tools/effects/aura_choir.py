"""The Null Choir's aura: a darkness pooled under the unit, motes of light rising round it, and a faint veil that
breathes. No marks on the ground. It loops until the game stops it.

Drawn in pale white so the game can tint it with the owner's colour. Sized for a singer (about 0.6 across the
middle, 1.5 tall); the game scales it up for the craft."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from efk import build, glow, node, noise, smooth, texture  # noqa: E402

rough = noise(13)


def veil(u, v):
    """A soft column of light, faint at its ends."""
    side = (1 - smooth(abs(u))) ** 2
    height = math.sin((1 - (v + 1) / 2) * math.pi) ** 0.7
    return side * height * (0.6 + 0.4 * rough(u * 0.5, v))


def mote(u, v):
    d = math.hypot(u, v)
    return (1 - smooth(d / 0.5)) ** 2 + 0.3 * (1 - smooth(d))


VEIL = texture('choir_veil.png', (32, 64), veil)
MOTE = texture('choir_mote.png', (16, 16), mote)
POOL = texture('soft_glow.png', (64, 64), glow)

FLAT = (-90, 0, 0)  # A sprite lies in x-y; this lays it on the ground.

# Two of each lasting piece overlap, one fading in as the other fades out, so the loop never shows a seam.
build('aura_choir', [
    node('pool', life=240, count=None, every=120, blend=1, texture=POOL, billboard=4, rotation=FLAT,
         position=(0, 0.02, 0), scale=(1.5, 1.5, 1), fade_in=120, fade_out=120, color=(40, 20, 60, 120)),
    node('motes', life=(70, 120), count=None, every=4, texture=MOTE, circle=(0.4, 0.75),
         velocity=((-0.002, 0.002), (0.005, 0.011), (-0.002, 0.002)), scale=(0.08, 0.08, 1),
         fade_in=20, fade_out=40, color=(255, 255, 255, 200)),
    node('veil', life=160, count=None, every=80, texture=VEIL, billboard=3, position=(0, 0.85, 0),
         scale=(1.3, 1.9, 1), fade_in=80, fade_out=80, color=(255, 255, 255, 60)),
], frames=240)
