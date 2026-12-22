// สร้าง src/data.js จาก design/monsters/monsters.json   ใช้: node game/mobs/tools/build_data.js
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../../..');
const src = JSON.parse(fs.readFileSync(path.join(R, 'design/monsters/monsters.json'), 'utf8'));
const mobs = src.monsters.map(m => ({ name: m.name, dungeon: m.dungeon, kind: m.kind, role: m.role, element: m.element, melee: m.melee,
  skills: m.skills.map(s => ({ key: s.key, name: s.name, card: s.card, tele: s.tele, area: s.area, lethal: s.lethal || undefined })) }));
const dungeons = src.dungeons.map(d => ({ no: d.no, name: d.name }));
fs.writeFileSync(path.join(__dirname, '../src/data.js'), `// สร้างโดย tools/build_data.js จาก design/monsters/monsters.json ห้ามแก้มือ
(function (root) {
  const A = root.AldriaMobs = root.AldriaMobs || {};
  A.DUNGEONS = ${JSON.stringify(dungeons)};
  A.DATA = [\n${mobs.map(m => '    ' + JSON.stringify(m)).join(',\n')}\n  ];
})(typeof self !== 'undefined' ? self : globalThis);
`);
console.log('มอน', mobs.length, 'ท่า', mobs.reduce((n, m) => n + m.skills.length, 0));
