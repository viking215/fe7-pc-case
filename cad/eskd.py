"""Лист ЕСКД в SVG: проекции тел, разрезы, размеры, таблицы, основная надпись (форма 1 и 2а по ГОСТ Р 2.104-2023)."""
import math, html
import cadquery as cq
from OCP.HLRBRep import HLRBRep_Algo, HLRBRep_HLRToShape
from OCP.HLRAlgo import HLRAlgo_Projector
from OCP.gp import gp_Ax2, gp_Pnt, gp_Dir
from OCP.BRepLib import BRepLib

MAIN, THIN = .7, .25
FMT = {'A1': (841, 594), 'A2': (594, 420), 'A3': (420, 297)}
num = lambda v: (f'{v:.2f}'.rstrip('0').rstrip('.') or '0').replace('.', ',').replace('-0', '0' if abs(v) < .005 else '-0')

def _real(e):
    """проекция иногда даёт рёбра нулевой длины - их пропускаем"""
    b = e.BoundingBox(.01); return max(b.xlen, b.ylen) > .01

def _poly(e):
    n = 2 if e.geomType() == 'LINE' else 25
    return [(p.x, p.y) for p in (e.positions([i / (n - 1) for i in range(n)]))]

def project(shape, n, u, hidden=False):
    a = HLRBRep_Algo(); a.Add(shape.wrapped)
    a.Projector(HLRAlgo_Projector(gp_Ax2(gp_Pnt(0, 0, 0), gp_Dir(*n), gp_Dir(*u)))); a.Update(); a.Hide()
    s = HLRBRep_HLRToShape(a); out = {'v': [], 'h': []}
    for k, fs in (('v', (s.VCompound, s.OutLineVCompound)), ('h', (s.HCompound, s.OutLineHCompound) if hidden else ())):
        for f in fs:
            c = f()
            if c is None or c.IsNull(): continue
            BRepLib.BuildCurves3d_s(c)
            out[k] += [_poly(e) for e in cq.Shape.cast(c).Edges() if _real(e)]
    return out

def section(shape, n, u, at):
    """разрез плоскостью (точка·n = at), смотрим против n; возвращает проекцию оставшейся части и контуры сечения"""
    N = cq.Vector(*n); U = cq.Vector(*u); V = N.cross(U); pl = cq.Plane(origin=N.multiply(at).toTuple(), xDir=u, normal=n)
    half = cq.Workplane(pl).rect(3000, 3000).extrude(-1500).val()
    keep = shape.intersect(half); face = cq.Workplane(pl).rect(3000, 3000).extrude(.0005).val().intersect(shape)
    r = project(keep, n, u); r['s'] = []
    for f in face.Faces():
        c = f.normalAt()
        if c.dot(N) < .9: continue
        for w in f.Wires():
            L = []
            for e in cq.Workplane(obj=w).vals()[0].Edges(): L.append([(p.dot(U), p.dot(V)) for p in e.positions([0, 1] if e.geomType() == 'LINE' else [i / 24 for i in range(25)])])
            r['s'] += L
    return r

def clip(P, x0, y0, x1, y1):
    out = []
    for p in P:
        for a, b in zip(p, p[1:]):
            t0, t1, dx, dy = 0, 1, b[0] - a[0], b[1] - a[1]; ok = True
            for q, d in ((a[0] - x0, -dx), (x1 - a[0], dx), (a[1] - y0, -dy), (y1 - a[1], dy)):
                if abs(d) < 1e-12: ok &= q >= 0
                if abs(d) >= 1e-12:
                    t = q / d
                    if d > 0: t1 = min(t1, t)
                    else: t0 = max(t0, t)
            if ok and t1 - t0 > 1e-9: out.append([(a[0] + t0 * dx, a[1] + t0 * dy), (a[0] + t1 * dx, a[1] + t1 * dy)])
    return out

