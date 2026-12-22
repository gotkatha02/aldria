// เทสต์ระบบไอเท็ม   ใช้ (จากโฟลเดอร์บนสุดของ repo):  node game/items/tools/test_items.js
'use strict';
const path = require('path');
require(path.join(__dirname, '../../../design/planner/data.js'));
const E = require('../../../design/planner/engine.js').create(globalThis.ALDRIA_DATA);
const D = require('../data.js'), C = require('../config.js');
const { create } = require('../items.js');
const sys = create(D, C, E);
const { w: W, h: H, t: T, b: B, a: A, s: O } = sys.SLOT;

let fails = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { fails++; if (fails <= 40) console.log('  ไม่ผ่าน:', msg); } };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.max(1e-12, Math.abs(b)), `${msg}: ${a} กับ ${b}`);
const section = (name, f) => { const n = fails, t = Date.now(); const info = f(); console.log(`${fails === n ? 'ผ่าน' : 'ไม่ผ่าน'}  ${name}${info ? ' — ' + info : ''} (${((Date.now() - t) / 1000).toFixed(1)} วิ)`); };
const median = a => a.sort((x, y) => x - y)[Math.floor((a.length - 1) / 2)];
const rich = S => { S.gold = 1e9; for (const m in S.mats) S.mats[m] = 1e6; for (const s in S.tokens) S.tokens[s] = 1e6; return S; };
const item = (S, o) => sys.put(S, sys.makeItem(sys.rngOf(S), Object.assign({ slot: W, type: 'ดาบ', lv: 50, rar: 2 }, o)));

section('1. ความหายากของ 100,000 ชิ้นต่อช่วงเลเวล ต่างจากตาราง GDD ไม่เกิน 1%', () => {
  const always = create(D, Object.assign({}, C, { NORMAL_DROP: 1 }));      // เส้นทางดรอปจริง แค่ให้ดรอปทุกตัว
  let worst = 0, lo = 1;
  for (const b of C.BANDS) {
    const S = always.newGame('rarity' + b.to), n = [0, 0, 0, 0, 0], N = 100000;
    for (let i = 0; i < N; i++) n[always.rollDrop(S, { kind: 'normal', level: lo + i % (b.to - lo + 1) }).items[0].rar]++;
    b.rarity.forEach((p, i) => { const d = Math.abs(n[i] / N * 100 - p); worst = Math.max(worst, d); ok(d <= 1, `Lv ${lo}–${b.to} ${C.RARITY[i]} ได้ ${n[i] / N * 100}% ควรได้ ${p}%`); });
    ok(n[4] === 0, 'มอนทั่วไปต้องไม่ดรอปเซ็ตบอส');
    lo = b.to + 1;
  }
  return `ต่างมากสุด ${worst.toFixed(2)}%`;
});

function roundsToPlus10(sy, diff, trials) {
  const need = { gold: 0 }, probe = { lv: 99, rar: 3, plus: 0 };
  for (; probe.plus < 10; probe.plus++) for (const [k, v] of Object.entries(sy.costs.upgrade(probe))) need[k] = (need[k] || 0) + v;
  const out = [];
  for (let t = 0; t < trials; t++) {
    const S = sy.newGame(`round${diff}:${t}`, { lv: 99 });
    let n = 0;
    do {
      n++;
      sy.kill(S, { kind: 'normal', level: 99, difficulty: diff }, 1500);
      sy.kill(S, { kind: 'boss', level: 99, difficulty: diff, sin: 'หยิ่งผยอง' });
      sy.salvage(S, S.bag.map(x => x.id));
    } while (S.gold < need.gold || Object.keys(S.mats).some(m => S.mats[m] < (need[m] || 0)));
    out.push(n);
  }
  return median(out);
}
section('2. มัธยฐานรอบกว่าจะครบวัสดุและทองตีบวก +10 (เป้า 7, 7, 6 คลาดได้ 1)', () => {
  const got = [[0, 7], [2, 7], [4, 6]].map(([diff, want]) => { const m = roundsToPlus10(sys, diff, 1500); ok(Math.abs(m - want) <= 1, `${C.DIFFICULTY[diff]} ได้ ${m} รอบ`); return `${C.DIFFICULTY[diff]} ${m}`; });
  const x2 = roundsToPlus10(create(D, Object.assign({}, C, { DROP_MULT: 2 })), 0, 500);
  ok(Math.abs(x2 - 7) <= 1, `ตัวคูณดรอป 2 ได้ ${x2} รอบ`);
  return got.join(', ') + ` และ ${x2} เมื่อตัวคูณดรอป = 2 (ปกติ)`;
});

