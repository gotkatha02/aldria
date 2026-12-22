// ดึงชื่อบาป พลังบาป และแนวทางเริ่มต้นจาก design/build -> src/data.js     รัน: node game/hud/tools/build_data.js
'use strict';
const fs = require('fs'), path = require('path'), B = path.join(__dirname, '../../../design/build'), rd = f => JSON.parse(fs.readFileSync(path.join(B, f), 'utf8'));
const builds = rd('sample_builds.json').builds, sins = rd('sins.json').sins.map(s => ({ name: s.name, realm: s.realm, note: s.start_note, power: s.power, styles: builds.filter(b => b.sin === s.name).map(b => ({ id: b.title, title: b.title, weapon: b.weapon_type, gems: b.gems.slice(0, 4) })) }));
const body = `// data.js — สร้างโดย tools/build_data.js จาก design/build/sins.json และ sample_builds.json ห้ามแก้มือ\n(function (root) {\n  const D = (root.AldriaHudKit = root.AldriaHudKit || {});\n  D.SINS = ${JSON.stringify(sins, null, 1).replace(/\n/g, '\n  ')};\n  if (typeof module !== 'undefined') module.exports = D;\n})(typeof window !== 'undefined' ? window : globalThis);\n`;
if (require.main === module) { fs.writeFileSync(path.join(__dirname, '../src/data.js'), body); console.log('src/data.js', sins.length, 'บาป', sins.reduce((a, s) => a + s.styles.length, 0), 'แนวทาง'); }
module.exports = { body };
