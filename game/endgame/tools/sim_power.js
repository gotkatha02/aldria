#!/usr/bin/env node
// sim_power.js — พลังหลัง Lv 99: ของตีบวก +10 ค่ายิ่งใหญ่ เซ็ตบอส และดาวบาป พาไปถึงทรมาน IV จริงไหม   รันซ้ำได้ตัวเลขเดิม
//   node game/endgame/tools/sim_power.js [--write]     --write เขียน src/balance.js (NORM0 ค่าตั้งต้นรายดัน) กับ design/endgame/power_report.md
// สูตรสู้คือ fight() ของ design/planner/engine.js (ตัวเดียวกับ design/monsters/tools/sim_survival.py)  ไม่แตะค่าปรับใดๆ ใน design/
'use strict';
const fs = require('fs'), path = require('path'), { G, X, hero } = require('./game'), save = require('./balance'), E = G.E, sys = G.sys, SL = sys.SLOT, WRITE = process.argv.includes('--write'), DIR = path.join(__dirname, '..', '..', '..', 'design', 'endgame');
const med = a => { a = a.slice().sort((x, y) => x - y); const n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; }, P = G.D.presets, KINDS = ['pack', 'elite', 'miniboss', 'boss'], OUT = [], put = t => { OUT.push(t); console.log(t); };
const stars0 = n => { X.R.STAR_ON = n; };                      // จำนวนขั้นดาวที่ลองใส่ให้ทุกคน
X.starPower = pl => { const n = X.R.STAR_ON || 0; return { n, dmg: 1 + n * X.R.STAR.dmg, hp: 1 + n * X.R.STAR.hp }; };
const base = P.map(p => { const pl = hero(p, 99), st = G.statsOf(pl), rep = E.report(st.cfg, {}); return { p, pl, st, dst: rep.dps_st, dpk: rep.dps_pk }; });
// ผลสู้ 1 ครั้งของบิ้ว b ที่ใส่ของแบบ st   lost = ส่วนของ HP ที่เสีย
const fight = (b, st, kind, set, mod, o) => E.fight(kind, set[kind].mons, set[kind].L, st.def, b.p.weapon, b.dst * st.dps / b.st.dps, b.dpk * st.dpsPack / b.st.dpsPack, Object.assign({ mods: set[kind].mods.filter(m => !m.skip).concat(mod ? [mod] : []) }, o));

// ------------------------------------------------------------------ 1. ค่าปรับรายดัน: ทุกดันยากเท่าดัน 7 เมื่อมอนเลเวล 99
const d7 = E.dungeonFights(7, 0), goal = {}; for (const k of KINDS) { const L = base.map(b => fight(b, b.st, k, d7)); goal[k] = { t: med(L.map(x => x.kill_s)), lost: med(L.map(x => x.lost)) }; }
const NORM = {}; for (let no = 1; no <= 7; no++) {
  const s = E.dungeonFights(no, 0); NORM[no] = {}; for (const k of KINDS) { s[k].L = 99; }
  for (const k of KINDS) {
    const hp = goal[k].t / med(base.map(b => fight(b, b.st, k, s).kill_s)); let lo = 0, hi = 1; const at = x => med(base.map(b => fight(b, b.st, k, s, { hp, dmg: x }).lost)); while (at(hi) < goal[k].lost && hi < 1e3) hi *= 2; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (at(m) < goal[k].lost) lo = m; else hi = m; }
    NORM[no][k === 'pack' ? 'normal' : k] = no === 7 ? [1, 1] : [+hp.toFixed(3), +hi.toFixed(3)];
  }
}

