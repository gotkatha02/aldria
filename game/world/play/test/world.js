// world.js — เกมจริงกับโลกเปิดทั้งใบใน node ไม่มีหน้าจอ   const G = require('./world.js');  G.world.enter('z01_f1', {});  G.step();
// G.step() = บอตคิดหนึ่งครั้งแล้วเกมเดินหนึ่งก้าว (1/60 วิ) นาฬิกาของโลกเดินตาม   G.skip(วินาที) = เวลาผ่านไปโดยไม่เล่น
'use strict';
const path = require('path'), fs = require('fs'), ROOT = path.resolve(__dirname, '../../../..'), at = (...p) => path.join(ROOT, ...p); global.window = global; require(at('design/planner/data.js')); const items = require(at('game/items/data.js')), numbers = at('design/world/world_data.json');
if (fs.existsSync(numbers)) { const WD = globalThis.AldriaWorldData = require(at('design/world/world.js')); globalThis.ALDRIA_WORLD_DATA = JSON.parse(fs.readFileSync(numbers, 'utf8')); WD.addPowers(globalThis.ALDRIA_WORLD_DATA, globalThis.ALDRIA_DATA, items); }      // ตัวเลขของใบ 60 ถ้ามี
const G = require(at('game/tools/headless.js')); require(at('game/src/59_world.js')); require(at('game/world/play/src/bot.js'));
for (const d of fs.readdirSync(at('game/world/zones')).sort()) for (const f of fs.readdirSync(at('game/world/zones', d)).filter(f => /^map.*\.js$/.test(f)).sort()) require(at('game/world/zones', d, f));
// ผู้เล่นทั่วไปของทุ่ง: สวมของที่ทุ่งดรอปใน 6 เลเวลหลังสุด ตีบวกพอประมาณ ไม่มีของตำนาน (แบบเดียวกับที่ใบ 60 ใช้ตั้งเกณฑ์ 3–5 ที)
const WD = globalThis.ALDRIA_WORLD_DATA ? globalThis.AldriaWorldData.create(globalThis.ALDRIA_WORLD_DATA, G.sys) : null; G.fieldHero = (st, lv) => {
  if (!WD || lv < 2) return G.testHero(st.sin, lv, st.title); const pl = G.blankHero(st.sin, st.title), S = pl.inv, sys = G.sys, SL = sys.SLOT, r = globalThis.AldriaWorldData.seeded(st.title + lv), zone = l => G.world.K.ZONES.find(z => z.n && l <= z.lv[1]).n; G.starterGear(pl, G.weaponOf(pl)); pl.level = lv; sys.setPlayer(S, { lv }); const t = G.weaponOf(pl), line = sys.D.armourLine[t], worth = it => it.lv * (1 + 0.12 * it.rar);
  S.gold = 1e9; for (const k in S.mats) S.mats[k] += 400; for (const s of sys.SLOTS) { if (s === SL.s && !sys.usesShield(t)) continue; let best = null; for (let i = 0; i < 8; i++) { const l = Math.max(1, lv - i % 6), it = WD.roll(r, zone(l), i % 3 ? 'elite' : 'normal', l, { weapon: t }, s); if (s === SL.w) it.type = t; else if (it.type) it.type = line; if (!best || worth(it) > worth(best)) best = it; } const x = sys.put(S, best); sys.equip(S, x.id); for (let i = 0; i < (s === SL.w ? 5 : 3); i++) sys.upgrade(S, S.equip[s].id, S.equip[s].aff.length ? 0 : undefined); }
  S.bag.length = 0; S.gold = 0; G.autoBuild(pl); return pl;
};
let clock = 1.8e12; G.world.now = () => clock; G.skip = s => { clock += s * 1000; }; G.step = () => { G.world.botStep(G.W, G.input); G.tickFight(1 / 60); clock += 1000 / 60; }; module.exports = G;
