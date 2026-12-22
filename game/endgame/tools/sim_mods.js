#!/usr/bin/env node
// sim_mods.js — ม็อดแต่ละอันทำให้รอบยากขึ้นเท่าไร แล้วตั้งรางวัลให้คุ้มเท่ากัน   บอตเล่นเกมจริง 14 บิ้ว seed ตายตัว รันซ้ำได้ตัวเลขเดิม
//   node game/endgame/tools/sim_mods.js [--write] [--seeds 2] [--only id,id]      ราว 12 นาทีบน 2 คอร์
// แรงที่ใช้ = เวลาต่อรอบเทียบรอบเปล่า × (1 + 0.04 × HP ที่เสียเพิ่ม (หลอด) + 0.5 × จำนวนครั้งที่แพ้เพิ่มต่อรอบ)     รางวัล = แรงที่ใช้ − 1 (ต่ำสุด 5%)
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { fork } = require('child_process'), arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]; };
if (process.send) {
  const { G, X, hero, farm } = require('./game'); X.B.REWARD = {};      // ผลวัดต้องไม่ขึ้นกับรางวัลที่ตั้งไว้ครั้งก่อน (ของที่ตกทำให้เดินเก็บนานขึ้น)
  G.botClear = 0.8; G.botSkill = 0.75; G.botReact = 0.25; const P = G.D.presets;
  process.on('message', j => { if (!j) process.exit(0); const p = P[j.i], r = farm(hero(p, 99), j.no, { seed: j.seed, mods: j.mods, twists: j.twists || [], relics: j.relics || [], dif: j.dif || 0 }); process.send(Object.assign(j, { t: r.t, taken: r.taken, lost: r.lost, win: r.win, f: r.f.filter(x => !x[2]).map(x => x[0] + ':' + x[4]) })); });
  process.send('ready');
} else main();
// 1 กลุ่มงาน (1 ม็อด) = 1 โปรเซสใหม่เสมอ ผลจึงไม่ขึ้นกับจำนวนคอร์หรือว่าใครเสร็จก่อน
function pool(groups, done) { return new Promise(res => { let g = 0, live = 0; const out = [], start = () => { while (live < Math.max(1, os.cpus().length) && g < groups.length) { const L = groups[g++].slice(), c = fork(__filename, process.argv.slice(2)); live++; c.on('message', m => { if (m !== 'ready') out.push(m); if (L.length) c.send(L.shift()); else c.send(null); }); c.on('exit', () => { live--; if (done) done(out.length); if (g < groups.length) start(); else if (!live) res(out); }); } }; start(); }); }
async function main() {
  const X = require('../src/rules.js'), save = require('./balance'), SEEDS = +(arg('--seeds') || 2), only = arg('--only'), M = X.MODS.filter(m => !only || only.split(',').includes(m.id)), mean = L => L.reduce((a, b) => a + b, 0) / L.length, jobs = [[]];
  // บิ้ว i เล่นดันต่างกันไปตาม seed ทุกม็อดใช้คู่บิ้ว-ดัน-seed ชุดเดียวกัน จึงเทียบกันได้ตรงๆ
  for (const m of [null, ...M]) for (let i = 0; i < 14; i++) for (let s = 0; s < SEEDS; s++) (jobs[jobs.length - 1].length < 14 * SEEDS ? jobs[jobs.length - 1] : (jobs.push([]), jobs[jobs.length - 1])).push({ mod: m ? m.id : '', mods: m ? [m.id] : [], i, no: 1 + (i + s * 3) % 7, seed: 100 + i * 10 + s });
  const R = (await pool(jobs, n => console.error(n + '/' + jobs.length * 14 * SEEDS))).sort((a, b) => a.i - b.i || a.seed - b.seed), by = {}; for (const r of R) (by[r.mod] = by[r.mod] || []).push(r); const b = by[''], K = r => r.i + '|' + r.seed, B = new Map(b.map(r => [K(r), r]));
  const row = id => { const L = by[id]; return { T: mean(L.map(r => r.t / B.get(K(r)).t)), dt: mean(L.map(r => Math.max(-6, Math.min(6, r.taken - B.get(K(r)).taken)))), dl: mean(L.map(r => r.lost - B.get(K(r)).lost)), win: new Set(L.filter(r => r.win).map(r => r.i)).size, all: L.filter(r => r.win).length, n: L.length, min: mean(L.map(r => r.t)) / 60, fail: L.filter(r => !r.win).map(r => 'บิ้ว ' + r.i + ' ดัน ' + r.no + ' ' + r.f.join(',')) }; };
  const b0 = row(''), out = {}, REWARD = {}; for (const m of M) { const r = out[m.id] = row(m.id); r.E = r.T * Math.max(0.9, 1 + 0.04 * r.dt + 0.5 * r.dl); REWARD[m.id] = Math.max(0.05, Math.round((r.E - 1) * 100) / 100); r.k = (1 + REWARD[m.id]) / r.E; }
  console.log(`รอบเปล่า ${b0.min.toFixed(1)} นาที เสีย HP ${mean(b.map(r => r.taken)).toFixed(1)} หลอด แพ้ ${mean(b.map(r => r.lost)).toFixed(2)} ผ่าน ${b0.all}/${b0.n}`, 'รายดัน', [1, 2, 3, 4, 5, 6, 7].map(d => { const L = b.filter(r => r.no === d); return d + ': ' + (mean(L.map(r => r.t)) / 60).toFixed(1) + 'น. ' + mean(L.map(r => r.taken)).toFixed(1); }).join(' | '));
  for (const m of M) { const r = out[m.id]; console.log(m.c, m.id.padEnd(9), 'เวลา ×' + r.T.toFixed(2), 'HP +' + r.dt.toFixed(2), 'แพ้ +' + r.dl.toFixed(2), 'แรง ' + r.E.toFixed(2), 'รางวัล ' + Math.round(REWARD[m.id] * 100) + '%', 'ผ่าน ' + r.win + '/14 บิ้ว', r.all + '/' + r.n, r.fail.join(' ; ')); }
  if (process.argv.includes('--write') && !only) {
    save({ REWARD }); const C = X.D.CLASS, L = M.slice().sort((a, c) => a.c - c.c || REWARD[a.id] - REWARD[c.id]);
    fs.writeFileSync(path.join(__dirname, '../../../design/endgame/mods_report.md'), `# ม็อดดันฝันร้าย: ยากขึ้นเท่าไร ได้เพิ่มเท่าไร

สร้างจาก \`node game/endgame/tools/sim_mods.js --write\` บอตเล่นเกมจริงด้วยบิ้วตัวอย่าง 14 แบบ Lv 99 ของทั่วไป ความยากปกติ ม็อดละ ${b0.n} รอบ seed ตายตัว รันซ้ำได้ตัวเลขเดิม

รอบเปล่าใช้ ${b0.min.toFixed(1)} นาที เสีย HP รวม ${mean(b.map(r => r.taken)).toFixed(1)} หลอด ผ่าน ${b0.all}/${b0.n} รอบ (แพ้บอสแล้วลองใหม่ได้ 1 ครั้ง)

แรงที่ใช้ = เวลาเทียบรอบเปล่า × (1 + 0.04 × HP ที่เสียเพิ่ม + 0.5 × แพ้เพิ่ม) รางวัลตั้งให้เท่ากับแรงที่ใช้ ช่องสุดท้ายคือรางวัล ÷ แรง ใกล้ 1.00 = คุ้มเท่ากันหมด

| ระดับ | ม็อด | ผล | เวลา | HP ที่เสียเพิ่ม (หลอด) | แพ้เพิ่ม | แรงที่ใช้ | รางวัล | บิ้วที่ผ่าน | รางวัล ÷ แรง |
|---|---|---|---|---|---|---|---|---|---|
${L.map(m => { const r = out[m.id]; return `| ${C[m.c]} | ${m.name} | ${m.text} | ×${r.T.toFixed(2)} | ${r.dt >= 0 ? '+' : ''}${r.dt.toFixed(1)} | ${r.dl >= 0 ? '+' : ''}${r.dl.toFixed(2)} | ×${r.E.toFixed(2)} | +${Math.round(REWARD[m.id] * 100)}% | ${r.win}/14 | ${r.k.toFixed(2)} |`; }).join('\n')}

บอตเล่นแบบคนทั่วไป: เห็นวงเตือน 3 ใน 4 วง และขยับช้าไป 0.25 วิ แต่ไม่มีปัญหากับหมอกหรือความมืด คนเล่นจะรู้สึกว่าม็อดที่บังตายากกว่าตัวเลขนี้
`);
  }
}