section('3. ไอเท็ม 10,000 ชิ้นต่อช่อง ไม่มีค่าซ้ำ ผิดช่อง หรือเกินช่วง', () => {
  const S = sys.newGame('affix'), r = sys.rngOf(S), seen = new Set();
  let greater = 0, lines = 0;
  for (const slot of sys.SLOTS) {
    const types = sys.typesFor(slot);
    for (let i = 0; i < 10000; i++) {
      const lv = 1 + i % 99, set = i % 10 === 9 && sys.SET_SLOTS.includes(slot), rar = set ? 4 : 1 + i % 3, type = types[Math.floor(i / 7) % types.length];
      const it = sys.makeItem(r, { slot, type, lv, rar, set: set ? D.sets[i % 7].name : null, greater: i % 2 === 0 });
      ok(it.aff.length === C.AFFIX_COUNT[rar] && it.name, 'จำนวนค่าสุ่มหรือชื่อผิด ' + JSON.stringify(it));
      // ตรวจกับ items.json ผ่าน engine โดยตรง ไม่ใช้ checkItem อย่างเดียว
      const pool = slot === W ? E.affixPool(slot, type) : E.D.affixes.filter(a => a.slots.includes(slot));
      ok(new Set(it.aff.map(a => a.k)).size === it.aff.length, 'ค่าซ้ำ');
      for (const a of it.aff) {
        const f = E.affixFull(a.k, lv), v = sys.affixValue(it, a);
        lines++; seen.add(slot + a.k);
        ok(pool.some(p => p.key === a.k), `${a.k} อยู่ผิดช่อง ${slot} ${type}`);
        if (a.g) { greater++; ok(i % 2 === 0 && Math.abs(v - 1.5 * f) < 1e-9, 'ค่ายิ่งใหญ่ผิด'); }
        else ok(v >= 0.5 * f - 1e-9 && v <= f + 1e-9, `${a.k} เกินช่วง ${v} / ${f}`);
      }
      if (it.pow) { const p = E.PWR.get(it.pow[0]); ok(p.slots.includes(slot) && it.pow[1] === E.tierAt(lv), 'พลังตำนานผิดช่องหรือขั้น'); }
      ok(sys.checkItem(it).length === 0, sys.checkItem(it).join());
    }
  }
  const all = E.D.affixes.reduce((n, a) => n + a.slots.length, 0);
  ok(seen.size === all, `ค่าสุ่มออกครบทุกแบบ ${seen.size}/${all}`);
  near(greater / lines, C.GREATER_CHANCE / 2, 0.1, 'โอกาสค่ายิ่งใหญ่');
  return `${lines.toLocaleString('en-US')} ค่า`;
});

section('4. คราฟต์ตอนวัสดุหรือทองไม่พอ หรือสั่งผิด ไม่เกิดอะไรขึ้นและของไม่หาย', () => {
  const S = sys.newGame('poor', { weapon: 'ดาบ', lv: 60 });
  const epics = [1, 2, 3].map(() => item(S)), leg = item(S, { rar: 3 }), common = item(S, { rar: 0 }), piece = item(S, { rar: 4, set: D.sets[0].name });
  const plus4 = item(S); plus4.plus = 4;
  const locked = item(S); sys.setLock(S, locked.id, true);
  const helm = item(S, { slot: H, type: null }), worn = item(S);
  sys.equip(S, worn.id);
  S.codex['หมีดำ'] = 2; S.codex['หินผา'] = 2;
  let n = 0;
  const refuse = (name, code, f) => { n++; const before = sys.save(S), r = f(); ok(r.ok === false && r.code === code && r.msg, `${name}: ต้องได้ ${code} แต่ได้ ${JSON.stringify(r).slice(0, 120)}`); ok(sys.save(S) === before, name + ': ข้อมูลเปลี่ยน'); };
  const crafts = {
    'ตีบวก': () => sys.upgrade(S, epics[0].id), 'ตีบวก +5': () => sys.upgrade(S, plus4.id, 0), 'เปลี่ยนค่า': () => sys.reroll(S, epics[0].id, 0),
    'หลอมรวม': () => sys.fuse(S, epics.map(x => x.id)), 'สลักพลัง': () => sys.imprint(S, epics[0].id, 'หมีดำ'),
    'ร้าน': () => sys.shop(S, W, 'ธนู'), 'แลกตรา': () => sys.exchange(S, 'ตะกละ', H),
  };
  for (const k in crafts) refuse(k + ' ไม่มีอะไรเลย', 'poor', crafts[k]);
  // ขาดทีละอย่าง: มีทุกอย่างพอดี แต่ขาดไป 1
  const costOf = { 'ตีบวก': sys.costs.upgrade(epics[0]), 'ตีบวก +5': sys.costs.upgrade(plus4), 'เปลี่ยนค่า': sys.costs.reroll(epics[0]), 'หลอมรวม': sys.costs.fuse(epics), 'สลักพลัง': sys.costs.imprint(epics[0]), 'ร้าน': sys.costs.shop(), 'แลกตรา': sys.costs.exchange('ตะกละ', H) };
  for (const k in crafts) for (const part in costOf[k]) {
    rich(S);
    if (part === 'gold') S.gold = costOf[k].gold - 1; else if (part === 'token') S.tokens['ตะกละ'] = costOf[k].token.n - 1; else S.mats[part] = costOf[k][part] - 1;
    refuse(`${k} ขาด ${part}`, 'poor', crafts[k]);
  }
  rich(S);
  refuse('+5 ไม่เลือกค่า', 'choose', () => sys.upgrade(S, plus4.id));
  refuse('ค่าสุ่มที่ไม่มี', 'affix', () => sys.reroll(S, common.id, 0));
  refuse('เลือกค่าทั้งที่ยังไม่สุ่ม', 'offer', () => sys.rerollPick(S, leg.id, 0));
  refuse('หลอมคนละช่อง', 'mix', () => sys.fuse(S, [epics[0].id, epics[1].id, helm.id]));
  refuse('หลอมชิ้นเดียวซ้ำ', 'count', () => sys.fuse(S, [epics[0].id, epics[0].id, epics[1].id]));
  refuse('หลอมของล็อก', 'locked', () => sys.fuse(S, [epics[0].id, epics[1].id, locked.id]));
  refuse('หลอมของที่ใส่', 'worn', () => sys.fuse(S, [epics[0].id, epics[1].id, worn.id]));
  refuse('ย่อยของล็อกปนกัน', 'locked', () => sys.salvage(S, [epics[0].id, locked.id]));
  refuse('ย่อยของที่ใส่', 'worn', () => sys.salvage(S, worn.id));
  refuse('ย่อยของที่ไม่มี', 'none', () => sys.salvage(S, 999));
  refuse('สลักลงเซ็ต', 'rarity', () => sys.imprint(S, piece.id, 'หมีดำ'));
  refuse('สลักผิดช่อง', 'slot', () => sys.imprint(S, epics[0].id, 'หินผา'));
  refuse('สลักพลังที่ไม่มีในสมุด', 'codex', () => sys.imprint(S, epics[0].id, 'แมวป่า'));
  refuse('ร้านผิดประเภท', 'type', () => sys.shop(S, W, 'เกราะหนัก'));
  refuse('แลกช่องที่เซ็ตไม่มี', 'slot', () => sys.exchange(S, 'ตะกละ', T, 'เกราะหนัก'));
  return n + ' กรณี';
});

