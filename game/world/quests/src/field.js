// field.js — ภารกิจบนแมพจริง: จุดชมวิว ของที่ตกอยู่ คนที่เดินตาม และทางไปแมพถัดไป   ไม่แตะ DOM
//   const F = AldriaQuests.field(Q, { S: () => S, tell: (ชื่อ, ข้อมูล) => {}, free: (แมพ, x, y) => เดินได้ไหม })     หน่วยเป็นก้าว พิกัดเดียวกับ atlas
//   F.update({ map: 'z01_f1', x, y }, dt)     เรียกบ่อยแค่ไหนก็ได้ (10 ครั้งต่อวินาทีพอ)   บอกเหตุการณ์ view pick arrive ผ่าน tell
//   F.marks('z01_f1') -> [{ kind: 'view' | 'item' | 'goal' | 'person' | 'mob' | 'gate', x, y, quest, name }]     F.mates -> คนที่เดินตามอยู่
(function (root) {
  'use strict'; const A = root.AldriaQuests = root.AldriaQuests || {}, REACH = { view: 3.2, item: 1.7, goal: 4.5 }, STAND = 1.1;
  A.field = function (Q, o) {
    const W = Q.W, S = o.S, free = o.free || (() => true), spots = {}, F = { mates: [] }; let stand = {}, trail = [], last = null;
    // จุดที่ใกล้ที่สุดที่เดินได้  แมพของโซนอาจขยับของ จุดจึงไม่ต้องตรงเป๊ะ
    function land(map, x, y) { const k = map + '|' + x.toFixed(1) + '|' + y.toFixed(1); if (spots[k]) return spots[k]; if (free(map, x, y)) return spots[k] = [x, y]; for (let r = 1; r < 26; r += 0.8) for (let i = 0, n = Math.ceil(r * 5); i < n; i++) { const a = i / n * 6.2832, p = [x + Math.cos(a) * r, y + Math.sin(a) * r]; if (free(map, p[0], p[1])) return spots[k] = p; } return spots[k] = [x, y]; }
    F.land = land; F.forget = map => { for (const k in spots) if (k.startsWith(map + '|')) delete spots[k]; };
    // ของที่ต้องหา: มีเกินจำนวนที่ต้องการ 1 ชิ้น กระจายรอบทุกจุด (ตำแหน่งเดิมทุกครั้ง)
    F.items = function (id) { const st = Q.step(S(), id), q = Q.BY[id]; if (!st || st.k !== 'find') return []; const a = Q.own(S()).on[id], n = Math.max(st.n + 1, st.at.length), out = []; for (let i = 0; i < n; i++) { if (a.got & 1 << i) continue; const p = Q.place(q, st.at[i % st.at.length]), t = i * 2.4 + id.charCodeAt(2) + id.charCodeAt(4), r = i < st.at.length && st.n === 1 && i === 0 ? 1.5 : (st.r || 6) * (0.45 + 0.55 * ((i * 0.618 + 0.3) % 1)), [x, y] = land(p.map, p.at[0] + Math.cos(t) * r, p.at[1] + Math.sin(t) * r); out.push({ kind: 'item', map: p.map, x, y, i, quest: id, item: Q.item(q, st.item), name: Q.item(q, st.item).name }); } return out; };
    // ทางจากแมพหนึ่งไปอีกแมพ: ประตูแรกที่ต้องออก
    F.way = function (from, to) { if (from === to) return null; const seen = { [from]: 1 }, q = [[from, null]]; for (let i = 0; i < q.length; i++) { const [m, first] = q[i], E = W.MAPS[m].exits; for (const k in E) { const t = E[k].to; if (seen[t]) continue; seen[t] = 1; const f = first || k; if (t === to) return f; q.push([t, f]); } } return null; };
    // ที่หมายของภารกิจตอนนี้ (อาจอยู่คนละแมพ)
    F.goals = function (id) {
      const s = S(), v = Q.view(s, id), q = v.quest, st = v.step, man = w => { const p = Q.PEOPLE[w], at = (o.person && o.person(w)) || p.at; return { kind: 'person', map: p.map, x: at[0], y: at[1], who: w, quest: id, name: Q.shortOf(w) }; };
      if (v.state === 'ready' || v.state === 'fail') return [man(v.who)]; if (v.state !== 'on') return []; if (st.k === 'find') return F.items(id); if (st.k === 'view' || st.k === 'escort') { const p = Q.place(q, st.at[0]), [x, y] = land(p.map, p.at[0], p.at[1]); return [{ kind: st.k === 'view' ? 'view' : 'goal', map: p.map, x, y, quest: id, name: p.name }]; } if (st.who) { if (st.k === 'give' && st.part && (Q.own(s).parts[st.part] || 0) < st.n) return mobs(st.mob || Q.PART[st.part].mob, id); return [man(Q.pid(q, st.who))]; }
      if (st.mob) return mobs(st.mob, id); if (st.map) return [{ kind: 'map', map: st.map, quest: id, name: W.MAPS[st.map].name }]; if (st.k === 'gather') { const m = W.ZONES[q.zone]; return [{ kind: 'map', map: m.maps[0], quest: id, name: m.name }]; }
      if (st.k === 'upgrade') { const m = W.ZONES[q.zone].maps[q.zone ? 1 : 0], at = (o.service && o.service('smithy', m)) || [56, 60]; return [{ kind: 'service', map: m, x: at[0], y: at[1], quest: id, name: 'โรงตีเหล็ก' }]; } if (st.k === 'chest') return [{ kind: 'map', map: last && /_f\d$/.test(last.map) ? last.map : W.ZONES[q.zone || 1].maps[0], quest: id, name: 'หีบในทุ่ง' }]; return [];      // หีบที่ไหนก็นับ: ยืนอยู่ในทุ่งไหนก็หาในทุ่งนั้น   เมืองหลวงไม่มีหีบ
    };
    const mobs = (name, id) => { const m = W.mob(name), L = m.kind === 'miniboss' ? ['f2'] : m.at.split(' '); return L.map(f => ({ kind: 'mob', map: 'z' + String(m.zone).padStart(2, '0') + '_' + f, quest: id, name })); };
    // ทุกอย่างที่ควรเห็นในแมพนี้ ที่หมายในแมพอื่นกลายเป็นประตูที่ต้องออก
    F.marks = function (map, only) { const out = [], gates = {}; for (const id of only || Object.keys(Q.own(S()).on)) { const G = F.goals(id), here = G.filter(g => g.map === map); if (here.length) { out.push(...here); continue; } if (G[0] && W.MAPS[map]) { const k = F.way(map, G[0].map); if (k && !gates[k]) { gates[k] = 1; out.push({ kind: 'gate', map, gate: k, quest: id, name: W.MAPS[map].exits[k].name }); } } } return out; };

    F.update = function (p, dt) {
      const s = S(), live = Q.live(s), hop = !last || last.map !== p.map || Math.hypot(last.x - p.x, last.y - p.y) > 12; if (hop) trail = []; if (!trail.length || Math.hypot(trail[trail.length - 1][0] - p.x, trail[trail.length - 1][1] - p.y) > 0.5) trail.push([p.x, p.y]); if (trail.length > 40) trail.shift(); last = { map: p.map, x: p.x, y: p.y };
      // คนที่ต้องพาไป: เดินตามรอยเท้าเรา ข้ามแมพตามมาด้วย ไม่หลง ไม่ตาย
      const need = live.filter(id => Q.step(s, id).k === 'escort'); F.mates = F.mates.filter(m => need.includes(m.quest)); for (const id of need) if (!F.mates.find(m => m.quest === id)) F.mates.push({ quest: id, who: Q.pid(Q.BY[id], Q.step(s, id).who), map: p.map, x: p.x - 1.4, y: p.y + 0.6, vx: 0, vy: 0 });
      F.mates.forEach((m, i) => { const gap = 1.7 + i * 1.3; if (m.map !== p.map || hop || Math.hypot(m.x - p.x, m.y - p.y) > 15) { const q = land(p.map, p.x - 1.2 - i, p.y + 0.8); m.map = p.map; m.x = q[0]; m.y = q[1]; m.vx = m.vy = 0; return; } let t = null; for (let j = trail.length - 1; j >= 0; j--) if (Math.hypot(trail[j][0] - p.x, trail[j][1] - p.y) >= gap) { t = trail[j]; break; } const d = Math.hypot(m.x - p.x, m.y - p.y); if (!t && d > gap) t = [p.x, p.y]; if (!t || d <= gap) { m.vx = m.vy = 0; return; } if (Math.hypot(t[0] - p.x, t[1] - p.y) > d - 0.15) t = [p.x, p.y];      /* เราพุ่งหรือวาร์ปไปไกลในก้าวเดียว รอยเท้าขาดตอน: เดินตรงมาหา ไม่ยืนรออยู่ที่รอยสุดท้าย */ const dx = t[0] - m.x, dy = t[1] - m.y, l = Math.hypot(dx, dy); if (l < 0.12) { m.vx = m.vy = 0; return; } const v = Math.min(l, (d > 5 ? 9 : 5.4) * dt); m.vx = dx / l; m.vy = dy / l; m.x += m.vx * v; m.y += m.vy * v; });
      for (const id of live) { const st = Q.step(s, id); if (!st) continue; if (st.k === 'view' || st.k === 'escort') { const g = F.goals(id)[0], near = g.map === p.map && Math.hypot(g.x - p.x, g.y - p.y) < REACH[st.k === 'view' ? 'view' : 'goal'], mate = st.k === 'view' || F.mates.some(m => m.quest === id && m.map === p.map && Math.hypot(m.x - g.x, m.y - g.y) < 7.5); stand[id] = near && mate ? (stand[id] || 0) + dt : 0; if (stand[id] >= (st.k === 'view' ? STAND : 0.3)) { stand[id] = 0; o.tell(st.k === 'view' ? 'view' : 'arrive', { quest: id, map: p.map, name: g.name }); } }
        else if (st.k === 'find') for (const g of F.items(id)) if (g.map === p.map && Math.hypot(g.x - p.x, g.y - p.y) < REACH.item) { o.tell('pick', { quest: id, i: g.i, map: p.map, name: g.name }); break; } }
      F.stand = stand;
    };
    return F;
  }; if (typeof module !== 'undefined' && module.exports) module.exports = A;
})(typeof self !== 'undefined' ? self : globalThis);
