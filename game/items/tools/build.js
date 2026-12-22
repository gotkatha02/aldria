// สร้าง data.js จากเอกสารดีไซน์ และรวมหน้าทดสอบเป็น aldria_items.html ไฟล์เดียว
// ใช้ (จากโฟลเดอร์บนสุดของ repo):  node game/items/tools/build.js
'use strict';
const fs = require('fs'), path = require('path');
const HERE = path.join(__dirname, '..'), REPO = path.join(HERE, '..', '..');
const read = p => fs.readFileSync(path.join(REPO, p), 'utf8');
const json = p => JSON.parse(read(p));
require(path.join(REPO, 'design/planner/data.js'));
const P = globalThis.ALDRIA_DATA;
const items = json('design/items/items.json'), mon = json('design/monsters/monsters.json');
const world = json('NightCamp_World.json'), tempo = json('design/skills/skills.json').rules.weapon_tempo;

const RENAME = { 'คาทาร์': 'กรงเล็บ', 'คาตานะ': 'ดาบ', 'โนดาจิ': 'ดาบใหญ่' };
const STAT = { DEF: 'def', MDEF: 'mdef', HP: 'hp', FLEE: 'flee', HIT: 'hit', VIT: 'vit', AGI: 'agi', DEX: 'dex', INT: 'int',
  SP: 'sp', 'คริ': 'crit', 'ความเร็ว': 'move' };
const PART = { 'เสื้อ': 'เสื้อ', 'กางเกง': 'กางเกง (รวมรองเท้า)', 'เครื่องประดับ': 'เครื่องประดับ' };
const LINES = ['เกราะหนัก', 'หนังเบา', 'ผ้าเวท', 'พราน'];

const weaponNames = {};
for (const w of world.Weapons) {
  if (w['เซ็ตตามชื่อ']) continue;                       // ชื่อเซ็ตบอสเดิม
  const t = RENAME[w['ประเภท']] || w['ประเภท'];
  (weaponNames[t] = weaponNames[t] || []).push([w['เลเวล'], w['อาวุธ']]);
}
for (const t in weaponNames) {
  if (!(t in tempo)) throw new Error('ไม่รู้จักประเภทอาวุธ ' + t);
  weaponNames[t].sort((a, b) => a[0] - b[0]);
}
const bossSets = new Set(world.Sets.filter(s => !LINES.includes(s['สาย'])).map(s => s['เซ็ต']));
const bossParts = new Set(world.Parts.filter(p => bossSets.has(p['เซ็ต'])).map(p => p['ชื่อ']));
const gearNames = type => world.Gear.filter(g => g['ประเภท'] === type && !bossParts.has(g['ชื่อ']) && !/Prestige/.test(g['ชื่อ']))
  .map(g => [g.Lv, g['ชื่อ']]).sort((a, b) => a[0] - b[0]);

const armour = {};
for (const line of LINES) {
  armour[line] = world.Sets.filter(s => s['สาย'] === line).sort((a, b) => a['เลเวล'] - b['เลเวล']).map(s => {
    const out = { lv: s['เลเวล'] };
    for (const p of world.Parts.filter(q => q['เซ็ต'] === s['เซ็ต'])) {
      const stats = {};
      for (const seg of p['ค่า'].split('·').slice(1)) {
        const m = seg.match(/^\s*(.+?)\s*\+([\d.]+)%?\s*$/);
        if (!m || !STAT[m[1]]) throw new Error('อ่านค่าไม่ออก: ' + p['ค่า']);
        stats[STAT[m[1]]] = Number(m[2]);
      }
      out[PART[p['ช่อง']]] = { name: p['ชื่อ'], stats };
    }
    if (Object.keys(out).length !== 4) throw new Error('ชุดไม่ครบ 3 ชิ้น: ' + s['เซ็ต']);
    return out;
  });
}
const armourLine = {};
for (const [w, line] of Object.entries(P.survival.ARMOUR_LINE)) armourLine[RENAME[w] || w] = line;
for (const t in tempo) if (!armourLine[t]) throw new Error('อาวุธไม่มีสายเกราะ: ' + t);

