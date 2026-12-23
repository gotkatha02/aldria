#!/usr/bin/env node
// run.js — เทสต์โลกเปิดในเกมจริง คำสั่งเดียว
//   node game/world/play/test/run.js            กติกาทั้งหมด บอตเดินครบทุกแมพ แล้วเล่นจริงบนจอมือถือใน Chrome (ราว 3 นาที)
//   node game/world/play/test/run.js --quick    ไม่เปิด Chrome        --only=ประตู   เฉพาะหัวข้อที่มีคำนี้
'use strict';
const path = require('path'), fs = require('fs'), { spawnSync } = require('child_process'), ROOT = path.resolve(__dirname, '../../../..'), at = (...p) => path.join(ROOT, ...p), only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);
const G = require('./world.js'), X = G.world, A = globalThis.AldriaMaps, K = X.K, S = 64; let bad = 0, n = 0; const t00 = process.hrtime.bigint();
const ok = (c, t) => { n++; if (!c) { bad++; console.log('  ✗ ' + t); } return !!c; }, near = (a, b, d) => Math.abs(a - b) <= d, test = (name, f) => { if (only && !name.includes(only)) return; const t = process.hrtime.bigint(), b = bad; try { f(); } catch (e) { bad++; console.log('  ✗ พัง: ' + (e.stack || e).split('\n').slice(0, 5).join('\n    ')); } console.log(`${bad === b ? '✓' : '✗'} ${name}  (${(Number(process.hrtime.bigint() - t) / 1e9).toFixed(1)} วิ)`); };
const heard = []; G.listen((w, d) => heard.push([w, d])); const last = w => (heard.filter(q => q[0] === w).pop() || [])[1], clear = () => { heard.length = 0; };
const STYLE = G.stylesOf('โทสะ')[0], hero = L => { G.W = null; G.pl = L > 1 ? G.testHero(STYLE.sin, L, STYLE.title) : (() => { const pl = G.blankHero(STYLE.sin, STYLE.title); G.starterGear(pl, G.weaponOf(pl)); G.autoBuild(pl); return pl; })(); delete G.pl.world; return G.pl; };
const run = (sec, f) => { for (let i = 0; i < sec * 60; i++) { if (f && f(i) === true) return i / 60; G.step(); } return sec; }, put = (W, x, y) => { const q = A.move(W.map, x, y, 0, 0, 22); W.player.x = q.x; W.player.z = q.y; }, calmDown = W => { for (const q of W.asleep.concat(W.lords)) { q.g.dead = true; q.g.upAt = 1e12; q.on = false; } W.ents = W.ents.filter(e => e.team !== 'm'); };
const maps = Object.keys(K.MAPS).filter(X.has), towns = maps.filter(id => K.MAPS[id].kind !== 'field'), fields = maps.filter(id => K.MAPS[id].kind === 'field');

test(`แมพ ${maps.length} แมพ: สร้างได้ ประตูตรงคู่ ทุกที่เดินถึง ทุกเมืองมีบริการครบ`, () => {
  ok(maps.length >= 4, 'มีแมพน้อยเกินไป'); hero(1);
  for (const id of maps) {
    const m = X.load(id), I = K.MAPS[id], reach = (x, y, r) => { for (let a = 0; a < 16; a++) for (const d of [0, r * 0.5, r]) { const c = A.cellAt(m, x + Math.cos(a / 16 * 6.283) * d, y + Math.sin(a / 16 * 6.283) * d); if (c >= 0 && m.dist[c] >= 0) return true; } return false; };
    for (const k in I.exits) { const g = m.warps.find(w => w.key === k), e = I.exits[k]; if (!ok(g, `${id} ไม่มีประตู ${k}`)) continue; ok(g.to === e.to && g.at === e.at, `${id}.${k} ไปผิดที่`); ok(K.MAPS[e.to].exits[e.at].to === id, `${id}.${k} ประตูคู่ไม่ชี้กลับ`); ok(reach(g.x, g.y, 60), `${id}.${k} เดินไปไม่ถึง`); ok(X.doorstep(m, k), `${id}.${k} ไม่มีที่ยืนหน้าประตู`); }
    for (const s of m.spots) if (s.type !== 'talk') ok(reach(s.x, s.y, (s.r || 100) * 0.9), `${id} ${s.type} ${s.name || s.gather || ''} เดินไปไม่ถึง`); if (I.kind !== 'field') for (const r of K.SERVICES) ok(m.spots.some(s => s.type === r) || m.npcs.some(q => q.role === r), `${id} ไม่มี ${r}`); else ok(m.lords.length <= 1 && m.groups.length > 8, `${id} ฝูงน้อยหรือเจ้าถิ่นเกิน`);
  }
  for (const id of towns) { const m = X.load(id); for (const r of K.SERVICES) { const s = m.spots.find(q => q.type === r); if (!s) continue; const W = X.enter(id, {}); put(W, s.x, s.y); const q = G.spotHere(W); ok(q, `${id} ยืนที่ ${r} แล้วไม่มีปุ่ม`); } }
});

