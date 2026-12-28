"""Draws the ink pictures for the site's buttons: python3 ink.py <folder> writes four SVGs there.
Each is then saved as a PNG at 4 times its size (transparent, 64 colours) in public/assets/images/.

The line is modelled on Star's caption boxes and panel borders (A Fool's Errand, page 2): drawn along a
straight guide, so only its weight and its edge vary, with corners just softened and a few specks the ink
missed. Seeds are fixed, so the same drawing comes out each time."""
import sys
import numpy as np

INK = '#2b2b2b'


def noise(n, scale, rng):
    """Smooth looping noise with a spread of 1; scale is how long its waves are, in steps."""
    k = max(4, int(n / scale))
    f = np.fft.rfft(rng.normal(size=k))
    m = np.zeros(n // 2 + 1, complex)
    m[:min(len(f), n // 2 + 1)] = f[:n // 2 + 1]
    y = np.fft.irfft(m, n)
    y -= y.mean()
    return y / y.std()


def contour(x0, y0, x1, y1, r, step=.5):
    """A rectangle with rounded corners as points, with the direction outwards at each."""
    pts, out = [], []

    def line(a, b, n):
        m = max(2, int(np.hypot(b[0] - a[0], b[1] - a[1]) / step))
        for i in range(m):
            t = i / m
            pts.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
            out.append(n)

    def arc(cx, cy, a0, a1):
        m = max(3, int(r * 1.57 / step))
        for i in range(m):
            a = np.radians(a0 + (a1 - a0) * i / m)
            pts.append((cx + r * np.cos(a), cy + r * np.sin(a)))
            out.append((np.cos(a), np.sin(a)))

    line((x0 + r, y0), (x1 - r, y0), (0, -1)); arc(x1 - r, y0 + r, -90, 0)
    line((x1, y0 + r), (x1, y1 - r), (1, 0)); arc(x1 - r, y1 - r, 0, 90)
    line((x1 - r, y1), (x0 + r, y1), (0, 1)); arc(x0 + r, y1 - r, 90, 180)
    line((x0, y1 - r), (x0, y0 + r), (-1, 0)); arc(x0 + r, y0 + r, 180, 270)
    return np.array(pts), np.array(out)


def path(p):
    return 'M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in p) + 'Z'


def frame(w, h, seed, solid=False, t=1.95, m=.55, swell=.055, grain=.04):
    """An outline t thick, m in from the edge; or, when solid, the whole box filled in."""
    g = np.random.default_rng(seed)
    o, no = contour(m, m, w - m, h - m, 1.7)
    i, ni = contour(m + t, m + t, w - m - t, h - m - t, .4)
    do = t * swell * noise(len(o), 80, g) + t * grain * noise(len(o), 1.6, g)
    di = t * swell * noise(len(i), 80, g) + t * grain * noise(len(i), 1.6, g)
    o = o + no * np.clip(do, -.3 * t, .3 * t)[:, None]
    i = i + ni * np.clip(di, -.3 * t, .3 * t)[:, None]
    d = path(o) + ('' if solid else path(i))
    # Specks of bare paper.
    for _ in range(int(w * h * .016 if solid else 2 * (w + h) * t * .05)):
        r = abs(g.normal(.16, .09)) + .06
        if solid:
            x, y = g.uniform(m, w - m), g.uniform(m, h - m)
        else:
            u = g.uniform(0, 2 * (w + h))
            off = m + g.uniform(.12, .88) * t
            x, y = (u, off) if u < w else (w - off, u - w) if u < w + h else (u - w - h, h - off) if u < 2 * w + h else (off, u - 2 * w - h)
        long = r * g.uniform(1, 2.4)
        d += f'M{x - long:.2f} {y:.2f}L{x:.2f} {y - r:.2f}L{x + long:.2f} {y + r * .3:.2f}L{x:.2f} {y + r:.2f}Z'
    return f"<svg xmlns='http://www.w3.org/2000/svg' width='{w}' height='{h}' viewBox='0 0 {w} {h}'><path fill='{INK}' fill-rule='evenodd' d='{d}'/></svg>"


if __name__ == '__main__':
    for name, args in {
        'ink-frame': (200, 46, 11),
        'ink-frame-2': (200, 46, 18),
        'ink-frame-small': (46, 46, 12),
        'ink-fill': (120, 42, 13, True),
    }.items():
        with open(f'{sys.argv[1]}/{name}.svg', 'w') as f:
            f.write(frame(*args))