class Sheet:
    def __init__(s, fmt, info, no=1, of=1):
        s.W, s.H = FMT[fmt]; s.fmt = fmt; s.o = []; s.i = info; s.no = no; s.of = of; s.boxes = []; s.views = []; s.tables = []; s.frame()
    def line(s, x0, y0, x1, y1, w=THIN, dash=''):
        s.o.append(f'<path d="M{x0:.3f} {y0:.3f}L{x1:.3f} {y1:.3f}" stroke-width="{w}"' + (f' stroke-dasharray="{dash}"' if dash else '') + '/>')
    def path(s, P, w, dash=''):
        if P: s.o.append('<path d="' + ''.join('M' + 'L'.join(f'{x:.3f} {y:.3f}' for x, y in p) for p in P) + f'" stroke-width="{w}"' + (f' stroke-dasharray="{dash}"' if dash else '') + '/>')
    def tw(s, t, h): return len(t) * h * .62
    def text(s, x, y, t, h=3.5, a='middle', rot=0, track=True):
        t = str(t); w = s.tw(t, h)
        if track:
            x0 = x - (w / 2 if a == 'middle' else w if a == 'end' else 0); b = (x0, y - h * .8, x0 + w, y) if not rot else (x - h * .8, y - (w / 2 if a == 'middle' else w if a == 'start' else 0), x, y + (w / 2 if a == 'middle' else 0 if a == 'start' else w))
            s.boxes.append((b, t))
        s.o.append(f'<text x="{x:.2f}" y="{y:.2f}" font-size="{h * 1.36:.2f}" text-anchor="{a}"' + (f' transform="rotate({rot} {x:.2f} {y:.2f})"' if rot else '') + '>' + html.escape(t).replace('з', f'<tspan font-size="{h * 1.02:.2f}">З</tspan>') + '</text>')
    def rect(s, x, y, w, h, lw=THIN): s.path([[(x, y), (x + w, y), (x + w, y + h), (x, y + h), (x, y)]], lw)
    def arrow(s, x, y, dx, dy, L=3.5):
        n = math.hypot(dx, dy); dx /= n; dy /= n; b = .55
        s.o.append(f'<path d="M{x:.3f} {y:.3f}L{x - dx * L - dy * b:.3f} {y - dy * L + dx * b:.3f}L{x - dx * L + dy * b:.3f} {y - dy * L - dx * b:.3f}Z" fill="#000" stroke="none"/>')
    def frame(s):
        W, H, i = s.W, s.H, s.i; s.rect(20, 5, W - 25, H - 10, MAIN)
        first = s.no == 1; h = 55 if first else 15; X, Y = W - 190, H - 5 - h; T = lambda *a, **k: s.text(*a, track=False, **k); s.rect(X, Y, 185, h, MAIN)
        cols = [0, 7, 17, 40, 55, 65]
        for c in cols[1:]: s.line(X + c, Y, X + c, Y + (25 if c in (7,) and first else h), MAIN)
        for r in range(1, h // 5): s.line(X, Y + 5 * r, X + 65, Y + 5 * r, MAIN if (r in (4, 5) if first else r == 2) else THIN)
        yh = Y + (25 if first else 15) - 1.3
        for a, b, t in zip(cols, cols[1:], ('Изм.', 'Лист', '№ докум.', 'Подп.', 'Дата')): T(X + (a + b) / 2, yh, t, 2.2 if b - a < 12 else 2.5)
        if first:
            s.line(X + 65, Y + 15, X + 185, Y + 15, MAIN); s.line(X + 135, Y + 15, X + 135, Y + 55, MAIN); s.line(X + 65, Y + 40, X + 185, Y + 40, MAIN)
            for y in (20, 35): s.line(X + 135, Y + y, X + 185, Y + y, MAIN)
            s.line(X + 150, Y + 15, X + 150, Y + 35, MAIN); s.line(X + 167, Y + 15, X + 167, Y + 35, MAIN); s.line(X + 155, Y + 35, X + 155, Y + 40, MAIN)
            for c in (140, 145): s.line(X + c, Y + 20, X + c, Y + 35, THIN)
            T(X + 125, Y + 10, i['code'], 6); T(X + 100, Y + 29, i['name'], 6 if len(i['name']) < 17 else 5); [T(X + 100, Y + 49 + (2.7 * (2 * j - 1) if len(L) > 1 else 0), t, 4 if len(t) < 28 else 3.5) for L in [i['mat'].split('\n')] for j, t in enumerate(L)]
            T(X + 142.5, Y + 18.7, 'Лит.', 2.5); T(X + 158.5, Y + 18.7, 'Масса', 2.5); T(X + 176, Y + 18.7, 'Масштаб', 2.5)
            T(X + 158.5, Y + 29, i['mass'], 4); T(X + 176, Y + 29, i['scale'], 4); T(X + 136, Y + 38.7, f'Лист  {s.no if s.of > 1 else ""}', 2.5, a='start'); T(X + 157, Y + 38.7, f'Листов  {s.of}', 2.5, a='start')
            for r, t in enumerate(('Разраб.', 'Пров.', 'Т. контр.', '', 'Н. контр.', 'Утв.')): T(X + 1, Y + 28.7 + 5 * r, t, 2.5, a='start')
        else:
            T(X + 120, Y + 9.5, i['code'], 6); s.line(X + 175, Y, X + 175, Y + 15, MAIN); s.line(X + 175, Y + 7, X + 185, Y + 7, MAIN); T(X + 180, Y + 5, 'Лист', 2.5); T(X + 180, Y + 12.5, s.no, 3.5)
        T(X + 90, H - 1.6, 'Копировал', 2.5); T(X + 160, H - 1.6, f'Формат  {s.fmt.replace("A", "А")}', 2.5)
        y = H - 5
        for t, d in (('Инв. № подл.', 25), ('Подп. и дата', 35), ('Взам. инв. №', 25), ('Инв. № дубл.', 25), ('Подп. и дата', 35)):
            y -= d; s.rect(8, y, 12, d, MAIN); s.line(13, y, 13, y + d, MAIN); T(11.8, y + d / 2, t, 2.5, rot=-90)
        if first:
            for t, y in (('Перв. примен.', 5), ('Справ. №', 65)): s.rect(8, y, 12, 60, MAIN); s.line(13, y, 13, y + 60, MAIN); T(11.8, y + 30, t, 2.5, rot=-90)
        s.rect(20, 5, 70, 14, MAIN); T(55, 9.4, i['code'], 5, rot=180)
    def rough(s, t):
        x, y = s.W - 40, 20; s.path([[(x, y - 5), (x + 2.9, y), (x + 9.2, y - 11), (x + 30, y - 11)]], .5); s.text(x + 9.5, y - 4, t, 5, a='start')
    def notes(s, L, h=3, step=5.2):
        y = s.H - 64 - (len(L) - 1) * step
        for t in L: s.text(s.W - 189, y, t, h, a='start'); y += step
    def table(s, x, y, cols, rows, title=None, rh=6, h=3):
        s.tables.append(rows)
        if title: s.text(x + sum(cols) / 2, y - 2.5, title, 4)
        for r, row in enumerate(rows):
            X = x; hh = rh
            for w, t in zip(cols, row): s.text(X + w / 2, y + r * rh + rh - 1.7, t, h); X += w
        for r in range(len(rows) + 1): s.line(x, y + r * rh, x + sum(cols), y + r * rh, MAIN if r in (0, 1, len(rows)) else THIN)
        X = x
        for w in [0] + cols: X += w; s.line(X, y, X, y + rh * len(rows), MAIN)
    def view(s, geo, ox, oy, k=1, crop=None, title=None, tpos=None, flip=False):
        v = View(s, ox, oy, k); v.name = title or tuple(round(q) for q in (ox, oy)); v.geo = geo['v'] + geo.get('s', []); s.views.append(v); g = {a: (clip(P, *crop) if crop else P) for a, P in geo.items()}
        m = lambda P: [[v.p(*q) for q in p] for p in P]
        s.path(m(g['v']), MAIN if k >= 1 else .5); s.path(m(g.get('h', [])), THIN, '3 1.2')
        if 's' in g:
            s.path(m(g['s']), MAIN); v.hatch(geo['s'], crop, flip=flip)
        if crop: v.crop = crop
        if title: q = v.p(*tpos); s.text(q[0], q[1], title, 5)
        return v
    def svg(s):
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{s.W}mm" height="{s.H}mm" viewBox="0 0 {s.W} {s.H}"><rect width="{s.W}" height="{s.H}" fill="#fff"/>'
                f'<g fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round">' + ''.join(q for q in s.o if not q.startswith('<text')) + '</g><g font-family="osifont" fill="#000" stroke="#fff" stroke-width="1" stroke-linejoin="round" paint-order="stroke">' + ''.join(q for q in s.o if q.startswith('<text')) + '</g></svg>')
    def overlaps(s):
        B = s.boxes; r = []
        for i in range(len(B)):
            (a, b, c, d), t = B[i]
            if a < 20.5 or b < 5 or c > s.W - 5 or d > s.H - 5 or (c > s.W - 190 and d > s.H - (60 if s.no == 1 else 20)): r.append(('за рамкой/на штампе', t, round(a), round(b)))
            for j in range(i):
                (e, f, g, h), u = B[j]
                if min(c, g) - max(a, e) > .4 and min(d, h) - max(b, f) > .4: r.append((t, u, round(a), round(b)))
        return r

