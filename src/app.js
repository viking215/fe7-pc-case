'use strict';
// Оси: x вправо, y вверх, z от задней стороны к передней. Все размеры в мм.
const CARD = { L: 241.5, H: 97.8, T: 40, full: 112 }; // RTX 5070 FE без планки, измерено 2026-12-29; full — по спецификации, вместе с контактами PCIe: 97,8 + 14,1 = 111,9, сходится
const TAB = 6.8; // стык рамы с верхом ниже верха корпуса карты: y 295
const BOLT = [[4.5, 6.4], [4.5, 34.1], [85.5, 6.4], [85.5, 34.1]], WEB = 1.2; // карта стоит без родной планки, на её же 4 винтах: от низа корпуса карты и от стороны вентиляторов, измерено 2026-12-29 с погрешностью, совпало с фото; WEB — стенка стойки, она же WEB в cad/parts_cad.py
const RC = 15, FING = 14.1, PZ = 34.5; // измерено 2026-12-29: RC ±1 по обводке угла на миллиметровке; контакты ниже корпуса; PZ — лицевая плоскость платы карты от стороны вентиляторов
const PWR = { a: 141, b: 161, c: 145.5, dep: 5.5, z0: 9.9, z1: 31, len: 15 }; // гнездо 12V-2x6: ниша 141…161 мм от торца с портами и 9,9…31 от стороны вентиляторов, измерено 2026-12-29; c — середина гнезда на глубине dep, взята так, чтобы штекер выходил посередине ниши: допущение; len — вылет штекера, допущение. Разъём смотрит под ≈45° в сторону дальнего торца
const TOPGAP = 20.2; // от карты до верха корпуса: штекер и изгиб кабеля ≈15 мм + стенка
// // радиус углов карты и вылет контактов, с фото 5070 FE
const PSU = { W: 125, H: 100, T: 63.5 }; // Thermaltake Toughpower SFX 750W Gold: корпус 100, розетка и выключатель выступают ещё на ≈3,8 (с фото)
const COOL = { W: 94.5, H: 95, T: 47 };    // Thermalright AXP90-X47, чертёж производителя: 95 вдоль рёбер, 94,5 поперёк вместе с загибами трубок. Крепление АМ5 90×54, длинной стороной вдоль рёбер: на этой плате рёбра всегда стоят вертикально
const ITX = 170, WALL = 2, STAND = 9.5, PCB = 1.6, LID = 7.6; // LID: крышка CPU над платой
const GAP = 3;                             // вентиляторы до крышки (плита 2,4, до неё 2,6); без проставок
const q = new URLSearchParams(location.hash.slice(1));
const S = { plate: true, rail: q.get('rail') !== '0', tray: q.get('tray') !== '0', feet: q.get('feet') !== '0', end: q.get('end') !== '0', mount: q.get('mount') === '1', view: q.get('view') || 'front', front: q.get('front') === '1', back: q.get('back') !== '0', pocket: q.get('pocket') === '1', lid: q.get('lid') !== '0', fix: q.get('fix') === '1', wire: q.get('wire') === '1', frame: q.get('frame') !== '0', gpu: q.get('gpu') !== '0', dims: q.get('dims') === '1', labels: q.get('labels') === '1', air: q.get('air') === '1', hw: q.get('hw') !== '0', open: q.get('open') === '1', seq: q.get('seq') || '', step: +q.get('step') || 1 };
if (q.get('shot')) document.body.classList.add('shot');
// MSI MPG B850I Edge Ti WiFi. u — от края с портами, v — от края у разъёма питания процессора; u, w, v, h. В плане — по официальному рендеру (масштаб по отверстиям платы, ±0,5…1) и чертежу в инструкции, с. 27
const B = { cpu: [84.9, 59.6], ddr: [[137.3, 7.2], [147, 7.2]], ddrV: [1, 145], atx: [160.2, 10, 24.2, 52.3], eps: [8.5, 18.3, -1.2, 10.9],
  pcie: [42, 89.3, 158.5, 8], m2: [36.7, 92.8, 120.4, 36.2], fans: [[156.5, 5.4, 12.9, 10.2], [164.8, 5.2, 12.9, 10.2], [129.5, 5.5, 143.8, 9.8]], panel: [39, 12.6, 151.5, 5.1] };
const VRM = { u: 30, h: 41, u1: 37, h1: 13, u2: 47, h2: 9, v: 11.6 }; // кожух у портов: высокая часть до 30 мм от края, ниже заглушки (42); за ней полоса до 37 и низкая ступень до 47 под загибами трубок кулера. Высоты полосы и ступени — расчёт по двум фото TechPowerUp, ±1,5
const SHD = { x: 3.4, f: 2.5, m: 2.4, y0: -4.5, y1: 157.8, z0: 5.8, z1: 42.2 }; // заглушка портов, по снимкам iXBT ±0,3, не измерено: фланец 162,3 × 48 — концы по v, ниже и выше лицевой стороны платы; f — его вылет за край платы, x — вылет белого поля, m — на столько поле у́же фланца с каждой стороны. По ATX 2.2 (рис. 4) под фланец отведена зона 2,54 мм вокруг проёма 158,75 × 44,45: v −5,16…158,67, от −6,35 до +43,18
const FOOT = 30, OUT = 26; // ножки: высота с резиной и вынос за корпус с каждой стороны, предложение
const ITXH = [[10.16, 163.65], [165.1, 163.65], [33.02, 6.17], [165.1, 6.17]]; // отверстия платы: от края с портами и от края напротив слота, Mini-ITX 2.0, рис. 3
const RAM_H = 34; // высота памяти: допущение
function layout(c) {
  const g = {}, st = STAND; // 6,5 мм от поддона (он на 3…4,5 мм от внутренней грани крышки), обычная высота стоек 6,35
  g.W = Math.max(8 + 2 + PSU.W + 5 + ITX + 8, c.L + 26);
  g.D = WALL + st + PCB + LID + COOL.T + GAP + WALL;
  g.f0 = 8; g.f1 = g.f0 + 56.7; // спереди и сзади крышки выступают из рамы поровну, по 8 мм
                                // рама
  g.boardX = g.W - 8 - ITX; g.boardY = 13; // 13, а не 5: под платой стенка дна с винтами сбоку, а защёлку 8 pin можно отжать снизу
  g.boardZ = WALL + st;
  g.cardX = g.W - 13 - c.L; // торец карты упирается в стенку на дне ниши
  g.cardY = 204; g.slotZ = g.f0 + 6; g.cardZ = g.slotZ - .5; // карта на 0,5 к задней стороне
  g.H = g.cardY + c.H + TOPGAP;
  g.winX = 13; g.winW = g.W - 26; g.pocket = g.cardX - g.winX; // окно на всю ширину, слева от карты карман
  g.psuX = 10.5; g.psuY = 2; g.psuZ = g.D - WALL - GAP - PSU.T;
  g.cx = g.W - 8 - B.cpu[0]; g.cy = g.boardY + B.cpu[1]; g.cz = g.boardZ + PCB + LID;
  g.hx = 7; g.hTop = 192; g.split = g.cardY + c.H - TAB; // разъём рамы: верх снимается, карта опускается сверху
  g.vol = (g.W * g.H * (g.f1 - g.f0) + (g.W - 2 * g.hx) * g.hTop * (g.D - g.f1 + g.f0)) / 1e6;
  return g;
}
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = THREE.sRGBEncoding;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .8;
R.localClippingEnabled = true; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(R.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x7d8b92).convertSRGBToLinear();
const cam = new THREE.PerspectiveCamera(28, 1, 10, 6000);
const ctl = new THREE.OrbitControls(cam, R.domElement);
// окружение для бликов на металле
{ const e = new THREE.Scene(); e.background = new THREE.Color(0x15171a);
  const p = (x, y, z, w, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 1.01), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  p(0, 10, 0, 9, 9, 2.4); p(-10, 3, 6, 6, 10, 1.7); p(10, 3, -6, 6, 10, 1.5); p(6, 2, 10, 5, 8, 1.1); p(-6, 2, -10, 5, 8, 1.1);
  scene.environment = new THREE.PMREMGenerator(R).fromScene(e, 0.03).texture; }
const sun = new THREE.DirectionalLight(0xffffff, 1.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -420, right: 420, top: 420, bottom: -420, near: 100, far: 2200 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.6;
scene.add(sun, sun.target, new THREE.AmbientLight(0xffffff, 0.12));
const M = (color, metalness, roughness, x) => new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(color).convertSRGBToLinear(), metalness, roughness }, x));
const alu = M(0xc9c9c8, .85, .42), alu2 = M(0xbcbcbb, .85, .5, { side: 2 }), blk = M(0x0b0c0d, .1, .5), dark = M(0x17191b, .3, .55), fin = M(0x26292c, .7, .4),
  grey = M(0x35393c, .5, .5), pcb = M(0x1d2a26, .1, .7), plast = M(0x101112, 0, .5), steel = M(0xd3d7da, .9, .3), copper = M(0xb87343, .9, .35), port = M(0x8d9499, .8, .4), cable = M(0x15171a, 0, .8), floorM = M(0x6b4a33, 0, .75);
