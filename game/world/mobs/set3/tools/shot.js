// ถ่ายภาพไว้ตรวจด้วยตา
//   node shot.js poses <โซน 7|8|9> out.jpg [ชื่อ]   ทุกท่าของโซน (มินิบอสมีแถวเลือดต่ำ)
//   node shot.js over out.jpg                      15 ตัว × ง้างกับตีทุกท่า
//   node shot.js mono out.png                      ขาวดำขนาดจอมือถือ กับเงาดำสูง 48 พิกเซล
'use strict';
const fs = require('fs'), { open, FLOOR } = require('./page.js');
const PAGE = async ([mode, zones, only, FLOOR]) => {
  const A = AldriaMobs, cv = document.createElement('canvas'), g = cv.getContext('2d'), sets = []; for (const z of zones) sets.push(await A.load('zone' + z, { scale: 2 }));
  const at = (m, c, v, f, hp) => { m.time = 1.3; m.view = v; m.hp(hp).phase(hp < 0.5 ? 2 : 1); if (c === 'idle' || c === 'walk') { m.play(c); m.st.t = m.st.dur * f; } else if (c === 'hurt') { m.play('hurt'); m.update(0.05); m.fl = 0; } else if (c === 'die') { m.play('die'); m.update(m.st.dur * f); } else if (f < 0) { m.play('windup', { skill: c }); m.st.t = m.st.dur * -f; } else { const mv = A.move(m.D, m.data, c); m.play('attack', { skill: c }); m.update(A.STRIKE + (mv.atk - A.STRIKE) * f); } return m; };
  const floor = (id, x, y, w, h) => { const [a, b] = FLOOR[id]; g.fillStyle = a; g.fillRect(x, y, w, h); g.fillStyle = b; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let i = 0; i < w / 120 + 1; i++) for (let j = 0; j < h / 60 + 1; j++) { const X = x + i * 120 + (j % 2) * 60, Y = y + j * 30; g.beginPath(); g.moveTo(X, Y - 15); g.lineTo(X + 30, Y); g.lineTo(X, Y + 15); g.lineTo(X - 30, Y); g.fill(); } g.restore(); };
  const cells = [], W = 1900; let y = 0;
  if (mode === 'mono') {
    cv.width = 390 * 2; cv.height = 0; const rows = sets.map(s => s.names.map(n => s.make(n))); let H = 0; cv.height = 3 * 200 + 3 * 80; g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    rows.forEach((r, i) => { floor(sets[i].dungeon, 0, H, cv.width, 200); let x = 0; const tw = r.reduce((a, m) => a + m.D.w * m.size * 2, 0), k = Math.min(0.78, 700 / tw); for (const m of r) { const w = m.D.w * m.size * 2 * k + (780 - tw * k) / 5; at(m, 'idle', 1, 0.3, 1).draw(g, x + w / 2, H + 175, k); x += w; } H += 200; }); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, cv.width, H); g.globalCompositeOperation = 'source-over';
    rows.forEach((r, i) => { r.forEach((m, j) => { const c = document.createElement('canvas'); c.width = 156; c.height = 80; const q = c.getContext('2d'), k = 48 / m.h; at(m, 'idle', 1, 0.3, 1); m.elite = false; m.draw(q, 78, 62, k); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#16101a'; q.fillRect(0, 0, 156, 80); g.drawImage(c, j * 156, 600 + i * 80); }); }); return [cv.width, cv.height];
  }
  for (const set of sets) { const y0 = y; for (const n of set.names) { if (only && !n.includes(only)) continue; const d = A.DATA.find(x => x.name === n), D = A.DEFS[n], big = d.kind !== 'normal', B = d.kind === 'miniboss'; if (!D) continue; const S = ['melee', ...d.skills.map(s => s.key)], c = [], nm = k => (A.move(D, d, k).name || 'ตี');
    if (mode === 'poses') { c.push(['idle', 1, 0.3, 'พัก'], ['idle', -1, 0.3, 'หลัง'], ['walk', 1, 0.15, 'เดิน'], ['walk', 1, 0.65, 'เดิน'], ['walk', -1, 0.4, 'เดินหลัง']); for (const s of S) { if (A.move(D, d, s).tele) c.push([s, 1, -0.6, nm(s) + ' ง้าง'], [s, -1, -0.6, 'หลัง'], [s, 1, -0.97, 'สะบัด']); c.push([s, 1, 0.1, 'โดน'], [s, 1, 0.62, 'เก็บมือ'], [s, -1, 0.1, 'โดน หลัง']); } c.push(['hurt', 1, 0.2, 'เจ็บ'], ['die', 1, 0.3, 'ตาย'], ['die', 1, 0.6, 'ตาย']); if (B) for (const q of [['idle', 1, 0.3, 'เลือดต่ำ'], ['idle', -1, 0.3, 'เลือดต่ำ หลัง'], [S[1], 1, -0.6, 'เลือดต่ำ ง้าง'], [S[1], 1, 0.1, 'เลือดต่ำ ตี']]) c.push([...q, 0.2]); }
    else for (const s of S) { if (A.move(D, d, s).tele) c.push([s, 1, -0.7, nm(s) + ' ง้าง']); c.push([s, 1, 0.08, nm(s) + ' ตี']); if (B) { c.push([s, -1, -0.7, 'หลัง']); } else c.push([s, -1, -0.7, 'หลัง ง้าง'], [s, -1, 0.08, 'หลัง ตี']); }
    const w = mode === 'poses' ? (B ? 380 : big ? 270 : 190) : B ? 316 : big ? 237 : 158, h = B ? 330 : big ? 260 : 175; let x = 0; for (const q of c) { if (x + w > W) { x = 0; y += h; } cells.push([set, n, q, x + w / 2, y + h - (big ? 56 : 38), y + h - 8]); x += w; } y += h; } cells.push([set, null, y0, y - y0]); }
  cv.width = W; cv.height = y; for (const c of cells) if (!c[1]) floor(c[0].dungeon, 0, c[2], W, c[3]); g.textAlign = 'center';
  for (const [set, n, q, x, yy, ty] of cells) { if (!n) continue; const m = set.make(n); at(m, q[0], q[1], q[2], q[4] || 1).draw(g, x, yy, m.kind === 'normal' ? 1.12 : 1); g.font = '600 13px "Noto Sans Thai",sans-serif'; g.lineWidth = 3; g.strokeStyle = '#fff'; g.strokeText(q[3], x, ty); g.fillStyle = '#1a1020'; g.fillText(q[3], x, ty); }
  window.CV = cv; return [W, y];
};
(async () => {
  const [mode, a, b, c] = process.argv.slice(2), one = mode === 'poses', out = one ? b : a, S = await open(); const r = await S.p.evaluate(`(async a => { const F = ${PAGE.toString()}; const o = document.createElement('canvas'); const mk = document.createElement.bind(document); let first; document.createElement = t => { const e = mk(t); if (!first && t === 'canvas') first = window.CV = e; return e; }; const r = await F(a); return [r, window.CV.toDataURL(${/png$/.test(out) ? "'image/png'" : "'image/jpeg', 0.92"})]; })(${JSON.stringify([mode, one ? [+a] : [7, 8, 9], c || '', FLOOR])})`);
  fs.writeFileSync(out, Buffer.from(r[1].split(',')[1], 'base64')); console.log(out, r[0].join('x'), S.err.join('\n')); await S.b.close(); process.exit(S.err.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
