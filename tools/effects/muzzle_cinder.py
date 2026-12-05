"""The Cinder slag rifle's muzzle flash: a white-hot core, a forked tongue of burning slag thrown forward, a star of
light, embers that arc and fall, and a puff of dark smoke that lingers. It fires along +x from the muzzle."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from efk import build, glow, node, noise, smooth, texture  # noqa: E402

rough = noise(7)


def tongue(u, v):
    """Thick at the muzzle (left), thinning to a ragged forked tip (right)."""
    t = (u + 1) / 2
    width = 0.95 * (1 - t) ** 0.65 * (0.75 + 0.5 * rough(u, v * 0.3))
    fork = 1 - 0.55 * smooth((t - 0.55) / 0.45) * (1 - smooth(abs(v) / 0.25))  # A notch splits the tip.
    edge = 1 - smooth((abs(v) - width * 0.55) / (width * 0.45 + 1e-3))
    return edge * fork * (1 - smooth((t - 0.85) / 0.15)) * (0.6 + 0.4 * (1 - t))


def star(u, v):
    """Five uneven spikes round a bright middle: the flash seen end on."""
    a, d = math.atan2(v, u), math.hypot(u, v)
    reach = 0.35 + 0.6 * max(0.0, math.cos(a * 2.5)) ** 6 * (0.7 + 0.3 * math.sin(a * 7))
    return (1 - smooth(d / reach)) * (1 - smooth(d))


def spark(u, v):
    d = math.hypot(u, v)
    return (1 - smooth(d / 0.6)) ** 2


def smoke(u, v):
    d = math.hypot(u, v) * (0.8 + 0.4 * rough(u * 0.7, v * 0.7))
    return (1 - smooth(d)) * (0.55 + 0.45 * rough(u, v))


GLOW = texture('soft_glow.png', (64, 64), glow)
TONGUE = texture('slag_tongue.png', (128, 64), tongue)
STAR = texture('flash_star.png', (64, 64), star)
SPARK = texture('spark.png', (16, 16), spark)
SMOKE = texture('smoke_puff.png', (64, 64), smoke)


build('muzzle_cinder', [
    # The fire is light added to the scene; only the embers and the smoke are painted on.
    node('core', life=4, texture=GLOW, grow=((0.28, 0.28, 0.28), (0.55, 0.55, 0.55)),
         color=((255, 210, 140, 255), (255, 90, 10, 0))),
    # The tongue as two crossed sheets, so it reads from any angle; its base sits on the muzzle.
    node('tongue', life=4, texture=TONGUE, billboard=4, position=(0.3, 0, 0),
         grow=((0.5, 0.2, 1), (0.75, 0.26, 1)), color=((255, 170, 60, 255), (200, 40, 0, 0))),
    node('tongue2', life=4, texture=TONGUE, billboard=4, position=(0.3, 0, 0), rotation=(90, 0, 0),
         grow=((0.5, 0.2, 1), (0.75, 0.26, 1)), color=((255, 170, 60, 255), (200, 40, 0, 0))),
    node('star', life=3, texture=STAR, spin=(0, 0), grow=((0.42, 0.42, 1), (0.6, 0.6, 1)),
         color=((255, 200, 120, 255), (255, 80, 10, 0))),
    node('embers', life=(12, 26), count=8, texture=SPARK, position=(0.05, 0, 0),
         velocity=((0.03, 0.08), (-0.01, 0.03), (-0.025, 0.025)), accel=(-0.001, -0.0025, 0),
         blend=1, scale=(0.07, 0.07, 1), color=((255, 190, 80, 255), (200, 50, 0, 0))),
    node('smoke', life=(32, 48), count=2, delay=2, blend=1, texture=SMOKE, position=(0.12, 0, 0),
         velocity=((0.004, 0.01), (0.006, 0.012), (-0.003, 0.003)), spin=(-1.2, 1.2),
         grow=((0.16, 0.16, 1), ((0.5, 0.7), (0.5, 0.7), 1)), color=((40, 34, 32, 190), (80, 74, 70, 0))),
], frames=50)