const data = {
  power: P.power, tempo, caster: P.consts.CASTER, weapons: P.weapons, shieldWeapons: P.survival.SHIELD_WEAPONS, armourLine,
  affixes: items.affixes.map(({ key, text, slots, only, unit, lv1, lv99 }) => ({ key, text, slots, only, unit, lv1, lv99 })),
  powers: items.legendary_powers.map(p => ({ name: p.name, cat: p.cat, slots: p.slots, use_on: p.use_on, tiers: p.tiers.map(t => t.text) })),
  sets: items.boss_sets.map(s => ({ sin: s.sin, boss: s.boss, name: s.name, pieces: s.pieces.map(x => x.replace(/ \(.*\)$/, '')),
    two: s.two.text, three: s.three.tiers.map(t => t.text) })),
  elements: ['ไฟ', 'น้ำ', 'ลม', 'ดิน', 'มืด', 'แสง', 'พิษ'],
  weaponNames, helmetNames: gearNames('หมวก'), shieldNames: gearNames('โล่'), armour,
  dungeons: mon.dungeons.map(({ no, sin, lv, name }) => ({ no, sin, lv, name })),
  monsters: mon.monsters.map(({ dungeon, kind, name, level }) => ({ dungeon, kind, name, level })),
};
fs.writeFileSync(path.join(HERE, 'data.js'), '/* สร้างโดย game/items/tools/build.js ห้ามแก้มือ */\n(function (g) { const D = ' + JSON.stringify(data) +
  ";\n  if (typeof module !== 'undefined' && module.exports) module.exports = D; else g.AldriaItemsData = D;\n})(typeof window !== 'undefined' ? window : globalThis);\n");

// หน้าทดลองไฟล์เดียว: ระบบไอเท็ม + อัศวิน + หน้าตาไอเท็ม + แมพ   ไฟล์ที่ใบอื่นยังไม่รวมเข้ามาข้ามไปก่อน
const G = f => 'game/' + f, art = fs.readdirSync(path.join(REPO, 'game/maps/art')), has = f => fs.existsSync(path.join(REPO, f));
const files = [
  'design/planner/data.js', 'design/planner/engine.js',
  ...['config', 'grid', 'layouts', 'data', 'town', 'gen', 'nav', 'spots', 'pit'].map(f => G(`maps/src/${f}.js`)),
  ...['kit', 'common', 'spots', 'looks'].map(f => G(`maps/art/${f}.js`)), ...art.filter(f => /^d\d/.test(f)).sort().map(f => G('maps/art/' + f)), G('maps/art/mobs.js'), G('maps/view/render.js'),
  ...['data', 'model', 'weapons', 'moves', 'render', 'hero'].map(f => G(`heroes/src/${f}.js`)),
  ...['gear', 'words', 'sets', 'lines', 'extras'].map(f => G(`gear/src/${f}.js`)), ...['powers', 'parts', 'dyes', 'wardrobe', 'ui'].map(f => G(`wardrobe/src/${f}.js`)), G('hats/src/hats.js'),
  ...['config', 'data', 'items', 'convert', 'loot', 'icons', 'ui'].map(f => G(`items/${f}.js`)), G('items/page/app.js'),
].filter(has);
const html = read('game/items/page/index.html').replace('<link rel="stylesheet" href="style.css">', () => '<style>\n' + read('game/items/page/style.css') + '</style>')
  .replace('<!--SCRIPTS-->', () => files.map(f => '<script>\n' + read(f).replace(/<\/script/g, '<\\/script') + '\n</script>').join('\n'));
fs.writeFileSync(path.join(HERE, 'aldria_items.html'), html);
console.log('aldria_items.html', (html.length / 1e6).toFixed(2), 'ล้านตัวอักษร', files.length, 'ไฟล์');
console.log('data.js: อาวุธ', Object.keys(weaponNames).length, 'ประเภท', 'พลัง', data.powers.length, 'เซ็ตบอส', data.sets.length);
