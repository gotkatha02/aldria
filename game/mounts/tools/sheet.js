// sheet.js: แผ่นภาพตรวจงาน วาดด้วยตัววาดสำรองใน node ไม่ต้องเปิดเบราว์เซอร์
//   node game/mounts/tools/sheet.js <id,id | all> <ไฟล์.png> [แบบ: dirs run walk idle bare weapons outfits black back] [สเกล 3]
const path = require('path'); let sharp; try { sharp = require('sharp'); } catch (e) { sharp = require('/opt/npm-tools/node_modules/sharp'); } const X = require('../src'), H = globalThis.AldriaHeroes, TAU = Math.PI * 2;
const [who, out, mode = 'dirs', K = '3', extra] = process.argv.slice(2), ids = who === 'all' ? X.DATA.map(d => d.id).filter(i => X.ART[i]) : who.split(','), k = +K, BG = [142, 178, 108];
const cells = [], add = (row, label, M, pal) => cells.push({ row, label, r: H.raster(M, pal, k, [0, 0, 0, 0]) });
const SINS = Object.keys(H.SINS), hero = (i, o) => { const h = H.create(Object.assign({ sin: SINS[i % 7] }, o)); h.trail = false; return h; }, settle = (h, d, v, n, m) => { h.face(d, true); if (m) m.ride(h, { now: true }); h.play(v > 5 ? (v > 150 ? 'run' : 'walk') : 'idle', v > 5 ? { speed: v } : {}); for (let i = 0; i < n; i++) h.update(1 / 60, Math.cos(d) * v, Math.sin(d) * v); };
ids.forEach((id, ri) => {
  if (mode === 'bare') { for (let a = 0; a < 8; a++) { const m = X.make(id, { seed: 1, dir: a / 8 * TAU }); for (let i = 0; i < 20; i++) m.update(1 / 60, 0, 0); add(ri, id, m.build(), m.pal.pal); } return; }
  const v = mode === 'run' || mode === 'gait' ? 400 : mode === 'walk' ? 110 : 0;
  if (mode === 'gait' || mode === 'walkgait') { const h = hero(ri), m = X.make(id, { seed: 1 }), d = extra ? +extra : 0.35, V = mode === 'gait' ? 400 : 110; settle(h, d, V, 60, m); for (let i = 0; i < 8; i++) { m.ph = i / 8; add(ri, 'ph' + i, h.build(h.pose()), h.pal); m.ph = i / 8; h.P = h.raw(h.clip, h.clip.t); h.out = h.over(h.P); cells[cells.length - 1].r = H.raster(h.build(h.pose()), h.pal, k, [0, 0, 0, 0]); } return; }
  if (mode === 'weapons') { H.DATA.weapons.forEach((w, i) => { const h = hero(i, { weapon: w.id }), m = X.make(id, { seed: 1 }); settle(h, extra ? +extra : [0.4, 2.6, 4.2, 5.4][i % 4], 0, 30, m); add(Math.floor(i / 8), w.th, h.build(h.pose()), h.pal); }); return; }
  if (mode === 'outfits') { const G = require('../../gear/src'); let i = 0; for (const [n, q] of Object.entries(G.SETS)) { if (i >= 24) break; const h = hero(i, {}), m = X.make(id, { seed: 1 }); G.wear(h, { helmet: n, top: n, bottom: n }); settle(h, [0.4, 2.6, 4.2, 5.4][i % 4], i % 2 ? 380 : 0, 30, m); add(Math.floor(i / 8), n, h.build(h.pose()), h.pal); i++; } return; }
  if (mode === 'tack') { X.TACK.forEach((t, i) => { const h = hero(ri), m = X.make(id, { seed: 1, tack: t.id }); settle(h, 0.5, 0, 20, m); add(ri, t.name, h.build(h.pose()), h.pal); }); return; }
  if (mode === 'hop') { const h = hero(ri), m = X.make(id, { seed: 1 }); settle(h, 0.5, 0, 10); m.ride(h); for (let i = 0; i < 8; i++) { for (let j = 0; j < 4; j++) h.update(1 / 60, 0, 0); add(ri, i, h.build(h.pose()), h.pal); } return; }
  const n = mode === 'pair' ? 2 : 8; for (let a = 0; a < n; a++) { const h = hero(ri), m = X.make(id, { seed: 1 + a * 0.4 }), d = mode === 'pair' ? [0.6, 3.9][a] : a / 8 * TAU; settle(h, d, v, 40 + a * 3, m); add(ri, id, h.build(h.pose()), h.pal); }
});
(async () => {
  const rows = []; for (const c of cells) (rows[c.row] = rows[c.row] || []).push(c); const L = Math.max(...cells.map(c => -c.r.x)) + 6, R = Math.max(...cells.map(c => c.r.x + c.r.w)) + 6, W = L + R; let y = 0; const comp = [], n = Math.max(...rows.filter(Boolean).map(r => r.length));
  for (const r of rows) { if (!r) continue; const U = Math.max(...r.map(c => -c.r.y)) + 8, D = Math.max(...r.map(c => c.r.y + c.r.h), 0) + 10; r.forEach((c, i) => { const d = Buffer.from(c.r.data); if (mode === 'black') for (let j = 0; j < d.length; j += 4) d[j] = d[j + 1] = d[j + 2] = 20; comp.push({ input: d, raw: { width: c.r.w, height: c.r.h, channels: 4 }, left: i * W + L + c.r.x, top: y + U + c.r.y }); }); y += U + D; }
  await sharp({ create: { width: W * n, height: y, channels: 3, background: { r: BG[0], g: BG[1], b: BG[2] } } }).composite(comp).png().toFile(out); console.log(out, W * n + 'x' + y, 'รูปทรงมากสุด', Math.max(...cells.map(c => c.n || 0)));
})();
