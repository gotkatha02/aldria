// tools/build.js — อ่านบทใน script/*.txt ตรวจชื่อกับ roster กับ atlas แล้วเขียน quests.json (ข้อมูล) กับ src/data.js (ไฟล์เดียวกันสำหรับเบราว์เซอร์)
//   node game/world/quests/tools/build.js      รูปแบบบทอยู่ใน README.md
'use strict';
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '../script'), W = require('../../src/atlas.js'); globalThis.AldriaWorld = W; require('../../src/mobs.js'); require('../../mobs/roster.js');
const KINDS = { talk: 1, give: 1, ask: 1, find: 1, view: 1, part: 1, kill: 1, boss: 1, gather: 1, escort: 1, skill: 1, upgrade: 1, chest: 1, go: 1 }, err = [];
const PARTS = {}; for (const z of W.ZONES) for (const m of W.MOBS[z.n] || []) PARTS[m.part] = m.name;
const cut = s => s.split('|').map(q => q.trim());

function zoneFile(f) {
  const Z = { people: {}, places: {}, items: {}, quests: [] }; let zone = -1, q = null, st = null, mode = null, no = 0; const bad = m => err.push(`${f}:${no} ${m}`);
  const mapId = m => { const id = m[0] === '@' ? m.slice(1) : m; return W.MAPS[id] ? id : (bad('ไม่มีแมพ ' + id), id); }, pl = p => { const k = p.replace('@', ''); if (!Z.places[k]) bad('ไม่มีจุด ' + k); return k; }, who = k => { if (!Z.people[k]) bad('ไม่มีคน ' + k); return k; };
  for (const raw of fs.readFileSync(path.join(D, f), 'utf8').split('\n')) {
    no++; const s = raw.trim(); if (!s) continue; let m;
    if (!q && (m = /^zone (\d+)$/.exec(s))) { zone = +m[1]; continue; }
    if (!q && (m = /^(who|place|item) (\w+) \| (.*)$/.exec(s))) { const c = m[3].split(' | ').map(v => v.trim()), k = m[2], town = W.ZONES[zone].maps[zone ? 1 : 0];
      if (m[1] === 'who') { const [x, y] = c[3].split(' ').map(Number); Z.people[k] = { name: c[0], short: c[1], match: c[2], map: town, at: [x, y] }; new RegExp(c[2]); } else if (m[1] === 'place') Z.places[k] = { map: mapId(c[0]), at: c[1].split(' ').map(Number), name: c[2] }; else { const [icon, color] = c[1].split(' '); Z.items[k] = { name: c[0], icon, color }; } continue; }
    if ((m = /^== (z\d\d-\d) \| (.*)$/.exec(s))) { const [title, w, kind, lv] = cut(m[2]); q = { id: m[1], zone, title, who: who(w), kind, lv: +lv, offer: [], steps: [], remind: '', end: [] }; Z.quests.push(q); st = null; mode = 'offer'; continue; }
    if (!q) { bad('อ่านไม่ออก: ' + s); continue; }
    if (s === '!') { mode = 'end'; continue; } if (s[0] === '?') { q.remind = s.slice(1).trim(); continue; }
    if ((m = /^(ok|title): ?(.*)$/.exec(s))) { q[m[1] === 'title' ? 'gives' : 'ok'] = m[2]; continue; }
    if (s[0] === '*') {
      const [a, text] = cut(s.slice(1)), w = a.split(/\s+/), k = w.shift(); st = { k, text }; mode = 'step'; q.steps.push(st); if (!KINDS[k]) bad('ไม่รู้จักขั้น ' + k); if (!text) bad('ไม่มีข้อความเป้าหมาย');
      const rest = []; for (const t of w) { if ((m = /^(limit|r)=(\d+)$/.exec(t))) st[m[1]] = +m[2]; else if ((m = /^no=(kill|skill)$/.exec(t))) st.no = m[1]; else rest.push(t); }
      const num = () => +rest.shift();
      if (k === 'talk' || k === 'ask') st.who = who(rest[0]);
      else if (k === 'give') { st.who = who(rest.shift()); st.n = num(); const t = rest.join(' '); if (t.startsWith('part:')) { st.part = t.slice(5); if (!PARTS[st.part]) bad('ไม่มีชิ้นส่วน ' + st.part); } else { st.item = t; if (!Z.items[t]) bad('ไม่มีของ ' + t); } }
      else if (k === 'find') { st.n = num(); st.item = rest.shift(); if (!Z.items[st.item]) bad('ไม่มีของ ' + st.item); st.at = rest.shift().split(',').map(pl); }
      else if (k === 'view') st.at = [pl(rest[0])]; else if (k === 'escort') { st.who = who(rest[0]); st.at = [pl(rest[1])]; }
      else if (k === 'part') { st.n = num(); st.part = rest.join(' '); if (!PARTS[st.part]) bad('ไม่มีชิ้นส่วน ' + st.part); st.mob = PARTS[st.part]; }
      else if (k === 'kill') { st.n = num(); st.mob = rest.join(' '); if (!W.mob(st.mob)) bad('ไม่มีมอน ' + st.mob); } else if (k === 'boss') { st.n = 1; st.mob = rest.join(' '); if (!W.mob(st.mob) || W.mob(st.mob).kind !== 'miniboss') bad('ไม่ใช่เจ้าถิ่น ' + st.mob); }
      else if (k === 'gather') { st.n = num(); st.kind = rest.shift(); if (rest[0]) st.map = mapId(rest[0]); } else if (k === 'skill') { st.n = num(); st.map = mapId(rest[0]); } else if (k === 'go') { st.map = mapId(rest[0]); } else st.n = num() || 1;
      continue; }
    if (s[0] === '>') { m = /^>([+x]?) (.+?) \| (.+)$/.exec(s); if (!m || !st || st.k !== 'ask') { bad('ตัวเลือกผิดที่'); continue; } (st.options = st.options || []).push({ t: m[2], r: m[3], no: m[1] === 'x' || undefined }); continue; }
    m = /^(-|\w+): (.*)$/.exec(s); if (!m) { bad('อ่านไม่ออก: ' + s); continue; } const line = [m[1] === '-' ? '' : who(m[1]), m[2]];
    if (mode === 'offer') q.offer.push(line); else if (mode === 'end') q.end.push(line); else (st.say = st.say || []).push(line);
  }
  for (const q of Z.quests) for (const st of q.steps) { if (st.k === 'ask' && !(st.options || []).some(o => !o.no)) err.push(q.id + ' คำถามไม่มีทางไปต่อ'); for (const l of [].concat(q.offer, q.end, st.say || [], (st.options || []).map(o => ['', o.r]))) for (const t of l[1].match(/\{(\w+)\}/g) || []) if (!Z.people[t.slice(1, -1)]) err.push(q.id + ' ไม่มีคน ' + t); }
  { const u = JSON.stringify(Z.quests); for (const k in Z.items) if (!u.includes('"item":"' + k + '"')) err.push(f + ' ของไม่ได้ใช้ ' + k); }
  return [zone, Z];
}
function boardFile() { const B = {}; let z = null; for (const raw of fs.readFileSync(path.join(D, 'board.txt'), 'utf8').split('\n')) { const s = raw.trim(); if (!s) continue; const m = /^(\w+) (.*)$/.exec(s), c = cut(m[2]);
  if (m[1] === 'zone') z = B[+m[2]] = { title: '', hat: null, hunt: [], nick: [], boss: [], parts: {} }; else if (m[1] === 'title') z.title = c[0]; else if (m[1] === 'hat') z.hat = { name: c[0], line: c[1] }; else if (m[1] === 'hunt') { if (!W.mob(c[0])) err.push('board: ไม่มีมอน ' + c[0]); z.hunt.push({ mob: c[0], n: +c[1], why: c.slice(2) }); } else if (m[1] === 'nick') z.nick.push({ name: c[0], why: c[1] }); else if (m[1] === 'boss') z.boss = c; else if (m[1] === 'part') { if (!PARTS[c[0]]) err.push('board: ไม่มีชิ้นส่วน ' + c[0]); z.parts[c[0]] = c[1]; } else err.push('board: ' + s); } return B; }

const out = { v: 1, zones: {} }; for (const f of fs.readdirSync(D).filter(f => /^z\d\d\.txt$/.test(f)).sort()) { const [n, Z] = zoneFile(f); out.zones[n] = Z; } const B = boardFile(); for (const n in out.zones) out.zones[n].board = B[n];
if (err.length) { console.error(err.join('\n')); process.exit(1); }
const js = JSON.stringify(out, null, 1); fs.writeFileSync(path.join(__dirname, '../quests.json'), js + '\n'); fs.writeFileSync(path.join(__dirname, '../src/data.js'), '// สร้างจาก script/*.txt ด้วย tools/build.js ห้ามแก้มือ\n(function (root) { const D = ' + JSON.stringify(out) + ';\n  root.AldriaQuestData = D; if (typeof module !== \'undefined\' && module.exports) module.exports = D; })(typeof self !== \'undefined\' ? self : globalThis);\n');
console.log(Object.values(out.zones).reduce((a, z) => a + z.quests.length, 0) + ' ภารกิจ ' + Object.values(out.zones).reduce((a, z) => a + Object.keys(z.people).length, 0) + ' คน quests.json ' + Math.round(js.length / 1024) + ' KB');
