#!/usr/bin/env node
// build_demo.js — รวมหน้าทดลองเป็นไฟล์เดียว demo/aldria_world_data.html เปิดบนมือถือได้ ไม่ต้องต่อเน็ต
'use strict';
const fs = require('fs'), path = require('path'), HERE = path.join(__dirname, '..'), ROOT = path.join(HERE, '../..'), read = f => fs.readFileSync(path.join(HERE, f), 'utf8'), D = JSON.parse(read('world_data.json')), S = JSON.parse(read('sim.json')), I = JSON.parse(read('demo/icons.json'));
I.src = 'data:image/webp;base64,' + fs.readFileSync(path.join(HERE, 'demo/icons.webp')).toString('base64'); const sim = { runs: S.runs.map(q => ({ style: q.style, rows: q.rows.map(r => [r.secs, r.deaths, r.tries]) })) };
const js = ['globalThis.WORLD_DATA=' + JSON.stringify(D), 'globalThis.SIM=' + JSON.stringify(sim), 'globalThis.ICONS=' + JSON.stringify(I), ...['game/items/config.js', 'game/items/data.js', 'game/items/items.js', 'design/world/world.js', 'design/world/demo/app.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8'))];
const out = read('demo/index.html').replace('<!--SCRIPTS-->', () => js.map(s => '<script>' + s.replace(/<\/script/g, '<\\/script') + '\n</script>').join('\n')); fs.writeFileSync(path.join(HERE, 'demo/aldria_world_data.html'), out); console.log('aldria_world_data.html', Math.round(out.length / 1024) + ' KB');
