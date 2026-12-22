// old.js: แปลงเซฟของต้นแบบมุมข้าง (aldria_save รุ่น 1) เป็นตัวละครรุ่น 2  ของทุกชิ้น ทอง วัสดุ ตรา และความคืบหน้ามาครบ  ไม่แตะ DOM
//   AldriaSaves.fromV1(sys, E, เซฟเก่า) -> ตัวละคร { ..., inv }     กติกาแปลงไอเท็มเดียวกับ G.oldItem ของใบ 6
(function (root) {
  'use strict';
  const MAT = { scrap: 'iron', dust: 'powder', crystal: 'crystal', core: 'core' }, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pos = v => (Number.isFinite(v) && v > 0 ? Math.round(v) : 0);

  function item(sys, o) {
    const slot = sys.SLOT[o.slot]; if (!slot) return null; const isSet = o.rarity === 4 && sys.SET_SLOTS.includes(slot) && sys.D.sets.some(s => s.name === o.set);
    const lv = clamp(Math.round(o.lv) || 1, 1, 99), rar = isSet ? 4 : clamp(o.rarity | 0, 0, 3), type = o.slot === 'w' ? (sys.TYPES.includes(o.wtype) ? o.wtype : 'ดาบ') : o.slot === 'h' || o.slot === 's' ? null : 'เกราะหนัก';
    const it = sys.makeItem(Math.random, { slot, type, lv, rar, set: isSet ? o.set : undefined }), pool = sys.affixPool(slot, type).map(a => a.key), aff = [];
    for (const a of (Array.isArray(o.aff) ? o.aff : []).slice(0, sys.C.AFFIX_COUNT[rar])) {
      if (!Array.isArray(a) || !pool.includes(a[0]) || aff.some(x => x.k === a[0])) continue;
      const full = sys.affixFull(a[0], lv), star = a[3] === '★', q = full && Number.isFinite(a[1]) ? a[1] / full : 0.75, over = q > 1.001, row = { k: a[0], q: star ? sys.C.GREATER_ROLL : clamp(over ? q / 1.25 : q, sys.C.ROLL_MIN, 1) };
      if (star) row.g = 1; else if (over && (o.plus || 0) >= 5) row.b = 1; if (a[0] === 'res') { const el = a[2] === 'แสง' ? 'ศักดิ์สิทธิ์' : a[2]; row.el = sys.D.elements.includes(el) ? el : sys.D.elements[0]; } aff.push(row);
    }
    if (aff.length) it.aff = aff; it.plus = clamp(o.plus | 0, 0, sys.C.MAX_PLUS[rar]); if (o.name) it.name = String(o.name); if (o.locked) it.lock = true;
    const p = rar === 3 && Array.isArray(o.pow) && sys.D.powers.find(x => x.name === o.pow[0]); if (p && p.slots.includes(slot)) it.pow = [p.name, clamp(o.pow[1] | 0, 0, sys.tierAt(lv))];
    if (sys.checkItem(it).length) for (const a of it.aff) delete a.b; return sys.checkItem(it).length ? null : it;
  }

  function fromV1(sys, E, s) {
    const lv = clamp(s.level | 0, 1, 99), S = sys.newGame('old' + (s.created || 1), { lv, weapon: sys.TYPES.includes(s.wtype) ? s.wtype : 'ดาบ' }), lost = [];
    const h = { v: 2, sin: s.sin, style: '', level: lv, xp: pos(s.xp), gems: s.gems || [], runes: s.runes || {}, nodes: (s.nodes || []).filter(id => E.NODE.has(id)), asc: s.asc || null, notables: s.notables || [], cleared: clamp(s.cleared | 0, 0, 7), pitBest: pos(s.pitBest), autoBuild: s.autoBuild !== false, kit: s.kit || null, created: s.created || Date.now(), from: 1, stats: Object.assign({}, s.stats), inv: S };
    S.gold = pos(s.gold); for (const k in MAT) S.mats[MAT[k]] = pos((s.mats || {})[k]); for (const k in s.codex || {}) if (E.PWR.has(k)) S.codex[k] = clamp(s.codex[k] | 0, 0, 2);
    for (const k in s.seals || {}) { const q = sys.D.sets.find(x => x.name === k || x.sin === k); if (q) S.tokens[q.sin] += pos(s.seals[k]); }
    const put = (o, wear) => { const it = o && item(sys, o); if (!it) { if (o) lost.push(o); return; } sys.put(S, it); if (wear) sys.equip(S, it.id); };
    for (const o of s.bag || []) put(o); for (const k of ['w', 'h', 't', 'b', 'a', 's']) put((s.equip || {})[k], true);      // อาวุธก่อน โล่จะได้รู้ว่าถือได้ไหม
    if (lost.length) h.heldV1 = lost; return h;
  }
  root.AldriaSaves = Object.assign(root.AldriaSaves || {}, { fromV1 });
})(typeof window !== 'undefined' ? window : globalThis);
