#!/usr/bin/env node
// sim_farm.js — ดันฟาร์มเปล่าทั้ง 7 ดันด้วยบอต 14 บิ้ว: เวลา HP ที่เสีย และบอส   seed ตายตัว รันซ้ำได้ตัวเลขเดิม
//   node game/endgame/tools/sim_farm.js              วัดอย่างเดียว เขียน design/endgame/farm_report.md เมื่อใส่ --write
//   node game/endgame/tools/sim_farm.js --fit        เกลาค่าจาก sim_power.js ด้วยผลเล่นจริง (NORM ใน src/balance.js): ฝูงกับบอสของทุกดันกินเวลาและ HP ใกล้กัน
'use strict';
const fs = require('fs'), path = require('path');
if (process.send) {
  const { G, X, hero, farm } = require('./game'); G.botClear = 0.8; G.botSkill = 0.75; G.botReact = 0.25;
  process.on('message', j => { if (!j) process.exit(0); if (j.norm) for (const k in j.norm) X.B.NORM[k] = j.norm[k]; const r = farm(hero(G.D.presets[j.i], 99), j.no, { seed: j.seed, dif: j.dif || 0 }), f = r.f.filter(x => x[0] < 4), b = r.f.filter(x => x[0] === 4).pop(); process.send({ no: j.no, i: j.i, t: r.t, win: r.win, lost: r.lost, ft: f.reduce((a, x) => a + x[1], 0), fk: f.reduce((a, x) => a + x[3], 0), bt: b ? b[1] : 0, bk: b ? b[3] : 0 }); });
  process.send('ready');
} else (async () => {
  const { fork } = require('child_process'), os = require('os'), X = require('../src/rules.js'), save = require('./balance'), med = a => { a = a.slice().sort((x, y) => x - y); const n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; }, mean = L => L.reduce((a, b) => a + b, 0) / L.length;
  // 1 ดัน = 1 โปรเซสใหม่เสมอ ผลจึงไม่ขึ้นกับจำนวนคอร์หรือว่าใครเสร็จก่อน
  const pool = groups => new Promise(res => { let g = 0, live = 0; const out = [], start = () => { while (live < os.cpus().length && g < groups.length) { const L = groups[g++].slice(), c = fork(__filename); live++; c.on('message', m => { if (m !== 'ready') out.push(m); c.send(L.length ? L.shift() : null); }); c.on('exit', () => { live--; if (g < groups.length) start(); else if (!live) res(out); }); } }; start(); });
  const FIT = process.argv.includes('--fit'), N = JSON.parse(JSON.stringify(FIT ? X.B.NORM0 : X.B.NORM)), N0 = X.B.NORM0, GOAL = { bt: 75, fk: 1.4, bk: 0.9 }, clamp = (v, a, b) => Math.max(a, Math.min(b, v)); let T; const BEST = {};
  for (let pass = 0; pass < (FIT ? 6 : 1); pass++) {
    const jobs = []; for (let no = 1; no <= 7; no++) for (let i = 0; i < 14; i++) for (let s = 0; s < (FIT ? 1 : 2); s++) (jobs[no - 1] = jobs[no - 1] || []).push({ no, i, seed: 40 + i + s * 50, norm: N }); const R = (await pool(jobs)).sort((a, b) => a.no - b.no || a.i - b.i || a.t - b.t); T = {};
    for (let no = 1; no <= 7; no++) { const L = R.filter(r => r.no === no); T[no] = { min: mean(L.map(r => r.t)) / 60, lo: Math.min(...L.map(r => r.t)) / 60, hi: Math.max(...L.map(r => r.t)) / 60, win: L.filter(r => r.win).length, n: L.length, lost: mean(L.map(r => r.lost)), ft: med(L.map(r => r.ft)), fk: med(L.map(r => r.fk)), bt: med(L.map(r => r.bt)), bk: med(L.map(r => r.bk)) }; const t = T[no];
      console.log(pass, no, t.min.toFixed(1) + 'น.', t.lo.toFixed(1) + '–' + t.hi.toFixed(1), 'ผ่าน ' + t.win + '/' + t.n, 'แพ้ ' + t.lost.toFixed(2), 'ชั้น', Math.round(t.ft) + 'วิ', t.fk.toFixed(2), 'บอส', Math.round(t.bt) + 'วิ', t.bk.toFixed(2));
      if (FIT) { const L2 = (v, g) => Math.abs(Math.log(Math.max(0.1, v) / g)), sc = L2(t.bt, GOAL.bt) + 0.3 * L2(t.fk, GOAL.fk) + 4 * t.lost; if (!BEST[no] || sc < BEST[no].sc) BEST[no] = { sc, n: JSON.parse(JSON.stringify(N[no])) }; }      // เก็บรอบที่ลงตัวสุดของแต่ละดัน แพ้น้อยสำคัญสุด
      if (FIT && pass < 5) { const g = (v, t2, a) => clamp(Math.pow(t2 / Math.max(0.05, v), a), 0.7, 1.4), r3 = v => Math.round(v * 1000) / 1000; N[no].boss = [r3(N[no].boss[0] * g(t.bt, GOAL.bt, 0.8)), r3(clamp(N[no].boss[1] * (t.lost > 0.1 ? 0.85 : g(t.bk, GOAL.bk, 0.5)), 0.5, N0[no].boss[1]))]; for (const k of ['normal', 'elite', 'miniboss']) N[no][k] = [N[no][k][0], r3(clamp(N[no][k][1] * g(t.fk, GOAL.fk, 0.5), 0.4, 5))]; } }
  }
  if (FIT) save({ NORM: Object.fromEntries(Object.entries(BEST).map(([no, b]) => [no, b.n])) });
  if (process.argv.includes('--write')) fs.writeFileSync(path.join(__dirname, '../../../design/endgame/farm_report.md'), `# ดันฟาร์มเปล่า: เวลาและความยาก

สร้างจาก \`node game/endgame/tools/sim_farm.js --write\` บอตเล่นเกมจริง 14 บิ้ว Lv 99 ของทั่วไป ความยากปกติ ไม่มีกุญแจ ไม่มีเรื่องประจำรอบ เก็บ 80% ของฝูง เห็นวงเตือน 3 ใน 4 วงและขยับช้าไป 0.25 วิ บิ้วละ 2 รอบต่อดัน seed ตายตัว

| ดัน | นาทีต่อรอบ | เร็วสุด–ช้าสุด | ผ่าน | แพ้ต่อรอบ | HP ที่เสีย 2 ชั้น (หลอด) | สู้บอส | HP ที่เสียกับบอส |
|---|---|---|---|---|---|---|---|
${Object.entries(T).map(([no, t]) => `| ${no} ${X.D.SIN[no]} | ${t.min.toFixed(1)} | ${t.lo.toFixed(1)}–${t.hi.toFixed(1)} | ${t.win}/${t.n} | ${t.lost.toFixed(2)} | ${t.fk.toFixed(1)} | ${Math.round(t.bt)} วิ | ${t.bk.toFixed(1)} |`).join('\n')}

HP กับเวลาบอสเป็นค่ากลางของบิ้ว บิ้วที่ช้าสุดคือสายที่ดาเมจฝูงต่ำ ของจากดันทำให้เร็วขึ้นราว 1.4 เท่าหลังลง 10–30 รอบ
`);
})();
