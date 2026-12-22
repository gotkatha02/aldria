// รวมหน้าทดลองเป็นไฟล์เดียว set5/index.html   ใช้: node game/world/mobs/set5/tools/build_demo.js
'use strict';
const fs = require('fs'), path = require('path'), S = path.join(__dirname, '..'), G = path.join(S, '../../..'), rd = f => fs.readFileSync(f, 'utf8');
const src = [...['data', 'moves', 'pen', 'fx', 'boxes'].map(f => `mobs/src/${f}.js`), 'world/src/mobs.js', 'world/mobs/roster.js', ...[13, 14, 15].map(z => `world/mobs/art_z${z}.js`), 'mobs/src/mobs.js'];
const tag = f => `<script>\n${rd(f).replace(/<\/script/g, '<\\/script')}</script>`, out = path.join(S, 'index.html');
fs.writeFileSync(out, rd(path.join(S, 'demo/page.html')).replace('<!--SCRIPTS-->', () => src.map(f => tag(path.join(G, f))).join('\n')).replace('<script src="demo.js"></script>', () => tag(path.join(S, 'demo/demo.js'))));
console.log('set5/index.html', Math.round(fs.statSync(out).size / 1024), 'KB');