test('เกมใหม่ เซฟเก่า และจำที่ยืน', () => {
  const pl = hero(1); let r = X.resume(pl); ok(r.id === X.C.CAPITAL, 'ตัวใหม่ต้องเริ่มเมืองหลวง'); let W = X.enter(X.C.CAPITAL, { gate: X.C.FIRST_GATE }); const g = W.map.warps.find(q => q.key === 's'); ok(G.dd(W.player.x, W.player.z, g.x, g.y) < 6 * S, 'ต้องยืนหน้าประตูใต้'); ok(W.map.npcs.some(q => q.guide), 'ไม่มีคนชี้ทางหน้าประตูใต้'); ok(g.to === 'z01_f1', 'ประตูใต้ต้องไปทุ่งกังหัน');
  W = X.enter('z01_f1', { gate: 'n' }); calmDown(W); put(W, W.player.x + 300, W.player.z + 700); run(1.2); const a = X.steps(W.map, W.player.x, W.player.z), pl2 = JSON.parse(JSON.stringify(G.pl)); G.W = null; G.pl = pl2; r = X.resume(pl2); W = X.enter(r.id, r); const b = X.steps(W.map, W.player.x, W.player.z); ok(r.id === 'z01_f1' && near(a[0], b[0], 0.6) && near(a[1], b[1], 0.6), `ปิดแล้วเปิดใหม่ไม่อยู่ที่เดิม ${a} / ${b}`);
  pl2.world.map = 'z99_f1'; ok(X.resume(pl2).id === X.C.CAPITAL, 'แมพที่ไม่มีแล้ว ต้องกลับเมืองหลวง'); pl2.world.map = 'z01_f1'; pl2.world.x = -500; W = X.enter('z01_f1', X.resume(pl2)); ok(A.walkable(W.map, W.player.x, W.player.z), 'ตำแหน่งเพี้ยนต้องไปยืนที่เดินได้');
});

test('ประตู: ข้ามแมพ แมพที่ยังไม่มี ป้ายหัวกะโหลก ของที่ติดตัวไป', () => {
  hero(9); let W = X.enter('z01_f1', {}); calmDown(W); W.player.hp *= 0.5; W.player.cds.test = 7; clear(); const g = W.map.warps.find(q => q.key === 'e'); put(W, g.x, g.y); W.hold = 0; run(1); ok(G.W !== W && G.W.world.id === g.to, 'เดินเข้าวงแล้วไม่ข้าม'); W = G.W; ok(near(W.player.hp / W.player.maxHp, 0.5, 0.06), 'เลือดต้องติดตัวมา'); ok(W.player.cds.test > 5, 'คูลดาวน์ต้องติดตัวมา'); const b = W.map.warps.find(q => q.key === g.at); ok(G.dd(W.player.x, W.player.z, b.x, b.y) < 5 * S, 'ต้องโผล่หน้าประตูคู่'); ok(!K.gateAt(W.map, W.player.x, W.player.z), 'ห้ามโผล่ในวงประตู');
  const m = last('map'), w = last('warp'); ok(m && m.id === g.to && m.zone === 1 && m.town === true && m.from === 'z01_f1', 'เหตุการณ์ map ไม่ครบ ' + JSON.stringify(m)); ok(w && w.from === 'z01_f1' && w.to === g.to, 'เหตุการณ์ warp');
  const has = K.has, load = K.load; try { K.has = id => id !== 'z02_f2' && has(id); W = X.enter('z01_f1', {}); calmDown(W); const s = W.map.warps.find(q => q.to === 'z02_f2'); if (s) { clear(); put(W, s.x, s.y); W.hold = 0; run(1); ok(G.W === W && last('gateShut'), 'แมพที่ยังไม่มี ประตูต้องบอกว่ายังไม่เปิด'); } } finally { K.has = has; K.load = load; }
  ok(X.tooHigh({ level: 1 }, { to: 'z02_f2' }) && !X.tooHigh({ level: 3 }, { to: 'z02_f2' }) && !X.tooHigh({ level: 1 }, { to: 'z02_town' }), 'เกณฑ์ป้ายหัวกะโหลก (เกิน 8 เลเวล เฉพาะทุ่ง)');
});

test('ป้ายบอกทางไม่พาผ่านทุ่งที่แรงเกินเลเวล', () => {
  for (const z of K.ZONES) { if (!z.n) continue; hero(z.lv[0]); for (const id of z.maps) for (const from of [X.C.CAPITAL, X.townOf(1)]) { const L = X.wayTo(from, id); if (!ok(L, `ไม่มีทาง ${from} → ${id}`)) continue; for (const q of L.map((v, i) => (i + 1 < L.length ? L[i + 1].from : id))) { const I = K.MAPS[q]; ok(I.kind !== 'field' || I.lv[0] <= Math.max(z.lv[0], K.MAPS[id].lv[0]) + 3, `Lv ${z.lv[0]} จาก ${from} ไป ${id} ถูกพาผ่าน ${q} Lv ${I.lv[0]}`); } } }
});

test('ออกจากประตูแล้วหันกลับเข้าทันที ประตูยังพากลับ', () => {
  for (const [map, k] of [['z01_f1', 'w'], ['z02_f1', 'e'], ['z01_town', 'w']]) { hero(20); const W = X.enter(map, { gate: k }), g = W.map.warps.find(q => q.key === k); calmDown(W); X.bot = { aim: { x: g.x, y: g.y } }; run(6, () => G.W !== W); X.bot = {}; ok(G.W.world.id === g.to, `${map}.${k} หันกลับแล้วประตูไม่ทำงาน`); }
});

