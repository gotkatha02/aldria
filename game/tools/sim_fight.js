#!/usr/bin/env node
// sim_fight.js — seeded test fights with the game's own code: the five ninja kits against every sin's recommended
// build at the same level and gear level. One target 60 s, three waves of monsters, and the dungeon boss.
// usage: node game/tools/sim_fight.js [--n 1000] [--json out.json] [--levels 14,45,84] [--all]      same seeds, same result
//        --sins    every kit on every sin; writes design/ninja/live.json, from which make_ninja.js names the best sins
//        --builds f.json   the builds of a file instead (sim_mix.js), against the average of those marked `ref`
'use strict';
const G = require('./sim_core.js'), fs = require('fs');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const TOTAL = +arg('n', 1000), LEVELS = arg('levels', '14,28,45,62,84,99').split(',').map(Number);
const HUMAN = { bot: true, skill: 0.6, react: 0.35 };                 // reacts late and misses four warnings in ten

const single = (pl, st, seed) => {
  const W = G.simWorld(pl, { seed, stats: st }), p = W.player, L = pl.level;
  const d = G.spawnMon(W, 'หุ่นไล่กาคาวบอย', L, { x: p.x + 100, z: p.z, kind: 'elite' });
  Object.assign(d, { hp: 1e15, maxHp: 1e15, speed: 0, skills: [], atkT: 1e9, mon: null, heavy: true });
  G.simRun(W, 60); return { v: W.dealt / 60, W };
};
const waves = (pl, st, seed) => {
  const W = G.simWorld(pl, { seed, stats: st }), p = W.player, mons = G.MON.monsters.filter(m => m.dungeon === W.dungeon && m.kind === 'normal'); let k = 0;
  const wave = () => { k++; for (let i = 0; i < 9; i++) { const m = mons[i % mons.length], s = i % 2 ? 1 : -1; G.spawnMon(W, m.name, pl.level, { x: G.clamp(p.x + s * (300 + W.rng() * 220), 60, W.length - 60), z: 20 + W.rng() * (G.VIEW.band - 40) }); } };
  wave();
  G.simRun(W, 150, Object.assign({ until: () => { if (!G.enemies(W).length) { if (k >= 3) return true; wave(); } return false; } }, HUMAN));
  return { v: W.t, lost: (W.dmgTaken || 0) / p.maxHp, dead: p.dead, W };
};
const boss = (pl, st, seed) => {
  const W = G.simWorld(pl, { seed, stats: st, floor: 4 }), p = W.player;
  G.simRun(W, 240, HUMAN);
  return { v: W.boss ? W.boss.fightT || W.t : W.t, win: !!(W.over && W.over.win), left: W.boss ? W.boss.hp / W.boss.maxHp : 0, lost: (W.dmgTaken || 0) / p.maxHp, W };
};
const mean = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length), geo = a => Math.exp(mean(a.map(Math.log)));

