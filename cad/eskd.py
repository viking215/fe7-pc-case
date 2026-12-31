"""Лист ЕСКД в SVG: проекции тел, разрезы, размеры, таблицы, основная надпись (формы 1 и 2а по ГОСТ Р 2.104-2023).
Оформление - ГОСТ 2.303 (линии), 2.304 (шрифт 2,5; 3,5; 5; 7), 2.305 (виды и разрезы), 2.306 (штриховка), 2.307 (размеры), 2.311 (резьба), 2.316 (надписи и таблицы).
Отклонение в надписи пишут в фигурных скобках: 46{+0,05} - мелко вверху, 287,9{-0,1} - мелко внизу, 5{+0,1|-0,2} - столбиком; на английском листе рядом с одиночным отклонением стоит и второе, 0."""
import copy, math, html, os, re
from collections import namedtuple
import numpy as np
import cadquery as cq
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from OCP.HLRBRep import HLRBRep_Algo, HLRBRep_HLRToShape
from OCP.HLRAlgo import HLRAlgo_Projector
from OCP.gp import gp_Ax2, gp_Pnt, gp_Dir
from OCP.BRepLib import BRepLib

MAIN, THIN = .7, .25                                              # на А1 тонкая 0,3: тоньше нельзя (ГОСТ 2.303, табл. 2), см. Sheet.path
REV = ('2', 'Все', '31.12.26')                                    # строка изменения в штампе (ГОСТ Р 2.503): номер, «Все» - выпущены новые листы, дата; None - изменений не было
FMT = {'A1': (841, 594), 'A2': (594, 420), 'A3': (420, 297)}
num = lambda v: (f'{v:.2f}'.rstrip('0').rstrip('.') or '0').replace('.', ',').replace('-0', '0' if abs(v) < .005 else '-0')

# ---- шрифт: osifont, в нём строчная «з» крупнее остальных строчных, нет «ё» и многоточия
FONT = TTFont(os.path.dirname(os.path.abspath(__file__)) + '/osifont.ttf')
def _font():
    c, g = FONT.getBestCmap(), FONT.getGlyphSet()
    def put(name, parts, adv):
        p = TTGlyphPen(g); [g[src].draw(TransformPen(p, m)) for src, m in parts]; FONT['glyf'][name] = p.glyph(); FONT['hmtx'][name] = (adv, FONT['glyf'][name].xMin if hasattr(FONT['glyf'][name], 'xMin') else 0)
    dot = c[ord('.')]; w = FONT['hmtx'][dot][0]; k, e = .67, 23    # «з» - прописная, уменьшенная в k раз, контур раздвинут на e: штрих и высота как у соседних букв
    z = copy.deepcopy(FONT['glyf'][c[ord('З')]]); q = [(x * k, y * k, f) for (x, y), f in zip(z.coordinates, z.flags)]; q = [a for a, b in zip(q, q[-1:] + q) if a[:2] != b[:2]]; n = len(q)
    N = [(-(b[1] - a[1]) / math.dist(a[:2], b[:2]), (b[0] - a[0]) / math.dist(a[:2], b[:2])) for a, b in zip(q, q[1:] + q[:1])]      # нормали сторон наружу; вершины сдвигаются на пересечение раздвинутых сторон
    q = [(x + e * (u[0] + v[0]) / (1 + u[0] * v[0] + u[1] * v[1]), y + e * (u[1] + v[1]) / (1 + u[0] * v[0] + u[1] * v[1]), f) for (x, y, f), u, v in zip(q, N[-1:] + N, N)]; l, b = min(p[0] for p in q), min(p[1] for p in q)
    z.coordinates = GlyphCoordinates([(round(x - l + 100), round(y - b)) for x, y, f in q]); z.flags = bytearray(f & 1 for *_, f in q); z.endPtsOfContours = [n - 1]; z.recalcBounds(FONT['glyf']); FONT['glyf'][c[ord('з')]] = z; FONT['hmtx'][c[ord('з')]] = (z.xMax + 100, 100)
    put('ellipsis', [(dot, (1, 0, 0, 1, i * w, 0)) for i in range(3)], 3 * w)
    for t in FONT['cmap'].tables:
        if t.isUnicode(): t.cmap[0x2026] = 'ellipsis'; t.cmap[ord('ё')], t.cmap[ord('Ё')] = c[ord('ë')], c[ord('Ë')]
_font()
_ADV = {c: FONT['hmtx'][n][0] / FONT['head'].unitsPerEm for c, n in FONT.getBestCmap().items()}
GAP = 1.4                                                         # просвет от линии до низа букв
EM = 1.355                                                        # кегль, при котором высота прописной буквы равна 1
SMALL = {7: 5, 5: 3.5, 3.5: 2.5, 2.5: 2.5}                        # отклонения - на ступень мельче
def runs(t):
    """куски надписи: (строка, 0), (отклонение, 1 вверху или -1 внизу), ((верхнее, нижнее), 2) столбиком"""
    return [((q[1:-1], 1 if q[1] == '+' else -1) if '|' not in q else (tuple(q[1:-1].split('|')), 2)) if q[0] == '{' else (q, 0) for q in re.findall(r'\{[^}]*\}|[^{]+', t)]
adv = lambda q, h: sum(_ADV.get(ord(c), .5) for c in q) * EM * h
low = lambda t: '{-' in t or '|' in t                              # отклонение спускается ниже строки: надпись над линией поднимается
def pile(q, h):
    """столбик отклонений: (сдвиг, строка) для верхней и нижней; 0 стоит под цифрой, а не под знаком"""
    e = max(adv(u[0], SMALL[h]) if u[0] in '+-±' else 0 for u in q); return [(0 if u[0] in '+-±' else e, u) for u in q]
def wide(t, h): return sum(adv(q, h) if not up else (max(e + adv(u, SMALL[h]) for e, u in pile(q, h)) if up == 2 else adv(q, SMALL[h])) + .25 * h for q, up in runs(t))
Text = namedtuple('Text', 'x y t h a rot track')
TR = [None]                                                       # сюда en.english() ставит перевод: английский лист собирается заново, полки и ячейки считаются под его надписи
loc = lambda t: TR[0](str(t)) if TR[0] else str(t)

def _real(e):
    """проекция иногда даёт рёбра нулевой длины - их пропускаем"""
    b = e.BoundingBox(.01); return max(b.xlen, b.ylen) > .01

def _poly(e):
    g = e.geomType(); n = 2 if g == 'LINE' else 49 if g != 'CIRCLE' else 1 + max(8, 4 * math.ceil(e.Length() / e.radius() / (2 * math.pi) * 24 - .01))      # окружность - 96 отрезков: крайние точки по осям попадают в вершины
    return [(p.x, p.y) for p in (e.positions([i / (n - 1) for i in range(n)]))]

def project(shape, n, u, hidden=False):
    """видимые рёбра и очерки; плавные переходы не рисуются (ГОСТ 2.305, 9.5): у тел прямо из кода гладкие рёбра не помечены, помечаем здесь"""
    BRepLib.EncodeRegularity_s(shape.wrapped, 1e-3); a = HLRBRep_Algo(); a.Add(shape.wrapped)
    a.Projector(HLRAlgo_Projector(gp_Ax2(gp_Pnt(0, 0, 0), gp_Dir(*n), gp_Dir(*u)))); a.Update(); a.Hide()
    s = HLRBRep_HLRToShape(a); out = {'v': [], 'h': [], 'ax': (n, u)}
    for k, fs in (('v', (s.VCompound, s.OutLineVCompound)), ('h', (s.HCompound, s.OutLineHCompound) if hidden else ())):
        for f in fs:
            c = f()
            if c is None or c.IsNull(): continue
            BRepLib.BuildCurves3d_s(c)
            out[k] += [_poly(e) for e in cq.Shape.cast(c).Edges() if _real(e)]
    return out