test('เดินไปเองไม่ลัดผ่านลานเจ้าถิ่น', () => {
  for (const [id, a, b] of [['z02_f2', 'e', 's'], ['z04_f2', 'n', 'e'], ['z05_f2', 'n', 's'], ['z07_f2', 'w', 'e']]) { hero(20); const W = X.enter(id, { gate: a }), q = W.lords[0].g, g = W.map.warps.find(o => o.key === b); let x = W.player.x, y = W.player.z, d = 1e9; const L = X.pathTo(W, g.x, g.y); ok(L.length, `${id} ${a}→${b} ไม่มีทาง`); for (const o of L) { const n = Math.ceil(G.dd(x, y, o.x, o.y) / 40) || 1; for (let i = 0; i <= n; i++) d = Math.min(d, G.dd(x + (o.x - x) * i / n, y + (o.y - y) * i / n, q.x, q.y)); x = o.x; y = o.y; } ok(d > X.C.LORD_WAKE, `${id} ${a}→${b} ผ่านห่างเจ้าถิ่นแค่ ${Math.round(d / 64)} ก้าว`); ok(X.pathTo(W, q.x, q.y).length, `${id} ตั้งใจไปหาเจ้าถิ่นแล้วไม่มีทาง`); }
});

test('ไล่ฝูงเองหรือเดินผ่านประตูไปที่อื่น ไม่หลุดออกจากแมพ', () => {
  hero(20); const W = X.enter('z05_f2', { gate: 'e' }), g = W.map.warps.find(q => q.key === 'e'); calmDown(W); W.hold = 0; put(W, g.x, g.y); X.bot = { hunt: true }; run(1); ok(G.W === W, 'ไล่ฝูงเองแล้วออกประตู'); X.bot = { aim: { x: W.map.spawn.x, y: W.map.spawn.y } }; run(1); ok(G.W === W, 'เดินผ่านประตูไปที่อื่นแล้วหลุดออกไป'); put(W, g.x, g.y); X.bot = { aim: { x: g.x, y: g.y } }; run(1); ok(G.W !== W, 'ตั้งใจเข้าประตูแล้วไม่ข้าม'); X.bot = {};
});

test('ถอยเข้าวงประตูตอนสู้เจ้าถิ่นไม่หลุดออกจากแมพ ยืนในวงจึงหนีได้', () => {
  hero(40); const W = X.enter('z05_f2', { gate: 'e' }), g = W.map.warps.find(q => q.key === 'e'), q = W.lords[0].g; for (const o of W.asleep) { o.g.dead = true; o.g.upAt = 1e12; } put(W, q.x + 330, q.y); W.player.iframe = 1e9; run(1); ok(W.boss && !W.boss.dead, 'เจ้าถิ่นต้องตื่น'); W.hold = 0; put(W, g.x, g.y); W.boss.x = g.x + 300; W.boss.z = g.y; run(0.5); ok(G.W === W, 'ผ่านวงประตูแวบเดียวแล้วหลุดออกจากแมพ'); run(0.8); ok(G.W !== W, 'ยืนในวงแล้วต้องหนีออกได้'); hero(1);
});

test('เดินไปถึงจุดเก็บของ หีบ และบริการทุกจุดของทุกแมพ ปุ่มขึ้น', () => {
  hero(60); for (const id of Object.keys(K.MAPS)) { const W = X.enter(id, { heal: true }), p = W.player, m = W.map; for (const s of m.spots) { const L = A.findPath(m, m.spawn.x, m.spawn.y, s.x, s.y), e = L[L.length - 1], at = X.steps(m, s.x, s.y).map(v => v.toFixed(1)); if (!ok(e, `${id} ไม่มีทางไป ${s.gather || s.type} ${at}`)) continue; p.x = e.x; p.z = e.y; const h = G.spotHere(W); ok(h === s, `${id} ${s.gather || s.type} ${at} เดินไปใกล้สุดแล้วปุ่มเป็น ${h ? h.name || h.type : 'ไม่มี'}`); } } hero(1);
});

test('เดินไปหาคนที่มีภารกิจหรือให้บริการ ถึงแล้วปุ่มเป็นของคนนั้น', () => {
  hero(60); for (const id of Object.keys(K.MAPS)) { const W = X.enter(id, { heal: true }), p = W.player, m = W.map; for (const n of m.npcs) { if (!n.quester && n.role === 'talk') continue; const L = A.findPath(m, m.spawn.x, m.spawn.y, n.x, n.y), e = L[L.length - 1]; if (!ok(e, `${id} ไม่มีทางไปหา ${n.name}`)) continue; const q = A.move(m, e.x, e.y, 0, 0, 22); p.x = q.x; p.z = q.y; const s = G.spotHere(W); ok(s && X.whoAt(W, s) === n, `${id} ไปหา ${n.name} แล้วปุ่มเป็นของ ${s ? s.name : 'ไม่มีใคร'}`); } } hero(1);
});