section('5. ไอเท็มของบิ้วตัวอย่าง 14 แบบผ่านระบบนี้ได้ DPS เท่าเดิม', () => {
  let n = 0;
  const same = (cfg, label) => {
    const S = sys.newGame('build', { weapon: cfg.weapon, lv: cfg.level }), ti = E.tierAt(cfg.level), set = cfg.items.set && cfg.items.set[0];
    for (const slot of sys.SLOTS) {
      if (slot === O && !cfg.items.shield) continue;
      const src = cfg.items.slots[slot] || { aff: [], pow: null }, isSet = set && sys.SET_SLOTS.includes(slot);
      const type = slot === W ? cfg.weapon : slot === H || slot === O ? null : D.armourLine[cfg.weapon];
      const it = sys.makeItem(sys.rngOf(S), { slot, type, lv: cfg.level, rar: 0, set: isSet ? set : null });
      it.aff = src.aff.map(([k]) => ({ k, q: src.q }));
      it.pow = src.pow;
      it.rar = isSet ? 4 : src.pow ? 3 : Math.min(3, src.aff.length);
      ok(sys.checkItem(it).length === 0, `${label} ${slot}: ${sys.checkItem(it)}`);
      const r = sys.equip(S, sys.put(S, it).id);
      ok(r.ok, `${label} ใส่ ${slot} ไม่ได้`);
    }
    const S2 = sys.load(sys.save(S)), items = sys.toEngine(S2.equip);        // ผ่านเซฟด้วย
    const a = E.evaluate(cfg), b = E.evaluate(Object.assign({}, cfg, { items }));
    for (const k of ['st_u', 'pk_u', 'st_b', 'pk_b']) { n++; near(b[k], a[k], 1e-9, `${label} ${k}`); }
    return { S: S2, cfg, items };
  };
  for (const p of E.D.presets) {
    for (const L of [1, 10, 25, 30, 45, 60, 70, 85, 99]) {
      const cfg = E.cfgFromState(Object.assign({ sin: p.sin, weapon: p.weapon, title: p.title }, E.presetAt(p, L)), L), q = E.qTypical(L);
      for (const s of Object.values(cfg.items.slots)) s.q = q;
      const { S, items } = same(cfg, `${p.title} L${L}`);
      if (L < 30) continue;
      // เกราะจริงของชุดมาตรฐานต้องได้ค่าป้องกันเท่า engine และ ATK จริงที่ตีบวกตามเลเวลต้องได้ DPS มาตรฐาน
      for (const s of sys.SLOTS) if (S.equip[s]) S.equip[s].plus = 0;
      const st = sys.stats(S, cfg), fd = E.fullDefence(cfg, L, E.defence(cfg, L));
      near(st.hp, fd.max_hp, 1e-9, `${p.title} L${L} HP`); near(st.def, fd.def_, 1e-9, `${p.title} L${L} DEF`);
      near(st.mdef, fd.mdef, 1e-9, `${p.title} L${L} MDEF`); near(st.flee, fd.flee, 1e-9, `${p.title} L${L} FLEE`); near(st.block, fd.block, 1e-9, `${p.title} L${L} บล็อก`);
      const atk = sys.baseStats(Object.assign({}, S.equip[W], { plus: Math.floor(L / 10) })), v = atk.atk || atk.matk;
      near(v / D.tempo[cfg.weapon], E.powerAt(L), 1e-9, `${p.title} L${L} ATK`);
      ok(items.shield === cfg.items.shield, 'โล่');
    }
    // บิ้วเต็มที่ Lv 96 (รวมเซ็ตบอส) แบบเดียวกับ design/planner/tools/make_parity_cases.py
    const L = 96, it = p.items, slots = {}, set = it.set, tier = E.tierAt(L);
    for (const s of sys.SLOTS) slots[s] = { aff: (it.aff[s] || []).map(k => [k, E.affixFull(k, L)]), pow: null, q: 1 };
    const pw = c => it.pow.filter(n => E.PWR.get(n).cat === c);
    if (!set) pw('atk').forEach((x, i) => { slots[i ? A : W].pow = [x, tier]; });
    // ชุดที่ใช้เซ็ตบอส หมวกเป็นชิ้นเซ็ต พลังเสริมจึงอยู่บนเสื้อ
    pw('sup').forEach(x => { slots[set ? T : H].pow = [x, tier]; });
    const cfg = { title: p.title, sin: p.sin, weapon: p.weapon, level: L, gems: p.gems, nodes: p.nodes, asc: p.asc, notables: p.notables,
      runes: Object.fromEntries(p.gems.map(g => [g, (p.runes[g] || []).map(r => [r, tier])])), items: { slots, set: set ? [set, tier] : null, shield: E.shieldWeapon(p.weapon) } };
    same(cfg, p.title + ' เต็ม');
  }
  return n + ' ค่า DPS';
});

