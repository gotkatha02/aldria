#!/usr/bin/env node
// export.js — เขียนข้อมูลท้ายเกมจาก src/data.js กับ balance.js ออกเป็น JSON และตารางใน design/endgame   node game/endgame/tools/export.js [--check]
'use strict';
const fs = require('fs'), path = require('path'), X = require('../src/rules.js'), DIR = path.join(__dirname, '../../../design/endgame'), CHECK = process.argv.includes('--check'), M = require('../../../design/monsters/monsters.json'), B = M.monsters.find(m => m.name === X.D.BASE), A = B.at[0], UNIT = M.levels[98].damage_unit;
const TAKES = { 'แสง': { 'แสง': 0.88, 'มืด': 1.06 }, 'มืด': { 'มืด': 0.88, 'แสง': 1.06 }, 'น้ำ': { 'น้ำ': 0.88, 'ลม': 1.06 } };
const guards = { version: 1, about: 'บอสผู้เฝ้าหลุมดาวตก 3 ตัว รูปแบบเดียวกับ design/monsters/monsters.json (monsters + bosses) สร้างจาก game/endgame/src/data.js ห้ามแก้มือ ค่า at คือหลุมระดับ 1',
  monsters: X.GUARDS.map(g => { const hp = Math.round(A.hp * g.hp_k), hit = +(A.basic_hit * g.dmg_k).toFixed(1); return { dungeon: 0, dungeon_name: g.dungeon_name, sin: null, kind: 'boss', name: g.name, source: g.source, role: g.role, element: g.element, look: g.look, status: null, note: g.note, level: [99, 99], hp_mult: +(B.hp_mult * g.hp_k).toFixed(3), dmg_mult: +(B.dmg_mult * g.dmg_k).toFixed(3), melee: g.melee, interval: g.interval, speed: g.speed, pack: null, dungeon_scale: 1, dungeon_hp_scale: 1, takes_from_element: Object.assign({}, TAKES[g.element]), skills: g.skills, at: [{ level: 99, hp, basic_hit: hit, skills: Object.fromEntries(g.skills.map(s => [s.key, s.lethal ? +(UNIT * 1.3 / 0.03).toFixed(1) : +(hit * s.dmg).toFixed(1)])) }] }; }),
  bosses: Object.fromEntries(X.D.GUARDS.map(g => [g.name, { sin_mech: g.sin_mech, melee: g.melee, attacks: g.attacks.map(a => a.slice(0, 7)), mech: g.mech, phases: g.phases }])) };
const all = { version: 1, about: 'กติกาท้ายเกม สร้างจาก game/endgame/src/data.js กับ balance.js ห้ามแก้มือ', rules: X.R, powers_by_dungeon: X.POWERS, mods: X.MODS.map(m => ({ id: m.id, class: X.D.CLASS[m.c], name: m.name, text: m.text, look: m.look, reward: X.rewardOf(m.id), effect: m.fx })), twists: X.TWISTS, relics: X.RELICS, dungeon_scale: X.B.NORM };
const T = L => L.map(r => '| ' + r.join(' | ') + ' |').join('\n'), md = `## ม็อด ${X.MODS.length} แบบ

| ระดับ | ม็อด | ผล | รางวัล |
|---|---|---|---|
${T(X.MODS.map(m => [X.D.CLASS[m.c], m.name, m.text, '+' + Math.round(X.rewardOf(m.id) * 100) + '%']))}

## ของเฉพาะดัน

| ดัน | เซ็ตบอส | พลังตำนาน |
|---|---|---|
${T(M.dungeons.map(d => [d.no + ' ' + d.name, 'เซ็ตของบาป' + d.sin, X.POWERS[d.no].join(' · ')]))}

## เรื่องประจำรอบ

${T([['เรื่อง', 'ผล'], ['---', '---'], ...X.TWISTS.map(t => [t.name, t.text])])}

## ดวงกติกา

${T([['ดวง', 'กติกาที่เปลี่ยน', 'วิธีเล่นที่เปลี่ยน'], ['---', '---', '---'], ...X.RELICS.map(t => [t.name, t.text, t.play])])}

## ผู้เฝ้าหลุมดาวตก

${X.D.GUARDS.map(g => `### ${g.name}\n\n${g.note}\n\n${T([['ท่า', 'เตือน', 'คูลดาวน์', 'ดาเมจ', 'พื้นที่', 'หมายเหตุ'], ['---', '---', '---', '---', '---', '---'], ...g.attacks.map(a => [a[0], a[2] ? a[2] + ' วิ' : '-', a[3] + ' วิ', a[4] === 'ตาย' ? 'ท่าตาย' : '×' + a[4], a[5], a[6] || '-'])])}\n\n${g.mech.map(m => '- ' + m).join('\n')}\n- เฟส: ${g.phases.map(p => p[0] + '% ' + p[1]).join(' · ')}`).join('\n\n')}
`;
let bad = 0; const out = (f, t) => { const p = path.join(DIR, f), was = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''; if (CHECK) { if (was !== t) { bad++; console.log('ไม่ตรงกับ src: ' + f); } } else fs.writeFileSync(p, t); };
out('guardians.json', JSON.stringify(guards, null, 1) + '\n'); out('endgame.json', JSON.stringify(all, null, 1) + '\n'); const p = path.join(DIR, 'README.md'), a = '<!-- TABLES START -->', b = '<!-- TABLES END -->'; if (fs.existsSync(p)) { const s = fs.readFileSync(p, 'utf8'); out('README.md', s.slice(0, s.indexOf(a) + a.length) + '\n' + md + s.slice(s.indexOf(b))); }
if (CHECK) process.exit(bad ? 1 : 0);
