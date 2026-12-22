// game.js — ต่อกับเกมจริง: ฟัง G.listen นับภารกิจ จ่ายรางวัลเข้าตัวละคร และบอก G.tell เมื่อมีเรื่องให้ใบอื่นรู้   ไม่แตะ DOM
//   const link = AldriaQuests.connect(G)      เรียกครั้งเดียวหลังโหลด 57_events.js
//   link.update(dt)                           ทุกเฟรมตอนอยู่ในโลกเปิด (อ่านตำแหน่งจาก G.pl กับ G.W เอง หรือส่ง link.where เอง)
//   เหตุการณ์ที่บอกเพิ่ม: view pick arrive (ความคืบหน้าในแมพ) · quest { id, state: accept | done, zone, story } · bounty { key, state } · questNews [{...}] ให้หน้าจอขึ้นป้าย
(function (root) {
  'use strict'; const A = root.AldriaQuests = root.AldriaQuests || {}; const STEP = 64;
  A.connect = function (G, o) {
    o = o || {}; const W = root.AldriaWorld, SELF = { view: 1, pick: 1, arrive: 1 }; let mapObj = null, acc = 0, news = [];
    const S = () => G.pl && G.pl.inv, Q = A.create(Object.assign({ need: G.xpNeed, level: () => (G.pl && G.pl.level) || 1 }, o)), says = L => { if (!L || !L.length) return; news.push(...L); G.tell('questNews', { news: L }); };
    const curMap = () => (o.map ? o.map() : G.W && G.W.map && G.W.map.world ? G.W.map : null);
    const free = (id, x, y) => { const m = mapObj; if (!m || m.id !== id || !m.at) return true; const p = m.at(x, y), M = root.AldriaMaps; if (!M || !M.toGrid) return true; const g = M.toGrid(p.x, p.y), c = Math.floor(g.v) * m.w + Math.floor(g.u); return m.dist[c] >= 0; };
    const person = who => { if (!mapObj) return null; const n = (mapObj.npcs || []).find(v => v.quester === who); return n && mapObj.org ? [(n.x - mapObj.org.x) / STEP, (n.y - mapObj.org.y) / STEP] : null; };
    const service = role => { if (!mapObj || !mapObj.org) return null; const n = (mapObj.npcs || []).find(v => v.role === role); return n ? [(n.x - mapObj.org.x) / STEP, (n.y - mapObj.org.y) / STEP] : null; };
    const way = (a, b) => { const X = G.world, L = X && X.wayTo && X.wayTo(a, b); return L && L.length ? L[0].key : null; }; const F = A.field(Q, { S, free, person, service, way, level: () => (G.pl && G.pl.level) || 1, tell: (w, d) => G.tell(w, d) }), pay = r => {
      if (!r) return; const s = S(); s.gold = (s.gold || 0) + (r.gold || 0); s.mats = s.mats || {}; for (const k in r.mats || {}) s.mats[k] = (s.mats[k] || 0) + r.mats[k]; if (r.xp && G.gainXp) { if (G.W && G.W.pl) G.gainXp(G.W, r.xp); else { G.pl.xp = (G.pl.xp || 0) + r.xp; while (G.pl.level < G.MAX_LEVEL && G.pl.xp >= G.xpNeed(G.pl.level)) { G.pl.xp -= G.xpNeed(G.pl.level); G.pl.level++; G.tell('level', { level: G.pl.level }); } } } };
    // หมวกรางวัลเข้าตู้เสื้อผ้า (game/wardrobe) ถ้าโหลดชุดหมวกไว้
    const hats = () => { const s = S(), q = Q.own(s), w = s.wardrobe; if (!w || !w.costumes) return; for (const z in q.hats) { const n = Q.D.zones[z].board.hat.name; if ((root.AldriaGear || { SETS: {} }).SETS[n]) w.costumes[n] = 1; } };
    const enter = m => { mapObj = m; if (!m) return; F.forget(m.id); const all = Q.bind(m), miss = all.filter(b => !b.npc); for (const { npc: n } of all) if (n && n.walk) { const p = n.walk[0]; n.x = p.x; n.y = p.y; delete n.walk; }      // คนมีภารกิจยืนรอที่จุดแรกของทางเดิน ผู้เล่นจะได้หาเจอ
           // คนที่โซนยังไม่ได้วาง: วางให้เองข้างจุดที่ว่าง
      for (const b of miss) { const [x, y] = F.land(m.id, b.at[0], b.at[1]), p = m.at ? m.at(x, y) : { x, y }, P = Q.PEOPLE[b.id]; m.npcs.push({ id: m.npcs.length, role: 'talk', name: P.name, hello: '', art: null, quester: b.id, x: p.x, y: p.y, spot: -1 }); }
      const want = S() ? Q.wanted(S(), m.id) : []; for (const w of want) { const e = (m.monsters || []).find(v => v.name === w.mob && !v.nick); if (e) e.nick = w.nick; } };
    G.listen((what, d) => {
      if (!S()) return; if (what === 'open') { Q.open(S()); hats(); return; } const m = curMap(), at = m && m.id;
      if (what === 'kill' && m && d.map === undefined) d = Object.assign({ map: at, zone: m.zone }, d); if (what === 'skill' && at && !d.map) d = Object.assign({}, d, { map: at }); if (what === 'gather' && at && !d.map) d = Object.assign({}, d, { map: at });
      if (['kill', 'skill', 'gather', 'upgrade', 'spot', 'map'].includes(what) || SELF[what]) { const L = Q.on(S(), what, d); says(L); if (L.some(n => n.kind === 'zone')) hats(); }
    });
    const link = { Q, F, where: null, enter, pay, news: () => news.splice(0),
      update(dt) { if (!S()) return; const m = curMap(); if (m !== mapObj && m) enter(m); says(Q.tick(S(), dt)); acc += dt; if (acc < 0.1 || !m) return; const p = link.where ? link.where() : G.W && G.W.pl && m.org ? { x: (G.W.pl.x - m.org.x) / STEP, y: (G.W.pl.z - m.org.y) / STEP } : null; if (p) F.update({ map: m.id, x: p.x, y: p.y }, acc); acc = 0; },
      // คุยจบแล้วกดปุ่ม: คืนผลให้หน้าจอ
      act(id, pick) { const was = Q.state(S(), id), r = Q.act(S(), id, pick); if (!r.ok) return r; if (r.reward) pay(r.reward); if (was === 'new') G.tell('quest', { id, state: 'accept', zone: Q.BY[id].zone }); if (r.done) G.tell('quest', { id, state: 'done', zone: Q.BY[id].zone, story: r.story }); says(r.news); if (G.save) G.save(); return r; },
      take(c) { const ok = Q.takeCard(S(), c); if (ok) { G.tell('bounty', { key: c.key, state: 'accept', mob: c.mob, nick: c.nick }); if (mapObj) enter(mapObj); if (G.save) G.save(); } return ok; },
      claim(key) { const c = Q.own(S()).board.on[key], r = Q.claimCard(S(), key); if (r) { pay(r); G.tell('bounty', { key, state: 'done', mob: c.mob, nick: c.nick }); if (G.save) G.save(); } return r; },
      buy(zone, id) { const r = Q.buy(S(), zone, id); if (r.ok) { if (r.mats) pay({ mats: r.mats }); hats(); says(r.news); if (G.save) G.save(); } return r; } };
    if (S()) { Q.open(S()); hats(); } return link;
  }; if (typeof module !== 'undefined' && module.exports) module.exports = A;
})(typeof self !== 'undefined' ? self : globalThis);
