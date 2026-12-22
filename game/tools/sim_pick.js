#!/usr/bin/env node
// sim_pick.js — which skill tree should a ninja kit walk on a sin? Fights with every tree that build_ninja.py --search
// found (the game's own code, six levels, one target, waves and a boss) and keeps the best one in design/ninja/kits.json.
// No kit may end up far above the recommended builds: a tree above CAP is left to the players who find it themselves.
// The build that kits.json holds now fights too and stays unless a new one is better: the search starts afresh every time
// and may miss it.
// usage: node game/tools/sim_pick.js tries.json      then: python3 design/ninja/tools/build_ninja.py
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const LEVELS = [14, 28, 45, 62, 84, 99], FIRST = 2, MORE = 6, FINAL = 4, CAP = 1.15, KITS = path.resolve(__dirname, '../../design/ninja/kits.json'), argv = process.argv.slice(2);
const mean = a => a.reduce((x, y) => x + y, 0) / a.length, geo = a => Math.exp(mean(a.map(Math.log)));

// what a tree brings along: itself, and for a graft on the present build that build's runes and ascendancy
const brings = t => Object.fromEntries(['nodes', 'off', 'runes', 'asc', 'notables', 'typical'].filter(q => t[q] != null).map(q => [q, t[q]]));

if (argv[0] === '--part') {
  const G = require('./sim_core.js'), { kitGems, kitRunes, LEVELS: STEPS } = require('./make_ninja.js'), { jobs, base } = JSON.parse(fs.readFileSync(argv[1], 'utf8')), F = G.simFights;
  const fights = (sin, kit, L, seeds) => { const pl = G.simHero(sin, L, kit, 11), st = G.statsOf(pl), save = JSON.stringify(pl), v = f => seeds.map(i => f(JSON.parse(save), st, i)); const q = v((p, s, i) => F.boss(p, s, 300 + i));
    return { single: v((p, s, i) => F.single(p, s, 100 + i).v), waves: v((p, s, i) => F.waves(p, s, 200 + i).v), boss: q.map(x => (x.win ? x.v : x.v / Math.max(0.05, 1 - x.left))) }; };
  const seedsOf = (a, n) => Array.from({ length: n }, (_, i) => a + i), out = [];
  for (const j of jobs) {
    if (!j.kit) { out.push({ sin: j.sin, L: j.L, r: fights(j.sin, null, j.L, seedsOf(0, FIRST + MORE)) }); continue; }
    const k = G.NINJA.kits.find(q => q.key === j.kit), add = (t, seeds, own) => {
      const P = Object.assign({}, j, brings(t), { title: k.name + ' · ' + j.sin }); delete P.tries;
      // runes cost more time than fights: the first look borrows those of the first tree
      if (!t.levels) t.levels = own || t === j.tries[0] ? STEPS.map(L => { const gems = kitGems(k, L); return { L, gems, runes: kitRunes(P, gems, L) }; }) : j.tries[0].levels;
      k.presets[j.sin] = Object.assign(P, { levels: t.levels }); t.got = t.got || {};
      for (const L of LEVELS) { const r = fights(j.sin, k.key, L, seeds), g = t.got[L] = t.got[L] || { single: [], waves: [], boss: [] }; for (const f in g) g[f].push(...r[f]); }
      t.score = geo(LEVELS.map(L => { const g = t.got[L], b = base[L]; return Math.cbrt(mean(g.single) / b.single * b.waves / mean(g.waves) * b.boss / mean(g.boss)); }));
    };
    for (const t of j.tries) add(t, seedsOf(0, FIRST));
    const last = j.tries.slice().sort((a, b) => b.score - a.score).slice(0, FINAL); for (const t of last) { if (t !== j.tries[0]) { t.levels = null; t.got = null; add(t, seedsOf(0, FIRST + MORE), true); } else add(t, seedsOf(FIRST, MORE)); }
    last.sort((a, b) => b.score - a.score); const ok = last.filter(t => t.score <= CAP), best = ok[0] || last[last.length - 1];
    process.stderr.write(`${k.name} · ${j.sin}${j.old ? ' (ของเดิม)' : ''}: ${best.score.toFixed(2)}  (${j.tries.length} ต้นไม้ ${last.map(t => t.score.toFixed(2)).join(' ')} อันแรกบนแผ่น ${j.tries[0].score.toFixed(2)})\n`);
    out.push({ kit: j.kit, sin: j.sin, build: brings(best), score: best.score, old: j.old });
  }
  fs.writeFileSync(argv[1] + '.out', JSON.stringify(out)); process.exit(0);
}

const spread = (jobs, base) => { const n = Math.max(1, os.cpus().length); let next = 0; const out = [];          // small parts, so that every core has work to the end
  const part = size => jobs.slice(next, (next += size));
  const work = async id => { for (;;) { const list = part(1); if (!list.length) return; const f = path.join(os.tmpdir(), `sim_pick_${process.pid}_${id}`); fs.writeFileSync(f, JSON.stringify({ jobs: list, base }));
    await new Promise((ok, no) => spawn(process.execPath, [__filename, '--part', f], { stdio: ['ignore', 'ignore', 'inherit'] }).on('exit', c => (c ? no(new Error('sim_pick part ' + c)) : ok()))); out.push(...JSON.parse(fs.readFileSync(f + '.out', 'utf8'))); fs.unlinkSync(f); fs.unlinkSync(f + '.out'); } };
  return Promise.all(Array.from({ length: n }, (_, i) => work(i))).then(() => out); };
(async () => {
  const G = require('./sim_core.js'), tries = JSON.parse(fs.readFileSync(argv[0], 'utf8')), t0 = Date.now();
  const ref = await spread(LEVELS.flatMap(L => G.D.sins.map(s => ({ sin: s.name, L }))), null), base = {};
  for (const L of LEVELS) { const r = ref.filter(q => q.L === L).map(q => q.r); base[L] = { single: geo(r.map(q => mean(q.single))), waves: geo(r.map(q => mean(q.waves))), boss: geo(r.map(q => mean(q.boss))) }; }
  const K = JSON.parse(fs.readFileSync(KITS, 'utf8')), now = tries.map(t => K.presets.find(q => q.kit === t.kit && q.sin === t.sin)).filter(Boolean).map(q => Object.assign({}, q, { tries: [{ nodes: q.nodes, off: q.off }], old: true }));
  const all = await spread(tries.concat(now), base), key = g => g.kit + g.sin, beats = (a, b) => (a.score <= CAP) !== (b.score <= CAP) ? a.score <= CAP : a.score <= CAP ? a.score > b.score : a.score < b.score;
  const got = all.filter(g => !g.old && !all.some(q => q.old && key(q) === key(g) && !beats(g, q)));
  for (const g of got) { const t = tries.find(q => q.kit === g.kit && q.sin === g.sin), i = K.presets.findIndex(q => q.kit === g.kit && q.sin === g.sin), old = K.presets[i], P = Object.assign({}, old, t, g.build); delete P.tries; K.presets[i] = P; }
  fs.writeFileSync(KITS, JSON.stringify(K)); console.log(`เปลี่ยนต้นไม้ ${got.length} จาก ${tries.length} แบบ ใช้เวลา ${((Date.now() - t0) / 60000).toFixed(1)} นาที เขียน design/ninja/kits.json แล้ว ต่อด้วย: python3 design/ninja/tools/build_ninja.py`);
})();
