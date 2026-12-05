"""Power armour for infantry: layered plates over a dark undersuit, built from many small parts.

Every figure faces +X, stands on z = 0, about 1.55 to the top of the helmet. `k` widens the bulk.
A Kit says what each faction puts on it; the shapes underneath are shared so the three factions read as one world.
"""
import math

import bmesh
import bpy

from common import X, Y, ball, box, capsule, cyl, finish, group, pivot, ring, rod, sweep


def shell(material, r, length, loc, rot=(0, 0, 0), arc=(-60, 60), thick=0.025, taper=1.0, verts=24, bevel=0.006):
    """A curved plate: part of a tube, `arc` in degrees round its axis (local z, from +x), `taper` narrowing one end."""
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r * taper, depth=length, location=(0, 0, 0))
    o = bpy.context.object
    b = bmesh.new()
    b.from_mesh(o.data)
    bmesh.ops.delete(b, geom=[f for f in b.faces if len(f.verts) > 4], context='FACES')
    lo, hi = math.radians(arc[0]), math.radians(arc[1])
    drop = [v for v in b.verts if not (lo - 1e-3 <= math.atan2(v.co.y, v.co.x) <= hi + 1e-3)]
    bmesh.ops.delete(b, geom=drop, context='VERTS')
    b.to_mesh(o.data)
    b.free()
    o.location = loc
    o.rotation_euler = rot
    o.modifiers.new('solid', 'SOLIDIFY').thickness = thick
    return finish(o, material, bevel)


