#!/usr/bin/env node
// sim_nodes.js — what the ninja nodes of the skill tree do for each ninja kit in real fights: the kit's own build on its
// best sins with one node more against the same build without it (same seeds), next to what the sheet promises.
// usage: node game/tools/sim_nodes.js [--n 6000] [--level 84] [--what keystone|notable|flower]
//        a keystone must make at least one kit better and at least one worse: slower, or no faster and hurt more by a boss
//        (exit code 1 otherwise)
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const G = require('./sim_core.js'), L = +arg('level', 84), WHAT = arg('what', 'keystone'), T = G.D.tree.nodes, NINJA = T.filter(q => q.ninja), SINS = 2;
const groups = WHAT === 'flower' ? [...new Set(NINJA.map(q => q.ninja))].map(f => [f, NINJA.filter(q => q.ninja === f).map(q => q.id)]) : NINJA.filter(q => q.kind === WHAT).map(q => [q.name, [q.id]]);
const builds = [], sheet = {};
for (const k of G.NINJA.kits) for (const sin of k.best.slice(0, SINS)) {
  // the game reads as many nodes as the level has points: the new ones go first and every build keeps the same rest
  const pl = G.simHero(sin, L, k.key, 11), own = pl.nodes.filter(id => !(G.E.NODE.get(id).ninja && G.E.NODE.get(id).kind !== 'small')).slice(0, G.E.treePointsAt(L) - Math.max(...groups.map(q => q[1].length)));
  const add = (name, ids) => {
    const nodes = ids.concat(own.filter(id => !ids.includes(id))), b = { id: k.name + ' | ' + sin + ' | ' + name, sin, L, gems: pl.gems.filter(Boolean), runes: pl.runes, nodes, asc: pl.asc, notables: pl.notables, ref: name === '-' };
    builds.push(b); const r = G.statsOf(Object.assign({}, pl, { nodes })).rep.r; sheet[b.id] = Math.sqrt(r.st_b * r.pk_b);
  };
  add('-', []); for (const [name, ids] of groups) add(name, ids);
}
const cpus = Math.max(1, os.cpus().length), parts = Array.from({ length: cpus }, () => []); let i = 0;
for (const k of G.NINJA.kits) for (const sin of k.best.slice(0, SINS)) parts[i++ % cpus].push(...builds.filter(b => b.id.startsWith(k.name + ' | ' + sin + ' |')));
const run = (list, j) => new Promise((done, fail) => {
  if (!list.length) return done([]); const f = path.join(os.tmpdir(), `sim_nodes_${process.pid}_${j}`); fs.writeFileSync(f + '.json', JSON.stringify(list));
  spawn(process.execPath, [path.join(__dirname, 'sim_fight.js'), '--builds', f + '.json', '--json', f + '.out', '--n', String(Math.round(+arg('n', 6000) * list.length / builds.length))], { stdio: ['ignore', 'ignore', 'inherit'] })
    .on('exit', c => { if (c) return fail(new Error('sim_fight ' + c)); const r = JSON.parse(fs.readFileSync(f + '.out', 'utf8')); fs.unlinkSync(f + '.json'); fs.unlinkSync(f + '.out'); done(r.rows); });
});
Promise.all(parts.map(run)).then(all => {
  const rows = new Map(all.flat().map(r => [r.id, r])), geo = a => Math.exp(a.reduce((x, y) => x + Math.log(y), 0) / a.length), pct = v => ((v - 1) * 100 >= 0 ? '+' : '') + ((v - 1) * 100).toFixed(0) + '%';
  console.log(`ใส่โหนดเพิ่มจากบิ้วของชุด Lv ${L} ความแรงรวมในการสู้จริงเปลี่ยนเท่าไหร่ (เป้าเดียว ฝูง บอส เฉลี่ย ${SINS} บาปที่ดีที่สุดของชุด) ในวงเล็บคือแผ่นบิ้ว เจ็บ = เสีย HP กี่เท่าของ HP เต็มตอนสู้บอส`);
  console.log(''.padEnd(22) + G.NINJA.kits.map(k => k.name.padEnd(36)).join('')); let bad = 0;
  for (const [name] of groups) {
    const v = G.NINJA.kits.map(k => { const s = k.best.slice(0, SINS).map(sin => [rows.get(`${k.name} | ${sin} | ${name}`), rows.get(`${k.name} | ${sin} | -`), sheet[`${k.name} | ${sin} | ${name}`] / sheet[`${k.name} | ${sin} | -`]]), r = f => geo(s.map(([a, b]) => a[f] / b[f])); return { single: r('single'), waves: r('waves'), boss: r('boss'), all: Math.cbrt(r('single') * r('waves') * r('boss')), hurt: r('bossLost'), sheet: geo(s.map(q => q[2])) }; });
    const ok = WHAT !== 'keystone' || (v.some(q => q.all > 1.01) && v.some(q => q.all < 0.99 || (q.all < 1.01 && q.hurt > 1.08))); if (!ok) bad++;
    console.log((ok ? '' : '✗ ') + name.padEnd(ok ? 22 : 20) + v.map(q => `${pct(q.all)} ${pct(q.single)}/${pct(q.waves)}/${pct(q.boss)} (${pct(q.sheet)}) เจ็บ${pct(q.hurt)}`.padEnd(36)).join(''));
  }
  if (WHAT === 'keystone') console.log(bad ? `ไม่ผ่าน ${bad} คีย์สโตน: ต้องมีทั้งชุดที่ดีขึ้นและชุดที่แย่ลงเกิน 1%` : 'ผ่าน: คีย์สโตนทุกอันมีทั้งชุดที่ดีขึ้นและชุดที่แย่ลง');
  process.exit(bad ? 1 : 0);
});
