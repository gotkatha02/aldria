// node game/weapons/ranged/test/run.js         เทสต์ทั้งหมดยกเว้นข้อ 7 (ราว 22 วินาที)
// node game/weapons/ranged/test/run.js full    รวมข้อ 7 บังหน้าไหม ครบ 13 ท่า (ราว 7 นาที)   ใส่ชื่อชนิดต่อท้ายเพื่อตรวจชนิดเดียว   -v = รายละเอียด
const V = require('../tools/view.js'), W = require('../src'), { H, G } = V, R = globalThis.AldriaRanged, KINDS = Object.keys(R.LOOKS.names), full = process.argv.includes('full');
let ok = 0; const bad = []; const is = (c, m) => { if (c) ok++; else bad.push(m); };
const col = (m, i) => [m[i], m[3 + i], m[6 + i]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// ปั้นลอยๆ บน Grip ตรง: d = z  x = x  แล้วคืนรูปทรงในพิกัด [l, e, f]
function raw(kind, name, st, o) {
  const M = new H.Model(), g = H.gripTo(M, [0, 0, 0], [0, 0, 1], [1, 0, 0]), f = name && W.find(kind, name), id = V.idOf(kind); if (f) f.draw(g, st || {}, W.info(kind, name, Object.assign({ time: 0.7 }, o))); else H.SHAPE[id](g, st || {});
  const out = []; for (let i = 0; i < M.n; i++) { const b = M.b.subarray(i * 32, i * 32 + 32); for (let j = 0; j < 32; j++) if (!Number.isFinite(b[j])) throw new Error('NaN ' + kind + '/' + name); const P = a => [b[a + 2], dot([b[a], b[a + 1], b[a + 2]], g.e), b[a]]; if (b[0] === 0) out.push({ t: 0, m: b[1], a: P(4), b: P(7), r0: b[10], r1: b[11] }); else out.push({ t: b[0], m: b[1], a: P(4), h: [b[16], b[17], b[18]], ax: [P(7), P(10), P(13)] }); } return out;
}
const pts = S => { const o = []; for (const s of S) if (s.t === 0) for (let i = 0; i <= 6; i++) o.push([s.a.map((v, j) => v + (s.b[j] - v) * i / 6), s.r0 + (s.r1 - s.r0) * i / 6]); else o.push([s.a, Math.min(...s.h)], ...s.ax.flatMap((u, i) => [1, -1].map(q => [s.a.map((v, j) => v + u[j] * s.h[i] * q * 0.8), Math.min(...s.h) * 0.2]))); return o; };
const reach = (S, p) => Math.min(...pts(S).map(([q, r]) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) - r));
const top = S => Math.max(...pts(S).map(([q, r]) => q[0] + r));