def dome(material, r, loc, scale=(1, 1, 1), rot=(0, 0, 0), cut=0.0, thick=0.02):
    """The top of a sphere, cut flat at height `cut` (in radii), as a shell."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=r, location=(0, 0, 0))
    o = bpy.context.object
    b = bmesh.new()
    b.from_mesh(o.data)
    bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.z < cut * r - 1e-4], context='VERTS')
    b.to_mesh(o.data)
    b.free()
    o.scale = scale
    o.location = loc
    o.rotation_euler = rot
    o.modifiers.new('solid', 'SOLIDIFY').thickness = thick
    return finish(o, material)


def rivets(material, points, r=0.014):
    for p in points:
        ball(material, r, p)


class Kit:
    """What a faction wears. Materials, then the choices that make it theirs."""

    def __init__(self, **kw):
        self.__dict__.update(kw)


def legs(kit, k):
    """Each leg two parts: the thigh turning at the hip (thighL/thighR), the shin and boot at the knee (shinL/shinR).
    Boot, greave, knee cop, thigh plates, a piston behind the calf."""
    P, D, S, T = kit.plate, kit.suit, kit.steel, kit.trim
    for side, s in (('L', 1), ('R', -1)):
        y = s * 0.15 * k
        group('shin' + side)
        pivot('shin' + side, (0.03, y, 0.44))
        # The undersuit: a dark flexible leg.
        capsule(D, 0.06 * k, (0.03, y, 0.42), (0, y, 0.15))
        # Boot: sole, shell, toe cap, heel, ankle ring and a strap.
        box(kit.dark, (0.36, 0.2 * k, 0.05), (0.05, y, 0.025), bevel=0.02)
        box(P, (0.3, 0.19 * k, 0.12), (0.03, y, 0.1), bevel=0.045, segments=3, taper=(0.8, 0.9))
        ball(P, 0.09 * k, (0.16, y, 0.08), (1.2, 1, 0.65))
        box(D, (0.08, 0.17 * k, 0.1), (-0.11, y, 0.09), bevel=0.02)
        ring(T, 0.075 * k, 0.015, (0.01, y, 0.17))
        box(kit.dark, (0.04, 0.2 * k, 0.03), (0.08, y, 0.13), bevel=0.008)
        for dx in (0.12, 0.2):
            for dy in (-0.07, 0.07):
                ball(S, 0.012, (dx, y + dy * k, 0.12))
        # Shin: a greave round the front, a second plate over it, two bands, the calf piston.
        shell(P, 0.085 * k, 0.26, (0.03, y, 0.3), arc=(-110, 110), taper=1.15, thick=0.03)
        shell(kit.plate2, 0.09 * k, 0.12, (0.045, y, 0.34), arc=(-50, 50), thick=0.02)
        for z in (0.22, 0.38):
            ring(T, 0.088 * k, 0.01, (0.03, y, z))
        cyl(S, 0.022, 0.22, (-0.07, y, 0.3), bevel=0)
        cyl(D, 0.032, 0.1, (-0.07, y, 0.36), bevel=0.006)
        rivets(S, [(0.115, y + d * k, z) for d in (-0.05, 0.05) for z in (0.26, 0.34)])
        # Knee: a joint drum, the cop over it, a fan plate.
        cyl(D, 0.06 * k, 0.16 * k, (0.03, y, 0.44), Y, bevel=0.01)
        ball(P, 0.085 * k, (0.08, y, 0.45), (0.9, 1.05, 1.05))
        ball(T, 0.02, (0.16, y, 0.45))
        # Thigh: a fan plate over the knee, a front cuisse, a side plate, a band, and the hip joint.
        group('thigh' + side)
        pivot('thigh' + side, (0, y, 0.72))
        capsule(D, 0.07 * k, (0, y, 0.7), (0.03, y, 0.42))
        shell(kit.plate2, 0.09 * k, 0.08, (0.04, y, 0.52), arc=(-60, 60), thick=0.02)
        shell(P, 0.09 * k, 0.24, (0.02, y, 0.6), arc=(-80, 80), taper=1.1, thick=0.03)
        shell(kit.plate2, 0.092 * k, 0.2, (0.0, y, 0.6), rot=(0, 0, s * math.pi / 2), arc=(-35, 35), thick=0.02)
        ring(T, 0.09 * k, 0.012, (0.02, y, 0.5))
        ball(D, 0.08 * k, (0, y, 0.7))


def waist(kit, k):
    """Belt with pouches and a buckle, tassets hanging over the hips: the 'hip' part, root of the body.
    The belly bands go with the torso, so it can bend over the belt."""
    group('hip')
    pivot('hip', (0, 0, 0.78))
    P, D, T = kit.plate, kit.suit, kit.trim
    box(D, (0.28 * k, 0.4 * k, 0.12), (0, 0, 0.74), bevel=0.05, segments=3)
    ring(kit.belt, 0.21 * k, 0.03, (0, 0, 0.8), )
    box(kit.belt, (0.36 * k, 0.46 * k, 0.06), (0, 0, 0.8), bevel=0.025)
    box(T, (0.05, 0.12, 0.08), (0.19 * k, 0, 0.8), bevel=0.012)
    ball(kit.glow if kit.buckle_glow else T, 0.022, (0.22 * k, 0, 0.8))
    for y, w in ((-0.15, 0.08), (-0.06, 0.06), (0.1, 0.09)):
        box(kit.pouch, (0.07, w, 0.1), (0.18 * k, y * k, 0.72), bevel=0.015)
        box(kit.pouch, (0.075, w + 0.005, 0.03), (0.185 * k, y * k, 0.775), bevel=0.006)
    cyl(kit.pouch, 0.04, 0.12, (-0.05, 0.22 * k, 0.7), bevel=0.01)
    cyl(kit.steel, 0.03, 0.1, (-0.12, -0.21 * k, 0.7), bevel=0.01)
    # Tassets: front and sides, each a curved plate tipped out.
    for a, w in ((0, 0.2), (65, 0.15), (-65, 0.15)):
        r = math.radians(a)
        shell(P, 0.23 * k, 0.16, (0, 0, 0.64), arc=(a - 22, a + 22), taper=1.18, thick=0.022)
        ball(T, 0.014, (math.cos(r) * 0.25 * k, math.sin(r) * 0.25 * k, 0.69))
    # The belly: three bands, each a little smaller.
    group('torso')
    pivot('torso', (0, 0, 0.84))
    for i, z in enumerate((0.86, 0.92, 0.98)):
        ring(D if i % 2 else P, (0.19 - i * 0.004) * k, 0.03, (0.01, 0, z))
    box(D, (0.3 * k, 0.4 * k, 0.16), (0, 0, 0.92), bevel=0.06, segments=3)


def torso(kit, k):
    """Chest plate with a ridge and two pectoral plates, a collar, the faction stripe, vents and rivets; a back plate."""
    group('torso')
    P, P2, T, S = kit.plate, kit.plate2, kit.trim, kit.steel
    box(P, (0.36 * k, 0.52 * k, 0.32), (0.0, 0, 1.12), bevel=0.1, segments=3, taper=(0.95, 1.08))
    for s in (-1, 1):
        box(P2, (0.08, 0.22 * k, 0.24), (0.17 * k, s * 0.12 * k, 1.13), rot=(0, 0.15, s * 0.25), bevel=0.03, segments=2)
        rivets(S, [(0.215 * k, s * 0.12 * k + s * d, z) for d in (-0.07, 0.07) for z in (1.04, 1.22)])
    box(P, (0.06, 0.06, 0.28), (0.21 * k, 0, 1.12), rot=(0, 0.12, 0), bevel=0.02)
    box(kit.accent, (0.025, 0.24 * k, 0.04), (0.205 * k, 0, 1.0), bevel=0.006)
    # Vents low on the chest: a grille, glowing for those who burn.
    for s in (-1, 1):
        box(kit.dark, (0.03, 0.09, 0.06), (0.19 * k, s * 0.17 * k, 0.98), bevel=0.008)
        for i in range(3):
            box(kit.glow if kit.vent_glow else S, (0.012, 0.07, 0.008), (0.205 * k, s * 0.17 * k, 0.96 + i * 0.02), bevel=0)
    # The collar: a heavy ring round the neck, with a raised back.
    ring(P2, 0.12, 0.035, (0.02, 0, 1.28))
    shell(P, 0.15, 0.12, (0.0, 0, 1.3), arc=(110, 250), thick=0.03, taper=1.1)
    box(P, (0.26 * k, 0.46 * k, 0.3), (-0.12 * k, 0, 1.1), bevel=0.08, segments=3)


def pauldrons(kit, k):
    """Big layered shoulders: an angular top plate tipped out, a raised edge, two lames under it, trim, rivets, a mark."""
    group('torso')
    for s in (-1, 1):
        y = s * 0.33 * k
        tilt = (s * 0.32, 0, 0)
        box(kit.plate, (0.3 * k, 0.2 * k, 0.07), (0.0, y * 1.04, 1.25), rot=tilt, bevel=0.03, segments=3, taper=(0.82, 0.8))
        box(kit.plate2, (0.26 * k, 0.04, 0.1), (0.0, y * 1.27, 1.2), rot=tilt, bevel=0.015)
        box(kit.trim, (0.31 * k, 0.012, 0.02), (0.0, y * 1.33, 1.15), rot=tilt, bevel=0.004)
        for i, z in enumerate((1.12, 1.05)):
            box(kit.plate2 if i else kit.plate, ((0.26 - i * 0.03) * k, 0.16 * k, 0.05), (0.0, y * (1.12 + i * 0.06), z), rot=(s * (0.5 + i * 0.12), 0, 0), bevel=0.018)
        box(kit.dark, (0.1, 0.1, 0.06), (0.0, y * 0.95, 1.2), bevel=0.02)
        rivets(kit.steel, [(dx * k, y * 1.04 + s * 0.02, 1.29) for dx in (-0.1, -0.03, 0.04, 0.11)])
        box(kit.accent, (0.16 * k, 0.012, 0.035), (0.0, y * 1.29, 1.22), rot=tilt, bevel=0.004)
        if kit.shoulder_spikes:
            for dx in (-0.07, 0.03):
                cyl(kit.dark, 0.022, 0.13, (dx * k, y * 1.15, 1.33), rot=(s * -0.45, 0, 0), top=0, verts=8, bevel=0)


def arm(kit, k, s, hand):
    """One arm from shoulder to `hand`: undersuit, upper plate, elbow cop and fan, vambrace, gauntlet with fingers."""
    P, P2, D, T = kit.plate, kit.plate2, kit.suit, kit.trim
    sh = (0.0, s * 0.33 * k, 1.12)
    el = (0.06, s * 0.33 * k, 0.9)
    capsule(D, 0.055 * k, sh, el)
    capsule(D, 0.05 * k, el, hand)
    cyl(P, 0.07 * k, 0.16, (0.02, s * 0.33 * k, 1.02), top=0.065 * k, bevel=0.01)
    ring(T, 0.07 * k, 0.01, (0.02, s * 0.33 * k, 0.95))
    ball(P, 0.065 * k, (0.08, s * 0.33 * k, 0.9), (1.1, 1, 1))
    ball(P2, 0.03, (0.13, s * 0.33 * k, 0.9))
    # The vambrace: a tapered plate tube from elbow to wrist, two bands, a cuff.
    a, b = el, hand
    mid = tuple((a[i] + b[i]) / 2 for i in range(3))
    d = [b[i] - a[i] for i in range(3)]
    length = math.sqrt(sum(v * v for v in d))
    o = rod(P, a, b, 0.065 * k, verts=14)
    o.scale = (1, 0.8, 1)  # Flatter side to side, like a real forearm.
    for t in (0.35, 0.7):
        ring(T, 0.06 * k, 0.009, tuple(a[i] + d[i] * t for i in range(3)), rot=(0, math.atan2(d[0], d[2]), 0))
    ring(P2, 0.058 * k, 0.016, tuple(a[i] + d[i] * 0.88 for i in range(3)), rot=(0, math.atan2(d[0], d[2]), 0))
    # Gauntlet: a back plate, four curled fingers and a thumb.
    box(kit.dark, (0.09, 0.08, 0.07), hand, bevel=0.02)
    box(P, (0.07, 0.085, 0.03), (hand[0], hand[1], hand[2] + 0.035), bevel=0.01)
    for i in range(4):
        fy = hand[1] + (i - 1.5) * 0.018
        capsule(kit.dark, 0.011, (hand[0] + 0.04, fy, hand[2]), (hand[0] + 0.06, fy, hand[2] - 0.035))
    capsule(kit.dark, 0.012, (hand[0] + 0.02, hand[1] + s * 0.045, hand[2]), (hand[0] + 0.05, hand[1] + s * 0.04, hand[2] + 0.02))
    return length, mid
