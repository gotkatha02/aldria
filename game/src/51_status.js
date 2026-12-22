// 51_status.js — what sticks to a monster during a fight: control with resistance to being locked, element marks and
// the six reactions, seals, cracked armour, misses; and the combat log. Rules and numbers: design/ninja/ninja.json.
'use strict';
(function () {
  const N = G.NINJA, MK = N.marks, CT = N.control;

  // ------------------------------------------------------------------ combat log and counters (results screen, tests)
  G.newStat = () => ({ rx: {}, casts: {}, clone: { made: 0, dmg: 0, lost: 0, took: 0, boom: 0 }, chakra: { spent: 0, dry: 0 }, heal: 0, absorb: 0, cc: 0, cut: 0, dodged: 0 });
  G.log = (W, kind, text, v) => { const L = W.log; L.push({ t: +W.t.toFixed(2), kind, text, v: v == null ? null : Math.round(v) }); if (L.length > 400) L.splice(0, 100); };

  // ------------------------------------------------------------------ control: real seconds; bosses take a quarter; the
  // same kind again within 8 s lasts 60%, 30%, then nothing, so nobody can be locked forever
  const KEY = { 'มึน': 'stun', 'แช่แข็ง': 'freeze', 'ตรึง': 'root', 'ใบ้': 'silence' }, GROUP = { stun: 'a', freeze: 'a', root: 'b', silence: 'c' };
  G.CC_KEY = KEY;
  G.resists = (W, e, status) => { const q = e.res && e.res[GROUP[KEY[status]]]; return !!q && W.t - q.t < CT.window_s && (CT.repeat[Math.min(CT.repeat.length - 1, q.n)] || 0) === 0; };
  G.control = (W, e, status, secs, o) => {
    const k = KEY[status]; if (!k || e.dead || e.immune > 0) return 0;
    const res = e.res = e.res || {}, q = res[GROUP[k]] = res[GROUP[k]] || { n: 0, t: -99 };
    if (W.t - q.t >= CT.window_s) q.n = 0;
    const s = secs * (e.boss ? CT.boss_share : 1) * CT.repeat[Math.min(CT.repeat.length - 1, q.n)];
    if (s <= 0) { if (W.t - (e.resT || -9) > 1.2) { e.resT = W.t; G.floatText(W, e.x, e.z, e.h * 0.95, 'ต้านทาน', '#c8c8d8', 13); } return 0; }
    q.n++; q.t = W.t + s;
    e.st[k] = Math.max(e.st[k] || 0, s);
    if (W.stat) W.stat.cc += s;
    if (o && o.cut) G.interrupt(W, e);
    return s;
  };
  // is it winding up something that a hard control can still stop?
  G.winding = (W, e) => e.windup > 0 || W.warns.some(w => w.src === e && !w.fired && !w.lethal);
  // a hard control from the hero's own skill stops the move a monster is winding up (never a death move)
  G.interrupt = (W, e) => {
    if (e.dead || (e.boss && W.t - (e.cutT || -99) < 12)) return false;
    const mine = W.warns.filter(w => w.src === e && !w.fired && !w.lethal);
    if (W.warns.some(w => w.src === e && !w.fired && w.lethal) || (!(e.windup > 0) && !mine.length)) return false;
    W.warns = W.warns.filter(w => !mine.includes(w)); e.windup = 0; e.onWind = null; e.cutT = W.t; e.hidden = false;
    if (W.stat) W.stat.cut++;
    G.floatText(W, e.x, e.z, e.h + 14, 'ตัดท่า!', '#ffe9a8', e.boss ? 24 : 17); G.log(W, 'cut', 'ตัดท่า ' + e.name);
    return true;
  };
  // thrown away from a point on the floor (without fromZ: from the hero when it is the hero's x, else sideways)
  const push = (e, fromX, k, fromZ) => {
    if (e.heavy) return; const p = G.W && G.W.player; if (fromZ == null && p && fromX === p.x) fromZ = p.z;
    const a = fromX == null ? 0 : fromZ == null ? (e.x < fromX ? Math.PI : 0) : Math.atan2(e.z - fromZ, e.x - fromX), v = 190 * (k || 1);
    e.kx = (e.kx || 0) + Math.cos(a) * v; e.kz = (e.kz || 0) + Math.sin(a) * v;
  };
  G.pushEnemy = push;
  // statuses of a skill: [status, value, chance] rows from the design data
  G.applyStatus = (W, e, rows, fromX, o) => {
    for (const [s, v, ch] of rows || []) {
      if (ch < 1 && W.rng() >= ch) continue;
      if (KEY[s]) G.control(W, e, s, v, o);
      else if (s === 'ผลัก') push(e, fromX, (o && o.push) || 1, o && o.fromZ);
      else if (s === 'ช้าลง') G.slow(e, v / 100, 3);
      else if (s === 'ตาบอด') G.blind(e, v / 100, 3);
      else if (s === 'ยั่วยุ') { e.taunt = W.t + v; e.tg = W.player; }
    }
  };
  G.slow = (e, v, secs) => { e.st.slow = Math.max(e.st.slow || 0, secs); e.slowV = Math.max(e.st.slow > secs + 0.01 ? e.slowV || 0 : 0, v); };
  G.blind = (e, v, secs) => { e.st.blind = Math.max(e.st.blind || 0, secs); e.blindV = Math.max(v, e.st.blind > secs + 0.01 ? e.blindV || 0 : 0); };
  G.weaken = (e, v, secs) => { e.st.weak = Math.max(e.st.weak || 0, secs); e.weakV = v; };
  // names used by the older simple calls ("มึน+ผลัก")
  const PLAIN = { 'มึน': 0.5, 'แช่แข็ง': 1.0, 'ตรึง': 1.5 };
  G.applyCC = (W, e, cc, fromX, scale) => {
    for (const c of String(cc).split('+')) G.applyStatus(W, e, [[c, PLAIN[c] ? PLAIN[c] * (scale || 1) : c === 'ช้าลง' ? 30 : c === 'ตาบอด' ? 30 : 0, 1]], fromX);
  };
  // how much more this monster takes (cracked armour); curses sit in the hero's own multiplier (53_support.js)
  G.sunder = (W, e) => { e.st.sunder = N.sunder.seconds; };
  G.vuln = e => (e.st.sunder > 0 ? 1 + N.sunder.taken : 1);

  // ------------------------------------------------------------------ element marks and reactions
  const PAIR = {}; for (const r of N.reactions) { const [a, b] = r.pair; (PAIR[a] = PAIR[a] || {})[b] = r; (PAIR[b] = PAIR[b] || {})[a] = r; }
  G.RX_COL = { 'ไฟ': '#ff8a3a', 'น้ำ': '#4aa8ff', 'ลม': '#5fe8b4', 'สายฟ้า': '#ffe14a', 'ดิน': '#d8a058' };
  G.RX_ICON = { 'ไฟ': 'flame', 'น้ำ': 'drop', 'ลม': 'wind', 'สายฟ้า': 'bolt', 'ดิน': 'rock' };
  G.reactionOf = (a, b) => (PAIR[a] && PAIR[a][b]) || null;
  // the reactions a set of skills can set off by itself
  G.reactionsOf = names => { const S = new Set(); for (const n of names) { const g = n && G.GEM.get(n); if (g && g.rx) g.rx.forEach(x => S.add(x)); if (n === 'ใส่ธาตุดาบ') S.add('ไฟ'); } return N.reactions.filter(r => S.has(r.pair[0]) && S.has(r.pair[1])); };
  // the reaction a hit of element rx would set off on this monster now, or null
  G.wouldReact = (e, rx) => { if (!rx || !e.el || e.rxCd > 0) return null; let best = null, bt = 0; for (const k in e.el) { const r = e.el[k] > 0 && PAIR[rx] && PAIR[rx][k]; if (r && e.el[k] > bt) { best = r; bt = e.el[k]; best.with_ = k; } } return best; };
  G.markEl = (W, e, rx) => {
    if (!rx || e.dead) return null;
    const r = G.wouldReact(e, rx);
    if (r) { delete e.el[r.with_]; delete e.el[rx]; e.rxCd = MK.cooldown_s; react(W, e, r); return r; }
    (e.el = e.el || {})[rx] = MK.seconds;
    return null;
  };
  function react(W, e, r) {
    const p = W.player; if (!p) return;
    const D = (p.dps || p.st.dps) * r.dps_s, o = { el: r.element, gem: r.name, noCrit: true, reaction: true, fromX: p.x };
    const s = W.stat && (W.stat.rx[r.name] = W.stat.rx[r.name] || { n: 0, hits: 0 }); if (s) s.n++;
    if (W.t - (W.rxTextT || -9) > 0.22) { W.rxTextT = W.t; W.nums.push({ x: e.x, z: e.z, y: e.h + 26, t: 0, life: 1.0, text: r.name + '!', col: G.RX_COL[r.pair[1]], col2: G.RX_COL[r.pair[0]], size: 26, vy: 34, big: true, pair: r.pair }); }
    G.sfxAt(W, r.key === 'conduct' ? 'hit_bolt' : r.key === 'ice' ? 'hit_ice' : 'boom', e);
    G.rxVfx(W, e, r);
    let sum = 0, nh = 0; const hit = q => { if (s) s.hits++; nh++; sum += G.hitEnemy(W, q, D, o); };
    if (r.key === 'firestorm') { for (const q of G.enemiesIn(W, q => G.inCircle(q, e.x, e.z, r.radius))) hit(q); G.shake(W, 4); }
    else if (r.key === 'conduct') {
      const seen = new Set([e.id]), pts = [[e.x, e.z, e.h * 0.5]]; let cur = e; hit(e);
      for (let i = 0; i < r.chain; i++) { const c = cur, n = G.nearestEnemy(W, c.x, c.z, r.range, q => !seen.has(q.id)); if (!n) break; seen.add(n.id); pts.push([n.x, n.z, n.h * 0.5]); hit(n); cur = n; }
      if (pts.length > 1) { const m = G.fxMute; G.fxMute = false; G.bolt(W, pts, '#ffe14a', 0.28); G.bolt(W, pts, '#8ad4ff', 0.22); G.fxMute = m; }
    } else if (r.key === 'lava') {
      const ticks = r.seconds / 0.5;
      G.addZone(W, { team: 'p', x: e.x, z: e.z, r: r.radius, life: r.seconds, tick: 0.5, dmg: D / ticks, el: r.element, col: '#ff6a2a', follow: e, gem: r.name, lava: true, reaction: true });
    } else {
      hit(e);
      if (r.status === 'ตาบอด') for (const q of G.enemiesIn(W, q => G.inCircle(q, e.x, e.z, r.radius))) G.blind(q, r.value / 100, r.seconds);
      else G.control(W, e, r.status, r.seconds, { cut: true });
    }
    G.log(W, 'rx', r.pair.join(' + ') + ' = ' + r.name + (nh > 1 ? ' โดน ' + nh + ' ตัว' : ''), r.key === 'lava' ? D : sum);
  }
  // pictures of the reactions are entries of the skill effects (46_vfx.js, ids r01-r06); at most three at once
  const VID = { firestorm: 'r01', conduct: 'r02', ice: 'r03', lava: 'r04', bloom: 'r05', mist: 'r06' };
  G.rxVfx = (W, e, r) => {
    const n = (W.rxFx = (W.rxFx || []).filter(t => t > W.t)).length;
    if (G.Vfx && G.Vfx.ok && n < 3 && G.Vfx.gems[VID[r.key]]) {
      W.rxFx.push(W.t + 0.5); const p = W.player, a = p ? G.angTo(p, e) : 0, o = { x: e.x - Math.cos(a) * 40, z: e.z - Math.sin(a) * 40, tx: e.x, tz: e.z, angle: a, target: e, lead: 0, r: r.radius ? Math.min(170, r.radius) : 100, dur: r.key === 'mist' ? 2.2 : 0, scale: 0.9 };
      G.Vfx.cast(W, { id: VID[r.key] }, o); if (r.key === 'lava') G.Vfx.cast(W, { id: 'r07' }, o);
      return;
    }
    G.ring(W, e.x, e.z, r.radius || 110, G.RX_COL[r.pair[0]], 0.35, 9); G.burst(W, e.x, e.z, e.h * 0.5, G.RX_COL[r.pair[1]], 10, 220);
  };

  // ------------------------------------------------------------------ time passes (called for every living monster)
  G.tickStatus = (e, dt) => {
    for (const k in e.st) e.st[k] = Math.max(0, e.st[k] - dt);
    if (e.rxCd > 0) e.rxCd -= dt;
    if (e.el) for (const k in e.el) { e.el[k] -= dt; if (e.el[k] <= 0) delete e.el[k]; }
    if (e.dots) for (const k in e.dots) { e.dots[k] -= dt; if (e.dots[k] <= 0) delete e.dots[k]; }
  };
  G.slowOf = e => (e.st.slow > 0 ? 1 - Math.min(0.6, e.slowV || 0.3) : 1);
  // a blinded monster's attack may miss, a weakened one hits softer: used wherever a monster hurts someone
  G.monHit = (W, e, raw) => { if (!e || !e.st) return raw; if (e.st.blind > 0 && W.rng() < (e.blindV || 0.3)) return 0; return e.st.weak > 0 ? raw * (1 - (e.weakV || 0.2)) : raw; };
})();