test('มอน: หลับ ตื่น กลับบ้าน เกิดใหม่นอกจอเท่านั้น', () => {
  hero(6); let W = X.enter('z01_f2', {}); ok(!W.ents.some(e => e.team === 'm'), 'เพิ่งเข้าแมพ มอนต้องยังหลับ'); const q = W.asleep.find(o => o.g.kind !== 'elite' && G.dd(o.g.x, o.g.y, W.player.x, W.player.z) > 2200); put(W, q.g.x + 380, q.g.y); W.player.iframe = 99; run(0.5); ok(q.on, 'เข้าใกล้แล้วต้องตื่น'); const home = [q.g.hx, q.g.hy];
  for (const e of q.ents) { e.hp = 1; G.hitEnemy(W, e, 1e9, { raw: true }); } run(0.6); ok(q.g.dead, 'ตายหมดฝูงต้องนับ'); const wait = q.g.respawn || 25; put(W, home[0] + 200, home[1]); W.player.iframe = 1e9; for (const o of W.asleep) if (o !== q) o.g.dead = true, o.g.upAt = 1e12; run(wait + 6); ok(q.g.dead, 'ห้ามเกิดใหม่ในจอ'); put(W, W.map.spawn.x, W.map.spawn.y); let far = G.dd(home[0], home[1], W.player.x, W.player.z) > 1500; run(1); ok(!far || !q.g.dead, 'นอกจอแล้วต้องเกิดใหม่'); ok(!far || q.g.hx === home[0], 'ต้องเกิดที่เดิม');
  hero(6); W = X.enter('z01_f2', {}); const p = W.asleep.find(o => o.g.kind !== 'elite'); put(W, p.g.x + 300, p.g.y); W.player.iframe = 1e9; run(0.4); put(W, W.map.spawn.x, W.map.spawn.y); if (G.dd(p.g.hx, p.g.hy, W.player.x, W.player.z) > 1700) { run(6); ok(!p.on && !W.ents.some(e => p.ents && p.ents.includes(e)), 'หนีไกลแล้วต้องกลับไปหลับ'); }
});

test('มอนทั่วไปเลเวลเท่ากันล้มใน 3–5 ที', () => {
  const R = []; for (const id of fields) { const I = K.MAPS[id], L = Math.round((I.lv[0] + I.lv[1]) / 2); hero(1); G.pl = G.fieldHero(STYLE, L); const W = X.enter(id, {}), names = [...new Set(W.map.monsters.filter(m => m.kind === 'normal').map(m => m.name))]; calmDown(W); W.player.iframe = 1e9; for (const name of names) { const m = X.monOf(name); if (L < m.level[0] || L > m.level[1]) continue; const e = G.spawnMon(W, name, L, { x: 0, z: 0 }), use = W.player.num.kit[W.player.mainGem.name], g = W.player.mainGem, per = W.player.dps * ((W.player.st.frac[g.name] || 0) + Object.keys(W.player.st.frac).filter(k => !G.GEM.get(k)).reduce((a, k) => a + W.player.st.frac[k], 0)) * G.mainInterval(W.player, g); void use; R.push([name, e.maxHp / per]); e.dead = true; } }
  const v = R.map(q => q[1]).sort((a, b) => a - b), mid = v[v.length >> 1]; ok(mid >= 3 && mid <= 5, 'ค่ากลาง ' + mid.toFixed(1) + ' ที'); const out = R.filter(q => q[1] < 1.6 || q[1] > 9); ok(out.length <= R.length * 0.08, 'หลุดช่วงมาก: ' + out.map(q => q[0] + ' ' + q[1].toFixed(1)).join(', ')); console.log(`  วัด ${R.length} ครั้ง ค่ากลาง ${mid.toFixed(1)} ที ครึ่งกลางอยู่ที่ ${v[v.length >> 2].toFixed(1)}–${v[(v.length * 3) >> 2].toFixed(1)}`);
});

test('เจ้าถิ่น: แถบเลือด โกรธ ของตก เกิดใหม่ใน 15 นาทีและมีประกาศ แม้อยู่แมพอื่น', () => {
  const id = 'z01_f2'; hero(14); let W = X.enter(id, {}), q = W.lords[0]; if (!ok(q, 'ไม่มีเจ้าถิ่นในทุ่งที่สองของโซน 1')) return; for (const o of W.asleep) { o.g.dead = true; o.g.upAt = 1e12; } put(W, q.g.x + 330, q.g.y); W.player.iframe = 1e9; run(1); ok(q.on && W.boss && W.boss.lord && W.boss.field, 'เข้าใกล้แล้วเจ้าถิ่นต้องตื่นและขึ้นแถบบอส'); const e = W.boss; if (!e) return; const hit = e.hit; for (let i = 0; i < 9 && e.hp > e.maxHp * 0.45; i++) G.hitEnemy(W, e, e.maxHp * 0.1, { raw: true }); run(0.1); ok(e.enraged && e.hit > hit, 'เลือดต่ำกว่าครึ่งต้องโกรธ'); clear(); G.hitEnemy(W, e, 1e9, { raw: true }); run(1); const d = last('fieldBoss'), k = last('kill'); ok(d && d.up === false && d.name === e.name, 'ไม่มีเหตุการณ์ fieldBoss ตอนตาย'); ok(k && k.map === id && k.zone === 1 && k.kind === 'miniboss', 'kill ต้องมี map กับ zone'); ok(W.loot.length + W.itemsFound.length > 1, 'เจ้าถิ่นต้องทิ้งของ');
  ok(X.lordList(G.pl).find(o => o.name === e.name).left > 800, 'รายชื่อเจ้าถิ่นต้องบอกเวลา'); W = X.enter('z01_town', {}); ok(X.enter(id, {}).lords[0].g.dead, 'กลับเข้ามาก่อนเวลา ต้องยังไม่เกิด'); W = X.enter('z01_town', {}); G.skip(901); clear(); run(1.5); const u = last('fieldBoss'); ok(u && u.up === true && u.map === id, 'ครบ 15 นาทีต้องมีประกาศแม้อยู่ในเมือง'); W = X.enter(id, {}); ok(!W.lords[0].g.dead, 'ครบเวลาแล้วต้องเกิด');
  // ผู้เล่นล้มพร้อมเจ้าถิ่น: นับว่าชนะ กลับมาอีกครั้งเกมไม่พัง และเจ้าถิ่นรอเวลาเกิดตามปกติ
  hero(14); W = X.enter(id, {}); q = W.lords[0]; for (const o of W.asleep) { o.g.dead = true; o.g.upAt = 1e12; } put(W, q.g.x + 330, q.g.y); W.player.iframe = 1e9; run(1); G.hitEnemy(W, W.boss, 1e9, { raw: true }); W = X.enter('z01_town', {}); ok(X.lordList(G.pl).find(o => o.name === e.name).times === 1, 'ล้มพร้อมเจ้าถิ่นต้องนับว่าชนะ'); W = X.enter(id, {}); ok(W.lords[0].g.dead, 'ล้มพร้อมเจ้าถิ่น กลับมาแล้วต้องยังไม่เกิด'); put(W, q.g.x + 330, q.g.y); run(1);
  const pl2 = G.pl; hero(14); W = X.enter(id, {}); put(W, q.g.x + 330, q.g.y); W.player.iframe = 1e9; run(1); ok(W.boss && !W.boss.dead, 'ตัวละครอื่นเข้ามา เจ้าถิ่นต้องอยู่'); G.pl = pl2;
});

