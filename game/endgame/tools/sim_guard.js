#!/usr/bin/env node
// sim_guard.js — บอสผู้เฝ้าหลุม 3 ตัวกับบิ้ว 14 แบบ: เวลาฆ่า HP ที่เสีย อัตราชนะ   seed ตายตัว รันซ้ำได้ตัวเลขเดิม
//   node game/endgame/tools/sim_guard.js [--fit] [--write]     --fit ปรับ HP กับดาเมจของแต่ละตัว (GUARD ใน src/balance.js) ให้ค่ากลางฆ่าใน 90 วิที่ระดับ 1
'use strict';
const fs = require('fs'), path = require('path'), { G, X, hero } = require('./game'), save = require('./balance'), P = G.D.presets; G.botSkill = 0.75; G.botReact = 0.25;
const med = a => { a = a.slice().sort((x, y) => x - y); const n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; }, stars = +(process.argv[process.argv.indexOf('--stars') + 1] || 0) || 0;
function duel(i, name, tier, k, seed) {
  const pl = G.pl = hero(P[i], 99), run = G.run = Object.assign(G.testRun(1, { seed }), { pit: tier, dif: G.pitDif(tier), hpCarry: 1 }); let s = 0; while (X.guardian(tier, s).name !== name) s++; const g = X.guardian(tier, s); g.def = Object.assign({}, g.def, { hp_k: k[0], dmg_k: k[1] }); run.guard = g; run.pitGame = new window.AldriaMaps.MeteorPit({ seed, tier }); run.pitGame.points = run.pitGame.goal;
  const r = G.playFloor(run, 1, { max: 400 }); return { win: r.win, t: r.t, taken: r.taken, by: r.by, last: r.last, prize: !!run.prize };
}
const K = {}, NAMES = X.D.GUARDS.map(g => g.name); for (const n of NAMES) K[n] = ((!process.argv.includes('--fit') && X.B.GUARD[n]) || [0.75, 0.8]).slice();
const round = (n, tier, seeds) => { const L = []; for (let i = 0; i < 14; i++) for (let s = 0; s < seeds; s++) L.push(duel(i, n, tier, K[n], 11 + s * 7 + i)); return { win: L.filter(r => r.win).length, n: L.length, t: med(L.map(r => r.t)), taken: med(L.map(r => r.taken)), L }; };
if (process.argv.includes('--fit')) { for (const n of NAMES) for (let p = 0; p < 5; p++) { const r = round(n, 1, 1), c = (v, a, b) => Math.max(a, Math.min(b, v)); K[n] = [+(K[n][0] * c(90 / r.t, 0.7, 1.4)).toFixed(3), +c(K[n][1] * c(Math.sqrt(1.1 / Math.max(0.05, r.taken)), 0.8, 1.25) * (r.win < 13 ? 0.9 : 1), 0.4, 1).toFixed(3)]; } save({ GUARD: K }); }
const rows = []; for (const n of NAMES) for (const tier of [1, 20, 50]) { const r = round(n, tier, 2), by = {}; for (const x of r.L) for (const k in x.by) by[k] = (by[k] || 0) + x.by[k]; rows.push([n, tier, r]); console.log(n, 'ระดับ', tier, 'ชนะ', r.win + '/' + r.n, Math.round(r.t) + 'วิ', 'เสีย', r.taken.toFixed(2), Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k.replace(n + ' · ', '') + ' ' + (v / r.n).toFixed(2)).join(', '), r.L.filter(x => !x.win).map(x => x.last || 'หมดเวลา').slice(0, 3).join(' / ')); }
console.log(JSON.stringify(K));
if (process.argv.includes('--write')) fs.writeFileSync(path.join(__dirname, '../../../design/endgame/guards_report.md'), `# บอสผู้เฝ้าหลุมดาวตก: ผลจำลอง

สร้างจาก \`node game/endgame/tools/sim_guard.js --write\` บอตเล่นเกมจริงแบบคนทั่วไป (เห็นวงเตือน 3 ใน 4 วง ขยับช้าไป 0.25 วิ) 14 บิ้ว Lv 99 ของทั่วไป ยังไม่ตีบวก ไม่มีดาวบาป บิ้วละ 2 ครั้ง seed ตายตัว

| ผู้เฝ้า | ระดับหลุม | กลไก | ชนะ | เวลา (ค่ากลาง) | HP ที่เสีย (หลอด) |
|---|---|---|---|---|---|
${rows.map(([n, t, r]) => `| ${n} | ${t} | ${1 + (t >= 20) + (t >= 50)} | ${r.win}/${r.n} | ${Math.round(r.t)} วิ | ${r.taken.toFixed(1)} |`).join('\n')}

ระดับ 20 กับ 50 ตั้งใจให้ต้องมีของจากดันฟาร์มก่อน แถวพวกนี้วัดด้วยของทั่วไป จึงแพ้บ่อยขึ้น
`);