// ------------------------------------------------------------------ 2. ของแต่ละระดับให้พลังเท่าไร
const cp = x => JSON.parse(JSON.stringify(x)), DIF = G.MON.difficulty, worn = (b, fn) => { const pl = cp(b.pl); for (const s of sys.SLOTS) if (pl.inv.equip[s]) fn(pl.inv.equip[s]); return pl; };
const up = (n, q, star) => it => { it.plus = n; it.aff.forEach((a, i) => { a.q = i < star ? 1.5 : q; if (i < star) a.g = 1; if (i < (n >= 10 ? 2 : n >= 5 ? 1 : 0)) a.b = 1; }); };
const GEAR = [['ของทั่วไป Lv 99 (ฐานเทียบ)', b => b.pl], ['ตีบวก +5', b => worn(b, up(5, 1, 0))], ['ตีบวก +10 ค่าสุ่มกลางๆ (75%)', b => worn(b, up(10, 0.75, 0))], ['ตีบวก +10 ค่าเต็ม', b => worn(b, up(10, 1, 0))], ['ตีบวก +10 มี ★ ชิ้นละ 1', b => worn(b, up(10, 1, 1))], ['ตีบวก +10 ★ ทุกค่า (สุดเพดาน)', b => worn(b, up(10, 1, 3))],
  ['ตีบวก +10 ★1 กับเซ็ตบอสที่เข้ากับบิ้วสุด', b => { let best = null, v = 0; for (const s of sys.D.sets) { const pl = worn(b, up(10, 1, 1)); for (const k of sys.SET_SLOTS) { const it = pl.inv.equip[k]; it.rar = 4; it.set = s.name; it.pow = null; it.aff = it.aff.slice(0, 2); } const st = G.statsOf(pl), x = 2 / (b.st.dps / st.dps + b.st.dpsPack / st.dpsPack); if (x > v) { v = x; best = pl; } } return best; }]];
const row = pls => { const S = base.map((b, i) => ({ b, st: G.statsOf(pls[i]) })), r = { dps: med(S.map(({ b, st }) => st.dps / b.st.dps)), pk: med(S.map(({ b, st }) => st.dpsPack / b.st.dpsPack)), hp: med(S.map(({ b, st }) => st.maxHp / b.st.maxHp)), d: [] };
  for (const i of [0, 2, 3, 4, 5]) { const m = { hp: DIF[i].hp, dmg: DIF[i].dmg }; r.d.push(['pack', 'boss'].map(k => { const L = S.map(({ b, st }) => fight(b, st, k, d7, m)), G2 = S.map(({ b, st }) => fight(b, st, k, d7, m, { tele: 0.5 })); return { lost: med(L.map(x => x.lost)), t: med(L.map(x => x.kill_s)), live: G2.filter(x => x.lost < 1).length }; })); } return r; };
const pct = x => Math.round(x * 100) + '%', cell = c => `${pct(c[0].lost)} / ${pct(c[1].lost)} (${Math.round(c[1].t)} วิ, รอด ${c[1].live}/14)`;
const RES = GEAR.map(([n, f]) => [n, base.map(f)]);