test('ล้ม: ตื่นที่เมืองล่าสุด เสีย EXP เฉพาะ Lv 20 ขึ้นไป โรงแรมเป็นจุดตื่น', () => {
  for (const L of [12, 40]) { hero(L); G.pl.xp = Math.round(G.xpNeed(L) * 0.5); let W = X.enter('z01_town', {}); const s = W.map.spots.find(q => q.type === 'inn'); put(W, s.x, s.y); W.player.hp = 5; const r = X.use(W); ok(r && r.type === 'inn' && W.player.hp === W.player.maxHp, 'โรงแรมต้องฟื้นเต็ม'); W = X.enter('z01_f1', { gate: 'e' }); calmDown(W); const x0 = G.pl.xp, d0 = G.pl.stats.deaths; W.player.iframe = 0; W.player.shields = []; G.hurtPlayer(W, 1e9, {}); G.floorOver(W); ok(W.over && W.fell && G.pl.stats.deaths === d0 + 1, 'ล้มแล้วต้องจบ'); ok(L < 20 ? G.pl.xp === x0 : G.pl.xp < x0 && x0 - G.pl.xp <= G.xpNeed(L) * 0.05, `Lv ${L} EXP ${x0} → ${G.pl.xp}`); const w = X.wakeAt(G.pl); W = X.enter(w.id, w); ok(W.world.id === 'z01_town' && G.dd(W.player.x, W.player.z, s.x, s.y) < 200 && W.player.hp === W.player.maxHp, 'ต้องตื่นที่โรงแรมที่นอน เลือดเต็ม'); }
});

test('ดันฟาร์ม: ปิดก่อน Lv 90 ระดับมอนตามผู้เล่น หลุมดาวเปิดเมื่อครบ 7 ดัน', () => {
  const gate = fields.concat(X.C.CAPITAL).map(id => X.load(id)).filter(m => m.spots.some(s => s.type === 'dungeon')); ok(gate.length > 1, 'ไม่มีปากทางดัน'); for (const [L, open] of [[89, false], [90, true], [97, true]]) { hero(L); for (const m of gate.slice(0, 3)) { const W = X.enter(m.id, {}), s = W.map.spots.find(q => q.type === 'dungeon'); if (W.asleep) calmDown(W); put(W, s.x, s.y); const q = G.spotHere(W); ok(q === s && !!s.locked === !open, `${m.id} Lv ${L} ประตูดัน${open ? 'ต้องเปิด' : 'ต้องปิด'}`); if (!open) ok(/90/.test(s.label), 'ป้ายต้องบอกเลเวล'); } ok(G.farmOpen(G.pl) === open, 'farmOpen'); }
  for (const no of [1, 4, 7]) ok(G.monLevelFor(no, 93, false) === 93 && G.monLevelFor(no, 93, true) === 95, 'มอนต้องเลเวลตามผู้เล่น'); const pl = hero(92); pl.cleared = 0; const it = G.firstClear(pl, 5); ok(it && pl.farm[5] && pl.cleared === 1 && G.firstClear(pl, 5) === null, 'รางวัลครั้งแรกของดันไหนก่อนก็ได้ ครั้งเดียว'); const pit = X.load(X.C.CAPITAL).spots.find(s => s.type === 'pit'); if (pit) { X.enter(X.C.CAPITAL, {}); ok(pit.locked, 'หลุมดาวต้องรอครบ 7 ดัน'); for (let i = 1; i <= 7; i++) pl.farm[i] = 1; pl.cleared = 7; X.enter(X.C.CAPITAL, {}); ok(!pit.locked, 'ครบ 7 ดันแล้วหลุมดาวต้องเปิด'); }
});

test('คนให้บริการ: ยืนข้างตัวด้านไหนก็มีปุ่มของคนนั้นหรือคนที่ใกล้กว่า', () => {
  hero(40); let n = 0; for (const id of towns) { const W = X.enter(id, {}); for (const q of W.map.npcs) if (q.role !== 'talk' && q.spot >= 0) for (let a = 0; a < 8; a++) { const x = q.x + Math.cos(a * 0.785) * 60, y = q.y + Math.sin(a * 0.785) * 60; if (!A.walkable(W.map, x, y)) continue; W.player.x = x; W.player.z = y; n++; ok(!!G.spotHere(W), `${id} ${q.name}: ยืนข้างตัวทิศ ${a} แล้วไม่มีปุ่ม`); } } ok(n > 300, 'ลองน้อยเกินไป ' + n);
});

