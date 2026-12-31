"""Детали из листа: поддон платы, рейка карты, панель на торце, пластина портов под ней. Для каждой: согнутое тело, развёртка и контуры для DXF.
Оси и размеры те же, что в src/app.js (мм). Гиб: внутренний радиус R, коэффициент K = 0,4 - допущение."""
import math
import cadquery as cq
from parts_cad import KY, PLSCR, PTOP, ZM, box, cyl, rrect
T, R, K = 1.5, 1.5, .4                                   # сталь 1,5; внутренний радиус; положение нейтрального слоя
BA = math.pi / 2 * (R + K * T)                           # длина дуги гиба 90° на развёртке, 3,30
STUD, TAP, PASS = 4.22, 2.5, 3.4                         # отверстия: стойка SO-M3-8 (по каталогу PEM, +0,08), под метчик М3, проходное

def ring(ax, c, a0, l0, l1):
    """четверть кольца гиба вдоль оси ax от l0 до l1; c - центр, a0 - начальный угол"""
    pl = cq.Plane(origin=(c[0], c[1], l0), xDir=(1, 0, 0), normal=(0, 0, 1)) if ax == 'z' else cq.Plane(origin=(l0, c[0], c[1]), xDir=(0, 1, 0), normal=(1, 0, 0))
    p = lambda r, a: (r * math.cos(math.radians(a)), r * math.sin(math.radians(a))); q = R + T
    return cq.Workplane(pl).moveTo(*p(R, a0)).lineTo(*p(q, a0)).threePointArc(p(q, a0 + 45), p(q, a0 + 90)).lineTo(*p(R, a0 + 90)).threePointArc(p(R, a0 + 45), p(R, a0)).close().extrude(l1 - l0)

def edges(w, *pts):
    """кромки вдоль z рядом с точками (x, y)"""
    return w.edges(cq.selectors.BoxSelector((-1e4, -1e4, -1e4), (1e4, 1e4, 1e4))).edges('|Z').filter(lambda e: any(math.hypot(e.Center().x - x, e.Center().y - y) < .01 for x, y in pts))

# ---- поддон: пластина z 3,5…5, полка внизу к плате, z до 24
TX0, TX1, TX2 = 138.0, 307.5, 282.0                      # левый край (до стоек платы не меньше 6), правый, конец полки
STUDS = [(299.84, 176.65), (144.9, 176.65), (276.98, 19.17), (144.9, 19.17)]
TRAY_CSK, TRAY_LEG, LEGZ = [(157, 186.2), (283, 186.2)], (152, 220, 272), 17.0
WIN = ((191.5, 25.5, 108, 105.5, 4), (181, 138.5, 92, 27.5, 4))   # вырезы: пластина сокета с радиатором, нижний M.2
RELIEF = (282.0, 284.0, 7.5)                             # разгрузка у конца полки: x, x, до y

def _plate(holes):
    p = edges(box(TX0, 3, 3.5, TX1, 189, 5), (TX0, 189), (TX1, 189), (TX1, 3)).fillet(8).cut(box(TX0 - 1, 0, 0, RELIEF[1], 6, 9))
    p = p.cut(box(RELIEF[0], 0, 0, RELIEF[1], RELIEF[2], 9)).cut(cyl(((RELIEF[0] + RELIEF[1]) / 2, RELIEF[2], 0), 'z', RELIEF[1] - RELIEF[0], 9))
    for w in WIN: p = p.cut(cq.Workplane(obj=cq.Solid.extrudeLinear(rrect(w, 0), [], cq.Vector(0, 0, 9))))
    if holes:
        for x, y in STUDS: p = p.cut(cyl((x, y, 0), 'z', STUD, 9))
        for x, y in TRAY_CSK: p = p.cut(cyl((x, y, 0), 'z', PASS, 9))
    return p
def tray(holes=True):
    f = _plate(holes)
    if holes:
        for x, y in TRAY_CSK: f = f.cut(cq.Workplane(obj=cq.Solid.makeCone(3, 1.7, 1.3, cq.Vector(x, y, 3.5), cq.Vector(0, 0, 1))))   # потай 90° Ø6 со стороны крышки
    leg = box(TX0, 3, 6.5, TX2, 4.5, 24); leg = leg.edges('|Y and >Z').fillet(2)
    if holes:
        for x in TRAY_LEG: leg = leg.cut(cyl((x, 0, LEGZ), 'y', TAP, 9))
    return f.union(ring('x', (6, 6.5), 180, TX0, TX2)).union(leg).clean()
