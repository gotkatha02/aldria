// world.js — เกมจริงกับโลกเปิดทั้งใบใน node ไม่มีหน้าจอ   const G = require('./world.js');  G.world.enter('z01_f1', {});  G.step();
// G.step() = บอตคิดหนึ่งครั้งแล้วเกมเดินหนึ่งก้าว (1/60 วิ) นาฬิกาของโลกเดินตาม   G.skip(วินาที) = เวลาผ่านไปโดยไม่เล่น
'use strict';
const path = require('path'), fs = require('fs'), ROOT = path.resolve(__dirname, '../../../..'), at = (...p) => path.join(ROOT, ...p); global.window = global; require(at('design/planner/data.js')); const items = require(at('game/items/data.js')), numbers = at('design/world/world_data.json');
if (fs.existsSync(numbers)) { const WD = globalThis.AldriaWorldData = require(at('design/world/world.js')); globalThis.ALDRIA_WORLD_DATA = JSON.parse(fs.readFileSync(numbers, 'utf8')); WD.addPowers(globalThis.ALDRIA_WORLD_DATA, globalThis.ALDRIA_DATA, items); }      // ตัวเลขของใบ 60 ถ้ามี
const G = require(at('game/tools/headless.js')); require(at('game/src/59_world.js')); require(at('game/world/play/src/bot.js'));
for (const d of fs.readdirSync(at('game/world/zones')).sort()) for (const f of fs.readdirSync(at('game/world/zones', d)).filter(f => /^map.*\.js$/.test(f)).sort()) require(at('game/world/zones', d, f));
let clock = 1.8e12; G.world.now = () => clock; G.skip = s => { clock += s * 1000; }; G.step = () => { G.world.botStep(G.W, G.input); G.tickFight(1 / 60); clock += 1000 / 60; }; module.exports = G;
