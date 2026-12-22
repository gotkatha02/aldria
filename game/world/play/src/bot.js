// bot.js — ผู้เล่นอัตโนมัติของโลกเปิด: เดินไปประตู คน หรือจุดที่สั่ง สู้เมื่อมีมอนตื่นใกล้ตัว เก็บของที่ตก   ไม่แตะ DOM ใช้ในเทสต์และวัดความลื่น
//   G.world.bot = { aim: { x, y } หรือ null, hunt: true = ไล่ฝูงทั่วแมพ }   แล้วเรียก G.world.botStep(W, G.input) ก่อน G.tickFight ทุกก้าว
(function () {
  'use strict'; const G = window.G, X = G && G.world, A = window.AldriaMaps; if (!X) return;
  // ทางเดินที่อ้อมลานของเจ้าถิ่นที่ยังอยู่ ถนนหลายสายลากผ่านกลางลาน   จะไปที่ลานนั้นเอง หรืออยู่ในลานแล้ว เดินตรง
  X.pathTo = (W, x, y) => {
    const p = W.player, q = (W.lords || []).find(o => !o.g.dead && !o.on), R = X.C.LORD_WAKE + 50, w = W.map.w; if (q && G.dd(x, y, q.g.x, q.g.y) > R && G.dd(p.x, p.z, q.g.x, q.g.y) > R) { const L = A.findPath(W.map, p.x, p.z, x, y, { allow: c => { const o = A.toWorld((c % w) + 0.5, Math.floor(c / w) + 0.5); return G.dd(o.x, o.y, q.g.x, q.g.y) > R; } }); if (L.length) return L; } return A.findPath(W.map, p.x, p.z, x, y);
  };
  // เส้นทางถึงจุดหมาย หาใหม่เมื่อเปลี่ยนจุดหมายหรือติด
  function walk(W, input, aim) {
    const p = W.player, B = W.trip = W.trip || {}; if (!B.path || B.ax !== aim.x || B.ay !== aim.y || B.stuck > 40) { B.path = X.pathTo(W, aim.x, aim.y); B.ax = aim.x; B.ay = aim.y; B.stuck = 0; B.miss = (B.miss || 0) + (B.path.length ? 0 : 1); }
    const L = B.path; while (L.length > 1 && G.dd(L[0].x, L[0].y, p.x, p.z) < 20) L.shift(); if (!L.length) { input.mx = input.mz = 0; return; } const dx = L[0].x - p.x, dz = L[0].y - p.z, n = Math.hypot(dx, dz) || 1; input.mx = dx / n; input.mz = dz / n; B.stuck = Math.hypot(p.vx, p.vz) < 20 && p.busy <= 0 ? B.stuck + 1 : 0;
  }
  // ตีไม่โดนสักทีใน 3 วิ (มอนอยู่อีกฝั่งน้ำ) เลิกสนใจแล้วเดินต่อ 5 วิ
  function vain(W, near) { const T = W.trip = W.trip || {}; if (!near) { T.sum = null; return false; } let s = 0; for (const e of W.ents) if (e.team === 'm' && !e.dead) s += e.hp; if (T.sum == null || s < T.sum - 0.5) { T.sum = s; T.at = W.t; } else if (s > T.sum) T.sum = s; if (W.t - T.at > 3) { T.skip = W.t + 5; T.at = W.t + 5; } return W.t < (T.skip || 0); }
  X.botStep = (W, input) => {
    const B = X.bot || {}, p = W.player; input.mx = input.mz = 0; W.byBot = !!B.hunt || !!(B.aim && X.K.gateAt(W.map, B.aim.x, B.aim.y) !== X.K.gateAt(W.map, p.x, p.z)); if (!p || p.dead || W.over || W.gone) return; const enemy = G.nearestEnemy(W, p.x, p.z, 520), near = !B.hunt && vain(W, enemy) ? null : enemy, loot = W.loot.some(l => !l.gold && l.t > 0.4 && G.dd(l.x, l.z, p.x, p.z) < 420), hot = W.warns.length || W.zones.length;
    if (!W.safe && (B.hunt || near || loot || hot || p.hp < p.maxHp * 0.5)) { const c = G.botClear, r = p.hp / p.maxHp; G.botClear = B.hunt ? 1 : 0; G.botInput(W, input); G.botClear = c; if (B.hunt || input.mx || input.mz || (near && r > 0.2)) return; if (r < 0.5 && !near) return; }
    if (B.aim) walk(W, input, B.aim);
  };
  // แมพทั้งหมดที่เดินไปถึงจากแมพนี้ และประตูแรกของทางไปแต่ละแมพ   lv = เลเวลที่ไหว ทุ่งที่แรงกว่านั้นนับว่าไกลมาก ลูกศรกับ "เดินไปเอง" จึงอ้อมไปทางที่ไม่ตาย
  const far = (id, lv) => { const I = X.infoOf(id); return 1 + (I.kind === 'field' ? Math.max(0, I.lv[0] - lv - 2) * 3 : 0); };
  X.routes = (from, lv = 99) => { const way = { [from]: null }, cost = { [from]: 0 }, Q = [from]; while (Q.length) { Q.sort((a, b) => cost[a] - cost[b]); const id = Q.shift(), E = X.infoOf(id).exits; for (const k in E) { const to = E[k].to; if (!X.has(to)) continue; const c = cost[id] + far(to, lv); if (cost[to] <= c) continue; cost[to] = c; way[to] = { from: id, key: k }; if (!Q.includes(to)) Q.push(to); } } return way; };
  X.wayTo = (from, to) => { const I = X.infoOf(to), R = X.routes(from, Math.max(G.pl ? G.pl.level : 99, I ? I.lv[0] : 0)), L = []; let id = to; if (R[to] === undefined) return null; while (R[id]) { L.unshift(R[id]); id = R[id].from; } return L; };      // [{ from, key }, ...]
})();
