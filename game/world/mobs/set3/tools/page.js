// เปิดมอนโซน 7–9 ใน Chrome แบบไม่มีหน้าจอ ใช้ร่วมกันทุกเครื่องมือในโฟลเดอร์นี้   ต้องมี playwright (NODE_PATH) และ Chrome (ตัวแปร CHROME)
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../../../..'), OUR = [7, 8, 9].map(z => `world/mobs/art_z0${z}.js`);
const FILES = ['mobs/src/data.js', 'mobs/src/moves.js', 'mobs/src/pen.js', 'mobs/src/fx.js', 'mobs/src/boxes.js', 'world/src/mobs.js', 'world/mobs/roster.js', ...OUR, 'mobs/src/mobs.js'].filter(f => fs.existsSync(path.join(R, f)));
const FLOOR = { zone7: ['#eef4fb', '#dfeaf5', '#b9cfe6'], zone8: ['#b5683f', '#a85e38', '#c98257'], zone9: ['#4d8f56', '#457f4c', '#6aa860'] };      // สีพื้น ลายตาราง เส้น จากใบของโซน
async function open(o) {
  o = o || {}; let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/npm-tools/node_modules/playwright'); }
  const b = await pw.chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-gpu'] }), p = await b.newPage({ viewport: { width: 1000, height: 700 } }), err = []; p.on('pageerror', e => err.push(e.stack || String(e)));
  await p.setContent('<body style="margin:0"></body>'); if (o.plain) await p.evaluate(() => { delete window.OffscreenCanvas; });
  for (const f of FILES) await p.addScriptTag({ content: fs.readFileSync(path.join(R, f), 'utf8') + `\n//# sourceURL=${f}` }); if (err.length) { console.error(err.join('\n')); process.exit(1); }
  return { b, p, err };
}
module.exports = { open, FILES, FLOOR, R };