class View:
    def __init__(v, s, ox, oy, k): v.s, v.ox, v.oy, v.k, v.chk = s, ox, oy, k, []
    def misses(v, extra=((), ())):
        """концы размеров, которые не лежат ни на вершине/очерке вида, ни на оси отверстия (extra)"""
        E = [{q[i] for p in v.geo for q in p} for i in (0, 1)]
        for i in (0, 1): E[i] |= set(extra[i])
        return [(v.name, 'xy'[i], c) for i, c in v.chk if min(abs(c - e) for e in E[i]) > .03]
    def p(v, x, y): return v.ox + x * v.k, v.oy - y * v.k
    def hatch(v, E, crop=None, step=3, flip=False):
        m = -1 if flip else 1; E = [((m * a[0], a[1]), (m * b[0], b[1])) for p in E for a, b in zip(p, p[1:])]
        if not E: return
        c = [(a[0] - a[1], b[0] - b[1], a[0] + a[1], b[0] + b[1]) for a, b in E]; st = step / v.k * math.sqrt(2); lo = min(min(q[:2]) for q in c); t = math.floor(lo / st) * st + .013; hi = max(max(q[:2]) for q in c); out = []
        while t < hi:
            X = sorted(p + (t - a) / (b - a) * (q - p) for a, b, p, q in c if (a <= t) != (b <= t))
            for g, h in zip(X[::2], X[1::2]):
                if h - g > .05: out.append([((g + t) / 2, (g - t) / 2), ((h + t) / 2, (h - t) / 2)])
            t += st
        out = [[(m * x, y) for x, y in p] for p in out]
        if crop: out = clip(out, *crop)
        v.s.path([[v.p(*q) for q in p] for p in out], THIN)
    def _dim(v, a, b, lev, vert, t, side, pre, suf):
        s = v.s; val = abs(b - a) / v.k; t = pre + (t or num(round(val, 2))) + suf; a, b = min(a, b), max(a, b); L = b - a; w = s.tw(t, 3.5)
        P = (lambda q: (lev, q)) if vert else (lambda q: (q, lev)); d = (lambda e: (0, e)) if vert else (lambda e: (e, 0)); sm = L < 9
        if sm:
            s.line(*P(a - 6), *P(b + 6)); s.arrow(*P(a), *d(1)); s.arrow(*P(b), *d(-1))
        else: s.line(*P(a), *P(b)); s.arrow(*P(a), *d(-1)); s.arrow(*P(b), *d(1))
        m = (a + b) / 2
        if L < w + (0 if not sm else 1):   # текст не влезает: выносим вдоль линии
            e = b if side > 0 else a; m = e + side * (6.5 + w / 2); s.line(*P(e), *P(e + side * (7 + w)))
        (s.text(lev - 1, m, t, rot=-90) if vert else s.text(m, lev - 1, t))
    def dh(v, x1, y1, x2, y2, at, t=None, side=1, pre='', suf=''):
        """горизонтальный размер; at — уровень в координатах вида"""
        v.chk += [(0, x1), (0, x2)]; a, b = v.p(x1, y1), v.p(x2, y2); L = v.p(0, at)[1]
        for q in (a, b):
            if abs(q[1] - L) > .1: s = 1 if L > q[1] else -1; v.s.line(q[0], q[1], q[0], L + 1.5 * s)
        v._dim(a[0], b[0], L, False, t, side, pre, suf)
    def dv(v, x1, y1, x2, y2, at, t=None, side=-1, pre='', suf=''):
        v.chk += [(1, y1), (1, y2)]; a, b = v.p(x1, y1), v.p(x2, y2); L = v.p(at, 0)[0]
        for q in (a, b):
            if abs(q[0] - L) > .1: s = 1 if L > q[0] else -1; v.s.line(q[0], q[1], L + 1.5 * s, q[1])
        v._dim(a[1], b[1], L, True, t, side, pre, suf)
    def lead(v, x, y, dx, dy, *T, dot=False):
        """выноска: от точки вида, сдвиг полки в мм листа (dy вверх)"""
        s = v.s; a = v.p(x, y); b = (a[0] + dx, a[1] - dy); w = max(s.tw(t, 3.5) for t in T) + 2; e = 1 if dx >= 0 else -1
        s.line(*a, *b); s.line(*b, b[0] + e * w, b[1]); 
        if dot: s.o.append(f'<circle cx="{a[0]:.2f}" cy="{a[1]:.2f}" r=".6" fill="#000"/>')
        else: s.arrow(*a, a[0] - b[0], a[1] - b[1])
        for t, yy in zip(T, (-1, 4.2, 9)): s.text(b[0] + e * w / 2, b[1] + yy, t)
    def mark(v, x, y, t, dx=4, dy=4):
        a = v.p(x, y); v.s.line(a[0], a[1], a[0] + dx * 1.25, a[1] - dy * 1.25); q = (a[0] + dx * 1.25, a[1] - dy * 1.25); v.s.o.append(f'<circle cx="{q[0]:.2f}" cy="{q[1]:.2f}" r="2.9" stroke-width="{THIN}" fill="#fff"/>'); v.s.text(q[0], q[1] + 1.25, t, 3.2)
    def cross(v, x, y, r, M=0):
        a = v.p(x, y)
        if M: q = M / 2 * v.k; v.s.o.append(f'<path d="M{a[0] + q * .17:.3f} {a[1] - q * .985:.3f}A{q} {q} 0 1 0 {a[0] + q * .985:.3f} {a[1] + q * .17:.3f}" stroke-width="{THIN}"/>')   # резьба по ГОСТ 2.311: 3/4 окружности
        r = r * v.k + 2; v.s.line(a[0] - r, a[1], a[0] + r, a[1]); v.s.line(a[0], a[1] - r, a[0], a[1] + r)
    def axis(v, x0, y0, x1, y1): v.s.line(*v.p(x0, y0), *v.p(x1, y1), THIN, '8 1.5 1 1.5')
    def cut(v, x0, y0, x1, y1, L, d):
        """след секущей плоскости, d — направление взгляда на листе (dx, dy вверх)"""
        for (a, b) in ((v.p(x0, y0), v.p(x1, y1)), (v.p(x1, y1), v.p(x0, y0))):
            n = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / n, (b[1] - a[1]) / n); v.s.line(a[0], a[1], a[0] + 8 * u[0], a[1] + 8 * u[1], 1)
            q = (a[0] + 2 * u[0], a[1] + 2 * u[1]); e = (q[0] + 9 * d[0], q[1] - 9 * d[1]); v.s.line(q[0], q[1], *e); v.s.arrow(*e, d[0], -d[1])
            v.s.text(q[0] + 4.5 * d[0] - u[0] * 4.5, q[1] - 4.5 * d[1] - u[1] * 4.5 + 1.8, L, 5)
    def look(v, x, y, d, L):
        """стрелка направления взгляда у вида"""
        a = v.p(x, y); b = (a[0] - 12 * d[0], a[1] + 12 * d[1]); v.s.line(*b, *a); v.s.arrow(*a, d[0], -d[1]); v.s.text((a[0] + b[0]) / 2 + (4 if d[1] else 0), (a[1] + b[1]) / 2 - (1.5 if d[0] else -1.5), L, 5)
