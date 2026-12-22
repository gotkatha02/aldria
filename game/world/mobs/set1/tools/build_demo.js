// รวมหน้าทดลองเป็นไฟล์เดียว ส่งเปิดบนมือถือได้   ใช้: node game/world/mobs/set1/tools/build_demo.js [ไฟล์ปลายทาง]
'use strict';
const fs = require('fs'), path = require('path'), H = path.join(__dirname, '..'), out = process.argv[2] || path.join(H, 'aldria_worldmobs1.html');
fs.writeFileSync(out, fs.readFileSync(path.join(H, 'index.html'), 'utf8').replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${fs.readFileSync(path.join(H, f), 'utf8').replace(/<\/script/g, '<\\/script')}</script>`));
console.log(path.basename(out), Math.round(fs.statSync(out).size / 1024), 'KB');
