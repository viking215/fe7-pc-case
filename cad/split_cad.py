"""Рама из трёх частей - левая стойка, полка, правая стойка. Стыки X = 17 и X = 304,3; 4 винта М4×20 снаружи, по 2 с каждой стороны; на торцах полки шипы, в стойках пазы под них."""
import functools
import cadquery as cq
from parts_cad import FRAME_HOLES, W, box, cyl, frame
XL, XR, YS, YB = 17.0, 304.3, 188.0, 195.0     # стыки, низ полки, высота винтов
ZL = (18.85, 53.85)                             # винты М4, слева и справа одинаково (ось z модели)
SEAT = 4.5                                      # глубина под головку Ø7,5
DL, DR = (17.5, 14.5), (19, 16)                 # М4 в полке слева и справа, от торца шипа: сверлить, резьба
# шип-паз ставит стойки вровень по толщине корпуса, по высоте полка лежит на опорах y 188
TT, TD = 3.0, 3.2                               # высота шипа, глубина паза: в торец полки стойка упирается раньше, чем шип в дно
TZ, GZ = (13.38, 59.32), (13.35, 59.35)         # z шипа (45,94 -0,04) и паза (46 +0,05), посередине рамы
TYL, TYR, GYR = 202.0, 200.0, 201.0             # верх шипа слева и справа, верх паза справа: выше ниша портов, до неё 2 мм; слева паз открыт в карман стойки

def lip(x0):
    """фаска 1×45° по контуру окна кабеля карты, y 202, окно от x0 до 45: кабель плоский, втулки нет. У полки такая же снизу, y 188"""
    return cq.Workplane('XZ', origin=((x0 + 45) / 2, 202, 34)).sketch().rect(47 - x0, 22).vertices().fillet(2.5).finalize().extrude(1, taper=45)

def tongue(x, y1, both):
    """шип полки: снизу (и сверху, если паз там закрыт) срезаны углы 3,5×45° под радиус фрезы в пазу"""
    t = cq.Workplane('XY').box(TT, y1 - YS, TZ[1] - TZ[0], centered=False).translate((x, YS, TZ[0])).edges('|X')
    return (t if both else t.edges('<Y')).chamfer(3.5)

groove = lambda x, y1: cq.Workplane('XY').box(TD, y1 - YS, GZ[1] - GZ[0], centered=False).translate((x, YS, GZ[0])).edges('|X').fillet(3)      # паз в стойке, концевая фреза Ø6

@functools.lru_cache(None)
def split():
    f = frame()
    lz = box(-1, -1, -5, XL, 330, 80).union(box(-1, -1, -5, 60, YS, 80)).union(box(-1, 278, -5, 30, 300, 80)); rz = box(XR, -1, -5, 330, 330, 80).union(box(293, -1, -5, 330, YS, 80))
    L, R, M = f.intersect(lz), f.intersect(rz), f.cut(lz).cut(rz)
    R = R.union(box(296, 184, 8, 310.5, YS, 18))                               # вторая опора под полку, сзади
    M = M.cut(box(285, 202, 13, XR + .1, 213, 59.7))   # у портов корпус карты прямоугольный: скругление окна оставлено только щёками по 5 мм
    L, R = L.cut(groove(XL - TD, 206)), R.cut(groove(XR, GYR)); M = M.union(tongue(XL - TT, TYL, False)).union(tongue(XR, TYR, True))
    M = M.cut(box(10, 178, 24, 20, 209, 44))                                      # окно кабеля открыто в торец полки
    q = lip(8); L, M = L.cut(lip(XL - TD)), M.cut(q).cut(q.mirror('XZ', (0, 195, 0)))
    L = L.cut(cq.Workplane('XY', origin=(0, 0, 24)).polyline([(16, YS), (17, YS - 1), (17.5, YS - 1), (17.5, YS + .5), (16, YS + .5)]).close().extrude(20))   # кромка паза под окном кабеля, 1×45°
    for z in ZL:
        L = L.cut(cyl((0, YB, z), 'x', 4.4, 30)).cut(cyl((-1, YB, z), 'x', 7.5, 3 + SEAT)); M = M.cut(cyl((XL - TT, YB, z), 'x', 3.3, DL[0]))
        R = R.cut(cyl((330, YB, z), '-x', 4.4, 40)).cut(cyl((W + 1, YB, z), '-x', 7.5, 1 + SEAT)); M = M.cut(cyl((XR + TT, YB, z), '-x', 3.3, DR[0]))
    return L, M, R
left = lambda: split()[0]
shelf = lambda: split()[1]
right = lambda: split()[2]
def where(p):
    """в какой части отверстие рамы"""
    x, y, _ = p; return 'left' if x < XL or (y < YS and x < 60) or (y > 278 and x < 30) else 'right' if x > XR or (y < YS and x > 293) else 'shelf'
HOLES = {k: [h for h in FRAME_HOLES if where(h[1]) == k] for k in ('left', 'shelf', 'right')}
HOLES['shelf'] += [('П', (XL - TT, YB, z), 'x', 3.3, *DL, 'M4') for z in ZL] + [('Р', (XR + TT, YB, z), '-x', 3.3, *DR, 'M4') for z in ZL]
