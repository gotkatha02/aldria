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
      const s = i % 2 ? 1 : -1, off = 70 + 26 * Math.floor(i / 2);
      const a = { id: 'a' + AID++, ally: true, clone: true, team: 'p', gem: g, x: G.clamp(p.x + s * off, 40, W.length - 40), z: G.clamp(p.z + (i - (n - 1) / 2) * 52, 8, G.VIEW.band - 8), r: 22, h: 140, face: p.face,
        hp: p.maxHp * C.hp_share, maxHp: p.maxHp * C.hp_share, life, full: life, dps, every: g.s.every || 0.8, atkT: 0.15 + i * 0.12, iframe: 0.35, born: W.t, side: i % 2 ? -1 : 1, dz: (i - (n - 1) / 2) * 26, st: {}, flash: 0, anim: G.cloneAnim ? G.cloneAnim(W, i) : null };
      W.allies.push(a); if (W.stat) W.stat.clone.made++;
      puff(W, a.x, a.z, i * 0.05);
    }
    G.log(W, 'clone', 'แยกร่าง ' + n + ' ตัว'); G.sfx('puff', 0.1);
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
    a.face = Math.sign(e.x - a.x) || a.face; a.swing = 0.34; a.chain = (a.chain || 0) + 1;
    if (a.anim) a.anim.playFit(['attack1', 'attack2', 'attack3'][a.chain % 3], 0.34, { fade: 0.04 });
    G.later(W, 0.14, () => {
      if (a.dead || e.dead) return;
      const m = G.fxMute; G.fxMute = false; G.slashArc(W, a.x, a.z, 70, a.face, 92, '#a070ff', 0.16, a.chain % 2 ? 0.3 : -0.2); G.fxMute = m;
      const d = a.dps * a.every * (k || 1), o = { el: a.gem.element, gem: a.gem.name, clone: true };
      G.hitEnemy(W, e, d, o);
      for (const q of G.enemiesIn(W, q => q !== e && G.inCircle(q, e.x, e.z, C.splash_radius))) G.hitEnemy(W, q, d * C.splash, o);
    });
  };
  // called by เงาประสาน: the clone appears beside the target and strikes at once
  G.cloneStrike = (W, a, t) => {
    if (!t || t.dead) return; puff(W, a.x, a.z); const s = (a.id.charCodeAt(1) + (a.chain || 0)) % 2 ? 1 : -1;
    a.x = G.clamp(t.x + s * (t.r + 46), 40, W.length - 40); a.z = G.clamp(t.z + (W.rng() - 0.5) * 60, 8, G.VIEW.band - 8); a.iframe = Math.max(a.iframe, 0.5); a.atkT = 0.4; swing(W, a, t, 0.5);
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
        if (t && !t.dead) { const k = Math.min(1, dt * 12); a.x += (t.x - a.x) * k; a.z += (t.z - a.z) * k; a.face = Math.sign(t.x - a.x) || a.face; }
        if (a.anim) { a.anim.play('run', { loop: true, rate: 2 }); a.anim.update(dt); }
        if (r.t <= 0) { a.dead = true; a.deadT = 0; r.boom(a.x, a.z); G.ring(W, a.x, a.z, C.boom_radius, '#a070ff', 0.35, 10); G.burst(W, a.x, a.z, 60, '#c8a0ff', 16, 280); }
        continue;
      }
      if (a.life <= 0 || p.dead) { vanish(W, a); continue; }
      // target: what the hero is on, else the nearest; keep it until it dies
      if (!a.tgt || a.tgt.dead || a.tgt.hidden || (a.seek = (a.seek || 0) - dt) <= 0) {
        a.seek = 1.2; const free = q => !W.allies.some(b => b !== a && !b.dead && b.tgt === q && !q.heavy);
        a.tgt = G.nearestEnemy(W, a.x, a.z, 520, free) || G.nearestEnemy(W, a.x, a.z, 520);
      }
      const far = G.dd(a.x, a.z, p.x, p.z); let moving = false;
      if (far > 640) { puff(W, a.x, a.z); a.x = p.x - p.face * 60; a.z = G.clamp(p.z + (W.rng() - 0.5) * 80, 8, G.VIEW.band - 8); a.tgt = null; }
      const t = a.tgt, go = (x, z, stop) => { const dx = x - a.x, dz = (z - a.z) * 1.6, d = Math.hypot(dx, dz); if (d <= stop) return false; a.x += dx / d * C.speed * dt; a.z += dz / d * C.speed * dt / 1.6; a.face = Math.sign(dx) || a.face; return true; };
      if (t) {
        // each has a side and a depth of its own around the target, and drifts there between swings
        const d = G.dd(a.x, a.z, t.x, t.z) - t.r, gx = t.x + a.side * (t.r + C.reach * 0.6), gz = G.clamp(t.z + a.dz, 8, G.VIEW.band - 8);
        if (d > C.reach) moving = go(gx, gz, 10);
        else if (a.atkT <= 0) { a.atkT = a.every; swing(W, a, t); }
        else if (!(a.swing > 0)) moving = go(gx, gz, 16);
      } else moving = go(p.x - p.face * 80, p.z + (a.id.charCodeAt(a.id.length - 1) % 3 - 1) * 40, 40);
      for (const b of W.allies) { if (b === a || b.dead) continue; const dx = a.x - b.x, dz = (a.z - b.z) * 1.6, d = Math.hypot(dx, dz); if (d < 44 && d > 0.01) { a.x += dx / d * 60 * dt; a.z += dz / d * 60 * dt / 1.6; } }
      a.x = G.clamp(a.x, 40, W.length - 40); a.z = G.clamp(a.z, 8, G.VIEW.band - 8);
      if (a.anim) { if (!(a.swing > 0)) { if (moving) a.anim.locomote(C.speed, 1); else a.anim.play('idle_gd', { loop: true, fade: 0.12 }); } a.anim.update(dt); }
    }
    W.allies = W.allies.filter(a => !(a.dead && a.deadT > 0.4));
  };
})();