section('6. คราฟต์ทุกคำสั่งได้ผลตาม GDD', () => {
  const S = rich(sys.newGame('craft', { weapon: 'ดาบ', lv: 80 }));
  const spent = f => { const g = S.gold, m = Object.assign({}, S.mats), t = Object.assign({}, S.tokens), r = f(); ok(r.ok, JSON.stringify(r)); r.used = { gold: g - S.gold }; for (const k in m) r.used[k] = m[k] - S.mats[k]; r.tok = t; return r; };
  // ตีบวก +1 ถึง +10
  const leg = item(S, { rar: 3, lv: 80 }), atk0 = sys.baseStats(leg).atk, v0 = sys.affixValue(leg, leg.aff[1]), pow0 = String(leg.pow);
  const tot = { gold: 0, iron: 0, powder: 0, crystal: 0, core: 0 };
  for (let i = 1; i <= 10; i++) { const r = spent(() => sys.upgrade(S, leg.id, 1)); for (const k in tot) tot[k] += r.used[k]; }
  ok(JSON.stringify(tot) === JSON.stringify({ gold: 80 * 10 * 55, iron: 30, powder: 25, crystal: 16, core: 2 }), 'ราคาตีบวกรวม ' + JSON.stringify(tot));
  near(sys.baseStats(leg).atk, atk0 * 1.5, 1e-9, 'ATK +10'); near(sys.affixValue(leg, leg.aff[1]), v0 * 1.5, 1e-9, 'ค่าที่เลือก +25% สองครั้ง'); ok(String(leg.pow) === pow0, 'ตีบวกเปลี่ยนพลัง');
  ok(sys.upgrade(S, leg.id, 1).code === 'max', 'เกิน +10');
  C.MAX_PLUS.forEach((m, rar) => { const x = item(S, { rar, set: rar === 4 ? D.sets[0].name : null }); let n = 0; while (sys.upgrade(S, x.id, 0).ok) n++; ok(n === m, `${C.RARITY[rar]} ตีได้ +${n}`); });
  // เปลี่ยนค่า: ราคา 3 4 5 ... สูงสุด 10 ล็อกช่อง ไม่ซ้ำ ไม่เสียส่วนที่ตีบวก
  const paid = [];
  for (let i = 0; i < 10; i++) {
    const r = spent(() => sys.reroll(S, leg.id, 1)), keys = leg.aff.filter((_, j) => j !== 1).map(a => a.k).concat(r.offer.map(a => a.k));
    paid.push(r.used.powder);
    ok(r.offer.length === 2 && new Set(keys).size === 4, 'ค่าที่เสนอซ้ำ');
    ok(sys.reroll(S, leg.id, 1).code === 'pending' && sys.load(sys.save(S)).bag.some(x => x.offer), 'ค่าที่เสนอต้องอยู่ในเซฟ');
    const before = JSON.stringify(leg.aff[1]);
    sys.rerollPick(S, leg.id, i % 2 ? 0 : -1);
    ok(i % 2 ? leg.aff[1].k === r.offer[0].k && leg.aff[1].b === 2 : JSON.stringify(leg.aff[1]) === before, 'ผลเปลี่ยนค่า');
    ok(sys.checkItem(leg).length === 0, sys.checkItem(leg).join());
  }
  ok(paid.join() === '3,4,5,6,7,8,9,10,10,10', 'ราคาเปลี่ยนค่า ' + paid); ok(sys.reroll(S, leg.id, 0).code === 'slot', 'เปลี่ยนช่องอื่นได้');
  // หลอมรวม
  [0, 1, 2].forEach(rar => {
    const ids = [30, 40, 50].map(lv => item(S, { rar, lv, slot: H, type: null }).id), n = S.bag.length, r = spent(() => sys.fuse(S, ids));
    ok(r.item.rar === rar + 1 && r.item.lv === 30 && r.item.slot === H && r.used.gold === 1500 && S.bag.length === n - 2 && Boolean(r.item.pow) === (rar === 2), 'หลอม ' + C.RARITY[rar]);
  });
  ok(sys.fuse(S, [1, 2, 3].map(() => item(S, { rar: 3 }).id)).code === 'top', 'หลอมตำนานได้');
  // ย่อย สมุด สลัก
  const gains = [{ iron: 2 }, { iron: 2, powder: 1 }, { powder: 2, crystal: 1 }, { crystal: 2, core: 1 }];
  gains.forEach((g, rar) => { const r = spent(() => sys.salvage(S, item(S, { rar }).id)); for (const m in S.mats) ok(-r.used[m] === (g[m] || 0), `ย่อย ${C.RARITY[rar]} ${m}`); });
  const t0 = S.tokens['โลภ']; sys.salvage(S, item(S, { rar: 4, set: 'เซ็ตคางคกมือปืนทอง' }).id); ok(S.tokens['โลภ'] === t0 + 3, 'ย่อยเซ็ต');
  S.codex = {};
  const src = item(S, { rar: 3, lv: 20 }), name = src.pow[0]; sys.salvage(S, src.id); ok(S.codex[name] === 0, 'จดพลังขั้น I');
  const ep = item(S, { lv: 99 }), r1 = spent(() => sys.imprint(S, ep.id, name));
  ok(ep.rar === 3 && ep.aff.length === 2 && ep.pow[1] === 0 && r1.used.core === 1 && r1.used.gold === 9900, 'สลักอีพิค');
  S.codex[name] = 2; ok(sys.imprint(S, ep.id, name).ok && ep.pow[1] === 2 && sys.imprint(S, ep.id, name).code === 'same', 'สลักขั้นสูงกว่าทับ');
  const low = item(S, { lv: 40 }); sys.imprint(S, low.id, name); ok(low.pow[1] === 1, 'ขั้นพลัง = ขั้นที่ต่ำกว่า');
  // ร้าน แลกตรา
  let legend = 0;
  for (let i = 0; i < 4000; i++) { const r = sys.shop(S, W, 'ธนู'); ok(r.ok && r.item.type === 'ธนู' && r.item.lv === 80 && r.item.rar >= 2 && r.item.rar <= 3, 'ร้าน'); legend += r.item.rar === 3; }
  ok(Math.abs(legend / 4000 - 0.2) < 0.03, 'ร้านได้ตำนาน ' + legend / 4000);
  for (const [slot, type, n] of [[W, 'ออร์บ', 50], [H, null, 25], [A, 'ผ้าเวท', 25]]) { const r = spent(() => sys.exchange(S, 'ริษยา', slot, type)); ok(r.tok['ริษยา'] - S.tokens['ริษยา'] === n && r.item.set === 'เซ็ตอัศวินงูเชิดหุ่น' && r.item.lv === 80 && r.item.aff.length === 2, 'แลก ' + slot); }
  for (const it of S.bag) ok(sys.checkItem(it).length === 0, sys.checkItem(it).join());
  // ย่อยทั้งหมดและย่อยอัตโนมัติ
  const keep = item(S, { rar: 0 }); sys.setLock(S, keep.id, true); sys.salvageBelow(S, 2);
  ok(S.bag.every(x => x.rar >= 2 || x.lock) && S.bag.includes(keep), 'ย่อยทั้งหมดข้ามของล็อก');
  sys.setAuto(S, 3); const n = S.bag.length, k = sys.kill(S, { kind: 'normal', level: 99, difficulty: 'ทรมาน IV' }, 4000);
  ok(k.salvaged.length > 20 && k.items.every(x => x.rar >= 3) && S.bag.length === n + k.items.length, 'ย่อยอัตโนมัติ');
});