def plain(shape, n, u, h=2, L=4, w=1.4):
    """проекция для мелкого наглядного изображения: без линий, которые слились бы с соседними (ГОСТ 2.303, 6; ГОСТ 2.305, 9.7), - дальних кромок уступов, стенок и фасок мельче h и дна отверстий, видного полоской уже w.
    Где контур от этого порвался, короткая линия (до L) возвращается; оставшиеся короткие обрывки убираются"""
    N, U = (np.array(q, float) / np.linalg.norm(q) for q in (n, u)); V = np.cross(N, U); E = shape.Edges(); key = {e.hashCode(): i for i, e in enumerate(E)}; far = set()
    def box(s): b = s.BoundingBox(1e-3); return np.array([b.xmin, b.ymin, b.zmin, b.xmax, b.ymax, b.zmax])
    B = [box(e) for e in E]
    for f in shape.Faces():
        b = box(f); m = f.normalAt().toTuple() if f.geomType() == 'PLANE' else (0, 0, 0)
        for i in range(3):
            t = b[i + 3] - b[i]; c = b[i] if N[i] > 0 else b[i + 3]
            if not .02 < t < h or abs(m[i]) > .1: continue
            for j in (key[e.hashCode()] for e in f.Edges()):       # дальние кромки узкой грани и сами её короткие стороны
                q = B[j]
                if max(abs(q[i] - c), abs(q[i + 3] - c)) < .01 or abs(q[i + 3] - q[i] - t) < .01 and max(q[k + 3] - q[k] for k in range(3) if k != i) < .01: far.add(j)
    O = [(j, np.array(e.arcCenter().toTuple()), np.array(e.normal().toTuple()), e.radius()) for j, e in enumerate(E) if e.geomType() == 'CIRCLE']
    def merges(p, q):                                                # окружность p сливается с соосной q, которая ближе к смотрящему: видна полоской уже w или почти касается её
        (_, c, a, r), (_, d, b, R) = p, q; m = d - c; s = math.hypot(np.dot(m, U), np.dot(m, V))
        return abs(np.dot(a, b)) > .999 and np.linalg.norm(np.cross(m, a)) < .01 and np.dot(m, N) > .01 and (s < w or r < R - .01 < 6 and (R - r) * abs(np.dot(a, N)) - s < w)
    gone = {p[0] for p in O for q in O if merges(p, q)}
    C = [np.array([(np.dot(p.toTuple(), U), np.dot(p.toTuple(), V)) for p in e.positions(np.linspace(0, 1, 2 if e.geomType() == 'LINE' else 65))]) for e in E]
    A = np.vstack([c[:-1] for c in C]); D = np.vstack([c[1:] for c in C]) - A; own = np.concatenate([[j] * (len(c) - 1) for j, c in enumerate(C)]); keep, cut, arc = [], [], set()
    def near(p, a, d): t = np.clip(((p[:, None] - a) * d).sum(2) / np.maximum((d ** 2).sum(1), 1e-12), 0, 1); return np.hypot(*np.moveaxis(a + t[..., None] * d - p[:, None], 2, 0))      # расстояния от точек p до отрезков a…a+d
    for p in project(shape, n, u)['v']:                              # какому ребру принадлежит линия проекции
        r = near(np.array([((1 - t) * a[0] + t * b[0], (1 - t) * a[1] + t * b[1]) for a, b in ((p[0], p[1]), (p[len(p) // 2 - 1], p[len(p) // 2]), (p[-2], p[-1])) for t in (.25, .5, .75)]), A, D) < .03
        on = [j for j in set(own[r.any(0)]) if r[:, own == j].any(1).all()]
        if not on or any(j not in far | gone for j in on): keep.append(p)
        elif not all(j in gone for j in on): cut.append(p)
        elif not any(E[j].IsClosed() for j in on): cut.append(p); arc.add(id(p))      # дуга угла, а не дно отверстия: её можно вернуть
    P0 = {e.hashCode(): j for j, e in enumerate(E)}; of = {}         # в узких отверстиях и прорезях (до 6,5) - только их собственные стенки
    for f in shape.Faces():
        for e in f.Edges(): of.setdefault(e.hashCode(), []).append(f)
    for f in shape.Faces():
        if f.geomType() != 'PLANE' or np.dot(f.normalAt().toTuple(), N) < .1: continue
        for q in f.innerWires():
            m = np.array(f.normalAt().toTuple()); i = int(np.argmax(np.abs(m))); b = box(q); lev = np.dot(f.Center().toTuple(), m); mine = {P0[e.hashCode()] for r in q.Edges() for x in of[r.hashCode()] if x.hashCode() != f.hashCode() for e in x.Edges()}
            if min(b[k + 3] - b[k] for k in range(3) if k != i) > 6.5: continue
            R = np.array([(np.dot(p.toTuple(), U), np.dot(p.toTuple(), V)) for p in cq.Wire.positions(q, np.linspace(0, 1, 121)[:-1])]); T = np.roll(R, -1, 0)
            def inside(m): return bool((((R[:, 1] > m[1]) != (T[:, 1] > m[1])) & (m[0] < (T[:, 0] - R[:, 0]) * (m[1] - R[:, 1]) / np.where(T[:, 1] == R[:, 1], 1e-12, T[:, 1] - R[:, 1]) + R[:, 0])).sum() % 2) and near(np.array([m]), R, T - R).min() > .06
            def alien(p):
                z = np.array(p); s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(z, axis=0).T))]); w3 = np.array([[np.interp(x * s[-1], s, z[:, k]) for k in (0, 1)] for x in (.4, .5, .6)])
                if not all(inside(x) for x in w3): return False
                on = [j for j in set(own[(near(w3, A, D) < .03).any(0)]) if (near(w3, A[own == j], D[own == j]).min(1) < .03).all()]
                return bool(on) and not any(j in mine or max(np.dot(x.toTuple(), m) for x in E[j].positions([0, .5, 1])) > lev + .01 for j in on)
            keep, cut = ([p for p in L0 if not alien(p)] for L0 in (keep, cut))
    size = lambda p: sum(math.dist(a, b) for a, b in zip(p, p[1:]))
    def free(p, R):                                                  # концы линии p, которых не касается ни одна другая из R
        a = np.vstack([np.array(q[:-1]) for q in R if q is not p]); b = np.vstack([np.array(q[1:]) for q in R if q is not p]); return [e for e, x in zip((p[0], p[-1]), near(np.array([p[0], p[-1]]), a, b - a).min(1)) if x > .05]
    while True:
        F = [e for p in keep for e in free(p, keep)]; add = [c for c in cut if size(c) < L and not free(c, keep + (cut if id(c) in arc else [])) and any(min(math.dist(e, c[0]), math.dist(e, c[-1])) < .05 for e in F)]
        if not add: break
        keep += add; cut = [c for c in cut if not any(c is a for a in add)]
    while True:
        bad = [p for p in keep if size(p) < L and math.dist(p[0], p[-1]) > .05 and free(p, keep)]
        if not bad: return dict(v=keep)
        keep = [p for p in keep if not any(p is b for b in bad)]

def outline(face, N, U):
    """контуры сечения по тонкому срезу: линии каждого контура в координатах вида"""
    V = N.cross(U); return [[(p.dot(U), p.dot(V)) for p in e.positions([0, 1] if e.geomType() == 'LINE' else [i / 24 for i in range(25)])] for f in face.Faces() if f.normalAt().dot(N) > .9 for w in f.Wires() for e in w.Edges()]

def steps(shape, n, u, S):
    """ступенчатый разрез: S = [(от, до, уровень), …] - по горизонтали вида от и до своя плоскость; следы ступеней не рисуются (ключ skip), контуры сечения для штриховки остаются замкнутыми"""
    N = cq.Vector(*n); U = cq.Vector(*u); keep = None; r = {'v': [], 'h': [], 's': [], 'ax': (n, u), 'skip': [q[1] for q in S[:-1]]}
    for a, b, at in S:
        slab = lambda h: cq.Workplane(cq.Plane(origin=(N.multiply(at) + U.multiply((a + b) / 2)).toTuple(), xDir=u, normal=n)).rect(b - a, 3000).extrude(h).val()
        k = shape.intersect(slab(-1500)); keep = k if keep is None else keep.fuse(k).clean(); r['s'] += outline(slab(.0005).intersect(shape), N, U)
    r['v'] = [p for p in project(keep, n, u)['v'] if not any(all(abs(q[0] - x) < 1e-3 for q in p) for x in r['skip'])]; return r

def section(shape, n, u, at):
    """разрез плоскостью (точка·n = at), смотрим против n; возвращает проекцию оставшейся части и контуры сечения. at списком - ступенчатый разрез, см. steps()"""
    if isinstance(at, (list, tuple)): return steps(shape, n, u, at)
    N = cq.Vector(*n); U = cq.Vector(*u); pl = cq.Plane(origin=N.multiply(at).toTuple(), xDir=u, normal=n)
    half = cq.Workplane(pl).rect(3000, 3000).extrude(-1500).val()
    keep = shape.intersect(half); face = cq.Workplane(pl).rect(3000, 3000).extrude(.0005).val().intersect(shape)
    r = project(keep, n, u); r['s'] = outline(face, N, U); return r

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

def _shear(P, i, c, sg, a, b, n, h):
    """отрезает линии волной: сторона c по оси i, материал с той стороны, куда смотрит sg; волна между a и b, n периодов, высота h"""
    A = lambda t: h * math.sin(2 * math.pi * n * (t - a) / (b - a)) if min(a, b) < t < max(a, b) else 0
    f = lambda q: sg * (q[i] - c - A(q[1 - i])); out = []
    for p in P:
        cur = []
        for u, w in zip(p, p[1:]):
            at = lambda t: (u[0] + t * (w[0] - u[0]), u[1] + t * (w[1] - u[1])); d = w[i] - u[i]; H = abs(h) * 1.01; T = [0, 1]
            if min(u[i], w[i]) <= c + H and max(u[i], w[i]) >= c - H:   # отрезок проходит через полосу волны: ищем в ней точки пересечения
                r = sorted((min(1, max(0, (c + e * H - u[i]) / d)) for e in (-1, 1))) if abs(d) > 1e-9 else [0, 1]; T = sorted({0, 1, *(r[0] + (r[1] - r[0]) * j / 40 for j in range(41))})
            for t0, t1 in zip(T, T[1:]):
                q0, q1 = at(t0), at(t1); g0, g1 = f(q0) >= -1e-9, f(q1) >= -1e-9
                if g0 != g1:
                    lo, hi = t0, t1
                    for _ in range(40): m = (lo + hi) / 2; lo, hi = (m, hi) if (f(at(m)) >= -1e-9) == g0 else (lo, m)
                    x = at((lo + hi) / 2)
                    if g0: out.append((cur or [q0]) + [x]); cur = []
                    else: cur = [x, q1]
                elif g0: cur = (cur or [q0]) + [q1]
        if len(cur) > 1: out.append(cur)
    return [p for p in out if max(math.dist(p[0], q) for q in p) > 1e-6]

def wave(x0, y0, x1, y1, amp=.7, per=9):
    """линия обрыва: сплошная волнистая"""
    L = math.hypot(x1 - x0, y1 - y0); u = ((x1 - x0) / L, (y1 - y0) / L); n = max(1, round(L / per)); N = 14 * n
    return [(x0 + u[0] * L * i / N - u[1] * amp * math.sin(2 * math.pi * n * i / N), y0 + u[1] * L * i / N + u[0] * amp * math.sin(2 * math.pi * n * i / N)) for i in range(N + 1)]

def dashes(L, dots=1):
    """штрихпунктир на длину L, мм: начинается и кончается штрихом, посередине тоже штрих (ГОСТ 2.303); короче 14 мм - сплошная"""
    if L < 14: return ''
    g = 1.5 + 2.5 * dots; m = 12 if L < 120 else 19; n = 2 * max(1, round((L - 8) / 2 / (m + g - 4))); d = (L - g * n) / (n + 1); return f'{d:.3f} 1.5' + ' 1 1.5' * dots

class Sheet:
    def __init__(s, fmt, info, no=1, of=1):
        s.W, s.H = FMT[fmt]; s.fmt = fmt; s.o = []; s.i = info; s.no = no; s.of = of; s.seg = []; s.dims = []; s.leads = []; s.notes_at = []; s.views = []; s.tables = []; s.angles = []; s.blank = []; s.plastic = 'ASA' in info['mat']; s.frame()
    # ---- линии; kind нужен проверке: main - контур, thin - размерные, выносные, выноски, axis и hatch под надписью прерываются
    def line(s, x0, y0, x1, y1, w=THIN, dash='', kind=None): s.path([[(x0, y0), (x1, y1)]], w, dash, kind)
    def path(s, P, w, dash='', kind=None):
        if not P: return
        w = .3 if w == THIN and s.fmt == 'A1' else w; kind = kind or ('main' if w >= .5 else 'axis' if dash else 'thin'); s.seg += [(*a, *b, kind) for p in P for a, b in zip(p, p[1:])]
        s.o.append('<path d="' + ''.join('M' + 'L'.join(f'{x:.3f} {y:.3f}' for x, y in p) for p in P) + f'" stroke-width="{w}"' + (f' stroke-dasharray="{dash}"' if dash else '') + '/>')
    def tw(s, t, h): return wide(loc(t), h)
    def text(s, x, y, t, h=3.5, a='middle', rot=0, track=True): s.o.append(Text(x, y, loc(t), h, a, rot, track))
    def tight(s, x, y, t, h, w):
        """надпись по середине, сжатая по ширине до w, если не помещается: только для граф штампа"""
        t = loc(t)
        if wide(t, h) <= w: return s.text(x, y, t, h, track=False)
        s.o.append(f'<text x="{x:.2f}" y="{y:.2f}" font-family="osifont" font-size="{h * EM:.2f}" text-anchor="middle" textLength="{w:.2f}" lengthAdjust="spacingAndGlyphs" fill="#000" stroke="none">{html.escape(t)}</text>')
    def rect(s, x, y, w, h, lw=THIN, kind=None): s.path([[(x, y), (x + w, y), (x + w, y + h), (x, y + h), (x, y)]], lw, kind=kind)
    def dot(s, x, y, r=.7): s.o.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" fill="#000" stroke="none"/>')
    def arrow(s, x, y, dx, dy, L=3.5, b=None):
        n = math.hypot(dx, dy); dx /= n; dy /= n; b = b or L * .155
        s.o.append(f'<path d="M{x:.3f} {y:.3f}L{x - dx * L - dy * b:.3f} {y - dy * L + dx * b:.3f}L{x - dx * L + dy * b:.3f} {y - dy * L - dx * b:.3f}Z" fill="#000" stroke="none"/>')
    def frame(s):
        W, H, i = s.W, s.H, s.i; K = dict(kind='frame'); s.rect(20, 5, W - 25, H - 10, MAIN, **K)
        first = s.no == 1; h = 55 if first else 15; X, Y = W - 190, H - 5 - h; T = lambda *a, **k: s.text(*a, track=False, **k); s.rect(X, Y, 185, h, MAIN, **K); L = lambda *a: s.line(*a, **K)
        cols = [0, 7, 17, 40, 55, 65]
        for c in cols[1:]: L(X + c, Y, X + c, Y + (25 if c in (7,) and first else h), MAIN)
        for r in range(1, h // 5): L(X, Y + 5 * r, X + 65, Y + 5 * r, MAIN if (r in (4, 5) if first else r == 2) else THIN)
        yh = Y + (25 if first else 15) - 1.3
        for a, b, t in zip(cols, cols[1:], ('Изм.', 'Лист', '№ докум.', 'Подп.', 'Дата')): T(X + (a + b) / 2, yh, t, 2.5)
        if first and REV:
            T(X + 3.5, Y + 18.7, REV[0], 2.5); T(X + 12, Y + 18.7, REV[1], 2.5)
            s.tight(X + 60, Y + 18.7, REV[2], 2.5, 8.8)   # графа 10 мм: дата чуть сжата
        if first:
            L(X + 65, Y + 15, X + 185, Y + 15, MAIN); L(X + 135, Y + 15, X + 135, Y + 55, MAIN); L(X + 65, Y + 40, X + 185, Y + 40, MAIN)
            for y in (20, 35): L(X + 135, Y + y, X + 185, Y + y, MAIN)
            L(X + 150, Y + 15, X + 150, Y + 35, MAIN); L(X + 167, Y + 15, X + 167, Y + 35, MAIN); L(X + 155, Y + 35, X + 155, Y + 40, MAIN)
            for c in (140, 145): L(X + c, Y + 20, X + c, Y + 35, THIN)
            T(X + 125, Y + 11, i['code'], 7); T(X + 100, Y + 30, i['name'], 7 if s.tw(i['name'], 7) < 66 else 5); M = loc(i['mat']).split('\n')
            s.dims += [('ячейка', u, round(s.tw(u, 3.5), 1), 70) for u in (M if len(M) < 3 else []) if s.tw(u, 3.5) > 68]
            if len(M) < 3: [T(X + 100, Y + 49.5 + (2.8 * (2 * j - 1) if len(M) > 1 else 0), u, 5 if s.tw(u, 5) < 66 and len(M) == 1 else 3.5) for j, u in enumerate(M)]
            else:   # сортамент над чертой, марка под чертой, слово «Лист» перед дробью
                a, b = M[1:]; hh = 3.5; q = max(s.tw(a, hh), s.tw(b, hh)) + 1; h0 = 5 if s.tw(M[0], 5) + 2 + q < 67 else 3.5; w = s.tw(M[0], h0) + 2; q = min(q, 67.5 - w); x = X + 100 - (w + q) / 2
                T(x, Y + 47.5 + h0 / 2, M[0], h0, a='start'); L(x + w, Y + 47.5, x + w + q, Y + 47.5, THIN); s.tight(x + w + q / 2, Y + 46.2, a, hh, q - 1); s.tight(x + w + q / 2, Y + 52.4, b, hh, q - 1)
            T(X + 142.5, Y + 18.7, 'Лит.', 2.5); T(X + 158.5, Y + 18.7, 'Масса', 2.5); T(X + 176, Y + 18.7, 'Масштаб', 2.5)
            T(X + 158.5, Y + 29.5, i['mass'], 5); T(X + 176, Y + 29.5, i['scale'], 5); T(X + 136, Y + 38.7, 'Лист' + (f'  {s.no}' if s.of > 1 else ''), 2.5, a='start'); T(X + 157, Y + 38.7, f'Листов  {s.of}', 2.5, a='start')
            for r, t in enumerate(('Разраб.', 'Пров.', 'Т. контр.', '', 'Н. контр.', 'Утв.')): T(X + 1, Y + 28.7 + 5 * r, t, 2.5, a='start')
        else:
            T(X + 120, Y + 10, i['code'], 7); L(X + 175, Y, X + 175, Y + 15, MAIN); L(X + 175, Y + 7, X + 185, Y + 7, MAIN); T(X + 180, Y + 5, 'Лист', 2.5); T(X + 180, Y + 12.8, s.no, 3.5)
        T(X + 90, H - 1.6, 'Копировал', 2.5); T(X + 160, H - 1.6, f'Формат  {s.fmt.replace("A", "А")}', 2.5)
        y = H - 5
        for t, d in (('Инв. № подл.', 25), ('Подп. и дата', 35), ('Взам. инв. №', 25), ('Инв. № дубл.', 25), ('Подп. и дата', 35)):
            y -= d; s.rect(8, y, 12, d, MAIN, **K); L(13, y, 13, y + d, MAIN); T(11.8, y + d / 2, t, 2.5, rot=-90)
        if first:
            for t, y in (('Перв. примен.', 5), ('Справ. №', 65)): s.rect(8, y, 12, 60, MAIN, **K); L(13, y, 13, y + 60, MAIN); T(11.8, y + 30, t, 2.5, rot=-90)
            if i.get('first'): T(18, 35, i['first'], 3.5, rot=-90)   # чертёж, в который деталь записана
        s.rect(20, 5, 70, 14, MAIN, **K); T(55, 9.4, i['code'], 5, rot=180)
        if TR[0] and first: s.first_angle(X - 58, H - 13)
    def first_angle(s, x, y):
        """только на английском листе: знак метода первого угла (ИСО 5456-2) и формат чертежа"""
        K = dict(kind='frame'); s.path([[(x, y - 1.75), (x + 7, y - 3.5), (x + 7, y + 3.5), (x, y + 1.75), (x, y - 1.75)]], .5, **K); s.line(x - 1.5, y, x + 8.5, y, THIN, kind='axis'); c = x + 14; s.line(c - 5, y, c + 5, y, THIN, kind='axis'); s.line(c, y - 5, c, y + 5, THIN, kind='axis')
        for r in (1.75, 3.5): s.o.append(f'<circle cx="{c}" cy="{y}" r="{r}" stroke-width=".5"/>')
        for i, t in enumerate(('First-angle projection,', 'Russian GOST format,', 'dimensions in mm')): s.text(x + 21, y - 2.6 + 4 * i, t, 2.5, a='start', track=False)
    def _sign(s, x, y, h, raw=False, a=0, w=.35):
        """знак шероховатости (ГОСТ 2.309): вершина в точке x, y; raw - с кружком, «без снятия материала»; a - поворот по часовой, градусы"""
        c, q = math.cos(math.radians(a)), math.sin(math.radians(a)); T = lambda u, v: (x + u * c + v * q, y + u * q - v * c); k = math.tan(math.radians(30))
        s.path([[T(-h * k, h), T(0, 0), T(2.2 * h * k, 2.2 * h)]], w, kind='thin')
        if raw: o = T(0, h / 1.5); s.o.append(f'<circle cx="{o[0]:.2f}" cy="{o[1]:.2f}" r="{h / 3:.2f}" fill="none" stroke-width="{w}"/>')
    def rough(s, t='', rest=False):
        """правый верхний угол: 'Ra 3,2' - шероховатость всех поверхностей, '' - знак «без обработки» (лист, прокат); rest - «остальное»: рядом знак в скобках, когда часть поверхностей отмечена на видах (v.raw)"""
        x, y = s.W - (58 if rest else 40) if t else s.W - 24, 20
        if not t: return s._sign(x + 2.9, y, 5, True, w=.5)
        s.path([[(x, y - 5), (x + 2.9, y), (x + 9.2, y - 11), (x + 31, y - 11)]], .5); s.text(x + 9.7, y - 3.6, t, 5, a='start')
        if rest: s._sign(x + 41, y - 1, 3.5); [s.path([[(x + 41.6 + e * (4.6 + 1.6 * math.cos(q)), y - 4.5 + 6 * math.sin(q)) for q in [math.radians(-70 + 10 * n) for n in range(15)]]], .35, kind='thin') for e in (-1, 1)]
    def notes(s, L, h=3.5, step=6, up=0):
        """технические требования над основной надписью; up - на сколько выше, если над ней стоит спецификация"""
        y = s.H - 65 - up - (len(L) - 1) * step
        for t in L: s.text(s.W - 189 + 5 * (t[0] != ' '), y, t, h, a='start'); y += step      # новый пункт - с абзацного отступа (ГОСТ Р 2.316-2023, 6.6)
        s.top = s.H - 65 - up - (len(L) - 1) * step - 5
    def table(s, x, y, cols, rows, title=None, rh=8, h=3.5, join={}):
        """таблица; строки не ниже 8 мм (ГОСТ 2.105); join - ячейки, общие для двух строк: {верхняя строка: {столбец: надпись}}"""
        s.tables.append(rows); W = x + sum(cols); K = dict(kind='table')
        if title: s.text(x, y - 2.5, title, 3.5, a='start')
        for r, row in enumerate(rows):
            X = x
            for c, (w, t) in enumerate(zip(cols, row)):
                if c in join.get(r - 1, {}): X += w; continue
                t = join.get(r, {}).get(c, t); q = str(t).split('\n'); [s.text(X + w / 2, y + r * rh + rh / 2 * (1 + (c in join.get(r, {}))) + h * .5 + (j - (len(q) - 1) / 2) * (h + 1.2), u, h) for j, u in enumerate(q)]; X += w
                if max(s.tw(u, h) for u in q) > w - 1.5: s.dims.append(('ячейка', str(t), round(max(s.tw(u, h) for u in q), 1), w))
        for r in range(len(rows) + 1): J = join.get(r - 1, {}); s.line(x + sum(cols[:max(J) + 1]) if J else x, y + r * rh, W, y + r * rh, MAIN if r in (0, 1, len(rows)) else THIN, **K)      # общие ячейки - подряд от левого края
        X = x
        for w in [0] + cols: X += w; s.line(X, y, X, y + rh * len(rows), MAIN, **K)
    def spec(s, rows):
        """спецификация над основной надписью, форма 1 (ГОСТ Р 2.106-2019, 4.2.19 - изделие разового изготовления); строка из одного слова - заголовок раздела, наименование с \n занимает несколько строк; возвращает высоту"""
        R = []
        for row in rows:
            q = [] if isinstance(row, str) else loc(row[4]).split('\n')
            R += [(*row[:4], q[0], *row[5:]), *(('', '', '', '', u, '', '') for u in q[1:])] if len(q) > 1 else [row]
        rows = R
        C = [6, 6, 8, 70, 63, 10, 22]; n = len(rows); hh = 15 + 8 * n; x, y = s.W - 190, s.H - 60 - hh; K = dict(kind='table'); X = [x + sum(C[:i]) for i in range(8)]
        tx = lambda *a, **k: s.text(*a, track=False, **k)   # в графах линий под надписями нет, белая подложка только рвала бы рамку
        for i, t in enumerate(('Формат', 'Зона', 'Поз.')): tx((X[i] + X[i + 1]) / 2 + 1.2, y + 7.5, t, 2.5, rot=-90)
        for i, t in ((3, 'Обозначение'), (4, 'Наименование'), (5, 'Кол.'), (6, 'Приме-\nчание')): q = loc(t).split('\n'); [tx((X[i] + X[i + 1]) / 2, y + 9 + (j - (len(q) - 1) / 2) * 4.7, u, 3.5) for j, u in enumerate(q)]
        for r, row in enumerate(rows):
            yb = y + 15 + 8 * r + 5.7
            if isinstance(row, str):
                if row: m = (X[4] + X[5]) / 2; w = s.tw(row, 3.5) / 2; tx(m, yb - .5, row, 3.5); s.line(m - w, yb + .7, m + w, yb + .7, **K)
                continue
            for i, t in enumerate(row):
                if t == '': continue
                left = i in (3, 4, 6); tx(X[i] + 1.5 if left else (X[i] + X[i + 1]) / 2, yb, t, 3.5, a='start' if left else 'middle')
                if s.tw(t, 3.5) > C[i] - (2 if left else .5): s.dims.append(('ячейка', str(t), round(s.tw(t, 3.5), 1), C[i]))
        for r in range(n + 1): s.line(x, y + 15 + 8 * r, x + 185, y + 15 + 8 * r, MAIN if r in (0, n) else THIN, **K)
        s.line(x, y, x + 185, y, MAIN, **K); [s.line(q, y, q, y + hh, MAIN, **K) for q in X]; s.tables.append(rows); return hh
    def label(s, x, y, L, scale='', turned=False, unrolled=False):
        """обозначение над видом, разрезом, выносным элементом: буква, масштаб, знаки «повернуто» и «развернуто» (ГОСТ 2.305, рис. 67, 68)"""
        t = (L or ('Flat pattern' if unrolled and TR[0] else '')) + (f' ({scale})' if scale else ''); w = s.tw(t, 7) if t else 0; e = 9 if turned or unrolled else 0; x0 = x - (w + e) / 2
        if t: s.text(x0 + w / 2, y, t, 7)
        if e:
            c = (x0 + w + (3 if t else 0) + 3, y - 3); r = 3; s.o.append(f'<circle cx="{c[0]:.2f}" cy="{c[1]:.2f}" r="{r}" stroke-width=".5"/>')
            if turned: q = (c[0] - r, c[1] + .3); s.path([[(q[0] - 1.5, q[1] - 1.8), q, (q[0] + 1.5, q[1] - 1.8)]], .5, kind='sign')
            else: q = (c[0] + 5, c[1] + r); s.path([[(c[0], q[1]), q], [(q[0] - 1.7, q[1] - 1.5), q, (q[0] - 1.7, q[1] + 1.5)]], .5, kind='sign')
    def view(s, geo, ox, oy, k=1, crop=None, title=None, tpos=None, flip=False, scale='', turned=False, unrolled=False, brk=True, pitch=3, phase=0):
        """crop - какая часть проекции показана; brk - линии обрыва: True - на каждой стороне crop от крайней до крайней линии контура, ломаная [(x, y), …] по сторонам crop - когда обрыв идёт через угол, False - без них; pitch - шаг штриховки, мм"""
        v = View(s, ox, oy, k); v.name = title or tuple(round(q) for q in (ox, oy)); v.geo = geo['v'] + geo.get('s', []); s.views.append(v); v.ax = geo.get('ax'); skip = geo.get('skip', []); v.crop = crop; v.pitch = pitch; v.phase = phase
        if crop: v.tear(crop, brk)
        g = {a: v.fit(P) for a, P in geo.items() if a in 'vhs'}
        if 's' in g: g['s'] = [p for p in g['s'] if not any(all(abs(q[0] - x) < 1e-3 for q in p) for x in skip)]
        m = lambda P: [[v.p(*q) for q in p] for p in P]
        s.path(m(g['v']), MAIN if k >= 1 else .5); s.path(m(g.get('h', [])), THIN, '3 1.2', 'hidden')
        if 's' in g: s.path(m(g['s']), MAIN); v.hatch(geo['s'], flip=flip)
        v.main = m(g['v'] + g.get('s', []))
        if title or turned or unrolled: q = v.p(*tpos); s.label(q[0], q[1], title or '', scale, turned, unrolled)
        return v
    # ---- вывод
    def boxes(s):
        B = []
        for q in s.o:
            if isinstance(q, Text) and q.track:
                w, h = wide(q.t, q.h), q.h; e = w / 2 if q.a == 'middle' else w if q.a == 'end' else 0; two = '|' in q.t; up = h * (1.35 if '{+' in q.t or two else 1.02); dn = h * (.3 if '{-' in q.t or two else .02)
                B.append(((q.x - e, q.y - up, q.x - e + w, q.y + dn) if not q.rot else (q.x - up, q.y - (w - e), q.x + dn, q.y + e), q.t))
        return B
    def svg(s):
        def t(q):
            if '{' in q.t:   # с отклонениями: каждый кусок ставится по своей координате, пробелы в начале куска - сдвигом (в SVG они пропадают)
                x = q.x - (0 if q.a == 'start' else wide(q.t, q.h) / (2 if q.a == 'middle' else 1)); o = f'<g transform="rotate({q.rot} {q.x:.2f} {q.y:.2f})">'
                one = lambda X, Y, u, z: f'<text x="{X + adv(" " * (len(u) - len(u.lstrip())), z):.3f}" y="{Y:.3f}" font-size="{z * EM:.2f}">{html.escape(u.strip())}</text>'
                for u, up in runs(q.t):
                    if not up: o += one(x, q.y, u, q.h); x += adv(u, q.h); continue
                    z = SMALL[q.h]; X = x + .12 * q.h; P = [(e, r, d) for (e, r), d in zip(pile(u, q.h), (-.62, .28))] if up == 2 else [(0, u, -.42 if up > 0 else .28)]
                    o += ''.join(one(X + e, q.y + d * q.h, r, z) for e, r, d in P); x += wide('{' + ('|'.join(u) if up == 2 else u) + '}', q.h)
                return o + '</g>'
            return f'<text x="{q.x:.2f}" y="{q.y:.2f}" font-size="{q.h * EM:.2f}" text-anchor="{q.a}"' + (f' transform="rotate({q.rot} {q.x:.2f} {q.y:.2f})"' if q.rot else '') + f'>{html.escape(q.t)}</text>'
        halo = ''.join(f'<rect x="{a - .4:.2f}" y="{b - .3:.2f}" width="{c - a + .8:.2f}" height="{d - b + .6:.2f}"/>' for (a, b, c, d), _ in s.boxes()) + ''.join(f'<rect x="{a:.2f}" y="{b:.2f}" width="{c - a:.2f}" height="{d - b:.2f}"/>' for a, b, c, d in s.blank)
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{s.W}mm" height="{s.H}mm" viewBox="0 0 {s.W} {s.H}"><rect width="{s.W}" height="{s.H}" fill="#fff"/>'
                f'<g fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round">' + ''.join(q for q in s.o if isinstance(q, str) and 'data-top' not in q) + f'</g><g fill="#fff">{halo}</g><g fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round">' + ''.join(q for q in s.o if isinstance(q, str) and 'data-top' in q) + '</g><g font-family="osifont" font-kerning="none" style="font-kerning:none" fill="#000">' + ''.join(t(q) for q in s.o if isinstance(q, Text)) + '</g></svg>')
    # ---- проверки
    def wrong(s):
        """число в надписи размера не равно расстоянию между его концами"""
        R = []; first = lambda t: [float(q.replace(',', '.')) for q in re.findall(r'\d+(?:[.,]\d+)?', re.sub(r'\{[^}]*\}|±[\d,.]+', '', t).split('=')[-1])][:1]
        for q in s.dims:
            if q[0] == 'ячейка': continue
            v, vert, lev, a, b, t, _ = q; L = [(t, abs(b - a) / v.k)] if not isinstance(t, tuple) else t[1]
            for u, val in L:
                n = first(u)
                if not n or abs(n[0] - val) > .0101: R.append(('число не равно размеру', u, round(val, 3)))
        for v, (x, y), a0, a1, t in s.angles:
            if abs(first(t)[0] - (a1 - a0)) > .05: R.append(('угол не равен', t, a1 - a0))
            for q in (a0, a1):   # вдоль стороны угла или на её продолжении есть линия контура
                u = (math.cos(math.radians(q)), math.sin(math.radians(q))); on = lambda p: abs((p[0] - x) * u[1] - (p[1] - y) * u[0]) < .02
                if not any(on(a) and on(b) and math.dist(a, b) > .3 for p in v.geo for a, b in zip(p, p[1:])): R.append(('сторона угла не на линии детали', t, q))
        return R
    def overlaps(s):
        """надписи друг на друге, за рамкой, на штампе, на линиях; размеры ближе 10 мм к контуру и 7 мм друг к другу; пересечения выносок"""
        B = s.boxes(); R = []; A = np.array([q[:4] for q in s.seg]); K = np.array([q[4] for q in s.seg]); lo = np.minimum(A[:, :2], A[:, 2:]); hi = np.maximum(A[:, :2], A[:, 2:])
        for i, ((a, b, c, d), t) in enumerate(B):
            if a < 20.5 or b < 5.5 or c > s.W - 5.5 or d > s.H - 5.5 or (c > s.W - 190.5 and d > s.H - (60.5 if s.no == 1 else 20.5)) or (a < 90.5 and b < 19.5): R.append(('за рамкой, на штампе или на рамке с номером', t, round(a), round(b)))
            for j in range(i):
                (e, f, g, h), u = B[j]
                if min(c, g) - max(a, e) > -.6 and min(d, h) - max(b, f) > -.3: R.append(('надписи накладываются', t, u, round(a), round(b)))
            m = (lo[:, 0] < c) & (hi[:, 0] > a) & (lo[:, 1] < d) & (hi[:, 1] > b) & ~np.isin(K, ('axis', 'hatch'))
            hit = [K[q] for q in np.nonzero(m)[0] if clip([[tuple(A[q, :2]), tuple(A[q, 2:])]], a - .2, b + .1, c + .2, d - .1)]
            if hit: R.append((f'линия через надпись ({", ".join(sorted(set(hit)))})', t, round(a), round(b)))
        D = [q for q in s.dims if q[0] != 'ячейка']; R += [('не помещается в ячейку', *q[1:]) for q in s.dims if q[0] == 'ячейка']
        for v, vert, lev, p, q, t, inner in D:
            i = 0 if vert else 1; best = 99
            for P in v.main:
                for a, b in zip(P, P[1:]):
                    if abs(a[i] - b[i]) < 1e-3 and min(max(a[1 - i], b[1 - i]), q) - max(min(a[1 - i], b[1 - i]), p) > .5: best = min(best, abs(a[i] - lev))
            if best < (5 if inner else 9.9): R.append((f'размер в {best:.1f} мм от контура', t[0] if isinstance(t, tuple) else t, round(lev), round((p + q) / 2)))
        nm = lambda t: t[0] if isinstance(t, tuple) else t
        for i, (v, vert, lev, p, q, t, inner) in enumerate(D):
            for w, vert2, lev2, p2, q2, t2, _ in D[:i]:
                if vert == vert2 and .05 < abs(lev - lev2) < 6.9 and min(q, q2) - max(p, p2) > .5: R.append((f'размерные линии в {abs(lev - lev2):.1f} мм', nm(t), nm(t2), round(lev), round((p + q) / 2)))
        X = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        for i, (a, b, t) in enumerate(s.leads):
            for c, d, u in s.leads[:i]:
                if X(a, b, c) * X(a, b, d) < -1e-9 and X(c, d, a) * X(c, d, b) < -1e-9: R.append(('выноски пересекаются', t, u, round(a[0]), round(a[1])))
        return R

class View:
    def __init__(v, s, ox, oy, k): v.s, v.ox, v.oy, v.k, v.chk, v.crop, v.torn, v.pitch, v.phase = s, ox, oy, k, [], None, [], 3, 0
    def misses(v, extra=((), ())):
        """концы размеров, которые не лежат ни на вершине/очерке вида, ни на оси отверстия (extra)"""
        E = [{q[i] for p in v.geo for q in p} for i in (0, 1)]
        for i in (0, 1): E[i] |= set(extra[i])
        return [(v.name, 'xy'[i], c) for i, c in v.chk if min(abs(c - e) for e in E[i]) > .03]
    def p(v, x, y): return v.ox + x * v.k, v.oy - y * v.k
    def fit(v, P):
        """часть линий, которая попадает на вид: внутри crop и по эту сторону от волны обрыва"""
        if not v.crop: return P
        x0, y0, x1, y1 = v.crop; e = [.8 / v.k * any((w[0], w[2]) == q for w in v.torn) for q in ((0, 1), (1, 1), (0, -1), (1, -1))]; P = clip(P, x0 - e[0], y0 - e[1], x1 + e[2], y1 + e[3])
        for w in v.torn: P = _shear(P, *w)
        return P
    def tear(v, crop, brk):
        """линии обрыва: сплошные волнистые от контура до контура (ГОСТ 2.305, 9.10)"""
        v.torn = []; P = [q for p in clip(v.geo, *crop) for q in (p[0], p[-1])]; L = []
        if brk is True:
            for i, c in ((0, crop[0]), (0, crop[2]), (1, crop[1]), (1, crop[3])):
                Q = [q[1 - i] for q in P if abs(q[i] - c) < 1e-6]
                if len(Q) > 1 and max(Q) - min(Q) > .3: L.append((i, c, min(Q), max(Q)))
        elif brk:
            for p, q in zip(brk, brk[1:]): i = 0 if abs(p[0] - q[0]) < 1e-9 else 1; L.append((i, p[i], p[1 - i], q[1 - i]))
        for i, c, a, b in L:
            sg = 1 if abs(c - crop[i]) < 1e-6 else -1; assert abs(c - crop[i if sg > 0 else i + 2]) < 1e-6, f'обрыв {c} не по стороне вида {crop}'
            W = wave(*v.p(*((c, a) if i == 0 else (a, c))), *v.p(*((c, b) if i == 0 else (b, c)))); v.s.path([W], THIN)
            v.torn.append((i, c, sg, a, b, (len(W) - 1) // 14, (1 if i == 0 else -1) * (1 if b > a else -1) * .7 / v.k))
    def hatch(v, E, crop=None, step=None, flip=False):
        """штриховка под 45°: металл - в одну сторону, пластмасса - в клетку (ГОСТ 2.306)"""
        for m in ((-1, 1) if v.s.plastic else (-1,) if flip else (1,)): v._hatch(E, crop, (step or v.pitch) * (1.4 if v.s.plastic else 1), m)
    def _hatch(v, E, crop, step, m):
        E = [((m * a[0], a[1]), (m * b[0], b[1])) for p in E for a, b in zip(p, p[1:])]
        if not E: return
        c = [(a[0] - a[1], b[0] - b[1], a[0] + a[1], b[0] + b[1]) for a, b in E]; st = step / v.k * math.sqrt(2); lo = min(min(q[:2]) for q in c); t = math.floor(lo / st) * st + .013 + v.phase * st; hi = max(max(q[:2]) for q in c); out = []
        while t < hi:
            X = sorted(p + (t - a) / (b - a) * (q - p) for a, b, p, q in c if (a <= t) != (b <= t))
            for g, h in zip(X[::2], X[1::2]):
                if h - g > .05: out.append([((g + t) / 2, (g - t) / 2), ((h + t) / 2, (h - t) / 2)])
            t += st
        out = [[(m * x, y) for x, y in p] for p in out]
        out = v.fit(clip(out, *crop) if crop else out); v.s.path([[v.p(*q) for q in p] for p in out], THIN, kind='hatch')
    def _dim(v, a, b, lev, vert, t, side, pre, suf, ends, at, inner):
        """ends: a - стрелка, d - точка (в цепочке, где стрелкам тесно), 'AA' - стрелки снаружи, когда изнутри у контура идёт вторая линия (ГОСТ 2.307, 5.23); at - сдвиг числа вдоль линии, мм"""
        s = v.s; val = abs(b - a) / v.k; t = pre + (t or num(round(val, 2))) + suf; a, b = min(a, b), max(a, b); L = b - a; w = s.tw(t, 3.5); out = ends.isupper(); ends = ends.lower()
        P = (lambda q: (lev, q)) if vert else (lambda q: (q, lev)); d = (lambda e: (0, e)) if vert else (lambda e: (e, 0)); sm = (L < 9 or out) and ends != 'dd'
        def end(q, e, c): s.dot(*P(q), .6) if c == 'd' else s.arrow(*P(q), *d(-e if sm else e))
        s.line(*P(a - (6 if sm and ends[0] == 'a' else 0)), *P(b + (6 if sm and ends[1] == 'a' else 0))); end(a, -1, ends[0]); end(b, 1, ends[1]); m = (a + b) / 2 + at
        if L < w + 1 and not at:   # текст не влезает: выносим вдоль линии
            e = b if side > 0 else a; m = e + side * (6.5 + w / 2); s.line(*P(e), *P(e + side * (7 + w)))
        elif at and not (a + w / 2 <= m <= b - w / 2): s.line(*P(min(a, m - w / 2)), *P(max(b, m + w / 2)))
        u = 2.4 if low(loc(t)) else GAP; s.dims.append((v, vert, lev, a, b, t, inner)); (s.text(lev - u, m, t, rot=-90) if vert else s.text(m, lev - u, t))
    def dh(v, x1, y1, x2, y2, at, t=None, side=1, pre='', suf='', ends='aa', shift=0, inner=False):
        """горизонтальный размер; at - уровень в координатах вида; inner - размер внутри контура"""
        v.chk += [(0, x1), (0, x2)]; a, b = v.p(x1, y1), v.p(x2, y2); L = v.p(0, at)[1]
        for q in (a, b):
            if abs(q[1] - L) > .1: s = 1 if L > q[1] else -1; v.s.line(q[0], q[1], q[0], L + 1.5 * s)
        v._dim(a[0], b[0], L, False, t, side, pre, suf, ends, shift, inner)
    def dv(v, x1, y1, x2, y2, at, t=None, side=-1, pre='', suf='', ends='aa', shift=0, inner=False):
        v.chk += [(1, y1), (1, y2)]; a, b = v.p(x1, y1), v.p(x2, y2); L = v.p(at, 0)[0]
        for q in (a, b):
            if abs(q[0] - L) > .1: s = 1 if L > q[0] else -1; v.s.line(q[0], q[1], L + 1.5 * s, q[1])
        v._dim(a[1], b[1], L, True, t, side, pre, suf, ends if a[1] < b[1] else ends[::-1], shift, inner)
    def base(v, ax, zero, P, at, o='0', name=''):
        """размеры от общей базы (ГОСТ 2.307, 5.50, рис. 67): точка у отметки 0, стрелки к выносным линиям, числа у их концов вдоль линий.
        ax - 'x' или 'y'; zero и P - точки (координата по этой оси, откуда идёт выносная[, текст]); at - уровень размерной линии в координатах вида; name - буква оси у дальнего конца: для столбцов таблицы отверстий"""
        s = v.s; i = 0 if ax == 'x' else 1; pt = (lambda c, q: v.p(c, q)) if i == 0 else (lambda c, q: v.p(q, c)); Z = pt(*zero[:2]); lev = pt(0, at)[1 - i] if i == 0 else pt(0, at)[0]; d = 1 if lev > Z[1 - i] else -1
        XY = (lambda c, l: (c, l)) if i == 0 else (lambda c, l: (l, c)); v.chk += [(i, zero[0])] + [(i, p[0]) for p in P]
        Q = sorted([(pt(c, q)[i], pt(c, q)[1 - i], r[0] if r else num(round(abs(c - zero[0]), 2))) for c, q, *r in P] + [(Z[i], Z[1 - i], o)]); last = {0: -99, 1: -99}; w0 = 0
        for j, (c, q, t) in enumerate(Q):
            n = 0 if c - last[0] > 4.2 else 1; last[n] = c; w = s.tw(t, 3.5); e = 2 + (w0 + 1.6 if n else 0); w0 = w if not n else w0
            s.line(*XY(c, q), *XY(c, lev + d * e)); l = lev + d * (e + .8); up = 0 if n else min(1.4, max(0, 4.2 - (Q[j + 1][0] - c))) if j + 1 < len(Q) else 0      # следующая отметка вплотную: её выносная прошла бы под этим числом, отодвигаем
            if i == 0: s.text(c + 1.75 - up, l, t, 3.5, a='end' if d > 0 else 'start', rot=-90)
            else: s.text(l, c + 1.75 - up, t, 3.5, a='start' if d > 0 else 'end')
            if t == o and abs(c - Z[i]) < 1e-6: s.dot(*XY(c, lev)); continue
            g = 1 if c > Z[i] else -1; k = Q[j - g][0] if 0 <= j - g < len(Q) else Z[i]
            if abs(c - k) >= 4: s.arrow(*XY(c, lev), *XY(g, 0))
            else: a = XY(c, lev); s.line(a[0] - 1.2, a[1] + 1.2, a[0] + 1.2, a[1] - 1.2, .5)
        if name: e = 1 if abs(Q[-1][0] - Z[i]) > abs(Q[0][0] - Z[i]) else -1; c = Q[-1 if e > 0 else 0][0]; X, Y = XY(c + e * (5 if i == 0 else 7.5 if e > 0 else 4), lev); s.text(X, Y + (1.8 if i == 0 else 0), name, 5)
        s.line(*XY(Q[0][0], lev), *XY(Q[-1][0], lev)); s.dims.append((v, i == 1, lev, Q[0][0], Q[-1][0], ('база ' + ax, [(t, abs(c - Z[i]) / v.k) for c, q, t in Q if t != o]), False))
    def lead(v, x, y, dx, dy, *T, dot=False, end=None, raw=False):
        """выноска: от точки вида, сдвиг полки в мм листа (dy вверх). Конец: стрелка - от линии контура, точка (dot) - с поверхности, end='' - от оси, без знака (ГОСТ 2.316, 4.7)"""
        s = v.s; a = v.p(x, y); b = (a[0] + dx, a[1] - dy); w = max(s.tw(t, 3.5) for t in T) + 2; e = 1 if dx >= 0 else -1
        s.line(*a, *b); s.line(*b, b[0] + e * (w + 8 * raw), b[1]); s.leads.append((a, b, T[0])); s.notes_at.append((v, x, y, T))
        if raw: s._sign(b[0] + e * w + (3 if e > 0 else -5), b[1], 3.5, True)   # знак «без обработки» стоит на полке (ГОСТ 2.309, 2.1)
        assert len(T) < 3, 'на полке выноски не больше двух строк'
        if dot: s.dot(*a)
        elif end is None: s.arrow(*a, a[0] - b[0], a[1] - b[1])
        for t, yy in zip(T, (-2.7 if low(loc(T[0])) else -GAP, 5.6 if len(T) > 1 and '{+' in loc(T[1]) else 4.7)): s.text(b[0] + e * w / 2, b[1] + yy, t)
    def ang(v, x, y, a0, a1, R, t, dx=None, dy=None, r0=(0, 0)):
        """угловой размер малого угла (ГОСТ 2.307, 5.3 и 5.28): вершина x, y; стороны a0 < a1, градусы против часовой от оси x вида; R - радиус дуги, r0 - откуда идут выносные, мм листа; число на полке (dx, dy от середины дуги) или внутри угла, если он не тесен"""
        s = v.s; c = v.p(x, y); P = lambda r, q: (c[0] + r * math.cos(math.radians(q)), c[1] - r * math.sin(math.radians(q))); L = math.radians(a1 - a0) * R; sm = L < 9; e = math.degrees(6 / R) * sm; h = math.degrees(3.5 / R)
        for q, r in zip((a0, a1), r0): s.line(*P(r, q), *P(R + 1.5, q))
        s.path([[P(R, a0 - e + (a1 - a0 + 2 * e) * i / 40) for i in range(41)]], THIN)
        for q, d in ((a0, -1), (a1, 1)): d = -d if sm else d; T, B = P(R, q), P(R, q - d * h); s.arrow(*T, T[0] - B[0], T[1] - B[1])      # наконечник - по хорде дуги
        s.angles.append((v, (x, y), a0, a1, t)); m = (a0 + a1) / 2; w = s.tw(t, 3.5) + 2
        if dx is None: assert 270 < m < 360, 'без полки - только ниже горизонтали: число вдоль дуги, со стороны вогнутости (ГОСТ 2.307, 5.28)'; return s.text(*P(R - GAP, m), t, 3.5, 'middle', 270 - m, False)
        a = P(R, m); b = (a[0] + dx, a[1] - dy); g = 1 if dx >= 0 else -1; s.line(*a, *b); s.line(*b, b[0] + g * w, b[1]); s.leads.append((a, b, t)); s.text(b[0] + g * w / 2, b[1] - GAP, t)
    def surf(v, x, y, dx, dy, L):
        """обозначение поверхности буквой на полке выноски (ГОСТ 2.316, 4.17): в требованиях потом «кроме поверхности А»"""
        s = v.s; a = v.p(x, y); b = (a[0] + dx, a[1] - dy); e = 1 if dx >= 0 else -1; s.line(*a, *b); s.line(*b, b[0] + e * 7, b[1]); s.arrow(*a, a[0] - b[0], a[1] - b[1]); s.leads.append((a, b, L)); s.notes_at.append((v, x, y, (L,))); s.text(b[0] + e * 3.5, b[1] - GAP, L, 7)
    def pos(v, x, y, X, Y, n, right=True):
        """номер позиции сборочного чертежа (ГОСТ Р 2.109, 7.3): точка на детали, полка в точке листа X, Y, цифра на ступень крупнее размерных"""
        s = v.s; a = v.p(x, y); e = 1 if right else -1; s.line(*a, X, Y); s.line(X, Y, X + e * 8, Y); s.dot(*a); s.leads.append((a, (X, Y), f'поз. {n}')); s.text(X + e * 4, Y - GAP, n, 5)
    def _frame(v, x, y, C):
        """рамка из ячеек высотой 7 мм; x, y - левый верхний угол"""
        s = v.s; W = [max(7, s.tw(t, 3.5) + 3) for t in C]; X = x; s.rect(x, y, sum(W), 7, kind='frame')
        for i, (w, t) in enumerate(zip(W, C)):
            s.text(X + w / 2, y + 5.3, t, 3.5); X += w
            if i < len(C) - 1: s.line(X, y, X, y + 7, kind='frame')
        return sum(W)
    def tol(v, x, y, d, D, sign, val, base=None):
        """допуск расположения (ГОСТ 2.308), знак: '||' параллельность, '_|_' перпендикулярность, '+' позиционный, '=' симметричность, 'o' плоскостность: стрелка к поверхности в точке x, y вида; d - направление от поверхности наружу (dx, dy вверх), вдоль него идёт линия; D - её длина, мм листа. Рамка на конце линии"""
        s = v.s; a = v.p(x, y); b = (a[0] + d[0] * D, a[1] - d[1] * D); sign = {'||': '⫽', '_|_': '⟂', '+': '⌖', '=': '⌯', 'o': '⏥'}.get(sign, sign); C = [sign, val] + ([base] if base else []); w = sum(max(7, s.tw(t, 3.5) + 3) for t in C); s.line(*a, *b); s.arrow(*a, -d[0], d[1]); s.leads.append((a, b, val))
        q = (b[0] if d[0] > 0 else b[0] - w, b[1] - 3.5) if d[0] else (b[0] - 3.5, b[1] - 7 if d[1] > 0 else b[1]); v._frame(*q, C)
    def datum(v, x, y, d, L, D=6):
        """база (ГОСТ 2.308, 6): зачернённый треугольник на линии поверхности и буква в рамке; d - направление наружу, D - длина линии"""
        s = v.s; a = v.p(x, y); n = (-d[1], d[0]); h = 3.5; e = h * .577; m = (a[0] + d[0] * h, a[1] - d[1] * h); b = (a[0] + d[0] * (h + D), a[1] - d[1] * (h + D))
        s.o.append(f'<path d="M{m[0]:.2f} {m[1]:.2f}L{a[0] + n[0] * e:.2f} {a[1] - n[1] * e:.2f}L{a[0] - n[0] * e:.2f} {a[1] + n[1] * e:.2f}Z" fill="#000" stroke="none"/>'); s.line(*m, *b); s.leads.append((a, b, L))
        v._frame(*((b[0] if d[0] > 0 else b[0] - 7, b[1] - 3.5) if d[0] else (b[0] - 3.5, b[1] - 7 if d[1] > 0 else b[1])), [L])
    def mark(v, x, y, n, dx=4, dy=4, leader=False):
        """номер отверстия из таблицы (ГОСТ 2.307, рис. 70): рядом с отверстием; если тесно - на полке выноски от оси"""
        a = v.p(x, y); s = v.s; q = (a[0] + dx, a[1] - dy)
        if leader: e = 1 if dx >= 0 else -1; s.line(*a, *q); s.line(*q, q[0] + e * 5, q[1]); s.text(q[0] + e * 2.5, q[1] - GAP, n, 5)
        else: s.text(q[0], q[1] + 2.5, n, 5)
    def cross(v, x, y, r, M=0, turn=0):
        """центровые линии отверстия; M - резьба: тонкая дуга 3/4 окружности не ближе 0,8 мм к контуру (ГОСТ 2.311); дуга открыта справа вверху, turn - поворот разрыва против часовой, градусы: выноска с обозначением резьбы идёт к дуге"""
        a = v.p(x, y)
        if M:
            q = max(M / 2 * v.k, r * v.k + .8); P = [(a[0] + q * math.cos(t), a[1] - q * math.sin(t)) for t in [math.radians(100 + turn + 7.5 * i) for i in range(35)]]; v.s.path([P], THIN, kind='thread')
        R = max(r, M / 2) * v.k; d = dashes(2 * R + 4) if R >= 6 else ''; r = R + 2; v.s.line(a[0] - r, a[1], a[0] + r, a[1], THIN, d, 'axis'); v.s.line(a[0], a[1] - r, a[0], a[1] + r, THIN, d, 'axis')      # у окружностей меньше 12 мм - сплошные (ГОСТ 2.303)
    def axis(v, x0, y0, x1, y1): a, b = v.p(x0, y0), v.p(x1, y1); v.s.line(*a, *b, THIN, dashes(math.dist(a, b)), 'axis')
    def bend(v, x0, y0, x1, y1): a, b = v.p(x0, y0), v.p(x1, y1); v.s.line(*a, *b, THIN, dashes(math.dist(a, b), 2), 'bend')
    def thread(v, x0, y0, x1, y1, d, M, end=True):
        """резьба отверстия в разрезе (ГОСТ 2.311): ось от входа (x0, y0) до конца резьбы (x1, y1), d - диаметр отверстия под резьбу, M - наружный. Две тонкие линии не ближе 0,8 мм к контуру; end - граница резьбы, если отверстие глубже. Ось отдельно: v.axis"""
        a, b = v.p(x0, y0), v.p(x1, y1); L = math.dist(a, b); n = (-(b[1] - a[1]) / L, (b[0] - a[0]) / L); q = max(M / 2 * v.k, d / 2 * v.k + .8)
        for e in (1, -1): v.s.line(a[0] + e * q * n[0], a[1] + e * q * n[1], b[0] + e * q * n[0], b[1] + e * q * n[1], kind='thread')
        if end: v.s.line(b[0] - q * n[0], b[1] - q * n[1], b[0] + q * n[0], b[1] + q * n[1], MAIN)
    def raw(v, x, y, d):
        """знак «без обработки» на поверхности; d - наружу от детали (dx, dy вверх)"""
        a = v.p(x, y); v.s._sign(*a, 3.5, True, math.degrees(math.atan2(d[0], d[1])))
    def zero(v, x0, y0, ax=None, ay=None, hx=0, hy=0, sx=1, sy=1, L=10):
        """начало координат для таблиц (ГОСТ 2.307, рис. 70): на продолжении базовой кромки точка и стрелка оси. hx - насколько выше (+) или ниже угла стрелка ax, hy - насколько правее (+) или левее стрелка ay, мм листа"""
        a = v.p(x0, y0); s = v.s; e = lambda q: 1.5 if q > 0 else -1.5
        if ax: y = a[1] - hx; s.line(a[0], a[1], a[0], y - e(hx)); s.dot(a[0], y); s.line(a[0], y, a[0] + sx * L, y); s.arrow(a[0] + sx * L, y, sx, 0, 4); s.text(a[0] + sx * (L + 3), y + 1.8, ax, 5)
        if ay: x = a[0] + hy; s.line(a[0], a[1], x + e(hy), a[1]); s.dot(x, a[1]); s.line(x, a[1], x, a[1] - sy * L); s.arrow(x, a[1] - sy * L, 0, -sy, 4); s.text(x, a[1] - sy * (L + 1.5) + (0 if sy > 0 else 5), ay, 5)
    def detail(v, x, y, rx, ry, L, dx, dy):
        """выносной элемент: обводка на виде и буква на полке (ГОСТ 2.305, 8.2); rx, ry и сдвиг полки - мм листа"""
        a = v.p(x, y); s = v.s; P = [(a[0] + rx * math.cos(t), a[1] - ry * math.sin(t)) for t in [2 * math.pi * i / 60 for i in range(61)]]; s.path([P], THIN, kind='thin')
        n = math.hypot(dx / rx, dy / ry); q = (a[0] + dx / n, a[1] - dy / n); b = (a[0] + dx, a[1] - dy); e = 1 if dx >= 0 else -1; s.line(*q, *b); s.line(*b, b[0] + e * 7, b[1]); s.leads.append((q, b, L)); s.text(b[0] + e * 3.5, b[1] - GAP, L, 7)
    def cut(v, x0, y0, x1, y1, L, d):
        """след секущей плоскости, d - направление взгляда на листе (dx, dy вверх)"""
        for (a, b) in ((v.p(x0, y0), v.p(x1, y1)), (v.p(x1, y1), v.p(x0, y0))):
            n = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / n, (b[1] - a[1]) / n); v.s.line(a[0], a[1], a[0] + 8 * u[0], a[1] + 8 * u[1], 1)
            q = (a[0] + 2.5 * u[0], a[1] + 2.5 * u[1]); e = (q[0] + 11 * d[0], q[1] - 11 * d[1]); v.s.line(q[0], q[1], *e); v.s.arrow(*e, d[0], -d[1], 5)
            v.s.text(q[0] + 6 * d[0] - u[0] * 5.5, q[1] - 6 * d[1] - u[1] * (6.5 if u[1] > .5 else 5.5) + 3.5, L, 7)      # верхняя буква на 1 мм выше: ножки «Д» почти касались стрелки
    def cuts(v, P, L, d):
        """след ступенчатого разреза: P - точки ломаной в координатах вида, концы не ближе 10,5 мм к контуру; на изломах короткие штрихи (ГОСТ 2.305, 6.5)"""
        Q = [v.p(*q) for q in P]; s = v.s
        for a, b, end in ((Q[0], Q[1], True), (Q[-1], Q[-2], True), *[(Q[i], Q[j], False) for i in range(1, len(Q) - 1) for j in (i - 1, i + 1)]):
            n = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / n, (b[1] - a[1]) / n); m = 8 if end else min(5, n * .45); s.line(*a, a[0] + m * u[0], a[1] + m * u[1], 1, kind='sign')
            if end: q = (a[0] + 2.5 * u[0], a[1] + 2.5 * u[1]); e = (q[0] + 11 * d[0], q[1] - 11 * d[1]); s.line(*q, *e); s.arrow(*e, d[0], -d[1], 5); s.text(q[0] + 6 * d[0] - u[0] * 5.5, q[1] - 6 * d[1] - u[1] * 5.5 + 3.5, L, 7)
    def look(v, x, y, d, L, tx=None, ty=None):
        """стрелка взгляда у вида (ГОСТ 2.305, рис. 14), d - куда смотрим; буква рядом"""
        a = v.p(x, y); b = (a[0] - 14 * d[0], a[1] + 14 * d[1]); v.s.line(*b, *a); v.s.arrow(*a, d[0], -d[1], 6); v.s.text((a[0] + b[0]) / 2 + (tx if tx is not None else 5 if d[1] else 0), (a[1] + b[1]) / 2 - (ty if ty is not None else 2 if d[0] else -3.5), L, 7)
