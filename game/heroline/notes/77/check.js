// check.js — วัดท่าตามสกิลใน node: บังหน้ากี่ % มือกระโดดไหม เวลาตรงไหม   node game/heroline/notes/77/check.js [อาวุธ,อาวุธ]
const M = require('../../tools/measure.js'), { L, H } = M, ids = process.argv[2] ? process.argv[2].split(',') : H.DATA.weapons.map(w => w.id), bad = [], tot = {}; let n = 0;
for (const w of ids) for (const id of Object.keys(L.ACTS)) {
  const h = M.hero(w), A = L.act(H, h.w, id); if (!A) { bad.push([999, w, id, 'ไม่มีท่า']); continue; } const c = { name: 'cast:' + id, act: id, track: A.track, T: A.T, N: A.T, calm: A.calm, t: 0 }, F = []; let jump = 0, p = null;
  for (let i = 0; i <= 24; i++) { const P = L.poseOf(H, h, c, i / 24, true), q = [...P.ra[0][2], ...P.ra[1][2]]; if (q.some(v => v !== v)) bad.push([999, w, id, 'NaN ที่ ' + i]); if (p) jump = Math.max(jump, Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), Math.hypot(q[3] - p[3], q[4] - p[4], q[5] - p[5])); p = q; }
  for (const u of [A.hit / A.T + 0.06, A.hit / A.T + 0.3]) for (const d of [0, 1, 2]) { const v = h.view('cast', d), P = L.poseOf(H, h, c, Math.min(0.95, u), true); if (Math.cos(v.y + P.turn) < 0.2) continue; const f = M.frame(h, P, v.y, 0); F.push(Math.round(Math.max(f.face, f.arm))); }
  n++; const m = Math.max(0, ...F); (tot[id] = tot[id] || []).push(m); if (m > 45) bad.push([m, w, id, F.join(' ')]);
}
bad.sort((a, b) => b[0] - a[0]); console.log(n + ' ท่า  บังหน้าเกิน 45%: ' + bad.length); for (const b of bad.slice(0, +process.argv[3] || 60)) console.log(b.join('  ')); console.log(Object.entries(tot).map(([k, v]) => k + ' ' + Math.round(v.reduce((a, b) => a + b, 0) / v.length)).join(' · '));