// ------------------------------------------------------------------ 3. ฟาร์มจริงได้แค่ไหน: ลงดันฟาร์มวนครบทุกดัน เก็บ ใส่ ตีบวก ตามกติกาจริง
const AT = [10, 30, 60, 120, 210], CK = {}; for (const n of AT) CK[n] = [];
base.forEach((b, bi) => {
  const pl = cp(b.pl), S = pl.inv; for (const k of sys.SLOTS) if (S.equip[k]) up(0, 0.75, 0)(S.equip[k]); X.open(pl); S.gold = 0; let seed = 0; const r = X.rngOf(X.hash('power', bi)), build = { score: it => { const c = G.compareItem(pl, it); return c.ok ? c.score : -1; } };
  const dif = n => (n < 10 ? 0 : n < 30 ? 2 : n < 60 ? 3 : n < 120 ? 4 : 5);
  for (let n = 1; n <= 210; n++) {
    const no = 1 + (n - 1) % 7, sin = X.D.SIN[no], di = dif(n), M = (kind, k) => sys.kill(S, { kind, level: 99, difficulty: di, sin }, k); M('normal', 470); M('elite', 7); M('miniboss', 1); const run = { seed: 1 }; X.applyMods(run, [], { farm: true, dif: di }); Object.assign(run.eg, { no, key: null, seed: seed++, t: 300 }); M('boss', 1); for (const it of S.bag) if (it.rar === 4) it.junk = 1; else X.plain(it); S.bag = S.bag.filter(it => !it.junk);
    const l = X.rollBoss(sys, S, run.eg, r); for (const it of l.items) sys.put(S, it); X.finish(pl, run.eg, l, 1); const Q = pl.endgame.d[no];
    if (Q.picks) { const slot = sys.SLOTS.filter(k => S.equip[k])[n % 5], it = S.equip[slot], own = it.pow && X.POWERS[no].includes(it.pow[0]) ? it.pow[0] : null; if (own) X.choose(sys, pl, no, { kind: 'legend', slot, type: it.type, power: own }); }
    // ใส่ของที่ดีกว่า (เทียบที่ตีบวกเท่ากัน) แล้วย่อยที่เหลือ ตีบวกชิ้นที่ต่ำสุดก่อน อาวุธมาก่อน
    for (const it of S.bag.filter(x => x.rar >= 3)) { const w = S.equip[it.slot]; if (!w || (it.type !== w.type)) continue; const p0 = w.plus, b0 = w.aff.map(a => a.b); w.plus = 0; for (const a of w.aff) delete a.b; const v = build.score(it); if (v > 0.03 && it.rar === w.rar) { sys.equip(S, it.id); it.plus = 0; } else { w.plus = p0; w.aff.forEach((a, i) => { if (b0[i]) a.b = b0[i]; }); } if (S.equip[it.slot] !== it) continue; }
    const junk = S.bag.filter(x => !x.lock).map(x => x.id); if (junk.length) sys.salvage(S, junk);
    for (let g = 0; g < 40; g++) { const L = sys.SLOTS.map(k => S.equip[k]).filter(x => x && x.plus < 10).sort((x, y) => (x.slot === SL.w ? -3 : 0) + x.plus - ((y.slot === SL.w ? -3 : 0) + y.plus)); let done = false; for (const it of L) { const c = sys.upgrade(S, it.id, it.plus + 1 === 10 ? Math.min(1, it.aff.length - 1) : 0); if (c.ok) { done = true; break; } } if (!done) break; }
    if (CK[n]) CK[n].push(cp(pl));
    while (Object.keys(pl.endgame.d).some(i => X.raise(pl, i).ok));
  }
});