let tag = ''; // имя детали для режимов «Детали» и «Сборка»; пусто — берётся имя группы (рама, верх, крышки…)
let root; const add = (geo, mat, x = 0, y = 0, z = 0, to = root) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; m.userData.t = tag; to.add(m); return m; };
const box = (x, y, z, w, h, d, mat, to) => add(new THREE.BoxGeometry(w, h, d), mat, x + w / 2, y + h / 2, z + d / 2, to);
const rr = (x, y, w, h, r, C = THREE.Shape) => { const s = new C(); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); s.P = [x, y, w, h, r]; return s; };
const ringPts = ([x, y, w, h, r]) => [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]].flatMap(([a, b, k]) => Array.from({ length: 11 }, (_, i) => { const t = (k + i / 10) * Math.PI / 2; return { x: a + r * Math.cos(t), y: b + r * Math.sin(t) }; }));
const ext = (s, d, b = 0) => new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 14 }).translate(0, 0, b);
const hexes = (x0, x1, y0, y1, pitch, size, C = THREE.Path) => { const o = [], ph = pitch * Math.sqrt(3) / 2, nx = Math.floor((x1 - x0) / pitch), ny = Math.floor((y1 - y0) / ph), ax = (x0 + x1 - nx * pitch) / 2, ay = (y0 + y1 - ny * ph) / 2;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx - (j & 1); i++) { const x = ax + (i + (j & 1) / 2) * pitch, y = ay + j * ph, d = size(x, y); if (d < 3) continue; const h = new C(), R = d / Math.sqrt(3); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; k ? h.lineTo(x + R * Math.cos(a), y + R * Math.sin(a)) : h.moveTo(x + R * Math.cos(a), y + R * Math.sin(a)); } h.closePath(); o.push(h); } return o; };
// часть многоугольника f, где g < 0
const clipBy = (f, g) => { const d = f.map(g); if (d.every(e => e > -1e-6)) return []; if (d.every(e => e < 1e-6)) return f; const n = []; f.forEach((v, j) => { const x1 = f[(j + 1) % f.length], e = d[j], h = d[(j + 1) % f.length]; if (e <= 0) n.push(v); if (e * h < 0) { const t = e / (e - h); n.push(v.map((c, q) => c + (x1[q] - c) * t)); } }); return n.length > 2 ? n : []; };
// треугольник f минус выпуклый кусок I внутри него, без лишних вершин на рёбрах (иначе между соседними гранями видны щели-точки)
function minus(f, I, tri) {
  const [A, B, C] = f, e = B.map((c, i) => c - A[i]), h = C.map((c, i) => c - A[i]), n = [e[1] * h[2] - e[2] * h[1], e[2] * h[0] - e[0] * h[2], e[0] * h[1] - e[1] * h[0]], ab = n.map(Math.abs), k = ab.indexOf(Math.max(...ab)), u = (k + 1) % 3, w = (k + 2) % 3, sg = n[k] > 0 ? 1 : -1;
  const V = f.map(v => [v[u] * sg, v[w]]), pos = v => { const x = v[u] * sg, y = v[w]; let b = -1, bd = 1e-4; V.forEach((a, i) => { const c = V[(i + 1) % 3], L = Math.hypot(c[0] - a[0], c[1] - a[1]), t = ((x - a[0]) * (c[0] - a[0]) + (y - a[1]) * (c[1] - a[1])) / L / L, d = Math.abs((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / L; if (d < bd && t > -1e-6 && t < 1 + 1e-6) { bd = d; b = i + Math.min(1, Math.max(0, t)); } }); return b < 0 ? -1 : b % 3; };
  I = I.filter((v, i) => { const q = I[(i + 1) % I.length]; return Math.hypot(v[0] - q[0], v[1] - q[1], v[2] - q[2]) > 1e-5; }); if (I.length < 3) return tri(f);
  const fill = (c, hs = []) => { const v2 = a => a.map(v => new THREE.Vector2(v[u] * sg, v[w])), all = c.concat(...hs); for (const t of THREE.ShapeUtils.triangulateShape(v2(c), hs.map(v2))) { const q = t.map(i => all[i]), ar = (q[1][u] - q[0][u]) * sg * (q[2][w] - q[0][w]) - (q[2][u] - q[0][u]) * sg * (q[1][w] - q[0][w]); if (Math.abs(ar) > 1e-9) tri(ar > 0 ? q : [q[0], q[2], q[1]]); } };
  const P = I.map(pos), m = I.length, st = P.findIndex(x => x >= 0); if (st < 0) return fill(f, [[...I].reverse()]);
  const same = (a, b) => { for (let i = 0; i < 3; i++) { const on = x => (x >= i - 1e-6 && x <= i + 1 + 1e-6) || (i === 2 && x < 1e-6); if (on(a) && on(b)) return true; } return false; }; // оба на одном ребре
  for (let i = 0; i < m;) { const a = (st + i) % m; let j = 1; while (P[(a + j) % m] < 0) j++; const b = (a + j) % m; i += j; if (j === 1 && same(P[a], P[b]) && m > 1) continue;
    const c = [I[a]]; let s0 = P[a], s1 = P[b]; if (s1 <= s0 + 1e-9) s1 += 3; for (let q = Math.floor(s0 + 1e-6) + 1; q < s1 - 1e-6; q++) c.push(f[q % 3]); if (b !== a) c.push(I[b]); for (let q = j - 1; q > 0; q--) c.push(I[(a + q) % m]); if (c.length > 2) fill(c); }
}
// вырез коробкой b из сетки: треугольники режем по граням коробки, стенки выреза закрываем там, где есть материал sol (местная коробка материала)
function cutBox(geo, b, sol) {
  const P = (geo.index ? geo.toNonIndexed() : geo).attributes.position.array, out = [], tri = f => { for (let i = 1; i + 1 < f.length; i++) out.push(...f[0], ...f[i], ...f[i + 1]); };
  for (let i = 0; i < P.length; i += 9) { let f = [0, 3, 6].map(k => [P[i + k], P[i + k + 1], P[i + k + 2]]);
    const f0 = f; for (let k = 0; k < 6 && f.length; k++) { const a = k % 3, sg = k < 3 ? 1 : -1; f = clipBy(f, v => sg * (b[k] - v[a])); }
    if (f.length) minus(f0, f, tri); else tri(f0); }
  for (let k = 0; k < 6; k++) { const a = k % 3, u = (a + 1) % 3, w = (a + 2) % 3, c = b[k]; if (c <= sol[a] || c >= sol[a + 3]) continue;
    const u0 = Math.max(b[u], sol[u]), u1 = Math.min(b[u + 3], sol[u + 3]), w0 = Math.max(b[w], sol[w]), w1 = Math.min(b[w + 3], sol[w + 3]); if (u1 <= u0 || w1 <= w0) continue;
    const q = [[u0, w0], [u1, w0], [u1, w1], [u0, w1]].map(([x, y]) => { const v = []; v[a] = c; v[u] = x; v[w] = y; return v; }); tri(k < 3 ? q : q.reverse()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); g.computeVertexNormals(); g.userData.solid = 1; return g;
}
// поверхность между двумя скруглёнными прямоугольниками: фаска окна
function loft(a, za, b, zb, mat, xMax = 1e9, noTop) { const A = ringPts(a.P), B = ringPts(b.P), v = [], n = A.length;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (Math.min(A[i].x, A[j].x) > xMax || (noTop && i === 21)) continue; [[A[i], za], [B[i], zb], [B[j], zb], [A[i], za], [B[j], zb], [A[j], za]].forEach(([p, z]) => v.push(p.x, p.y, z)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return add(g, mat); }
function roundPoly(pts, r) { const s = new THREE.Shape(), n = pts.length; pts.forEach((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], k = t => { const d = Math.hypot(t[0] - p[0], t[1] - p[1]); return [p[0] + (t[0] - p[0]) / d * r, p[1] + (t[1] - p[1]) / d * r]; }; const u = k(a), w = k(b); i ? s.lineTo(...u) : s.moveTo(...u); s.quadraticCurveTo(p[0], p[1], ...w); }); s.closePath(); return s; }
function tube(pts, r, mat) { return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 40, r, 8), mat); }
function fan(cx, cy, z, rad, hub, n, mat, dir, hubMat) { // dir=1 — лицом к +z
  const g = new THREE.Group(); g.position.set(cx, cy, z); if (dir < 0) g.rotation.y = Math.PI; root.add(g);
  const s = new THREE.Shape(); s.moveTo(hub * .9, -rad * .1); s.quadraticCurveTo(rad * .62, -rad * .3, rad * .95, -rad * .02); s.quadraticCurveTo(rad * .98, rad * .16, rad * .9, rad * .32); s.quadraticCurveTo(rad * .55, rad * .06, hub * .9, rad * .13);
  const bg = new THREE.ExtrudeGeometry(s, { depth: 1.4, bevelEnabled: false, curveSegments: 10 });
  for (let i = 0; i < n; i++) { const h = new THREE.Group(); h.rotation.z = i / n * Math.PI * 2; g.add(h); const b = add(bg, mat, 0, 0, -4, h); b.rotation.x = .38; }
  add(new THREE.CylinderGeometry(hub, hub, 9, 40).rotateX(Math.PI / 2), mat, 0, 0, -2, g); add(new THREE.CylinderGeometry(hub * .78, hub * .78, .6, 40).rotateX(Math.PI / 2), hubMat || grey, 0, 0, 2.7, g);
}
function buildCard(g, c) {
  const { L, H, T } = c, x = g.cardX, y = g.cardY, z = g.cardZ, cx = x + L / 2, cy = y + H / 2, t = 5, K = 1.105; // K — наклон лучей X
  const sil = () => rr(x + 1.2, y + 1.2, L - 2.4, H - 2.4, RC - 1.2), R1 = H * .48, fx = L / 2 - H / 2 - .5; // кольцо вентилятора Ø94 при H=98
  const holes = (S3, rad) => { for (const sg of [-1, 1]) { const q = new THREE.Path(); q.absarc(cx + sg * fx, cy, rad, 0, Math.PI * 2, true); S3.holes.push(q); } return S3; };
  add(ext(sil(), T - 20.5, 1.2), body5, 0, 0, z + 18); add(ext(holes(sil(), R1 - .6), 17.5), body5, 0, 0, z + 2);
  const ap = L / 2 - 6, co = ap - (H / 2 - 4.7) / K, wx = t * Math.hypot(1, K) / K; // вершина и излом проёма, сдвиг луча по горизонтали
  const inner = [[x + t, y + 4.7], [x + co, y + 4.7], [x + ap, cy], [x + co, y + H - 4.7], [x + t, y + H - 4.7]];
  const outer = [[x, y], [x + co + wx - 4.7 / K, y], [x + ap + wx, cy], [x + co + wx - 4.7 / K, y + H], [x, y + H]];
  const mir = p => p.map(([u, v]) => [2 * cx - u, v]).reverse();
  const poly = (p, rad) => { const n = p.length, S2 = new THREE.Shape(); p.forEach((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], u = [a[0] - q[0], a[1] - q[1]], w = [b[0] - q[0], b[1] - q[1]], lu = Math.hypot(...u), lw = Math.hypot(...w), al = Math.acos((u[0] * w[0] + u[1] * w[1]) / lu / lw), d = rad(q) / Math.tan(al / 2), A = [q[0] + u[0] / lu * d, q[1] + u[1] / lu * d], E = [q[0] + w[0] / lw * d, q[1] + w[1] / lw * d], bx = [u[0] / lu + w[0] / lw, u[1] / lu + w[1] / lw], bl = Math.hypot(...bx), m = rad(q) / Math.sin(al / 2), C = [q[0] + bx[0] / bl * m, q[1] + bx[1] / bl * m];
    i ? S2.lineTo(...A) : S2.moveTo(...A); let s0 = Math.atan2(A[1] - C[1], A[0] - C[0]), s1 = Math.atan2(E[1] - C[1], E[0] - C[0]); if (s1 < s0) s1 += Math.PI * 2; S2.absarc(...C, rad(q), s0, s1); }); S2.closePath(); return S2; };
  const ends = q => Math.abs(Math.abs(q[0] - cx) - L / 2) < 6;
  for (const f of [p => p, mir]) {
    const o = poly(f(outer), q => ends(q) ? RC : q[1] === cy ? 1 : 12), h = poly(f(inner), q => ends(q) ? RC - t + .5 : q[1] === cy ? 4 : 9);
    o.holes.push(new THREE.Path(h.getPoints(12))); const ring = ext(o, 4, 1.1); add(ring, gun, 0, 0, z + T - 4); add(ring, gun, 0, 0, z); add(ext(h, .6), hole5, 0, 0, z + T - 2.9);
  }
  for (const zz of [z + T - 4, z]) add(ext(roundPoly([[cx - 7, cy - 5.5], [cx, cy - 4.4], [cx + 7, cy - 5.5], [cx + 7, cy + 5.5], [cx, cy + 4.4], [cx - 7, cy + 5.5]], 1), 3.9, .3), gun, 0, 0, zz);
  const hh = H / 2 - 5.6; // рёбра радиатора внутри проёма
  for (const sg of [-1, 1]) for (let u = t + 1.4; u < ap - 2; u += 2) { let q = Math.min(hh, (ap - 1.5 - u) * K); const e = u - t; if (e < 10) q = Math.min(q, hh - 10 + Math.sqrt(100 - (10 - e) ** 2)); if (q > 1) box(cx + sg * (L / 2 - u) - .4, cy - q, z + T - 2.4, .8, 2 * q, 1.5, fin); }
  for (const sg of [-1, 1]) { const X = cx + sg * fx, ro = R1 - 2; // вентиляторы по фото: кольцо, 7 широких лопастей, ступица Ø35
    add(new THREE.CylinderGeometry(R1, R1, 6, 80, 1, true).rotateX(Math.PI / 2), M(0x141416, .4, .5, { side: 2 }), X, cy, z + 4); add(new THREE.TorusGeometry(R1 - .9, .9, 10, 90), M(0x2a2a2e, .5, .4), X, cy, z + .9);
    add(new THREE.CircleGeometry(R1, 60).rotateY(Math.PI), hole5, X, cy, z + 17.8); for (let v = -R1 + 3; v < R1 - 2; v += 2.2) { const w = Math.sqrt(R1 * R1 - v * v) - 1; box(X - w, cy + v, z + 15.5, 2 * w, .7, 2, fin); }
    const g2 = new THREE.Group(); g2.position.set(X, cy, z + 7); g2.rotation.y = Math.PI; root.add(g2); const rh = R1 * .36, D = Math.PI / 180, N = 16, M1 = 10, v5 = [], ix = [];
    for (let i = 0; i <= N; i++) for (let k = 0; k <= M1; k++) { const f = i / N, q = rh + (ro - rh) * f, w = 41 - 3 * f, a = (w * k / M1 + 32 * Math.pow(f, 1.25)) * D; v5.push(q * Math.cos(a), q * Math.sin(a), 3.5 - 7 * k / M1 + 1.2 * Math.sin(Math.PI * k / M1)); if (i < N && k < M1) { const n = i * (M1 + 1) + k; ix.push(n, n + M1 + 1, n + 1, n + 1, n + M1 + 1, n + M1 + 2); } }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(v5, 3)); bg.setIndex(ix); bg.computeVertexNormals();
    for (let i = 0; i < 7; i++) add(bg, blade5, 0, 0, 0, g2).rotation.z = i / 7 * Math.PI * 2;
    add(new THREE.CylinderGeometry(rh + .6, rh + .6, 10, 60).rotateX(Math.PI / 2), M(0x18181a, .4, .4), 0, 0, 0, g2); add(new THREE.CylinderGeometry(rh - 1.6, rh - 1.6, .6, 60).rotateX(Math.PI / 2), M(0x4a5054, .85, .3), 0, 0, 5.2, g2); }
  box(x + L - PWR.b, y + H - .4, z + PWR.z0, PWR.b - PWR.a, .7, PWR.z1 - PWR.z0, hole5);
  for (const v of [9.5, 16]) box(x + L - 137, y + H - .4, z + v, 60.5, .7, 3.4, hole5); // две прорези рядом с разъёмом: 76,5…137 мм от торца с портами (тот же снимок; начало совпало со STEP)
  { const o = new THREE.Group(); o.position.set(x + L - PWR.c, y + H - PWR.dep, z + 20); o.rotation.z = Math.PI / 4; root.add(o); box(-4.8, 0, -10, 9.6, PWR.len, 20, plast, o); box(4.8, 3, -3, 1.6, 9, 6, plast, o); }
  // контакты PCIe: 46,9…131,2 мм от наружной плоскости планки, по стандарту; рядом крючок фиксатора, до 146,6 (по STEP)
  box(x + L - 130.2, y - FING, z + PZ, 84.3, FING + 2, 1.6, pcb); box(x + L - 145.6, y - 10.8, z + PZ, 12.2, 12.8, 1.6, pcb); for (const d of [PZ - .3, PZ + 1.6]) box(x + L - 129.7, y - FING + .8, z + d, 83.3, 4.5, .3, gold);
}
const blade5 = M(0x3b3b3f, .25, .5, { side: 2 });
const gun = M(0x7b7a80, .85, .38), body5 = M(0x47474c, .6, .5), hole5 = M(0x060607, 0, .8), gold = M(0xc9a24a, .9, .35);
const WC = { ac: 0xff4b3e, dc: 0xffc93c, gpu: 0xff8a1f, fan: 0x35c4ff, btn: 0x6be36b, usb: 0xa98bff, pe: 0xd4ff3a }, wmat = {};
for (const k in WC) wmat[k] = new THREE.MeshBasicMaterial({ color: WC[k], depthTest: false, transparent: true, opacity: .92, toneMapped: false });
function wire(kind, name, pts, r, have) {
  const t0 = tag; tag = kind === 'dc' ? (name[0] === 'A' ? 'watx' : 'wcpu') : kind === 'fan' ? 'wfan' : { ac: 'ac', pe: 'ac', gpu: 'wgpu', btn: 'wbtn', usb: 'wusb' }[kind];
  const m = tube(pts, r, S.wire ? wmat[kind] : kind === 'pe' ? peM : cable); if (S.wire) { m.renderOrder = 9; m.castShadow = false; }
  if (name) { const l = m.geometry.parameters.path.getLength(), o = G.len[name] = G.len[name] || { l: 0, have }; o.l = Math.max(o.l, l); }
  tag = t0;
}
const tglM = M(0x1f63b0, .05, .5), vrmM = M(0xc4c6c8, .7, .45), shdM = M(0xdcdedd, .3, .5);
const peM = M(0x8fae2c, 0, .7);
function buildInside(g) {
  g.len = {}; tag = 'board';
  const b0 = g.boardZ, top = b0 + PCB, bx = g.boardX, by = g.boardY;
  box(bx, by, b0, ITX, ITX, PCB, pcb);
  tag = 'tray'; { const h = 6.5; for (const [u, v] of ITXH) add(new THREE.CylinderGeometry(3, 3, h, 6).rotateX(Math.PI / 2), steel, bx + ITX - u, by + v, b0 - h / 2); }
  tag = 'board'; const at = (u, w, v, h, z, d, mat) => box(bx + ITX - u - w, by + v, z, w, h, d, mat);
  at(B.pcie[0], B.pcie[1], B.pcie[2], B.pcie[3], top, 11, plast);
  B.ddr.forEach(([u, w]) => { at(u, w, B.ddrV[0], B.ddrV[1], top, 5, plast); tag = 'ram'; at(u + 1.8, 3.6, B.ddrV[0] + 6, B.ddrV[1] - 12, top + 3, RAM_H - 3, dark); tag = 'board'; });
  at(...B.atx, top, 12, plast); tag = 'watx'; at(B.atx[0] + 1, 8, B.atx[2] + .6, B.atx[3] - 1.2, top + 12, 16, blk); tag = 'board'; at(...B.eps, top, 12, plast);
  tag = 'wplug'; at(B.eps[0] + 1, 16.3, B.eps[2] + .6, 9.6, top + 12, 14, blk); at(14, 7.5, -4.2, 3, top + 8, 17, blk); // штекер 8 pin и его защёлка: она свисает за край платы, под ней вырез в дне
  for (const [i, a] of B.fans.entries()) { tag = 'board'; at(a[0], a[1], a[2], a[3], top, 8, plast); if (i) continue; tag = 'cooler'; at(a[0] + .4, a[1] - .8, a[2] + .4, a[3] - .8, top + 8, 6, blk); }  // CPU_FAN1, PUMP_SYS1, SYS_FAN1
  tag = 'board'; at(...B.panel, top, 9, plast); for (const q of [[157.3, 12.6, 78, 15.4, 9], [164.5, 5.2, 96, 14.4, 9], [161, 6.3, 114, 13.8, 8], [163, 6.4, 134, 22, 9]]) at(...q.slice(0, 4), top, q[4], plast); // JFP1; SATA, JAF_2, Type-C, USB 5G
  at(...B.m2, top + 1, 21, grey); { const m = add(new THREE.CylinderGeometry(20, 20, .4, 40).rotateX(Math.PI / 2), blk, bx + ITX - 109, by + 143 - 6, top + 22.1); m.userData.it = 1; } // верхний M.2 с радиатором и вентилятором; высота 22 — с фото, ±3
  at(40, 83, 128.5, 22, b0 - 4.2, 2.6, dark);                        // место под второй SSD на обороте, пока пусто
  at(51.6, 65.7, 8.6, 104.5, b0 - 2.5, 2.5, dark); at(25, 10, 9, 107, b0 - 5, 5, grey); at(13.8, 11.2, 8.6, 12, b0 - 5, 5, grey); at(35, 14, 97, 19, b0 - 5, 5, grey); // на обороте: пластина сокета и второй радиатор питания, толщина 5 — допущение
  at(0, VRM.u, VRM.v, 118, top, VRM.h, vrmM); at(0, 17, VRM.v + 118, 27, top, VRM.h, vrmM); at(VRM.u, VRM.u1 - VRM.u, VRM.v, 103.6, top, VRM.h1, vrmM); at(VRM.u1, VRM.u2 - VRM.u1, VRM.v, 103.6, top, VRM.h2, vrmM);
  at(0, 8, 8.4, 3, top, 11, plast);
  cooler(g);
  // БП
  tag = 'psu';
  const { psuX: px, psuY: py, psuZ: pz } = g, pc = [px + PSU.W / 2, py + PSU.H / 2];
  const ps = rr(px, py, PSU.W, PSU.H, 2), h = new THREE.Path(); h.absarc(...pc, 45, 0, Math.PI * 2, true); ps.holes.push(h);
  add(ext(rr(px, py, PSU.W, PSU.H, 2), PSU.T - 14), grey, 0, 0, pz); add(ext(ps, 14), grey, 0, 0, pz + PSU.T - 14);
  fan(...pc, pz + PSU.T - 5, 44, 15, 9, M(0x1a1c1e, .1, .5), 1);
  { const gr = rr(px + .5, py + .5, PSU.W - 1, PSU.H - 1, 2); // штампованная решётка: овальные прорези вразбежку, центр глухой
    for (let i = -8; i <= 8; i++) for (let j = -4; j <= 4; j++) { const v = i * 5.4, u = j * 15 + (i & 1 ? 7.5 : 0), e = Math.abs(u) + 6; if (Math.hypot(e, v) > 49 || Math.abs(v) > 44 || (Math.abs(u) < 17 && Math.abs(v) < 11)) continue; gr.holes.push(rr(pc[0] + u - 6, pc[1] + v - 1.9, 12, 3.8, 1.89, THREE.Path)); }
    add(ext(gr, 1.2, .2), blk, 0, 0, pz + PSU.T - 1.1); }
  { // разъёмы и розетка — с фото этого блока, ±1 мм; розетка вниз. u — вдоль ширины, v — от стороны вентилятора
    const yt = py + PSU.H, at2 = (u, w, v, d, y, h, m) => box(px + PSU.W - u - w, y, pz + PSU.T - v - d, w, h, d, m);
    for (const [u, w, v, h] of [[13, 15, 26, 11], [29, 14, 26, 11], [47, 40, 26, 11], [89.5, 23.5, 26, 11], [14, 14, 40, 11], [29.5, 18, 40, 11], [51, 18, 40, 11], [72.5, 18, 40, 11], [93.5, 19.5, 40.5, 10.5]]) at2(u, w, v, h, yt - .5, 1.3, hole5);
    for (const [u, w, v, h] of [[48, 38, 27, 9], [90.5, 21.5, 27, 9], [30.5, 16, 41, 9], [94.5, 17.5, 41.5, 8.5]]) at2(u, w, v, h, yt, 12, plast); // 24 контакта (две части), CPU, 12VHPWR
    at2(83.6, 30.7, 18.5, 24.2, py - 3.8, 3.8, blk); at2(88, 21, 44, 9.6, py - 3, 3, blk); at2(91, 14, 46.5, 4.6, py - 4, 1.5, grey);
    tag = 'ac'; at2(86, 26, 20, 20, py - 3.8 - PLUG, PLUG, plast); // угловая вилка C13 снизу, сквозь окно в дне; размер — допущение
    wire('ac', '', [[47.5, -14, 37], [62, -15.5, 38], [85, -20, 38.9], [115, -25, 38.9], [150, -26, 38.9], [200, -26, 38.9], [300, -26, 38.9], [360, -26, 38.9], [430, -26, 38.9]], 3.7); // шнур лежит на столе, под аркой правой лапы, к стене
  }
  box(8, py + 20, Math.max(pz, g.f0) + 3, 2, PSU.H - 40, 46, hole5); // мягкая прокладка между БП и стенкой рамы
  tag = '';
  const up = py + PSU.H + 10, zA = pz + 32, zm = g.cardZ + 20;
  for (let i = 0; i < 4; i++) { const k = 3 - i, x = px + 24 + i * 15, yt = 131.5 + 4.5 * k, z = 45.5 + 4.5 * k, ye = by + 70 - 12 * k; // ATX 24: жгут причёсан, пряди друг над другом
    wire('dc', 'ATX 24', [[x, up, zA], [x + 2, yt - 6, zA + 2.5], [x + 11, yt, zA + 5.5], [112, yt, z - 5], [132, yt - 1, z - 1], [142, yt - 9, z], [145, yt - 24, z], [145, ye + 9, z], [145, ye + 1, z - 3], [145, ye, 41]], 2.1, 300); }
  wire('dc', 'CPU 8 pin', [[px + 86, up, pz + 18], [97, 135, 24], [103, 148, 29], [120, 151.5, 40], [138, 151.5, 52], [150, 148, 54], [166, 138, 52], [184, 128.5, 50], [205, 126.5, 48], [245, 126.5, 48], [268, 125.5, 54], [283, 120, 61], [291, 106, 61], [292, 68, 62], [292, 30, 60], [292, 20, 52], [292, by + 4.4, 39]], 3, 400); // над жгутом ATX, между кулером и радиатором M.2, вниз поверх кожуха у портов
  // вентиляторы, кнопка, земля
  const hd = a => [bx + ITX - a[0] - a[1] / 2, by + a[2] + a[3] / 2, top + 14], [hC] = B.fans.map(hd);
  wire('fan', 'AXP90 → CPU_FAN1', [[179, 32, 60], [170, 31, 55], [hC[0] + 6, 31, 52], [hC[0], 31, 42], hC], 1.2);
  { const [u, w, v, h] = B.panel, x = bx + ITX - u - w / 2, y = by + v + h / 2; tag = 'wbtn'; at(u + 5, w - 5.4, v + .3, h - .6, top + 9, 9, blk); wire('btn', 'Кнопка → JFP1', [[21.5, 167.7, g.f0 + TGZ + 1], [25, 166.5, 40], [70, 170, 46], [115, 164, 52], [138, 158, 55], [152, 154, 56], [168, 143.5, 54], [186, 134, 52], [207, 132, 49], [245, 132, 49], [262, 132, 48], [271, 135, 44], [274, 144, 39.5], [272, 158, 38], [267, 165.5, 37.5], [x - 2, y, top + 18]], 1.1);
    tag = 'board'; at(23.9, 12.6, v, h, top, 9, plast); } // JAUD1, не используется; место в ряду с JFP1 по чертежу, с. 27 руководства
  { tag = 'usbc'; const Y = 144, Z = g.f0 + TGZ - 9; // USB-C на торце, кабель Type-E: RAGEER, по чертежу продавца: фланец 28×9, корпус 14×6,7, лента 12×1,2; толщина фланца и длина корпуса — допущение, шаг винтов 20 — с фото и по паспорту Delock 85326
    const F = PLX + PLT; box(F, Y - 14, Z - 4.5, 4, 28, 9, blk); box(F + 4, Y - 7, Z - 3.35, 16, 14, 6.7, blk); box(F - 1.5, Y - 4.5, Z - 1.6, 1.5, 9, 3.2, steel); box(F - 1.6, Y - 4, Z - 1.1, .2, 8, 2.2, hole5);
    tag = 'wusb'; at(160.5, 7.5, 114, 13.8, top + 9, 13, blk); wire('usb', 'USB-C → JUSBC1', [[21, Y, Z], [27, Y - 1, 27], [36, Y, 18], [70, Y + 1, 15], [112, 141, 17], [130, 136, 26], [144, by + 121, top + 16]], 2.2); }
  { tag = 'usba'; const Y = 144, Z = g.f0 + TGZ + 9, F = PLX + PLT + USBST; // USB-A 5 Гбит/с рядом: плоский кабель 19 pin → 1 гнездо, шаг винтов 20 — по карточке продавца; металл выступает из фланца на 9,5 — по описаниям похожих кабелей; фланец 27×12×4 и корпус 15×8×16 — допущение
    box(F, Y - 13.5, Z - 6, 4, 27, 12, blk); box(F + 4, Y - 7.5, Z - 4, 16, 15, 8, blk); box(F - 9.5, Y - 6.6, Z - 2.9, 9.5, 13.2, 5.8, steel); box(F - 9.6, Y - 6, Z - 2.3, .2, 12, 4.6, hole5); box(F - 9.7, Y - 5.5, Z - .3, .2, 11, 1.9, tglM); for (const y of [-10, 10]) add(new THREE.CylinderGeometry(2.4, 2.4, USBST, 24).rotateZ(Math.PI / 2), steel, F - USBST / 2, Y + y, Z); // втулки между пластиной и фланцем
    tag = 'wusb'; at(162.4, 7.6, 134.5, 21, top + 9, 13, blk); wire('usb', 'USB-A → JUSB2', [[F + 19, Y, Z], [37, 149, 44], [46, 155.5, 43.5], [66, 159, 39], [105, 159, 33], [130, by + 145, 34], [141, by + 145, 36], [144, by + 145, top + 20]], 3); }
  if (g.pocket > 12 && !S.mount) cardCable(g, px, up, pz + 17.8);
  // райзер: слот платы → разъём карты
  tag = 'riser';
  const sx = bx + ITX - B.pcie[0] - B.pcie[1]; { // ADT-Link K33UF-BK, 5 см: размеры по STEP производителя, форма петли расчётная
    const y = by + 162.5, zs = top + 11, xc = sx + 45, xf = g.W - 101, zc = g.cardZ + PZ + .8, yt = g.cardY - 6.8;
    box(sx + .5, y - .8, zs, 89, 1.6, 12.6, blk); for (const x of [xc - 58, xc + 44.5]) box(x, y - .8, zs + .5, 13.5, 1.6, 12.1, blk); box(xc - 47.3, y - 3.5, zs + 5, 98, 7.1, 7.6, blk); // вилка с прижимными планками
    const c = new THREE.CatmullRomCurve3(RIB.map(([z, h]) => new THREE.Vector3(z, h, 0))).getPoints(60), n = c.map((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(60, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y); return [(a.y - b.y) / d * 1.9, (b.x - a.x) / d * 1.9]; }), sh = new THREE.Shape();
    [...c.map((p, i) => [p.x + n[i][0], p.y + n[i][1]]), ...c.map((p, i) => [p.x - n[i][0], p.y - n[i][1]]).reverse()].forEach(([z, h], i) => i ? sh.lineTo(-z, h) : sh.moveTo(-z, h)); sh.closePath();
    const e = new THREE.ExtrudeGeometry(sh, { depth: 87, bevelEnabled: false }), v = e.attributes.position; for (let i = 0; i < v.count; i++) { let b = 1e9, k = 0; c.forEach((p, j) => { const d = Math.hypot(p.x + v.getX(i), p.y - v.getY(i)); if (d < b) { b = d; k = j; } }); v.setZ(i, v.getZ(i) + (xf - xc) * k / 60); } // слот карты левее слота платы на ≈6 мм
    const m = add(e, cable, xc - 43.5, 0, 0); m.rotation.y = Math.PI / 2; // шлейф
    tag = slotTag(); box(xf - 47.3, yt - 22.1, zc - 3.6, 98, 7.6, 7.1, blk); box(xf - 44.5, yt - 13.7, zc - 5.05, 89, 13.7, 8.77, blk); // планки и слот
    box(xf - 58, yt - 21.1, zc - .8, 116, 11, 1.6, blk); } // гнездо глубиной 7,5: контакты карты доходят до дна; плата слота, ушки ложатся на приливы полки
  tag = '';
}
// кулер: в плане по чертежу производителя, высоты рёбер и трубок — с его фото, ±1
function cooler(g) {
  tag = 'cooler'; const { cx, cy, cz } = g, h = COOL.H / 2, tz = cz + COOL.T, poly = p => { const s = new THREE.Shape(); p.forEach((q, i) => i ? s.lineTo(...q) : s.moveTo(...q)); s.closePath(); return s; };
  box(cx - 18.75, cy - 30, cz, 37.5, 60, 2, copper);
  for (const s of [-1, 1]) { add(ext(poly([[-31, 49], [-23, 49], [-12, 31], [12, 31], [23, 49], [31, 49], [19, 22], [-19, 22]].map(([x, y]) => [x, s * y])), 1.5), steel, cx, cy, cz + 2); for (const x of [-27, 27]) add(new THREE.CylinderGeometry(3.8, 3.8, LID + 2, 24).rotateX(Math.PI / 2), steel, cx + x, cy + s * 45, cz + 1 - LID / 2); } // скобы АМ5: отверстия 54×90
  for (const [y0, y1, z1, s] of [[-10.5, -31, 20, 1], [3.5, 15, 25, 1], [10.5, 31, 20, -1], [-3.5, -15, 25, -1]]) { const p = [[-45, y0, 5], [0, y0, 5], [28, y0, 5]]; for (let i = -4; i <= 4; i++) { const q = i / 4 * Math.PI / 2; p.push([31.2 + 13 * Math.cos(q), (y0 + y1) / 2 + (y1 - y0) / 2 * Math.sin(q), (5 + z1) / 2 + (z1 - 5) / 2 * Math.sin(q)]); } p.push([28, y1, z1], [0, y1, z1], [-40, y1, z1]); tube(p.map(([x, y, z]) => [cx + s * x, cy + y, cz + z]), 3, copper); } // 4 трубки, по две загнуты в каждую сторону
  { const f = ext(poly([[32, -h], [32, h], [10, h], [10, 36], [3.5, 22], [3.5, -22], [10, -36], [10, -h]].map(([z, y]) => [-z, y])), .4).rotateY(Math.PI / 2); for (let i = 0; i < 46; i++) add(f, copper, cx - 43.2 + i * 1.92, cy, cz); } // рёбра вертикальные: воздух входит между ними снизу, от прорезей дна, и сверху
  const fr = rr(cx - 46, cy - 46, 92, 92, 4), ho = new THREE.Path(); ho.absarc(cx, cy, 44, 0, Math.PI * 2, true); fr.holes.push(ho);
  add(ext(fr, 15, .8), plast, 0, 0, tz - 15); fan(cx, cy, tz - 10, 43, 17, 9, M(0x25282a, .1, .45), -1, copper); // вентилятор перевёрнут: тянет сквозь рёбра и дует наружу
  add(new THREE.CylinderGeometry(18, 18, 2.6, 40).rotateX(Math.PI / 2), plast, cx, cy, tz - 1.7); for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(29, 3, 2.4).translate(30.5, 0, 0).rotateZ(.6 + i * Math.PI / 2), plast, cx, cy, tz - 1.7); // мотор и перемычки рамки теперь снаружи; число и форма — допущение
}
// кабель 12V-2x6: вверх через карман, над картой и вниз в штекер под 45°
function cardCable(g, px, up, z0) { const c = CARD, x0 = g.cardX + c.L - PWR.c, y0 = g.cardY + c.H, k = Math.SQRT1_2, e = d => [x0 - d * k, y0 - PWR.dep + d * k, zc, 90], zc = g.cardZ + 20, yt = y0 + 12.8, b = e(PWR.len + 7);
  const t0 = tag; tag = 'wgpu'; const [m, l] = ribbon([[px + 21.8, up, z0, 0], [px + 26, up + 15, z0 + 3.5, 0], [41.5, up + 33, z0 + 8.5, 0], [39, 163, zc, 0], [32, 182, zc, 0], [31, 198, zc, 0], [31, 216, zc, 0], [31, 262, zc, 60], [33, 284, zc, 90], [41, 304, zc, 90], [58, yt, zc, 90], [b[0] - 22, yt, zc, 90], b, e(PWR.len - 1)], S.wire ? wmat.gpu : cable); if (S.wire) { m.renderOrder = 9; m.castShadow = false; }
  g.len['12V-2x6 к карте'] = { l, have: 400 }; tag = t0; }
