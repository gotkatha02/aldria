// เทสต์ระบบเซฟทั้งหมด: node game/saves/test/run.js
'use strict';
const fs = require('fs'), path = require('path'), A = require('../src'), fx = f => fs.readFileSync(path.join(__dirname, 'fixtures', f + '.json'), 'utf8');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('  ไม่ผ่าน: ' + t); } return c; }, head = t => console.log('· ' + t), J = JSON.stringify, same = (a, b) => J(a) === J(b);
let clock = Date.UTC(2026, 11, 22); const now = () => (clock += 1000), min = m => { clock += m * 60e3; };
const E = AldriaEngine.create(ALDRIA_DATA), sys = AldriaItems.create(AldriaItemsData, AldriaItemsConfig, E), open = s => A.open(s, { now, E, sys });
let sd = 7; const rng = () => { sd = Math.imul(sd ^ (sd >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((sd ^ (sd >>> 12)) >>> 0) / 4294967296; };
const item = (lv, rar, slot) => { slot = slot || sys.SLOTS[Math.floor(rng() * (rar === 4 ? 3 : 5))]; if (rar === 4) slot = sys.SET_SLOTS[Math.floor(rng() * 3)]; const T = sys.typesFor(slot); return sys.makeItem(rng, { slot, type: T[Math.floor(rng() * T.length)], lv, rar, set: rar === 4 ? sys.D.sets[Math.floor(rng() * 7)].name : undefined }); };
const hero = (sin, lv, bag) => { const pl = { v: 2, sin, style: '', level: lv, xp: 5, gems: [], runes: {}, nodes: [], asc: null, notables: [], cleared: Math.floor(lv / 15), autoBuild: true, stats: { time: lv * 100 }, inv: sys.newGame(sin + lv, { lv, weapon: 'ดาบ' }) }; const w = sys.put(pl.inv, item(lv, 1, sys.SLOT.w)); sys.equip(pl.inv, w.id); for (let i = 0; i < (bag || 0); i++) sys.put(pl.inv, item(lv, i % 5)); return pl; };
const key = it => { const { id, ...q } = it; return J(q); }, bagOf = pl => pl.inv.bag.map(key).sort(), all = pl => pl.inv.bag.concat(Object.values(pl.inv.equip).filter(Boolean)), stashKeys = V => V.stash.tabs.flatMap(t => t.items.map(key)).sort();
const legal = pl => { try { sys.load(J(pl.inv)); return true; } catch (e) { console.log('   ', e.message); return false; } }, copy = s => A.memory(new Map(s.map));

head('เซฟเดิมทุกรุ่นเปิดได้ ของครบ'); {
  for (const f of ['v1', 'v2']) {
    const s = A.memory(), raw = fx(f), o = JSON.parse(raw); s.set('aldria_save', raw); const V = open(s), pl = V.pick(); ok(V.heroes().length === 1 && pl && pl.id === 1, f + ': ไม่ได้เป็นตัวที่ 1'); ok(!V.notices.length, f + ': ' + V.notices.join()); ok(legal(pl), f + ': ผิดกติกาไอเท็ม');
    ok(pl.sin === o.sin && pl.level === o.level && pl.xp === o.xp && pl.cleared === o.cleared && same(pl.gems, o.gems) && same(pl.runes, o.runes) && same(pl.nodes, o.nodes) && pl.asc === o.asc && pl.stats.kills === o.stats.kills, f + ': ความคืบหน้าหรือบิ้วไม่ตรง'); ok(s.get('aldria_save') === raw, f + ': ของเดิมถูกแตะ');
    if (f === 'v2') { ok(same(bagOf(pl), o.inv.bag.map(key).sort()) && same(Object.values(pl.inv.equip).map(x => x && key(x)).sort(), Object.values(o.inv.equip).map(x => x && key(x)).sort()), 'v2: ของไม่ตรงทุกตัวอักษร'); for (const k of ['gold', 'mats', 'tokens', 'codex']) ok(same(pl.inv[k], o.inv[k]), 'v2: ' + k); ok(same(pl.inv.wardrobe.worn, o.inv.wardrobe.worn) && same(pl.inv.wardrobe.dyes, o.inv.wardrobe.dyes) && same(pl.seen, o.seen), 'v2: ตู้เสื้อผ้าหรือช่องที่ใบอื่นเพิ่ม'); }
    else {
      const L = o.bag.concat(Object.values(o.equip).filter(Boolean)), N = all(pl); ok(N.length === L.length && !pl.heldV1, `v1: ของ ${N.length}/${L.length} ชิ้น`); ok(same(N.map(i => i.name).sort(), L.map(i => i.name).sort()), 'v1: ชื่อไม่ครบ'); ok(same(N.map(i => i.rar).sort(), L.map(i => i.rarity).sort()), 'v1: ความหายาก'); ok(N.reduce((a, i) => a + i.plus, 0) === L.reduce((a, i) => a + i.plus, 0) && N.filter(i => i.lock).length === L.filter(i => i.locked).length, 'v1: ตีบวกหรือล็อก');
      ok(pl.inv.gold === o.gold && same(Object.values(pl.inv.mats), Object.values(o.mats)), 'v1: ทองหรือวัสดุ'); ok(Object.values(pl.inv.tokens).reduce((a, b) => a + b) === 10 && Object.keys(pl.inv.codex).length === 1, 'v1: ตราหรือสมุดพลัง'); ok(Object.values(pl.inv.equip).filter(Boolean).length === Object.values(o.equip).filter(Boolean).length, 'v1: ของที่ใส่');
    }
    const again = open(s); ok(again.heroes().length === 1, f + ': เปิดซ้ำแล้วได้ตัวซ้ำ'); again.remove(1, again.remove(1).key); ok(open(s).heroes().length === 0, f + ': ลบแล้วเซฟเดิมกลับมาเอง');
  }
  const s = A.memory(); s.set('aldria_save_v1', fx('v1')); ok(open(s).heroes().length === 1, 'เหลือแค่ aldria_save_v1 ก็ต้องเปิดได้'); const t = A.memory(); t.set('aldria_save', '{เสีย'); const V = open(t); ok(V.notices.length === 1 && t.get('aldria_save') === '{เสีย', 'เซฟเดิมเสียต้องบอกและไม่ลบ'); ok(!open(A.memory()).notices.length, 'เครื่องใหม่ไม่ควรมีข้อความเตือน');
  const w = A.memory(), o = JSON.parse(fx('v2')); o.inv.bag.push({ slot: 'หาง', name: 'แปลก' }, null, Object.assign({}, o.inv.bag[0])); delete o.inv.mats; o.inv.gold = 'x'; delete o.stats; w.set('aldria_save', J(o)); const pl = open(w).pick(); ok(legal(pl) && pl.held.length === 1 && pl.inv.bag.length === o.inv.bag.length - 2, 'ของผิดกติกาต้องไปอยู่ held ไม่หาย');
}

head('12 ตัว ของร่วมกับของแยก'); {
  const s = A.memory(), V = open(s), S = E.D.sins.map(q => q.name), mine = hero(S[0], 20, 6), r = V.create(mine); ok(r.ok && V.live === mine && mine.id === 1, 'สร้างแล้วใช้ pl เดิมต่อไม่ได้');
  mine.inv.gold = 500; mine.inv.mats.iron = 9; mine.inv.tokens[S[1]] = 2; mine.inv.codex[sys.D.powers[0].name] = 1; mine.inv.wardrobe = { v: 1, dyes: { 'ดำแดง': 1 }, worn: { top: { dye: 'ดำแดง' } } }; const bag1 = bagOf(mine); ok(V.save(mine).ok, 'เซฟไม่ได้');
  const two = hero(S[1], 40, 3); V.create(two); ok(two.inv.gold === 500 && two.inv.mats.iron === 9 && two.inv.tokens[S[1]] === 2 && two.inv.codex[sys.D.powers[0].name] === 1 && two.inv.wardrobe.dyes['ดำแดง'] === 1, 'ตัวที่ 2 ไม่เห็นของร่วม'); ok(same(two.inv.wardrobe.worn, {}), 'ชุดที่อวดอยู่ต้องแยกตามตัว');
  two.inv.gold -= 200; two.inv.wardrobe.dyes['รุ้ง'] = 1; ok(V.save(two).ok); ok(V.save(mine).code === 'old', 'เซฟด้วยตัวที่ไม่ได้เล่นต้องไม่ผ่าน'); const back = V.pick(1); ok(back.inv.gold === 300 && back.inv.wardrobe.dyes['รุ้ง'] === 1 && back.inv.wardrobe.worn.top.dye === 'ดำแดง', 'กลับมาตัวที่ 1 ของร่วมไม่ต่อเนื่อง'); ok(same(bagOf(back), bag1) && back.level === 20, 'กระเป๋าตัวที่ 1 เปลี่ยน');
  for (let i = 2; i < 12; i++) ok(V.create(hero(S[i % 7], 5 + i * 7, i)).ok, 'สร้างตัวที่ ' + (i + 1)); ok(V.create(hero(S[0], 1)).code === 'many' && V.heroes().length === 12, 'ตัวที่ 13 ต้องไม่ได้');
  const W = open(s); ok(W.heroes().length === 12 && W.current === 12 && W.shared.gold === 300, 'เปิดใหม่ไม่ครบ'); ok(same(W.heroes().map(h => [h.id, h.sin, h.level, h.time, h.cleared]), V.heroes().map(h => [h.id, h.sin, h.level, h.time, h.cleared])), 'รายชื่อไม่ตรง'); for (const h of W.heroes()) ok(legal(W.pick(h.id)), 'ตัว ' + h.id);
  const a = W.remove(3); ok(a.code === 'confirm' && W.heroes().length === 12 && a.key, 'ลบต้องถามก่อน'); ok(!W.remove(4, a.key).ok && W.heroes().length === 12, 'กุญแจของตัวอื่นใช้ไม่ได้'); const b = W.remove(3); ok(W.remove(3, b.key).ok && W.heroes().length === 11 && !W.pick(3), 'ลบไม่ลง'); ok(W.backups()[0].heroes.length === 12, 'ก่อนลบต้องมีชุดสำรอง'); ok(W.create(hero(S[0], 1)).id === 13, 'รหัสเก่าถูกใช้ซ้ำ');
  const m = A.memory(); m.set('aldria_save', fx('v2')); const M = open(m), g = M.shared.gold, nu = hero(S[3], 1); nu.inv.gold = 7; M.create(nu); ok(M.shared.gold === g + 7, 'ทองของตัวใหม่ต้องรวมกับของกลาง');
}

head('คลัง 6 แท็บ แท็บละ 48'); {
  const s = A.memory(), V = open(s), pl = hero('โลภ', 60, 300), T = V.stash; V.create(pl); const total = bagOf(pl), a = pl.inv.bag[0], ka = key(a);
  ok(T.put(a.id, 2).ok && T.tabs[2].items.length === 1 && key(T.tabs[2].items[0]) === ka && pl.inv.bag.length === 299, 'ฝากทีละชิ้น'); const id = T.tabs[2].items[0].id; ok(T.take(id).ok && pl.inv.bag.length === 300 && same(bagOf(pl), total) && legal(pl), 'หยิบทีละชิ้น'); ok(T.put(999999, 0).code === 'none' && T.put(pl.inv.equip[sys.SLOT.w].id, 0).code === 'none' && T.put(pl.inv.bag[0].id, 9).code === 'tab' && T.take(5e5).code === 'none', 'สั่งผิดต้องไม่ผ่าน');
  const r = T.putAll(1); ok(r.ok && r.moved === 288 && r.left === 12 && T.count === 288 && T.tabs.every(t => t.items.length === 48), 'ฝากทั้งหมด ' + J(r)); ok(same(total, stashKeys(V).concat(bagOf(pl)).sort()), 'ของหายหรือซ้ำ'); ok(T.put(pl.inv.bag[0].id, 0).code === 'full', 'เต็มแล้วต้องบอก');
  ok(T.move(T.tabs[0].items[0].id, 1).code === 'full', 'ย้ายเข้าแท็บเต็ม'); ok(T.takeAll(3).moved === 48 && T.move(T.tabs[0].items.slice(0, 5).map(x => x.id), 3).ok && T.tabs[3].items.length === 5 && T.tabs[0].items.length === 43, 'ย้ายข้ามแท็บ'); ok(same(total, stashKeys(V).concat(bagOf(pl)).sort()), 'ของหายหรือซ้ำหลังย้าย');
  ok(T.setTab(0, { name: '  ของ   รอตีบวก ', color: A.COLORS[4] }).ok && T.tabs[0].name === 'ของ รอตีบวก' && T.setTab(0, { name: ' ' }).code === 'name' && T.setTab(0, { color: 'red' }).code === 'color', 'ชื่อกับสีแท็บ');
  for (const by of ['rarity', 'level', 'slot', 'name']) ok(T.sort(1, by).ok, by); T.sort(1, 'level'); ok(T.tabs[1].items.every((x, i, L) => !i || L[i - 1].lv >= x.lv), 'เรียงตามเลเวล'); T.sort(1, 'rarity'); ok(T.tabs[1].items.every((x, i, L) => !i || L[i - 1].rar >= x.rar), 'เรียงตามความหายาก');
  const x = T.tabs[1].items[0]; ok(T.search(x.name).some(q => q.item.id === x.id && q.tab === 1) && !T.search('ไม่มีคำนี้แน่').length && T.search('ตำนาน อาวุธ').every(q => q.item.rar === 3 && q.item.slot === sys.SLOT.w), 'ค้นหา');
  ok(T.lock(x.id, true).ok, 'ล็อก'); T.takeAll(1); const got = pl.inv.bag.find(q => q.lock); ok(got && sys.salvage(pl.inv, got.id).code === 'locked', 'ล็อกต้องติดไปกับของ'); const have = pl.inv.bag.length; V.save(pl);
  const W = open(s); ok(same(W.stash.tabs, T.tabs) && W.pick().inv.bag.length === have, 'เปิดใหม่คลังไม่ตรง'); const tw = hero('โทสะ', 10); W.create(tw); ok(W.stash.takeAll(2).moved === 48 && tw.inv.bag.length === 48 && legal(tw), 'อีกตัวหยิบของจากคลังเดียวกันไม่ได้');
}

head('ปิดเกมกลางการเซฟ ทุกจังหวะ ทั้งขาดทั้งครึ่ง'); {
  const s = A.memory(), V0 = open(s); V0.create(hero('ราคะ', 30, 20)); V0.create(hero('ริษยา', 50, 20)); min(30); V0.stash.putAll(0); V0.save(); const snap = V => J([V.heroes().map(h => [h.id, h.level, h.items]), V.stash.count, V.shared.gold]);
  const acts = { 'เซฟ': V => { const p = V.pick(1); p.inv.gold = 777; p.level++; return V.save(p); }, 'ฝากของ': V => { V.pick(2); V.stash.takeAll(0); return V.stash.putAll(3); }, 'ลบตัว': V => V.remove(1, V.remove(1).key), 'นำเข้า': V => V.importAll(code) }; const other = open(A.memory()); other.create(hero('โลภ', 9, 4)); const code = other.exportAll(); let cases = 0;
  for (const name in acts) for (let gap = 0; gap < 2; gap++) {
    const base = copy(s); if (gap) min(40); const legalStates = new Set([snap(open(copy(base)))]); { const c = copy(base), V = open(c); const real = c.set; c.set = (k, v) => { real(k, v); try { legalStates.add(snap(open(copy(c)))); } catch (e) { ok(false, name + ': ' + e.message); } }; ok(acts[name](V).ok, name); }
    cut: for (let k = 1; ; k++) for (const torn of [false, true]) {      // ไฟดับที่คำสั่งเขียนหรือลบครั้งที่ k  ครึ่งเดียว = ค่าลงไปไม่ครบ
      const c = copy(base), real = A.memory(c.map); let i = 0, off = false; const tick = f => (...a) => { if (off) throw new Error('ปิดแล้ว'); if (++i === k) { off = true; if (torn && f === 'set') c.map.set(a[0], a[1].slice(0, a[1].length >> 1)); throw new Error('ปิดแล้ว'); } return real[f](...a); };
      const U = A.open({ get: real.get, keys: real.keys, set: tick('set'), del: tick('del') }, { now, E, sys }); try { acts[name](U); } catch (e) { /* หน้าเว็บปิดไปแล้ว */ } if (!off) break cut;
      const after = open(c); cases++; ok(!after.notices.length && legalStates.has(snap(after)), `${name} หยุดที่คำสั่ง ${k}${torn ? ' (ครึ่งเดียว)' : ''}: ${after.notices.join()} ${snap(after)}`); for (const h of after.heroes()) ok(legal(after.pick(h.id)), name + ' ' + k);
    }
  }
  console.log('  หยุดกลางคัน ' + cases + ' แบบ เซฟเปิดได้และเป็นชุดก่อนหรือหลังครบถ้วนทุกครั้ง');
}

head('ชิ้นที่เสียหาย กู้จากชุดสำรอง'); {
  const s = A.memory(), V = open(s); V.create(hero('ตะกละ', 33, 8)); const p2 = hero('โทสะ', 44, 5); V.create(p2); p2.level = 45; V.save(p2); min(30); p2.level = 46; V.save(p2); p2.level = 47; V.save(p2);
  const last = [...s.map.keys()].filter(k => k.endsWith('.h2')).sort((a, b) => parseInt(b.split('.r')[1], 36) - parseInt(a.split('.r')[1], 36))[0]; const c = copy(s); c.map.set(last, c.get(last).slice(0, 90)); const W = open(c); ok(W.heroes().length === 2 && W.heroes().find(h => h.id === 2).level >= 45, 'ตัวที่ชิ้นล่าสุดเสียต้องกู้ได้');
  const d = copy(s); d.map.set('aldria_saves.a', 'x'); d.map.set('aldria_saves.b', ''); const X = open(d); ok(X.heroes().length === 2 && X.notices.length === 1 && X.heroes().find(h => h.id === 2).level === 47, 'สารบัญเสียทั้งคู่ต้องกู้จากชิ้นที่เหลือ'); ok(open(d).notices.length === 0 || open(d).heroes().length === 2, 'เปิดซ้ำหลังกู้');
  const f = copy(s); f.map.set('aldria_saves.b', (t => { const h = JSON.parse(t); h.v = 2; h.seq = 999; const j = J(h); return A.crc(j) + ':' + j; })(f.get('aldria_saves.b').replace(/^[^:]+:/, ''))); let said = ''; try { open(f); } catch (e) { said = e.message; } ok(/รุ่นใหม่กว่า/.test(said), 'เซฟรุ่นใหม่กว่าต้องไม่ถูกเขียนทับ');
}

head('สำรองย้อนหลัง 5 ชุด'); {
  const s = A.memory(), V = open(s), pl = hero('โลภ', 1, 3); V.create(pl); for (let i = 2; i <= 60; i++) { pl.level = i; min(25); ok(V.save(pl).ok); } const B = V.backups(); ok(B.length === 5, 'มี ' + B.length + ' ชุด'); ok(B[0].heroes[0].level === 59 && B[1].heroes[0].level === 58, 'ชุดล่าสุดไม่ใช่ก่อนหน้านี้'); ok(new Date(B[0].at) > new Date(B[4].at), 'ลำดับ'); ok(new Date(B[4].at).toDateString() !== new Date(B[0].at).toDateString(), 'ต้องเหลือชุดของวันก่อนด้วย'); ok(s.keys().length < 30, 'ชิ้นเก่าไม่ถูกเก็บกวาด: ' + s.keys().length);
  const at = B[4].at, lv = B[4].heroes[0].level; ok(V.restore(at).ok && V.pick().level === lv, 'ย้อนไม่ได้'); ok(V.backups()[0].heroes[0].level === 60, 'ก่อนย้อนต้องเก็บของปัจจุบัน'); ok(V.restore(V.backups()[0].at).ok && V.pick().level === 60, 'ย้อนกลับมาไม่ได้'); ok(V.restore(1).code === 'none'); ok(open(s).pick().level === 60, 'เปิดใหม่หลังย้อน');
  for (let i = 0; i < 9; i++) { V.pick().level = 60 + i; V.save(); } ok(V.backups().length === 5 && V.backups()[0].heroes[0].level <= 61, 'เซฟถี่ๆ ต้องไม่ดันชุดเก่าตก');
}

head('ที่เก็บเต็ม และเปิดสองหน้าต่าง'); {
  const lim = (m, max) => { const s = A.memory(m); const set = s.set; s.set = (k, v) => { let t = v.length + k.length; for (const [a, b] of s.map) if (a !== k) t += a.length + b.length; if (t > max) throw new Error('QuotaExceededError'); set(k, v); }; return s; };
  const s = lim(null, 190e3), V = open(s), pl = hero('โลภ', 50, 150); V.create(pl); let full = 0; for (let i = 0; i < 40; i++) { min(25); pl.inv.gold = i; sys.put(pl.inv, item(50, 2)); if (!V.save(pl).ok) full++; } ok(!full && V.backups().length < 5, 'ต้องสละชุดสำรองก่อนเซฟไม่ลง ' + full); ok(open(copy(s)).pick().inv.gold === 39, 'ค่าล่าสุดไม่ลง');
  for (let i = 0; i < 900; i++) sys.put(pl.inv, item(50, 2)); const before = open(copy(s)).pick().inv.bag.length, r = V.save(pl); ok(r.code === 'full' && open(copy(s)).pick().inv.bag.length === before, 'เต็มจริงต้องบอก และของเดิมต้องอยู่'); const b0 = pl.inv.bag.length, q = V.stash.put(pl.inv.bag[0].id, 0); ok(!q.ok && pl.inv.bag.length === b0 && V.stash.count === 0, 'ฝากไม่ลงต้องคืนของ');
  const m = A.memory(), a = open(m); a.create(hero('โทสะ', 20, 2)); const b = open(m); b.pick().level = 30; ok(b.save().ok); a.live.level = 21; ok(a.save().code === 'stale' && open(m).pick().level === 30, 'หน้าต่างเก่าต้องไม่ทับหน้าต่างใหม่'); ok(a.stash.putAll(0).code === 'stale' && a.live.inv.bag.length === 2, 'ฝากจากหน้าต่างเก่าต้องคืนของ');
}

head('ส่งออก นำเข้าอีกเครื่อง'); {
  const s = A.memory(); s.set('aldria_save', fx('v2')); const V = open(s); for (let i = 0; i < 11; i++) V.create(hero(E.D.sins[i % 7].name, 20 + i * 6, 60)); V.stash.putAll(0); V.pick(5); V.stash.putAll(0); V.pick(6); V.stash.putAll(0); V.pick(7); V.stash.putAll(0); V.pick(8); V.stash.putAll(0); V.stash.setTab(2, { name: 'ดาบ 🗡️ ดีๆ' }); V.shared.more.journal = { x: 1 };
  const t0 = Date.now(), code = V.exportAll(), t1 = Date.now(); const s2 = A.memory(), W = open(s2); W.create(hero('โลภ', 3, 2)); const p = W.peek(code); ok(p.ok && p.heroes.length === 12 && p.stash === 288 && W.heroes().length === 1, 'ดูก่อนนำเข้า'); const r = W.importAll('  ' + code.replace(/(.{70})/g, '$1\n') + '\n'); ok(r.ok, r.msg); const body = X => { const q = A.unpack(X.exportAll()); delete q.at; return J(q, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v)); };      // ลำดับช่องใน JSON ไม่นับ
  ok(body(V) === body(W), 'สองเครื่องไม่เหมือนกันทุกตัวอักษร'); ok(body(open(s2)) === body(V), 'ปิดเปิดอีกเครื่องแล้วไม่เหมือน'); ok(W.backups()[0].heroes.length === 1, 'ก่อนนำเข้าต้องเก็บของเดิม'); console.log(`  12 ตัว คลังเต็ม 288 ชิ้น: ข้อความ ${(code.length / 1024).toFixed(0)} KB ทำ ${t1 - t0} ms ในเครื่องใช้ ${([...s.map.values()].reduce((a, v) => a + v.length, 0) / 1024).toFixed(0)} พันตัวอักษร`);
  const was = body(W); for (const bad of ['', 'สวัสดี', code.slice(0, -40), code.slice(0, 500) + code.slice(520), code.replace(/.(.{9})$/, m => (m[0] === 'A' ? 'B' : 'A') + m.slice(1)), 'ALDRIASAVE2:a:AAAA', 'ALDRIASAVE1:a:////////', V.buildCode(), A.pack({ v: 1 }), A.pack({ v: 1, heroes: [{ sin: 'x' }] }), A.pack({ v: 9, heroes: [] }), A.pack([1])]) { const e = W.importAll(bad); ok(!e.ok && /[ก-๙]/.test(e.msg), 'ต้องไม่รับ: ' + String(bad).slice(0, 30)); } ok(body(W) === was, 'นำเข้าไม่ผ่านแล้วของเดิมเปลี่ยน');
  for (const x of [{}, { a: 'ก'.repeat(5000) }, [...Array(3000)].map(() => rng()), { e: '😀"\\\n\u2028' }]) ok(same(A.unpack(A.pack(x)), x), 'ย่อแล้วคลายไม่เท่าเดิม');
}

head('โค้ดบิ้ว'); {
  const V = open(A.memory()); let k = 0;
  for (const p of E.D.presets) for (const L of [99, 45, 12]) {
    const b = E.presetAt(p, 99), code = A.buildCode(Object.assign({ level: 99, sin: p.sin }, b), p.weapon), pl = hero(p.sin, L); if (V.heroes().length >= 12) { const id = V.heroes().pop().id; V.remove(id, V.remove(id).key); } V.create(pl); const kept = J(pl.inv), r = V.applyBuild(' ' + code + '\n'); if (!r.ok) { ok(L === 12 && r.code === 'level' && J(pl.inv) === kept && !pl.gems.length && pl.autoBuild, p.title + ' ' + L + ' ' + r.msg); continue; } k++;
    const c = { sin: p.sin, weapon: p.weapon, level: L, gems: pl.gems, runes: Object.fromEntries(pl.gems.map(g => [g, pl.runes[g].map(x => [x, E.tierAt(L)])])), nodes: pl.nodes, asc: pl.asc, notables: pl.notables }, bad = E.validate(c).filter(x => !x.w && !/ใช้กับ/.test(x.t)); ok(!bad.length, p.title + ' Lv ' + L + ': ' + bad.map(x => x.t).join()); ok(J(pl.inv) === kept && pl.autoBuild === false, 'ใส่บิ้วแล้วของเปลี่ยน');
    if (L === 99) { ok(same(pl.gems, b.gems) && same(new Set(pl.nodes).size, new Set(b.nodes).size) && same(pl.runes, b.runes) && pl.asc === b.asc && same(pl.notables, b.notables) && !r.skipped.length, p.title + ': บิ้วเต็มไม่ตรง ' + r.skipped.join()); const back = V.readBuild(V.buildCode()).build; ok(same(back.gems, pl.gems) && same(back.runes, pl.runes) && same(back.nodes, pl.nodes) && same(back.notables, pl.notables), p.title + ': ส่งออกแล้วอ่านกลับไม่ตรง'); }
  }
  const pl = hero('โทสะ', 99); V.remove(V.heroes().pop().id, V.remove(V.heroes().pop().id).key); V.create(pl); const p = E.D.presets.find(q => q.sin === 'โลภ'), r = V.applyBuild(A.buildCode(Object.assign({ level: 99, sin: 'โลภ' }, E.presetAt(p, 99)), p.weapon)); ok(r.ok && !pl.nodes.length && pl.gems.length === 6 && r.skipped.length === 1, 'บิ้วของบาปอื่นใส่แค่เจมกับรูน'); for (const x of ['', 'ALDRIA1:%%%', 'ALDRIA1:AAAA', V.exportAll()]) ok(!V.applyBuild(x).ok, 'โค้ดผิดต้องไม่รับ'); console.log('  ใส่บิ้ว ' + k + ' แบบ ถูกกติกาทุกแบบ');
}

console.log(`\n${n} ข้อ ${bad ? 'ไม่ผ่าน ' + bad : 'ผ่านหมด'}`); process.exit(bad ? 1 : 0);
