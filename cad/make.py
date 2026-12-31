"""Чертежи, STEP и развёртки: python cad/make.py [lid floor left shelf right asm] [insert tray rail panel plate foot holder front back]
Нужны cadquery, ezdxf и Google Chrome. Каждый лист выходит на двух языках. Результат: drawings/cnc - фрезеровка, drawings/laser - лист (DXF 1:1), drawings/print - печать"""
import base64, io, math, os, re, shutil, subprocess, sys, tempfile, time
sys.dont_write_bytecode = True
import cadquery as cq
import parts_cad as P, sheets, split_cad as SP, sheets_split, sheet_cad as C, print_cad as Q, sheets_parts, en
from eskd import plain, project, section, FONT
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(os.path.dirname(HERE), 'drawings'); OUT = ROOT + '/cnc'; [os.makedirs(f'{ROOT}/{k}', exist_ok=True) for k in ('cnc', 'laser', 'print')]
F, L, R, T, B, K = ((0, 0, 1), (1, 0, 0)), ((-1, 0, 0), (0, 0, 1)), ((1, 0, 0), (0, 0, -1)), ((0, 1, 0), (1, 0, 0)), ((0, -1, 0), (1, 0, 0)), ((0, 0, -1), (-1, 0, 0))
JOB = {'lid': ((-P.TL - P.TGAP, -295, -8), '2 Верх рамы', 2.64, {'g': dict(front=F, left=L, right=R, bottom=B, AA=(*F, 12.35), BB=(*R, 201.95), down=((-1, -1, 1), (1, 0, 1)))}),
       'floor': ((-3, 0, 0), '3 Дно', 2.64, {'g': dict(top=T, left=L, right=R, AA=(*F, 36), BB=(*L, -126.5))})}
# рама из трёх частей
SUB = {'left': (0, 0, -8), 'shelf': (-17, -188, -8), 'right': (-298, 0, -8)}
JOB |= {'left': (SUB['left'], '011 Стойка левая', 2.64, {'g': dict(left=L, right=R, AA=(*F, 12.35), BB=(*T, 285), VV=(*T, 195), GG=(*T, 183.5), DD=(*F, 26), iso=((1, 1, 1), (1, 0, -1)), iso2=((-1, 1, 1), (1, 0, 1)))}),
        'shelf': (SUB['shelf'], '012 Полка', 2.64, {'g': dict(front=F, left=L, right=R, top=T, bottom=B, AA=(*F, [(-10, 100, 31.5), (100, 235, 40.9), (235, 300, 36)]), BB=(*R, 266), up=((-1, 1, 1), (1, 0, 1)), down=((-1, -1, 1), (1, 0, 1)))}),
        'right': (SUB['right'], '013 Стойка правая', 2.64, {'g': dict(front=F, left=L, right=R, AA=(*F, 28.35), BB=((0, 1, 0), (0, 0, 1), 238.5), VV=((0, 1, 0), (0, 0, 1), 195), GG=((0, 1, 0), (0, 0, 1), 90), DD=(*F, 12.35), iso=((-1, 1, 1), (1, 0, 1)), iso2=((1, 1, 1), (1, 0, -1)))})}
num = lambda t: [float(q.replace(',', '.').replace('−', '-').replace('*', '')) for q in str(t).split(';')]

def heavy(m, t):
    """масса в штампе t (строка) - не точное округление массы m, кг"""
    return abs(m - num(t)[0]) > .5 * 10 ** -len(t.split(',')[1]) + 1e-6