// плоский кабель: 16 проводов в два слоя по 8, 20×5 мм. Ширина — с фото (как у штекера), толщина — допущение. Точка: x, y, z и поворот ленты, 0 — широкой стороной вдоль x, 90 — вдоль z
function ribbon(pts, mat) {
  const N = 90, r = 1.25, c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p.slice(0, 3)))), O = [], P = [], I = [], X = new THREE.Vector3();
  for (const s of [1, -1]) for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { const a = Math.PI * (1 - (j + .5) / 5); O.push([s * ((i - 3.5) * 2 * r + r * Math.cos(a)), s * (r + r * Math.sin(a))]); }
  const n = O.length; for (let i = 0; i <= N; i++) { const u = i / N, f = u * (pts.length - 1), q = Math.min(pts.length - 2, Math.floor(f)), a = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(pts[q][3], pts[q + 1][3], f - q));
    const o = c.getPoint(u), T = c.getTangent(u), W = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)); W.addScaledVector(T, -W.dot(T)).normalize(); const H = new THREE.Vector3().crossVectors(T, W); for (const [w, h] of O) { X.copy(o).addScaledVector(W, w).addScaledVector(H, h); P.push(X.x, X.y, X.z); }
    if (i) for (let j = 0; j < n; j++) { const A = (i - 1) * n + j, B = (i - 1) * n + (j + 1) % n; I.push(A, A + n, B, B, A + n, B + n); } }
  for (let j = 1; j < n - 1; j++) I.push(0, j, j + 1, N * n, N * n + j + 1, N * n + j);
  const G0 = new THREE.BufferGeometry(); G0.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G0.setIndex(I); G0.computeVertexNormals(); G0.userData.solid = 1; return [add(G0, mat), c.getLength()];
}
const hot = M(0xff7a1a, .2, .5);
const brk = M(0x9aa0a4, .8, .45);
// узлы, в которые входят винты; FX — все винты схемы: x, y, z, ось, длина, диаметр
const RIB = [[36.7, 175.5], [39.2, 174.5], [41.0, 172.3], [41.8, 169.7], [42.3, 167.0], [42.8, 164.2], [43.8, 161.7], [45.7, 159.7], [48.3, 159.0], [50.9, 160.0], [52.3, 162.3], [52.5, 165.0], [51.7, 167.7], [50.5, 170.2], [49.4, 172.7], [48.8, 175.4]]; // середина шлейфа райзера: z, y. Свободная длина между планками 41,6 — по STEP производителя; форма — расчёт на наименьший изгиб, радиус ≈4.2
function mounts(g) {
  const { W, D, f0, f1 } = g;
  root = parts.frame;
  box(W - 14, 14, 56, 6, 164, f1 - 56, alu); // справа ребро: стойка тонкая из-за кармана под заглушку портов
  for (const x of [150, 276]) box(x, 183.6, 5, 14, 5, 13, alu);                                        // бобышки под верх поддона
  for (const [x, y, w] of [[157, 177.5, 12.2], [268.2, 177.5, 12.3]]) box(x, y, 39.8, w, 188.5 - y, 8.2, alu);                // приливы под плату слота райзера
  for (const x of [8, W - 20]) { box(x, 176, f1 - 14.7, 12, 12, 14.7, alu); } box(8, 176, f0, 18, 12, 10, alu); // ушко под винт глухой крышки
  root = whole; tag = 'tray';
  // поддон платы: сталь 1,5 мм, вырезы под пластину сокета со вторым радиатором питания и под нижний M.2
  add(splitGeo('tray'), brk); // тело из cad/sheet_cad.py: плоскость z 3,5…5, полка внизу до x 282, правее — защёлка кабеля процессора; резьба М3 прямо в листе
  if (g.pocket > 12) { root = parts.frame; tag = ''; box(g.cardX - 17, g.cardY - 9, g.slotZ + 8, 17, 6.9, 25, alu); root = whole; } // тело рамы под винтами рейки карты
  // все винты: чей (с этой деталью снимается головка), куда ввинчен, шаг сборки, головка (c — обычная, b — утоплена на 3 мм, f — потай, t — саморез), ось, куда смотрит остриё, точка под головкой, длина, диаметр
  const by = g.boardY, FX = [], sc = (own, rec, st, type, a, s, p, l, d = 3) => { const c = [...p]; c[{ x: 0, y: 1, z: 2 }[a]] += s * l / 2; FX.push([...c, a, l, d, { own, rec, st, type, s, p }]); };
  for (const [u, v] of ITXH) sc('board', 'tray', 1, 'c', 'z', -1, [g.boardX + ITX - u, by + v, g.boardZ + PCB], 6);
  for (const x of [157, 283]) sc('tray', 'frame', 3, 'f', 'z', 1, [x, 186.2, 3.5], 8);
  for (const z of [22.4, 50.4]) for (const x of [14, W - 14]) sc('feet', 'floor', 7, 'c', 'y', 1, [x, -LEG, z], 10, 4);
  for (const z of [20.35, 52.35]) for (const [x, s, l, y] of [[1.6, 1, 8, 6.3], [W - .9, -1, 10, 4.8]]) sc('frame', 'floor', 4, 'f', 'x', s, [x, y, z], l); // сквозь стойки в стенки дна; левые утоплены под панель на торце и стоят выше: при 4,8 гнёзда головок выглянули бы из-под панели; правые на 1,5 ниже, под карманом заглушки портов, и утоплены на 0,9: торец там уже скруглён
  for (const x of TRX) sc('floor', 'tray', 4, 'c', 'y', 1, [x, 0, 17], 6);
  for (const x of [163, 271]) sc(slotTag(), 'frame', 10, 'c', 'z', -1, [x, 181.6, g.cardZ + PZ + 1.6], 8);
  for (const a of [6, PSU.W - 6]) for (const b of [6, PSU.T - 6]) sc('floor', 'psu', 6, 'f', 'y', 1, [g.psuX + a, 0, g.psuZ + b], 6, 3.5);
  if (g.pocket > 12) { for (const v of RAIL.card) sc('rail', 'gpu', 9, 'c', 'x', 1, [g.cardX - RT, g.cardY + v, g.cardZ + 29], 5); for (const v of RAIL.frame) sc('rail', 'frame', 10, 'c', 'y', -1, [g.cardX - 10.5, g.cardY - 2 + RT, g.slotZ + v], 8); }
  for (const [v, z] of BOLT) sc('frame', 'gpu', 10, 'f', 'x', -1, [W - 13 + WEB, g.cardY + v, g.cardZ + z], 4, 2.5); // родные винты планки сквозь стенку стойки; длина — допущение
  for (const y of [125.3, 183.7]) for (const z of [f0 + TGZ - 16, f0 + TGZ + 16]) sc('plate', 'frame', 8, 'f', 'x', 1, [PLX, y, z], 8);
  for (const z of [-13.5, 13.5]) sc('plate', 'key', 7.5, 'f', 'x', 1, [PLX, 171.5, f0 + TGZ + z], 8); // держатель кнопки, резьба в пластике
  for (const y of [134, 154]) sc('plate', 'usbc', 7.5, 'f', 'x', 1, [PLX, y, f0 + TGZ - 9], 8); for (const y of [134, 154]) sc('plate', 'usba', 7.5, 'f', 'x', 1, [PLX, y, f0 + TGZ + 9], 16, 2.5); // шаг 7,5: прикручены на столе, едут вместе с пластиной; диаметр винтов USB-A — допущение, по отверстиям в ушках
  sc('frame', 'frame', 13, 'c', 'z', 1, [19, 184, f0], 6); for (const x of [16, W - 16]) sc('frame', 'frame', 13, 'c', 'z', -1, [x, 183, f1], 6); // на головки этих винтов садятся магниты крышек, гнёзда — в cover() из cad/parts_cad.py
  tag = ''; g.FX = FX; if (S.fix) for (const [i, [x, y, z, a, l, d]] of FX.entries()) { const m = add(new THREE.CylinderGeometry(d / 2, d / 2, l, 12), xray, x, y, z); if (a === 'x') m.rotation.z = Math.PI / 2; if (a === 'z') m.rotation.x = Math.PI / 2; m.userData.fx = i; m.renderOrder = 9; m.castShadow = false; }
}
const xray = new THREE.MeshBasicMaterial({ color: 0xff8a1f, depthTest: false, transparent: true, opacity: .9, toneMapped: false });
const TGZ = 28.35, PLX = 1.7, PLT = 2, USBST = 6; // кнопка по середине рамы: z от её задней грани, USB на 9 мм в стороны; пластина портов под панелью: лицо x, толщина; втулки под фланец USB-A
const PMAG = [16, 298].flatMap(y => [-14, 14].map(z => [y, z])); // магниты Ø10×2 под стальной панелью: y, z от середины
const KX = 13, capM = M(0xd6d6d2, .03, .5); // лицо пластины держателя кнопки; кейкап, цвет любой
const PLUG = 18; // высота угловой вилки C13 от рамки розетки вниз, допущение; до стола ≈28
const LEG = 8.2; // толщина лапы под винтом М4×10: при 8,1 конец мог упереться в блок питания
const PSU_NEST = [10.2, 3.8, 125.6, 64.2]; // гнездо БП в дне глубиной 1 мм: x, z, ширина, глубина
const PSU_WIN = [20.2, 9, 102.8, 54]; // сквозной вырез под выхлоп, розетку и выключатель
const TRX = [152, 220, 272], EPS_WIN = [285, 14, 14.7, 28]; // винты поддона; вырез под защёлку 8 pin
// // зоны сот в дне по x
// рейка карты: один лист RT мм, гибы с внутренним радиусом RT; пластина X − RT … X, высота Y − 2 … Y + H + 2, полка внизу; на свободных углах фаски 2 мм, у гибов вырезы 1 мм
const RT = 1.5;
function bentRail(X, Y, za, zb, H, m, dn = 2) { // dn — на сколько полка рейки ниже карты
  const R = 2 * RT, f = 2, pg = p => { const s = new THREE.Shape(); p.forEach((q, i) => i ? s.lineTo(...q) : s.moveTo(...q)); s.closePath(); return s; }, ring = (x, y, a) => { const s = new THREE.Shape(); s.absarc(x, y, R, a, a + Math.PI / 2, false); s.absarc(x, y, RT, a + Math.PI / 2, a, true); s.closePath(); return s; };
  const flat = (s, y, h) => add(ext(s, h).rotateX(Math.PI / 2), m, 0, y + h, 0), a = za + R, b = zb - R, lo = Y + 9.5, top = Y + H + 2;
  const wall = add(ext(pg([[a, Y - dn + R], [b, Y - dn + R], [b, lo], [zb - f, lo], [zb, lo + f], [zb, top - f], [zb - f, top], [za + f, top], [za, top - f], [za, lo + f], [za + f, lo], [a, lo]].map(([z, y]) => [-z, y])), RT).rotateY(Math.PI / 2), m, X - RT, 0, 0);
  const p = a + 1, q = b - 1; add(ext(ring(X - R, Y - dn + R, -Math.PI / 2), q - p), m, 0, 0, p); const fl = flat(pg([[X - R, p], [X - R, q], [X - 17 + f, q], [X - 17, q - f], [X - 17, p + f], [X - 17 + f, p]]), Y - dn, RT);
  // овалы: винты считаются по сплошному листу, вырезанная сетка подставляется в конце drill()
  const cut = (o, H2, back) => { const s = o.geometry.parameters.shapes.clone(); s.holes.push(...H2); o.userData.slot = back(ext(s, RT)); };
  cut(wall, RAIL.card.map(v => rr(-(RAIL.z0 + 28.5) - 1.7, Y + v - 2.5, 3.4, 5, 1.699, THREE.Path)), e => e.rotateY(Math.PI / 2));
  cut(fl, RAIL.frame.map(v => rr(X - 13.5, RAIL.z0 + v - 1.7, 6, 3.4, 1.699, THREE.Path)), e => e.rotateX(Math.PI / 2));
}
const RAIL = { card: [29, 56.4], frame: [14.5, 25.5], z0: 14 }; // овалы рейки: к карте 3,4×5 по высоте (винты М3, измерено 2026-12-29), к раме 3,4×6 вдоль карты; z0 — slotZ
function ioFace(g, c) { const W = g.W, XW = W - 12; // порты платы и карты
  // порты платы и карты на правом торце
  tag = 'board'; const pz = g.boardZ + PCB, by = g.boardY, XS = W - 8 + SHD.x, hole = (y, h, z, d, X) => { box(X + .9, y, z, .9, h, d, port); box(X + 1.4, y + 1.4, z + 1.4, .7, h - 2.8, d - 2.8, blk); };
  { const XF = W - 8 + SHD.f, m = SHD.m, v0 = by + SHD.y0, lv = SHD.y1 - SHD.y0, z0 = pz - SHD.z0, lz = SHD.z0 + SHD.z1; box(XF - .8, v0, z0, .8, lv, lz, shdM); box(XF, v0 + m, z0 + m, XS - XF, lv - 2 * m, lz - 2 * m, shdM); for (const z of [z0 + m, z0 + lz - m - .8]) box(XS - 3.2, v0 + m + 1, z, XF - .8 - XS + 3.2, lv - 2 * m - 2, .8, shdM); } // несъёмная заглушка портов: фланец 0,8 мм, на нём выступающее белое поле, за фланцем бортики к радиатору
  const PX = 4.907, PV = x => by + SHD.y0 + (x - 103) / PX, PH = y => pz + (489 - y) / PX; // порты — пиксели официального рендера заглушки: на нём виден фланец, а не проём, отсюда масштаб 4,907 пикс/мм и начало на конце фланца; строка 489 — лицо платы. Сверено наложением на снимок iXBT
  for (const [x0, x1, y0, y1] of [[226, 300, 459, 487], [331, 404, 413, 445], [331, 404, 454, 487], [440, 513, 413, 445], [440, 513, 454, 487], [578, 651, 341, 403], [578, 651, 413, 445], [583, 648, 457, 494], [812, 862, 443, 485]]) hole(PV(x0), (x1 - x0) / PX, PH(y1), (y1 - y0) / PX, XS - 1); // HDMI, 4 USB, сеть, USB, Type-C, оптика; строки HDMI и Type-C — по снимку iXBT
  for (const [x, y, r, m] of [[184, 453, 1.6, blk], [184, 474, 1.6, blk], [836, 350, 4, blk], [838, 405, 4, blk]]) add(new THREE.CylinderGeometry(r, r, .8, 24).rotateZ(Math.PI / 2), m, XS + .3, PV(x), PH(y)); // кнопки, звук
  for (const [x, y] of [[746, 356], [743, 453]]) add(new THREE.CylinderGeometry(3.2, 3.2, 5, 24).rotateZ(Math.PI / 2), copper, XS + 2.4, PV(x), PH(y)); // гнёзда антенн, вылет ≈8 мм от края платы
  root = parts.frame; tag = '';
  for (let i = 0; i < 4; i++) { const v = g.cardY + 8 + i * 19.2; root = parts.gpu; hole(g.cardY + (i ? 4.4 + i * 21.2 : 4.5), i ? 17.8 : 16, g.cardZ + 24, 6.6, XW - 1.95); box(XW - 1.35, v, g.cardZ + 5.5, .4, 17, 15.5, hole5); root = parts.frame; }
  root = parts.gpu; box(XW - 4, g.cardY + .5, g.cardZ + 2.5, 3, 88, c.T - 5, body5); root = parts.frame;
}
function buildCase(g, c) {
  const { W, H, D, f0, f1, hx, hTop } = g, A = 2, C = 5.6; // зазор окна; черновой край окна у лица. На экране скос 6 мм из CAD (WB, WD в cad/parts_cad.py)
  const CX = C, wo = [g.winX - CX, g.cardY - C, g.winW + 2 * CX, c.H + 2 * C, RC + 1 + C], wi = [g.winX - A, g.cardY - A, g.winW + 2 * A, c.H + 2 * A, RC + 1 + A]; // углы окна R18: корпус карты R15 ±1, зазор 2 мм
  part('lid'); part('frame');
  const cut = (m, up) => { const k = m.clone(); k.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, up ? 1 : -1, 0), up ? -g.split - .2 - (S.mount ? 150 : 0) : g.split - .2)]; k.clipShadows = true; return k; };
  const both = f => { for (const up of [false, true]) { root = up ? parts.lid : parts.frame; f(m => cut(m, up)); } root = parts.frame; };
  // нижний отсек открыт снизу, чтобы рама не закрывала прорези дна: дно и замыкает раму
  const legs = (m, k) => { const t = 188, P = Math.PI; m.moveTo(k, 0); m.lineTo(8, 0); m.lineTo(8, t - 9); m.absarc(17, t - 9, 9, P, P / 2, true); const q = 4; m.lineTo(W - 8 - q, t); m.absarc(W - 8 - q, t - q, q, P / 2, 0, true); m.lineTo(W - 8, 0); m.lineTo(W - k, 0); m.absarc(W - k, k, k, -P / 2, 0); }, n0 = g.cardY - 1, n1 = g.cardY + c.H - 2, zA = f0 + 7, zB = f1 - 7; // ниша портов карты
  // вырезы рамы: порты платы (карман под заглушку и проём в стенке открыты назад: поддон с платой заходит прямо), слот райзера, ниша портов карты, кабель карты, гнездо в верхе под полку планки карты и головки двух винтов М3
  const zr = g.cardZ + PZ, yE = 195;
  const carve = (e, z0, z1) => { e.translate(0, 0, z0);  const wallR = [W - 8, 0, z0, W, 238, z1], shelf = [30, 188, z0, 290, yE, z1], C = (b, q) => { if (b[2] < z1 && b[5] > z0) e = cutBox(e, b, q); };
    C([W - 9, 7.8, f0 - 1, W - 3, 173, 56.6], wallR); C([W - 3.5, 10.4, f0 - 1, W + 1, 169.15, 53.75], [W - 3, 0, z0, W, 238, z1]); // карман под заглушку портов — по зоне, которую ATX 2.2 (рис. 4) отводит под её фланец: y 7,84…171,67, z до 56,28; проём в стенке — по тому же рисунку, 158,75 × 44,45: вдоль платы от −2,62 до 156,13 от края у разъёма 8 pin, от лицевой стороны платы −3,81…+40,64; назад открыт, перемычки нет (IO в cad/parts_cad.py)
    C([W - 147, 187, zr - 8, W - 54, yE + 1, zr + 9], shelf); C([W - 13.7, 201, g.cardZ - .3, W - 11.3, 207, g.cardZ + 40.3], z1 - z0 > 9 ? [W - 14, 188, z0, W - 11, 204.9, z1] : [W - 13.7, 188, z0, W - 11, 203.2, z1]); C([W - 13.7, 186, g.cardZ - .3, W - 11.3, 205, g.cardZ + 37.7], [W - 14, 188, z0, W - 11, 200.3, z1]);
    if (g.pocket > 12) C([17, 186, g.slotZ + 10, 45, 208, g.slotZ + 30], [16, 188, z0, 46, 195, z1]); // окно 28×20 под разъём 12V-2x6
    C([W - 14, g.split, g.cardZ, W - .4, g.split + 3.5, g.cardZ + 40], z1 - z0 > 9 ? [1e9, 1e9, 1e9, 1e9, 1e9, 1e9] : [W - 8, 0, z0, W, H, z1]); // в средней части стойки здесь уже проём портов карты
    C([-1, 2.6, f0 + TGZ - 21.8, 1.6, 315.4, f0 + TGZ + 21.8], [0, 0, z0, 8, H, z1]); C([1, 120.8, f0 + TGZ - 20.3, PLX + PLT, 188.2, f0 + TGZ + 20.3], [1.6, 0, z0, 8, H, z1]); for (const z of [-16, 16]) C([W - .9, 1.6, f0 + TGZ + z - 3.2, W + 1, 8, f0 + TGZ + z + 3.2], [W - 3, 0, z0, W, 238, z1]); C([1, 214, g.slotZ + 6, 9, 276, g.slotZ + 34], [1, 188, z0, 8, 298, z1]); C([1, 161.4, f0 + TGZ - 10.3, 9, 181.6, f0 + TGZ + 10.3], [1, 0, z0, 8, 188, z1]); C([1, 163.5, f0 + TGZ - 17, 9, 179.5, f0 + TGZ + 17], [1, 0, z0, 8, 188, z1]); C([1, 129, f0 + TGZ - 17, 9, 159, f0 + TGZ + 17], [1, 0, z0, 8, 188, z1]); return e; }; // гнездо торцевой панели 1,6 мм и под ним пластины портов, окно к винтам рейки, окна кнопки и USB
  for (const z of [f0, zB - 1.5]) { const s = new THREE.Shape(), P = Math.PI; legs(s, 4); s.lineTo(W, H - 4); s.absarc(W - 4, H - 4, 4, 0, P / 2); s.lineTo(4, H); s.absarc(4, H - 4, 4, P / 2, P); s.lineTo(0, 4); s.absarc(4, 4, 4, P, P * 1.5); s.holes.push(new THREE.Path(ringPts(wo).map(q => new THREE.Vector2(q.x, q.y)))); const e = carve(ext(s, 8.5, 1.4), z, z + 8.5); both(c2 => add(e, c2(alu))); }
  { const [ox, oy, ow, oh, or] = wo, xr = ox + ow, yt = oy + oh, m = new THREE.Shape(), P = Math.PI, k = 4, xa = 24, arc = (x, y, r, a, b) => { for (let i = 0; i <= 12; i++) { const q = a + (b - a) * i / 12; m.lineTo(x + r * Math.cos(q), y + r * Math.sin(q)); } }, xv = 112; // канал под кабель карты и тёплый воздух: изнутри верха до правого торца, стенка 3 мм
    legs(m, k); m.lineTo(W, n0); m.lineTo(W - 10.5, n0); m.lineTo(W - 10.5, oy + 12.5); m.lineTo(xr - 15, oy); arc(ox + or, oy + or, or, P * 1.5, P); arc(ox + or, yt - or, or, P, Math.acos((xa - ox - or) / or)); m.lineTo(xa, H - 3); m.lineTo(xv, H - 3); m.lineTo(xv, H);
    m.lineTo(4, H); m.absarc(4, H - 4, 4, P / 2, P); m.lineTo(0, k); m.absarc(k, k, k, P, P * 1.5); const e = carve(ext(m, zB - zA + 4), zA - 2, zB + 2); both(c2 => add(e, c2(alu)));
    // стенки верха; прорези есть в сетке из CAD (splitFrame)
    root = parts.lid; const yc0 = g.cardY + c.H, z0 = zA - 2, z1 = zB + 2, poly = q => { const o = new THREE.Shape(); q.forEach((v, i) => i ? o.lineTo(...v) : o.moveTo(...v)); o.closePath(); return o; }, bar = q => add(ext(poly(q), z1 - z0), alu, 0, 0, z0);
    bar([[W - 28, yc0 + 3], ...Array.from({ length: 9 }, (_, i) => { const q = Math.PI / 2 - i / 8 * (Math.PI / 2 - Math.asin(11.5 / 17.5)); return [W - 28 + 17.5 * Math.cos(q), yc0 - 15 + 17.5 * Math.sin(q)]; }), [W - 10.5, yc0 - 3.5], [W - 10.5, n1], [W, n1], [W, yc0 + 3]]); bar([[W - 12, H - 3], [W - 3, H - 3], [W - 3, H - 4], ...Array.from({ length: 7 }, (_, i) => [W - 4 + 4 * Math.cos(i * Math.PI / 12), H - 4 + 4 * Math.sin(i * Math.PI / 12)]), [W - 12, H]]);
    const top = poly([[xv, -z1], [W - 12, -z1], [W - 12, -z0], [xv, -z0]]); add(ext(top, 3).rotateX(-Math.PI / 2), alu, 0, H - 3, 0);
    const side = poly([[-z1, yc0 + 3], [-z0, yc0 + 3], [-z0, H - 4], [-z1, H - 4]]); add(ext(side, 3), alu, W - 3, 0, 0).rotation.y = Math.PI / 2;
    for (const z of [f0 + 3.6, f1 - 8.5]) box(xa, yc0 + A, z, W - 28 - xa, C - A, 4.9, dark2); root = parts.frame; }
  const XW = W - 12, yTab = g.split;
  root = parts.frame; tag = ''; box(W - 13, g.cardY - 1, zA, WEB, 89.8, zB - zA, alu); // стенка, к которой прижат торец карты: черновая, по ней считаются винты
  root = parts.frame; tag = ''; const bridge = m => { box(W - 10.8, yTab - 2.4, f0 + 3.6, 10.8, 2.2, f1 - f0 - 7.2, m); }; // перемычка 2,2 мм над портами карты, часть рамы; ниже не опускать: штекер верхнего DisplayPort
  tag = ''; box(W - 11.8, g.cardY - 26, zA, 2, 17, zB - zA, alu); // низ ниши портов
  const skin = m => { if (root === parts.frame) m.clippingPlanes[0].constant = Math.min(m.clippingPlanes[0].constant, g.split - 1.2); return m; }; // без тонкой полоски поверх стоек
  const fO = rr(...wo), fI = rr(...wi); both(c2 => { loft(fO, f1 - 1.2, fI, f1 - 3.6, c2(alu2)); { const m = loft(fI, f1 - 3.6, fI, f0 + 3.6, skin(c2(dark2)), W - 12, true), no = [1e9, 1e9, 1e9, 1e9, 1e9, 1e9], C = b => { m.geometry = cutBox(m.geometry, b, no); delete m.geometry.userData.solid; }; if (g.pocket > 12) C([17, 198, g.slotZ + 10, 45, 209, g.slotZ + 30]); C([W - 146, 198, zr - 7, W - 55, 204, zr + 6]); C([5, 214, g.slotZ + 6, 12, 276, g.slotZ + 34]); } loft(fI, f0 + 3.6, fO, f0 + 1.2, c2(alu2)); }); 
  // черновые торцы стоек и верха: на экране их заменяют сетки из CAD
  bridge(S.mount ? hot : alu);
  for (const L of [0, 1]) for (const F of [0, 1]) for (const [pr, y0, y1] of [[parts.frame, g.cardY + 9, g.split - .2], [parts.lid, g.split + .2, g.cardY + c.H - 6]]) { root = pr; const X = v => L ? v : W - v, Z = v => F ? f1 - v : f0 + v, e = pr === parts.lid ? 5.9 : 7.1, s = new THREE.Shape(); [[7.9, 1.25], [8, 1.25], [10.9, 3.62], [10.9, e], [7.9, e]].forEach(([x, z], i) => i ? s.lineTo(X(x), Z(z)) : s.moveTo(X(x), Z(z))); s.closePath(); add(ext(s, y1 - y0).rotateX(Math.PI / 2), alu, 0, y1, 0); } root = parts.frame; // угол стойки за фаской окна — сплошной металл
  // вставка в кармане: решётка заподлицо с картой с обеих сторон
  if (g.pocket > 12) { part('pocket'); box(g.winX, g.cardY, g.cardZ + 10, g.pocket - 1, c.H, 1, noDraw); 
    // пластина 5 мм вровень с рамой, на ней прямой участок фаски окна, по трём краям шип 2 мм в пазы стойки, полки и верха; сетка из cad/parts_cad.py, задняя — зеркальная
    const src = splitGeo('ins'); for (const q of [0, 1]) { const zc = q ? f1 - 2.5 : f0 + 2.5, G1 = src.clone(), a = G1.attributes.position.array; for (let i = 2; i < a.length; i += 3) a[i] = (a[i] - (f1 - 2.5)) * (q ? 1 : -1); if (!q) for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) [a[i + 3 + k], a[i + 6 + k]] = [a[i + 6 + k], a[i + 3 + k]]; G1.computeVertexNormals(); G1.userData.solid = 1; add(G1, aluS, 0, 0, zc); } // своё положение по z: по нему видно, какая пластина передняя
    root = parts.frame; }
  // чёрные торцы
  { const hol = (a, w, h) => [rr(-(f0 + TGZ) - a / 2, 171.5 - a / 2, a, a, 1.5, THREE.Path), rr(-(f0 + TGZ - 9) - 3.6, 144 - 6.6, 7.2, 13.2, 3.5, THREE.Path), rr(-(f0 + TGZ + 9) - w / 2, 144 - h / 2, w, h, .5, THREE.Path)], sheet = (q, t, b, x) => { const m = add(ext(q, t, b), caseM.end); m.rotation.y = Math.PI / 2; m.position.x = x; };
      part('end'); { const q = rr(-(f0 + TGZ + 21.5), 2.9, 43, 312.2, 3); q.holes.push(...hol(19, 6.6, 14)); sheet(q, 1.5, .25, 0); } // стальная панель заподлицо, на 4 магнитах
      part('plate'); { const q = rr(-(f0 + TGZ + 20), 121.1, 40, 66.8, 3); q.holes.push(...hol(19.6, 8.5, 14)); sheet(q, PLT, .2, PLX); } // под ней пластина: на ней держатель кнопки и оба USB
      { root = whole; tag = 'key'; add(splitGeo('key'), plast); tag = 'mx'; const Y = 171.5, Z = f0 + TGZ, sq = (a, r, x0, x1, mt, b = 0) => { const m = add(ext(rr(-a / 2, -a / 2, a, a, r), x1 - x0, b), mt, x0, Y, Z); m.rotation.y = Math.PI / 2; return m; };
        // переключатель MX: вырез 14×14, 5 мм под пластиной, 6,6 над ней до низа креста, выводы 3,3 — по каталогу Cherry; верх кейкапа ≈16 — расчёт для XDA, 14,7…16,3
        sq(15.6, 1, KX - 1, KX, blk); sq(13.9, .5, KX, KX + 5, blk); sq(14.6, 1.2, KX - 6.6, KX - 1, blk); for (const [y, z] of [[-2.54, -3.81], [-5.08, 2.54]]) box(KX + 5, Y + y - .5, Z + z - .2, 3.3, 1, .4, copper);
        const c = sq(18.1, 1.5, -3, KX - 6.7, capM, .5), a = c.geometry.attributes.position.array, L = KX - 3.7; for (let i = 0; i < a.length; i += 3) { const k = 1 - .2 * (1 - a[i + 2] / L); a[i] *= k; a[i + 1] *= k; } c.geometry.computeVertexNormals(); tag = ''; } // кейкап 1u, к верху уже
      root = parts.frame;
      for (const [y, z, h, d] of [[213, g.slotZ + 5, 1, 30], [276, g.slotZ + 5, 1, 30], [214, g.slotZ + 5, 62, 1], [214, g.slotZ + 34, 62, 1]]) box(8, y, z, 3, h, d, alu); } root = parts.frame;
   // щели вентилятора, чёрные на чёрном торце
  ioFace(g, c);
  // слева: рейка и 2 винта в карту; места винтов измерены 2026-12-29 (RAIL)
  tag = ''; part('rail'); if (g.pocket > 12) { const x = g.cardX, z = g.cardZ + c.T - 10, blk = S.mount ? hot : M(0x0b0c0d, .1, .5); bentRail(x, g.cardY, g.slotZ + 6.6, g.slotZ + c.T - 6.6, 97, blk); // стальная рейка во всю ширину, верх y 303
    tag = 'pads'; for (const u of [8, c.L - 34]) box(x + u, g.cardY - 2, g.cardZ + 6, 22, 1.9, 28, hole5); // резиновые подкладки: вес карты лежит на них, а не на винтах
    tag = ''; }
  root = parts.frame;
  // цоколь и ножки
  const plan = () => rr(3, -D, W - 6, D, 6); // контур дна, тот же, что у крышек: углы R6 (CR в cad/parts_cad.py; были срезы 7,9×45°)
  tag = 'floor'; const base = plan();
  // прорези 5 мм в дне под платой, у винтов поддона короче; под БП — сквозной вырез
  for (let i = 0; i < 15; i++) { const x = 167 + 7.8 * i, a = TRX.some(q => Math.abs(x - q) < 8.5) ? 23.5 : 13; base.holes.push(rr(x - 2.5, -62, 5, 62 - a, 2.49, THREE.Path)); }
  const win = ([x, z, w, d], r) => rr(x, -z - d, w, d, r, THREE.Path), base1 = plan(); base.holes.push(win(EPS_WIN, 3)); base1.holes.push(...base.holes, win(PSU_NEST, 1)); base.holes.push(win(PSU_WIN, 5));
  const notch = (e, w, h) => { for (const [a, b] of [[-1, 8.1], [W - 8.1, W + 1]]) e = cutBox(e, [a, -1, f0 - .1, b, h + 1, f1 + .1], a < 99 ? [3, 0, -9, 3 + w, h, 999] : [W - 3 - w, 0, -9, W - 3, h, 999]); return e; }; // вырезы под стойки открыты вбок, как в CAD: бортика у стоек нет
  add(notch(ext(base, 2).rotateX(-Math.PI / 2), 99, 2), alu); add(notch(ext(base1, 1).rotateX(-Math.PI / 2), 99, 1), alu, 0, 2, 0); // верхний миллиметр — с гнездом БП
  for (const x of [8.1, W - 10.2]) box(x, 2, 14, 2.1, 11, 44, alu); // стенки дна у стоек, в каждой резьба двух М3
  const rim = plan(); rim.holes.push(rr(5, -(D - 1.6), W - 10, D - 3.2, 4.2, THREE.Path)); add(notch(ext(rim, 13, .4).rotateX(-Math.PI / 2), 2, 13), alu);
  tag = 'feet'; { const b = 2 - FOOT, fp = [[-OUT, b], [6, b], [17, -LEG], [D - 17, -LEG], [D - 6, b], [D + OUT, b], [D + OUT, b + 5], [D - 1, 0], [1, 0], [-OUT, b + 5]];
    for (const x of [20, W - 6]) { const m = add(ext(roundPoly(fp, 2), 14, .8), caseM.feet); m.rotation.y = -Math.PI / 2; m.position.x = x; for (const z of [-OUT + 3, D + OUT - 27]) box(x - 12, -FOOT, z, 10, 2.2, 24, blk); } } // поперечные лапы с резиной
  tag = ''; const y0 = -6, yc = 13.4;
  // крышки: замкнутые тела из cad/parts_cad.py (cover) — лицо 2,4, стенка сверху 2,2, по бокам и на скруглении 1,5; кромки лица и верхние углы скруглены R6; язычок, прорези 6,3 и гнёзда магнитов
  const hump = (k, z0, dep) => { add(splitGeo(k), caseM.cov); box(hx, yc, k === 'front' ? z0 + dep - 1 : z0, W - 2 * hx, hTop - yc, 1, noDraw); }, mag = (x, y, z, d, h) => add(new THREE.CylinderGeometry(d / 2, d / 2, h, 32).rotateX(Math.PI / 2), magM, x, y, z); // магниты вклеены в крышку и снимаются вместе с ней
  part('front'); hump('front', f1, D - f1); for (const x of [16, W - 16]) mag(x, 183, f1 + 4, 6, 3); // магниты Ø6×3
  part('back'); hump('back', 0, f0); mag(19, 184, f0 - 4, 6, 3); for (const x of [293, 175]) mag(x, 182, 2.1, 10, 2); root = parts.frame; // справа и посередине магниты Ø10×2 садятся прямо на стальной поддон
  tag = 'floor'; for (const x of [13, 144, 291]) box(x, 3, D - 4.7, 10, 9, 1.7, alu); // упоры: язычок крышки ходит между ними и бортиком
  tag = ''; mounts(g);
  root = whole;
}
const magM = M(0x0a5cff, .1, .45); // магниты синие для наглядности, на деле никелированные
const noDraw = new THREE.MeshBasicMaterial({ visible: false });
const dark2 = M(0x101213, .4, .5, { side: 2 });
let labels = [], G, whole; const parts = {};
function part(n) { root = parts[n] = new THREE.Group(); root.visible = S[n]; whole.add(root); }
const label = (t, x, y, z, d) => { const e = document.createElement('div'); e.className = 'l' + (d ? ' d' : ''); e.textContent = t; document.body.appendChild(e); labels.push([e, new THREE.Vector3(x, y, z)]); };
const line = (a, b, col) => { const g = new THREE.BufferGeometry().setFromPoints([a, b].map(p => new THREE.Vector3(...p))); root.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: col }))); };
const arrow = (from, dir, len, col) => { const a = new THREE.ArrowHelper(new THREE.Vector3(...dir), new THREE.Vector3(...from), len, col, 14, 9); a.line.material.linewidth = 2; root.add(a); };
function build() {
  paint();
  if (whole) scene.remove(whole); labels.forEach(([e]) => e.remove()); labels = [];
  root = whole = new THREE.Group(); scene.add(root);
  for (const k in parts) delete parts[k]; const c = CARD; const g = G = layout(c);
  const fl = add(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), floorM, 0, S.feet || S.wire || S.air || S.seq ? -FOOT : 0, 0); fl.castShadow = false; // лапы скрыты — корпус стоит прямо на столе; со шнуром и стрелками под дном стол остаётся ниже
  part('gpu'); buildCard(g, c); root = whole; buildInside(g); buildCase(g, c); slice(g); drill(g); screws(g); splitFrame(g); if (S.seq) return sequence(g);
  sun.position.set(g.W / 2 + (S.view === 'back' ? 350 : -350), 900, S.view === 'back' ? -700 : 750); sun.target.position.set(g.W / 2, 120, 40);
  const f = n => n.toFixed(0), f1 = n => n.toFixed(1).replace('.0', '').replace('.', ',');
  if (S.dims) { const Y = 0xe0a93b, z = g.D + 4;
    const seg = (a, b, t, off) => { line(a, b, Y); label(t, (a[0] + b[0]) / 2 + (off ? off[0] : 0), (a[1] + b[1]) / 2 + (off ? off[1] : 0), (a[2] + b[2]) / 2, 1); };
    seg([0, g.H + 14, g.f1], [g.W, g.H + 14, g.f1], f(g.W)); seg([-16, 0, g.f1], [-16, g.H, g.f1], f(g.H)); seg([g.W + 16, 6, 0], [g.W + 16, 6, g.D], f(g.D)); if (S.feet) seg([g.W + 16, 2 - FOOT, -OUT], [g.W + 16, 2 - FOOT, g.D + OUT], f(g.D + 2 * OUT)); seg([g.W + 14, g.H + 6, g.f0], [g.W + 14, g.H + 6, g.f1], f(g.f1 - g.f0)); }
  if (S.labels) { const z = g.D; if (S.gpu) label(`RTX 5070 FE  ${f1(c.L)}×${c.full}×${c.T}`, g.cardX + c.L / 2, g.cardY + c.H * .8, 58); label('БП SFX 750 Вт  125×100×64', g.psuX + 62, g.psuY + 52, z); label('AXP90-X47  47 мм', g.cx, g.cy, z); if (g.pocket > 12) { label('кабель карты', g.winX + 14, g.cardY + 12, 58); label('рейка, 2 винта', g.cardX - 6, g.cardY + 43, 58); } label('райзер', g.boardX + 70, 192, g.f0 + 32); label('карта к стенке стойки', g.W - 2, g.cardY + c.H - 8, 32); label('порты платы', g.W - 18, 108, g.f0 + 37); if (S.feet) label('шнур 220 В снизу', 80, -14, 60); }
  if (S.wire) for (const [t, x, y, z] of [['220 В: шнур снаружи, угловая C13', 90, -16, 62], ['ATX 24 pin', 138, 128, 55], ['CPU 8 pin', 236, 127, 52], ['12V-2x6 к карте', 30, 248, 32], ['CPU_FAN1 ← AXP90', 222, 22, 24], ['JFP1 ← кнопка', 262, 170, 40], ['кнопка', 0, 171, 34], ['USB-C и USB-A', 0, 144, 34], ['JUSBC1 ← USB-C', 100, 136, 20], ['JUSB2 ← USB-A', 110, 158, 44]]) label(t, x, y, z);
  if (S.mount) { const U = 75, V = 150, x1 = g.W - 6, x2 = g.cardX, O = 0xffa04d; parts.gpu.position.y = parts.rail.position.y = U; parts.lid.position.y = V; root = whole;
    const drop = (x, z, a, b) => line([x, a, z], [x, b, z], O); for (const v of [13, 28]) drop(x2 - 10, g.slotZ + v, g.cardY, g.cardY + U);
    for (const x of [6.5, g.W - 6.5]) drop(x, g.f1 - 4.2, g.split, g.split + V);
    for (const [t, x, y, z] of [['2. карту сверху, на 1,2 мм левее места, потом сдвинуть вправо', x1 - 60, g.split + U + 16, 40], ['3. четыре родных винта снаружи, сквозь стенку 1,2 мм', g.W + 6, g.cardY + 40, 40], ['1. рейка на дальнем торце: 2 × М3×5 в карту', x2 - 6, g.cardY + 43 + U, 44], ['5. рейка к раме: 2 × М3×8', x2 - 10, g.cardY + 4, 40], ['4. слот райзера: 2 × М3×8 спереди в приливы полки', g.W - 110, g.cardY - 4, 48], ['6. верх рамы: 4 × М3×20 с торцов', g.W * .45, g.H + V - 8, g.f1]]) label(t, x, y, z); }
  if (S.fix) for (const [t, x, y, z] of [['верх: 4 × М3×20 с торцов, слева под панелью', g.W * .3, g.H, 32], ['карта: 4 × М2,5 потай, снаружи', g.W - 6, g.cardY + 85, 48], ['торец карты: 2 × М3×5', g.cardX, g.cardY + 43, 42], ['рейка: 2 × М3×8', g.cardX - 10, g.cardY - 4, 34], ['дно: 4 × М3 потай с боков', g.W, 4.8, 36], ['слот райзера: 2 × М3×8 спереди', g.W - 47, 182, 52], ['плата: 4 × М3×6', 145, 168, 10], ['поддон: 3 × М3×6 снизу, 2 × М3×8 сверху', 205, 18, 17], ['БП: 4 × 6-32×6 потай, снизу сквозь дно', 72, 20, 72], ...(S.feet ? [['лапы: 4 × М4×10', g.W - 14, -12, 60]] : []), ...(S.front ? [['крышка с прорезями: 2 магнита', 16, 183, g.D]] : []), [S.end ? 'панель на торце: 4 магнита' : 'пластина портов: 4 × М3×8 потай', 0, S.end ? 60 : 112, 34], ...(S.pocket ? [['вставка: без винтов, шип в пазу', 40, g.cardY + 78, g.cardZ + 34]] : []), ...(S.view === 'back' ? [['глухая крышка: 3 магнита', 19, 184, 0]] : [])]) label(t, x, y, z);
  if (S.air) { const B = 0x2f8dff, O = 0xff5a1f; for (const k of [.22, .78]) { arrow([g.cardX + c.L * k, g.cardY + c.H / 2, g.f0 - 83], [0, 0, 1], 68, B); } arrow([g.cardX + c.L * .22, g.cardY + c.H / 2, g.f1 + 6], [0, 0, 1], 70, O); for (const y of [.3, .62]) arrow([g.W + 4, g.cardY + c.H * y, g.cardZ + 20], [1, 0, 0], 55, O); for (const x of [190, 260]) arrow([x, g.H + 3, g.cardZ + 20], [0, 1, 0], 45, O); arrow([g.W + 4, g.H - 10, g.cardZ + 20], [1, 0, 0], 40, O); arrow([g.cx, g.cy, g.D + 8], [0, 0, 1], 72, O); arrow([g.psuX + 62, g.psuY + 52, g.D + 80], [0, 0, -1], 72, B); for (const x of [105, 225]) arrow([x, 152, g.D + 56], [0, 0, -1], 48, B);
    for (const x of [75, 105]) arrow([x, 0, 37], [0, -1, 0], 40, O); for (const x of [200, 245]) arrow([x, -40, 37], [0, 1, 0], 40, B); } // кулер выдувает через прорези напротив, воздух к нему входит через дно и верхний ряд прорезей
  for (const k of ['tray', 'feet']) if (!S[k] && !S.open) whole.traverse(o => { if (o.isMesh && (pieceOf(o) === k || o.userData.fx !== undefined && g.FX[o.userData.fx][6].own === k)) o.visible = false; });
  onlyCase(g);
  document.getElementById('t').innerHTML = (S.wire ? Object.entries(g.len).map(([k, o]) => [k, `${f(o.l)}${o.have ? ' из ' + o.have : ''} мм`]) : [['Рама', '3 части, 4 × М4×20'], ['Габарит без ножек', `${f(g.W)}×${f(g.H)}×${f(g.D)}`], ...(S.feet ? [['С ножками', `${f(g.W)}×${f(g.H + FOOT)}×${f(g.D + 2 * OUT)}`]] : []), ['Корпус карты без контактов', `≈${f1(c.H)} мм`], ['Рама с картой', `${f(g.f1 - g.f0)} мм`], ['Объём по внешней форме', `${f1(g.vol)} л`], ['Райзер', 'K33UF-BK, 5 см'], ['Кулер до крышки', '≈2,6 мм'], ['Карман слева от карты', `${f(g.pocket)} мм`], ['Память под кулером', `${RAM_H} из 40 мм`], ['БП до платы', `${f(g.boardX - g.psuX - PSU.W)} мм`], ['Место под кабели над БП', `${f(188 - g.psuY - PSU.H)} мм`]]).map(r => `<tr><td>${r[0]}<td>${r[1]}`).join('');
}
function look() { if (S.seq) return seqLook(); let g = G, t = [g.W / 2, g.H * .47 - 8, g.D / 2], V = { front: S.mount ? [.42, .42, 1] : [-.5, .2, 1], back: [-.5, .2, -1], face: [0, .06, 1], io: [1.1, .2, .62], top: [-.35, .75, 1] }[S.view], a = innerWidth / innerHeight, d = (S.mount ? 1230 : S.open ? 1120 : 860) * Math.max(1, 1.05 / a), l = Math.hypot(...V); if (S.mount) { t[1] += 75; } else if (!S.open) { t[1] += 20; d *= 1.12; } ctl.target.set(...t); cam.position.set(...t.map((v, i) => v + V[i] / l * d)); ctl.update(); }
function size() { R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
function ui() { colors(); const mk = (id, items) => { const el = document.getElementById(id); el.innerHTML = ''; items.forEach(([t, on, fn]) => { const b = document.createElement('button'); b.textContent = t; b.className = on ? 'on' : ''; b.onclick = fn; el.appendChild(b); }); };
  const go = (o, v) => () => { Object.assign(S, o); build(); if (v) look(); ui(); };
  const off = { fix: false, wire: false, mount: false, dims: false, labels: false, air: false };
  mk('mode', [['Модель', ''], ['Детали', 'parts'], ['Резьба', 'thr'], ['Сборка', 'steps']].map(([t, v]) => [t, S.seq === v, go({ ...off, open: false, seq: v }, 1)]));
  mk('var', [...(S.seq === 'thr' || S.seq === 'steps' || S.open ? [] : [['Комплектующие', S.hw, go({ hw: !S.hw, wire: false, mount: false })]]), ...(S.seq ? [] : [['Части рамы отдельно', S.open, go({ ...off, open: !S.open, frame: true }, 1)]])]);
  mk('nav', S.seq === 'steps' ? [['Назад', 0, () => stepTo(-1)], ['Повтор', 0, () => stepTo(0)], ['Дальше', 0, () => stepTo(1)]] : []);
  for (const k of ['view', 'opt']) document.getElementById(k).style.display = S.seq ? 'none' : '';
  document.getElementById('n').style.display = S.seq === 'steps' ? 'none' : '';
  document.getElementById('n').textContent = S.seq === 'thr' ? 'Показаны только детали с резьбой. Цвет — размер, цветной столбик — где идёт резьба. Глухое отверстие: глубина резьбы / глубина сверления, мм. Глубины — предложение по модели.' : S.seq ? 'Номера те же, что в docs/PARTS.ru.md. Синие — делать, серые — купить. Кабели и винты на этом виде скрыты, отверстия под винты — настоящие.' : NOTE;
  mk('view', [['Спереди', 'front'], ['Сзади', 'back'], ['Анфас', 'face'], ['Порты', 'io']].map(([t, v]) => [t, S.view === v, go({ view: v }, 1)]));
  mk('opt', [['Крышка с прорезями', 'front'], ['Глухая крышка', 'back'], ['Вставка у карты', 'pocket'], ['Видеокарта', 'gpu'], ['Верх рамы', 'lid'], ['Панель на торце', 'end'], ['Рама', 'frame'], ['Лапы', 'feet'], ['Поддон платы', 'tray'], ['Рейка и подкладки карты', 'rail'], ['Крепёж', 'fix'], ['Как крепится карта', 'mount'], ['Подключения', 'wire'], ['Размеры', 'dims'], ['Подписи', 'labels'], ['Воздух', 'air']].filter(([, k]) => S.open ? 0 : S.hw || !['gpu', 'wire', 'mount'].includes(k)).map(([t, k]) => [t, S[k], go({ [k]: !S[k] }, k === 'mount')])); }
function spread() { const B = labels.map(([e]) => ({ e, x: parseFloat(e.style.left), y: parseFloat(e.style.top), w: e.w = e.w || e.offsetWidth / 2 })).sort((a, b) => a.y - b.y); B.forEach((a, i) => { for (const b of B.slice(0, i)) if (Math.abs(a.x - b.x) < a.w + b.w && a.y - b.y < 26) a.y = b.y + 26; a.e.style.top = a.y + 'px'; }); } // подписи деталей на шаге не должны ложиться друг на друга
function draw() { ctl.update(); if (S.seq) seqTick(); R.render(scene, cam); const v = new THREE.Vector3(); labels.forEach(([e, p]) => { v.copy(p).project(cam); e.style.left = (v.x + 1) / 2 * innerWidth + 'px'; e.style.top = (1 - v.y) / 2 * innerHeight + 'px'; }); if (S.seq === 'steps') spread(); leaders(); requestAnimationFrame(draw); }
// щелчок по крышке снимает её
{ let d; const rc = new THREE.Raycaster(); R.domElement.addEventListener('pointerdown', e => d = [e.clientX, e.clientY]);
  R.domElement.addEventListener('pointerup', e => { if (S.seq || !d || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 4) return; whole.updateMatrixWorld(true); rc.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam);
    if (S.open) return; const h = rc.intersectObjects(['front', 'back', 'pocket', 'lid', 'end', 'frame'].filter(k => S[k] && parts[k]).map(k => parts[k]).concat(whole.children.filter(o => o.isMesh)), true).find(h => h.object.visible && (h.object.material.clippingPlanes || []).every(p => p.distanceToPoint(h.point) >= 0)); if (!h) return;
    for (const k of ['front', 'back', 'pocket', 'lid', 'end']) { let o = h.object; while (o && o !== parts[k]) o = o.parent; if (o) { S[k] = false; build(); ui(); } } }); }
