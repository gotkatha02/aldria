/* แปลงเซฟของเกมต้นแบบมุมข้าง (game/src/20_items.js, 70_main.js รุ่น v: 1) เป็นเซฟของ AldriaItems   ไม่แตะ DOM
 *   if (AldriaItemsConvert.isOld(pl)) { const { S, report } = AldriaItemsConvert.fromPrototype(sys, pl); }
 * ไม่แก้ pl ที่ส่งเข้ามา   ของทุกชิ้นมาครบ: ชิ้นที่อ่านไม่ออกจริงๆ อยู่ใน report.lost พร้อมต้นฉบับ
 */
(function (root) {
  'use strict';
  const MAT = { scrap: 'iron', dust: 'powder', crystal: 'crystal', core: 'core' };
  const PIT = [[65, 5], [50, 4], [35, 3], [20, 2]];                     // ผ่านหลุมระดับนี้แล้วเปิดความยากไหน (ใช้กับโอกาสค่ายิ่งใหญ่ตอนคราฟต์)
  const num = (x, d) => (Number.isFinite(Number(x)) && x !== null ? Number(x) : d || 0);
  const whole = (x, lo, hi) => Math.max(lo, Math.min(hi, Math.round(num(x, lo))));
  const obj = x => (x && typeof x === 'object' ? x : {});

  const isOld = pl => Boolean(pl && typeof pl === 'object' && !pl.inv && Array.isArray(pl.bag) && pl.equip && typeof pl.equip === 'object' && !('nextId' in pl));

  // แบ่งค่าที่ตีบวกเพิ่มไว้ (ของเดิมคูณ 1.25 ทับลงในตัวเลขเลย ไม่ได้จดว่าบรรทัดไหน) ให้ตัวเลขรวมเท่าเดิมที่สุด
  // total = ค่าเทียบค่าเต็มของแต่ละบรรทัด   คืน [{ q, b }]
  function splitBoost(C, lines, plus) {
    const slots = C.PLUS_AFFIX_AT.filter(p => plus >= p).length, one = (l, b) => {
      const k = 1 + C.PLUS_AFFIX * b, q = l.star ? C.GREATER_ROLL : Math.max(C.ROLL_MIN, Math.min(1, l.total / k));
      return { q: Math.round(q * 1e4) / 1e4, b, off: Math.abs(q * k - l.total) };
    };
    let best = null;
    const walk = (i, left, got, off) => {
      if (i === lines.length) { const cost = off + left * 1e-3; if (!best || cost < best.cost - 1e-9) best = { cost, got }; return; }
      for (let b = 0; b <= left; b++) { const x = one(lines[i], b); walk(i + 1, left - b, got.concat(x), off + x.off); }
    };
    walk(0, slots, [], 0);
    return best.got;
  }

  function convertItem(sys, r, o, note) {
    const { D, C, SLOT } = sys, slot = SLOT[o.slot];
    if (!slot) return null;
    const weapon = slot === SLOT.w ? (sys.TYPES.includes(o.wtype) ? o.wtype : 'ดาบ') : null;
    const type = weapon || (sys.typesFor(slot)[0] === null ? null : D.armourLine['ดาบ']);
    const lv = whole(o.lv, 1, 99), set = D.sets.find(s => s.name === o.set) || null;
    let rar = whole(o.rarity, 0, 4);
    if (rar === 4 && !(set && sys.SET_SLOTS.includes(slot))) { rar = 3; note('ชิ้นเซ็ตที่ไม่รู้จัก เปลี่ยนเป็นตำนาน'); }
    const it = sys.makeItem(r, { slot, type, lv, rar, set: rar === 4 ? set.name : null });
    if (typeof o.name === 'string' && o.name) it.name = rar === 4 && weapon ? o.name.replace(/^อาวุธ/, weapon) : o.name;
    it.plus = whole(o.plus, 0, C.MAX_PLUS[rar]);
    if (o.locked) it.lock = true;

    // ค่าสุ่ม: ตัวเลขจริงเดิม -> คุณภาพ   บรรทัดที่ช่องนี้มีไม่ได้แล้วใช้ค่าที่สุ่มให้ใหม่แทน จำนวนบรรทัดจึงไม่ลด
    const pool = sys.affixPool(slot, type).map(a => a.key), lines = [], spare = it.aff.slice(), from = [];
    (Array.isArray(o.aff) ? o.aff : []).forEach((a, i) => {
      if (!Array.isArray(a) || lines.length >= C.AFFIX_COUNT[rar]) return;
      const full = pool.includes(a[0]) && sys.affixFull(a[0], lv), v = Number(a[1]);
      if (!full || !Number.isFinite(v) || lines.some(l => l.k === a[0])) { note('ค่าสุ่มที่ใช้ไม่ได้แล้ว เปลี่ยนเป็นค่าใหม่'); return; }
      from[i] = lines.length;
      lines.push({ k: a[0], total: v / full, star: a[3] === '★', el: a[2] });
    });
    const split = splitBoost(C, lines, it.plus);
    it.aff = lines.map((l, i) => {
      const x = { k: l.k, q: split[i].q };
      if (l.star) x.g = 1;
      if (l.k === 'res') x.el = D.elements.includes(l.el) ? l.el : D.elements[0];
      if (split[i].b) x.b = split[i].b;
      return x;
    });
    const want = Math.min(C.AFFIX_COUNT[rar], Array.isArray(o.aff) ? o.aff.length : 0);
    for (const a of spare) if (it.aff.length < want && !it.aff.some(x => x.k === a.k)) it.aff.push(a);
    const free = sys.affixPool(slot, type).filter(a => !it.aff.some(x => x.k === a.key) && a.key !== 'res');
    while (it.aff.length < want && free.length) it.aff.push({ k: free.splice(Math.floor(r() * free.length), 1)[0].key, q: 0.75 });

    if (rar === 3) {
      const p = Array.isArray(o.pow) && sys.powerPool(slot).find(x => x.name === o.pow[0]);
      if (p) it.pow = [p.name, whole(o.pow[1], 0, sys.tierAt(lv))]; else note('พลังตำนานที่ใช้ไม่ได้แล้ว เปลี่ยนเป็นพลังใหม่');
    }
    // บรรทัดที่เคยเปลี่ยนค่าไว้ ยังเปลี่ยนต่อได้บรรทัดเดิมในราคาเดิม
    if (o.rerollIdx != null && from[o.rerollIdx] != null && num(o.rerolls) >= 1) it.rr = { i: from[o.rerollIdx], n: whole(o.rerolls, 1, 1e6) };
    const bad = sys.checkItem(it);
    if (bad.length) throw new Error(bad.join(' '));
    return it;
  }

  function fromPrototype(sys, pl, opt) {
    pl = typeof pl === 'string' ? JSON.parse(pl) : pl;
    if (!isOld(pl)) throw new Error('ไม่ใช่เซฟของเกมต้นแบบ');
    const weapon = sys.TYPES.includes(pl.wtype) ? pl.wtype : 'ดาบ', { D } = sys;
    const S = sys.newGame((opt && opt.seed) || 'old' + (pl.created || 0), { weapon, lv: whole(pl.level, 1, 99) }), r = sys.rngOf(S);
    const report = { items: 0, worn: 0, changed: [], lost: [] };
    S.gold = Math.max(0, Math.round(num(pl.gold)));
    for (const k in MAT) S.mats[MAT[k]] = Math.max(0, Math.round(num(obj(pl.mats)[k])));
    for (const s of D.sets) S.tokens[s.sin] = Math.max(0, Math.round(num(obj(pl.seals)[s.name])));
    const powers = new Set(D.powers.map(p => p.name));
    for (const k in obj(pl.codex)) if (powers.has(k)) S.codex[k] = whole(pl.codex[k], 0, 2);
    const best = num(pl.pitBest), pit = PIT.find(p => best >= p[0]);
    S.maxDiff = pit ? pit[1] : 0;
    const take = o => {
      const why = [];
      try {
        const it = convertItem(sys, r, obj(o), m => why.push(m));
        if (!it) throw new Error('ไม่รู้จักช่อง');
        sys.put(S, it); report.items++;
        if (why.length) report.changed.push({ id: it.id, name: it.name, why: [...new Set(why)] });
        return it;
      } catch (e) { report.lost.push({ why: e.message, item: o }); return null; }
    };
    for (const o of pl.bag) take(o);
    // อาวุธก่อน โล่ถึงใส่ได้   ใส่ไม่ได้ก็ยังอยู่ในกระเป๋า
    for (const k of ['w', 'h', 't', 'b', 'a', 's']) {
      const it = pl.equip[k] && take(Object.assign({}, pl.equip[k], { slot: k }));
      if (it && sys.equip(S, it.id).ok) report.worn++;
    }
    return { S: sys.load(sys.save(S)), report };
  }

  const api = { isOld, fromPrototype, splitBoost };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AldriaItemsConvert = api;
})(typeof window !== 'undefined' ? window : globalThis);
