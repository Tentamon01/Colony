"""Effects for buildings going up: a ring of dust kicked off the ground when work starts, and a burst of welding
sparks played again and again along the work deck."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from efk import build, glow, node, noise, smooth, texture  # noqa: E402

rough = noise(21)


def puff(u, v):
    d = math.hypot(u, v) * (0.8 + 0.4 * rough(u * 0.7, v * 0.7))
    return (1 - smooth(d)) * (0.55 + 0.45 * rough(u, v))


def spark(u, v):
    return (1 - smooth(math.hypot(u, v) / 0.6)) ** 2


DUST = texture('dust_puff.png', (64, 64), puff)
SPARK = texture('spark.png', (16, 16), spark)
GLOW = texture('soft_glow.png', (64, 64), glow)

# Sized for a footprint of radius 1; the game scales it by the building's.
build('build_dust', [
    node('ring', life=(50, 80), count=26, blend=1, texture=DUST, circle=(0.8, 1.2),
         velocity=((-0.008, 0.008), (0.002, 0.012), (-0.008, 0.008)), spin=(-1, 1),
         grow=(((0.3, 0.5), (0.3, 0.5), 1), ((0.9, 1.3), (0.9, 1.3), 1)), color=((170, 130, 100, 150), (170, 140, 115, 0))),
], frames=90)

build('weld_sparks', [
    node('flare', life=8, texture=GLOW, grow=((0.5, 0.5, 1), (1.1, 1.1, 1)), color=((190, 225, 255, 255), (80, 140, 255, 0))),
    node('sparks', life=(14, 28), count=18, texture=SPARK,
         velocity=((-0.035, 0.035), (0.0, 0.045), (-0.035, 0.035)), accel=(0, -0.004, 0),
         scale=(0.17, 0.17, 1), color=((255, 245, 200, 255), (255, 140, 40, 120))),
], frames=40)