// ---- отверстия: каждый винт сверлит всё, через что проходит
const AX = { x: 0, y: 1, z: 2 };
const pieceOf = o => { if (o.userData.t) return o.userData.t; for (let v = o; v; v = v.parent) for (const k in parts) if (parts[k] === v) return k; return ''; };
const isSolid = o => { const G0 = o.geometry; return !(G0.type === 'BufferGeometry' && !G0.userData.solid) && !(G0.parameters && G0.parameters.openEnded); };
// вырезать из мировых треугольников P круглое тело вдоль оси a: точка p, направление s, от t0 до t1, радиусы r0 → r1; возвращает [треугольники, отрезки материала]
function bore(P, solid, a, s, p, t0, t1, r0, r1) {
  const N = 16, u = (a + 1) % 3, w = (a + 2) % 3, out = [], near = [], R = Math.max(r0, r1) + .05, tm = (t0 + t1) / 2, rm = (r0 + r1) / 2, k = (r1 - r0) / (t1 - t0), ap = Math.cos(Math.PI / N), tri = f => { for (let i = 1; i + 1 < f.length; i++) out.push(...f[0], ...f[i], ...f[i + 1]); };
  const T = v => s * (v[a] - p[a]), pl = [v => t0 - T(v), v => T(v) - t1]; for (let i = 0; i < N; i++) { const q = (i + .5) / N * 2 * Math.PI, c = Math.cos(q), n = Math.sin(q); pl.push(v => (v[u] - p[u]) * c + (v[w] - p[w]) * n - (r0 + (T(v) - t0) * k) * ap); }
  for (let i = 0; i < P.length; i += 9) { const mn = b => Math.min(P[i + b], P[i + 3 + b], P[i + 6 + b]), mx = b => Math.max(P[i + b], P[i + 3 + b], P[i + 6 + b]);
    if (mn(u) > p[u] + R || mx(u) < p[u] - R || mn(w) > p[w] + R || mx(w) < p[w] - R) { for (let j = 0; j < 9; j++) out.push(P[i + j]); continue; }
    let f = [0, 3, 6].map(j => [P[i + j], P[i + j + 1], P[i + j + 2]]); near.push(f);
    const f0 = f; for (const g of pl) { f = clipBy(f, g); if (!f.length) break; } if (f.length) minus(f0, f, tri); else tri(f0); }
  if (!solid) return [out, []];
  const seg = (x, y) => { const h = []; for (const [A, B, C] of near) { const d = (B[u] - A[u]) * (C[w] - A[w]) - (C[u] - A[u]) * (B[w] - A[w]); if (Math.abs(d) < 1e-9) continue; const e = ((x - A[u]) * (C[w] - A[w]) - (C[u] - A[u]) * (y - A[w])) / d, g = ((B[u] - A[u]) * (y - A[w]) - (x - A[u]) * (B[w] - A[w])) / d; if (e < 0 || g < 0 || e + g > 1) continue; h.push(s * (A[a] + e * (B[a] - A[a]) + g * (C[a] - A[a]) - p[a])); } h.sort((x, y) => x - y); const o = []; if (!(h.length & 1)) for (let i = 0; i < h.length; i += 2) if (h[i + 1] - h[i] > .02) o.push([h[i], h[i + 1]]); return o; };
  const at = (q, t) => { const v = [], r = r0 + (t - t0) * k; v[a] = p[a] + s * t; v[u] = p[u] + r * Math.cos(q); v[w] = p[w] + r * Math.sin(q); return v; }, put = (f, nx) => { const [A, B, C] = f, e = B.map((c, i) => c - A[i]), g = C.map((c, i) => c - A[i]), n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]]; tri(n[0] * nx[0] + n[1] * nx[1] + n[2] * nx[2] < 0 ? [...f].reverse() : f); };
  for (let i = 0; i < N; i++) { const q0 = i / N * 2 * Math.PI, q1 = (i + 1) / N * 2 * Math.PI, qm = (q0 + q1) / 2, rr0 = (rm + .02) * ap, nx = []; nx[a] = 0; nx[u] = -Math.cos(qm); nx[w] = -Math.sin(qm);
    for (const [x, y] of seg(p[u] + rr0 * Math.cos(qm + .013), p[w] + rr0 * Math.sin(qm + .013))) { const b = Math.max(x, t0), e = Math.min(y, t1); if (e - b < .02) continue; put([at(q0, b), at(q1, b), at(q1, e), at(q0, e)], nx);
      if (y > t1 + .02) { const c = [], m = []; c[a] = p[a] + s * t1; c[u] = p[u]; c[w] = p[w]; m[a] = -s; m[u] = m[w] = 0; put([c, at(q0, t1), at(q1, t1)], m); } } } // дно глухого отверстия
  return [out, seg(p[u] + .013, p[w] + .017)];
}
// настоящий разрез рамы и верха: сетка режется по плоскости разъёма, срез закрывается сплошным торцом
function slice(g) {
  whole.updateMatrixWorld(true);
  for (const up of [0, 1]) (up ? parts.lid : parts.frame).traverse(o => { const cp = o.isMesh && o.material.clippingPlanes; if (!cp || !cp.length) return; const y0 = (up ? g.split + .2 : cp[0].constant) + 1.3e-4, h = v => up ? y0 - v[1] : v[1] - y0, sol = isSolid(o);
    const G1 = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); G1.applyMatrix4(o.matrixWorld); const P = G1.attributes.position.array, out = [], seg = [], pts = [], id = p => { let i = pts.findIndex(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 2e-3); if (i < 0) i = pts.push(p) - 1; return i; };
    for (let i = 0; i < P.length; i += 9) { const T = [0, 3, 6].map(j => [P[i + j], P[i + j + 1], P[i + j + 2]]), f = clipBy(T, h); for (let k = 1; k + 1 < f.length; k++) out.push(...f[0], ...f[k], ...f[k + 1]);
      let a, b; for (let k = 0; k < 3; k++) { const p = T[k], q = T[(k + 1) % 3], u = p[1] - y0, w = q[1] - y0; if (u < 0 === w < 0) continue; const t = u / (u - w), x = [p[0] + t * (q[0] - p[0]), p[2] + t * (q[2] - p[2])]; if (u < 0) a = x; else b = x; } if (a && !sol) { if (Math.abs(a[0] - b[0]) < .02 || Math.abs(a[1] - b[1]) < .02) continue; const c = g.W / 2, [o, q] = Math.abs(a[0] - c) > Math.abs(b[0] - c) ? [a, b] : [b, a], e = [o[0], q[1]], n = (q[0] - o[0]) * (e[1] - o[1]) - (e[0] - o[0]) * (q[1] - o[1]); for (const p of n > 0 === !up ? [o, q, e] : [o, e, q]) out.push(p[0], y0, p[1]); continue; } // фаска окна — открытая поверхность: закрыть треугольником
      if (a) { const m = id(a), n = id(b); if (m !== n) seg.push([m, n]); } }
    const loops = [], open = []; while (seg.length) { const L = [seg.pop()]; for (;;) { const e = L[L.length - 1][1]; if (e === L[0][0]) { loops.push(L.map(q => q[0])); break; } const k = seg.findIndex(q => q[0] === e); if (k < 0) { open.push(L.map(q => q[0]).concat(e)); break; } L.push(seg.splice(k, 1)[0]); } }
    while (open.length) { const L = open.pop(); for (;;) { const e = pts[L[L.length - 1]], d = q => Math.hypot(e[0] - pts[q[0]][0], e[1] - pts[q[0]][1]); let k = -1, b = d(L); open.forEach((q, i) => { if (d(q) < b) { b = d(q); k = i; } }); if (k < 0) break; L.push(...open.splice(k, 1)[0]); } loops.push(L); } // разрывы контура закрываем по прямой
    for (let i = 0; i < loops.length; i++) loops[i] = loops[i].filter((q, k, l) => q !== l[(k + 1) % l.length]).map(q => new THREE.Vector2(...pts[q])); for (let i = loops.length; i--;) if (loops[i].length < 3 || Math.abs(THREE.ShapeUtils.area(loops[i])) < .01) loops.splice(i, 1);
    const A = THREE.ShapeUtils.area, inside = (p, L) => { let c = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) if (L[i].y > p.y !== L[j].y > p.y && p.x < (L[j].x - L[i].x) * (p.y - L[i].y) / (L[j].y - L[i].y) + L[i].x) c = !c; return c; };
    loops.sort((a, b) => Math.abs(A(b)) - Math.abs(A(a))); const sg = loops.length ? Math.sign(A(loops[0])) : 1, outer = loops.filter(L => A(L) * sg > 0).map(L => ({ L, H: [] })); for (const L of loops) if (A(L) * sg < 0) { const q = outer.filter(q => inside(L[0], q.L)).pop(); if (q) q.H.push(L); }
    for (const { L, H } of outer) { const V = [...L, ...H.flat()]; for (const t of THREE.ShapeUtils.triangulateShape(L, H)) { const [a, b, c] = t.map(i => V[i]), n = (b.y - a.y) * (c.x - a.x) - (b.x - a.x) * (c.y - a.y); for (const p of n > 0 === !up ? [a, b, c] : [a, c, b]) out.push(p.x, y0, p.y); } }
    const G2 = new THREE.BufferGeometry(); G2.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); G2.applyMatrix4(new THREE.Matrix4().copy(o.matrixWorld).invert()); G2.computeVertexNormals(); G2.userData.solid = sol ? 1 : 0; o.geometry = G2; o.material.clippingPlanes = []; if (!out.length) o.visible = false; });
}
function drill(g) {
  whole.updateMatrixWorld(true); const list = [], one = new THREE.Box3(); whole.traverse(o => { if (!o.isMesh || o.renderOrder === 9 || o.material.visible === false || o.geometry.type === 'PlaneGeometry') return; const k = pieceOf(o); if (!k || k[0] === 'w' || k === 'ac') return; one.setFromObject(o); list.push({ o, k, b: [...one.min.toArray(), ...one.max.toArray()] }); });
  g.SC = []; const todo = new Map(); // по каждому винту: сколько материала какой детали он проходит
  for (const [, , , ax, l, d, I] of g.FX) { const a = AX[ax], u = (a + 1) % 3, w = (a + 2) % 3, { p, s, type } = I, rec = { ...I, ax, l, d, thru: {}, deep: I.own === 'frame' && I.rec === 'frame' ? '7 / 8,5' : I.own === 'plate' && I.rec === 'frame' && p[1] > 150 ? '7 / 9' : I.own === 'board' ? 'готовая' : undefined }, e = [p[a] - s * .05, p[a] + s * (l + .5)], lo = Math.min(...e), hi = Math.max(...e); g.SC.push(rec);
    for (const m of list) { const rH = type === 'b' || type === 'f' ? 3.3 : d / 2 + .2; if (m.b[u] > p[u] + rH || m.b[u + 3] < p[u] - rH || m.b[w] > p[w] + rH || m.b[w + 3] < p[w] - rH || m.b[a] > hi + 3 || m.b[a + 3] < lo - 3) continue;
      const rcv = m.k === I.rec; let q = todo.get(m); if (!q) { const G1 = m.o.geometry.index ? m.o.geometry.toNonIndexed() : m.o.geometry.clone(); G1.applyMatrix4(m.o.matrixWorld); todo.set(m, q = { P: G1.attributes.position.array, sol: isSolid(m.o), hit: 0 }); }
      const go = (...x) => { const [P, sg] = bore(q.P, q.sol, a, s, p, ...x); if (P.length !== q.P.length || sg.length) q.hit = 1; q.P = P; return sg; };
      if (m.k === I.own && type === 'b') go(-3.6, 0, 3, 3); const pre = m.k === I.own && type === 'f' && (d > 3 ? go(-.05, 1.95, 3.7, 1.75) : d < 3 ? go(-.05, 1, 2.45, 1.45) : go(-.05, 1.65, 3.15, 1.5)); // углубление под головку раньше отверстия, иначе его дно закроет отверстие
      let sg; if (type === 't' && rcv) { const h = []; sg = [[Math.max(0, s > 0 ? m.b[a] - p[a] : p[a] - m.b[a + 3]), s > 0 ? m.b[a + 3] - p[a] : p[a] - m.b[a]]]; if (m.o.geometry.type !== 'ExtrudeGeometry') sg = []; } // саморез идёт в готовое отверстие вентилятора
      else sg = go(-.05, l + (I.own === 'board' ? 1 : .5), rcv ? d / 2 : d / 2 + .2, rcv ? d / 2 : d / 2 + .2);
      if (a !== 1 && (m.o.material.clippingPlanes || []).some(c => c.normal.y * p[1] + c.constant < 0)) continue;
      if (pre) sg = pre; // потайная головка опирается на конус: толщину считаем до зенковки
      if (m.k === I.rec) (rec.raw = rec.raw || []).push(...sg.map(q => [...q]));
      for (let [x, y] of sg) { if (a === 1) for (const c of m.o.material.clippingPlanes || []) { const t = s * ((c.normal.y > 0 ? -c.constant : c.constant) - p[1]); if ((c.normal.y > 0) === (s > 0)) x = Math.max(x, t); else y = Math.min(y, t); } x = Math.max(0, x); y = Math.min(l, y); if (y - x > .02) (rec.thru[m.k] = rec.thru[m.k] || []).push([+x.toFixed(1), +y.toFixed(1)]); } } }
  for (const [m, q] of todo) { if (!q.hit) continue; const G1 = new THREE.BufferGeometry(); G1.setAttribute('position', new THREE.Float32BufferAttribute(q.P, 3)); G1.applyMatrix4(new THREE.Matrix4().copy(m.o.matrixWorld).invert()); G1.computeVertexNormals(); G1.userData.solid = q.sol ? 1 : 0; m.o.geometry = G1; }
  whole.traverse(o => { if (o.userData.slot) { o.userData.slot.userData.solid = 1; o.geometry = o.userData.slot; } });
}
// головки по стандартам. Снаружи Torx: скруглённая ГОСТ ISO 14583, цилиндр ГОСТ ISO 14579, потай ГОСТ Р ИСО 14581; внутри крест: ГОСТ Р ИСО 7045 и 7046 — диаметр и высота те же. d: [Ø скруглённой, высота, размер звёздочки]
const PAN = { 2.5: [5, 2.1, 2.4], 3: [5.6, 2.4, 2.8], 3.5: [7, 2.6, 3.35], 4: [8, 3.1, 3.95] };
const TORX = new Set(['frame>gpu', 'frame>frame', 'plate>frame', 'plate>key', 'plate>usbc', 'plate>usba', 'feet>floor', 'frame>floor', 'floor>tray']);
const socket = (A, star) => { const s = new THREE.Shape(), N = star ? 48 : 24; for (let i = 0; i < N; i++) { const q = i / N * 2 * Math.PI, r = star ? A / 2 * (.86 + .14 * Math.cos(6 * q)) : A / 2 * (i % 6 === 0 ? 1.1 : i % 6 === 1 || i % 6 === 5 ? .98 : .34); s[i ? 'lineTo' : 'moveTo'](r * Math.cos(q), r * Math.sin(q)); } const G1 = new THREE.ExtrudeGeometry(s, { depth: .06, bevelEnabled: false }); G1.rotateX(Math.PI / 2); return G1; };
function screws(g) { // винты с головками: метка s|чей|шаг|ось|направление
  g.FX.forEach(([x, y, z, ax, l, d, { own, rec, st, type, s, p }], i) => { const a = AX[ax], o = new THREE.Group(), star = TORX.has(own + '>' + rec), [D1, h1, A] = PAN[d], h = type === 'b' ? 2.95 : type === 'f' ? (d > 3 ? 1.95 : 1.65) : h1; (parts[own] || (own === 'floor' || own === 'feet' ? parts.frame : whole)).add(o);
    o.position.set(...p); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...[0, 1, 2].map(i => i === a ? s : 0))); tag = `s|${own}|${st}|${ax}|${s}`; // в группе y — к острию
    const c = (r0, r1, y0, y1, m, n = 24) => { const e = add(new THREE.CylinderGeometry(r1, r0, y1 - y0, n), m, 0, (y0 + y1) / 2, 0, o); e.userData.fx = i; return e; };
    const y0 = type === 'f' ? (d === 3 ? .3 : .05) : -h; // головка потая М3 в зенковке Ø6,4: в металле её верх всего на ≈0,05 ниже края (конус сходится к Ø6,3, у края поясок Ø5,5 высотой ≈0,4); здесь поясок не нарисован, конус идёт сразу от Ø5,5, поэтому головка садится на 0,3 ниже
    if (type === 'f') { const yk = d > 3 ? h : d < 3 ? 1.1 : y0 + 1.25; c(d > 3 ? 3.6 : d < 3 ? 2.35 : 2.75, d / 2, y0 + .02, yk, blk); c(d / 2, d / 2, yk, l + (d === 3 ? .3 : 0), scrM, 16); } else { if (type === 'b') c(2.75, 2.75, -h, 0, blk); else { c(D1 / 2, D1 / 2, -h * .5, 0, blk); c(D1 / 2 * .66, D1 / 2, -h, -h * .5, blk); } c(d / 2, d / 2, 0, l, scrM, 16); }
    { const e = add(socket(A, star), scrM, 0, y0 + .02, 0, o); e.userData.fx = i; } }); tag = ''; }