test('ของเฉพาะตัวของเจ้าถิ่น: คูลดาวน์เร็วขึ้นจริง และน้ำค้างแข็งกับรากมัดเป้าจริง', () => {
  const wear = (n, k) => { const pl = hero(99), q = G.PWR.get(n); const slot = G.sys.SLOTS.find(s => q.slots.some(t => s === t || s.startsWith(t)) && pl.inv.equip[s]); if (!ok(slot, n + ' ไม่มีช่องใส่')) return pl; for (const s of G.sys.SLOTS) if (pl.inv.equip[s]) delete pl.inv.equip[s].pow; if (k) { pl.inv.equip[slot].pow = [n, 2]; pl.inv.equip[slot].rar = 3; } return pl; };
  let c = 0; for (const q of G.PWR.values()) { const m = ((q.sim || {}).mods || []).find(v => v[0] === 'cdr'); if (!m) continue; c++; const x = q.tiers[2].params[m[1]], a = 1 - G.statsOf(wear(q.name, false)).cdr, b = 1 - G.statsOf(wear(q.name, true)).cdr; ok(near(a / b, 1 + x, 0.002), `${q.name}: ควรเร็วขึ้น ${(x * 100).toFixed(1)}% ได้ ${((a / b - 1) * 100).toFixed(1)}%`); } ok(c >= 6, 'พลังคูลดาวน์หายไป ' + c);
  { const pl = wear('หนาวถึงกระดูก', true); G.pl = pl; const W = X.enter('z01_f1', {}); calmDown(W); const e = G.spawnMon(W, 'สไลม์ฟางง่วงงุน', 99, { x: W.player.x + 60, z: W.player.z, kind: 'normal' }); e.hp = e.maxHp = 1e15; e.dodge = 0; G.hitEnemy(W, e, 10, { gem: W.player.mainGem.name }); ok(e.st.slow > 2 && e.slowV >= 0.15, 'หนาวถึงกระดูก: ตีแล้วต้องช้าลง 15%'); }
});

test('คนยืนติดกัน: คนที่มีเครื่องหมายภารกิจได้ปุ่มก่อน', () => {
  hero(95); const W = X.enter('z15_town', {}), a = W.map.npcs.find(q => q.name === 'แฝดคนพี่'), b = W.map.npcs.find(q => q.name === 'แฝดคนน้อง'); if (!ok(a && b, 'ไม่เจอแฝดดาว')) return; const who = () => { const s = G.spotHere(W); return s && X.whoAt(W, s); }; W.player.x = b.x * 0.58 + a.x * 0.42; W.player.z = b.y * 0.58 + a.y * 0.42; ok(who() === b, 'ไม่มีเครื่องหมาย: คนที่ใกล้กว่า', who() && who().name); a.mark = '?'; ok(who() === a, 'คนพี่มี ? ต้องได้ก่อน', who() && who().name); a.heard = '?'; ok(who() === b, 'ฟังแล้วกลับไปเป็นคนที่ใกล้กว่า'); a.mark = a.heard = '';
});

test('จุดที่ต้องไปยืนไม่อยู่ในเขตประตู: เดินไปซื้อของแล้วไม่หลุดออกจากเมือง', () => {
  hero(60); for (const id of maps) { const m = X.load(id); for (const s of m.spots) ok(!K.gateAt(m, s.x, s.y), `${id} ${s.name || s.gather || s.type} อยู่ในเขตประตู`); for (const q of m.npcs) ok(!K.gateAt(m, q.x, q.y), `${id} ${q.name} ยืนในเขตประตู`); }
  const W = X.enter('z12_town', { gate: 's' }), s = W.map.spots.find(q => q.type === 'shop'); ok(A.walkable(W.map, s.x, s.y), 'หน้าร้านว่าวต้องยืนได้'); const L = A.findPath(W.map, W.player.x, W.player.z, s.x, s.y); ok(L.length > 0 && L.every(q => !K.gateAt(W.map, q.x, q.y)), 'ทางจากประตูใต้ไปร้านว่าวต้องไม่ผ่านเขตประตู', L);
});

test('ทุกประตู: จุดที่โผล่มาอยู่พ้นวงประตู และเดินไปที่อื่นได้โดยไม่ต้องผ่านวงเดิม', () => {
  hero(95); for (const id of maps) { const m = X.load(id); for (const g of m.warps) { const q = X.doorstep(m, g.key), d = Math.hypot(q.x - g.x, q.z - g.y) / 64; ok(d >= 2, `${id} ประตู ${g.key} โผล่มาห่างแค่ ${d.toFixed(1)} ก้าว`); let hit = 0; for (const s of m.spots.filter(v => A.walkable(m, v.x, v.y)).slice(0, 12)) { let a = [q.x, q.z]; for (const v of A.findPath(m, q.x, q.z, s.x, s.y) || []) { const k = Math.max(1, Math.ceil(Math.hypot(v.x - a[0], v.y - a[1]) / 14)); for (let i = 0; i <= k; i++) { const w = K.gateAt(m, a[0] + (v.x - a[0]) * i / k, a[1] + (v.y - a[1]) * i / k); if (w && w.key === g.key) hit = 1; } a = [v.x, v.y]; } } ok(!hit, `${id} ประตู ${g.key} ทางเดินผ่านวงประตูที่เพิ่งออกมา`); } }
});

