// 52_player.js — the hero in a fight: moving, dodging, the automatic main attack and the skill gems.
// Damage per use = (the gem's share of the build's single-target DPS) x (the time the use covers), so a player who
// keeps attacking deals the same DPS the planner shows; area skills hit everything inside, as in the design.
'use strict';
(function () {
  const BASE_SPEED = 255;              // world px / s
  const DODGE = { dist: 210, time: 0.22, iframe: 0.32, cd: 1.0 };
  const REACH = { 'ประชิด': 115, 'กลาง': 330, 'ไกล': 470, '-': 330 };
  const SHAPE_R = { circle_s: 120, circle_m: 200, circle_l: 320 };

  // the kind of use for a gem (main attack, cooldown skill, ground field, minion, passive buff)
  G.gemUse = g => {
    if (!g) return 'none';
    if (g.role === 'spam' || g.role === 'channel') return 'main';
    if (g.role === 'summon') return 'summon';
    if (['aura', 'buff', 'curse', 'shield', 'heal', 'util', 'move'].includes(g.role) && !g.damage) return 'passive';
    if (g.cooldown_s || g.damage || g.dot) return 'skill';
    return 'passive';
  };

  G.makePlayer = (W, pl, st, anim) => {
    const p = {
      team: 'p', x: 160, z: G.VIEW.band * 0.55, r: 26, h: 150, hp: st.maxHp, maxHp: st.maxHp, face: 1,
      pl, st, anim, atkT: 0, chain: 0, busy: 0, dodgeT: 0, dodgeCd: 0, iframe: 0, lastHurt: -99, cds: {}, auto: true,
      slow: 0, curse: 0, silence: 0, stun: 0, root: 0, sleep: 0, pull: null, souls: 0, marks: new Map(),
    };
    p.skills = st.cfg.gems.map(n => G.GEM.get(n)).filter(Boolean);
    p.mainGem = G.GEM.get(st.main) || p.skills[0];
    p.cdSkills = p.skills.filter(g => g !== p.mainGem && G.gemUse(g) === 'skill');
    p.summons = p.skills.filter(g => G.gemUse(g) === 'summon');
    p.passives = p.skills.filter(g => G.gemUse(g) === 'passive');
    for (const g of p.cdSkills) p.cds[g.name] = 0.6 + Math.random() * 0.8;
    W.player = p;
    // helpers for minion gems: small spirits that zap the nearest enemy each second
    // gems that only support show themselves once, one after another, when the floor starts
    p.passives.concat(p.summons).forEach((g, i) => G.later(W, 0.5 + i * 0.75, () => { if (!p.dead && !W.over) G.gemVfx(W, p, g, G.nearestEnemy(W, p.x, p.z, 420), { scale: 0.9 }); }));
    W.helpers = p.summons.map((g, i) => ({ gem: g, a: i * 2.1, t: 0.5 + i * 0.3 }));
    return p;
  };

  // per-use damage
  const fracOf = (st, name) => (st.frac[name] || 0);
  G.mainInterval = (p) => {
    const g = p.mainGem; const base = g && g.time_s ? g.time_s : 1;
    return G.clamp(base * 0.62, 0.42, 1.1) / (p.slow > 0 ? 0.7 : 1);
  };
  const mainDmg = (p) => {
    // the main skill also carries the build's procs and anything the engine logged outside the gems
    let f = fracOf(p.st, p.mainGem.name);
    for (const k in p.st.frac) if (!G.GEM.get(k)) f += p.st.frac[k];
    return p.st.dps * f * G.mainInterval(p);
  };
  const skillPeriod = (p, g) => Math.max(0.8, (g.cooldown_s || 4) * (1 - p.st.cdr));
  const skillDmg = (p, g) => p.st.dps * fracOf(p.st, g.name) * skillPeriod(p, g);

  // ------------------------------------------------------------------ input -> movement
  G.updatePlayer = (W, dt, inp) => {
    const p = W.player; if (!p || p.dead) return;
    for (const k of ['slow', 'curse', 'silence', 'stun', 'root', 'sleep', 'iframe', 'dodgeCd']) p[k] = Math.max(0, p[k] - dt);
    for (const k in p.cds) p.cds[k] = Math.max(0, p.cds[k] - dt * (W.bossSlowSkills ? 0.85 : 1));
    p.atkT = Math.max(0, p.atkT - dt);
    p.busy = Math.max(0, p.busy - dt);
    // out of combat regen (GDD 2: 4 s without a hit -> 5% HP per s) and the build's own sustain
    const P = G.P;
    if (W.t - p.lastHurt > P.ooc_after) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * P.ooc_regen * dt);
    // healing from hits (leech, heal on hit): the design's rate per second while you keep hitting (max 3%/s)
    if (W.t - (p.lastDealt || -9) < 0.6) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * G.E.onhitPs(p.st.def, 3) * dt);
    const heal = (p.st.def.regen || 0) + (p.st.def.heal || 0);
    if (heal > 0) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * heal * dt);
    const cantAct = p.stun > 0 || p.sleep > 0;

    // dodge roll
    if (p.dodgeT > 0) {
      p.dodgeT -= dt;
      p.x += p.dvx * dt; p.z += p.dvz * dt;
    } else if (!cantAct && inp.dodge && p.dodgeCd <= 0) {
      inp.dodge = false;
      let dx = inp.mx, dz = inp.mz; if (!dx && !dz) dx = p.face;
      const n = Math.hypot(dx, dz) || 1;
      p.dvx = dx / n * DODGE.dist / DODGE.time; p.dvz = dz / n * DODGE.dist / DODGE.time / 1.6;
      p.dodgeT = DODGE.time; p.iframe = DODGE.iframe; p.dodgeCd = DODGE.cd; p.busy = 0;
      p.anim.play('run', { loop: true, rate: 2.2, fade: 0.05 });
      G.burst(W, p.x, p.z, 10, '#ffffff', 6, 120, 0.3); G.sfx('dodge');
    }
    let speed = BASE_SPEED * p.st.move * (p.slow > 0 ? 0.7 : 1) * (1 - (W.slowAura || 0));
    let mx = inp.mx, mz = inp.mz;
    if (cantAct || p.root > 0) { mx = 0; mz = 0; }
    const moving = (mx || mz) && p.dodgeT <= 0;
    if (moving) {
      const n = Math.hypot(mx, mz);
      const sp = speed * (p.busy > 0 ? 0.55 : 1);
      p.x += mx / n * sp * dt; p.z += mz / n * sp * dt / 1.25;
      if (mx && p.busy <= 0) p.face = Math.sign(mx);      // a swing keeps facing its target while the hero backs off
    }
    if (p.pull) { const d = G.dd(p.x, p.z, p.pull.x, p.pull.z); if (d > 40) { p.x += (p.pull.x - p.x) / d * p.pull.v * dt; p.z += (p.pull.z - p.z) / d * p.pull.v * dt; } }
    // bodies do not overlap: the hero is pushed out of big monsters
    for (const e of W.ents) {
      if (e.team !== 'm' || e.dead || e.hidden || e.r < 30) continue;
      const dx = p.x - e.x, dz = (p.z - e.z) * 1.6, d = Math.hypot(dx, dz), min = e.r * 0.85 + p.r * 0.6;
      if (d < min && d > 0.01) { p.x += dx / d * (min - d); p.z += dz / d * (min - d) / 1.6; }
    }
    p.x = G.clamp(p.x, 40, W.length - 40); p.z = G.clamp(p.z, 8, G.VIEW.band - 8);

    // animation when not attacking
    if (p.busy <= 0 && p.dodgeT <= 0) {
      if (cantAct) p.anim.play('idle', { loop: true });
      else if (!moving && G.nearestEnemy(W, p.x, p.z, 420)) p.anim.play('idle_gd', { loop: true, fade: 0.15 });   // guard up: the attacks start and end in this stance
      else p.anim.locomote(moving ? speed : 0, 1);
    }
    if (!cantAct) {
      G.playerAttack(W, p, inp, moving);
      G.playerSkills(W, p, inp);
    }
    G.updateHelpers(W, dt);
    p.anim.update(dt);
  };

  // ------------------------------------------------------------------ main attack (auto, at the nearest enemy)
  G.playerAttack = (W, p, inp, moving) => {
    if (p.atkT > 0 || p.dodgeT > 0) return;
    const g = p.mainGem; if (!g) return;
    const reach = REACH[g.reach_th] || 115;
    const tgt = G.nearestEnemy(W, p.x, p.z, reach + 20);
    if (!tgt) return;
    if (moving && !inp.attackWhileMoving && reach <= 120 && Math.sign(tgt.x - p.x) !== p.face && Math.abs(tgt.x - p.x) > 40) return;
    const iv = G.mainInterval(p);
    p.atkT = iv; p.busy = iv * 0.9;
    p.face = Math.sign(tgt.x - p.x) || p.face;
    const moves = ['attack1', 'attack2', 'attack3'];
    const mv = moves[p.chain % 3]; p.chain++;
    const dmg = mainDmg(p);
    // the damage lands on the game clock at the move's hit moment; the move itself is only the picture, so a skill
    // that starts meanwhile cannot cancel it
    const inf = p.anim.info(mv), at = inf.hits.length ? inf.hits[0] / inf.dur * iv * 0.95 : iv * 0.4;
    p.anim.playFit(mv, iv * 0.95, { fade: 0.06 });
    G.gemVfx(W, p, g, tgt, { main: true, lead: at, iv });
    G.later(W, at, () => { if (!p.dead && !W.over) { G.sfx('swing'); G.useGem(W, p, g, tgt && !tgt.dead ? tgt : G.nearestEnemy(W, p.x, p.z, reach + 40), dmg, true); } });
  };

  // ------------------------------------------------------------------ cooldown skills (auto or keys 1-5)
  G.playerSkills = (W, p, inp) => {
    if (p.silence > 0 || p.dodgeT > 0) return;
    p.cdSkills.forEach((g, i) => {
      if (p.cds[g.name] > 0) return;
      const manual = inp.skill === i;
      if (!manual && !p.auto) return;
      const reach = (REACH[g.reach_th] || 300) + (SHAPE_R[g.ctx && g.ctx.shape] || 0) * 0.5;
      const tgt = G.nearestEnemy(W, p.x, p.z, manual ? 1e9 : reach);
      if (!tgt && !manual) return;
      if (manual) inp.skill = -1;
      p.cds[g.name] = skillPeriod(p, g);
      if (tgt) p.face = Math.sign(tgt.x - p.x) || p.face;
      const dmg = skillDmg(p, g);
      p.busy = Math.max(p.busy, 0.35);
      const mv = i % 2 ? 'attack3' : 'attack2', inf = p.anim.info(mv);
      p.anim.playFit(mv, 0.42, { fade: 0.05 });
      const at = inf.hits.length ? inf.hits[0] / inf.dur * 0.42 : 0.2;
      G.gemVfx(W, p, g, tgt, { lead: at });
      G.later(W, at, () => { if (!p.dead && !W.over) G.useGem(W, p, g, tgt && !tgt.dead ? tgt : G.nearestEnemy(W, p.x, p.z, 1e9), dmg, false); });
      p.lastSkill = g; G.sfx('skill', 0.1);
      if (manual) G.floatText(W, p.x, p.z, p.h + 18, g.name, '#ffe9a8', 15);
    });
  };

  // the picture of a gem (46_vfx.js), started ahead of the hit by `lead` seconds so both land together
  const PROJ = /^(pierce|spread|barrage|return|st|st2)$/, SHOT = 820;
  G.gemVfx = (W, p, g, tgt, o) => {
    if (!G.Vfx || !G.Vfx.ok) return;
    const shape = (g.ctx && g.ctx.shape) || 'st', melee = (g.reach_th || 'ประชิด') === 'ประชิด', dot = g.role === 'dot' || (g.dot && !g.damage);
    const tx = tgt ? tgt.x : p.x + p.face * 200, tz = tgt ? tgt.z : p.z, r = SHAPE_R[shape];
    const c = Object.assign({ x: p.x, z: p.z, tx, tz, target: tgt, self: melee, r: dot ? r || 170 : r }, o);
    if (!melee && !dot && PROJ.test(shape)) c.travel = G.clamp((Math.abs(tx - p.x) - 40) / SHOT, 0.06, 0.6);
    if (dot) c.dur = Math.max(2, g.duration_s || 4);
    if (shape === 'chain' && tgt) {
      const pts = [], hit = new Set(); let cur = tgt;
      for (let i = 0; i < 3 && cur; i++) { hit.add(cur.id); pts.push([cur.x, cur.z]); const q = cur; cur = G.nearestEnemy(W, q.x, q.z, 260, e => !hit.has(e.id)); }
      c.pts = pts;
    }
    G.Vfx.cast(W, g, c);
  };

  // minion gems: a spirit per gem orbits the hero and strikes the nearest enemy once a second
  G.updateHelpers = (W, dt) => {
    const p = W.player;
    for (const h of W.helpers) {
      h.a += dt * 2; h.t -= dt;
      h.x = p.x + Math.cos(h.a) * 70; h.z = p.z + Math.sin(h.a) * 30; h.y = 95 + Math.sin(h.a * 2) * 10;
      if (h.t <= 0) {
        const e = G.nearestEnemy(W, h.x, h.z, 420);
        h.t = 1.0;
        if (e) {
          const dmg = p.st.dps * fracOf(p.st, h.gem.name) * 1.0;
          G.bolt(W, [[h.x, h.z, h.y], [e.x, e.z, e.h * 0.5]], G.elCol(h.gem.element), 0.18);
          G.hitEnemy(W, e, dmg, { el: h.gem.element, gem: h.gem.name });
        }
      }
    }
  };

  // ------------------------------------------------------------------ one use of a gem: its shape and effect
  G.useGem = (W, p, g, tgt, dmg, isMain) => {
    if (p.dead) return;
    G.fxMute = !!(G.Vfx && G.Vfx.ok);              // the gem's own effect replaces the simple shapes below
    try { gemHit(W, p, g, tgt, dmg, isMain); } finally { G.fxMute = false; }
  };
  const gemHit = (W, p, g, tgt, dmg, isMain) => {
    const el = g.element && g.element !== '-' ? g.element.split('/')[0] : 'กายภาพ';
    const col = G.elCol(el);
    const shape = (g.ctx && g.ctx.shape) || 'st';
    const cc = (g.cc || []).join('+') || null;
    const reachK = g.reach_th || 'ประชิด';
    const melee = reachK === 'ประชิด';
    const f = p.face;
    const hx = p.x + f * 40, hz = p.z;
    const tx = tgt ? tgt.x : p.x + f * 200, tz = tgt ? tgt.z : p.z;
    const ang = Math.atan2((tz - p.z) * 1.6, tx - p.x);
    const o = { el, cc, fromX: p.x, gem: g.name };
    const hitAll = list => { let n = 0; for (const e of list) { G.hitEnemy(W, e, dmg, o); n++; } return n; };
    const dot = g.role === 'dot' || (g.dot && !g.damage);
    if (dot) {                                          // a lasting field at the target: same total spread over its time
      const dur = Math.max(2, g.duration_s || 4), r = SHAPE_R[shape] || 170;
      const ticks = dur / 0.5;
      G.addZone(W, { team: 'p', x: tx, z: tz, r, life: dur, tick: 0.5, dmg: dmg / ticks * 1.0, el, col, cc: null, gem: g.name, vfx: G.fxMute });
      G.ring(W, tx, tz, r, col, 0.4, 8);
      return;
    }
    switch (shape) {
      case 'cleave': {
        const list = G.enemiesIn(W, e => G.inCone(e, p.x, p.z, f > 0 ? 0 : Math.PI, 170, 1.1));
        G.slashArc(W, p.x, p.z, 70, f, 150, col, 0.2);
        hitAll(list); break;
      }
      case 'circle_s': case 'circle_m': case 'circle_l': {
        const r = SHAPE_R[shape];
        const cx = melee ? p.x : tx, cz = melee ? p.z : tz;
        G.ring(W, cx, cz, r, col, 0.35, 10); G.burst(W, cx, cz, 20, col, 14, 240);
        hitAll(G.enemiesIn(W, e => G.inCircle(e, cx, cz, r)));
        if (shape === 'circle_l') G.shake(W, 6);
        break;
      }
      case 'line': {
        const len = melee ? 420 : 620;
        G.beam(W, p.x + f * 20, p.z, 70, ang, len, 60, col, 0.28);
        hitAll(G.enemiesIn(W, e => G.inLine(e, p.x, p.z, ang, len, 70))); break;
      }
      case 'cone': {
        G.fx(W, { kind: 'cone', x: p.x, z: p.z, ang, len: 300, half: 0.55, col, life: 0.3 });
        hitAll(G.enemiesIn(W, e => G.inCone(e, p.x, p.z, ang, 300, 0.55))); break;
      }
      case 'pierce': case 'spread': case 'barrage': case 'return': case 'st': case 'st2': case 'chain': {
        if (melee && (shape === 'st' || shape === 'st2')) {
          const list = tgt ? [tgt] : [];
          G.slashArc(W, p.x, p.z, 72, f, 120, col, 0.16, isMain ? (p.chain % 2 ? 0.3 : -0.2) : 0);
          if (shape === 'st2' && tgt) for (const e of G.enemiesIn(W, e => e !== tgt && G.inCircle(e, tgt.x, tgt.z, 110))) G.hitEnemy(W, e, dmg * 0.5, o);
          hitAll(list);
          if (tgt) G.burst(W, tgt.x, tgt.z, tgt.h * 0.5, col, 5, 160, 0.3);
          break;
        }
        if (shape === 'chain') {
          let cur = tgt, from = [hx, hz, 80], hit = new Set();
          const pts = [from];
          for (let i = 0; i < 4 && cur; i++) {
            hit.add(cur.id); pts.push([cur.x, cur.z, cur.h * 0.5]);
            G.hitEnemy(W, cur, dmg * (i ? 0.8 : 1), o);
            const c0 = cur; cur = G.nearestEnemy(W, c0.x, c0.z, 260, e => !hit.has(e.id));
          }
          G.bolt(W, pts, col, 0.22); break;
        }
        const vis = G.fxMute, n = shape === 'spread' ? 5 : shape === 'barrage' ? 4 : 1;
        for (let i = 0; i < n; i++) {
          const a = shape === 'spread' ? ang + (i - 2) * 0.16 : ang;
          const delay = shape === 'barrage' ? i * 0.09 : 0;
          const spawn = () => G.addProj(W, { team: 'p', x: hx, z: hz, y: 80, vx: Math.cos(a) * 820, vz: Math.sin(a) * 820 / 1.6, r: 26, life: 0.9,
            dmg: shape === 'barrage' ? dmg / 2 : dmg, el, col, cc, kind: 'orb', gem: g.name, pierce: shape === 'pierce' ? 99 : shape === 'return' ? 99 : 0,
            returnAt: shape === 'return' ? 0.42 : 0, homing: shape === 'st' || shape === 'st2' ? 7 : 0, target: tgt, vfx: vis });
          if (delay) G.later(W, delay, () => { if (!W.over) spawn(); }); else spawn();
        }
        break;
      }
      default: {
        if (tgt) { G.hitEnemy(W, tgt, dmg, o); G.burst(W, tgt.x, tgt.z, tgt.h * 0.5, col, 6, 160); }
      }
    }
  };

  // ------------------------------------------------------------------ the player gets hit
  G.hurtPlayer = (W, raw, o) => {
    const p = W.player; o = o || {};
    if (!p || p.dead || W.over) return;
    if (p.iframe > 0 && !o.dot) { if (!o.dot) G.floatText(W, p.x, p.z, p.h, 'หลบ!', '#bff', 16); return; }
    const mL = W.monLevel || p.pl.level;
    if (o.dodgeable && W.rng() < G.dodgeChance(p.st, mL)) { G.floatText(W, p.x, p.z, p.h, 'หลบ', '#bff', 15); return; }
    let d;
    if (o.lethal) d = p.maxHp * 1.3 * G.takenMult(p.st, mL, o.magic, o.el) / G.takenMult(p.st, mL, false);
    else d = raw * G.takenMult(p.st, mL, o.magic, o.el);
    if (p.pl.sin === 'หยิ่งผยอง') { const empty = Math.max(0, 6 - p.st.cfg.gems.length); d *= 1 - 0.03 * Math.min(3, empty); }
    p.hp -= d; p.lastHurt = W.t; p.flash = 0.1; G.sfx('hurt', 0.12);
    W.dmgTaken = (W.dmgTaken || 0) + d;
    W.nums.push({ x: p.x, z: p.z, y: p.h * 0.85, t: 0, life: 0.7, text: '-' + G.fmt(d), col: '#ff5a5a', size: o.lethal ? 26 : 17, vy: 60 });
    if (o.status) G.playerStatus(W, o.status);
    // the gold toad's shots knock gold out of your pockets (it waits on the ground a moment, pick it back up)
    if (o.from && o.from.name === 'คางคกมือปืนทองคำ' && p.pl.gold > 0) {
      const g = Math.max(1, Math.round(p.pl.gold * 0.01)); p.pl.gold -= g; W.goldGained -= g;
      for (let i = 0; i < 3; i++) W.loot.push({ x: p.x + (W.rng() - 0.5) * 160, z: G.clamp(p.z + (W.rng() - 0.5) * 90, 5, G.VIEW.band - 5), t: -1.6, gold: Math.max(1, Math.round(g / 3)) });
      G.floatText(W, p.x, p.z, p.h + 26, '-' + g + ' ทอง', '#ffd23a', 15);
    }
    if (o.push && o.pushFrom) { const dir = Math.sign(p.x - o.pushFrom.x) || -p.face; p.x += dir * 90; }
    if (d > p.maxHp * 0.12) { G.shake(W, 7); if (p.busy <= 0 && p.dodgeT <= 0) { p.anim.playFit('hurt', 0.35, { fade: 0.04 }); p.busy = 0.3; } }
    if (p.hp <= 0) {
      p.hp = 0; p.dead = true;
      p.anim.playFit('hurt', 0.5, {});
      W.over = { win: false, reason: 'ตาย' }; G.sfx('lose');
    }
    if (p.pl.sin === 'โทสะ' && W.rng() < 0.15 && (W.t - (p.lastRetaliate || -9)) > 1) {      // wrath power: strike back
      p.lastRetaliate = W.t;
      const tgt = G.nearestEnemy(W, p.x, p.z, 300);
      if (tgt) G.useGem(W, p, p.mainGem, tgt, mainDmg(p), true);
    }
  };
  G.playerStatus = (W, s) => {
    const p = W.player;
    if (/ช้าลง/.test(s)) p.slow = Math.max(p.slow, 2);
    if (/มึน/.test(s)) p.stun = Math.max(p.stun, 0.5);
    if (/คำสาป/.test(s)) p.curse = Math.max(p.curse, 6);
    if (/ใบ้/.test(s)) p.silence = Math.max(p.silence, 1.5);
    if (/ตรึง/.test(s)) p.root = Math.max(p.root, 1.5);
    if (/หลับ/.test(s)) p.sleep = Math.max(p.sleep, 3);
    if (/แช่แข็ง/.test(s)) p.stun = Math.max(p.stun, 1);
    G.floatText(W, p.x, p.z, p.h + 30, s, '#ffb0ff', 14);
  };

  // sin powers that work on hits and kills (the rest are inside the engine's numbers)
  G.onPlayerHit = (W, e, d) => {
    const p = W.player; if (!p || p.dead) return;
    p.lastDealt = W.t;
    if (p.sleep > 0) p.sleep = 0;
  };
  G.onKill = (W, e) => {
    const p = W.player; if (!p || p.dead) return;
    const kh = p.st.def.kill_heal || 0;
    if (kh > 0) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * kh);
  };
})();
