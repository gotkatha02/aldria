// รวมหน้าทดลองเป็นไฟล์เดียว demo/aldria_minions.html   ใช้: node game/minions/tools/build_demo.js
'use strict';
const fs = require('fs'), path = require('path'), H = path.join(__dirname, '..'), G = path.join(H, '..'), dev = fs.readFileSync(path.join(G, 'index.dev.html'), 'utf8');
const src = [...dev.matchAll(/<script src="((?:mobs|heroes|minions)\/src\/[^"]+)"/g)].map(m => m[1]).filter(f => fs.existsSync(path.join(G, f)));      // ลำดับเดียวกับเกมจริง
const tag = f => `<script>\n${fs.readFileSync(f, 'utf8').replace(/<\/script/g, '<\\/script')}</script>`, out = path.join(H, 'demo/aldria_minions.html');
fs.writeFileSync(out, fs.readFileSync(path.join(H, 'demo/index.html'), 'utf8').replace('<!--SCRIPTS-->', () => src.map(f => tag(path.join(G, f))).join('\n')).replace('<script src="demo.js"></script>', () => tag(path.join(H, 'demo/demo.js'))));
console.log('demo/aldria_minions.html', Math.round(fs.statSync(out).size / 1024), 'KB', src.length, 'ไฟล์');
