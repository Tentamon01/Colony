"""The Cinder Tribunal's materials: worked iron, rust, brass, coal, and the glow of the furnaces."""
from common import mat


def palette():
    return (
        mat('iron', 0x6e625b), mat('plate', 0x857770), mat('dark', 0x2b2422, 0.4, 0.7), mat('steel', 0x77716d, 0.8, 0.4),
        mat('rust', 0x8a3b1c, 0.3, 0.8), mat('tread', 0x1d1918, 0.2, 0.9), mat('brass', 0xb08436, 0.9, 0.35),
        mat('hazard', 0xd49a1e, 0.2, 0.6), mat('accent', 0x2fb5a6, 0.3, 0.5), mat('coal', 0x231d1c, 0.1, 0.9),
        mat('glow_ember', 0xff6a1a), mat('glow_hot', 0xffc24a), mat('glow_lamp', 0xffa646), mat('soot', 0x120d0c, 0.2, 0.9),
        mat('glass', 0xe8e0c8, 0, 0.2),
    )
