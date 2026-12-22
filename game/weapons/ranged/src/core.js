// core.js (ใบ 28): ลงทะเบียนอาวุธเข้าระบบกลาง AldriaWeapons ของใบ 26   โหลดหลัง data/looks.js กับ lib.js
(function () {
  const H = globalThis.AldriaHeroes, { mul, sub, unit, cross } = H.V3, R = globalThis.AldriaRanged, { T, F, SG, X } = R, L = R.LOOKS;
  // ---- ตัวชั่วคราวตามใบสั่ง (weapons.md) ถ้า kit.js ของใบ 26 โหลดก่อนแล้วจะไม่ทับ ----
  const W = globalThis.AldriaWeapons = globalThis.AldriaWeapons || { fam: {}, head: {}, one: {} };
  W.fam = W.fam || {}; W.head = W.head || {}; W.one = W.one || {}; W.LOOKS = W.LOOKS || { names: {} }; for (const k in L.names) W.LOOKS.names[k] = W.LOOKS.names[k] || L.names[k];
  W.family = W.family || ((name, paint) => { W.fam[name] = paint; });
  W.shape = W.shape || ((kind, family, draw) => { (W.head[kind] = W.head[kind] || {})[family] = draw; });
  W.only = W.only || ((kind, name, paint, draw) => { W.one[kind + '/' + name] = { paint, draw }; });
  W.find = W.find || ((kind, name) => { const o = W.one[kind + '/' + name], f = (W.LOOKS.names[kind] || {})[name], d = (W.head[kind] || {})[f]; return o || (d && { paint: W.fam[f], draw: d }) || null; });
  for (const f in L.paint) if (!W.fam[f]) W.family(f, L.paint[f]);
  // k ที่ส่งให้ draw   ใบ 26 สร้างเองได้ ตัวนี้ไว้ใช้ในเทสต์กับหน้าเดโม
  W.info = W.info || ((kind, name, o) => Object.assign({ kind, name, family: (W.LOOKS.names[kind] || {})[name], rar: 0, plus: 0, time: 0, hand: 0, seed: [...name].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7) % 997, X: H.MAT, ext: H.DATA.ext[H.weaponId(kind)] }, o));

  // ---- สี: สีของตระกูล + ของกลาง + ที่ชิ้นนั้นแก้เอง ----
  const BASE = { WOOD: '#8a5f3e', LEATHER: '#6e4632', GOLD: '#d9a441', STEEL: '#aab2c0', WHITE: '#f2ece0', CAPE: '#c8423c', PANTS: '#6f8a58', GLOVE: '#5a80c8', BLADE: '#dfe6ee', GLOW2: '#6ad0f0', GLOW3: '#f08ac8' };
  const colour = (family, own) => { const p = Object.assign({ A: '#a8784a', B: '#c89a48', C: '#f0e4c8', D: '#5a4438' }, BASE, W.fam[family], own); if (!p.GLOW) p.GLOW = p.C; if (!p.GEM) p.GEM = p.GLOW; return p; };
  // ---- ธีมเลเวล 98 (ใช้ของใบ 28 ไปก่อน ถ้าใบ 26 มีฟังก์ชันธีมแล้วค่อยสลับที่เดียวตรงนี้) ----
  const THEME = {
    'งานวัดผี': { paint: { A: '#dc4a46', B: '#f8ecd8', C: '#ffd24a', D: '#5a2f52', GLOW: '#ffe27a', GLOW2: '#6ad8f0', GLOW3: '#8ae07a', WOOD: '#c8443e', GOLD: '#f0c048' } },
    'ใต้สมุทร': { paint: { A: '#f0887a', B: '#3f8f9c', C: '#f6eedc', D: '#2a4a68', GLOW: '#8af4e4', GLOW2: '#c8f8ff', GLOW3: '#f8c0d0', WOOD: '#4f6f78', GOLD: '#d8b060' } },
    'เทียนไข': { paint: { A: '#f6e2b4', B: '#e6bc6c', C: '#fff6dc', D: '#a8662e', GLOW: '#ffa82e', GLOW2: '#ffd87a', GLOW3: '#ff7a3a', WOOD: '#eed39a', GOLD: '#d8983c' } },
    'กระจกแตก': { paint: { A: '#4f86d8', B: '#d8486a', C: '#f0c440', D: '#2c2a3c', GLOW: '#a8f0c8', GLOW2: '#f0a8e8', GLOW3: '#ffe9a0', WOOD: '#4a4660', GOLD: '#3a384c' } },
  };
  const { A, B, C, D, G, K, N, G2, G3 } = X, GL = [G, G2, G3], sin = Math.sin, cos = Math.cos;
  // ไฟราววิ่งไล่ดวงตามจุด pts
  T.bulbs = (f, pts, r) => pts.forEach((p, i) => f.b(GL[(i + Math.floor(f.t * 3)) % 3], p, r || 1.15));
  T.balloon = (f, x, y, c, s) => { const u = T.wob(f, 1.6, 0.5, x); f.l(D, [0, 0, 0], [x + u, y - 2.4, 0], 0.62); f.b(c, [x + u, y, 0], [2.3 * (s || 1), 2.7 * (s || 1), 2.3 * (s || 1)]); };
  T.coral = (f, h, c) => { c = c === undefined ? A : c; f.path(c, [[0, 0, 0], [0.4, h * 0.5, 0], [-0.4, h, 0]], 1.3, 0.9); f.path(c, [[0.2, h * 0.35, 0], [h * 0.36, h * 0.6, 0.2], [h * 0.34, h * 0.9, 0.2]], 1.05, 0.8); f.path(c, [[0.2, h * 0.5, 0], [-h * 0.34, h * 0.68, 0], [-h * 0.38, h * 0.95, 0]], 1, 0.8); };
  T.barnacle = (f, x, y, z) => { f.l(C, [x, y, z], [x, y, z + 1.4], 1.5, 1); f.b(D, [x, y, z + 1.5], [0.7, 0.7, 0.5]); };
  T.bubbles = (f, n, r, h) => { for (let i = 0; i < n; i++) { const u = (f.t * 0.5 + i / n) % 1; f.b(G2, [sin(i * 2.4) * r, u * h, cos(i * 2.4) * r * 0.6], 1.3 * (1 - u * 0.5)); } };
  T.drip = (f, x, y, z, len, c) => { const u = len * (1 + T.wob(f, 0.9, 0.18, x)); f.l(c === undefined ? A : c, [x, y, z], [x, y - u, z], 1, 0.9); f.b(c === undefined ? A : c, [x, y - u, z], 1.15); };
  T.shards = (f, n, r, len, w) => { const u = 1 + 0.1 * sin(f.t * 1.2) + f.a * 0.4; f.spin(n, (q, i) => { q.l([A, B, C][(i + Math.floor(f.t * 0.5)) % 3], [0, r * u, 0], [i % 2 ? 0.8 : -0.8, (r + len) * u, 0], w || 1.7, 0.25, { flat: [q.Z, 1.9] }); q.l([A, B, C][(i + Math.floor(f.t * 0.5)) % 3], [0, r * u, 0], [0, (r - len * 0.5) * u, 0], w || 1.7, 0.3, { flat: [q.Z, 1.9] }); }, 10); };
  // ลูกเล็กโคจรรอบ
  T.orbit = (f, n, r, fn, o) => { o = o || {}; const q = f.at([0, 0, 0], 1, o.tilt === undefined ? -16 : o.tilt, 0, o.lean === undefined ? 66 : o.lean); for (let i = 0; i < n; i++) { const a = f.t * (o.v || 1.4) + i * 2 * Math.PI / n + (o.p || 0), p = [sin(a) * r, cos(a) * r, 0]; fn(new F(f.M, q.p(...p), f.Y, f.Z, f.s, f.k), i, a); } };

  // ---- ลงทะเบียน ----
  const ICON_X = 0.6213, ICON_Y = 0.0501;       // ทิศที่ AldriaGear.piece() ใช้วางไอคอน   ใบ 26 ส่ง k.icon มาก็ได้ ไม่ส่งก็รู้เอง
  const isIcon = (g, k) => k.icon || (Math.abs(Math.abs(g.d[0]) - ICON_X) < 2e-3 && Math.abs(g.d[1] - ICON_Y) < 2e-3);
  // แต่ละชนิดหันด้านไหนให้คนดูในไอคอน: x = ข้าง (ตามเดิม)  e = ด้านที่หันไปหน้าตัวตอนถือ  -e = ด้านบน
  const FACE = { 'หน้าไม้': '-e', 'คทา': 'e', 'ออร์บ': 'e', 'คัมภีร์': 'tome', 'ตะเกียง': 'e', 'กระดิ่งวิญญาณ': 'e', 'คบเพลิง': 'e' };
  // หมุนตัว Grip เองเลย (เฉพาะไอคอน) ของตีบวกกับพลังที่เกาะตาม Grip เดียวกันจึงหมุนตาม
  const set = (g, o, d, x) => { d = unit(d); x = unit(sub(x, mul(d, x[0] * d[0] + x[1] * d[1] + x[2] * d[2]))); return Object.assign(g, new g.constructor(g.M, o, d, cross(d, x), x)); };
  const turn = (g, kind, st) => {
    if (kind === 'ปืนพกคู่') { const a = g.d[0] > 0; return set(g, a ? [-10, 0, 3.4] : [-1.6, 7, -9.6], [0.86, 0.05, 0.5], [0.1, -1, 0.35]); }      // สองกระบอกเรียงขนานกัน ไม่ไขว้ทับกัน
    const how = FACE[kind]; if (!how || how === 'tome' && st.shut) return g; return set(g, g.o, g.d, how === 'e' ? mul(g.e, -1) : g.e);
  };
  R.make = (kind, table) => { for (const name in table) { const v = table[name], own = Array.isArray(v) ? v[0] : null, draw = Array.isArray(v) ? v[1] : v; R.add(kind, name, own, draw); } };
  R.add = (kind, name, own, draw) => {
    if (!(L.names[kind] && name in L.names[kind]) && !(R.BOSS || {})[name]) throw new Error('ไม่มีชื่อนี้ใน ' + kind + ': ' + name);
    const fam = L.names[kind][name] || '', th = fam.startsWith('ชุด 98') ? THEME[fam.slice(8).trim()] : null; W.only(kind, name, colour(th ? '' : fam, Object.assign({}, th && th.paint, own)), (g, st, k) => {
      const icon = isIcon(g, k), q = icon ? turn(g, kind, st) : g, kk = Object.assign({}, k, { lit: Math.max(0, st.lit || 0), icon });
      const c = { g: q, st, k: kk, t: k.time || 0, lit: kk.lit, icon, M: g.M, on: (l, e, f, Y, Z, s) => R.on(q, l, e, f, Y || 'd', Z || 'e', s, kk) }; draw(c);
    });
  };
  Object.assign(R, { W, colour, THEME, isIcon, FACE, BASE });
})();
