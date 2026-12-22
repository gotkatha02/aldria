#!/usr/bin/env node
// sim_mix.js — a build that mixes normal and ninja skills fills two bars (SP and chakra). Is it stronger just for that?
// Takes the 14 sample builds, swaps up to half of their cooldown skills for the other kind (the swaps that lose the least
// on the sheet, runes picked again), and fights both versions with the game's own code (sim_fight.js).
//   node game/tools/sim_mix.js --make mix.json                                    makes the builds
//   node game/tools/sim_fight.js --builds mix.json --json after.json              fights them (also in an older copy of the game)
//   node game/tools/sim_mix.js --compare before.json after.json                   mixed against pure, before and after a change
'use strict';
const fs = require('fs'), path = require('path'), argv = process.argv.slice(2), at = k => argv.indexOf('--' + k);
const geo = a => Math.exp(a.reduce((x, y) => x + Math.log(y), 0) / Math.max(1, a.length));

if (at('compare') >= 0) {
  const [A, B] = argv.slice(at('compare') + 1, at('compare') + 3).map(f => JSON.parse(fs.readFileSync(f, 'utf8')).rows), power = r => Math.pow(r.single * r.waves * r.boss, 1 / 3);
  const by = R => { const m = new Map(); for (const r of R) { const [t, k] = r.id.split(' | '); if (!m.has(t)) m.set(t, {}); (m.get(t)[k] = m.get(t)[k] || []).push(power(r)); } return m; }, a = by(A), b = by(B), all = [];
  console.log('ผสมเทียบสายเดียว (ความแรงรวมในการสู้จริง)   ก่อน   หลัง   ได้เพิ่มจากสองถัง');
  for (const [t, v] of b) { const w = a.get(t), p = geo(w['ผสม']) / geo(w['เดียว']), q = geo(v['ผสม']) / geo(v['เดียว']); all.push(q / p); console.log(`  ${t.padEnd(26)} ${p.toFixed(2)}   ${q.toFixed(2)}   ${((q / p - 1) * 100).toFixed(1)}%   (สายเดียวเองเปลี่ยน ${((geo(v['เดียว']) / geo(w['เดียว']) - 1) * 100).toFixed(1)}%)`); }
  const g = geo(all) - 1; console.log(`เฉลี่ย ${(g * 100).toFixed(1)}%  ${Math.abs(g) <= 0.05 ? 'ผ่าน (ไม่เกิน 5%)' : 'ไม่ผ่าน เกิน 5%'}`); process.exit(Math.abs(g) <= 0.05 ? 0 : 1);
}

global.window = global; const ROOT = path.resolve(__dirname, '..', '..');
require(path.join(ROOT, 'design/planner/data.js')); const E = require(path.join(ROOT, 'design/planner/engine.js')).create(global.ALDRIA_DATA), D = E.D, LEVELS = [45, 70, 96];
const value = cfg => { const r = E.evaluate(cfg); return Math.sqrt(Math.max(1e-9, r.st_u) * Math.max(1e-9, r.pk_u)); };
const DOES = new Set(['burst', 'dot', 'buff', 'curse', 'trap', 'summon']), out = [];
for (const p of D.presets) for (const L of LEVELS) {
  const st = E.presetAt(p, L), ti = E.tierAt(L), base = E.cfgFromState(Object.assign({}, st, { sin: p.sin, weapon: p.weapon }), L);
  const make = (gems, runes) => Object.assign({}, base, { gems, runes });
  const runed = (gems, runes, g) => {                       // sockets of the new gem, one by one, the best rune each time
    const R = Object.assign({}, runes, { [g]: [] });
    for (let s = 0; s < E.socketsAt(L); s++) { let best = null; for (const r of E.runesFor(g)) { if (E.C.AVOID_RUNES.includes(r.name) || R[g].some(x => x[0] === r.name)) continue; const v = value(make(gems, Object.assign({}, R, { [g]: R[g].concat([[r.name, ti]]) }))); if (!best || v > best[1]) best = [r.name, v]; } if (best) R[g].push([best[0], ti]); }
    return R;
  };
  let gems = st.gems.slice(), runes = Object.assign({}, base.runes);
  const pure = { gems: gems.slice(), runes }, ninja = gems.filter(n => E.GEM.get(n).school).length > gems.length / 2, swaps = Math.floor((gems.length - 1) / 2);
  const pool = D.gems.filter(g => !!g.school !== ninja && DOES.has(g.role) && g.lvl <= L && !g.ult && E.gemFitsWeapon(g, p.weapon, false));
  for (let k = 0; k < swaps; k++) {
    let best = null;
    for (let i = 1; i < gems.length; i++) { const old = E.GEM.get(gems[i]); if (!!old.school !== ninja || ['spam', 'channel'].includes(old.role)) continue; for (const g of pool) { if (gems.includes(g.name)) continue; const G = gems.slice(); G[i] = g.name; const v = value(make(G, runes)); if (!best || v > best[1]) best = [G, v, g.name]; } }
    if (!best) break; runes = runed(best[0], runes, best[2]); gems = best[0];
  }
  const plain = (gs, rs) => Object.fromEntries(gs.map(n => [n, (rs[n] || []).map(x => x[0])]));
  for (const [k, gs, rs] of [['เดียว', pure.gems, pure.runes], ['ผสม', gems, runes]]) out.push({ id: p.title + ' | ' + k, sin: p.sin, style: p.title, L, gems: gs, runes: plain(gs, rs), nodes: st.nodes, asc: st.asc, notables: st.notables, ref: k === 'เดียว' });
  process.stderr.write(`${p.title} Lv ${L}: ${pure.gems.filter(n => !gems.includes(n)).join(', ')} -> ${gems.filter(n => !pure.gems.includes(n)).join(', ')}\n`);
}
const file = argv[at('make') + 1]; fs.writeFileSync(file, JSON.stringify(out)); console.log('wrote', file, out.length, 'builds');