def check(n, S, shape, mass):
    """размеры лежат на линиях детали, таблицы и масса совпадают с телом"""
    bad = []; ax = {k: [] for k in JOB}
    if n == 'lid': ax[n] = [(x - P.TL - P.TGAP, 0, z) for x in P.TOPSLOT for z in (11, 28.35, 45.7)] + [(0, P.TY - 295, z - 8) for _, z, _ in P.TSCR]
    if n == 'floor': ax[n] = [(x - 3, 0, z) for _, (x, z), _ in P.FLOOR_HOLES] + [(x - 3, 0, b) for x, _, b in P.FLOORSLOT]
    ex = [round(s * q[i], 3) for q in ax[n] for i in (0, 2) for s in (1, -1)], [round(s * q[i], 3) for q in ax[n] for i in (1, 2) for s in (1, -1)]
    if n in SUB:
        o = SUB[n]; q = [tuple(a + b for a, b in zip(h[1], o)) for h in SP.HOLES[n]] + {'left': [(0, 195, z) for z in (10.85, 45.85)] + [(0, P.SYL, z - 8) for z in P.SIDE] + [(0, y, z - 8) for y, z in P.PMAG] + [(0, P.TY, z - 8) for _, z, s in P.TSCR if s > 0], 'right': [(0, 195, z) for z in (10.85, 45.85)] + [(20, P.SYR, z - 8) for z in P.SIDE] + [(8.2, q[0], q[1] - 8) for q in P.CARDSCR + P.PORTS + P.VENTS] + [(20, P.TY, z - 8) for _, z, s in P.TSCR if s < 0] + [(20, 312, z - 8) for z in P.SIDESLOT], 'shelf': []}[n]
        ex = [round(s * p[i], 3) for p in q for i in (0, 2) for s in (1, -1)], [round(s * p[i], 3) for p in q for i in (1, 2) for s in (1, -1)]
    N = 0
    for s in S:
        bad += s.wrong()
        for v in s.views: N += len(v.chk); bad += v.misses(ex)
    m = shape.Volume() / 1e6 * mass
    if heavy(m, S[0].i['mass']): bad.append(('масса', m, S[0].i['mass']))
    for t in [t for s in S for t in s.tables]:
        if n in SUB and t[0][0] == '№':
            G = {}; o = SUB[n]
            for k, p, a, d, l, th, M in SP.HOLES[n]: G.setdefault(k, []).append((*(round(a + b, 2) for a, b in zip(p, o)), l, th, M))
            if len(G) != len([r for r in t[1:] if r[1][0] not in 'Øп']): bad.append(('не все отверстия в таблице', list(G)))
            for row, (k, h) in zip(t[1:], G.items()):
                want = {(x, y, z) for x in num(row[3]) for y in num(row[4]) for z in num(row[5])}; have = {q[:3] for q in h}
                if want != have or row[2] != len(h) or h[0][5].replace('M', 'М') not in row[1]: bad.append(('таблица отверстий', row, have))
                if 'глубина резьбы' in row[1] and f'глубина резьбы {h[0][4]:g}, отверстия {h[0][3]:g}'.replace('.', ',') not in row[1]: bad.append(('глубины', row, h[0]))
        if n == 'floor' and t[0][0] == '№':
            G = {}
            for k, (x, z), d in P.FLOOR_HOLES: G.setdefault(k, set()).add((x - 3, round(z, 2), d))
            for row, h in zip(t[1:], G.values()):
                if {(x, z, 3.3 if row[1][0] == 'М' else num(row[1][1:].split(';')[0])[0]) for x in num(row[3]) for z in num(row[4])} != h or row[2] != len(h): bad.append(('таблица дна', row, h))
    return N, bad

def published(b, path):
    """выпускает STEP и возвращает тело, прочитанное из него: чертёж строится по тому же файлу, что уходит в работу. Деталь внутри файла названа обозначением: иначе в чужом CAD она «Open CASCADE STEP translator»"""
    cq.exporters.export(cq.Workplane(obj=b), path); n = os.path.basename(path)[:-5].replace('СЛАБ', 'SLAB'); s = open(path).read()
    for a in (r"(?<=FILE_NAME\()'[^']*'", r"(?<= PRODUCT\()'[^']*',\s*'[^']*'"): s, k = re.subn(a, f"'{n}','{n}'" if 'PRODUCT' in a else f"'{n}'", s); assert k == 1, (path, a, k)
    open(path, 'w').write(s); q = cq.importers.importStep(path).val(); assert q.isValid() and abs(q.Volume() / b.Volume() - 1) < 1e-6, f'STEP не совпал с телом: {path}'; return q

