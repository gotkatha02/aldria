#!/usr/bin/env node
// build_demo.js — รวมหน้าทดลองเป็นไฟล์เดียว demo/aldria_endgame.html เปิดบนมือถือได้   node game/endgame/tools/build_demo.js
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const F = [...['data', 'moves', 'pen', 'fx', 'boxes'].map(f => 'mobs/src/' + f + '.js'), ...['data', 'balance', 'rules', 'art'].map(f => 'endgame/src/' + f + '.js'), 'mobs/src/mobs.js'];
fs.writeFileSync(path.join(R, 'endgame/demo/aldria_endgame.html'), rd('endgame/demo/page.html').replace('<!--CODE-->', () => F.map(f => '<script>\n' + rd(f).replace(/<\/script/g, '<\\/script') + '\n</script>').join('\n')));
