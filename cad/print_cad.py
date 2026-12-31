"""Детали для печати: лапа и держатель кнопки (крышки - cover() в parts_cad.py). Оси и размеры те же, что в src/app.js (мм)."""
import cadquery as cq
from parts_cad import D, KX, KY, PX, ZM, box, cover, cyl
from sheet_cad import KEYSCR, LT
OUT, TOP, LEG = 26.0, 28.0, 8.2                          # вынос за корпус; высота без резины; толщина под винтом М4×10: при 8,1 конец мог упереться в блок питания
FP = [(-OUT, -TOP), (6, -TOP), (17, -LEG), (D - 17, -LEG), (D - 6, -TOP), (D + OUT, -TOP), (D + OUT, -TOP + 5), (D - 1, 0), (1, 0), (-OUT, -TOP + 5)]   # (z, y)
FOOT_X, FOOT_Z = 8.0, (22.4, 50.4)
def foot():
    """x 0…14, y вверх, верхняя плоскость y = 0; левая и правая одинаковые"""
    f = cq.Workplane('ZY').polyline(FP).close().extrude(-14).edges('|X').fillet(2).faces('<X or >X').edges().chamfer(.8)
    for z in FOOT_Z: f = f.cut(cyl((FOOT_X, -40, z), 'y', 4.4, 60))
    return f

KT, KCUT = 1.5, 14.0                                     # пластина под защёлки переключателя MX и вырез в ней: Cherry, 1,5 ±0,1 и 14 ±0,05
def holder(holes=True):
    """держатель кнопки: два столбика к пластине портов (x 3,7) и между ними пластина 1,5 с вырезом 14×14, лицо x KX"""
    a = PX + LT; h = box(KX, KY - 9.5, ZM - 10, KX + KT, KY + 9.5, ZM + 10, 1.5, 'X')   # углы R1,5: острые упирались в скругление окна
    for s in (-1, 1): h = h.union(box(a, KY - 7.6, min(ZM + s * 10, ZM + s * 16.5), KX + KT, KY + 7.6, max(ZM + s * 10, ZM + s * 16.5)).edges('|X and ' + ('>Z' if s > 0 else '<Z')).fillet(3))   # углы R3, как у окна стойки
    h = h.cut(box(0, KY - KCUT / 2, ZM - KCUT / 2, 30, KY + KCUT / 2, ZM + KCUT / 2))
    for s in (-1, 1) if holes else (): h = h.cut(cyl((a - 1, KY, ZM + s * KEYSCR), 'x', 2.5, 10))
    return h.clean()