def tray_flat():
    """вид со стороны платы, полка внизу, гиб на себя; пластина на своём месте, полка развёрнута вниз"""
    y = 6 - BA; leg = box(TX0, y - 17.5, 3.5, TX2, y, 5); leg = leg.edges('|Z and <Y').fillet(2)
    for x in TRAY_LEG: leg = leg.cut(cyl((x, y - (LEGZ - 6.5), 0), 'z', TAP, 9))
    return _plate(True).union(box(TX0, y, 3.5, TX2, 6, 5)).union(leg).clean().translate((-TX0, 17.5 + BA - 6, -3.5))
TRAY_BEND = 17.5 + BA / 2                                # середина гиба от нижнего края развёртки

# ---- рейка карты: стенка x 62…63,5, полка к полке рамы, x 46,5…60,5. Чертится на RDX левее и сдвигается: карта 241,5, а не 242
RZ0, RZ1, RY0, RTOP, RLO = 20.6, 47.4, 202.0, 303.0, 213.5
RDX = .5
RAIL_CARD, RAIL_FRAME = [(42.5, 233), (42.5, 260.4)], [(53 - RDX, 28.5), (53 - RDX, 39.5)]   # овалы: (z, y) 3,4×5 к карте, измерено 2026-12-29; (x, z) 6×3,4 к раме
def slot2(x, y, w, h):
    """овал w×h с центром (x, y) вдоль z"""
    return cq.Workplane('XY', origin=(x, y, -1)).slot2D(max(w, h), min(w, h), 90 if h > w else 0).extrude(10)
def rail_flat():
    """вид с внутренней стороны гиба: полка внизу, гиб на себя; x листа = z модели"""
    u = lambda y: y - 205 + 14 + BA; m = RZ0
    w = box(0, u(RLO), 0, RZ1 - m, u(RTOP), T).edges('|Z').chamfer(2).union(box(3, 14 + BA, 0, RZ1 - m - 3, u(RLO) + 3, T)).union(box(4, 14 - .5, 0, RZ1 - m - 4, 14 + BA, T))
    w = w.union(box(4, 0, 0, RZ1 - m - 4, 14, T).edges('|Z and <Y').chamfer(2))
    for z, y in RAIL_CARD: w = w.cut(slot2(z - m, u(y), 3.4, 5))
    for x, z in RAIL_FRAME: w = w.cut(slot2(z - m, x - 46, 3.4, 6))
    return w.clean()
RAIL_BEND = 14 + BA / 2
def rail():
    a = box(RZ0, RLO, 61.5, RZ1, RTOP, 63).edges('|Z').chamfer(2).union(box(RZ0 + 3, 205, 61.5, RZ1 - 3, RLO + 3, 63))
    for z, y in RAIL_CARD: a = a.cut(slot2(z, y, 3.4, 5).translate((0, 0, 60)))
    a = a.rotate((0, 0, 0), (0, 1, 0), 90).mirror('XY')                      # (z, y, x) -> (x, y, z)
    s = box(46, RZ0 + 4, 0, 60, RZ1 - 4, T).edges('|Z and <X').chamfer(2)
    for x, z in RAIL_FRAME: s = s.cut(slot2(x, z, 6, 3.4))
    s = s.rotate((0, 0, 0), (1, 0, 0), 90).mirror('XY').translate((0, RY0 + T, 0)).mirror('XY')
    if s.val().BoundingBox().zmin < 0: s = s.mirror('XY')
    return a.union(s).union(ring('z', (60, 205), -90, RZ0 + 4, RZ1 - 4)).clean().translate((RDX, 0, 0))

# ---- панель на торце: сталь 1,5, x 0…1,5, без гибки и винтов, держат 4 магнита в стойке. PZ0, PY0 - угол панели (z, y), середина ZM - по середине рамы
PZ0, PY0 = ZM - 21.5, 2.9
PAN_KEY, PAN_C, PAN_A = (ZM, KY), (ZM - 9, 144), (ZM + 9, 144)             # кнопка, USB-C, USB-A: центры z, y
def keywin(a, r): return box(PAN_KEY[0] - a / 2, PAN_KEY[1] - a / 2, -1, PAN_KEY[0] + a / 2, PAN_KEY[1] + a / 2, 9, r)   # квадратный вырез под кейкап 18,1
def panel():
    """x листа = z модели, вид снаружи. Вырезы: 19×19 под кейкап, USB-C 7,2×13,2, USB-A 6,6×14"""
    p = box(PZ0, PY0, 0, PZ0 + 43, PTOP, T, 3).cut(keywin(19, 1.5))
    p = p.cut(slot2(*PAN_C, 7.2, 13.2)).cut(box(PAN_A[0] - 3.3, PAN_A[1] - 7, -1, PAN_A[0] + 3.3, PAN_A[1] + 7, 9, .5))
    return p.translate((-PZ0, -PY0, 0))