// ---- рама из трёх частей. Выше buildCase собирает её черновую форму — по ней считаются отверстия и резьба; показываются сетки — тех же тел, по которым сделаны чертежи (cad/web.py → src/split.js)
const SPREAD = 60, aluS = alu.clone(), seamM = new THREE.LineBasicMaterial({ color: 0x15181a }); Object.assign(aluS, { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
// ---- расцветки: код из четырёх букв — рама, крышки, панель на торце с пластиной портов, лапы; col=aggg в адресе. Графит — тот же цвет, что у корпуса карты; остальные — на глаз
const COL = { a: ['алюминий', 0xc9c9c8, .85, .42], g: ['графит', 0x47474c, .6, .5], b: ['чёрный', 0x1b1c1e, .3, .55], w: ['белый', 0xe8e8e4, .05, .55], s: ['песочный', 0xb5a386, .1, .6] };
const COLP = [['frame', 'Рама'], ['cov', 'Крышки'], ['end', 'Панель'], ['feet', 'Лапы']];
const LOOKS = [['Светлые крышки', 'aagg'], ['Алюминий и графит', 'aggg'], ['Алюминий и чёрный', 'abbb'], ['Графитовая рама', 'gagg'], ['Весь графит', 'gggg'], ['Весь чёрный', 'bbbb'], ['Белый и графит', 'wggg'], ['Песочный и графит', 'sggg']];
const caseM = { frame: aluS, cov: alu.clone(), end: alu.clone(), feet: alu.clone() };
S.col = /^[agbws]{4}$/.test(q.get('col') || '') ? q.get('col') : 'aagg';
function paint() { COLP.forEach(([k], i) => { const [, c, m, r] = COL[S.col[i]]; caseM[k].color.set(c).convertSRGBToLinear(); caseM[k].metalness = m; caseM[k].roughness = r; }); }
function colors() { // блок «Расцветка», свёрнут, раскрывается щелчком: готовые сочетания и цвет каждой детали отдельно
  const el = document.getElementById('col'), css = c => '#' + COL[c][1].toString(16).padStart(6, '0'), set = v => { S.col = v; q.set('col', v); location.replace('#' + q); paint(); colors(); }; el.style.display = S.seq ? 'none' : ''; const sw = v => `<i>${[...v].map(c => `<b style="background:${css(c)}"></b>`).join('')}</i>`, own = LOOKS.find(l => l[1] === S.col); el.innerHTML = `<summary>${sw(S.col)}Расцветка<em>${own ? own[0].toLowerCase() : 'своя'}</em></summary><div class="r"></div>`;
  for (const [t, v] of LOOKS) { const b = document.createElement('button'); b.className = S.col === v ? 'on' : ''; b.onclick = () => set(v); b.innerHTML = sw(v) + t; el.lastChild.append(b); }
  COLP.forEach(([, t], i) => { const d = document.createElement('div'); d.className = 'c'; d.innerHTML = `<span>${t}</span>`; for (const c in COL) { const b = document.createElement('button'); b.style.background = css(c); b.title = COL[c][0]; b.setAttribute('aria-label', `${t}: ${COL[c][0]}`); b.setAttribute('aria-pressed', S.col[i] === c); b.onclick = () => set(S.col.slice(0, i) + c + S.col.slice(i + 1)); d.append(b); } const n = document.createElement('em'); n.textContent = COL[S.col[i]][0]; d.append(n); el.append(d); });
}
const splitGeo = k => { const raw = (s, T) => new T(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), v = raw(SPLIT[k][0], Int16Array), t = raw(SPLIT[k][1], Uint16Array), P = new Float32Array(t.length * 3); t.forEach((n, j) => { for (let a = 0; a < 3; a++) P[j * 3 + a] = v[n * 3 + a] / 100; }); const G1 = new THREE.BufferGeometry(); G1.setAttribute('position', new THREE.BufferAttribute(P, 3)); G1.computeVertexNormals(); G1.userData.solid = 1; return G1; };
function splitFrame(g) {
  const old = []; for (const k of ['frame', 'lid']) parts[k].traverse(o => { if (o.isMesh && !o.userData.t) old.push(o); }); old.forEach(o => o.parent.remove(o));
  { const fl = []; whole.traverse(o => { if (o.isMesh && o.userData.t === 'floor' && o.userData.fx === undefined) fl.push(o); }); fl.forEach(o => o.parent.remove(o)); add(splitGeo('floor'), aluS, 0, 0, 0, parts.frame).userData.t = 'floor'; }
  add(splitGeo('lid'), aluS, 0, 0, 0, parts.lid); const apart = S.seq === 'steps' && (STEPS[S.step - 1] || {}).nm, mark = (o, i) => { o.userData.t = apart ? ['postL', 'frame', 'postR'][i] : 'frame'; o.userData.sp = i; return o; }; // на шаге «Рама» стойки едут отдельно
  ['left', 'shelf', 'right'].forEach((k, i) => mark(add(splitGeo(k), aluS, 0, 0, 0, parts.frame), i)); for (const [y, z] of PMAG) mark(add(new THREE.CylinderGeometry(5, 5, 2, 40).rotateZ(Math.PI / 2), magM, 2.7, y, g.f0 + TGZ + z, parts.frame), 0); // магниты панели вклеены в левую стойку
  const L = mark(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(SPLIT.seam.map(p => new THREE.Vector3(...p))), seamM), 1); L.userData.seam = 1; parts.frame.add(L);
  for (const [p, s, t0, dr, deep] of SPLIT.cap) { // верх между стойками: М3×20 с торцов, головка Ø5,5 × 3; слева их закрывает панель
    const o = new THREE.Group(); o.position.set(...p); o.rotation.z = -s * Math.PI / 2; parts.lid.add(o); tag = `s|lid|13|x|${s}`;
    for (const [r, y0, y1, m, n] of [[2.75, -3, 0, blk, 24], [1.5, 0, 20, scrM, 16], [0, -2.98, -2.98, scrM, 0]]) add(r ? new THREE.CylinderGeometry(r, r, y1 - y0, n) : socket(2.8, 1), m, 0, (y0 + y1) / 2, 0, o);
    if (S.fix) { const m = add(new THREE.CylinderGeometry(1.5, 1.5, 20, 12), xray, 0, 10, 0, o); m.renderOrder = 9; m.castShadow = false; }
    tag = ''; g.SC.push({ own: 'cap', rec: 'lid', ax: 'x', l: 20, d: 3, p, s, deep, st: 13, raw: [[t0, t0 + dr]], thru: { cap: [[0, +t0.toFixed(1)]], lid: [[+t0.toFixed(1), Math.min(20, t0 + dr)]] } }); }
  for (const [i, p, s, t0, dr, deep] of SPLIT.screws) { // М4×20, головка Ø7 × 4
    const o = new THREE.Group(), own = 'joint', l = 20; o.position.set(...p); o.rotation.z = -s * Math.PI / 2; parts.frame.add(o); tag = `s|frame|2|x|${s}`;
    for (const [r, y0, y1, m, n] of [[3.5, -4, 0, blk, 24], [2, 0, 20, scrM, 16], [0, -3.98, -3.98, scrM, 0]]) add(r ? new THREE.CylinderGeometry(r, r, y1 - y0, n) : socket(3.95, 1), m, 0, (y0 + y1) / 2, 0, o).userData.sp = i ? 4 : 3;
    tag = ''; g.SC.push({ own, rec: 'frame', ax: 'x', l, d: 4, p, s, deep, st: 2, raw: [[t0, t0 + dr]], thru: { [own]: [[0, +t0.toFixed(1)]], frame: [[+t0.toFixed(1), l]] } }); }
}
const spreadX = i => [-SPREAD, 0, SPREAD, -SPREAD * 1.7, SPREAD * 1.7][i]; // стойки в стороны, винты ещё дальше
// «Комплектующие» выключены — остаётся то, что делать самому; «Части рамы» — только рама, раздвинутая
function onlyCase(g) {
  const buy = new Set(PARTS.filter(p => !p[1]).map(p => p[0])).add('ram'), hide = k => buy.has(k) || k[0] === 'w' || k === 'ac' || k === 'usbc' || k === 'usba' || k === 'mx';
  if (S.open) { whole.updateMatrixWorld(true); whole.traverse(o => { if (!o.isMesh && !o.isLine || o.geometry.type === 'PlaneGeometry') return; const i = o.userData.sp; if (i === undefined || o.userData.seam) { o.visible = false; return; } (i > 2 ? o.parent : o).userData.dx = spreadX(i); });
    whole.traverse(o => { if (o.userData.dx) o.position.x += o.userData.dx; }); [['левая стойка', -SPREAD - 8, 110], ['полка', g.W / 2, 222], ['правая стойка', g.W + SPREAD + 8, 110], ['2 × М4×20', -SPREAD * 1.7 - 10, 208], ['2 × М4×20', g.W + SPREAD * 1.7 + 10, 208], ['шип полки 46×3', 12, 180], ['шип полки 46×3', g.W - 9, 180]].forEach(([t, x, y]) => label(t, x, y, g.f1)); return; }
  if (S.hw) return;
  whole.traverse(o => { if (!o.isMesh || o.geometry.type === 'PlaneGeometry') return; const k = pieceOf(o), I = o.userData.fx !== undefined && g.FX[o.userData.fx][6]; if (I ? hide(I.own) || hide(I.rec) : hide(k) || k === 'front' && !S.front) o.visible = false; });
  labels = labels.filter(L => { if (!/RTX|^БП|AXP90|кабель карты|райзер|порты|^карта|шнур|торец карты|^плата|вентилятор/.test(L[0].textContent)) return true; L[0].remove(); return false; });
}
const scrM = M(0x4a5054, .85, .35);
// ---- «Детали» и «Сборка»: деталь = все сетки с одной меткой; n — номер, k: 1 — делать самому, 0 — купить; at — куда отодвинута на виде «Детали»
const NOTE = document.getElementById('n').textContent;
const PARTS = [
  ['frame', 1, 'Рама', 1, [0, 0, 0]], ['lid', 1, 'Верх рамы', 1, [0, 185, 0]], ['floor', 1, 'Дно с бортиком', 1, [0, -130, 0]], ['feet', 1, 'Лапа с резиной', 2, [0, -200, 0]],
  ['front', 1, 'Крышка с прорезями', 1, [0, 0, 400]], ['back', 1, 'Глухая крышка', 1, [0, 0, -430]], ['end', 1, 'Панель на торце, на магнитах', 1, [-205, 0, 0]], ['pocket', 1, 'Вставка у карты', 2, [0, 0, 150]],
  ['tray', 1, 'Поддон платы', 1, [0, 0, -320]], ['rail', 1, 'Рейка карты', 1, [-28, 120, 0]], ['plate', 1, 'Пластина портов: кнопка, USB-C, USB-A', 1, [-155, 0, 0]], ['pads', 1, 'Резиновая подкладка', 2, [0, 40, 0]],
  ['board', 0, 'Плата с памятью и M.2', 1, [0, 0, -225]], ['cooler', 0, 'Кулер AXP90-X47', 1, [0, 0, -135]], ['psu', 0, 'Блок питания SFX', 1, [0, 0, 215]], ['gpu', 0, 'RTX 5070 FE', 1, [0, 120, 0]], ['riser', 0, 'Райзер PCIe x16', 1, [0, -45, 150]], ['key', 1, 'Держатель кнопки', 1, [-105, 0, 0]] ];
// шаги: dy — на сколько опустить стол; far — откуда смотреть, мм; nm — подписи частей рамы; mv — что ставим и путь (точки от начала к месту, мм); fr — что только что появилось без движения; v — откуда смотрим
const TGL = `<svg viewBox="0 0 240 250" style="display:block;width:100%;background:#161c1f;border:1px solid #3a454b;border-radius:6px;margin:0 0 8px"><text x="120" y="16" font-size="11" fill="#a9b5bb" text-anchor="middle" font-weight="400">Переключатель сзади, со стороны выводов</text><rect x="120" y="26" width="80" height="80" rx="4" fill="#2b3338" stroke="#59656b"/><circle cx="160" cy="66" r="11" fill="#0b0e10" stroke="#59656b"/><rect x="133" y="75" width="10" height="10" rx="2" fill="#ff6b5e"/><rect x="169.5" y="90" width="10" height="10" rx="2" fill="#e8a11c"/><path d="M138 80V142H152V184" fill="none" stroke="#ff6b5e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M174.5 95V142H184V184" fill="none" stroke="#e8a11c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><text x="108" y="62" font-size="10" fill="#a9b5bb" text-anchor="end" font-weight="400">2 вывода,</text><text x="108" y="76" font-size="10" fill="#a9b5bb" text-anchor="end" font-weight="400">полярности нет</text><text x="8" y="176" font-size="11" fill="#a9b5bb" text-anchor="start" font-weight="400">JFP1, Power Switch</text><rect x="70" y="182" width="164" height="60" rx="4" fill="#0b0e10" stroke="#46535a"/><rect x="79" y="188" width="18" height="18" rx="2" fill="#59656b"/><text x="88" y="201" font-size="11" fill="#e8ecee" text-anchor="middle" font-weight="700">2</text><rect x="79" y="217" width="18" height="18" rx="2" fill="#59656b"/><text x="88" y="230" font-size="11" fill="#e8ecee" text-anchor="middle" font-weight="700">1</text><rect x="111" y="188" width="18" height="18" rx="2" fill="#59656b"/><text x="120" y="201" font-size="11" fill="#e8ecee" text-anchor="middle" font-weight="700">4</text><rect x="111" y="217" width="18" height="18" rx="2" fill="#59656b"/><text x="120" y="230" font-size="11" fill="#e8ecee" text-anchor="middle" font-weight="700">3</text><rect x="143" y="188" width="18" height="18" rx="2" fill="#ff6b5e"/><text x="152" y="201" font-size="11" fill="#151a1d" text-anchor="middle" font-weight="700">6</text><rect x="143" y="217" width="18" height="18" rx="2" fill="#59656b"/><text x="152" y="230" font-size="11" fill="#e8ecee" text-anchor="middle" font-weight="700">5</text><rect x="175" y="188" width="18" height="18" rx="2" fill="#e8a11c"/><text x="184" y="201" font-size="11" fill="#151a1d" text-anchor="middle" font-weight="700">8</text><rect x="175" y="217" width="18" height="18" rx="2" fill="#59656b"/><text x="184" y="230" font-size="11" fill="#e8ecee" text-anchor="middle" font-weight="700">7</text><text x="216" y="201" font-size="10" fill="#a9b5bb" text-anchor="middle" font-weight="400">нет</text><rect x="207" y="217" width="18" height="18" rx="2" fill="#59656b"/><text x="216" y="230" font-size="11" fill="#e8ecee" text-anchor="middle" font-weight="700">9</text></svg>`; // схема кнопки, та же, что docs/power-key.ru.png
const STEPS = [
  { t: 'Плата на столе', have: [], mv: { tray: [], board: [[0, 0, 60]], cooler: [[0, 0, 150]], wfan: [[0, 0, 150]], wplug: [[0, 0, 110]] }, v: [-.7, .5, 1], d: ['Процессор и SSD в верхний слот M.2 поставить заранее. Нижний слот пока пуст: до него можно добраться и потом, через вырез в поддоне, сняв глухую крышку. Память можно проверить на столе, но потом вынуть: она ставится на шаге 8, после кабелей.', 'Плата к поддону: 4 × М3×6.', 'Вентилятор кулера перевернуть: снять две проволочные скобы, перевернуть, надеть обратно. Воздух выходит с той стороны, где мотор и перемычки рамки: она должна смотреть на крышку, от рёбер.', 'Кулер — штатным крепежом, провод вентилятора сразу в CPU_FAN1. Провод не должен касаться лопастей и рёбер.', 'Кабель процессора 8 pin воткнуть в плату сейчас, до щелчка: на столе это проще. Второй конец пока свободен.'] },
  { t: 'Рама', have: [], nm: { postL: '1а. Левая стойка', frame: '1б. Полка', postR: '1в. Правая стойка' }, mv: { frame: [], postL: [[-85, 0, 0]], postR: [[85, 0, 0]] }, far: 1080, v: [-.14, .2, -1], d: ['Магниты вклеить до сборки, а если корпус шлифуется, то после шлифовки: 4 × Ø10×2 в левую стойку, 2 × Ø6×3 в крышку с прорезями, один Ø6×3 и 2 × Ø10×2 в глухую.', 'Раму собирать лёжа на ровной плите, стороной крышки с прорезями вниз. На торцах полки шипы: вставить их в пазы стоек до упора, они сами ставят детали вровень. Полку прижать к опорам стоек.', 'Сначала наживить все четыре винта: 4 × М4×20 сбоку, по 2 в каждую стойку.', 'Затянуть: 2 Н·м. Нужен фиксатор резьбы средней прочности.', '!Раму не красить и не анодировать: через стыки она соединена с землёй.'] },
  { t: 'Плата в раму', have: ['frame'], mv: { tray: [[0, 0, -190]], board: [[0, 0, -190]], cooler: [[0, 0, -190]], wfan: [[0, 0, -190]], wplug: [[0, 0, -190]] }, v: [-.75, .35, -1], d: ['Собранную раму поставить без дна и без верха, поддон завести со стороны пользователя прямо, до конца: заглушка портов встанет в проём правой стойки, он открыт назад.', 'Свободный конец кабеля процессора пропустить сквозь раму вперёд, следить, чтобы его не зажало.', '2 × М3×8 потай через верх поддона в бобышки полки.', '!Дно на этом шаге ещё не ставить: через его бортик плата не проходит, упирается в полку рамы.', '!Раму за низ правой стойки не поднимать: без дна он держится только на полке, а у портов стойка тонкая.'] },
  { t: 'Дно', mv: { floor: [[0, -110, 0]] }, dy: 115, far: 1350, v: [-.5, .1, 1], d: ['Сначала снизу 3 × М3×6 в поддон, только потом с боков, сквозь стойки в стенки дна: справа 2 × М3×10 потай, слева 2 × М3×8 потай.', 'Лапы сейчас не ставить: левая закроет винты БП.'] },
  { t: 'Райзер', mv: { riser: [[0, -15, 70], [0, -15, 0]], rslot: [[0, -15, 70], [0, -15, 0]] }, v: [-.35, .3, 1], d: ['ADT-Link K33UF-BK, 5 см. Вилку прямо в слот платы, до конца. Петлю шлейфа уложить вниз, над радиатором M.2.', '!Слот к раме пока не прикручивать, пусть висит на шлейфе ниже полки: он поднимается к карте на шаге 10.'] },
  { t: 'БП', mv: { psu: [[0, 20, 170], [0, 20, 0]] }, v: [-.6, .15, 1], d: ['Завести блок, приподняв на ≈20 мм, чтобы розетка и выключатель прошли над бортиком, и опустить в гнездо дна. Выхлоп, розетка и выключатель смотрят в вырез.', 'Снизу 4 × 6-32×6 потай сквозь дно. Кабели ATX 24 и 12V-2x6 воткнуть в блок сейчас.'] },
  { t: 'Лапы', mv: { feet: [[0, -80, 0]] }, dy: 90, v: [-.5, .1, 1], d: ['4 × М4×10 в дно. Длиннее нельзя: слева сразу за дном блок.', 'Лапы одинаковые, правую развернуть на пол-оборота: обе стоят на 6 мм от края корпуса и заходят под стойки на 2 мм.', 'Левая лапа закрывает два винта БП: чтобы снять блок, сначала снять её. Правая ничего не закрывает.'] },
  { t: 'Кабели, пластина с портами и память', svg: TGL, mv: { plate: [[-90, 0, 0]], key: [[-90, 0, 0]], mx: [[-90, 0, 0]], usbc: [[-90, 0, 0]], usba: [[-90, 0, 0]], ram: [[0, 0, 70]] }, fr: ['wcpu', 'watx', 'wbtn', 'wusb'], v: [-.8, .4, 1], d: ['На столе собрать пластину портов: припаять к переключателю провод по схеме ниже, защёлкнуть переключатель в держатель; держатель к пластине 2 × М3×8 потай, без усилия: резьба в пластике; надеть кейкап; USB-C 2 × М3×8 потай; USB-A 2 × М2,5×16 потай через втулки 6 мм.', 'Поднести пластину к торцу, штекеры провести в окна левой стойки. Оба USB и ATX 24 pin — к левому краю платы, пока рядом нет памяти. Гнездо провода кнопки — на 6 и 8 разъёма JFP1, любой стороной.', 'Пластина к стойке: 4 × М3×8 потай. Панель, которая её закрывает, ставится последней.', 'Память: отвести провод вентилятора кулера, завести планку прямо над бортиком дна и вдавить до щелчка.', 'CPU 8 pin в плате уже с шага 1: провести между кулером и портами, над кулером и поверх памяти, второй конец — в БП.'] },
  { t: 'Рейка на карту', have: ['gpu'], only: 1, mv: { rail: [[-60, 0, 0]] }, v: [-.9, .35, 1], d: ['Снять с карты родную планку: 4 винта Torx. Винты сохранить, на них карта встанет в корпус. Планку убрать в коробку: с ней карта вернётся к обычному виду.', 'На столе: вывернуть из дальнего торца карты два родных винта, тоже сохранить, и на их место поставить рейку, 2 × М3×5 пока только наживить. Отверстия в рейке овальные, окончательно затянуть в корпусе.', '!Родной винт там М3 под Torx T4, ≈3,5 мм под головкой; с рейкой 1,5 мм нужен М3×5. Первый раз ввернуть от руки, без усилия.'] },
  { t: 'Карта в корпус', nm: { rslot: '17. Слот райзера' }, mv: { pads: [], gpu: [[-1.2, 150, 0], [-1.2, 0, 0]], rail: [[-1.2, 150, 0], [-1.2, 0, 0]], rslot: [[0, -9, 0]] }, far: 1350, v: [-.5, .4, 1], d: ['Сначала протянуть 12V-2x6 снизу через окно слева, положить резиновые подкладки.', 'Карту опустить на 1,2 мм левее места и только внизу сдвинуть вправо: порты выступают из корпуса на ≈0,9 мм и войдут в прорези стенки.', 'Снаружи 4 родных винта планки сквозь стенку, крест-накрест, без усилия: стенка тонкая.', 'Слот райзера поднять снизу на контакты карты до упора, 2 × М3×8 спереди.', 'Рейка: 2 × М3×8 к раме, потом дотянуть 2 × М3×5 к карте отвёрткой через окно в левом торце, панели на нём ещё нет.', '!Чтобы вынуть карту, сначала опустить слот райзера: пока контакты в слоте, вбок она не сдвинется.'] },
  { t: 'Кабель карты', mv: {}, fr: ['wgpu'], v: [-.55, .5, 1], d: ['Кабель плоский: сквозь окно полки он идёт широкой стороной вдоль корпуса, в кармане слева повернуть его на четверть оборота, и над картой он ляжет плашмя.', '12V-2x6 до щелчка. Прямого участка у штекера всего ≈5 мм: гнуть только плашмя, плавно и без натяжения.', '!Проверить, что кабель не натянут и не прижат к кромке окна.'] },
  { t: 'Вставки у карты', mv: { pocket: [[3, 95, 0], [3, 0, 0]] }, v: [-.7, .4, 1], d: ['До установки наклеить на внутреннюю сторону шипа 1–2 слоя тонкой ленты: он ходит в пазах на 0,2–0,4 мм, а вставки должны встать так же, как при шлифовке, — влево до упора и прижатыми наружу.', 'Без винтов: каждую вставку опустить сверху на 3 мм правее места, до упора в паз полки, и сдвинуть влево: шип войдёт в паз стойки. Задняя — зеркальная.', 'На верхний шип наклеить полоску тонкого поролона, чтобы вставки не дребезжали.', '!Разъём карты проверить до этого шага: потом к нему можно добраться, только сняв верх.'] },
  { t: 'Верх рамы и первое включение', mv: { lid: [[0, 95, 0]] }, fr: ['ac'], v: [-1, .3, .9], d: ['Верх опустить между стойками вровень с ними. 4 × М3×20 с торцов: два слева, пока на торце нет панели, два справа, со стороны портов. Верх запирает обе вставки.', 'В раму ввернуть до конца 3 × М3×6: два спереди, один сзади слева. На их головки сядут магниты крышек.', 'Шнур с угловой вилкой C13 — снизу, сквозь вырез в дне; дальше под аркой правой лапы, к стене.', '!Прозвонить землю: земля вилки — корпус БП, дно, рама, верх, поддон. До закрытия крышек — первое включение и проверка всех вентиляторов.'] },
  { t: 'Крышки и панель на торце', mv: { end: [[-90, 0, 0]], front: [[0, 13, 150], [0, 13, 0]], back: [[0, 13, -150], [0, 13, 0]] }, v: [-1, .3, .75], d: ['Приподнять на 13 мм, отклонить верх на ≈3 мм от корпуса, опустить язычок за бортик дна и прижать верх: магниты сядут на головки винтов, у глухой ещё два прямо на поддон.', 'Винтов в крышках нет. Снять: потянуть за щель сверху посередине, потом поднять.', 'Панель на торце приложить нижним краем в гнездо стойки и прижать: её держат 4 магнита. Сдвинуть её так, чтобы клавиша не тёрла об окно. Снять: поддеть ногтем за щель внизу.', 'Кейкап проходит сквозь вырез панели, снимать его для этого не нужно. Сменить: снять панель и потянуть кейкап съёмником.', '!До вентиляторов за крышкой с прорезями всего ≈2,6 мм: сильно не давить.'] } ];
const slotTag = () => S.seq === 'steps' ? 'rslot' : 'riser'; // в «Сборке» слот райзера едет отдельно: он поднимается к карте последним
const PG = {}, hotM = new Map(); let seqT0 = 0, movers = [];
function pieces() { // разложить сетки по деталям; решётки и детали пользуются одной метрикой: мир = место в корпусе
  whole.updateMatrixWorld(true); for (const k in PG) delete PG[k]; const all = []; whole.traverse(o => { if (o.isMesh || o.isLine) all.push(o); });
  const list = all.map(o => [o, pieceOf(o)]); for (const [o, k] of list) { if (!k) { if (o.geometry.type !== 'PlaneGeometry') console.log('без детали', o.geometry.type); continue; } const g = PG[k] = PG[k] || whole.add(new THREE.Group()).children.slice(-1)[0]; g.attach(o); }
  for (const k in parts) parts[k].visible = false;
  for (const k in PG) { const cp = new Set(), b = new THREE.Box3(), one = new THREE.Box3(); PG[k].traverse(o => { if (!o.isMesh) return; for (const p of o.material.clippingPlanes || []) cp.add(p); if (o.material.visible !== false) b.union(one.setFromObject(o)); }); for (const p of cp) p.c0 = p.constant; const lo = k === 'lid' ? G.split : k === 'front' || k === 'back' ? 3 : -1e9, hi = k === 'frame' ? G.split : 1e9; b.min.y = Math.max(b.min.y, lo); b.max.y = Math.min(b.max.y, hi); PG[k].userData = { cp, b }; }
}
function shift(k, v) { const g = PG[k]; g.position.set(...v); for (const p of g.userData.cp) p.constant = p.c0 - p.normal.x * v[0] - p.normal.y * v[1] - p.normal.z * v[2]; }
function shiftZ(k, v) { PG[k].children.forEach(o => { const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).z - PG[k].position.z; o.userData.sz = c > G.cardZ + 20 ? 1 : -1; if (o.userData.z0 === undefined) o.userData.z0 = o.position.z; o.position.z = o.userData.z0 + o.userData.sz * v; }); } // решётки расходятся в обе стороны
const mid = (k, v) => { const c = PG[k].userData.b.getCenter(new THREE.Vector3()); return [c.x + v[0], c.y + v[1] - (/^post/.test(k) ? 75 : 0), c.z + v[2]]; }; // подписи стоек ниже: выше их закрывал бы винт
function sequence(g) {
  pieces(); whole.children[0].position.y = -FOOT - (S.seq === 'parts' || S.seq === 'thr' ? 230 : (STEPS[S.step - 1] || {}).dy || 0); const T = document.getElementById('t'), St = document.getElementById('s'); St.innerHTML = ''; T.innerHTML = ''; movers = [];
  sun.position.set(g.W / 2 - 350, 900, 750); sun.target.position.set(g.W / 2, 120, 40);
  if (S.seq === 'thr') return threads(g, T);
  if (S.seq === 'parts') {
    for (const k in PG) PG[k].visible = false;
    PG.frame.children.forEach(o => { if (o.userData.seam) o.visible = false; else o.position.x += spreadX(o.userData.sp); });
    PARTS.forEach(([k, own, name, n, at], i) => { if (!own && !S.hw || !PG[k]) return; PG[k].visible = true; if (k === 'pocket') shiftZ(k, at[2]); else shift(k, at); const mate = { board: 'ram', cooler: 'wfan', key: S.hw && 'mx' }[k]; if (PG[mate]) { PG[mate].visible = true; shift(mate, at); } const c = { frame: [4, 100, g.f1], board: [g.W - 60, 176, at[2] + 20], tray: [g.W - 30, 180, at[2]], back: [60, 100, at[2]], pads: [g.cardX + 215, g.cardY + at[1], 34] }[k] || mid(k, at); if (k === 'pocket') c[2] = G.cardZ + 20 + at[2]; if (k === 'frame') { label('1а', 4 - SPREAD, 100, g.f1); labels[labels.length - 1][0].className = 'l n'; label('1в', g.W - 4 + SPREAD, 100, g.f1); labels[labels.length - 1][0].className = 'l n'; c[0] = 200; c[1] = 195; } label(k === 'frame' ? '1б' : i + 1, ...c); labels[labels.length - 1][0].className = 'l n' + (own ? '' : ' b'); });
    T.innerHTML = PARTS.map(([k, own, name, n], i) => !own && !S.hw || !PG[k] ? '' : `<tr class="${own ? '' : 'b'}"><td class="k">${i + 1}<td style="text-align:left">${name}${k === 'frame' ? ': а — левая стойка, б — полка, в — правая стойка' : ''}<td>${n > 1 ? '×' + n : ''}`).join(''); return; }
  const N = STEPS.length, n = S.step = Math.min(N, Math.max(1, S.step)), st = STEPS[n - 1], on = new Set(st.have || []);
  if (!st.have) for (let i = 0; i < n - 1; i++) { if (STEPS[i].only) continue; for (const k of [...(STEPS[i].have || []), ...Object.keys(STEPS[i].mv), ...(STEPS[i].fr || [])]) on.add(k); }
  const mv = Object.keys(st.mv), fr = st.fr || [], scr = []; for (const k in PG) { PG[k].visible = on.has(k) || mv.includes(k) || fr.includes(k); if (!k.startsWith('s|')) continue; const [, own, sn, a, dir] = k.split('|'), vis = on.has(own) || mv.includes(own); if (+sn === n) scr.push([k, a, +dir]); else PG[k].visible = vis && +sn < n; if (PG[k].visible && mv.includes(own)) movers.push({ k, path: [...st.mv[own], [0, 0, 0]] }); }
  for (const [k, a, dir] of scr) { const v = [0, 0, 0]; v[{ x: 0, y: 1, z: 2 }[a]] = -dir * 42; movers.push({ k, path: [v, [0, 0, 0]], late: 1 }); }
  const names = { ...Object.fromEntries(PARTS.map(([k, , name], i) => [k, `${i + 1}. ${name}`])), ...st.nm };
  for (const k of [...mv.filter(k => st.mv[k].length), ...fr, ...scr.map(q => q[0])]) PG[k].traverse(o => { if (!o.isMesh || o.material.visible === false) return; let m = hotM.get(o.material); if (!m) { m = o.material.clone(); m.clippingPlanes = o.material.clippingPlanes; if (m.emissive) { m.emissive.set(0xff7a1a); m.emissiveIntensity = fr.includes(k) || k[0] === 's' ? .55 : .16; } hotM.set(o.material, m); } o.material = m; });
  hotM.clear(); for (const k of mv) { if (names[k]) label(names[k], ...mid(k, [0, 0, 0])); movers.push({ k, path: [...st.mv[k], [0, 0, 0]], l: names[k] && labels[labels.length - 1][1] }); }
  St.innerHTML = `<h2>Шаг ${n} из ${N}. ${st.t}</h2><ul>${st.d.map(x => x[0] === '!' ? `<li class="w">${x.slice(1)}` : `<li>${x}`).join('')}</ul>${st.svg || ''}`; seqT0 = performance.now(); seqTick();
}
// ---- «Резьба»: где какая. Размер по диаметру винта; группа = один узел на одной детали
const THR = { 2: ['М2', 0xffe14a, '—'], 2.5: ['М2,5', 0xff6ad5, '—'], 3: ['М3', 0x39a9ff, '2,5'], 4: ['М4', 0x63e06a, '3,3'], 3.5: ['6-32', 0xff9a2e, '2,8'], 5: ['саморез', 0xe8edf0, '—'], 3.4: ['саморез', 0xe8edf0, '—'] };
const TNAME = { 'frame>gpu': 'карта к стойке, её родные винты', 'rslot>frame': 'слот райзера', 'joint>frame': 'стойки к полке', 'cap>lid': 'верх рамы к стойкам', 'feet>floor': 'лапы', 'frame>floor': 'дно к стойкам', 'riser>frame': 'слот райзера', 'rail>frame': 'рейка карты', 'tray>frame': 'поддон, бобышки полки', 'plate>frame': 'пластина портов', 'plate>key': 'держатель кнопки', 'plate>usbc': 'USB-C к пластине', 'plate>usba': 'USB-A к пластине', 'frame>frame': 'винты под магниты крышек', 'board>tray': 'стойки платы', 'floor>tray': 'дно, резьба в листе', 'floor>psu': 'сквозь дно', 'rail>gpu': 'рейка' };
const TAT = { frame: [0, 0, 0], lid: [0, 175, 0], floor: [0, -110, 0], tray: [40, 0, -300], psu: [-30, 0, 230], gpu: [0, 150, 0], key: [-60, 0, 0], usbc: [0, 0, 0], usba: [0, 0, 0] };
function threadGroups(g) { const G2 = new Map(); for (const c of g.SC) { const k = c.own + '>' + c.rec, iv = (c.raw || []).filter(q => q[1] > .1).sort((a, b) => a[0] - b[0]); let a = null, b = 0; for (const [x, y] of iv) { if (a === null) { a = Math.max(0, x); b = y; } else if (x <= b + .3) b = Math.max(b, y); } const e = { k, own: c.own, rec: c.rec, d: c.d, l: c.l, p: c.p, a: AX[c.ax], s: c.s, t0: a, t1: Math.min(b, c.l), end: b, deep: c.deep }; if (!G2.has(k)) G2.set(k, []); G2.get(k).push(e); } return G2; }
function threads(g, T) {
  for (const k in PG) PG[k].visible = false; const mine = ['frame', 'lid', 'floor', 'tray', 'key'], rows = {}, f1 = n => n.toFixed(1).replace('.0', '').replace('.', ','), mats = {};
  for (const k in TAT) { PG[k].visible = true; shift(k, TAT[k]); }
  for (const [k, l] of threadGroups(g)) { const e = l[0], [nm, col] = THR[e.d], at = TAT[e.rec], mt = mats[col] = mats[col] || new THREE.MeshBasicMaterial({ color: new THREE.Color(col).convertSRGBToLinear(), transparent: true, opacity: 1, depthTest: false, toneMapped: false });
    for (const h of l) { const m = add(new THREE.CylinderGeometry(h.d / 2 + .9, h.d / 2 + .9, Math.max(2, h.t1 - h.t0), 16), mt, 0, 0, 0, whole), c = [...h.p]; c[h.a] += h.s * (h.t0 + h.t1) / 2; m.position.set(...c.map((v, i) => v + at[i])); if (h.a === 0) m.rotation.z = Math.PI / 2; if (h.a === 2) m.rotation.x = Math.PI / 2; m.renderOrder = 9; m.castShadow = m.receiveShadow = false; h.m = m.position; }
    const n = l.length, hex = '#' + col.toString(16).padStart(6, '0'), c = l.reduce((v, h) => v.add(h.m), new THREE.Vector3()).divideScalar(n);
    label(`${nm} ×${n} · ${TNAME[k]}`, c.x, c.y, c.z); const L = labels[labels.length - 1]; L[0].style.borderColor = L[0].style.color = hex; L[0].style.zIndex = 2; L.pts = n > 4 ? [l[0].m] : l.map(h => h.m); L.col = hex;
    const deep = [...new Set(l.map(h => { if (h.deep) return h.deep; const tot = h.end - h.t0, e = h.t1 - h.t0; if (tot - e <= 3.1) return 'насквозь'; const dr = Math.min(Math.ceil(e) + 4, Math.floor((tot - 1.5) * 2) / 2); return `${f1(dr - 2)} / ${f1(dr)}`; }))].join('<br>'), own = mine.includes(e.rec);
    (rows[e.rec] = rows[e.rec] || []).push(`<tr><td style="text-align:left;white-space:nowrap;color:${hex}">${nm} ×${n}<td style="text-align:left">${TNAME[k]}<td style="white-space:nowrap">${own ? deep : ''}`); }
  const nm = Object.fromEntries(PARTS.map(([k, , name], i) => [k, `${i + 1}. ${name}`]));
  const sec = ks => ks.filter(k => rows[k]).map(k => `<tr><td colspan="3" style="text-align:left;font-weight:600">${nm[k]}` + rows[k].join('')).join('');
  const g1 = 'style="text-align:left;color:#a9b5bb"', leg = [[3, 'М3×0,5'], [4, 'М4×0,7'], [3.5, '6-32 UNC'], [2.5, 'М2,5×0,45']].map(([d, t]) => `<tr><td colspan="2" style="text-align:left;color:#${THR[d][1].toString(16)}">${t}<td style="white-space:nowrap">${THR[d][2] === '—' ? 'готовая' : 'сверло ' + THR[d][2]}`).join('');
  T.innerHTML = leg + `<tr><td ${g1}>Где<td ${g1}>Что держит<td style="color:#a9b5bb">Резьба / сверлить` + sec(mine) + '<tr><td colspan="3" style="text-align:left;color:#ffd685">Готовая, резать не нужно' + sec(['psu', 'gpu']);
}
// подписи с выносками: отодвинуть от середины, развести, провести линии к отверстиям
const wires2 = document.body.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg')); wires2.setAttribute('style', 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none');
function leaders() {
  if (S.seq !== 'thr') { if (wires2.firstChild) wires2.innerHTML = ''; return; } const pr = p => { const v = p.clone().project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, m = pr(new THREE.Vector3(G.W / 2, 165, 34)), min = document.body.classList.contains('shot') || innerWidth < 700 ? 8 : 296;
  const B = labels.filter(L => L.pts).map(L => { const a = pr(L[1]), k = Math.hypot(a[0] - m[0], a[1] - m[1]) || 1; L.w = L.w || L[0].offsetWidth; return { L, w: L.w / 2 + 5, h: 14, x: a[0] + (a[0] - m[0]) / k * 85, y: a[1] + (a[1] - m[1]) / k * 55 }; });
  for (let t = 0; t < 120; t++) { let mv = 0; for (let i = 0; i < B.length; i++) for (let j = 0; j < i; j++) { const a = B[i], b = B[j], dx = a.w + b.w - Math.abs(a.x - b.x), dy = a.h + b.h - Math.abs(a.y - b.y); if (dx <= 0 || dy <= 0) continue; mv = 1; if (dy < dx) { const q = (a.y < b.y ? -1 : 1) * dy / 2; a.y += q; b.y -= q; } else { const q = (a.x < b.x ? -1 : 1) * dx / 2; a.x += q; b.x -= q; } }
    for (const b of B) { b.x = Math.min(innerWidth - b.w, Math.max(min + b.w, b.x)); b.y = Math.min(innerHeight - 16, Math.max(16, b.y)); } if (!mv) break; }
  wires2.innerHTML = B.map(b => { b.L[0].style.left = b.x + 'px'; b.L[0].style.top = b.y + 'px'; return b.L.pts.map(p => { const [x, y] = pr(p); return `<line x1="${b.x.toFixed(1)}" y1="${b.y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${b.L.col}" stroke-opacity=".65"/>`; }).join(''); }).join('');
}
function along(path, u) { const L = path.slice(1).map((p, i) => Math.hypot(...p.map((v, j) => v - path[i][j]))), sum = L.reduce((a, b) => a + b, 0); let d = u * sum; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) return path[i].map((v, j) => v + (path[i + 1][j] - v) * Math.min(1, d / (L[i] || 1))); d -= L[i]; } return path[0]; }
function seqTick() { const at = q.get('at'), t = at !== null ? +at : Math.min(1, Math.max(0, (performance.now() - seqT0 - 700) / 2600)), ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, u1 = ease(t / .6), u2 = ease((t - .6) / .4); // at=0…1 — застывший кадр для снимков
  for (const { k, path, l, late } of movers) { if (late) PG[k].visible = t >= .6 || movers.every(m => m.late); const v = along(path, late ? u2 : u1); shift(k, v); if (l) l.set(...mid(k, v)); } }
function seqLook() { const ex = S.seq !== 'steps', g = G, a = innerWidth / innerHeight, st = STEPS[S.step - 1], V = ex ? [-1.05, .42, .95] : st.v, t = ex ? [g.W / 2, 169, 40] : [g.W / 2, 169, g.D / 2], d = (S.seq === 'thr' ? 1450 : ex ? 1800 : st.far || 1180) * Math.max(1, 1.15 / a), l = Math.hypot(...V); if (innerWidth > 900 && !document.body.classList.contains('shot')) { const w = d * .09, h = Math.hypot(V[0], V[2]); t[0] -= V[2] / h * w; t[2] += V[0] / h * w; } ctl.target.set(...t); cam.position.set(...t.map((v, i) => v + V[i] / l * d)); ctl.update(); }
function stepTo(d) { S.step = Math.min(STEPS.length, Math.max(1, S.step + d)); build(); if (d) look(); ui(); }
addEventListener('keydown', e => { if (S.seq === 'steps' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); e.stopPropagation(); stepTo(e.key === 'ArrowRight' ? 1 : -1); } }, true);
addEventListener('resize', size); size(); build(); look(); ui(); draw();
