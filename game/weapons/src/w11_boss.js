// w11_boss.js: อาวุธเซ็ตหัวหน้า 7 เซ็ต × 10 ชนิดของใบนี้   แต่ละเซ็ตมีของประจำตัวชุดเดียว แล้ววางตามโครงของชนิดอาวุธ
//   โครง g: t แบบ (blade pole axe two blunt)  gx โกร่ง  gw ครึ่งกว้างโกร่ง  x0..x1 คมหรือปลาย  hx กลางหัว  z ขนาดของประดับ  b ปลายด้าม
(function () {
  const W = globalThis.AldriaWeapons, q = W.parts, INK = '!#33232d', C = a => Math.cos(a / 57.3), S = a => Math.sin(a / 57.3);
  const G = {
    'ดาบ': { t: 'blade', b: -4.4, gx: 3.4, gw: 5, x1: 29, z: 0.8, r: 1.2 }, 'ดาบใหญ่': { t: 'blade', b: -12, gx: 4, gw: 7, x1: 47, z: 1.2, r: 1.5 }, 'ดาบคู่': { t: 'blade', b: -4.2, gx: 3, gw: 4, x1: 26, z: 0.7, r: 1.1 }, 'มีดคู่': { t: 'blade', b: -3.6, gx: 2.6, gw: 3, x1: 16.6, z: 0.55, r: 1 },
    'หอก': { t: 'pole', b: -15, hx: 28, x1: 45, z: 0.85, r: 1.25 }, 'หอกยาว': { t: 'pole', b: -23, hx: 37, x1: 56, z: 1.05, r: 1.35 },
    'ขวาน': { t: 'axe', b: -8, hx: 20, x1: 27, z: 0.95, r: 1.25 }, 'ขวานยักษ์': { t: 'two', b: -15, hx: 27, x1: 36, z: 1.15, r: 1.5 }, 'ค้อนยักษ์': { t: 'blunt', b: -15, hx: 29, x1: 38, z: 1.35, r: 1.6, big: 1 }, 'กระบอง': { t: 'blunt', b: -4.4, hx: 21, x1: 29, z: 1, r: 1.3 }
  };
  const rod = (p, g, c, m) => { p.rod(c, g.b, g.t === 'blade' ? g.gx : g.hx + (g.t === 'axe' || g.t === 'two' ? 5 : 0), g.r); p.ball(m, g.b - 0.6, 0, g.r * 1.45); };
  // ด้านที่คมหันไป: ขวานคือขึ้นข้างเดียว ขวานยักษ์คือสองข้าง
  const sides = g => g.t === 'axe' ? [1] : [1, -1], len = g => g.x1 - (g.gx === undefined ? g.hx : g.gx);
  const SET = {
    'หมีนายอำเภอ'(p, g) {
      rod(p, g, '#7a4e30', '~#e0b050'); q.rope(p, '#e8cc98', g.b + 1.4, g.t === 'blade' ? g.gx - 1.6 : g.b + 12, g.r); const paw = (x, y, a, z) => { const w = p.at(x, y, a, z); for (const [v, u] of [[-4.2, 3], [-1.5, 4.9], [1.5, 4.9], [4.2, 3]]) { w.ball('#93623c', u, v, 1.9, 1.8, 2.4); w.c('#fff6e4', u + 1.2, v * 1.05, u + 4.4 + p.w(3, 0.5), v * 1.16, 0.9, 0.12); if (g.t !== 'two') w.d('#d9ae7c', u + 0.2, v, 0.8, 0.75); } w.ball('#93623c', 0, 0, 4.5, 4.9, 3.5); w.d('#d9ae7c', -0.6, 0, 1.9, 2.5); }, star = (x, y, r) => { q.star(p.at(x, y), '~#e8b850', r, 5, 0); p.d('#fff0b0', x, y, r * 0.34); };
      if (g.t === 'blade') { const L = len(g), e = g.x1 - 7.8 * g.z - (g.z < 0.6 ? 1.4 : 0); p.l('~#b8bcc4', [g.gx, 0, g.gx + L * 0.4, 0, e, 0], [1.6 * g.z + 0.5, 2.1 * g.z + 0.4, 2 * g.z + 0.4], 1); p.l('~#eef2f6', [g.gx + 2, 1.5 * g.z, e - 2, 1.8 * g.z], 0.6, 0.6, 1.2); paw(e + 1, 0, 0, g.z * 1.02); star(g.gx + g.gw * 0.7, 0, g.gw * 0.86); }
      else if (g.t === 'pole') { paw(g.hx + 8 * g.z, 0, 0, g.z * 1.4); p.c('~#b8bcc4', g.hx + 14 * g.z, 0, g.x1, 0, 1.4, 0.15); star(g.hx - 1, 0, 4.6 * g.z); }
      else if (g.t === 'blunt') { paw(g.hx - 1.6 * g.z, 0, 0, g.z * 1.08); star(g.hx - 7.4 * g.z, 0, 3 * g.z); }
      else { for (const s of sides(g)) paw(g.hx, s * 6.4 * g.z, s * 88, g.z * 1.3); if (g.t === 'axe') star(g.hx, -2.4, 4); else star(g.hx, 0, 4.4); }
      if (g.z < 0.75) return; const x = g.b + (g.b > -6 ? -1 : g.t === 'blade' ? 1 : 3), k = 0.9 + g.z * 0.2; p.l('#e8cc98', [x, -1, x - 2.4 * k, -4.4 * k, x + 1 + p.w(2, 0.7), -7 * k, x + 5 * k, -4.6 * k, x + 2, -1.2], 0.95);
    },
    'หมูป่าตะกละ'(p, g) {
      rod(p, g, '#7a4a30', '#e0a070'); const T = (x, y, a, L, f) => q.tusk(p.at(x, y, a), '#f8f0dc', '#d0a878', L, (f ? -1 : 1) * L * 0.3);
      const bowl = (x, y, z) => { const b = p.at(x, y, 0, z); b.l('#c84030', [0, 0, 2, 0, 4, 0], [1.6, 3, 3.6], 3); b.ball('#fffaf0', 4.6, 0, 1.8, 3.2, 2.8); b.b('#fff0d0', 0.6, 0, 0.5, 1.9, 0, 2); };
      if (g.t === 'blade') { const L = len(g), z = g.z; p.l('#f8f0dc', [g.gx, 0, g.gx + L * 0.35, -2.4 * z, g.gx + L * 0.7, -1.6 * z, g.x1, 3.4 * z], [2.4 * z + 0.4, 2.9 * z + 0.3, 2.1 * z + 0.2, 0.15], 1.4); p.l('#d0a878', [g.gx + 1, -1, g.gx + L * 0.34, -3.6 * z, g.gx + L * 0.6, -3 * z], [0.8, 0.8, 0.2], 1.6); for (const t of [0.42, 0.52]) p.e(INK, g.gx + L * t, 0.9 * z, 1.1 * z + 0.2, 0.9 * z + 0.2, 0, 1.7); p.ball('#7a4a30', g.gx, 0, 1.7 * z + 0.5, g.gw * 0.86, 2); for (const s of [1, -1]) p.d('#e0a070', g.gx + 0.3, s * g.gw * 0.4, 0.7); }
      else if (g.t === 'pole') { p.ball('#7a4a30', g.hx, 0, 3.4 * g.z, 4 * g.z, 2.6); T(g.hx + 1, 1.8 * g.z, 4, len(g) * 0.97); T(g.hx + 1, -1.8 * g.z, -4, len(g) * 0.72, 1); for (const t of [0.5, 0.62]) p.e(INK, g.hx + len(g) * t, 7.4 * g.z, 1.2, 1.2, 0, 2.6); }
      else if (g.t === 'blunt') { const z = g.z; p.ball('#7a4a30', g.hx, 0, 5.4 * z, 6 * z, 4.6 * z); p.at(g.hx + 4 * z, 0).b('#e0a070', 0, 0, 2 * z, 2.8 * z, 0, 3.4 * z, 1); for (const s of [1, -1]) { p.d(INK, g.hx + 5 * z, s * 1.1 * z, 0.6 * z, 0.5 * z); p.c('#5a3422', g.hx - 2.6 * z, s * 4 * z, g.hx - 5 * z, s * 7 * z, 1.9 * z, 0.4); T(g.hx + 1.4 * z, s * 4 * z, s * 62, 9 * z, s > 0); p.d('!#fff0d0', g.hx + 1.6 * z, s * 2.6 * z, 0.9 * z, 0.8 * z); } }
      else { p.ball('#7a4a30', g.hx, 0, 3.4 * g.z, 2.8 * g.z, 2.6); for (const s of sides(g)) { T(g.hx + 2.4 * g.z, s * 1.4, s * 88, 13.6 * g.z, s > 0); T(g.hx - 2.4 * g.z, s * 1.4, s * 100, 12 * g.z, s < 0); } }
      const s = p.w(2, 1), x = g.t === 'blade' ? g.b : g.hx - 12 * g.z, y = g.t === 'blade' ? 0 : -g.r; p.l('#c84030', [x, y, x - 1.4 + s * 0.4, y - 3], 0.6); const k = g.t === 'blade' ? 0.42 + g.z * 0.14 : 0.7; bowl(x - 3 + s * 0.5, y - 3.4, k); p.c('#e0b070', x + 0.6, y - 1, x + 2.4 + s * 0.4, y - 7 * k - 1.4, 0.5, 0.4);
    },
    'คางคกทองคำ'(p, g) {
      rod(p, g, '#5a7a48', '~#f0c040'); const coin = (x, y, r) => { p.ball('~#f0c040', x, y, r, r, 0.9 + r * 0.12); p.b('#8a6420', x, y, r * 0.3, r * 0.3, 0, 1.2 + r * 0.14, 0.1); }, toad = (x, y, a, z) => { const t = p.at(x, y, a, z); q.frog(t, '#e8b83a', '#fff0b0'); for (const s of [1, -1]) t.d('#c88a28', -1.6, s * 2.6, 0.8); return t; };
      if (g.t === 'blade') { const L = len(g), n = g.t === 'blade' && L > 30 ? 7 : L > 18 ? 5 : 3, st = L * 0.68 / n; p.l('~#d8a030', [g.gx, 0, g.x1 - 3, 0], 1); for (let i = 0; i < n; i++) coin(g.gx + 6 * g.z + st * (i + 0.5), i % 2 ? 0.5 : -0.5, 2.9 * g.z + 0.6); p.c('~#f0c040', g.x1 - L * 0.17, 0, g.x1, 0, 1.6 * g.z + 0.4, 0.15); toad(g.gx + 1.4 * g.z, 0, 0, g.z * 0.94); }
      else if (g.t === 'pole') { p.l('~#f0c040', [g.hx + 6 * g.z, 0, g.hx + 10 * g.z, 0, g.x1, 0], [1.6, 2.6 * g.z, 0.15], 1.1); toad(g.hx + 1, 0, 0, g.z * 1.1); coin(g.hx + 7.4 * g.z, 0, 2.7 * g.z); }
      else if (g.t === 'blunt') { toad(g.hx, 0, 0, g.z * 1.26); coin(g.hx + 6.6 * g.z, 0, 2.7 * g.z); }
      else for (const s of sides(g)) { p.at(g.hx, 0, s * 90).ball('~#f0c040', 8.6 * g.z, 0, 4 * g.z, 6.8 * g.z, 1.4); p.at(g.hx, 0, s * 90).b('#8a6420', 9.4 * g.z, 0, 1.2 * g.z, 1.4 * g.z, 0, 1.7, 0.2); toad(g.hx, s * (g.t === 'two' ? 3 : 1.4), s * 90, g.z * (g.t === 'two' ? 0.76 : 0.94)); }
      const n = p.st.lit ? 4 : 2; for (let i = 0; i < n; i++) { const u = p.lp(1.6, i / n), x = (g.t === 'blade' ? g.gx + len(g) * 0.5 : g.hx) - u * 7 * g.z; p.ball('~#ffd860', x, (i % 2 ? 1 : -1) * (6.4 * g.z + 1 + u * 2), 2, 2, 0.9); }
    },
    'จิ้งจอกในหมอก'(p, g) {
      rod(p, g, '#7a5a8a', '#f8f4ff'); const fan = (x, y, a, L, spread, n, k) => { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) - 0.5 : 0, r = p.at(x, y, a + t * spread * (1 + p.w(1.4, 0.03))), l = L * (1 - Math.abs(t) * (k || 0)); r.l(i % 2 ? '#f0a868' : '#fbf4fa', [1, 0, l * 0.7, 0, l, 0], [0.7, Math.max(0.9, l * spread / n / 100), 0.4], 1 + (i % 2) * 0.3); r.c('!#7ae0ff', l, 0, l + 3 + p.w(7, 0.5, i), -0.2, 1.2, 0.15, 1.6); } };
      const mask = (x, y, a, z) => { const m = p.at(x, y, a, z); m.ball('#fbf6fc', 0, 0, 3.6, 3.9, 3.6); m.c('#fbf6fc', 1, 0, 5, 0, 2, 0.7, 3); for (const s of [1, -1]) { m.c('#f0a868', -1, s * 2.2, -5, s * 4, 1.7, 0.2); m.d('#c84a5a', 0.2, s * 1.6, 1.3, 0.7, s * -24, 0.3); } m.d(INK, 5, 0, 0.9, 0.8, 0, 1); };
      const L = len(g);
      if (g.t === 'blade') { fan(g.gx, 0, 0, L - 3, L > 30 ? 34 : 46, 9, 0.62); mask(g.gx + 2.4, 0, 180, 0.56 + g.z * 0.34); }
      else if (g.t === 'pole') { fan(g.hx, 0, 0, L - 3, 112, 9, 0.4); mask(g.hx, 0, 180, g.z); }
      else if (g.t === 'axe') { fan(g.hx, 0, 90, 11.4, 124, 9, 0.1); mask(g.hx, 0, 90, 0.86); }
      else if (g.t === 'two') { fan(g.hx, 0, 90, 12, 104, 5, 0.1); fan(g.hx, 0, -90, 12, 84, 4, 0.1); mask(g.hx, 0, 180, 1.1); }
      else { fan(g.hx - (g.big ? 2 : 1), 0, 0, (g.big ? 9.4 : 7.4), 320, 9, 0); mask(g.hx, 0, 180, g.z * 1.1); }
    },
    'งูเชิดหุ่น'(p, g) {
      rod(p, g, '#a87a4c', '#a83848'); const s = p.w(1.8, 1), bell = (x, y, x2, y2, z) => { p.l('#f4e8d0', [x, y, (x + x2) / 2 + s * 0.3, (y + y2) / 2, x2 + s * 0.4, y2], 0.45, 0.45); const b = p.at(x2 + s * 0.4, y2, 0, z); b.ball('~#f0c040', -1.4, 0, 2.3, 2.4, 2.3); b.b('#a87420', -2, 0, 0.5, 2, 0, 2.6, 0.2); }, snake = (x, y, a, z, o) => q.snake(p.at(x, y, a, z), '#58a850', '#d8ec98', Object.assign({ gape: 24 }, o)), L = len(g), bar = (x, w) => p.r('#8a5a34', x, -w, x, w, 1 + g.z * 0.3);
      if (g.t === 'blade') { const z = g.z; p.l('#a87a4c', [g.gx, 0, g.x1 - 9 * z, 0], 0.9 + z * 0.4); q.coil(p, '#58a850', '#d8ec98', g.gx + 2, g.x1 - 10 * z, 1.7 * z + 0.5, 1 * z + 0.4); snake(g.x1 - 8.4 * z, 0.6, 0, 0.98 * z); bar(g.gx, g.gw); for (const k of g.z < 0.75 ? [1] : [1, -1]) bell(g.gx, k * g.gw * 0.86, g.gx + 4.4 * z, k * (g.gw + 1.6), 0.4 + z * 0.24); }
      else if (g.t === 'pole') { p.r('#a87a4c', g.hx, 0, g.x1 - 11 * g.z, 0, 1.2); q.coil(p, '#58a850', '#d8ec98', g.hx - 8, g.x1 - 11.6 * g.z, 2.3 * g.z, 1.25 * g.z); snake(g.x1 - 10.6 * g.z, 0.4, 0, 1.2 * g.z); bar(g.hx + 1, 7 * g.z); for (const k of [1, -1]) bell(g.hx + 1, k * 6.4 * g.z, g.hx - 4.4, k * 7.4 * g.z, 0.7); }
      else if (g.t === 'blunt') { const z = g.z; p.b('#8a5a34', g.hx, 0, 3 * z, 6.6 * z, 0, 3 * z, 0.8); for (const y of [-4.4, 0, 4.4]) p.at(g.hx, y * z, 14).b('#58a850', 0, 0, 3.7 * z, 1.05 * z, 0, 3.7 * z, 0.9); snake(g.hx + 1.4 * z, 4 * z, 34, 0.8 * z); for (const k of [1, -1]) bell(g.hx - 2 * z, k * 6 * z, g.hx - 6.4 * z, k * 7 * z, 0.5 + z * 0.24); }
      else { const z = g.z; bar(g.hx, g.t === 'two' ? 7 : 5); for (const k of sides(g)) { p.l('#58a850', [g.hx - 6 * z, k * 2, g.hx - 7.4 * z, k * 7 * z, g.hx - 2.4 * z, k * 10.6 * z, g.hx + 3 * z, k * 9.4 * z], [1, 2.1 * z, 2.7 * z, 2.2 * z], 1.8); p.l('#d8ec98', [g.hx - 6 * z, k * 7.4 * z, g.hx - 2 * z, k * 9.4 * z, g.hx + 2 * z, k * 8.4 * z], 0.8, 0.7, 2.2); snake(g.hx + 4.6 * z, k * 8.6 * z, k * -14, 0.86 * z, { gape: 30 }); } if (g.t === 'axe') { q.coil(p, '#58a850', '#d8ec98', 8, 15, 1.9, 1.1); bell(g.hx, -4.4, g.hx - 5, -5.4, 0.7); } else bell(12, -1.4, 7, -5, 0.8); }
    },
    'กระทิงลาวา'(p, g) {
      rod(p, g, '#4a2c30', '~#d8a040'); const mask = (x, a, z) => { const m = p.at(x, 0, a, z); m.ball('#a82c2c', 0, 0, 3.6, 4, 2.6); m.l('~#d8a040', [2.6, -3.4, 4, 0, 2.6, 3.4], 1, 1, 2.4); for (const s of [1, -1]) { m.d('!#ffd34e', 0.6, s * 1.7, 0.7, 1.1, s * 20, 0.2); m.c('~#d8a040', 3, s * 1, 6.4, s * 3, 0.9, 0.4); } m.l('#fff0d8', [-1.8, -1.8, -2.4, 0, -1.8, 1.8], 0.7, 0.7, 3); };
      // เขาร้อน: โคนดำ ปลายแดงเหลือง
      const horn = (a, r) => { const m = a.length / 2, at = (i, j) => a.slice(i * 2, j * 2 + 2); p.l('#4a3034', at(0, m - 2), [r, r * 0.92, r * 0.76, r * 0.6].slice(0, m - 1), r * 0.8); p.l('!#f0502c', at(m - 2, m - 1), [r * 0.62, 0.15], r * 0.7); p.l('!#ffb03a', [a[0] * 0.5 + a[2] * 0.5, a[1] * 0.5 + a[3] * 0.5, a[2], a[3], a[4] || a[2], a[5] || a[3]], [0.4, 0.8, 0.4], r + 0.3); }, L = len(g), z = g.z;
      if (g.t === 'blade') { horn([g.gx, 0, g.gx + L * 0.3, -2.6 * z, g.gx + L * 0.62, -2.2 * z, g.x1, 3 * z], 2.5 * z + 0.5); for (const s of [1, -1]) p.l('!#f0502c', [g.gx, s * 2 * z, g.gx + 2.4 * z, s * g.gw, g.gx + 6 * z, s * (g.gw + 0.4)], [1.5 * z, 1.2 * z, 0.15], 1.2); mask(g.gx, 0, 0.36 + z * 0.5); }
      else if (g.t === 'pole') { for (const s of [1, -1]) horn([g.hx, s * 2, g.hx + L * 0.24, s * 6 * z, g.hx + L * 0.56, s * 6.4 * z, g.x1 - (s < 0 ? 4 : 0), s * 2.4 * z], 2.2 * z); mask(g.hx + 0.6, 0, z); }
      else if (g.t === 'blunt') { p.ball('#4a3034', g.hx, 0, 5 * z, 5.4 * z, 4.4 * z); p.B = [g.hx, 0, 5 * z, 5.4 * z, 4.4 * z]; for (const s of [1, -1]) { p.d('!#ff7a2a', g.hx - 2 * z, s * 2 * z, 1.4 * z, 0.4 * z, s * 40); horn([g.hx + 1.4 * z, s * 4 * z, g.hx + 1.4 * z, s * 7.4 * z, g.hx + 4 * z, s * 9.4 * z, g.hx + 8 * z, s * 8 * z], 1.9 * z); } p.at(0, 0, 0, 1, { f: 3.4 * z }); const m = p.at(g.hx + 1.4 * z, 0, 0, z * 0.9); m.ball('#a82c2c', 0, 0, 3, 3.6, 5.2); m.B = [0, 0, 3, 3.6, 5.2]; for (const s of [1, -1]) m.d('!#ffd34e', 0.6, s * 1.6, 0.7, 1); m.d('#fff0d8', -1.7, 0, 0.5, 1.6); }
      else { for (const s of sides(g)) { horn([g.hx + 2, s * 1.4, g.hx + 2.4 * z, s * 6 * z, g.hx + 5 * z, s * 10 * z, g.hx + (g.t === 'two' ? 11 : 8) * z, s * 11.4 * z], 2.3 * z); horn([g.hx - 1, s * 1.4, g.hx - 2.4 * z, s * 5.6 * z, g.hx - 6 * z, s * 9 * z, g.hx - 11 * z, s * 9.4 * z], 2.1 * z); } mask(g.hx, g.t === 'axe' ? 0 : 0, z * 0.86); }
      const x = g.t === 'blade' ? g.gx + L * 0.6 : g.hx; for (let i = 0; i < 2; i++) p.ball('!#ff8a3a', x + p.lp(1.8, i / 2) * 7 * z, (i ? 1 : -1) * 6.8 * z + 0.6, 1.7);
    },
    'ราชสีห์ดาวตก'(p, g) {
      rod(p, g, '#6a2a34', '~#e0b450'); const L = len(g), z = g.z, crown = (x, a, k) => { const c = p.at(x, 0, a, k); c.b('~#e8c058', 0, 0, 1.1, 4, 0, 2.4, 0.4); for (const y of [-3.4, 0, 3.4]) c.c('~#e8c058', 0.6, y, y ? 4 : 5, y * 1.25, 1.3, 0.3, 1.8); c.e('#c8303c', 0.2, 0, 0.9, 1.1, 0, 2.8); c.l(INK, [-1, 1.6, 0.4, 2.2, 1.4, 1.6], 0.35, 0.3, 2.8); };
      const mane = (x, y, a, l, i) => p.at(x, y, a).c(i % 2 ? '#d8882c' : '#f0b43c', 0, 0, l, 0, 2 * z + 0.4, 0.2, 1.1);
      const ro = (p.k.time || 0) * 24, six = (x, rx, ry) => W.rep(6, i => { const a = i * 60 + 20 + ro; p.at(x + C(a) * rx, S(a) * ry, i * 40).l(i % 2 ? '!#ffd86a' : '!#fff4c0', [-2.6, 0, 0, 0, 2.6, 0], [0.3, 1.9, 0.3], 1.4); });
      if (g.t === 'blade') { const n = L > 30 ? 5 : L > 16 ? 3 : 2; for (let i = 0; i < n; i++) for (const s of [1, -1]) mane(g.gx + L * (0.14 + 0.62 * i / n), 0, s * (46 - i * 3), (6.6 - i * 0.4) * z + 1, i); p.l('~#f4e4b8', [g.gx, 0, g.gx + L * 0.6, 0, g.x1, 0], [1.5 * z + 0.4, 1.7 * z + 0.4, 0.15], 1.7); crown(g.gx + 0.4, 0, 0.3 + z * 0.62); six(g.gx + L * 0.5, L * 0.42, 6 * z + 2); }
      else if (g.t === 'pole') { for (let i = 0; i < 4; i++) for (const s of [1, -1]) mane(g.hx + 1 + i * 2.4 * z, 0, s * (74 - i * 13), 7 * z, i); p.l('~#f4e4b8', [g.hx, 0, g.hx + L * 0.36, 0, g.x1, 0], [1.6, 2.5 * z, 0.15], 1.8); crown(g.hx, 0, z * 0.94); six(g.hx + L * 0.4, L * 0.5, 9 * z); }
      else if (g.t === 'blunt') { W.rep(9, i => mane(g.hx, 0, i * 40 + 20, 8.4 * z, i)); p.ball('#f4c868', g.hx, 0, 4.6 * z, 4.6 * z, 4 * z); p.B = [g.hx, 0, 4.6 * z, 4.6 * z, 4 * z]; for (const s of [1, -1]) p.d('!#c8303c', g.hx + 0.6 * z, s * 1.8 * z, 0.8 * z, 0.7 * z); p.d('#7a3a2c', g.hx - 0.8 * z, 0, 0.7 * z, 1.1 * z); p.d('#fff4e0', g.hx - 2.2 * z, 0, 0.9 * z, 1.8 * z); crown(g.hx + 4.4 * z, 0, z * 0.7); six(g.hx - 1.4 * z, 7.4 * z, 10 * z); }
      else { for (const s of sides(g)) { for (const [i, a] of [38, 64, 90, 116, 142].entries()) mane(g.hx, 0, s * a, 12.6 * z, i); p.at(g.hx, 0, s * 90).l('~#f4e4b8', [7 * z, -7 * z, 9.4 * z, 0, 7 * z, 7 * z], [0.3, 2.2 * z, 0.3], 1.7); } crown(g.hx + 3.4 * z, 0, z * 0.8); p.ball('#f4c868', g.hx, 0, 2.6 * z, 2.6 * z, 2.4 * z); six(g.hx, 12 * z, 11 * z); }
    }
  };
  for (const set in SET) for (const kind in G) W.bossArt(kind, set, p => SET[set](p, G[kind]));
})();
