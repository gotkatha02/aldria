// build.js: โค้ดบิ้ว รูปแบบเดียวกับหน้าวางแผนบิ้ว (ALDRIA1:...)  เจม รูน ต้นไม้ แขนงบาป ไม่รวมของ  ไม่แตะ DOM
//   buildCode(pl, อาวุธ) -> ข้อความ      readBuild(E, ข้อความ) -> { ok, build } หรือ { ok: false, msg }      applyBuild(E, pl, build) -> { ok, skipped: [ข้อความ] }
(function (root) {
  'use strict';
  const err = (code, msg) => ({ ok: false, code, msg }), list = x => (Array.isArray(x) ? x : []);

  function buildCode(pl, weapon) {
    const gems = list(pl.gems).filter(Boolean), runes = {}; for (const g of gems) runes[g] = list((pl.runes || {})[g]).filter(Boolean);
    const s = JSON.stringify({ v: 1, level: pl.level, sin: pl.sin, weapon, gems, runes, nodes: list(pl.nodes), asc: pl.asc || null, notables: list(pl.notables) });
    let b = ''; for (const x of new TextEncoder().encode(s)) b += String.fromCharCode(x); return 'ALDRIA1:' + btoa(b);
  }

  function readBuild(E, text) {
    const t = String(text == null ? '' : text).replace(/[\s\u200b\ufeff]+/g, ''), m = /^ALDRIA1:([A-Za-z0-9+/=]+)$/.exec(t); let s;
    if (!m) return err('code', /^ALDRIASAVE/.test(t) ? 'นี่คือเซฟทั้งเครื่อง ไม่ใช่โค้ดบิ้ว' : 'โค้ดบิ้วไม่ถูกต้อง');
    try { s = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(m[1]), c => c.charCodeAt(0)))); } catch (e) { return err('code', 'โค้ดบิ้วมาไม่ครบ ก้อปใหม่ทั้งก้อน'); }
    if (!s || !E.SIN.has(s.sin)) return err('code', 'โค้ดบิ้วไม่ถูกต้อง');
    const gems = [...new Set(list(s.gems))].filter(g => E.GEM.has(g)).slice(0, 6), runes = {}; for (const g of gems) runes[g] = [...new Set(list((s.runes || {})[g]))].filter(r => E.RUNE.has(r)).slice(0, 3);
    const asc = E.ASC.has(s.asc) && E.ASC.get(s.asc).sin === s.sin ? s.asc : null;
    return { ok: true, build: { sin: s.sin, level: Math.max(1, Math.min(99, Math.round(+s.level) || 1)), weapon: E.D.weapons.some(w => w.types.includes(s.weapon)) ? s.weapon : null, gems, runes, asc,
      nodes: [...new Set(list(s.nodes))].filter(n => E.NODE.has(n) && E.NODE.get(n).kind !== 'start'), notables: asc ? [...new Set(list(s.notables))].filter(n => E.ASC.get(asc).notables.some(x => x.name === n)) : [] } };
  }

  // เรียงโหนดให้ต่อกันตั้งแต่จุดเริ่มเสมอ ตัดที่แต้มเท่าไหร่ก็ยังต่อกัน
  function inOrder(E, sin, nodes) {
    const left = nodes.slice(), got = new Set([E.startNode(sin)]), out = [];
    for (let i; (i = left.findIndex(n => list(E.ADJ.get(n)).some(q => got.has(q)))) >= 0;) { const n = left.splice(i, 1)[0]; got.add(n); out.push(n); } return out;
  }

  // ใส่เท่าที่เลเวลนี้ใช้ได้ บอกว่าอะไรยังใส่ไม่ได้  ปิดจัดบิ้วอัตโนมัติ ไม่อย่างนั้นเกมจะเขียนทับ
  function applyBuild(E, pl, b, open) {
    const can = open || ((p, g) => g.lvl <= p.level || list(p.gems).includes(g.name));
    const L = pl.level, skipped = [], cut = (a, n, t) => { if (a.length > n) skipped.push(t(a.length - n)); return a.slice(0, n); };
    const late = b.gems.filter(g => !can(pl, E.GEM.get(g))); if (late.length) skipped.push('เลเวลยังไม่ถึง: ' + late.map(g => g + ' (Lv ' + E.GEM.get(g).lvl + ')').join(', '));
    const gems = cut(b.gems.filter(g => !late.includes(g)), E.slotsAt(L), n => 'ช่องสกิลไม่พอ เหลืออีก ' + n + ' เจม'); if (!gems.length) return err('level', 'เลเวลยังไม่ถึงเจมไหนในบิ้วนี้เลย');
    const runes = {}; let bad = 0; for (const g of gems) { const fit = new Set(E.runesFor(g).map(r => r.name)); let clear = 0; const ok = b.runes[g].filter(r => fit.has(r) && (E.RUNE.get(r).kind !== E.C.CLEAR || !clear++)); runes[g] = ok.slice(0, E.socketsAt(L)); bad += b.runes[g].length - runes[g].length; }
    if (bad) skipped.push('ช่องรูนไม่พอหรือใส่กับเจมนั้นไม่ได้ ' + bad + ' รูน');
    const out = { gems, runes };
    if (b.sin !== pl.sin) skipped.push('ต้นไม้และแขนงเป็นของบาป' + b.sin + ' จึงใส่ให้แค่เจมกับรูน');
    else { const o = inOrder(E, pl.sin, b.nodes); if (o.length < b.nodes.length) skipped.push('โหนดที่ไม่ต่อกับจุดเริ่ม ' + (b.nodes.length - o.length) + ' โหนด'); out.nodes = cut(o, E.treePointsAt(L), n => 'แต้มต้นไม้ไม่พอ เหลืออีก ' + n + ' โหนด'); out.notables = cut(b.notables, Math.floor(E.ascPointsAt(L) / 2), n => 'แต้มแขนงบาปไม่พอ เหลืออีก ' + n + ' โหนด'); out.asc = b.asc; }
    Object.assign(pl, out, { autoBuild: false, kit: null }); return { ok: true, skipped, weapon: b.weapon };
  }
  root.AldriaSaves = Object.assign(root.AldriaSaves || {}, { buildCode, readBuild, applyBuild });
})(typeof window !== 'undefined' ? window : globalThis);
