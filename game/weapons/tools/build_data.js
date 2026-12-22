// data/looks.json (แบบจากสาขา orders) -> src/looks.js สำหรับเบราว์เซอร์และ node     รัน: node game/weapons/tools/build_data.js
'use strict';
const fs = require('fs'), path = require('path'), L = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/looks.json'), 'utf8')), F = Object.keys(L.families), fam = {}; for (const f of F) fam[f] = L.families[f].paint;
const names = {}; for (const k in L.names) { names[k] = {}; for (const n in L.names[k]) { const v = L.names[k][n], i = F.indexOf(v); names[k][n] = i < 0 ? v : i; } }
const body = `// looks.js — สร้างโดย tools/build_data.js จาก data/looks.json ห้ามแก้มือ\n(function () {\n  const F = ${JSON.stringify(fam)}, N = ${JSON.stringify(names)}, K = Object.keys(F); for (const k in N) for (const n in N[k]) if (typeof N[k][n] === 'number') N[k][n] = K[N[k][n]];\n  const W = globalThis.AldriaWeapons = globalThis.AldriaWeapons || {}; W.LOOKS = { families: F, names: N, groups: ${JSON.stringify(L.groups)} };\n})();\n`;
if (require.main === module) { fs.writeFileSync(path.join(__dirname, '../src/looks.js'), body); console.log('src/looks.js', Math.round(body.length / 1024), 'KB', F.length, 'ตระกูล'); }
module.exports = { body };