test('เจ้าถิ่นล้มตอนตัวเอกออกจากแมพพอดี: ยังนับ และเข้ามาใหม่ไม่พัง', () => {
  hero(60); let W = X.enter('z08_f2', {}); const q = W.lords[0], name = W.map.monsters[q.g.first].name; put(W, q.g.hx, q.g.hy + 200); run(1, () => q.on); if (!ok(q.on && q.ents.length === 1, 'เจ้าถิ่นไม่ตื่น')) return; const e = q.ents[0]; e.hp = 0; e.dead = true; e.m.dead = true; clear(); X.enter('z08_f1', {}); ok(X.save(G.pl).boss[name] > X.now(), 'ต้องจดเวลากลับมา'); ok(last('fieldBoss') && !last('fieldBoss').up, 'ต้องบอกว่าปราบแล้ว'); W = X.enter('z08_f2', {}); put(W, W.lords[0].g.hx, W.lords[0].g.hy + 200); run(1); ok(!W.lords[0].on, 'ยังไม่ถึงเวลา ต้องไม่ตื่น');
  delete X.save(G.pl).boss[name]; X.enter('z08_f1', {}); W = X.enter('z08_f2', {}); for (const m of W.map.monsters) if (m.name === name) m.dead = true; put(W, W.lords[0].g.hx, W.lords[0].g.hy + 200); run(1); ok(true, 'ตัวหายไปเฉยๆ ต้องไม่พัง');
});

test('เจ้าถิ่นกลับมาต่อหน้าคนที่ยืนรอขอบลาน แต่ไม่โผล่ทับตัว', () => {
  hero(60); let W = X.enter('z08_f2', {}); const g = W.lords[0].g, name = W.map.monsters[g.first].name; X.save(G.pl).boss[name] = X.now() + 5000; X.enter('z08_f1', {}); W = X.enter('z08_f2', {}); const q = W.lords[0]; calmDown(W); q.g.dead = true; put(W, q.g.hx, q.g.hy + 60); W.player.iframe = 1e9; G.skip(20); run(1); ok(q.g.dead, 'ยืนกลางลานต้องยังไม่โผล่'); put(W, q.g.hx, q.g.hy + 420); run(1.2); ok(!q.g.dead && q.on, 'ถอยไปขอบลานแล้วต้องกลับมา', [q.g.dead, q.on]);
});

test('เก็บของ หีบ คนพูด ของเด่น ขายของ ดาวหาง', () => {
  hero(8); let W = X.enter('z01_f1', {}); calmDown(W); for (const kind of ['ore', 'wood', 'herb', 'fish', 'chest']) { const s = W.map.spots.find(q => q.gather === kind && !q.state); if (!s) continue; clear(); put(W, s.x, s.y + 20); if (G.spotHere(W) !== s) put(W, s.x, s.y); if (!ok(G.spotHere(W) === s, kind + ' ไม่มีปุ่ม')) continue; X.use(W); run(1); const g = last(kind === 'chest' ? 'spot' : 'gather'); ok(kind === 'fish' || (g && (g.kind === kind || kind === 'chest') && g.map === 'z01_f1'), kind + ' ไม่มีเหตุการณ์'); ok(kind === 'fish' || s.state === 'done', kind + ' เก็บแล้วต้องพัก'); if (kind === 'chest') { ok(W.loot.length + W.itemsFound.length + W.goldGained > 0, 'หีบต้องมีของ'); G.skip(2400); run(1.5); ok(!s.state, 'หีบต้องกลับมาเต็ม'); } }
  W = X.enter('z01_town', {}); const m = W.map.npcs.find(q => q.role === 'talk' && q.hello && !q.walk); clear(); put(W, m.x, m.y + 60); const s = G.spotHere(W); if (s && s.type === 'talk') { X.use(W); ok(last('talk') && last('talk').name, 'เหตุการณ์ talk'); } const f = towns.map(id => [id, X.load(id).spots.find(q => q.type === 'feature')]).find(q => q[1]); if (f) { W = X.enter(f[0], {}); put(W, f[1].x, f[1].y); clear(); if (G.spotHere(W) === f[1]) { X.use(W); ok(last('feature') && last('feature').map === f[0] && last('feature').name === f[1].name, 'เหตุการณ์ feature'); } }
  const pl = hero(20), L = pl.inv; { const r = G.makeRng(5); while (L.bag.length < 12) for (const it of G.sys.rollDrop(L, { kind: 'miniboss', level: 18, difficulty: 0 }).items) G.sys.put(L, it); void r; } L.bag[0].lock = true; const g0 = L.gold, n0 = L.bag.length, sum = L.bag.slice(1).reduce((a, it) => a + G.priceOf(it), 0), r = G.sellItems(pl, L.bag.map(it => it.id)); ok(r.n === n0 - 1 && L.bag.length === 1 && L.gold - g0 === sum && sum > 0, 'ขายของ (ชิ้นที่ล็อกต้องไม่ถูกขาย)');
  X.enter('z01_town', {}); pl.inv.gold = 1e5; ok(!X.ride('z02_town').ok, 'เมืองที่ยังไม่เคยไป ดาวหางต้องไม่ไป'); X.enter('z02_town', {}); X.enter('z01_town', {}); const g1 = pl.inv.gold, q = X.ride('z02_town'); ok(q.ok && pl.inv.gold === g1 - q.fare && q.fare > 0, 'ดาวหางต้องหักทอง'); pl.inv.gold = 0; ok(!X.ride('z02_town').ok, 'ทองไม่พอต้องไม่ไป');
  const goods = X.goods(pl, 1); if (goods.length) { pl.inv.gold = 1e7; for (const o of goods) ok(o.price > 0 && (o.item || o.mat || o.use), 'ของในร้านไม่ครบ'); const o = goods.find(v => v.item && !v.plain), n1 = pl.inv.bag.length; ok(X.buyGood(pl, 1, o.id).ok && pl.inv.bag.length === n1 + 1 && !X.buyGood(pl, 1, o.id).ok, 'ซื้อของประจำวันได้ชิ้นเดียว'); const u = goods.find(v => v.use); if (u) ok(X.buyGood(pl, 1, u.id).ok && Object.keys(pl.world.tonic).length === 1, 'ของใช้ต้องเริ่มทำงาน'); }
});