section('7. ดรอปอีลิท มินิบอส บอส', () => {
  const S = sys.newGame('kinds', { weapon: 'ดาบ' }), N = 40000, out = {};
  const run = (kind, diff, level) => { const o = { n: 0, rar: [0, 0, 0, 0, 0], held: 0, wep: 0, setW: 0 }; for (let i = 0; i < N; i++) for (const it of sys.rollDrop(S, { kind, level, difficulty: diff, sin: 'ตะกละ' }).items) { o.n++; o.rar[it.rar]++; ok(it.lv === level, 'เลเวลไอเท็ม'); if (it.slot === W) { o.wep++; o.held += it.type === 'ดาบ'; o.setW += it.rar === 4; } if (it.set) ok(it.set === 'เซ็ตหมูป่าตะกละ', 'เซ็ตผิดบอส'); } return o; };
  out.e = run('elite', 0, 50); near(out.e.n / N, 0.25, 0.05, 'อีลิท'); near(out.e.held / out.e.wep, 0.6, 0.06, 'อาวุธที่ถืออยู่');
  out.m = run('miniboss', 0, 10); ok(out.m.n === N && out.m.rar[0] === 0 && out.m.rar[3] === 0, 'มินิบอส');
  out.b = run('boss', 0, 14); near(out.b.rar[3] / N, 0.2, 0.05, 'บอสตำนาน'); ok(out.b.rar[2] + out.b.rar[3] === N, 'บอสการันตี 1 ชิ้น'); near(out.b.rar[4] / N, 0.015, 0.2, 'เซ็ตบอส'); near(out.b.setW / N, 0.005, 0.3, 'อาวุธเซ็ต');
  C.TOKENS_BY_DIFFICULTY.forEach((t, d) => ok(sys.rollDrop(S, { kind: 'boss', level: 99, difficulty: d, sin: 'โลภ' }).tokens['โลภ'] === t, 'ตราบอส'));
  let gold = 0; for (let i = 0; i < N; i++) gold += sys.rollDrop(S, { kind: 'normal', level: 99 }).gold; near(gold / N, 17.1, 0.02, 'ทองต่อตัว');
  for (const m of [{ kind: 'x', level: 1 }, { kind: 'boss', level: 0 }, { kind: 'boss', level: 5, difficulty: 'นรก' }, { kind: 'boss', level: 5, sin: 'x' }]) { let threw = false; try { sys.rollDrop(S, m); } catch (e) { threw = true; } ok(threw, 'มอนผิดต้อง throw ' + JSON.stringify(m)); }
});

