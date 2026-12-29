// проверка пересечений: для каждой пары деталей считаем общий объём лучами вдоль x
(() => {
  const src = {}, skip = /^(add|box|tube|loft|wire|ext|at|at2|zc|one|mag|c2|m|f|hole|clashAdd|ring)$/;
  const add0 = add; add = function clashAdd(...a) { const m = add0(...a); const L = new Error().stack.split('\n').slice(2).map(l => [(l.match(/at (?:Object\.|Array\.|HTML\w+\.)?([\w$.]+)? ?\(?.*?:(\d+):\d+\)?$/) || [])]).map(x => x[0]).filter(x => x.length); m.userData.ln = L.map(x => +x[2]); return m; };
  build(); 
  whole.updateMatrixWorld(true);
  const off = window.APP0, LS = window.APPL, names = [];
  const items = []; whole.traverse(o => { if (!o.isMesh || (o.geometry.type === 'BufferGeometry' && !o.geometry.userData.solid) || o.geometry.parameters && o.geometry.parameters.openEnded || o.material.visible === false || o.material === xray || o.renderOrder === 9 || !o.geometry.attributes.position) return; let v = o, g = o.userData.fx === undefined ? '' : 'ВИНТ' + o.userData.fx; while (v) { for (const k in parts) if (parts[k] === v && !g) g = k; v = v.parent; } if (o.userData.fx === undefined && o.userData.t) g = o.userData.t;
    const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count, T = new Float64Array(n * 3), q = new THREE.Vector3(), b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (let i = 0; i < n; i++) { q.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(o.matrixWorld); const a = [q.x, q.y, q.z]; for (let k = 0; k < 3; k++) { T[i * 3 + k] = a[k]; b[k] = Math.min(b[k], a[k]); b[k + 3] = Math.max(b[k + 3], a[k]); } }
    if (b[3] - b[0] > 2000) return; const cp = (o.material.clippingPlanes || [])[0]; if (cp) { if (cp.normal.y > 0) b[1] = Math.max(b[1], -cp.constant); else b[4] = Math.min(b[4], cp.constant); }
    items.push({ T, b, g, ln: (o.userData.ln || []).map(x => x - off).filter(x => x > 0), type: o.geometry.type }); });
  const cols = (it, y, z) => { const T = it.T, r = []; for (const i of it.act) { const y0 = T[i + 1], z0 = T[i + 2], y1 = T[i + 4], z1 = T[i + 5], y2 = T[i + 7], z2 = T[i + 8], d = (y1 - y0) * (z2 - z0) - (y2 - y0) * (z1 - z0); if (Math.abs(d) < 1e-9) continue; const u = ((y - y0) * (z2 - z0) - (y2 - y0) * (z - z0)) / d, v = ((y1 - y0) * (z - z0) - (y - y0) * (z1 - z0)) / d; if (u < 0 || v < 0 || u + v > 1) continue; r.push(T[i] + u * (T[i + 3] - T[i]) + v * (T[i + 6] - T[i])); } return r.sort((a, b) => a - b); };
  const act = (it, b) => { const T = it.T, o = []; for (let i = 0; i < T.length; i += 9) { if (Math.max(T[i + 1], T[i + 4], T[i + 7]) < b[1] || Math.min(T[i + 1], T[i + 4], T[i + 7]) > b[4] || Math.max(T[i + 2], T[i + 5], T[i + 8]) < b[2] || Math.min(T[i + 2], T[i + 5], T[i + 8]) > b[5]) continue; o.push(i); } it.act = o; };
  const res = []; let pairs = 0;
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const A = items[i], B = items[j], b = [0, 1, 2].map(k => Math.max(A.b[k], B.b[k])).concat([3, 4, 5].map(k => Math.min(A.b[k], B.b[k]))); if ([0, 1, 2].some(k => b[k + 3] - b[k] < .12)) continue; pairs++;
    act(A, b); act(B, b); const ny = Math.min(60, Math.max(4, Math.ceil((b[4] - b[1]) / .5))), nz = Math.min(60, Math.max(4, Math.ceil((b[5] - b[2]) / .5))), dy = (b[4] - b[1]) / ny, dz = (b[5] - b[2]) / nz; let vol = 0, e = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (let a = 0; a < ny; a++) for (let c = 0; c < nz; c++) { const y = b[1] + (a + .4937) * dy, z = b[2] + (c + .5071) * dz, p = cols(A, y, z), q = cols(B, y, z); if (p.length & 1 || q.length & 1) continue; for (let s = 0; s < p.length; s += 2) for (let t = 0; t < q.length; t += 2) { const l = Math.max(p[s], q[t]), h = Math.min(p[s + 1], q[t + 1]); if (h - l > .05) { vol += (h - l) * dy * dz; e = [Math.min(e[0], l), Math.min(e[1], y - dy / 2), Math.min(e[2], z - dz / 2), Math.max(e[3], h), Math.max(e[4], y + dy / 2), Math.max(e[5], z + dz / 2)]; } } }
    if (vol > .5) { const s = [0, 1, 2].map(k => e[k + 3] - e[k]); if (Math.min(...s) > .12) res.push([Math.min(...s), vol, A, B, e]); } }
  const nm = it => (it.g || 'inside') + ':' + (it.ln[0] ? it.ln.slice(0, 4).join('<') : '?') + ':' + it.type.replace('Geometry', '').slice(0, 5);
  const grp = {}; for (const [d, v, A, B, e] of res) { const k = nm(A) + ' × ' + nm(B), o = grp[k] = grp[k] || { n: 0, d: 0, v: 0 }; o.n++; o.v += v; if (d > o.d) { o.d = d; o.e = e; } }
  const out = Object.entries(grp).sort((a, b) => b[1].d - a[1].d).map(([k, o]) => `${o.d.toFixed(1)}|${o.v.toFixed(0)}|${o.n}|${k}|${o.e.map(x => x.toFixed(1)).join(',')}`);
  console.log('CLASH ' + items.length + ' ' + pairs + ' ' + out.length + '@@' + out.join('@@') + '@@END');
})();
