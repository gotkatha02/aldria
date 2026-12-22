// notes/70/lab.js — ดูท่าให้ละเอียดกว่า holds.js show   ใช้คีย์จาก src/keys_near.js ตัวจริง
//   node game/heroline/notes/70/lab.js hold <อาวุธ> <ไฟล์>        ถือ 5 ทิศ เดิน วิ่ง ร่าย ค้างร่าย ภาพใหญ่ และแถวล่างเป็นเงาดำสูง 90 พิกเซล
//   node game/heroline/notes/70/lab.js flow <อาวุธ> <ไฟล์> [ทิศ,ทิศ]   คอมโบ 1-3 ไล่ 10 จังหวะ (ค่าเริ่มทิศ 1,2)  เติม old ท้ายสุด = ท่าเดิม
//   node game/heroline/notes/70/lab.js link <อาวุธ> <ไฟล์> [ทิศ]   คอมโบ 1 ต่อ 2 ต่อ 3 เล่นต่อกันเหมือนกดรัว ไล่ 30 จังหวะ
//   node game/heroline/notes/70/lab.js grid <อาวุธ> <แบบ.js> <ไฟล์>   ลองหลายแบบในภาพเดียว   แบบ.js: module.exports = { S, cells: [[ท่า, จังหวะ, ทิศ], ...], list: { ชื่อ: คีย์ } }  (คีย์แต่ละแบบทับบนคีย์ปัจจุบัน)
const { run, save } = require('../../tools/lib.js'), path = require('path'), [mode, id, ...rest] = process.argv.slice(2), old = rest.includes('old'), arg = rest.filter(a => a !== 'old');
const page = async ({ mode, id, old, dirs, spec }) => {
  const L = AldriaHeroLine, H = AldriaHeroes, HIT = (h, c) => { const T = h.natural(c), e = h.hitTimes(c)[0]; return e ? Math.min(0.99, (e.t + 0.012) / T) : 0.5; }; L.OLDKEYS = old; let uid = 0;
  const hero = K => { const h = L.create({ sin: 'โทสะ', weapon: id }); if (K) { h.w = H.rework(H.weapon(id), K); h.w.kit = K; h.key += '#' + (++uid); } h.blink = 99; h.noShadow = true; return h; };
  // เล่นจนถึงจังหวะ u แล้ววาดลง g ที่ (x, y) = เท้า
  const put = (g, h, clip, u, n, x, y, S, dark) => {
    h.face(Math.PI / 2 - n * Math.PI / 4, true); const go = /combo|cast/.test(clip); if (go) { h.play('ready'); for (let k = 0; k < 12; k++) h.update(0.03); } const T = h.play(clip); h.mixing = null;
    if (go) { let t = 0; while (t < T * u - 1e-6) { const q = Math.min(1 / 120, T * u - t); h.update(q); t += q; } } else { if (/walk|run|ready|channel/.test(clip)) { h.combat = 9; h.armed = true; h.grab = 1; } h.update(0.001); h.clip.t = u * h.clip.T; } h.mixing = null; h.blink = 99;
    if (!dark) { g.fillStyle = 'rgba(38,24,50,.2)'; g.beginPath(); g.ellipse(x + 4 * S, y + 1.4 * S, 26 * S, 10 * S, 0, 0, 7); g.fill(); h.draw(g, x, y, S); return; }
    const c = document.createElement('canvas'); c.width = c.height = 320; const q = c.getContext('2d'), tr = h.trail; h.trail = false; h.draw(q, 160, 230, S); h.trail = tr; q.globalCompositeOperation = 'source-in'; q.fillStyle = '#1c1226'; q.fillRect(0, 0, 320, 320); g.drawImage(c, x - 160, y - 230);
  };
  const paper = (w, h, dark) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = dark ? '#d9e4cf' : '#93c55f'; g.fillRect(0, 0, w, h); g.font = '600 12px Loma,"Noto Sans Thai",sans-serif'; return [c, g]; }, tag = (g, t, x, y) => { g.fillStyle = '#2a1836'; g.fillText(t, x + 4, y + 13); };
  if (mode === 'hold') {
    const h = hero(), R = [[['ready', 0.1, 0], ['ready', 0.1, 1], ['ready', 0.1, 2], ['ready', 0.1, 3], ['ready', 0.1, 4], ['ready', 0.55, 1], ['idle', 0.1, 1], ['idle', 0.1, 3]], [['walk', 0.06, 1], ['walk', 0.56, 1], ['walk', 0.3, 0], ['walk', 0.3, 2], ['run', 0.06, 1], ['run', 0.56, 1], ['run', 0.3, 0], ['run', 0.3, 2]], [['cast', 0.2, 1], ['cast', HIT(h, 'cast') + 0.04, 1], ['cast', HIT(h, 'cast') + 0.04, 0], ['cast', HIT(h, 'cast') + 0.04, 2], ['cast', HIT(h, 'cast') + 0.04, 3], ['channel', 0.3, 0], ['channel', 0.3, 1], ['channel', 0.3, 2]]], W = 238, HH = 264, SH = 128, [c, g] = paper(W * 8, HH * 3 + SH * 2); R.forEach((r, j) => r.forEach(([a, u, n], i) => { put(g, h, a, u, n, i * W + W / 2, j * HH + HH - 34, 1.7); tag(g, a + ' ' + u.toFixed(2) + ' ทิศ ' + n, i * W, j * HH); }));
    g.fillStyle = '#d9e4cf'; g.fillRect(0, HH * 3, W * 8, SH * 2); const D = []; for (const n of [0, 1, 2, 3, 4]) D.push(['ready', 0.1, n]); D.push(['walk', 0.3, 1], ['run', 0.3, 1], ['run', 0.3, 2], ['cast', HIT(h, 'cast') + 0.04, 1], ['cast', HIT(h, 'cast') + 0.04, 2]); for (const k of [1, 2, 3]) { const n = 'combo' + k, K = h.keys(n); let t = 0; for (const q of K) { if (q.s || q.ls || q.fx) break; t += q.t; } for (const d of [1, 2]) D.push([n, t / h.natural(n) * 0.98, d], [n, HIT(h, n), d]); }
    D.forEach(([a, u, n], i) => { const X = (i % 12) * (W * 8 / 12), Y = HH * 3 + (i / 12 | 0) * SH; put(g, h, a, u, n, X + W * 8 / 24, Y + SH - 14, 0.72, true); tag(g, a + ' ' + n, X, Y); }); return c.toDataURL();
  }
  if (mode === 'flow') { const h = hero(), W = 190, HH = 208, [c, g] = paper(W * 10, HH * 3 * dirs.length); [1, 2, 3].forEach((k, a) => dirs.forEach((n, b) => { for (let i = 0; i < 10; i++) { const u = (i + 0.5) / 10, Y = (a * dirs.length + b) * HH; put(g, h, 'combo' + k, u, n, i * W + W / 2, Y + HH - 30, 1.36); tag(g, `combo${k} ${u.toFixed(2)} ทิศ ${n}`, i * W, Y); } })); return c.toDataURL(); }
  if (mode === 'link') {
    const h = hero(), n = dirs[0], W = 190, HH = 208, [c, g] = paper(W * 10, HH * 3); h.face(Math.PI / 2 - n * Math.PI / 4, true); h.play('ready'); for (let k = 0; k < 12; k++) h.update(0.03); let k = 1; h.play('combo1'); h.on('end', () => { if (k < 3) h.play('combo' + (++k)); }); const all = [1, 2, 3].reduce((s, i) => s + h.natural('combo' + i), 0), dt = 1 / 120, N = Math.round(all / dt), at = new Set(Array.from({ length: 30 }, (_, i) => Math.round((i + 0.5) / 30 * N))); let j = 0;
    for (let i = 0; i <= N && j < 30; i++) { if (at.has(i)) { const X = (j % 10) * W + W / 2, Y = (j / 10 | 0) * HH + HH - 30; g.fillStyle = 'rgba(38,24,50,.2)'; g.beginPath(); g.ellipse(X + 5, Y + 2, 35, 13, 0, 0, 7); g.fill(); h.draw(g, X, Y, 1.36); tag(g, h.clip.name + ' ' + (h.clip.t / h.clip.T).toFixed(2), (j % 10) * W, (j / 10 | 0) * HH); j++; } h.update(dt); h.blink = 99; } return c.toDataURL();
  }
  if (mode === 'grid') { const names = Object.keys(spec.list), S = spec.S || 1.5, W = Math.round(140 * S), HH = Math.round(152 * S), base = L.KEYS[id] || {}, [c, g] = paper(W * spec.cells.length, HH * names.length); names.forEach((q, j) => { const h = hero(Object.assign({}, base, spec.list[q])); spec.cells.forEach(([a, u, n], i) => { put(g, h, a, u, n, i * W + W / 2, j * HH + HH - 22 * S, S); if (!i) tag(g, q, 0, j * HH); if (!j) tag(g, a + ' ' + n, i * W + W * 0.5, 0); }); }); return c.toDataURL(); }
};
(async () => {
  const out = mode === 'grid' ? arg[1] : arg[0], dirs = mode === 'link' ? [+(arg[1] || 1)] : (arg[1] || '1,2').split(',').map(Number), spec = mode === 'grid' ? require(path.resolve(arg[0])) : null;
  if (!/^(hold|flow|link|grid)$/.test(mode || '') || !out) { console.log(require('fs').readFileSync(__filename, 'utf8').split('\n').slice(0, 5).join('\n')); process.exit(1); }
  save(out, await run([], page, { mode, id, old, dirs, spec }));
})();
