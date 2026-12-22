// game.js — เกมทั้งเกมแบบไม่เปิดจอ พร้อมระบบท้ายเกม ใช้ในเทสต์และตัวจำลอง   const { G, X } = require('./game')
'use strict';
const path = require('path'), S = path.join(__dirname, '..', 'src'), M = path.join(__dirname, '..', '..', 'mobs', 'src');
for (const f of ['data', 'moves', 'pen']) require(path.join(M, f + '.js'));
const X = require(path.join(S, 'rules.js')); require(path.join(S, 'art.js'));
const G = require(path.join(__dirname, '..', '..', 'tools', 'headless.js')); globalThis.AldriaEndgame = X; require(path.join(S, 'plug.js'));
for (const f of ['ring', 'burst', 'floatText', 'shake']) if (!G[f]) G[f] = () => {};
// ผู้เล่น Lv 99 ที่ผ่านครบ 7 ดัน ใส่ของแบบผู้เล่นทั่วไปในดีไซน์
const hero = (p, lv) => { const pl = G.testHero(p.sin, lv || 99, p.title); pl.cleared = 7; G.autoBuild(pl); X.open(pl); return pl; };
// หนึ่งรอบดันฟาร์มด้วยบอต  o = { mods, twists, relics, dif, seed, day, key }   แพ้บอสได้ลองใหม่ 1 ครั้ง
function farm(pl, no, o) {
  o = o || {}; G.pl = pl; const run = G.run = G.testRun(no, { seed: o.seed || 7 }); run.floor = 1; const a = G.eg.attach(run, Object.assign({ no, day: 0, dif: 0, seed: o.seed || 7, twists: [], relics: [] }, o)); if (!a.ok) throw new Error(a.msg);
  const out = { t: 0, taken: 0, lost: 0, win: false, kills: 0, f: [] }; for (let f = run.eg.fx.skip ? 4 : 2; f <= 4; f++) { for (let n = 0; n < 2; n++) { const r = G.playFloor(run, f, { max: 900 }); out.t += r.t; out.taken += r.taken; out.kills += r.kills; out.f.push([f, r.t, r.win, r.taken, r.last || '']); out.W = r.W; if (r.win) break; out.lost++; run.hpCarry = 1; if (n) return Object.assign(out, { run }); } } out.win = true; out.run = run; return out;
}
module.exports = { G, X, hero, farm };