// ------------------------------------------------------------------ 4. ช่องว่างที่เหลือ และขนาดของดาวบาปที่พอดี
const last = CK[210], need = (dmg, hp) => { const o = X.R.STAR; X.R.STAR = { dmg, hp }; stars0(70); const r = row(last); X.R.STAR = o; stars0(0); return r; };
put('# พลังหลัง Lv 99 และทรมาน IV\n\nสร้างจาก `node game/endgame/tools/sim_power.js --write` รันซ้ำได้ตัวเลขเดิม สูตรสู้เป็นตัวเดียวกับ `design/monsters/tools/sim_survival.py` ใช้ดัน 7 ที่มอนเลเวล 99 กับบิ้วตัวอย่าง 14 แบบ\n');
put('ช่องความยาก = HP ที่เสียต่อการสู้ 1 ครั้ง (ค่ากลาง) ฝูง / บอส (เวลาฆ่าบอส, บิ้วที่ยังรอดบอสเมื่อหลบเก่ง) เป้าคือเท่ากับแถวแรกช่องปกติ\n\n## ของแต่ละระดับให้พลังเท่าไร\n\n| ของที่ใส่ | ดาเมจเป้าเดียว | ดาเมจฝูง | HP | ปกติ | ทรมาน I | ทรมาน II | ทรมาน III | ทรมาน IV |\n|---|---|---|---|---|---|---|---|---|');
const line = (n, r) => put(`| ${n} | ×${r.dps.toFixed(2)} | ×${r.pk.toFixed(2)} | ×${r.hp.toFixed(2)} | ${r.d.map(cell).join(' | ')} |`), R0 = {}; for (const [n, L] of RES) line(n, (R0[n] = row(L)));
put('\n## ฟาร์มจริงตามกติกาดรอป (ยังไม่นับดาวบาป)\n\nวนลงครบทุกดัน เริ่มจากของตำนานค่ากลางๆ ใส่ของที่ดีกว่า ย่อยที่เหลือ และตีบวกเมื่อวัสดุพอ 1 รอบราว 7 นาที\n\n| หลังลง | ดาเมจเป้าเดียว | ดาเมจฝูง | HP | ปกติ | ทรมาน I | ทรมาน II | ทรมาน III | ทรมาน IV |\n|---|---|---|---|---|---|---|---|---|');
for (const n of AT) line(`${n} รอบ (${(n * 7 / 60).toFixed(0)} ชม.)`, row(CK[n]));
const T = R0[GEAR[0][0]].d[0], a = need(0, 0).d[4], b = need(X.R.STAR.dmg, X.R.STAR.hp), dust = L => med(L.map(pl => { let s = 0; for (const i in pl.endgame.d) s += pl.endgame.d[i].star; return s; }));
put('\n## ดาวบาป: แหล่งพลังที่เติมช่องว่าง\n\n| ขั้นดาวรวม (จาก 70) | พลังที่ได้ | ฝูงทรมาน IV | บอสทรมาน IV | บิ้วที่รอดบอสเมื่อหลบเก่ง |\n|---|---|---|---|---|');
for (const n of [0, 20, 35, 50, 70]) { stars0(n); const r = row(last).d[4], q = X.starPower(); put(`| ${n} | ดาเมจ +${((q.dmg - 1) * 100).toFixed(0)}% HP +${((q.hp - 1) * 100).toFixed(0)}% | ${pct(r[0].lost)} | ${pct(r[1].lost)} (${Math.round(r[1].t)} วิ) | ${r[1].live}/14 |`); } stars0(0);
put(`\nจำนวนขั้นดาวที่ได้ระหว่างทาง (ค่ากลาง): ${AT.map(n => `${n} รอบ ${dust(CK[n])} ขั้น`).join(' · ')}`);
put(`\n## สรุป\n
- เป้าคือเสีย HP เท่าความยากปกติ: ฝูง ${pct(T[0].lost)} บอส ${pct(T[1].lost)}
- ของที่ฟาร์มได้จริงหลัง 210 รอบให้ดาเมจราว ×${row(last).dps.toFixed(2)} แต่ HP แทบไม่เพิ่ม (ตีบวกเพิ่มค่าพื้นฐานของอาวุธมาก แต่เกราะเพิ่ม DEF นิดเดียว) ทรมาน IV จึงยังเสีย ฝูง ${pct(a[0].lost)} บอส ${pct(a[1].lost)} **ไม่ผ่านแบบสบาย ต้องหลบเก่งเกือบตลอด**
- ของตีบวก +10 ที่มี ★ ทุกชิ้นผ่านฝูงได้ แต่บอสยังเสียเกินเป้า และหาครบยากมาก ช่องว่างจริงคือความทนทาน ไม่ใช่ดาเมจ
- ดาวบาปเต็ม 70 ขั้น (ดาเมจ +${(70 * X.R.STAR.dmg * 100).toFixed(0)}% HP +${(70 * X.R.STAR.hp * 100).toFixed(0)}%) พากลับมาที่ ฝูง ${pct(b.d[4][0].lost)} บอส ${pct(b.d[4][1].lost)} ใกล้เป้า จึงใช้ตัวเลขนี้
- ตัวจำลองฟาร์มไม่ได้เปลี่ยนค่าสุ่มหรือสลักพลัง ผู้เล่นที่ทำสองอย่างนี้จะไปถึงเร็วกว่าตาราง`);
console.log('\nเป้า ฝูง', pct(T[0].lost), 'บอส', pct(T[1].lost), '| ไม่มีดาว', pct(a[0].lost), pct(a[1].lost), '| ดาวเต็ม', pct(b.d[4][0].lost), pct(b.d[4][1].lost)); console.log(JSON.stringify(NORM));
if (process.argv.includes('--fit')) for (const dmg of [0, 0.001, 0.002, 0.003]) for (const hp of [0.002, 0.004, 0.006, 0.008, 0.01, 0.012]) { const r = need(dmg, hp).d[4]; console.log(dmg, hp, pct(r[0].lost), pct(r[1].lost), r[1].live); }
if (WRITE) { save({ NORM0: NORM }); fs.writeFileSync(path.join(DIR, 'power_report.md'), OUT.join('\n') + '\n'); }
module.exports = { T, b };
