

class noise:
    """Stand-in for mathutils.noise: smooth lumps a metre across, -1 to 1. Not Blender's own numbers, so rock looks a little different here."""
    @staticmethod
    def noise(p, **_):
        def at(i, j, k):
            n = (i * 374761393 + j * 668265263 + k * 2147483647) & 0xffffffff
            n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
            return ((n ^ (n >> 16)) & 0xffff) / 32767.5 - 1.0
        cell = [int(q // 1) for q in p]
        f = [q - c for q, c in zip(p, cell)]
        u = [t * t * (3 - 2 * t) for t in f]
        out = 0.0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1):
                    out += at(cell[0] + a, cell[1] + b, cell[2] + c) * (u[0] if a else 1 - u[0]) * (u[1] if b else 1 - u[1]) * (u[2] if c else 1 - u[2])
        return out