section('8. seed เซฟ ใส่ของ และเทียบของ', () => {
  const play = () => { const S = sys.newGame('same', { weapon: 'ธนู', lv: 90 }); sys.kill(S, { kind: 'normal', level: 90, difficulty: 3 }, 3000); return S; };
  const a = play(), b = sys.load(sys.save(play())); ok(sys.save(a) === sys.save(b) && a.bag.length > 10, 'seed เดียวกันได้ของเหมือนกัน');
  for (const S of [a, b]) sys.kill(S, { kind: 'boss', level: 90, sin: 'โทสะ' }, 50); ok(sys.save(a) === sys.save(b), 'โหลดแล้วสุ่มต่อได้เหมือนเดิม');
  const breakIt = f => { const S = JSON.parse(sys.save(a)); f(S); let threw = false; try { sys.load(JSON.stringify(S)); } catch (e) { threw = true; } ok(threw, 'เซฟเสียต้องโหลดไม่ได้ ' + f); };
  [S => { S.v = 9; }, S => { S.gold = -1; }, S => { S.bag[0].lv = 500; }, S => { S.bag[1].id = S.bag[0].id; }, S => { S.bag.find(x => x.aff.length).aff[0].q = 9; }, S => { S.equip['x'] = null; }, S => { delete S.mats.core; }].forEach(breakIt);

  const p = E.D.presets[0], S = sys.newGame('cmp', { weapon: p.weapon, lv: 70 });
  const build = E.cfgFromState(Object.assign({ sin: p.sin, weapon: p.weapon, title: p.title }, E.presetAt(p, 70)), 70);
  const mk = (o, aff) => { const it = item(S, Object.assign({ lv: 70, rar: 0 }, o)); if (aff) { it.rar = aff.length; it.aff = aff.map(([k, q]) => ({ k, q })); } return it; };
  const sword = mk({}), arrow = it => sys.compare(S, it, build).arrow;
  ok(arrow(sword) === 'up', 'มือเปล่าใส่อะไรก็ดีกว่า'); sys.equip(S, sword.id);
  ok(arrow(mk({})) === 'same' && arrow(mk({ lv: 40 })) === 'down' && arrow(mk({}, [['weapon_atk', 1]])) === 'up', 'อาวุธเทียบ ATK จริง');
  const plus = mk({}); plus.plus = 3; const c = sys.compare(S, plus, build); near(c.dps, 0.15, 1e-6, 'ตีบวก +3 ได้ DPS +15%'); ok(c.arrow === 'up', 'ตีบวกขึ้นลูกศร');
  const top = mk({ slot: T, type: 'เกราะหนัก' }); sys.equip(S, top.id);
  ok(arrow(mk({ slot: T, type: 'เกราะหนัก', lv: 20 })) === 'down' && arrow(mk({ slot: T, type: 'เกราะหนัก', lv: 99 })) === 'up', 'เกราะจริงมีผล');
  for (const [k, slot] of [['block', O], ['res', H], ['hp_regen', B], ['dr', B]]) { const t = slot === H || slot === O ? null : 'เกราะหนัก'; sys.equip(S, mk({ slot, type: t }).id); const x = mk({ slot, type: t }, [[k, 1]]); if (k === 'res') x.aff[0].el = 'ไฟ'; ok(arrow(x) === 'up', k + ' ต้องมีผลกับลูกศร'); }
  // ดูดเลือด: บิ้วนี้ฟื้นจากการตีเต็มเพดาน 3% ต่อวิแล้ว จึงลองกับชุดเจมที่ไม่มีการฟื้น
  const noHeal = Object.assign({}, build, { gems: build.gems.slice(0, 1), nodes: [], asc: null, notables: [] }), lx = mk({ slot: T, type: 'เกราะหนัก' }, [['leech', 1]]);
  ok(sys.compare(S, lx, noHeal).arrow === 'up', 'leech ต้องมีผลกับลูกศร');
  // โล่กับอาวุธสองมือ
  const shield = S.equip[O], big = mk({ type: 'ดาบใหญ่' }); ok(sys.compare(S, big, build).dropsShield, 'เตือนว่าโล่หลุด');
  const total = S.bag.length + Object.values(S.equip).filter(Boolean).length; sys.equip(S, big.id);
  ok(!S.equip[O] && S.bag.includes(shield) && S.player.weapon === 'ดาบใหญ่' && sys.equip(S, shield.id).code === 'shield' && sys.compare(S, shield, build).arrow === null, 'โล่หลุดเข้ากระเป๋า');
  ok(S.bag.length + Object.values(S.equip).filter(Boolean).length === total, 'ของหายตอนใส่');
  // เซ็ต 2 / 3 ชิ้น ขั้นต่ำสุด พลังซ้ำนับชิ้นเดียว
  const set = D.sets[0].name, eq = {}; [[W, 'ดาบ', 99], [H, null, 99], [A, 'เกราะหนัก', 30]].forEach(([slot, type, lv]) => { eq[slot] = item(S, { slot, type, lv, rar: 4, set }); });
  ok(String(sys.toEngine(eq).set) === set + ',0', 'เซ็ตครบ 3 ใช้ขั้นต่ำสุด'); const two = Object.assign({}, eq, { [A]: null }); ok(sys.toEngine(two).set === null && sys.setOf(two)[1] === 2, 'เซ็ต 2 ชิ้น');
  near(sys.stats(S, build, two).dr - sys.stats(S, build, Object.assign({}, two, { [H]: null })).dr, 0.12, 1e-6, 'โบนัส 2 ชิ้น ดาเมจที่รับ −12%');
  const l1 = item(S, { rar: 3, lv: 99 }), l2 = item(S, { rar: 3, lv: 40, slot: A, type: 'เกราะหนัก' }); l2.pow = [l1.pow[0], 1];
  const te = sys.toEngine({ [W]: l1, [A]: l2 }).slots; ok(te[W].pow && !te[A].pow, 'พลังซ้ำ');
});