def make(n):
    t0 = time.time(); off, name, rho, V = JOB[n]; code = name if n in SUB else '00' + name; out = OUT; w = (getattr(SP, n) if n in SUB else P.PARTS[n])(); so = w.solids().vals()
    assert len(so) == 1 and so[0].isValid(), f'{n}: тело не одно или повреждено'
    b = published(so[0].translate(cq.Vector(*off)), f'{out}/SLAB.000000.{code.split()[0]}.step')
    G = {g: {k: (plain if k[:3] == 'iso' else project if len(a) == 2 else section)(b, *a) for k, a in q.items()} for g, q in V.items()}
    f = lambda: getattr(sheets_split if n in SUB else sheets, n)(G); S = f()
    N, bad = check(n, S, b, rho); printpdf(S, f'{out}/СЛАБ.000000.{code}.pdf', f)
    print(f'{name}: концов размеров проверено {N}, ошибок {len(bad)}; {time.time() - t0:.0f} с'); [print('  ', q) for q in bad]
    for i, s in enumerate(S): [print(f'   лист {i + 1} накладка:', q) for q in s.overlaps()]

def printpdf(S, path, build):
    """два листа: по-русски (СЛАБ…) и по-английски (SLAB…, словарь en.py)"""
    E = en.english(build); d, f = os.path.split(path); m = re.match(r'СЛАБ\.(\S+)( СБ)? (.*)\.pdf', f); onepdf(S, path); onepdf(E, f'{d}/SLAB.{m[1]}{" AD" if m[2] else ""} {en.T[m[3]]}.pdf')
    [print('   без перевода:', q) for q in sorted(en.missing)]; en.missing.clear(); [print(f'   лист {i + 1}, англ., накладка:', q) for i, s in enumerate(E) for q in s.overlaps()]

