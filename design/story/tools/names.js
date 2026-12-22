// tools/names.js — เก็บชื่อทั้งหมดที่บทอ้างถึงไว้ใน names.json เพื่อให้ตรวจชื่อได้แม้สาขานี้ยังไม่มีไฟล์ของโลกเปิด
//   node design/story/tools/names.js           อ่านจากไฟล์ในเครื่องก่อน ไม่มีจึงหยิบจากสาขา world-base กับ order/57-worldquest ด้วย git
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process'), R = path.join(__dirname, '../../..');
const from = {}, read = (f, branches) => { const p = path.join(R, f); if (fs.existsSync(p)) { from[f] = 'ในเครื่อง'; return fs.readFileSync(p, 'utf8'); } for (const b of branches || []) try { const t = execFileSync('git', ['show', `origin/${b}:${f}`], { cwd: R, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); from[f] = b; return t; } catch (e) { /* ลองสาขาถัดไป */ } throw new Error('หาไฟล์ไม่เจอ ' + f); };
const J = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));

// ---------- design/
const M = J('design/monsters/monsters.json'), I = J('design/items/items.json'), out = { v: 1 };
out.bosses = M.monsters.filter(m => m.kind === 'boss').map(m => ({ no: m.dungeon, sin: m.sin, name: m.name }));
out.dungeons = M.dungeons.map(d => ({ no: d.no, sin: d.sin, name: d.name }));
out.monsters = M.monsters.map(m => ({ name: m.name, kind: m.kind, dungeon: m.dungeon }));
out.powers = I.legendary_powers.map(p => p.name); out.sets = I.boss_sets.map(s => ({ name: s.name, boss: s.boss, pieces: s.pieces }));

// ---------- ชุดจากชิ้นส่วนมอนและคนในเมืองหลวง
const parts = read('game/wardrobe/src/parts.js'); out.partSets = [...parts.matchAll(/SETS\['([^']+)'\] = \{ from: \[([^\]]*)\]/g)].map(m => ({ name: m[1], from: m[2].split(',').map(s => s.trim().replace(/^'|'$/g, '')) }));
const town = read('game/maps/src/town.js'); out.people = [...town.matchAll(/\{ type: '(\w+)', name: '([^']+)',[^}]*?who: '([^']+)', hello: '([^']+)' \}/g)].map(m => ({ role: m[1], place: m[2], name: m[3], hello: m[4] }));

// ---------- โลกเปิด (world-base) และคนในเมืองของแต่ละโซน (ใบ 57)
const box = { module: { exports: {} }, console }; box.globalThis = box; box.self = box; vm.createContext(box); const run = f => vm.runInContext(read(f, ['world-base', 'order/57-worldquest']), box, { filename: f });
box.require = () => box.AldriaWorld; run('game/world/src/atlas.js'); run('game/world/src/mobs.js'); run('game/world/mobs/roster.js'); const W = box.AldriaWorld;
out.zones = W.ZONES.map(z => ({ n: z.n, name: z.name, town: z.town, lv: z.lv })); out.maps = Object.fromEntries(Object.values(W.MAPS).map(m => [m.id, { name: m.name, size: m.size, zone: m.zone }])); out.gates = W.DUNGEONS;
out.mobs = []; for (const z of W.ZONES) for (const m of W.MOBS[z.n] || []) out.mobs.push({ name: m.name, kind: m.kind, zone: z.n, lv: m.lv, at: m.at, part: m.part });
const Q = JSON.parse(read('game/world/quests/quests.json', ['order/57-worldquest', 'world-base'])); out.locals = {}; for (const z in Q.zones) for (const k in Q.zones[z].people) out.locals['z' + String(z).padStart(2, '0') + '.' + k] = Q.zones[z].people[k];
out.places57 = {}; for (const z in Q.zones) out.places57[z] = Object.fromEntries(Object.entries(Q.zones[z].places).map(([k, p]) => [k, [p.map, ...p.at, p.name]]));

const n = { บอส: out.bosses.length, ดัน: out.dungeons.length, พลัง: out.powers.length, เซ็ตบอส: out.sets.length, ชุดชิ้นส่วน: out.partSets.length, คนเมืองหลวง: out.people.length, โซน: out.zones.length, แมพ: Object.keys(out.maps).length, มอนโลก: out.mobs.length, คนในเมืองอื่น: Object.keys(out.locals).length };
fs.writeFileSync(path.join(__dirname, 'names.json'), JSON.stringify(out, null, 1) + '\n'); console.log(n); console.log(from);
