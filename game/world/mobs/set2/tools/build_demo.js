// tools/build_demo.js — รวมหน้าทดลองเป็นไฟล์เดียวไว้ส่งดูบนมือถือ (ไม่ต้อง commit)   node game/world/mobs/set2/tools/build_demo.js [ไฟล์.html]
'use strict';
const fs = require('fs'), path = require('path'), H = path.join(__dirname, '..'), out = process.argv[2] || '/tmp/aldria_worldmobs2.html';
fs.writeFileSync(out, fs.readFileSync(path.join(H, 'index.html'), 'utf8').replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${fs.readFileSync(path.join(H, f), 'utf8').replace(/<\/script/g, '<\\/script')}</script>`)); console.log(out, Math.round(fs.statSync(out).size / 1024) + ' KB');
