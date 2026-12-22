// worker.js — งานของแบบเริ่มต้น 1 แบบ   measure = วัดค่าที่จุดวัดทุกเลเวล   walk = เดินเก็บเลเวล 1–99
'use strict';
const fs = require('fs'), L = require('./lib.js'), { R } = L, [, , mode, file, idx, opt] = process.argv, data = JSON.parse(fs.readFileSync(file, 'utf8')), O = JSON.parse(opt || '{}'), X = require('./engine.js')(data), style = X.STYLES[+idx];
if (mode === 'measure') {
  const rows = []; for (const lv of O.levels || R.anchors) {
    const z = L.zoneOf(lv), pl = X.fieldHero(style, lv), ms = data.monsters.filter(m => m.zone === z.n), H = R.target.hits, row = { lv, zone: z.n, st: X.G.statsOf(pl).dps }; const near = m => L.clamp(lv, m.lv[0], m.lv[1]), adj = (m, k) => { const a = X.wd.mon(m.name, near(m)), b = X.wd.mon(m.name, lv); return { hp: b.hp / a.hp, dmg: b.hit / a.hit, k }; }; void adj;
    if (!O.skipDuel) {
      const N = ms.filter(m => m.kind === 'normal').map(m => { const d = X.duel(pl, m.name, lv, { reps: 14, full: 1 }); return { role: m.role, hits: L.mean(d.map(q => q.hits)), secs: L.mean(d.map(q => q.secs)), blow: Math.max(...d.map(q => q.blow)) }; }); row.normal = N; row.hits = L.mean(N.map(q => q.hits / H[q.role])); row.blow = Math.max(...N.map(q => q.blow));
      const e = ms.find(m => m.kind === 'elite'), de = X.duel(pl, e.name, lv, { reps: 4, full: 1, cap: 150 }); row.elite = { role: e.role, hits: L.mean(de.map(q => q.hits / Math.max(0.2, 1 - q.left))), secs: L.mean(de.map(q => q.secs)), lost: L.mean(de.map(q => q.lost / Math.max(0.2, 1 - q.left))), dead: de.filter(q => q.dead).length, n: 4, blow: Math.max(...de.map(q => q.blow)) };
      const b = ms.find(m => m.kind === 'miniboss'), db = X.duel(pl, b.name, lv, { reps: 3, full: 1, cap: 420 }); row.lord = { role: b.role, secs: L.mean(db.map(q => q.secs / Math.max(0.1, 1 - q.left))), lost: L.mean(db.map(q => q.lost / Math.max(0.1, 1 - q.left))), dead: db.filter(q => q.dead).length, n: 3, blow: Math.max(...db.map(q => q.blow)) };
    }
    if (!O.skipField) { let t = 0; const s = { kills: 0, xp: 0, gold: 0, lost: 0, deaths: 0, blow: 0 }; for (let k = 0; k < 2; k++) { const w = X.openMap(pl, L.mapFor(z, lv), 7 + k * 31 + lv), r = X.play(w, O.secs || 90, { seed: lv + k }); t += r.t + (r.dead ? 45 : 0); for (const q of ['kills', 'xp', 'gold', 'lost', 'deaths']) s[q] += r[q]; s.blow = Math.max(s.blow, r.blow); } row.field = Object.assign(s, { t }); }
    rows.push(row);
  }
  process.send({ style, rows });
} else require('./walk.js')(X, data, style, O).then(r => process.send(r));