section('9. เซฟจากเกมต้นแบบแปลงมาแล้วของครบทุกชิ้น', () => {
  // old_saves.json ทำจากโค้ดเกมต้นแบบจริง (makeItem ตีบวก เปลี่ยนค่า ล็อก สลัก ใส่) 3 เซฟ
  const CV = require('../convert.js'), old = require('./old_saves.json'), clone = x => JSON.parse(JSON.stringify(x));
  const MAT = { scrap: 'iron', dust: 'powder', crystal: 'crystal', core: 'core' };
  let n = 0, lines = 0, worst = 0;
  const value = (o, a) => a[1] / sys.affixFull(a[0], o.lv);
  for (const pl of old) {
    const before = JSON.stringify(pl), { S, report } = CV.fromPrototype(sys, pl);
    ok(CV.isOld(pl) && !CV.isOld(S) && !CV.isOld({ v: 2, inv: S, bag: [], equip: {} }), 'แยกเซฟเก่ากับใหม่');
    ok(JSON.stringify(pl) === before, 'เซฟเดิมต้องไม่ถูกแก้');
    ok(JSON.stringify(CV.fromPrototype(sys, pl).S) === JSON.stringify(S), 'แปลงซ้ำต้องได้เหมือนเดิม');
    ok(!report.lost.length && !report.changed.length, 'ของต้องไม่หายและไม่ถูกเปลี่ยน ' + JSON.stringify(report.changed.concat(report.lost)).slice(0, 200));
    const got = S.bag.concat(sys.SLOTS.map(s => S.equip[s]).filter(Boolean)), src = pl.bag.concat(Object.values(pl.equip));
    ok(got.length === src.length && report.items === src.length, `ของ ${got.length}/${src.length} ชิ้น`);
    // เรียงตามลำดับที่แปลง: กระเป๋า แล้วของที่ใส่
    const list = got.slice().sort((a, b) => a.id - b.id), order = pl.bag.concat(['w', 'h', 't', 'b', 'a', 's'].map(k => pl.equip[k]).filter(Boolean));
    order.forEach((o, i) => {
      const it = list[i]; n++;
      ok(it.slot === sys.SLOT[o.slot] && it.lv === o.lv && it.rar === o.rarity && it.plus === o.plus && Boolean(it.lock) === Boolean(o.locked) && (it.set || null) === (o.set || null), `${o.name}: ข้อมูลหลัก`);
      ok(o.set ? true : it.name === o.name, `${o.name}: ชื่อ`); if (o.slot === 'w') ok(it.type === o.wtype, 'ประเภทอาวุธ');
      ok(String(it.pow) === String(o.pow), `${o.name}: พลัง`); ok(it.aff.length === o.aff.length, `${o.name}: จำนวนค่าสุ่ม`);
      o.aff.forEach((a, j) => { lines++; const b = it.aff[j], full = sys.affixFull(a[0], o.lv), d = Math.abs(sys.affixValue(it, b) / full - value(o, a)) / value(o, a); worst = Math.max(worst, d); ok(b.k === a[0] && (a[0] !== 'res' || b.el === a[2]) && Boolean(b.g) === (a[3] === '★'), `${o.name}: ค่า ${a[0]}`); ok(d <= 0.045, `${o.name}: ${a[0]} ต่างจากเดิม ${(d * 100).toFixed(1)}%`); });
      if (o.rerolls) ok(it.rr && it.rr.i === o.rerollIdx && it.rr.n === o.rerolls, `${o.name}: บรรทัดที่เปลี่ยนค่า`);
    });
    for (const k in pl.equip) ok(S.equip[sys.SLOT[k]] && S.equip[sys.SLOT[k]].name.length > 0, 'ของที่ใส่ ' + k);
    ok(S.gold === pl.gold && Object.keys(MAT).every(m => S.mats[MAT[m]] === pl.mats[m]) && D.sets.every(s => S.tokens[s.sin] === (pl.seals[s.name] || 0)), 'ทอง วัสดุ ตรา');
    ok(JSON.stringify(S.codex) === JSON.stringify(pl.codex) && S.player.lv === pl.level && S.player.weapon === pl.wtype, 'สมุดพลังและผู้เล่น');
  }
  // ข้อมูลเพี้ยน: ไม่ล้มทั้งเซฟ ชิ้นที่กู้ไม่ได้ต้องรายงานพร้อมต้นฉบับ
  const x = clone(old[2]), k = x.bag.length; x.bag.push(null, { slot: 'zz', name: 'ของแปลก' }); x.gold = 'x'; x.mats = null; x.codex = { 'ไม่มีจริง': 1 };
  const leg = x.bag.find(q => q && q.rarity === 3), two = x.bag.find(q => q && q.rarity === 2); leg.pow = ['พลังที่เลิกใช้', 0]; two.aff[0][0] = 'เลิกใช้'; x.bag.find(q => q && q.set).set = 'เซ็ตที่เลิกใช้';
  const bad = CV.fromPrototype(sys, x);
  ok(bad.report.lost.length === 2 && bad.report.lost[1].item.name === 'ของแปลก' && bad.report.items === k + Object.keys(x.equip).length, 'ชิ้นที่กู้ไม่ได้');
  ok(bad.report.changed.length === 3 && bad.S.gold === 0 && !Object.keys(bad.S.codex).length, 'ของที่ข้อมูลเลิกใช้ได้ค่าใหม่แทน ' + JSON.stringify(bad.report.changed));
  let threw = false; try { CV.fromPrototype(sys, sys.newGame('x')); } catch (e) { threw = true; } ok(threw, 'เซฟใหม่ต้องไม่ถูกแปลงซ้ำ');
  return `${n} ชิ้น ${lines} ค่าสุ่ม ต่างจากเดิมมากสุด ${(worst * 100).toFixed(1)}%`;
});

