// 55_allies.js — shadow clones: fighters with their own HP that pick targets, swing, draw attacks away from the hero,
// can be cut down, and can blow themselves up. Also whom each monster goes after. Numbers: design/ninja/ninja.json.
// Limits: at most 3 at once (5 with an ultimate that calls more), 20% of the hero's HP, 8 s; a clone never makes clones,
// gives no XP or loot, and its hits leave no element marks and set off no reactions.
'use strict';
(function () {
  const C = G.NINJA.clones;
  let AID = 1;

  G.spawnClones = (W, p, g) => {
    const n = Math.min(C.max, g.s.n || 3), life = g.duration_s || C.seconds;
    for (const a of W.allies) if (a.clone && !a.dead) vanish(W, a);            // a new cast replaces the old ones
    // the skill's share of the build, spread over the clones and the time they are really there; `strength` pays for the
    // time they spend walking to their targets, which the sheet does not know about
    const up = Math.min(1, life / G.periodOf(p, g)), dps = p.dps * (p.st.frac[g.name] || 0) / up / n * C.strength;
    for (let i = 0; i < n; i++) {
      const at = p.dir + Math.PI / 2 + i / n * G.TAU, q = G.freeSpot(W, p.x + Math.cos(at) * 74, p.z + Math.sin(at) * 74, 20, p);
      const a = { id: 'a' + AID++, ally: true, clone: true, team: 'p', gem: g, x: q.x, z: q.z, r: 22, h: 124, face: p.face, dir: p.dir, vx: 0, vz: 0,
        hp: p.maxHp * C.hp_share, maxHp: p.maxHp * C.hp_share, life, full: life, dps, every: g.s.every || 0.8, atkT: 0.15 + i * 0.12, iframe: 0.35, born: W.t, slot: i / n * G.TAU, st: {}, flash: 0, anim: G.cloneAnim ? G.cloneAnim(W, i) : null };
      W.allies.push(a); if (W.stat) W.stat.clone.made++;
      puff(W, a.x, a.z, i * 0.05);
    }
    G.log(W, 'clone', 'แยกร่าง ' + n + ' ตัว'); G.sfx('summon');
  };
  const puff = (W, x, z, delay) => { const f = () => { G.burst(W, x, z, 60, '#e6dcf4', 9, 130, 0.45); G.fx(W, { kind: 'puff', x, z, life: 0.5 }); }; if (delay) G.later(W, delay, f); else f(); };
  const vanish = (W, a) => { a.dead = true; a.deadT = 0; puff(W, a.x, a.z); };
  G.cloneCount = W => W.allies.filter(a => a.clone && !a.dead).length;

  // ------------------------------------------------------------------ whom a monster goes after: the nearest it can see,
  // the hero a little sooner; it sticks to its choice for a moment. A boss mostly keeps its eyes on the hero.
  G.monTarget = (W, e, dt) => {
    const p = W.player, seen = !p.dead && !(p.stealth && !(e.taunt > W.t));
    if (e.taunt > W.t && seen) return (e.tg = p);
    e.tgT = (e.tgT || 0) - dt;
    if (e.tg && !e.tg.dead && e.tgT > 0 && (e.tg !== p || seen)) return e.tg;
    e.tgT = e.boss ? 2.2 : 0.9 + W.rng() * 0.5;
    let best = seen ? p : null, bd = seen ? G.dd(e.x, e.z, p.x, p.z) * 0.85 : 1e9;
    if (!(e.boss && seen && W.rng() > 0.4)) for (const a of W.allies) { if (a.dead) continue; const d = G.dd(e.x, e.z, a.x, a.z); if (d < bd) { bd = d; best = a; } }
    return (e.tg = best);
  };
  G.hurt = (W, who, raw, o) => (who && who.ally ? G.hurtAlly(W, who, raw, o) : G.hurtPlayer(W, raw, o));
  G.hurtAlly = (W, a, raw, o) => {
    o = o || {}; if (a.dead || a.iframe > 0) return;
    raw = G.monHit(W, o.from, raw); if (raw <= 0) { G.floatText(W, a.x, a.z, a.h, 'พลาด', '#cfd8ff', 13); return; }
    const p = W.player, d = o.lethal ? a.maxHp * 2 : raw * G.takenNow(W, p, W.monLevel || p.pl.level, o.magic, o.el, o.from);
    a.hp -= d; a.flash = 0.1; if (W.stat) W.stat.clone.took += Math.min(d, Math.max(0, a.hp + d));
    W.nums.push({ x: a.x, z: a.z, y: a.h * 0.85, t: 0, life: 0.55, text: '-' + G.fmt(d), col: '#c79aff', size: 13, vy: 50 });
    if (a.hp <= 0) { a.hp = 0; vanish(W, a); if (W.stat) W.stat.clone.lost++; G.log(W, 'clone', 'ร่างแยกถูกทำลาย'); }
  };

  // ------------------------------------------------------------------ each step
  const swing = (W, a, e, k) => {
    G.turn(a, G.angTo(a, e)); a.swing = 0.34; a.chain = (a.chain || 0) + 1;
    if (a.anim) a.anim.playFit(['attack1', 'attack2', 'attack3'][a.chain % 3], 0.34, { fade: 0.04 });
    G.later(W, 0.14, () => {
      if (a.dead || e.dead) return;
      const m = G.fxMute; G.fxMute = false; G.slashArc(W, a.x, a.z, 56, a.dir, 92, '#a070ff', 0.16, a.chain % 2 ? 0.3 : -0.2); G.fxMute = m;
      const d = a.dps * a.every * (k || 1), o = { el: a.gem.element, gem: a.gem.name, clone: true };
      G.hitEnemy(W, e, d, o);
      for (const q of G.enemiesIn(W, q => q !== e && G.inCircle(q, e.x, e.z, C.splash_radius))) G.hitEnemy(W, q, d * C.splash, o);
    });
  };
  // called by เงาประสาน: the clone appears beside the target and strikes at once
  G.cloneStrike = (W, a, t) => {
    if (!t || t.dead) return; puff(W, a.x, a.z); const at = a.slot + (a.chain || 0) * 2.1, q = G.freeSpot(W, t.x + Math.cos(at) * (t.r + 46), t.z + Math.sin(at) * (t.r + 46), 20, t);
    a.x = q.x; a.z = q.z; a.iframe = Math.max(a.iframe, 0.5); a.atkT = 0.4; swing(W, a, t, 0.5);
  };
  // called by เงาระเบิด: run at the nearest enemy, then burst
  G.boomClone = (W, a, delay, tgt, boom) => {
    a.rush = { t: delay + 0.2, tgt: G.nearestEnemy(W, a.x, a.z, 460) || tgt, boom }; a.iframe = delay + 0.4;
  };
  G.updateAllies = (W, dt) => {
    const p = W.player; if (!W.allies.length) return;
    for (const a of W.allies) {
      a.flash = Math.max(0, a.flash - dt); if (a.dead) { a.deadT += dt; continue; }
      a.life -= dt; a.iframe = Math.max(0, a.iframe - dt); a.atkT -= dt; a.swing = Math.max(0, (a.swing || 0) - dt);
      if (a.rush) {
        const r = a.rush, t = r.tgt; r.t -= dt;
        if (t && !t.dead) { const k = Math.min(1, dt * 12); G.turn(a, G.angTo(a, t)); G.walk(W, a, (t.x - a.x) * k, (t.z - a.z) * k); }
        if (a.anim) { a.anim.play('run', { loop: true, rate: 2 }); if (a.anim.face) a.anim.face(a.dir); a.anim.update(dt); }
        if (r.t <= 0) { a.dead = true; a.deadT = 0; r.boom(a.x, a.z); G.ring(W, a.x, a.z, C.boom_radius, '#a070ff', 0.35, 10); G.burst(W, a.x, a.z, 60, '#c8a0ff', 16, 280); }
        continue;
      }
      if (a.life <= 0 || p.dead) { vanish(W, a); continue; }
      // target: what the hero is on, else the nearest; keep it until it dies
      if (!a.tgt || a.tgt.dead || a.tgt.hidden || (a.seek = (a.seek || 0) - dt) <= 0) {
        a.seek = 1.2; const free = q => !W.allies.some(b => b !== a && !b.dead && b.tgt === q && !q.heavy);
        a.tgt = G.nearestEnemy(W, a.x, a.z, 520, free) || G.nearestEnemy(W, a.x, a.z, 520);
      }
      const far = G.dd(a.x, a.z, p.x, p.z), x0 = a.x, z0 = a.z; let moving = false;
      if (far > 640) { puff(W, a.x, a.z); const q = G.freeSpot(W, p.x - Math.cos(p.dir) * 60, p.z - Math.sin(p.dir) * 60, 20, p); a.x = q.x; a.z = q.z; a.tgt = null; }
      const t = a.tgt, go = (x, z, stop) => { const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz); if (d <= stop) return false; G.turn(a, Math.atan2(dz, dx)); G.walk(W, a, dx / d * Math.min(d, C.speed * dt), dz / d * Math.min(d, C.speed * dt)); return true; };
      if (t) {
        // each has a side of its own around the target, and drifts there between swings
        const d = G.dd(a.x, a.z, t.x, t.z) - t.r, k = t.r + C.reach * 0.6, gx = t.x + Math.cos(a.slot) * k, gz = t.z + Math.sin(a.slot) * k;
        if (d > C.reach) { if (!(moving = go(gx, gz, 10))) moving = go(t.x, t.z, t.r + 20); }
        else if (a.atkT <= 0) { a.atkT = a.every; swing(W, a, t); }
        else if (!(a.swing > 0)) { moving = go(gx, gz, 16); if (!moving) G.turn(a, G.angTo(a, t)); }
      } else moving = go(p.x + Math.cos(a.slot) * 86, p.z + Math.sin(a.slot) * 86, 40);
      for (const b of W.allies) { if (b === a || b.dead) continue; const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz); if (d < 44 && d > 0.01) G.walk(W, a, dx / d * 60 * dt, dz / d * 60 * dt); }
      a.vx = (a.x - x0) / dt; a.vz = (a.z - z0) / dt;
      if (a.anim) { if (!(a.swing > 0)) { if (moving) a.anim.locomote(C.speed, 1); else a.anim.play('idle_gd', { loop: true, fade: 0.12 }); } if (a.anim.face) a.anim.face(a.dir); a.anim.update(dt, a.vx, a.vz); }
    }
    W.allies = W.allies.filter(a => !(a.dead && a.deadT > 0.4));
  };
})();