test(`บอตเดินจากเมืองหลวงไปครบ ${maps.length} แมพ สู้ เก็บของ ตาย เกิดใหม่`, () => {
  const left = new Set(Object.keys(X.routes(X.C.CAPITAL))); ok(left.size === maps.length, `มีแมพที่เดินไปไม่ถึง: ${maps.filter(id => !left.has(id)).join(' ')}`); hero(1); X.enter(X.C.CAPITAL, { gate: 's' }); left.delete(X.C.CAPITAL); let deaths = 0, sec = 0, legs = 0, lost = 0; const tough = () => { const I = K.MAPS[G.W.world.id], L = Math.max(G.pl.level, I.kind === 'field' ? Math.min(99, I.lv[1] + 5) : 1); if (L > G.pl.level) { const w = G.pl.world, s = G.pl.stats; G.pl = G.testHero(STYLE.sin, L, STYLE.title); G.pl.world = w; G.pl.stats = s; const W = G.W; X.leave(W); G.W = null; X.enter(W.world.id, X.resume(G.pl)); } };
  while (left.size && legs < 400) {
    const here = G.W.world.id, R = X.routes(here), len = id => { let k = 0; while (R[id]) { k++; id = R[id].from; } return k; }, to = [...left].filter(id => R[id]).sort((a, b) => len(a) - len(b) || a.localeCompare(b))[0]; if (!to) break; const way = X.wayTo(here, to)[0]; tough(); const W = G.W, g = W.map.warps.find(q => q.key === way.key), m0 = W.world.id; X.bot = { aim: { x: g.x, y: g.y } }; legs++;
    const t = run(260, () => G.W.world.id !== m0 || !!G.W.over); sec += t; if (G.W.over) { deaths++; const w = X.wakeAt(G.pl); X.enter(w.id, w); continue; } if (G.W.world.id === m0) { lost++; const p = W.player, e = G.nearestEnemy(W, p.x, p.z, 520), T = W.trip || {}; ok(false, `${m0} → ${way.key} ไปไม่ถึงใน 260 วิ: ยืนที่ ${X.steps(W.map, p.x, p.z).map(v => v.toFixed(0))} จะไป ${X.steps(W.map, g.x, g.y).map(v => v.toFixed(0))} เลือด ${(p.hp / p.maxHp).toFixed(2)} ใกล้ ${e ? e.name + ' ' + (e.hp / e.maxHp).toFixed(2) + ' ห่าง ' + Math.round(G.dd(e.x, e.z, p.x, p.z)) : '-'} ทาง ${T.path ? T.path.length : '-'} ติด ${T.stuck} hold ${W.hold} ${W.inGate ? 'ในประตู' : ''}`); X.enter(g.to, { gate: g.at, from: m0 }); } left.delete(G.W.world.id);
  }
  ok(!left.size, 'ยังไม่ได้ไป ' + [...left].join(' ')); ok(!lost, 'บอตติด ' + lost + ' ครั้ง'); if (!deaths) { const W = X.enter('z01_f2', {}); W.player.iframe = 0; G.hurtPlayer(W, 1e9, {}); G.floorOver(W); ok(W.over && W.fell, 'ตายไม่ได้'); const w = X.wakeAt(G.pl); X.enter(w.id, w); deaths++; } const k = G.pl.stats.kills; ok(k > 100, 'บอตแทบไม่ได้สู้: ฆ่า ' + k); ok(G.W && !G.W.over && G.W.player.hp > 0, 'ต้องกลับมาเล่นต่อได้'); console.log(`  เดิน ${legs} ช่วง ${Math.round(sec / 60)} นาทีในเกม ฆ่า ${k} ตัว ล้ม ${deaths} ครั้ง ของในกระเป๋า ${G.pl.inv.bag.length} ชิ้น`);
});

if (!process.argv.includes('--quick') && !only) { const r = spawnSync(process.execPath, [path.join(__dirname, 'phone.js')], { stdio: 'inherit' }); n++; if (r.status) { bad++; console.log('✗ เล่นจริงบนจอมือถือไม่ผ่าน'); } }
console.log(`\n${bad ? '✗ ไม่ผ่าน ' + bad : '✓ ผ่านหมด'} จาก ${n} ข้อ  ใช้ ${(Number(process.hrtime.bigint() - t00) / 1e9).toFixed(0)} วิ`); void fs; void at; process.exit(bad ? 1 : 0);