section('10. ของตกพื้น: ป้ายไม่ทับกัน ตัวกรอง และเก็บแล้วได้ครบ', () => {
  const { Ground, place, CFG } = require('../loot.js'), S = sys.newGame('loot', { weapon: 'ดาบ', lv: 50 });
  const over = L => { let n = 0; for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) if (Math.abs(L[i].x - L[j].x) < (L[i].w + L[j].w) / 2 - 1e-6 && Math.abs(L[i].y - L[j].y) < (L[i].h + L[j].h) / 2 - 1e-6) n++; return n; };
  const r = sys.rngOf(S); let far = 0;
  for (const [n, spread] of [[2, 0], [30, 0], [60, 120], [200, 60], [200, 900]]) for (let k = 0; k < 4; k++) { const L = Array.from({ length: n }, (_, i) => ({ x: r() * spread, y: r() * spread / 2, w: 60 + r() * 150, h: 22, rank: i % 5 })), P = place(L); ok(over(P) === 0, `ป้าย ${n} ใบทับกัน ${over(P)} คู่`); if (n === 60) far = Math.max(far, ...P.map((p, i) => Math.hypot(p.x - L[i].x, p.y - L[i].y))); }
  ok(place([{ x: 5, y: 6, w: 9, h: 9 }])[0].x === 5, 'ป้ายเดียวอยู่ที่เดิม');
  const wall = (x, y) => x < 40, G = new Ground({ seed: 4, ok: wall }), sum = { n: 0, gold: 0, tok: 0 }, m = t => ({ w: t.length * 7 + 14, h: 22 });
  for (let i = 0; i < 40; i++) { const d = sys.rollDrop(S, { kind: 'boss', level: 50, sin: 'ราคะ' }); sum.n += d.items.length; sum.gold += d.gold; sum.tok += d.tokens['ราคะ']; G.drop(i % 3 * 10, i % 5 * 10, d, { d: 4 }); }
  ok(G.list.every(q => wall(q.x, q.y)), 'ของตกในกำแพง'); ok(G.list.every(q => !q.item || q.item.d === 4), 'ของจำดันที่ดรอป');
  ok(G.update(0.1, 0, 0) === null, 'ยังลอยอยู่เก็บไม่ได้');
  const all = G.layout(m, 'a'); ok(over(all) === 0 && all.length === sum.n && G.layout(m, 'a') === all, 'ป้ายบนพื้นจริง'); const b = all[3]; ok(G.find(b.x, b.y / 0.5) === b.q, 'แตะป้ายได้ของชิ้นนั้น');
  G.filter(3); const top = G.layout(m, 'a'); ok(top.length < all.length && top.every(x => x.q.item.rar >= 3), 'ตัวกรองตำนาน'); G.filter(3, true); ok(G.layout(m, 'a').length === all.length, 'โชว์ทุกป้ายชั่วคราว');
  const got = { n: 0, gold: 0, tok: 0 }, bag = S.bag.length, g0 = S.gold; for (let i = 0; i < 400 && G.list.length; i++) { const q = G.list[0], x = G.update(0.1, q.x, q.y); if (x) { sys.collect(S, x); got.n += x.items.length; got.gold += x.gold; got.tok += x.tokens['ราคะ'] || 0; } }
  ok(JSON.stringify(got) === JSON.stringify(sum) && S.bag.length - bag === sum.n && S.gold - g0 === sum.gold && !G.list.length, 'เก็บครบ ' + JSON.stringify([got, sum])); ok(CFG.FILTER.length === 4, 'ชื่อตัวกรอง');
  sys.load(sys.save(S));
  return `60 ป้ายในจุดเดียว ขยับไกลสุด ${Math.round(far)}`;
});

section('11. ส่วนคำนวณไม่แตะ DOM', () => {
  for (const f of ['items.js', 'convert.js', 'loot.js']) {
    const src = require('fs').readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');
    ok(!/\bdocument\b|localStorage|innerHTML|Math\.random|Date\.now/.test(src), f + ' พบ DOM หรือการสุ่มที่ไม่ใช้ seed');
  }
});

console.log(`\nตรวจ ${checks.toLocaleString('en-US')} จุด ไม่ผ่าน ${fails}`);
process.exit(fails ? 1 : 0);
