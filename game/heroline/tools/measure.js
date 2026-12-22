// tools/measure.js — วัดท่าถืออาวุธเป็นตัวเลขใน node ไม่เปิดเบราว์เซอร์   ใช้โดย holds.js และเทสต์
//   face  อาวุธที่วาดทับหัวบังหน้ากี่ % ของหน้าที่เห็น · arm แขนบังหน้ากี่ % · hide อาวุธโดนตัวบังกี่ % · grip2 มือรองห่างด้ามกี่หน่วย · low ปลายจมพื้นกี่หน่วย · len อาวุธเหลือยาวกี่ % เมื่อเห็นบนจอ (ชี้เข้าหากล้องจะสั้น) · reach ปลายไปข้างหน้าไกลแค่ไหน
const L = require('../src'), H = globalThis.AldriaHeroes, V = H.V3, { rad, clamp, lerp } = L.M, Q = Math.sqrt(3) / 2, EYE = [0, -Q, 0.5];
const DIRS = [0, 1, 2, 3, 4], unit2 = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
// รูปทรงของอาวุธบนจอ เป็นท่อนมนๆ [x1, y1, x2, y2, r1, r2]
function limbs(h, P, w, ca, sa) {
  const p = h.pup, M = L.model(H, h, w, ca, sa), b = M.b, o0 = p.pr(w.o), Z = L.K[0] * L.BIG * (h.w.kit && h.w.kit.size || 1), at = c => [c[0] * Z + o0[0], -(c[1] * 0.5 + c[2] * Q) * Z + o0[1]], out = [];
  for (let i = 0; i < M.n; i++) {
    const o = i * 32, g = k => [b[o + k], b[o + k + 1], b[o + k + 2]]; if (b[o] === 0) { const A = g(4), B = g(7), d = V.unit(V.sub(B, A)), s = V.cross(EYE, d), l = V.len(s), u = l > 0.05 ? V.mul(s, 1 / l) : [1, 0, 0], F = b[o + 15]; let k = 1; if (F > 0 && b[o + 20] === 0) { const n = g(12), e = V.cross(d, n); k = Math.hypot(V.dot(u, e), V.dot(u, n) / F); } out.push([...at(A), ...at(B), b[o + 10] * k * Z, b[o + 11] * k * Z]); }
    else if (b[o] < 3) { const c = g(4), X = [g(7), g(10), g(13)], s = g(16), n = [0, 1, 2].sort((x, y) => s[y] - s[x])[0], d = X[n], q = V.cross(EYE, d), l = V.len(q), u = l > 0.05 ? V.mul(q, 1 / l) : [1, 0, 0], r = Math.hypot(...[0, 1, 2].filter(j => j !== n).map(j => s[j] * V.dot(u, X[j]))), e = Math.max(0, s[n] - (b[o] === 1 ? r : 0)); out.push([...at(V.sub(c, V.mul(d, e))), ...at(V.add(c, V.mul(d, e))), Math.max(r, 0.4) * Z, Math.max(r, 0.4) * Z]); }
    else { const c = g(28); out.push([...at(c), ...at(c), b[o + 31] * 0.5 * Z, b[o + 31] * 0.5 * Z]); }
  } return out;
}
const inside = (x, y, c, k) => { const dx = c[2] - c[0], dy = c[3] - c[1], n = dx * dx + dy * dy, t = n ? clamp(((x - c[0]) * dx + (y - c[1]) * dy) / n, 0, 1) : 0; return Math.hypot(x - c[0] - dx * t, y - c[1] - dy * t) <= lerp(c[4], c[5], t) + (k || 0); };
// ตั้งตัวให้หันตามทิศ แล้วคืนจุดบนหน้าที่เห็น กับกลางหัว
function look(h, P, yaw) {
  const p = h.pup, a = yaw + P.turn; p.P0 = P; p.R = Object.assign({ a, ca: Math.cos(a), sa: Math.sin(a) }, P.R); p.turnTo(0); const n = p.neckAt(P.tw || 0), ly = P.look === undefined ? P.tw || 0 : P.look; p.turnTo(ly); const s1 = p.sa, c1 = p.ca, dx = n[0] + s1 * 1.5, dy = n[1] + 84.3 + P.head, pts = []; let ro = P.roll ? clamp(P.roll[0] * c1 + P.roll[1] * s1, -20, 20) * rad : 0;
  const put = q => { let x = q[0], y = q[1] + 84; [x, y] = [x * Math.cos(ro) - y * Math.sin(ro), x * Math.sin(ro) + y * Math.cos(ro)]; return [x + dx, y - 84 + dy]; }; for (let f = -48; f <= 48; f += 8) for (let e = -52; e <= 8; e += 6) { const q = p.sph(f, e, 1); if (q[2] > 0.16) pts.push(put(q)); }
  const head = put([0, -96.6, 0]); p.turnTo(0); return { pts, head, ca: Math.cos(a), sa: Math.sin(a) };
}
function frame(h, P, yaw, sway) {
  const p = h.pup, F = look(h, P, yaw), W = (P.W || []).filter(w => w.at === 'hand'), cover = new Uint8Array(F.pts.length), byArm = new Uint8Array(F.pts.length); let seen = 0, all = 0, low = -99; void sway;
  const body = [[...F.head, ...F.head, 16.5, 16.5]], nk = p.pr([P.R.hx + P.R.lx, -76 + P.R.drop + P.R.dip, P.R.hz + P.R.lz]), hp = p.pr([P.R.hx, -52 + P.R.drop, P.R.hz]); body.push([nk[0], nk[1], hp[0], hp[1], 13, 12]); for (const l of P.rl) { const q = l.map(v => p.pr(v)); body.push([q[0][0], q[0][1], q[1][0], q[1][1], 7, 7], [q[1][0], q[1][1], q[2][0], q[2][1], 7, 7]); }
  for (const w of W) { const front = p.depth(P, w, h.kit) >= 1, C = limbs(h, P, w, F.ca, F.sa); for (const c of C) { if (front) F.pts.forEach((q, i) => { if (!cover[i] && inside(q[0], q[1], c, 1)) cover[i] = 1; }); const n = Math.max(1, Math.round(Math.hypot(c[2] - c[0], c[3] - c[1]) / 2)), m = (c[4] + c[5]) * (Math.hypot(c[2] - c[0], c[3] - c[1]) + 1) / (n + 1); for (let i = 0; i <= n; i++) { const x = lerp(c[0], c[2], i / n), y = lerp(c[1], c[3], i / n); all += m; if (front || !body.some(q => inside(x, y, q))) seen += m; } } const e = L.reach(H, h, w); low = Math.max(low, e.tip[1], e.end[1]); }
  const back = Math.cos(yaw + P.turn + (P.tw || 0)) < -0.05, mid = P.R.hz * F.ca - P.R.hx * F.sa + (P.R.lz * F.ca - P.R.lx * F.sa) * 0.6; if (!back) for (const a of P.ra) { const q = a.map(v => p.pr(v)); if ((q[0][2] + q[2][2]) * 0.6 - mid * 1.2 < -1) continue; for (const c of [[q[0][0], q[0][1], q[1][0], q[1][1], 6, 5], [q[1][0], q[1][1], q[2][0], q[2][1], 5, 6]]) F.pts.forEach((z, i) => { if (inside(z[0], z[1], c)) byArm[i] = 1; }); }
  const sum = a => F.pts.length > 20 ? a.reduce((x, y) => x + y, 0) / a.length * 100 : 0; return { face: sum(cover), arm: sum(byArm), hide: all ? 100 - seen / all * 100 : 0, low };
}
// มือรองห่างด้ามแค่ไหน (อาวุธสองมือ และตอนที่คีย์บอกให้จับด้าม)
function second(h, P) { const p = P.src; if (!p || !(p.v[40] > 0.5) || !P.W[0] || P.W[0].at !== 'hand') return null; const w = P.W[0], i = h.w.main === 'r' ? 0 : 1, q = P.ra[i][2], e = L.reach(H, h, w), d = unit2(e.tip.map((v, k) => v - w.o[k])), r = q.map((v, k) => v - w.o[k]), t = r[0] * d[0] + r[1] * d[1] + r[2] * d[2]; return Math.hypot(...r.map((v, k) => v - d[k] * t)); }
// ความยาวที่เห็นบนจอเทียบความยาวจริง   เฉพาะอาวุธด้ามยาว
const LONG = /^(sword|axe|mace|spear|gsword|gaxe|hammer|halberd|scythe|staff|twin|sickle|shotgun|xbow|scepter|lute|torch)$/;
function length(h, P, yaw) { const w = (P.W || [])[0]; if (!w || !LONG.test(h.w.id)) return 100; look(h, P, yaw); const e = L.reach(H, h, w), a = h.pup.pr(e.tip), b = h.pup.pr(w.o); return Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.hypot(...e.tip.map((v, i) => v - w.o[i])) * 100; }
const hero = (id, o) => { const h = L.create(Object.assign({ sin: 'โทสะ', weapon: id }, o)); h.cloth = null; return h; };
const at = (h, name, u, n) => { h.play(name); const armed = name === 'idle' ? h.holds('idle') : name !== 'sit', P = L.poseOf(H, h, h.clip, u, armed); return { P, y: h.view(name, n).y }; };
// จังหวะโดนของท่า (0-1) และง้างสุด
const hits = (h, name) => { const T = h.natural(name); return h.hitTimes(name).map(e => Math.min(0.99, (e.t + 0.012) / T)); };
const wind = (h, name) => { const K = h.keys(name), T = h.natural(name); let t = 0; for (const k of K) { if (k.s || k.ls || k.fx) break; t += k.t; } return clamp(t / T * 0.98, 0.02, 0.98); };
function check(id) {
  const h = hero(id), r = { id, th: h.w.th, kit: !!h.w.kit }, max = (name, us, ds) => { const o = { face: 0, arm: 0, hide: 0, low: -99, at: '' }; for (const u of us) for (const n of ds || DIRS) { const { P, y } = at(h, name, u, n), f = frame(h, P, y); if (f.face > o.face) { o.face = f.face; o.at = 'ทิศ ' + n; } o.arm = Math.max(o.arm, f.arm); o.low = Math.max(o.low, f.low); o.hide += f.hide / us.length / (ds || DIRS).length; } return o; };
  const q4 = [0.05, 0.3, 0.55, 0.8], q8 = [0, 1, 2, 3, 4, 5, 6, 7].map(i => i / 8 + 0.06); r.ready = max('ready', q4); r.idle = max('idle', [0.1, 0.6]); r.walk = max('walk', q8); r.run = max('run', q8); r.channel = max('channel', q4); r.cast = max('cast', hits(h, 'cast')); r.hit = [1, 2, 3].map(i => max('combo' + i, hits(h, 'combo' + i)));
  r.len = [0, 1, 2].map(n => { let k = 999; for (const u of q4) { const { P, y } = at(h, 'ready', u, n); k = Math.min(k, length(h, P, y)); } return k; });
  r.grip2 = 0; for (const [n, us] of [['ready', q4], ['run', q8], ['walk', q8], ...[1, 2, 3].map(i => ['combo' + i, [wind(h, 'combo' + i), ...hits(h, 'combo' + i)]])]) for (const u of us) { const d = second(h, at(h, n, u, 1).P); if (d !== null) r.grip2 = Math.max(r.grip2, d); }
  const reach = () => { const k = hero(id); return [1, 2, 3].map(i => { const u = hits(k, 'combo' + i); if (!u.length) return 0; const { P } = at(k, 'combo' + i, u[0], 1), w = P.W.filter(x => x.at === 'hand'); return Math.max(...w.map(x => { const e = L.reach(H, k, x).tip, a = P.turn; return e[2] * Math.cos(a) - e[0] * Math.sin(a); })); }); }; r.reach = reach(); L.OLDKEYS = true; try { r.reach0 = reach(); } finally { L.OLDKEYS = false; } return r;
}
// เกณฑ์ผ่าน
const LIMIT = { ready: 8, walk: 8, run: 8, idle: 8, channel: 18, cast: 22, hide: 45, grip2: 4, low: 4, reach: 0.9, len: [18, 42, 42] };
const judge = r => { const bad = []; for (const n of ['ready', 'idle', 'walk', 'run', 'channel', 'cast']) if (r[n].face > LIMIT[n]) bad.push(`${n} บังหน้า ${r[n].face.toFixed(0)}% (${r[n].at})`); for (const n of ['ready', 'walk', 'run']) if (r[n].low > LIMIT.low) bad.push(`${n} ปลายจมพื้น ${r[n].low.toFixed(0)}`); r.len.forEach((v, i) => { if (v < LIMIT.len[i]) bad.push(`ready ทิศ ${i} อาวุธชี้เข้ากล้อง เห็นแค่ ${v.toFixed(0)}% ของความยาว`); }); r.hit.forEach((q, i) => { if (q.hide > LIMIT.hide) bad.push(`combo${i + 1} อาวุธโดนตัวบัง ${q.hide.toFixed(0)}%`); }); if (r.grip2 > LIMIT.grip2) bad.push(`มือรองห่างด้าม ${r.grip2.toFixed(1)}`); r.reach.forEach((v, i) => { if (r.reach0[i] > 10 && v < r.reach0[i] * LIMIT.reach) bad.push(`combo${i + 1} ปลายสั้นลง ${(v / r.reach0[i] * 100).toFixed(0)}%`); }); return bad; };
module.exports = { L, H, hero, at, frame, length, second, hits, wind, check, judge, LIMIT, DIRS };