const OWN = arg('builds') ? JSON.parse(fs.readFileSync(arg('builds'), 'utf8')) : null, builds = OWN || [];
if (!OWN) for (const s of G.D.sins) builds.push({ id: 'แนะนำ · ' + s.name, sin: s.name, kit: null, ref: true });
if (OWN) LEVELS.splice(0, 99, ...new Set(OWN.map(b => b.L)));
const EVERY = !OWN && process.argv.includes('--sins');
if (!OWN) for (const k of G.NINJA.kits) for (const sin of EVERY ? G.D.sins.map(s => s.name) : k.best.slice(0, 2)) builds.push({ id: k.name + ' · ' + sin, sin, kit: k.key, name: k.name });
const per = Math.max(1, Math.round(TOTAL / (builds.length * (OWN ? 1 : LEVELS.length) * 3)));
const own = b => Object.assign(G.testHero(b.sin, b.L, b.style), { gems: b.gems.slice(), runes: b.runes, nodes: b.nodes, asc: b.asc, notables: b.notables, autoBuild: false });
const rows = []; let fights = 0; const t0 = Date.now();
for (const L of LEVELS) for (const b of builds) {
  if (b.L && b.L !== L) continue;
  const pl = b.gems ? own(b) : G.simHero(b.sin, L, b.kit, 11), st = G.statsOf(pl);
  const r = { L, id: b.id, ref: b.ref, kit: b.kit, sin: b.sin, sheet: st.dps, st: [], wave: [], waveLost: [], waveDead: 0, boss: [], win: 0, bossLost: [], left: [], rx: 0, clone: 0, dry: 0, spent: 0, secs: 0, casts: 0, n: per };
  for (let i = 0; i < per; i++) {
    const save = JSON.stringify(pl), fresh = () => JSON.parse(save);
    const a = single(fresh(), st, 100 + i), w = waves(fresh(), st, 200 + i), q = boss(fresh(), st, 300 + i); fights += 3;
    r.st.push(a.v); r.wave.push(w.v); r.waveLost.push(w.lost); r.waveDead += w.dead ? 1 : 0; r.boss.push(q.win ? q.v : q.v / Math.max(0.05, 1 - q.left)); r.win += q.win ? 1 : 0; r.bossLost.push(q.lost); r.left.push(q.left);
    for (const x of [a, w, q]) { const tot = Object.values(x.W.dmgBy || {}).reduce((m, v) => m + v, 0) || 1; r.rx += G.NINJA.reactions.reduce((m, y) => m + ((x.W.dmgBy || {})[y.name] || 0), 0) / tot / 3; r.clone += x.W.stat.clone.dmg / tot / 3; r.dry += x.W.stat.chakra.dry; r.spent += x.W.stat.chakra.spent; r.secs += x.W.t; r.casts += Object.values(x.W.stat.casts).reduce((m, v) => m + v, 0); }
  }
  rows.push(r);
}
// against the average of the seven recommended builds at the same level (1 = the same, above 1 = better)
const out = [];
for (const L of LEVELS) {
  const base = rows.filter(r => r.L === L && r.ref), bs = geo(base.map(r => mean(r.st))), bw = geo(base.map(r => mean(r.wave))), bb = geo(base.map(r => mean(r.boss))), bl = mean(base.map(r => mean(r.waveLost)));
  for (const r of rows.filter(r => r.L === L)) out.push({ L, id: r.id, kit: r.kit, sin: r.sin, single: mean(r.st) / bs, waves: bw / mean(r.wave), boss: bb / mean(r.boss), win: r.win / r.n, waveSec: mean(r.wave), bossSec: mean(r.boss), lost: mean(r.waveLost), baseLost: bl, dead: r.waveDead / r.n, bossLost: mean(r.bossLost), sheet: mean(r.st) / r.sheet, rx: r.rx / r.n, clone: r.clone / r.n, dry: r.dry / r.secs, chakra: r.spent / r.secs });
}
const f = (v, d) => v.toFixed(d == null ? 2 : d);
if (process.argv.includes('--all')) for (const L of LEVELS) {
  console.log('\nLv ' + L + '   (เทียบค่าเฉลี่ยบิ้วแนะนำ 7 บาป = 1.00)');
  for (const o of out.filter(o => o.L === L)) console.log(`  ${o.id.padEnd(24)} เป้าเดียว ${f(o.single)}  ฝูง ${f(o.waves)} (${f(o.waveSec, 0)} วิ เสีย ${f(o.lost * 100, 0)}% ตาย ${f(o.dead * 100, 0)}%)  บอส ${f(o.boss)} (${f(o.bossSec, 0)} วิ ชนะ ${f(o.win * 100, 0)}% เสีย ${f(o.bossLost * 100, 0)}%)  จริง/แผ่น ${f(o.sheet)}  คอมโบธาตุ ${f(o.rx * 100, 0)}%  ร่างแยก ${f(o.clone * 100, 0)}%  จักระ ${f(o.chakra, 1)}/วิ ขาด ${f(o.dry * 100, 0)}%`);
}
console.log('\nเฉลี่ยทุกเลเวล');
const sum = [];
for (const b of builds.filter((b, i) => builds.findIndex(q => q.id === b.id) === i)) { const m = out.filter(o => o.id === b.id); const s = { id: b.id, kit: b.kit, sin: b.sin, single: geo(m.map(o => o.single)), waves: geo(m.map(o => o.waves)), boss: geo(m.map(o => o.boss)), win: mean(m.map(o => o.win)), lost: mean(m.map(o => o.lost)), rx: mean(m.map(o => o.rx)), clone: mean(m.map(o => o.clone)), dry: mean(m.map(o => o.dry)) }; s.all = Math.pow(s.single * s.waves * s.boss, 1 / 3); sum.push(s); console.log(`  ${b.id.padEnd(24)} รวม ${f(s.all)}  เป้าเดียว ${f(s.single)}  ฝูง ${f(s.waves)}  บอส ${f(s.boss)} ชนะ ${f(s.win * 100, 0)}%  เสีย HP ต่อ 3 ฝูง ${f(s.lost * 100, 0)}%  ธาตุ ${f(s.rx * 100, 0)}%  ร่าง ${f(s.clone * 100, 0)}%  ขาดจักระ ${f(s.dry * 100, 0)}%`); }
console.log(`\n${fights} การต่อสู้ ใช้เวลา ${((Date.now() - t0) / 1000).toFixed(0)} วิ`);
if (EVERY) {
  const live = {}; for (const s of sum) if (s.kit) (live[s.kit] = live[s.kit] || {})[s.sin] = +s.all.toFixed(3);
  fs.writeFileSync(require('path').join(__dirname, '../../design/ninja/live.json'), JSON.stringify({ about: 'ผลสู้จริงของแต่ละชุดกับแต่ละบาป (game/tools/sim_fight.js --sins) 1 = ค่าเฉลี่ยบิ้วแนะนำ 7 บาป', fights, levels: LEVELS, score: live }, null, 1) + '\n');
  // a kit must be worth playing on at least two sins and too strong on none
  let bad = 0; for (const k of G.NINJA.kits) { const v = Object.values(live[k.key]).sort((a, b) => b - a), ok = v[1] >= 0.85 && v[0] <= 1.2; if (!ok) bad++; console.log((ok ? '  ผ่าน   ' : '  ไม่ผ่าน ') + k.name + ' สองบาปที่ดีที่สุด ' + v[0].toFixed(2) + ' ' + v[1].toFixed(2)); }
  if (bad) process.exitCode = 1;
}
if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify({ fights, per, levels: LEVELS, rows: out, summary: sum }));