// 1) ครบทุกชื่อ ไม่มีชื่อไหนตกไปใช้ทรงเดิม
let total = 0; for (const k of KINDS) for (const n in R.LOOKS.names[k]) { total++; const f = W.find(k, n); is(f && f.draw && f.paint, 'ไม่มีทรง ' + k + '/' + n); if (f) for (const c in f.paint) is(H.MAT[c] !== undefined && /^#[0-9a-f]{6}$/i.test(f.paint[c]), 'สีเพี้ยน ' + n + ' ' + c); }
is(total === 579, 'จำนวนชื่อ ' + total);      // ใบสั่งเขียน 580 แต่รายชื่อใน weapon_looks.json มี 579
for (const b in R.BOSS) for (const k of KINDS) is(W.find(k, b), 'ไม่มีอาวุธบอส ' + k + '/' + b);
const ALL = k => [...Object.keys(R.LOOKS.names[k]), ...Object.keys(R.BOSS)];

// 2) จำนวนรูปทรงต่อมือ ≤ 45 ทุกสถานะ   3) ปลายอาวุธ   4) ช่วงมือจับ
const ST = { ธนู: [{}, { pull: 18, arrow: 1 }], หน้าไม้: [{}, { cock: 0 }], ปืนพกคู่: [{}], ลูกซอง: [{}, { pump: 5 }], คทา: [{}, { lit: 2 }], ออร์บ: [{ ph: 20 }, { lit: 2, up: 3 }, { float: 1, ph: 40 }], คัมภีร์: [{}, { shut: 1 }, { lit: 2.5 }], ตะเกียง: [{}, { lit: 2, hang: [0.4, 0.2] }], กระดิ่งวิญญาณ: [{}, { lit: 2 }], เครื่องดนตรี: [{}, { lit: 2 }], คบเพลิง: [{ flame: 1 }, { flame: 1.35, lit: 2 }, { out: 1 }] };
// จุดที่กระสุน/แสงออก [l, e, f] (hero.end กับรูปทรงเดิม) และระยะที่ยอมให้ห่างจากผิวอาวุธ
const TIP = { ธนู: [[22, 0, 0], 2, { arrow: 1, pull: 0 }], หน้าไม้: [[22, -2.4, 0], 2], ปืนพกคู่: [[16, -3, 0], 1.8], ลูกซอง: [[28, -1.2, 0], 2.4], คทา: [[33, 0, 0], 3], ออร์บ: [[9.5, 0, 0], 1.5, { ph: 20 }], เครื่องดนตรี: [[34, 0, 0], 3.4], คบเพลิง: [[26, 0, 0], 5], กระดิ่งวิญญาณ: [[16, 0, 0], 3] };
const far = {}; for (const k of KINDS) { const base = k === 'ธนู' ? 11 : k === 'คัมภีร์' ? 14 : top(raw(k, null, ST[k][0])); for (const n of ALL(k)) { for (const st of ST[k]) for (const t of [0, 1.7]) { let S; try { S = raw(k, n, st, { time: t }); } catch (e) { bad.push(n + ' ' + JSON.stringify(st) + ' ' + e.message); continue; } is(S.length <= 45, k + '/' + n + ' ใช้ ' + S.length + ' ชิ้น'); }
  const S = raw(k, n, TIP[k] && TIP[k][2] || ST[k][0]); if (TIP[k]) { const d = reach(S, TIP[k][0]); is(d <= TIP[k][1], k + '/' + n + ' ปลายห่างจุดยิง ' + d.toFixed(1)); }
  const L = top(raw(k, n, ST[k][0])); if (L > base * 1.15 + 3) (far[k] = far[k] || []).push(n + ' ' + (L / base).toFixed(2)); is(L <= base * 1.32 + 4, k + '/' + n + ' ยาวเกิน ' + L.toFixed(0) + ' ต่อ ' + base.toFixed(0));
  if (['คทา', 'ตะเกียง', 'กระดิ่งวิญญาณ', 'คบเพลิง'].includes(k)) for (const [q, r] of pts(raw(k, n, ST[k][0]))) if (Math.abs(q[0]) < 2.4 && Math.hypot(q[1], q[2]) < 5 && k !== 'ตะเกียง') is(Math.hypot(q[1], q[2]) + r <= 2.9, k + '/' + n + ' ด้ามหนาตรงมือ ' + (Math.hypot(q[1], q[2]) + r).toFixed(1)); } }

// 5) สถานะของท่ายังมีผลทุกชิ้น
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), CH = { ธนู: [{ pull: 0 }, { pull: 18 }], หน้าไม้: [{ cock: 1 }, { cock: 0 }], ลูกซอง: [{ pump: 0 }, { pump: 5 }], คทา: [{ lit: 0 }, { lit: 2 }], ออร์บ: [{ up: 0 }, { up: 3 }], คัมภีร์: [{}, { shut: 1 }], ตะเกียง: [{ hang: [0, 0] }, { hang: [0.5, 0] }], คบเพลิง: [{ flame: 1 }, { out: 1 }] };
for (const k in CH) for (const n of ALL(k)) { const a = raw(k, n, CH[k][0]), b = raw(k, n, CH[k][1]); if (same(a, b)) (far['นิ่ง ' + k] = far['นิ่ง ' + k] || []).push(n); is(!same(a, b), k + '/' + n + ' ไม่ขยับตาม ' + JSON.stringify(CH[k][1])); }
// ธนู: สายไปจบที่มือขวาเสมอ
for (const n of ALL('ธนู')) if (!n.startsWith('ธนูลมทะลวงฟ้า')) is(reach(raw('ธนู', n, { pull: 18 }), [-24, 0, 0]) < 0.5, n + ' สายไม่ถึงมือ');

// 6) เงาดำ 64 พิกเซล ในชนิดเดียวกันต่างกัน ≥ 8% (เนื้อหนาม 3 ขั้นขอ 4%)
const shade = (k, n) => { const r = V.fit(V.icon(k, n, { time: 0 }), 64), m = new Uint8Array(64 * 64), x0 = Math.round((64 - r.w) / 2), y0 = Math.round((64 - r.h) / 2); for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if (r.data[(y * r.w + x) * 4 + 3] > 100) { const X = x + x0, Y = y + y0; if (X >= 0 && Y >= 0 && X < 64 && Y < 64) m[Y * 64 + X] = 1; } return m; };
const low = []; for (const k of KINDS) { const N = ALL(k), S = N.map(n => shade(k, n)); for (let i = 0; i < N.length; i++) for (let j = 0; j < i; j++) { let d = 0, u = 0; const a = S[i], b = S[j]; for (let q = 0; q < 4096; q++) { d += a[q] ^ b[q]; u += a[q] | b[q]; } const v = d / u, rose = /เนื้อหนาม/.test(N[i]) && /เนื้อหนาม/.test(N[j]); if (v < 0.12) low.push(k + ' ' + N[i] + ' = ' + N[j] + ' ' + (v * 100).toFixed(1) + '%'); is(v >= (rose ? 0.04 : 0.08), 'เงาซ้ำ ' + k + ' ' + N[i] + ' = ' + N[j] + ' ' + (v * 100).toFixed(1) + '%'); } }

// 7) 13 ท่า: ไม่บังหน้าเกินกว่าทรงเดิม
if (full) {
  const CL = H.CLIPS.map(c => c.name || c), blue = new Uint8ClampedArray(240 * 16), clips = CL.filter(c => { const h = H.create({ sin: 'โทสะ', weapon: 'ดาบ' }); try { return !!h.play(c, { blend: 0 }) || h.clip.name === c; } catch (e) { return false; } });
  const cover = (h, M) => { let hit = 0, all = 0; const P = h.pose(), s = h.solve(P), c = M.pt(h.solve(P).at ? s.neck : s.neck), W5 = []; for (let i = 0; i < M.n; i++) if (M.b[i * 32 + 23] === 5) W5.push(i); const face = M.pt([0, 0, 0]); return [hit, all, c, W5, face]; };
  R.CLIPS = clips;
  const pal = new Uint8ClampedArray(240 * 16).fill(0); for (let i = 0; i < 240; i++) for (let t = 0; t < 4; t++) { pal[(i * 4 + t) * 4 + (i === 22 ? 0 : i === 21 ? 1 : 2)] = 255; pal[(i * 4 + t) * 4 + 3] = 255; }
  // สีแดง = อาวุธ  เขียว = หน้า/ตา/ผิว  ที่เหลือน้ำเงิน   นับผิวหน้าที่เหลือ
  const seen = (k, n, clip) => { const f = n && W.find(k, n), id = V.idOf(k), old = H.SHAPE[id], h = H.create({ sin: 'โทสะ', weapon: k }); h.trail = false; let i = 0, v = 0; if (f) H.SHAPE[id] = (g, st) => f.draw(g, st, W.info(k, n, { time: h.time, hand: i++ % 2 })); try { G.wear(h, { weapon: 'เหล็ก' }); h.face(1.12, true); h.play(clip, { blend: 0 }); for (const dt of [0.08, 0.16, 0.2]) { h.update(dt); const M = h.build(h.pose()); for (let q = 0; q < M.n; q++) M.b[q * 32 + 1] = M.b[q * 32 + 23] === 5 ? 22 : M.b[q * 32 + 1] === 18 ? 21 : 0; const r = H.raster(M, pal, 1, [0, 0, 0, 0]); for (let q = 0; q < r.data.length; q += 4) if (r.data[q + 1] > 200 && r.data[q] < 90 && r.data[q + 2] < 90) v++; } } finally { H.SHAPE[id] = old; } return v; };
  // เกณฑ์: ถ้าทรงเดิมเห็นตาชัด ต้องเห็นอย่างน้อยครึ่งของทรงเดิม   ท่าที่ทรงเดิมก็บังอยู่แล้ว ต้องเห็นไม่น้อยกว่าทรงเดิม
  const only = process.argv.find(a => KINDS.includes(a)), hide = [], T0 = {}; for (const k of KINDS) if (!only || k === only) for (const c of clips) { const base = seen(k, null, c), free = seen('ดาบ', null, c); let lo = 1e9, sum = 0, z = 0; for (const n of ALL(k)) { const v = seen(k, n, c); lo = Math.min(lo, v); sum += v; if (base >= 3 && v < base * 0.5) { hide.push(k + '/' + n + ' ' + c + ' ' + v + '/' + base); } if (v < free * 0.3) z++; ok++; } T0[k + ' ' + c] = 'เดิม ' + base + ' โล่ง ' + free + ' ต่ำสุด ' + lo + ' เฉลี่ย ' + (sum / ALL(k).length).toFixed(0) + ' บังเกือบหมด ' + z; }
  if (process.argv.includes('-v')) console.log(T0);
  for (const x of hide) bad.push('บังหน้า ' + x); console.log('ท่าที่ตรวจ', clips.length, clips.join(' '));
}
// 8) ไม่ทะลุตัว: ความลึกที่ผิวอาวุธจมเข้าไปในลำตัว (แคปซูลสะโพก-อก) เทียบทรงเดิม ทุกท่า
{
  const only = process.argv.find(a => KINDS.includes(a)), sink = {}, seg = (p, a, b) => { const d = b.map((v, i) => v - a[i]), t = Math.max(0, Math.min(1, dot(p.map((v, i) => v - a[i]), d) / dot(d, d))); return Math.hypot(...p.map((v, i) => v - a[i] - d[i] * t)); };
  const heroes = {}, deep = (k, n, c) => { const h = heroes[k + c] || (heroes[k + c] = (() => { const h = H.create({ sin: 'โทสะ', weapon: k }); h.trail = false; h.face(1.12, true); h.play(c, { blend: 0 }); h.update(0.16); return h; })()), P = h.pose(), s = h.solve(P), M = h.rot(P), f = n && W.find(k, n), lo = s.at(0, 0, 1, s.B), hi = s.at(0, 0, 13, s.U); let d = -99; h.frames(P, s, M).forEach((q, i) => { const m = new H.Model(), g = H.gripAt(m, q.o, q.ax); if (f) f.draw(g, q.st, W.info(k, n, { time: 0.7, hand: i })); else H.SHAPE[V.idOf(k)](g, q.st); for (let j = 0; j < m.n; j++) { const b = m.b.subarray(j * 32, j * 32 + 32), Q = b[0] === 0 ? [0, 0.25, 0.5, 0.75, 1].map(u => [[4, 5, 6].map(z => b[z] + (b[z + 3] - b[z]) * u), Math.min(b[10], b[11])]) : [[[b[4], b[5], b[6]], Math.min(b[16], b[17], b[18])]]; for (const [p, r] of Q) d = Math.max(d, 4.6 + r * 0.5 - seg(p, M.F ? lo.map((v, z) => v) : lo, hi)); } }); return d; };
  for (const k of KINDS) if (!only || k === only) for (const c of H.CLIPS) if (c !== 'down' && c !== 'dodge' && c !== 'sit') { const base = Math.max(0, deep(k, null, c)); for (const n of ALL(k)) { const d = deep(k, n, c); if (d > base + 3) (sink[k] = sink[k] || []).push(n + ' ' + c + ' ' + d.toFixed(1) + '/' + base.toFixed(1)); is(d <= base + 3.6, 'จมตัว ' + k + '/' + n + ' ' + c + ' ' + d.toFixed(1) + ' เดิม ' + base.toFixed(1)); } }
}
// 9) แต่งเต็มตัว (ชุดใหญ่ + บอส + ตีบวก 10) ถือชิ้นที่กินรูปทรงมากสุดของแต่ละชนิด ทั้งตัวไม่เกิน 560
{
  const x = { plus: 10, keep: true }, tops = Object.keys(G.SETS).filter(n => n.includes('/') && G.SETS[n].top), boss = Object.keys(G.SETS).filter(n => G.SETS[n].full); let most = 0, who = '';
  for (const k of KINDS) { const n = ALL(k).map(q => [q, raw(k, q, ST[k][0]).length]).sort((a, b) => b[1] - a[1])[0][0], id = V.idOf(k), old = H.SHAPE[id]; let i = 0; H.SHAPE[id] = (g, st) => W.find(k, n).draw(g, st, W.info(k, n, { hand: i++ % 2 }));
    try { for (const l of tops) for (const b of boss) { const h = H.create({ sin: 'ราคะ', weapon: k }); G.wear(h, { helmet: Object.assign({ set: b }, x), weapon: Object.assign({ set: 'เหล็ก' }, x), accessory: Object.assign({ set: b }, x), top: Object.assign({ set: l, name: 'เสื้อโหราดาว', rar: 2 }, x), bottom: Object.assign({ set: l, name: 'กางเกงโหราดาว', rar: 2 }, x) }); h.play('ready', { blend: 0 }); h.update(0.1); const c = h.build(h.pose()).n; if (c > most) { most = c; who = k + '/' + n + ' + ' + l + ' + ' + b; } } } finally { H.SHAPE[id] = old; } }
  is(most <= 560, 'ทั้งตัวเกินงบ ' + most + ' ' + who); console.log('รูปทรงทั้งตัวมากสุด', most, who);
}
if (process.argv.includes('-v')) { console.log('ใกล้กัน (< 12%):\n  ' + low.join('\n  ')); console.log(JSON.stringify(far, null, 1)); }
console.log('ชื่อทั้งหมด', total, '+ บอส', Object.keys(R.BOSS).length * KINDS.length, '| ผ่าน', ok, 'ไม่ผ่าน', bad.length); for (const b of bad.slice(0, 80)) console.log(' ✗', b); process.exit(bad.length ? 1 : 0);
