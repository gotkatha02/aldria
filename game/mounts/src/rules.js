// rules.js: คอกสัตว์ เก็บใน S.mounts (S = กระเป๋าของ game/items ทองอยู่ที่ S.gold)  ไม่แตะ DOM
// S.mounts = { v: 1, own: { id: { name: ชื่อที่ตั้ง, tack: สีอาน } }, on: id ที่พาไป หรือ null }
// คำสั่งคืน { ok: true, ... } หรือ { ok: false, code, msg }  ถ้าไม่สำเร็จ S ไม่เปลี่ยน
(function (root) {
  const X = root.AldriaMounts, isObj = x => !!x && typeof x === 'object' && !Array.isArray(x), err = (code, msg) => ({ ok: false, code, msg }), MAX = 16, tackOk = t => X.TACK.some(q => q.id === t);
  const tidy = s => Array.from(String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u2028-\u202e]/g, '').replace(/\s+/g, ' ').trim()).slice(0, MAX).join('').trim();
  // อ่านเซฟ: ขาดหรือแปลกตรงไหนเก็บส่วนที่ดีไว้
  function clean(q) { const o = { v: 1, own: {}, on: null }; if (!isObj(q)) return o; for (const id in isObj(q.own) ? q.own : {}) if (X.byId.has(id) && isObj(q.own[id])) o.own[id] = { name: tidy(q.own[id].name) || X.byId.get(id).nick, tack: tackOk(q.own[id].tack) ? q.own[id].tack : 'own' }; if (typeof q.on === 'string' && o.own[q.on]) o.on = q.on; return o; }
  const open = S => (S.mounts = clean(S.mounts)), view = S => (isObj(S.mounts) && S.mounts.v === 1 ? S.mounts : clean(S.mounts)), has = (S, id) => Object.prototype.hasOwnProperty.call(view(S).own, id), current = S => { const q = view(S); return q.on && has(S, q.on) ? Object.assign({ id: q.on }, q.own[q.on]) : null; };
  // ได้ฟรีจากภารกิจ (ใบ 57 เรียกตัวนี้)  ตัวแรกพาไปให้เลย
  function grant(S, id) { const d = X.byId.get(id); if (!d) return err('none', 'ไม่รู้จักสัตว์ขี่ตัวนี้'); if (has(S, id)) return err('have', 'มีแล้ว'); const q = open(S), first = !Object.keys(q.own).length; q.own[id] = { name: d.nick, tack: 'own' }; if (!q.on) q.on = id; return { ok: true, id, first }; }
  // o = { level: เลเวลผู้เล่น, town: อยู่ในเมืองไหม, where: id แมพของเมืองในโลกเปิด (ไม่ใส่ = เมืองรวม ขายทุกตัว) }
  function check(S, id, o) { o = o || {}; const d = X.byId.get(id); if (!d) return err('none', 'ไม่รู้จักสัตว์ขี่ตัวนี้'); if (has(S, id)) return err('have', 'มีแล้ว'); if (!o.town) return err('town', 'ซื้อได้ที่คอกสัตว์ในเมือง'); if (o.where && o.where !== d.town) return err('where', 'เมืองนี้ไม่ได้ขายตัวนี้'); if (!((o.level || 1) >= d.lv)) return err('level', 'ต้องเลเวล ' + d.lv); if (!(S.gold >= d.price)) return err('gold', 'ทองไม่พอ'); return { ok: true, cost: d.price }; }
  function buy(S, id, o) { const r = check(S, id, o); if (!r.ok) return r; S.gold -= r.cost; return Object.assign(grant(S, id), { cost: r.cost }); }
  function choose(S, id) { if (id == null) { open(S).on = null; return { ok: true }; } if (!has(S, id)) return err('none', 'ยังไม่มีตัวนี้'); open(S).on = id; return { ok: true }; }
  function rename(S, id, name) { if (!has(S, id)) return err('none', 'ยังไม่มีตัวนี้'); const n = tidy(name); if (!n) return err('empty', 'ตั้งชื่ออย่างน้อย 1 ตัวอักษร'); open(S).own[id].name = n; return { ok: true, name: n }; }
  function tack(S, id, t) { if (!has(S, id)) return err('none', 'ยังไม่มีตัวนี้'); if (!tackOk(t)) return err('tack', 'ไม่มีสีนี้'); open(S).own[id].tack = t; return { ok: true }; }
  Object.assign(X, { rules: { open, view, clean, has, current, grant, check, buy, choose, rename, tack, tidy, MAX } });
})(typeof self !== 'undefined' ? self : globalThis);
