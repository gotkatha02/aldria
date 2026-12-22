// Check design/planner/engine.js against the balance tools (tools/parity_cases.json from make_parity_cases.py).
// usage (repo root):  node design/planner/tools/test_engine.js
'use strict';
const path = require('path');
require(path.join(__dirname, '..', 'data.js'));
const { create } = require(path.join(__dirname, '..', 'engine.js'));
const E = create(globalThis.ALDRIA_DATA);
const { cases, preset_trees: trees } = require('./parity_cases.json');
const curve = require(path.join(__dirname, '..', '..', 'build', 'level_curve.json')).levels;

const TOL = 1e-9;
let n = 0, fails = 0, worst = 0;
function cmp(label, a, b) {
  n++;
  const diff = Math.abs(a - b);
  const rel = diff / Math.max(1e-12, Math.abs(b));
  if (diff > 1e-12) worst = Math.max(worst, rel);
  if (!(rel <= TOL || diff <= 1e-12)) {
    fails++;
    if (fails <= 25) console.log('FAIL', label, a, b, rel.toExponential(2));
  }
}

for (const c of cases) {
  const cfg = c.cfg, L = cfg.level, t = cfg.title;
  const r = E.evaluate(cfg);
  n++;
  if (r.main !== c.dps.main) { fails++; console.log('FAIL main skill', t, r.main, c.dps.main); }
  for (const k of ['st_u', 'pk_u', 'st_b', 'pk_b', 'starve']) cmp(`${t} ${k}`, r[k], c.dps[k]);
  if (c.guard) { const q = E.ninjaGuard(r.M.nt, cfg.gems.map(g => E.GEM.get(g))); for (const k in c.guard) cmp(`${t} guard ${k}`, q[k], c.guard[k]); }
  if (!c.defence) continue;
  const d = E.defence(cfg, L, { extras: false });   // the balance tools model only part of the defence items
  for (const k of Object.keys(c.defence)) cmp(`${t} defence ${k}`, d[k], c.defence[k]);
  const fd = E.fullDefence(cfg, L, d);
  for (const k of Object.keys(c.sustain)) cmp(`${t} sustain ${k}`, fd[k], c.sustain[k]);
  for (const [key, ref] of Object.entries(c.fights)) {
    const [no, kind] = key.split(':');
    const s = E.dungeonFights(Number(no), 0)[kind];
    const main = E.mainDps(L);
    const st = main * r.st_b / E.C.DMAIN, pk = main * r.pk_b / E.C.DMAIN;
    const a = E.fight(kind, s.mons, s.L, fd, cfg.weapon, st, pk, { mods: s.mods });
    const g = E.fight(kind, s.mons, s.L, fd, cfg.weapon, st, pk, { mods: s.mods, tele: 0.5 });
    cmp(`${t} ${key} kill_s`, a.kill_s, ref.kill_s);
    cmp(`${t} ${key} lost`, a.lost, ref.lost);
    cmp(`${t} ${key} lost_skilled`, g.lost, ref.lost_skilled);
    cmp(`${t} ${key} in_ps`, a.in_ps, ref.in_ps);
    cmp(`${t} ${key} heal_ps`, a.heal_ps, ref.heal_ps);
  }
}

// sample builds as a typical player has them by level: the same tree as sim_builds.nodes_at, and the same
// single-target and pack DPS as level_curve.json (which rounds the multiples to 3 decimals)
let nTree = 0, treeFails = 0, nCurve = 0, curveFails = 0, curveWorst = 0;
for (const p of E.D.presets) {
  for (const [lv, ref] of Object.entries(trees[p.title])) {
    nTree++;
    const mine = E.presetTree(p, Number(lv));
    if (mine.length !== ref.length || mine.some((x, i) => x !== ref[i])) {
      treeFails++;
      if (treeFails <= 5) console.log('FAIL tree', p.title, lv, mine.length, ref.length);
    }
  }
  for (const c of curve) {
    const L = c.lv, ref = c.builds.find(b => b.title === p.title);
    const st = Object.assign({ sin: p.sin, weapon: p.weapon, title: p.title }, E.presetAt(p, L));
    const r = E.evaluate(E.cfgFromState(st, L));
    for (const [k, v] of [['build_st', r.st_b / E.C.DMAIN], ['build_pk', r.pk_b / E.C.DMAIN]]) {
      nCurve++;
      const diff = Math.abs(v - ref[k]);
      curveWorst = Math.max(curveWorst, diff);
      if (diff > 0.0005 + 1e-9) {
        curveFails++;
        if (curveFails <= 10) console.log('FAIL curve', p.title, L, k, v.toFixed(4), ref[k]);
      }
    }
  }
}
fails += treeFails + curveFails;
console.log(`${cases.length} builds, ${n} numbers checked, ${fails - treeFails - curveFails} different, largest relative difference ${worst.toExponential(2)}`);
console.log(`presets: ${nTree} trees by level (${treeFails} different), ${nCurve} DPS values against level_curve.json ` +
            `(${curveFails} off by more than its rounding, largest difference ${curveWorst.toFixed(5)})`);
process.exit(fails ? 1 : 0);
