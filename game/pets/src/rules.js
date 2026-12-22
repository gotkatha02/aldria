// rules.js: ได้สัตว์เลี้ยงจากไหน เก็บใน S.pets (S = กระเป๋าของ game/items)  ไม่แตะ DOM   ใช้ตัวสุ่มของตัวเอง การสู้จึงเหมือนเดิมทุกอย่าง
// S.pets = { v: 1, own: { ชื่อ: [1, 0, 0] สีที่มี }, on: ชื่อที่พาไป หรือ null, color: { ชื่อ: สีที่เลือก }, luck: { ดัน: แต้มสะสม }, boss: { ดัน: ชนะกี่ครั้งแล้วยังไม่ได้ } }
// คำสั่งคืน { ok: true, ... } หรือ { ok: false, code, msg }  ถ้าไม่สำเร็จ S ไม่เปลี่ยน
(function (root) {
  const X = root.AldriaPets, RULE = {
    POINT: { normal: 1, elite: 15, miniboss: 40 },      // มอน 1 ตัวมีน้ำหนักเท่าไหร่  ลงดัน 1 รอบได้ราว 1,600 แต้ม
    CHANCE: 1 / 3500, SURE: 6000, FIRST: 500,           // โอกาสต่อแต้ม / สะสมครบเท่านี้ได้แน่ / ตัวแรกของเกมได้แน่ที่
    BOSS: 0.15, BOSS_SURE: 5,                           // บอสต่อครั้ง / ครั้งที่เท่านี้ได้แน่
    PRICE: no => ({ powder: 15 + 5 * no, crystal: 6 + 2 * no }), BOSS_X: 2, COLOR_X: 0.5,
  };
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x), err = (code, msg) => ({ ok: false, code, msg }), fresh = () => ({ v: 1, own: {}, on: null, color: {}, luck: {}, boss: {} });
  // อ่านเซฟ: ขาดหรือแปลกตรงไหนเก็บส่วนที่ดีไว้
  function clean(q) {
    const o = fresh(); if (!isObj(q)) return o; for (const n in isObj(q.own) ? q.own : {}) if (X.byName.has(n) && Array.isArray(q.own[n])) { const c = [0, 1, 2].map(i => (q.own[n][i] ? 1 : 0)); if (c.some(Boolean)) o.own[n] = c; }
    for (const n in o.own) { const c = isObj(q.color) ? q.color[n] : 0; o.color[n] = o.own[n][c] ? c : o.own[n].indexOf(1); } if (o.own[q.on]) o.on = q.on; for (const k of ['luck', 'boss']) for (let no = 1; no <= 7; no++) { const v = isObj(q[k]) ? q[k][no] : 0; if (Number.isFinite(v) && v > 0) o[k][no] = Math.floor(v); } return o;
  }
  const open = S => (S.pets = clean(S.pets)), view = S => (isObj(S.pets) && S.pets.v === 1 ? S.pets : clean(S.pets));
  const has = (S, n, c) => { const o = view(S).own[n]; return !!o && (c === undefined || !!o[c]); }, total = S => { const O = view(S).own; let pets = 0, colors = 0; for (const n in O) { pets++; colors += O[n].filter(Boolean).length; } return { pets, colors, of: X.DATA.length, ofColors: X.DATA.length * 3 }; };
  // ตัวที่ยังไม่มีมาก่อน มีครบแล้วได้สีใหม่  ครบทุกสีแล้วคืน null
  function next(S, list, rng) { const q = view(S), no = list.filter(d => !q.own[d.name]); if (no.length) return { name: no[Math.floor(rng() * no.length)].name, color: 0 }; const c = []; for (const d of list) for (let i = 0; i < 3; i++) if (!q.own[d.name][i]) c.push({ name: d.name, color: i }); return c.length ? c[Math.floor(rng() * c.length)] : null; }
  function gain(S, g) { const q = open(S), isNew = !q.own[g.name]; if (isNew) q.own[g.name] = [0, 0, 0]; q.own[g.name][g.color] = 1; if (isNew) q.color[g.name] = g.color; const first = isNew && Object.keys(q.own).length === 1; if (first && !q.on) q.on = g.name; return Object.assign({ isNew, first }, g); }
  const of = (no, from) => X.DATA.filter(d => d.no === no && d.from === from);

  // มอนตาย  got = ตัวที่เพิ่งได้ หรือ null
  function onKill(S, m, rng) {
    rng = rng || Math.random; const no = m.dungeon, pt = RULE.POINT[m.kind]; if (!(no >= 1 && no <= 7) || !pt) return { ok: true, got: null }; const list = of(no, 'mob'); if (!next(S, list, () => 0)) return { ok: true, got: null };
    const q = open(S), at = (q.luck[no] || 0) + pt, sure = Object.keys(q.own).length ? RULE.SURE : RULE.FIRST; q.luck[no] = at; if (at < sure && rng() >= pt * RULE.CHANCE) return { ok: true, got: null }; q.luck[no] = 0; return { ok: true, got: gain(S, next(S, list, rng)) };
  }
  function onClear(S, no, rng) { rng = rng || Math.random; const list = of(no, 'boss'); if (!list.length || !next(S, list, () => 0)) return { ok: true, got: null }; const q = open(S), n = (q.boss[no] || 0) + 1; q.boss[no] = n; if (n < RULE.BOSS_SURE && rng() >= RULE.BOSS) return { ok: true, got: null }; q.boss[no] = 0; return { ok: true, got: gain(S, next(S, list, rng)) }; }

  function price(S, name) { const d = X.byName.get(name), P = RULE.PRICE(d.no), k = (d.from === 'boss' ? RULE.BOSS_X : 1) * (has(S, name) ? RULE.COLOR_X : 1), o = {}; for (const m in P) o[m] = Math.ceil(P[m] * k); return o; }
  // แลกที่เมือง: ดันนั้นต้องผ่านแล้ว  ตัวใหม่ได้สีแรก มีตัวแล้วเลือกสีได้   cleared = ผ่านถึงดันไหน
  function check(S, name, color, cleared) { const d = X.byName.get(name); if (!d || !(color >= 0 && color < 3)) return err('none', 'ไม่รู้จักสัตว์เลี้ยงตัวนี้'); if (has(S, name, color)) return err('have', 'มีแล้ว'); if (!(cleared >= d.no)) return err('dungeon', 'ปราบบอสดัน ' + d.no + ' ก่อน'); const c = price(S, name); for (const m in c) if (!((S.mats || {})[m] >= c[m])) return err('poor', 'วัสดุไม่พอ'); return { ok: true, cost: c }; }
  function trade(S, name, color, cleared) { if (!has(S, name)) color = 0; const r = check(S, name, color, cleared); if (!r.ok) return r; for (const m in r.cost) S.mats[m] -= r.cost[m]; return Object.assign(r, { got: gain(S, { name, color }) }); }
  function choose(S, name, color) { if (name == null) { open(S).on = null; return { ok: true }; } if (!has(S, name)) return err('none', 'ยังไม่มีตัวนี้'); if (color !== undefined && !has(S, name, color)) return err('color', 'ยังไม่มีสีนี้'); const q = open(S); q.on = name; if (color !== undefined) q.color[name] = color; return { ok: true }; }
  const current = S => { const q = view(S); return q.on && q.own[q.on] ? { name: q.on, color: q.color[q.on] || 0 } : null; };
  Object.assign(X, { RULE, open, view, clean, has, total, onKill, onClear, price, check, trade, choose, current, gain });
})(typeof self !== 'undefined' ? self : globalThis);
