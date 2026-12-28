"""Draws the ink pictures for the site's buttons, text boxes and tags: python3 ink.py <folder> writes
their SVGs there. Each is then saved as a PNG at 4 times its size (transparent, 64 colours) in src/styles/ink/.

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


def line(n, seed, colour=INK, dash=None, alpha=1, t=1.95, m=.1, corner=8, swell=.045, grain=.028):
    """The line for everything else: a square outline whose sides, between the corners, join end to end, so the
    browser repeats them along a long side instead of stretching them. It's drawn for a 2 px border, and grows
    with the border's width: at 3 px it's a panel border. dash is the length of each dash and each gap."""
    g = np.random.default_rng(seed)
    step, span = .25, n - 2 * corner
    k = int(span / step)
    wave = min(90, k / 5)
    # Each side's outer and inner edge, the same at both ends of its middle.
    sides = [[t * swell * noise(k, wave, g) + t * grain * noise(k, 2.6, g) for _ in range(2)] for _ in range(4)]
    d = ''

    def at(i, which, u):
        return np.clip(sides[i][which][int(round((u - corner) / step)) % k], -.25 * t, .25 * t)

    def place(i, u, off):
        return ((u, off), (n - off, u), (n - u, n - off), (off, n - u))[i]

    if dash:
        for i in range(4):
            # Dashes sit in the middle of their share of the side, so none crosses a join.
            for c in np.arange(corner + dash, n - corner, 2 * dash):
                us = np.arange(c - dash / 2, c + dash / 2 + step / 2, step)
                d += path([place(i, u, m - at(i, 0, u)) for u in us] + [place(i, u, m + t + at(i, 1, u)) for u in us[::-1]])
        for i in range(4):
            a, b = m, m + t
            d += path([place(i, a + .5, a), place(i, corner - 1, a), place(i, corner - 1.2, b), place(i, b, b), place(i, a, b)])
            d += path([place(i, n - a - .5, a), place(i, n - corner + 1, a), place(i, n - corner + 1.2, b), place(i, n - b, b)])
    else:
        for which, inset, r, sign in ((0, m, 1.3, -1), (1, m + t, .4, 1)):
            d += path([place(i, u, inset + sign * at(i, which, u)) for i in range(4)
                       for u in np.arange(inset + r, n - inset - r + step / 2, step)])
        for i in range(4):
            for _ in range(int(span * t * .05)):
                u, off, r = g.uniform(corner + 1, n - corner - 1), m + g.uniform(.12, .88) * t, abs(g.normal(.13, .07)) + .05
                x, y = place(i, u, off)
                long = r * g.uniform(1, 2.4)
                d += f'M{x - long:.2f} {y:.2f}L{x:.2f} {y - r:.2f}L{x + long:.2f} {y + r * .3:.2f}L{x:.2f} {y + r:.2f}Z'
    rule = 'nonzero' if dash else 'evenodd'
    return f"<svg xmlns='http://www.w3.org/2000/svg' width='{n}' height='{n}' viewBox='0 0 {n} {n}'><path fill='{colour}' fill-opacity='{alpha}' fill-rule='{rule}' d='{d}'/></svg>"


if __name__ == '__main__':
    for name, args in {
        'ink-frame': (200, 46, 11),
        'ink-frame-2': (200, 46, 18),
        'ink-frame-small': (46, 46, 12),
        'ink-fill': (120, 42, 13, True),
    }.items():
        with open(f'{sys.argv[1]}/{name}.svg', 'w') as f:
            f.write(frame(*args))
    for name, args in {
        'ink-line': (120, 21),
        'ink-line-red': (120, 21, '#a3182a'),
        'ink-line-beige': (120, 21, '#f5f1e8'),
        'ink-line-faint': (120, 21, INK, None, .35),
        'ink-line-beige-faint': (120, 21, '#f5f1e8', None, .3),
        'ink-dash': (56, 22, INK, 5, .45),
        'ink-dash-beige': (56, 22, '#f5f1e8', 5, .5),
        'ink-dash-purple': (56, 22, '#4a4063', 5),
    }.items():
        with open(f'{sys.argv[1]}/{name}.svg', 'w') as f:
            f.write(line(*args))
