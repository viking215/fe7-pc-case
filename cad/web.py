"""Сетки деталей для страницы: python cad/web.py -> src/split.js (запускать после правки split_cad.py, потом tools/build.py)"""
import base64, os, sys
sys.dont_write_bytecode = True
import numpy as np, split_cad as SP, parts_cad as P, sheet_cad as C, print_cad as Q
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'split.js')
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
o = []
for k, w in zip(('left', 'shelf', 'right', 'lid', 'ins', 'floor', 'front', 'back', 'tray', 'key'), (*SP.split(), P.lid(), P.insert(), P.floor(), P.cover(True), P.cover(False), C.tray(False), Q.holder(False))):   # поддон и держатель кнопки — без отверстий: их сверлит страница
    v, t = w.val().tessellate(.03, .15); V = np.round(np.array([p.toTuple() for p in v]) * 100); T = np.array(t)
    assert abs(V).max() < 32768 and len(V) < 65536
    o.append(f"{k}:['{b64(V.astype('<i2'))}','{b64(T.astype('<u2'))}']"); print(k, len(V), 'вершин', len(T), 'треугольников')
def seam(shelf):   # контур торцов полки: линия стыка
    o = []
    for e in shelf.val().Edges():
        q = [p.toTuple() for p in e.positions([0, 1] if e.geomType() == 'LINE' else [i / 12 for i in range(13)])]
        if any(all(abs(p[0] - x) < 1e-3 for p in q) for x in (SP.XL, SP.XR)): o += [[round(c, 2) for c in p] for a in zip(q, q[1:]) for p in a]
    return o
R = lambda x: round(x, 2); D = lambda q: (q[0], f'{q[1]:g} / {q[0]:g}'.replace('.', ','))      # глубина сверления и подпись «резьба / сверлить»
S = [[0, [R(2 + SP.SEAT), SP.YB, z], 1, R(SP.XL - SP.TT - 2 - SP.SEAT), *D(SP.DL)] for z in SP.ZL] + [[2, [R(318 - SP.SEAT), SP.YB, z], -1, R(318 - SP.SEAT - SP.XR - SP.TT), *D(SP.DR)] for z in SP.ZL]
# винты верха М3×20 с торцов: точка под головкой, направление, начало резьбы, глубина сверления, подпись
V = [[[x, P.TY, R(z)], s, R(P.TL + P.TGAP - x if s > 0 else x - P.TR + P.TGAP), 8.95 if s > 0 else 12.95, 'насквозь' if s > 0 else '11 / 13'] for x, z, s in P.TSCR]
import json
open(OUT, 'w').write('// создано cad/web.py, руками не править; координаты модели ×100\nconst SPLIT={' + ',\n'.join(o) + ',\nseam:' + json.dumps(seam(SP.shelf()), separators=(',', ':')) + ',\n// часть, точка под головкой, направление, начало резьбы, глубина сверления, подпись; М4×20 вдоль x\nscrews:' + json.dumps(S, ensure_ascii=False) + ',\ncap:' + json.dumps(V, ensure_ascii=False) + '};\n')