# ---- пластина портов: АМг3 2 мм, под панелью; на ней держатель кнопки и оба USB, к стойке 4 × М3×8 потай
LZ0, LY0, LT = ZM - 20, 121.1, 2.0
KEYSCR = 13.5                                            # винты держателя кнопки: z = ZM ± 13,5, y = KY
PLATE_CSK = [(z, y, 3.4, 6.4) for y in PLSCR for z in (ZM - 16, ZM + 16)] + [(ZM + s * KEYSCR, KY, 3.4, 6.4) for s in (-1, 1)] + [(PAN_C[0], PAN_C[1] + s, 3.4, 6.4) for s in (-10, 10)] + [(PAN_A[0], PAN_A[1] + s, 2.9, 5.6) for s in (-10, 10)]   # z, y, отверстие, зенковка 90° с лица: чуть больше головок по ГОСТ Р ИСО 14581 (6,3 и 5,5), над ними панель
def plate(csk=True):
    """x листа = z модели, вид снаружи, лицо z = 2"""
    p = box(LZ0, LY0, 0, LZ0 + 40, LY0 + 66.8, LT, 3).cut(keywin(19.6, 1.5))
    p = p.cut(slot2(*PAN_C, 7.2, 13.2)).cut(box(PAN_A[0] - 4.25, PAN_A[1] - 7, -1, PAN_A[0] + 4.25, PAN_A[1] + 7, 9, .5))
    for z, y, d, k in PLATE_CSK:
        p = p.cut(cyl((z, y, -1), 'z', d, 9))
        if csk: p = p.cut(cq.Workplane(obj=cq.Solid.makeCone(k / 2, d / 2, (k - d) / 2, cq.Vector(z, y, LT), cq.Vector(0, 0, -1))))
    return p.translate((-LZ0, -LY0, 0))

def contours(flat):
    """контуры плоской детали: [('circle', x, y, d)] и [('poly', [(x, y, bulge)…])]"""
    f = flat.faces('>Z').vals(); assert len(f) == 1; out = []
    for w in f[0].Wires():
        E = []
        for e in w.Edges():
            if e.geomType() == 'CIRCLE' and e.IsClosed(): out.append(('circle', e.arcCenter().x, e.arcCenter().y, 2 * e.radius())); break
            a, m, b = (e.positionAt(t) for t in (0, .5, 1)); assert e.geomType() in ('LINE', 'CIRCLE'), e.geomType()
            h = 0
            if e.geomType() == 'CIRCLE':                      # bulge = стрела / полухорда, плюс - против часовой
                c = math.hypot(b.x - a.x, b.y - a.y) / 2; mx, my = (a.x + b.x) / 2, (a.y + b.y) / 2; h = math.hypot(m.x - mx, m.y - my) / c * (1 if (b.x - a.x) * (m.y - a.y) - (b.y - a.y) * (m.x - a.x) < 0 else -1)
            E.append(((a.x, a.y), (b.x, b.y), h))
        else:
            P = []; cur = E.pop(0); P.append((*cur[0], cur[2])); end = cur[1]; start = cur[0]
            while E:
                k = next(i for i, q in enumerate(E) if min(math.dist(q[0], end), math.dist(q[1], end)) < 1e-4); q = E.pop(k)
                if math.dist(q[0], end) < 1e-4: P.append((*q[0], q[2])); end = q[1]
                else: P.append((*q[1], -q[2])); end = q[0]
            assert math.dist(end, start) < 1e-4, 'контур не замкнут'; out.append(('poly', P))
    return out

def dxf(flat, path):
    import ezdxf
    d = ezdxf.new('R2000', units=4); d.layers.add('REZ', color=7); m = d.modelspace(); C = contours(flat)      # мм; только рез, ничего лишнего
    for c in C:
        if c[0] == 'circle': m.add_circle(c[1:3], c[3] / 2, dxfattribs={'layer': 'REZ'})
        else: m.add_lwpolyline(c[1], format='xyb', close=True, dxfattribs={'layer': 'REZ'})
    d.saveas(path); return C

SHEET = {'009': ('Поддон платы', tray, tray_flat, TRAY_BEND), '014': ('Рейка карты', rail, rail_flat, RAIL_BEND), '007': ('Панель на торце', panel, panel, None), '016': ('Пластина портов', plate, lambda: plate(False), None)}
