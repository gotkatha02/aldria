// คัดส่วนของใบ 28 จาก weapon_looks.json (สาขา orders) มาเป็น data/looks.js:  git show origin/orders:weapon_looks.json > /tmp/wl.json && node game/weapons/ranged/tools/looks.js /tmp/wl.json
const fs = require('fs'), L = JSON.parse(fs.readFileSync(process.argv[2])), K = L.groups['28'], names = {}; for (const k of K) names[k] = L.names[k];
const paint = {}; for (const f in L.families) paint[f] = L.families[f].paint;
fs.writeFileSync(require('path').join(__dirname, '../data/looks.js'), '// สร้างจาก weapon_looks.json ด้วย tools/looks.js ห้ามแก้มือ\n(globalThis.AldriaRanged = globalThis.AldriaRanged || {}).LOOKS = ' + JSON.stringify({ paint, names }) + ';\n');
