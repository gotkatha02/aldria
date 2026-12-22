// รวมหน้าทดลองเป็นไฟล์เดียว set4/index.html (เปิดบนมือถือได้เลย)   ใช้: node game/world/mobs/set4/tools/build_demo.js
const fs = require('fs'), path = require('path'), S = path.join(__dirname, '..'), G = path.join(S, '../../..'), rd = f => fs.readFileSync(f, 'utf8');
const src = [...['data', 'moves', 'pen', 'fx'].map(f => `mobs/src/${f}.js`), 'world/src/mobs.js', 'world/mobs/roster.js', ...[10, 11, 12].map(z => `world/mobs/art_z${z}.js`), 'mobs/src/mobs.js'];
const tag = f => `<script>\n${rd(f).replace(/<\/script/g, '<\\/script')}</script>`;
fs.writeFileSync(path.join(S, 'index.html'), rd(path.join(S, 'demo/page.html')).replace('<!--SCRIPTS-->', () => src.map(f => tag(path.join(G, f))).join('\n')).replace('<script src="demo.js"></script>', () => tag(path.join(S, 'demo/demo.js'))));
console.log('set4/index.html', Math.round(fs.statSync(path.join(S, 'index.html')).size / 1024), 'KB');
