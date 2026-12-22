// รวมหน้าทดลองเป็นไฟล์เดียว demo/aldria_mobs.html   ใช้: node game/mobs/tools/build_demo.js
'use strict';
const fs = require('fs'), path = require('path'), H = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(H, f), 'utf8');
const src = ['data', 'moves', 'pen', 'fx', 'boxes', ...[1, 2, 3, 4, 5, 6, 7].map(i => 'art' + i).filter(f => fs.existsSync(path.join(H, 'src', f + '.js'))), 'mobs'].map(f => `src/${f}.js`);
const tag = f => `<script>\n${rd(f).replace(/<\/script/g, '<\\/script')}</script>`;
fs.writeFileSync(path.join(H, 'demo/aldria_mobs.html'), rd('demo/index.html').replace('<!--SCRIPTS-->', () => src.map(tag).join('\n')).replace('<script src="demo.js"></script>', () => tag('demo/demo.js')));
console.log('demo/aldria_mobs.html', Math.round(fs.statSync(path.join(H, 'demo/aldria_mobs.html')).size / 1024), 'KB', src.length, 'ไฟล์');
