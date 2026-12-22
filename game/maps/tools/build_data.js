// ดึงเฉพาะที่ระบบแมพใช้จาก design/monsters/monsters.json -> src/data.js   (node game/maps/tools/build_data.js)
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '../../../design/monsters/monsters.json');
function build() {
  const m = JSON.parse(fs.readFileSync(src, 'utf8'));
  const D = {
    dungeons: m.dungeons.map(d => {
      const mine = m.monsters.filter(x => x.dungeon === d.no), one = k => { const x = mine.find(y => y.kind === k); return { name: x.name, role: x.role }; };
      return { no: d.no, name: d.name, sin: d.sin, realm: d.realm, lv: d.lv, mood: d.mood,
        normals: mine.filter(x => x.kind === 'normal').map(x => ({ name: x.name, role: x.role, pack: x.pack })),
        elite: one('elite'), miniboss: one('miniboss'), boss: one('boss') };
    }),
    difficulties: m.difficulty.map(d => ({ name: d.name, eliteMods: d.elite_mods })),
    eliteMods: m.elite_mods.map(x => x.name),
  };
  return `// สร้างโดย tools/build_data.js จาก design/monsters/monsters.json ห้ามแก้มือ
(function (root) {
  const DATA = ${JSON.stringify(D, null, 1)};
  if (typeof module !== 'undefined' && module.exports) module.exports = { DATA };
  else root.AldriaMaps = Object.assign(root.AldriaMaps || {}, { DATA });
})(typeof self !== 'undefined' ? self : this);
`;
}
if (require.main === module) { fs.writeFileSync(path.join(__dirname, '../src/data.js'), build()); console.log('src/data.js'); }
module.exports = { build };
