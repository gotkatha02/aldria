// tools/page.js — เปิด Chrome พร้อมไฟล์ของโลกและภารกิจ ใช้ร่วมกันทุกเครื่องมือของใบนี้
'use strict'; const fs = require('fs'), path = require('path'), WP = require('../../tools/page.js'), G = WP.R;
const SRC = ['data', 'rules', 'field', 'game', 'icons', 'faces', 'ui'].map(f => `world/quests/src/${f}.js`), HUD = ['data', 'rules', 'icons'].map(f => `hud/src/${f}.js`);
module.exports = { SRC, HUD, G, WP, rd: f => fs.readFileSync(path.join(G, f), 'utf8'), has: f => fs.existsSync(path.join(G, f)), async open(o) { const q = await WP.open(Object.assign({ zones: ['z01_meadow'] }, o)); for (const f of HUD.concat(SRC).filter(f => fs.existsSync(path.join(G, f)))) await q.p.addScriptTag({ content: fs.readFileSync(path.join(G, f), 'utf8') + '\n//# sourceURL=' + f }); return q; } };
