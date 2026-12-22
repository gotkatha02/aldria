// tools/page.js — เปิดชุดมอนโซน 4–6 ใน Chrome แบบไม่มีหน้าจอ ใช้ร่วมกันทุกเครื่องมือของใบนี้   ต้องมี playwright และ Chrome (ตัวแปร CHROME)
'use strict';
const fs = require('fs'), path = require('path'), G = path.join(__dirname, '../../../..');
// ลำดับเดียวกับ game/world/tools/page.js: ปากกาและท่ากลาง → ชื่อมอน → ภาพของโซน → ตัวเล่นท่า
const files = ['mobs/src/moves.js', 'mobs/src/pen.js', 'mobs/src/fx.js', 'world/src/mobs.js', 'world/mobs/roster.js', 'world/mobs/art_z04.js', 'world/mobs/art_z05.js', 'world/mobs/art_z06.js', 'mobs/src/mobs.js'].filter(f => fs.existsSync(path.join(G, f)));
const ZONES = [4, 5, 6], FLOOR = { 4: ['#ecca86', '#c98f4e'], 5: ['#a89a90', '#c9703f'], 6: ['#3f7f8f', '#7d6a55'] };       // สีพื้นจากใบของโซน
async function open(o) {
  o = o || {}; let pw; try { pw = require('playwright'); } catch (e) { try { pw = require('/opt/npm-tools/node_modules/playwright'); } catch (e2) { throw new Error('ไม่พบ playwright: ตั้ง NODE_PATH หรือ npm i -g playwright'); } }
  const b = await pw.chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-gpu'] }), p = await b.newPage({ viewport: { width: o.w || 1280, height: o.h || 800 } }), err = [];
  p.on('pageerror', e => err.push(e.stack || String(e))); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
  await p.setContent('<!doctype html><meta charset="utf-8"><body style="margin:0"></body>'); if (o.before) await p.evaluate(o.before);
  for (const f of files) await p.addScriptTag({ content: fs.readFileSync(path.join(G, f), 'utf8') + `\n//# sourceURL=${f}` });
  return { b, p, err, close: () => b.close() };
}
module.exports = { open, files, ZONES, FLOOR, G };
