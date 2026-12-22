// หน้าทดลอง: ใช้ localStorage ของตัวเอง (ขึ้นต้น demo_) ไม่แตะเซฟของเกม
(function () {
  'use strict';
  const A = AldriaSaves, E = AldriaEngine.create(ALDRIA_DATA), sys = AldriaItems.create(AldriaItemsData, AldriaItemsConfig, E), $ = q => document.querySelector(q), P = 'demo_', ls = A.local(), R = n => Math.floor(Math.random() * n);
  const store = ls ? { get: k => ls.getItem(P + k), set: (k, v) => ls.setItem(P + k, v), del: k => ls.removeItem(P + k), keys: () => Object.keys(ls).filter(k => k.startsWith(P)).map(k => k.slice(P.length)) } : A.memory(); let V, ui;

  function hero(p, lv) {
    const S = sys.newGame('d' + Math.random(), { lv, weapon: p.weapon }), b = E.presetAt(p, lv), line = sys.D.armourLine[p.weapon], rar = lv < 15 ? 0 : lv < 40 ? 2 : 3;
    for (const s of sys.SLOTS) { if (s === sys.SLOT.s && !sys.usesShield(p.weapon)) continue; const it = sys.put(S, sys.makeItem(Math.random, { slot: s, type: s === sys.SLOT.w ? p.weapon : s === sys.SLOT.h || s === sys.SLOT.s ? null : line, lv, rar })); it.plus = Math.min(sys.C.MAX_PLUS[rar], R(6)); sys.equip(S, it.id); }
    return { v: 2, sin: p.sin, style: p.title, level: lv, xp: 0, gems: b.gems, runes: b.runes, nodes: b.nodes, asc: b.asc, notables: b.notables, cleared: Math.min(7, Math.floor(lv / 14)), pitBest: lv > 95 ? R(40) : 0, stats: { runs: lv, deaths: R(5), kills: lv * 900, bosses: R(20), time: lv * lv * 6 + 300 }, inv: S };
  }
  const loot = (S, n, kind, sin) => sys.kill(S, () => ({ kind: kind || 'boss', level: S.player.lv, difficulty: 0, sin: sin || sys.D.sets[R(7)].sin }), n);
  const wipe = () => { for (const k of store.keys()) store.del(k); };
  function open(tab) {
    if (ui) ui.destroy(); V = window.V = A.open(store, { sys, E }); if (V.current && !V.live) V.pick();
    ui = window.ui = AldriaSavesUI.mount($('#app'), { saves: V, tab, onPlay: () => ui.show('stash'), onNew: () => { const p = E.D.presets[R(E.D.presets.length)], pl = hero(p, 1); V.create(pl); ui.refresh(); ui.tell('หน้าเลือกบาปเป็นของใบ 13 ตรงนี้สุ่มให้'); } });
  }
  function full() { wipe(); V = A.open(store, { sys, E }); const P = E.D.presets; for (let i = 0; i < 12; i++) { const pl = hero(P[(i * 3) % P.length], [99, 87, 74, 62, 51, 43, 35, 28, 20, 13, 6, 1][11 - i]); V.create(pl); if (i > 2) { loot(pl.inv, 34); if (V.stash.count < 288) V.stash.putAll(i % 6); } loot(pl.inv, 14); } loot(V.live.inv, 160); V.stash.putAll(0); V.live.inv.bag.length = 40; V.save(); }
  const DO = {
    kill() { if (!V.live) { ui.tell('สร้างตัวละครก่อน', true); return; } const r = loot(V.live.inv, 10); V.save(); ui.refresh(); ui.tell('ได้ของ ' + r.items.length + ' ชิ้น'); },
    full() { full(); open('heroes'); }, wipe() { wipe(); open('heroes'); },
    old() { wipe(); store.set('aldria_save', window.OLD_SAVE); open('heroes'); ui.tell('ย้ายเซฟเดิมเป็นตัวที่ 1 แล้ว'); },
    // ตัดการเขียนกลางคันแบบสุ่มจังหวะ แล้วเปิดใหม่เหมือนเปิดเกมอีกครั้ง
    crash() { if (!V.live) { ui.tell('สร้างตัวละครก่อน', true); return; } const real = store.set, n = 1 + R(3); let i = 0; store.set = (k, v) => { if (++i >= n) { if (i === n) real(k, v.slice(0, v.length >> 1)); throw new Error('ปิดเกม'); } real(k, v); }; loot(V.live.inv, 3); V.save(); store.set = real; const had = V.heroes().length; open('heroes'); ui.tell('เปิดใหม่แล้ว ตัวละครครบ ' + V.heroes().length + '/' + had + ' คลัง ' + V.stash.count + ' ชิ้น'); },
  };
  $('#lab').addEventListener('click', e => { const f = DO[e.target.dataset.do]; if (f) f(); });
  try { const had = store.keys().length; if (!had) full(); open('heroes'); } catch (e) { $('#app').textContent = e.message; }
})();
