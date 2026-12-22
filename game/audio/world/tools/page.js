// page.js — เปิดตัวเล่นจริงพร้อมเสียงโลกเปิดใน Chrome ใช้ในเทสต์และ tools/cpu.js   ฉากเรนเดอร์ใช้ C.scene ของ game/audio/tools/chrome.js ได้เลย
const fs = require('fs'), path = require('path'), C = require('../../tools/chrome.js'), { FILES } = require('../src'), R = path.join(__dirname, '../..');
module.exports = { ...C, async open(opts = {}) { const o = await C.open({ url: 'about:blank', ...opts }); if (o && !opts.url) for (const f of FILES) await o.page.addScriptTag({ content: fs.readFileSync(path.join(R, f + '.js'), 'utf8') }); return o; } };