def onepdf(S, path):
    W, H = S[0].W, S[0].H; b = io.BytesIO(); FONT.save(b); font = base64.b64encode(b.getvalue()).decode(); d = tempfile.mkdtemp(); pdf = f'{d}/o.pdf'
    open(d + '/o.html', 'w').write(f'<!doctype html><meta charset=utf8><title>{os.path.basename(path)[:-4]}</title><style>@font-face{{font-family:osifont;src:url(data:font/ttf;base64,{font})}}@page{{size:{W}mm {H}mm;margin:0}}body{{margin:0}}svg{{display:block;break-after:page}}svg:last-child{{break-after:auto}}</style>' + ''.join(s.svg() for s in S))
    p = subprocess.Popen(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless', f'--user-data-dir={d}/c', '--no-pdf-header-footer', f'--print-to-pdf={pdf}', f'file://{d}/o.html'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    z = -1
    for _ in range(100):
        time.sleep(.25); q = os.path.getsize(pdf) if os.path.exists(pdf) else 0
        if q and q == z: break
        z = q
    p.kill(); p.wait(); shutil.copy(pdf, path); shutil.rmtree(d, ignore_errors=True)

def asm():
    e = cq.Vector(0, 0, -8); B = [w.val().translate(e) for w in SP.split()]; u = cq.Compound.makeCompound(B); N = cq.Compound.makeCompound([f().solids().vals()[0].translate(e) for f in (P.PARTS['lid'], PART['insert'][3])])      # верх и вставка: на листе только обстановка
    G = dict(front=project(u, *F), near=project(N, *F)['v'], left=project(u, *L), AA=section(u, *T, 195), cut=[section(b, *T, 195)['s'] for b in B])   # линии - с общего тела, штриховка у каждой детали своя
    f = lambda: sheets_split.asm(G); S = f(); bad = [q for s in S for q in s.wrong()] + [q for s in S for v in s.views for q in v.misses()]; m = sum(b.Volume() for b in B) / 1e6 * 2.64 + 4 * .0025   # винт М4×20 - около 2,5 г
    if heavy(m, S[0].i['mass']): bad.append(('масса', m, S[0].i['mass']))
    printpdf(S, OUT + '/СЛАБ.000000.010 Рама.pdf', f); print(f'010 Рама: ошибок {len(bad)}; {m:.3f} кг'); [print('  ', q) for q in bad]
    for i, s in enumerate(S): [print(f'   лист {i + 1} накладка:', q) for q in s.overlaps()]

# ---- вставка, листовые и печатные детали: папка, номер, название, тело, сдвиг начала координат, плотность, виды, оси и вершины до скруглений (для проверки размеров)
Z = ((0, 0, 1), (1, 0, 0))
cyls = lambda b: [((o := e.arcCenter()).toTuple(), 2 * e.radius()) for e in b.Edges() if e.geomType() == 'CIRCLE' and e.IsClosed()]   # полные окружности тела: центр, диаметр
PART = {
    'insert': ('cnc', '008', 'Вставка у карты', lambda: P.insert(), (-14.3, -212.4, -P.Z1), 2.64, dict(front=F, AA=(*B, -40)), []),
    'tray': ('laser', '009', 'Поддон платы', C.tray, (-C.TX0, -3, -3.5), 7.85, dict(front=F, top=T, AA=(*L, -6.9), AB=(*L, -19)), [(0, 0, 8), (0, C.TRAY_BEND, 0)]),
    'rail': ('laser', '014', 'Рейка карты', C.rail, (-46 - C.RDX, -C.RY0, -C.RZ0), 7.85, dict(front=F, left=L, top=T), [(6.5, y, z) for y in (31, 58.4) for z in (7.9, 18.9, 21.9)] + [(14 + C.BA + 28, 14 + C.BA + 28, 0), (14 + C.BA + 55.4, 14 + C.BA + 55.4, 0), (0, 6.5, 0), (0, C.RAIL_BEND, 0)]),
    'panel': ('laser', '007', 'Панель на торце', C.panel, (0, 0, 0), 7.85, dict(side=((0, 0, 1), (0, 1, 0))), [(12.5, 141.1, 0), (30.5, 141.1, 0), (21.5, 168.6, 0)]),
    'plate': ('laser', '016', 'Пластина портов', C.plate, (0, 0, 0), 2.67, dict(side=((0, 0, 1), (0, 1, 0))), [(11, 22.9, 0), (29, 22.9, 0), (20, 50.4, 0)]),
    'holder': ('print', '017', 'Держатель кнопки', Q.holder, (-P.PX - C.LT, -P.KY + 9.5, -P.ZM + 16.5), 1.07, dict(left=L, AA=((0, 1, 0), (0, 0, 1), 9.5)), []),
    'foot': ('print', '004', 'Лапа', Q.foot, (0, Q.TOP, Q.OUT), 1.07, dict(left=L, end=K, topz=((0, 1, 0), (0, 0, 1))), [(0, y + Q.TOP, z + Q.OUT) for z, y in Q.FP]),
    'front': ('print', '005', 'Крышка с прорезями', lambda: P.cover(True), (-3, -3.4, -P.D), 1.07, dict(face=K, left=R, top=((0, 1, 0), (-1, 0, 0)), AA=(*R, 312 - 36.857), BB=(*R, 312 - 13), CC=((0, 1, 0), (-1, 0, 0), 40)), [(x - 3, y - 3.4, 0) for x, y in P.MAG]),
    'back': ('print', '006', 'Крышка глухая', lambda: P.cover(False), (-3, -3.4, 0), 1.07, dict(face=F, left=L, top=T, AA=(*L, -104), BB=(*L, -16), VV=(*L, -290), CC=(*T, 40)), [(x - 3, y - 3.4, 0) for x, y in (P.MAGB, *P.MAGT)])}
DXF = {'tray': (C.tray_flat, '009-tray-st1.5'), 'rail': (C.rail_flat, '014-bracket-st1.5'), 'panel': (C.panel, '007-panel-st1.5'), 'plate': (lambda: C.plate(False), '016-plate-al2')}

def part(n):
    t0 = time.time(); d, code, name, fn, off, rho, V, ax = PART[n]; out = f'{ROOT}/{d}/SLAB.000000.{code}'; w = fn(); so = w.solids().vals()
    assert len(so) == 1 and so[0].isValid(), f'{n}: тело не одно или повреждено'
    b = so[0].translate(cq.Vector(*off))
    if n == 'insert':
        b = published(b.translate(cq.Vector(0, 0, 5)), out + '.step').translate(cq.Vector(0, 0, -5)); m = w.mirror('XY'); assert m.val().isValid(); published(m.translate((off[0], off[1], P.Z1)).val(), out + '-01.step')
    else: b = published(b, out + '.step')
    G = {k: project(b, *a) if len(a) == 2 else section(b, *a) for k, a in V.items()}
    H = cyls(b); ax = ax + [c for c, _ in H]
    if n in DXF:
        fl = DXF[n][0](); FL = fl.val(); assert FL.isValid() and len(fl.solids().vals()) == 1; ct = C.dxf(fl, f'{ROOT}/laser/{DXF[n][1]}.dxf'); G['flat'] = project(FL, *Z); ax += [c for c, _ in cyls(FL)]; print('  ', DXF[n][1], 'контуров', len(ct), 'габарит', *(round(v, 2) for v in (FL.BoundingBox().xlen, FL.BoundingBox().ylen)))
    f = (lambda: getattr(sheets_parts, n)(G)) if n not in ('front', 'back') else lambda: sheets_parts.cover(G, n == 'front'); S = f()
    ex = [round(s * q[i], 3) for q in ax for i in (0, 1, 2) for s in (1, -1)]; bad = [q for s in S for q in s.wrong()] + [q for s in S for v in s.views for q in v.misses((ex, ex))]; N = sum(len(v.chk) for s in S for v in s.views)
    m = b.Volume() / 1e6 * rho
    if heavy(m, S[0].i['mass']): bad.append(('масса', m, S[0].i['mass']))
    if n == 'plate': H = [((c[1], c[0], 0), d) for c, d in H]            # на листе деталь лежит на боку
    for t in [t for s in S for t in s.tables if t[0][0] == '№']:       # отверстия таблицы есть в теле, и лишних нет
        for row in t[1:]:
            q = [(x, y) for x in num(row[3]) for y in num(row[4])]
            if len(q) != row[2] or any(not any(abs(c[0] - x) < .01 and abs(c[1] - y) < .01 or row[4] == '0' and abs(c[0] - x) < .01 and c[1] < 2 for c, _ in H) for x, y in q): bad.append(('таблица отверстий', row))
        if sum(row[2] for row in t[1:]) != len({(round(c[0], 2), round(c[1], 2) if c[1] > 2 else 0) for c, _ in H}): bad.append('отверстий в таблице не столько, сколько в теле')
    printpdf(S, f'{ROOT}/{d}/СЛАБ.000000.{code} {name}.pdf', f); print(f'{code} {name}: концов размеров проверено {N}, ошибок {len(bad)}; {m:.4f} кг; {time.time() - t0:.0f} с'); [print('  ', q) for q in bad]
    for i, s in enumerate(S): [print(f'   лист {i + 1} накладка:', q) for q in s.overlaps()]

if __name__ == '__main__':
    for n in sys.argv[1:] or [*JOB, 'asm', *PART]: asm() if n == 'asm' else part(n) if n in PART else make(n)
