// 52_player.js — the hero in a fight: moving, dodging, the automatic main attack, the skill gems on the chakra bar and
// the auto-player's choice of skill.
// Damage per use = (the gem's share of the build's single-target DPS) x (the time the use covers), so a player who
// keeps attacking deals the same DPS the planner shows; area skills hit everything inside, as in the design.
// Skills without damage (buffs, shields, heals, curses) are in 53_support.js, shadow clones in 55_allies.js.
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

  // skills the hero casts: everything in the slots but the main attack and the auras
  // two gems need things this prototype does not have yet (traps that lie and wait, a puppet that stands on the field)
  G.NO_USE = new Set(['จุดระเบิดกับดัก', 'สลับร่างหุ่น']);
  G.castable = g => !!g && !['spam', 'channel', 'aura'].includes(g.role) && !G.NO_USE.has(g.name);
  // skills that move the hero: dash through, leap onto, step behind, kick away; d = how far, safe = untouchable meanwhile
  const MOVES = {
    'พุ่งใบไม้': { how: 'dash', d: 300, safe: true }, 'ชักดาบแสงจันทร์': { how: 'dash', d: 300, safe: true }, 'ร่างวิญญาณ': { how: 'dash', d: 350, safe: true }, 'ก้าวลม': { how: 'dash', d: 300 },
    'จู่โจมพุ่งทะลวง': { how: 'dash', d: 400, push: true }, 'มังกรทะยาน': { how: 'leap', d: 400 }, 'กระโดดทุบธรณี': { how: 'leap', d: 400 }, 'ก้าวเงา': { how: 'behind', d: 330 }, 'ถีบถอย': { how: 'back', d: 250, push: true },
  };
  G.rxOf = (p, g) => (g.rx && g.rx.length ? g.rx : p && g === p.mainGem && p.imbue ? [p.imbue] : []);

  G.makePlayer = (W, pl, st, anim) => {
    const p = {
      team: 'p', hero: true, x: 160, z: G.VIEW.band * 0.55, r: 26, h: 150, face: 1,
      pl, st, anim, atkT: 0, chain: 0, busy: 0, dodgeT: 0, dodgeCd: 0, iframe: 0, lastHurt: -99, cds: {}, auto: true,
      slow: 0, curse: 0, silence: 0, stun: 0, root: 0, sleep: 0, pull: null, gcd: 0, aiT: 0, buffs: [], shields: [], first: null,
    };
    W.player = p; W.stat = G.newStat(); W.helpers = []; W.allies = [];
    G.setupFight(W, p, st);
    p.hp = p.maxHp; p.ch = p.num.usable;
    p.auras.forEach((g, i) => G.later(W, 0.4 + i * 0.6, () => { if (!p.dead && !W.over) G.gemVfx(W, p, g, G.nearestEnemy(W, p.x, p.z, 420), { scale: 0.9 }); }));
    return p;
  };
  // also after a level-up: the build may have changed
  G.setupFight = (W, p, st) => {
    p.st = st; p.num = G.liveNumbers(p.pl, st); p.dps = p.num.dps; p.maxHp = p.num.def.max_hp;
    p.skills = st.cfg.gems.map(n => G.GEM.get(n)).filter(Boolean);
    p.mainGem = G.GEM.get(st.main) || p.skills[0];
    p.auras = p.skills.filter(g => g.role === 'aura');
    p.actives = p.skills.filter(g => g !== p.mainGem && G.castable(g)).slice(0, 5);
    p.cdSkills = p.actives.filter(g => g.damage || g.dot);
    p.imbue = p.skills.some(g => g.name === 'ใส่ธาตุดาบ') ? 'ไฟ' : null;
    for (const g of p.actives) if (p.cds[g.name] == null) p.cds[g.name] = 0.25 + W.rng() * 0.6;
    p.hasClones = p.skills.some(g => g.s.clones);
    G.tickSupport(W, p, 0);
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
    return p.dps * f * G.mainInterval(p);
  };
  G.periodOf = (p, g) => p.num.kit[g.name].cd;
  // skills the sheet leaves out of its rotation (dashes, hard control) have no share: their own % beside the main skill's
  const pctOf = (g, L) => { if (!g || !g.damage) return 0; const lv = Math.max(1, G.E.gemLevelAt(g, L)); return (g.damage.L1 + (g.damage.L20 - g.damage.L1) * (lv - 1) / 19) * (g.hits || 1) * (g.power === 'MATK' ? 0.5 : 1); };
  const ownDmg = (p, g) => { const m = p.mainGem, v = pctOf(m, p.pl.level); return g.damage ? (v > 0 ? p.dps * fracOf(p.st, m.name) * (m.time_s || 1) * pctOf(g, p.pl.level) / v : p.dps * 0.35) : 0; };
  const skillDmg = (p, g) => { const f = fracOf(p.st, g.name); return f > 0 ? p.dps * f * G.periodOf(p, g) : ownDmg(p, g); };
  G.skillDmg = skillDmg;
  // the first blow out of hiding
  const firstBlow = (W, p) => { const f = p.first; if (!f || f.until < W.t) return 1; p.first = null; G.breakStealth(p); return f.m; };

  // ------------------------------------------------------------------ input -> movement
  G.updatePlayer = (W, dt, inp) => {
    const p = W.player; if (!p || p.dead) return;
    for (const k of ['slow', 'curse', 'silence', 'stun', 'root', 'sleep', 'iframe', 'dodgeCd', 'gcd']) p[k] = Math.max(0, p[k] - dt);
    for (const k in p.cds) p.cds[k] = Math.max(0, p.cds[k] - dt);
    G.tickSupport(W, p, dt);
    p.atkT = Math.max(0, p.atkT - dt);
    if (p.vanish > 0) { p.vanish -= dt; if (p.vanish <= 0) { G.fx(W, { kind: 'puff', x: p.x, z: p.z, life: 0.45 }); G.sfx('puff', 0.1); } }
    p.busy = Math.max(0, p.busy - dt);
    // out of combat regen (GDD 2: 4 s without a hit -> 5% HP per s) and the build's own sustain
    const P = G.P;
    if (W.t - p.lastHurt > P.ooc_after) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * P.ooc_regen * dt);
    // healing from hits (leech, heal on hit): the design's rate per second while you keep hitting (max 3%/s)
    if (W.t - (p.lastDealt || -9) < 0.6) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * Math.min(0.045, G.E.onhitPs(p.num.def, 3) + p.leechX) * dt);
    const heal = (p.num.def.regen || 0) + (p.num.def.heal || 0);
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
    let speed = BASE_SPEED * p.st.move * p.moveK * (p.slow > 0 ? 0.7 : 1) * (1 - (W.slowAura || 0));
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
    // bodies do not overlap: the hero is pushed out of big monsters (but a dash goes right through)
    if (!(p.dodgeT > 0 && p.through)) for (const e of W.ents) {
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
    const k1 = firstBlow(W, p);
    G.later(W, at, () => {
      if (p.dead || W.over) return;
      const t2 = tgt && !tgt.dead ? tgt : G.nearestEnemy(W, p.x, p.z, reach + 40);
      G.sfx('swing'); G.gainChakra(p, G.NINJA.chakra.main_attack_per_s * iv);
      G.useGem(W, p, g, t2, dmg * k1, true);
      if (t2) auraProcs(W, p, t2, iv);
      for (const b of p.buffs) if (b.wave && t2) { G.ring(W, t2.x, t2.z, 120, '#d8a058', 0.25, 7); for (const e of G.enemiesIn(W, e => G.inCircle(e, t2.x, t2.z, 120))) G.hitEnemy(W, e, dmg * b.wave / Math.max(0.5, g.use || 1), { el: 'ดิน', gem: b.name, noCrit: true }); }
    });
  };
  // auras that throw something while you attack (orbs, sparks): every second swing, twice the share
  const auraProcs = (W, p, tgt, iv) => {
    for (const g of p.num.procs) {
      p.procT = p.procT || {}; const q = p.procT[g.name] = (p.procT[g.name] || 0) + iv; if (q < 1) continue; p.procT[g.name] = 0;
      const dmg = p.dps * fracOf(p.st, g.name) * q, el = (g.element || '').split('/')[0], rx = G.rxOf(p, g)[0], a = Math.atan2((tgt.z - p.z) * 1.6, tgt.x - p.x);
      G.addProj(W, { team: 'p', x: p.x, z: p.z, y: 120, vx: Math.cos(a) * 640, vz: Math.sin(a) * 640 / 1.6, r: 24, life: 0.9, dmg, el, rx, col: G.RX_COL[rx] || G.elCol(el), kind: 'orb', gem: g.name, homing: 9, target: tgt });
    }
  };

  // ------------------------------------------------------------------ casting: chakra, cooldown, one skill at a time
  const reachOf = g => MOVES[g.name] ? MOVES[g.name].d : (REACH[g.reach_th] || 300) + (SHAPE_R[g.ctx && g.ctx.shape] || 0) * 0.5;
  G.reachOf = reachOf;
  G.cast = (W, p, g, tgt, manual) => {
    if (p.cds[g.name] > 0 || p.gcd > 0 || p.silence > 0) return false;
    if (g.s.sp.includes('needs_minion') && !W.helpers.length && !W.allies.some(a => !a.dead)) { if (manual) G.floatText(W, p.x, p.z, p.h + 18, 'ต้องมีมินเนียนก่อน', '#ffb0a0', 16); return false; }
    if (!G.payFor(W, p, g)) { if (manual) { G.floatText(W, p.x, p.z, p.h + 18, 'จักระไม่พอ', '#7ac8ff', 16); p.chFlash = W.t; } return false; }
    p.cds[g.name] = G.periodOf(p, g); p.gcd = 0.35; if (p.hold) delete p.hold[g.name];
    if (tgt) p.face = Math.sign(tgt.x - p.x) || p.face;
    if (W.stat) W.stat.casts[g.name] = (W.stat.casts[g.name] || 0) + 1;
    G.log(W, 'cast', 'ใช้ ' + g.name + (G.costOf(p, g) > 0.5 ? ' จักระ −' + Math.round(G.costOf(p, g)) : ''));
    const support = G.isSupport(g), summon = g.role === 'summon', at = support || summon ? 0.12 : castAnim(W, p, g);
    const dmg = support || summon ? 0 : skillDmg(p, g) * firstBlow(W, p);
    if (!summon || !g.s.clones) G.gemVfx(W, p, g, tgt, { lead: at });
    G.later(W, at, () => {
      if (p.dead || W.over) return;
      if (summon) G.summon(W, p, g);
      else if (support) G.castSupport(W, p, g, tgt && !tgt.dead ? tgt : G.nearestEnemy(W, p.x, p.z, 700));
      else G.useGem(W, p, g, tgt && !tgt.dead ? tgt : G.nearestEnemy(W, p.x, p.z, 1e9), dmg, false);
    });
    p.lastSkill = g; G.sfx(support ? 'buff' : 'skill', 0.1);
    if (g.ult) { W.hitstop = Math.max(W.hitstop, 0.12); W.dimT = 1.35; G.shake(W, 6); if (G.banner) G.banner(g.name, '', 'ult'); }
    else G.floatText(W, p.x, p.z, p.h + 18, g.name, manual ? '#ffe9a8' : '#e8dcff', 14);
    return true;
  };
  const castAnim = (W, p, g) => {
    p.castN = (p.castN || 0) + 1; p.busy = Math.max(p.busy, 0.35);
    const mv = p.castN % 2 ? 'attack3' : 'attack2', inf = p.anim.info(mv);
    p.anim.playFit(mv, 0.42, { fade: 0.05 });
    return inf.hits.length ? inf.hits[0] / inf.dur * 0.42 : 0.2;
  };
  G.playerSkills = (W, p, inp) => {
    if (p.dodgeT > 0) return;
    if (inp.skill != null && inp.skill >= 0) {
      const g = p.actives[inp.skill]; inp.skill = -1;
      if (g) {
        const c = G.wantCast(W, p, g, true);
        if (p.cds[g.name] > 0 && p.cds[g.name] < 0.4) p.queued = { g, until: W.t + 0.4 };      // pressed a moment early
        else if (!(p.cds[g.name] > 0)) { if (p.gcd > 0) p.queued = { g, until: W.t + 0.4 }; else G.cast(W, p, g, c.tgt || G.nearestEnemy(W, p.x, p.z, 1e9), true); }
      }
    }
    if (p.queued) { const q = p.queued; if (W.t > q.until) p.queued = null; else if (p.gcd <= 0 && !(p.cds[q.g.name] > 0)) { p.queued = null; G.cast(W, p, q.g, G.wantCast(W, p, q.g, true).tgt || G.nearestEnemy(W, p.x, p.z, 1e9), true); } }
    p.aiT -= W.dt || 1 / 60;
    if (!p.auto || p.gcd > 0 || p.silence > 0 || p.aiT > 0) return;
    p.aiT = 0.1; G.autoCast(W, p);
  };

  // ------------------------------------------------------------------ the auto-player: how much is this skill worth now?
  // about 90 = needed now, 60 = good, 40 = fine, 0 = not now. Reasons follow the ninja document's list (13).
  const count = (W, x, z, r) => { let n = 0; for (const e of W.ents) if (e.team === 'm' && !e.dead && !e.hidden && G.inCircle(e, x, z, r)) n++; return n; };
  const weight = e => (e.boss || e.trainer ? 1e4 : e.kind === 'miniboss' ? 1e3 : e.kind === 'elite' ? 1e2 : 1) + e.hp / Math.max(1, e.maxHp);
  G.wantCast = (W, p, g, manual) => {
    const reach = reachOf(g), list = G.enemiesIn(W, e => G.dd(p.x, p.z, e.x, e.z) - e.r <= reach), hpF = p.hp / p.maxHp, sh = g.ctx && g.ctx.shape, sp = g.s.sp, rx = G.rxOf(p, g)[0];
    const near = list.length, big = list.slice().sort((a, b) => weight(b) - weight(a))[0] || null, isBig = !!big && (big.kind !== 'normal' || !!big.trainer);
    let tgt = G.nearestEnemy(W, p.x, p.z, manual ? 1e9 : reach), s = 0; const slot = p.actives.indexOf(g);
    const clones = W.allies.filter(a => a.clone && !a.dead), k = p.num.kit[g.name];
    if (g.role === 'summon') {
      if (g.s.clones) s = clones.length ? 0 : near || G.nearestEnemy(W, p.x, p.z, 620) ? 80 : 0;
      else { const h = W.helpers.find(h => h.gem === g); s = !h || h.until - W.t < 0.6 ? 74 : 0; }
    } else if (G.isSupport(g)) {
      const f = k.fx, on = p.buffs.some(b => b.name === g.name) || p.shields.some(q => q.name === g.name), threat = near >= 3 || isBig;
      if (g.role === 'heal') s = hpF < 0.55 ? 96 : hpF < 0.75 ? 62 : 0;
      else if (g.role === 'shield') s = on || !near ? 0 : hpF < 0.45 ? 94 : g.name === 'ปีกแสงคุ้มกาย' ? 0 : hpF < 0.8 || threat ? 59 : 0;
      else if (g.role === 'buff') s = on || !near ? 0 : f['ฟื้น HP %'] && hpF < 0.7 ? 90 : f['ดาเมจครั้งแรกจากเงา %'] ? (hpF < 0.5 ? 85 : 38) : threat ? 66 : 42;
      else if (g.role === 'curse') { tgt = big || tgt; s = !tgt || (tgt.curses && tgt.curses[g.name] && tgt.curses[g.name].until > W.t + 0.5) ? 0 : isBig && G.winding(W, tgt) ? 86 : isBig ? 68 : tgt.hp / p.dps > 2.5 ? 50 : 24;
        // a seal waits up to 2.5 s for a boss to start a move, then cuts it
        if (s === 68 && tgt.boss && (g.ccv || []).some(c => c[0] === 'ใบ้') && W.t - (tgt.cutT || -99) > 12) { const h = p.hold = p.hold || {}; if (h[g.name] == null) h[g.name] = W.t; if (W.t - h[g.name] < 2.5) s = 0; } }
      else if (g.role === 'control') s = !near ? 0 : hpF < 0.7 && near >= 2 ? 70 : near >= 4 ? 52 : 0;
      else if (g.role === 'util') s = f['ฟื้น SP % ทันที'] ? (p.ch < p.num.usable * 0.45 && near ? 78 : 0) : f['ฟื้นด้วย HP %'] ? (!on && isBig ? 57 : 0) : 0;
      else if (g.role === 'move') s = 0;
      if (g.name === 'กำแพงศิลา' && !on && near) { const q = G.enemiesIn(W, e => G.inCircle(e, p.x, p.z, 190)).filter(e => G.wouldReact(e, 'ดิน')).length; if (q) s = Math.max(s, 60 + q * 4); }
    } else {
      if (!tgt && !manual) return { s: 0, tgt: null };
      const area = /circle|cone|cleave|line|pierce|spread|barrage|chain/.test(sh || ''), melee = g.reach_th === 'ประชิด', r = SHAPE_R[sh] || 150;
      if (area && !melee && list.length > 1) { let bn = 0; for (const e of list) { const n = count(W, e.x, e.z, r); if (n > bn) { bn = n; tgt = e; } } }
      if (rx && list.length) { const q = list.filter(e => G.wouldReact(e, rx)).sort((a, b) => weight(b) - weight(a))[0]; if (q) tgt = q; }
      if (sp.includes('sunder') || g.ult) tgt = big || tgt;
      s = 50 - slot;
      if (tgt) {
        const n = area ? count(W, melee && /circle/.test(sh) ? p.x : tgt.x, melee && /circle/.test(sh) ? p.z : tgt.z, r) : 1;
        s += Math.min(16, (n - 1) * 4);
        if (rx && G.wouldReact(tgt, rx)) s += 26;
        else if (rx === 'น้ำ' && p.mainGem && G.rxOf(p, p.mainGem)[0] === 'สายฟ้า' && !(tgt.el && tgt.el['น้ำ'])) s += 14;
        if (melee && /circle/.test(sh) && !n && !manual) s = 0;
        // the auto-player never dashes into a red warning
        if (MOVES[g.name] && !manual) { const q = landing(p, MOVES[g.name], tgt); if (W.warns.some(w => !w.fired && G.unitInWarn(w, { x: q.x, z: q.z, r: p.r }))) s = 0; }
        const hard = (g.ccv || []).find(c => G.CC_KEY[c[0]] && c[2] >= 1);
        if (g.role === 'control' && hard) s = G.resists(W, tgt, hard[0]) || tgt.st.stun > 0.3 || tgt.st.freeze > 0.3 ? 0 : 44 + n * 5 + (G.winding(W, tgt) ? 24 : 0);
        if (g.ult) { const low = tgt.hp / tgt.maxHp < 0.35; s = isBig ? (low ? 97 : tgt.hp / p.dps > 6 ? 83 : 40) : near >= 5 && p.ch >= p.num.usable * 0.97 ? 58 : 0; }
        if (sp.includes('clone_boom')) { const old = clones.some(a => a.life < 2.4 || a.hp < a.maxHp * 0.35), grown = clones.some(a => W.t - a.born > 3.5); s = clones.length ? (old || (grown && count(W, tgt.x, tgt.z, 220) >= 5) ? 76 : 0) : p.hasClones && p.cds['แยกเงาร่าง'] < 3 ? 0 : 45; }
        if (sp.includes('clone_sync')) s = clones.length ? 63 : p.hasClones && p.cds['แยกเงาร่าง'] < 2.5 ? 0 : 47;
        if (sp.includes('needs_minion') && !W.helpers.length && !clones.length) s = 0;
      }
    }
    return { s, tgt };
  };
  G.autoCast = (W, p) => {
    let best = null, save = 0;
    for (const g of p.actives) {
      const wait = p.cds[g.name]; if (wait > (g.ult ? 5 : 0)) continue;
      const c = G.wantCast(W, p, g); if (c.s <= 0) continue;
      const cost = G.costOf(p, g);
      if (wait > 0 || p.ch < cost) { if (c.s >= 80) save = Math.max(save, cost); continue; }   // worth waiting for
      if (!best || c.s > best.s) best = { s: c.s, g, tgt: c.tgt, cost };
    }
    if (!best || (save && best.s < 80 && p.ch - best.cost < save - 22)) return;
    G.cast(W, p, best.g, best.tgt, false);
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

  // summons without a body of their own yet: a spirit per gem orbits the hero and strikes the nearest enemy once a second
  G.summon = (W, p, g) => {
    if (g.s.clones) { G.spawnClones(W, p, g); return; }
    W.helpers = W.helpers.filter(h => h.gem !== g);
    W.helpers.push({ gem: g, a: W.helpers.length * 2.1, t: 0.4, until: W.t + (g.duration_s || 60) });
  };
  G.updateHelpers = (W, dt) => {
    const p = W.player;
    W.helpers = W.helpers.filter(h => h.until > W.t);
    for (const h of W.helpers) {
      h.a += dt * 2; h.t -= dt;
      h.x = p.x + Math.cos(h.a) * 70; h.z = p.z + Math.sin(h.a) * 30; h.y = 95 + Math.sin(h.a * 2) * 10;
      if (h.t <= 0) {
        const e = G.nearestEnemy(W, h.x, h.z, 420);
        h.t = 1.0;
        if (e) {
          G.bolt(W, [[h.x, h.z, h.y], [e.x, e.z, e.h * 0.5]], G.elCol(h.gem.element), 0.18);
          G.hitEnemy(W, e, p.dps * fracOf(p.st, h.gem.name), { el: h.gem.element, rx: G.rxOf(p, h.gem)[0], gem: h.gem.name });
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
    const cc = (g.ccv || []).length ? g.ccv : null;
    const reachK = g.reach_th || 'ประชิด';
    const melee = reachK === 'ประชิด';
    const f = p.face;
    const hx = p.x + f * 40, hz = p.z;
    const tx = tgt ? tgt.x : p.x + f * 200, tz = tgt ? tgt.z : p.z;
    const ang = Math.atan2((tz - p.z) * 1.6, tx - p.x);
    const rxs = G.rxOf(p, g); let rxi = 0;
    const o = { el, cc, rx: rxs[0], fromX: p.x, gem: g.name };
    // one blow: the skill's own rules on this target, then what it leaves behind (poison, burning, cracked armour)
    const hit = (e, d, o2) => {
      const r = G.hitEnemy(W, e, d * G.ruleMult(W, p, g, e), o2 || o);
      if (g.dot && !e.dead) (e.dots = e.dots || {})[g.dot.status] = g.dot.duration_s;
      return r;
    };
    const hitAll = list => { let n = 0; for (const e of list) { hit(e, dmg); n++; } return n; };
    if (MOVES[g.name]) { moveHit({ W, p, g, tgt, dmg, o, hit, el, col, r: SHAPE_R[shape] || 130 }, MOVES[g.name]); return; }
    const own = NINJA_DO[g.name];
    if (own) { own({ W, p, g, tgt, dmg, o, hit, el, col, tx, tz, r: SHAPE_R[shape] || 120 }); return; }
    const dot = g.role === 'dot' || (g.dot && !g.damage);
    if (dot) {                                          // a lasting field at the target: same total spread over its time
      const dur = Math.max(2, g.duration_s || 4), r = SHAPE_R[shape] || 170;
      const ticks = dur / 0.5;
      G.addZone(W, { team: 'p', x: tx, z: tz, r, life: dur, tick: 0.5, dmg: dmg / ticks, el, col, rxs, cc: (g.ccv || []).filter(c => c[0] === 'ช้าลง' || c[0] === 'ตาบอด'), gem: g.name, vfx: G.fxMute, mult: e => G.ruleMult(W, p, g, e) });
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
          if (shape === 'st2' && tgt) for (const e of G.enemiesIn(W, e => e !== tgt && G.inCircle(e, tgt.x, tgt.z, 110))) hit(e, dmg * 0.5);
          hitAll(list);
          if (tgt) G.burst(W, tgt.x, tgt.z, tgt.h * 0.5, col, 5, 160, 0.3);
          break;
        }
        if (shape === 'chain') {
          let cur = tgt, from = [hx, hz, 80], seen = new Set();
          const pts = [from];
          for (let i = 0; i < 4 && cur; i++) {
            seen.add(cur.id); pts.push([cur.x, cur.z, cur.h * 0.5]);
            hit(cur, dmg * (i ? 0.8 : 1));
            const c0 = cur; cur = G.nearestEnemy(W, c0.x, c0.z, 260, e => !seen.has(e.id));
          }
          G.bolt(W, pts, col, 0.22); break;
        }
        const vis = G.fxMute, n = shape === 'spread' ? 5 : shape === 'barrage' ? 4 : 1;
        for (let i = 0; i < n; i++) {
          const a = shape === 'spread' ? ang + (i - 2) * 0.16 : ang;
          const delay = shape === 'barrage' ? i * 0.09 : 0;
          const spawn = () => G.addProj(W, { team: 'p', x: hx, z: hz, y: 80, vx: Math.cos(a) * 820, vz: Math.sin(a) * 820 / 1.6, r: 26, life: 0.9,
            dmg: shape === 'barrage' ? dmg / 2 : dmg, el, col, kind: 'orb', gem: g.name, onHit: (W2, pr, e) => hit(e, pr.dmg, Object.assign({}, o, { fromX: pr.x })), pierce: shape === 'pierce' ? 99 : shape === 'return' ? 99 : 0,
            returnAt: shape === 'return' ? 0.42 : 0, homing: shape === 'st' || shape === 'st2' ? 7 : 0, target: tgt, vfx: vis });
          if (delay) G.later(W, delay, () => { if (!W.over) spawn(); }); else spawn();
        }
        break;
      }
      default: {
        if (tgt) { hit(tgt, dmg); G.burst(W, tgt.x, tgt.z, tgt.h * 0.5, col, 6, 160); }
      }
    }
  };

  // ------------------------------------------------------------------ skills that carry the hero somewhere
  const landing = (p, m, t) => {                       // where the hero would end up
    const dx = t ? t.x - p.x : p.face, dz = t ? (t.z - p.z) * 1.6 : 0, a = m.how === 'dash' && t ? Math.atan2(dz, dx) : 0, dir = Math.sign(dx) || p.face;
    let x = p.x, z = p.z, d = m.d;
    if (m.how === 'dash') { x += Math.cos(t ? a : p.face > 0 ? 0 : Math.PI) * d; z += t ? Math.sin(a) * d / 1.6 : 0; }
    else if (m.how === 'back') x -= dir * d;
    else if (t) { d = Math.min(d, Math.hypot(dx, dz)); const k = d / Math.max(1, Math.hypot(dx, dz)); x = m.how === 'behind' ? t.x + dir * (t.r + 48) : p.x + (t.x - p.x) * k - dir * 34; z = p.z + (t.z - p.z) * k; }
    else x += p.face * d * 0.6;
    return { x: G.clamp(x, 40, G.W ? G.W.length - 40 : 1e9), z: G.clamp(z, 8, G.VIEW.band - 8), dir };
  };
  const moveHit = (c, m) => {
    const { W, p, g, tgt, dmg, o, hit } = c, to = landing(p, m, tgt), x0 = p.x, z0 = p.z, dx = to.x - x0, dz = to.z - z0, secs = m.how === 'leap' ? 0.3 : 0.18;
    if (m.how === 'behind') {
      G.burst(W, x0, z0, 60, '#b8a0e0', 10, 160, 0.4); p.x = to.x; p.z = to.z; p.face = -to.dir; p.iframe = Math.max(p.iframe, 0.3); G.burst(W, p.x, p.z, 60, '#b8a0e0', 10, 160, 0.4);
      p.first = { m: 1.6, until: W.t + 5 }; if (tgt) hit(tgt, dmg); return;
    }
    p.dvx = dx / secs; p.dvz = dz / secs; p.dodgeT = secs; p.through = true; p.busy = Math.max(p.busy, secs); if (m.safe) p.iframe = Math.max(p.iframe, secs + 0.12);
    G.later(W, secs, () => { p.through = false; });
    if (m.how === 'leap') {
      p.hop = { t0: W.t, d: secs, h: 90 };
      G.later(W, secs, () => { if (p.dead) return; G.shake(W, 6); G.ring(W, p.x, p.z, c.r, c.col, 0.35, 9); for (const e of G.enemiesIn(W, e => G.inCircle(e, p.x, p.z, c.r))) hit(e, dmg); }); return;
    }
    if (m.how === 'back') { p.face = to.dir; for (const e of G.enemiesIn(W, e => G.inCone(e, x0, z0, to.dir > 0 ? 0 : Math.PI, 300, 0.6))) { hit(e, dmg); G.pushEnemy(e, x0, 1); } return; }
    const len = Math.hypot(dx, dz * 1.6), a = Math.atan2(dz * 1.6, dx);
    for (const e of G.enemiesIn(W, e => G.inLine(e, x0, z0, a, len, 90))) { const k = G.clamp(((e.x - x0) * Math.cos(a) + (e.z - z0) * 1.6 * Math.sin(a)) / Math.max(1, len), 0, 1); G.later(W, k * secs, () => { if (e.dead) return; hit(e, dmg); if (m.push) G.pushEnemy(e, x0, 1); }); }
  };

  // ------------------------------------------------------------------ ninja skills with moves of their own (design/ninja)
  const NINJA_DO = {
    // the wind drags them in, then three kicks
    'เตะพายุหมุน': c => {
      const { W, p } = c;
      for (const e of G.enemiesIn(W, e => !e.heavy && G.inCircle(e, p.x, p.z, 270))) { const d = G.dd(e.x, e.z, p.x, p.z); if (d > 95) { const k = (d - 85) / d; e.kx = (e.kx || 0) + (p.x - e.x) * k; e.z += (p.z - e.z) * k * 0.7; } }
      for (let i = 0; i < 3; i++) G.later(W, i * 0.15, () => { if (p.dead) return; for (const e of G.enemiesIn(W, e => G.inCircle(e, p.x, p.z, c.r))) c.hit(e, c.dmg / 3); });
    },
    'หมัดสะเทือนเกราะ': c => {
      const { W, tgt } = c; if (!tgt) return;
      for (const e of G.enemiesIn(W, e => e !== tgt && G.inCircle(e, tgt.x, tgt.z, 120))) c.hit(e, c.dmg * 0.5);
      G.sunder(W, tgt); c.hit(tgt, c.dmg); G.pushEnemy(tgt, c.p.x, 0.5); G.shake(W, 5);
      G.floatText(W, tgt.x, tgt.z, tgt.h + 10, 'เกราะร้าว', '#ffd9a0', 16);
    },
    'คุกมายา': c => { const { W } = c; for (const e of G.enemiesIn(W, e => G.inCircle(e, c.tx, c.tz, c.r))) c.hit(e, c.dmg, Object.assign({}, c.o, { cut: true })); },
    // a shadow blast at the target; every living clone runs in and blows itself up too
    'เงาระเบิด': c => {
      const { W } = c, B = G.NINJA.clones, list = W.allies.filter(a => a.clone && !a.dead), n = list.length;
      const boom = (x, z, r, d) => { for (const e of G.enemiesIn(W, e => G.inCircle(e, x, z, r))) c.hit(e, d); G.shake(W, 5); G.sfx('boom', 0.1); };
      boom(c.tx, c.tz, c.r, c.dmg);
      list.forEach((a, i) => G.boomClone(W, a, 0.08 + i * 0.09, c.tgt, (x, z) => { if (W.stat) W.stat.clone.boom++; boom(x, z, B.boom_radius, c.dmg * B.boom_per_clone); }));
      if (n) G.floatText(W, c.p.x, c.p.z, c.p.h + 46, 'ร่างแยกระเบิด ×' + n, '#e2c8ff', 22);
    },
    // hero and clones cross the target four times
    'เงาประสาน': c => {
      const { W, p } = c, list = W.allies.filter(a => a.clone && !a.dead), k = 1 + list.length * G.NINJA.clones.sync_per_clone;
      p.iframe = Math.max(p.iframe, 0.75); let t = c.tgt;
      list.forEach(a => G.cloneStrike(W, a, t));
      for (let i = 0; i < 4; i++) G.later(W, i * 0.13, () => {
        if (p.dead) return; if (!t || t.dead) t = G.nearestEnemy(W, p.x, p.z, 420); if (!t) return;
        if (G.afterimage && i % 2 === 0) G.afterimage(W, t, i / 2 + 1);
        for (const e of G.enemiesIn(W, e => e !== t && G.inCircle(e, t.x, t.z, 110))) c.hit(e, c.dmg * k / 8);
        c.hit(t, c.dmg * k / 4);
      });
    },
    // gone into the shadow, eight cuts around the target, twice as strong on the nearly dead; a kill gives chakra back
    'พิฆาตเงา': c => {
      const { W, p } = c; let t = c.tgt, paid = false; const X = G.NINJA.execute;
      p.iframe = Math.max(p.iframe, 1.05); p.vanish = 0.95;
      for (let i = 0; i < 8; i++) G.later(W, i * 0.1, () => {
        if (p.dead) return; if (!t || t.dead) t = G.nearestEnemy(W, p.x, p.z, 520); if (!t) return;
        if (G.afterimage) G.afterimage(W, t, i);
        let killed = false; for (const e of G.enemiesIn(W, e => e === t || G.inCircle(e, t.x, t.z, c.r))) { c.hit(e, c.dmg / 8); if (e.dead && !e.minion) killed = true; }
        if (killed && !paid) { paid = true; G.gainChakra(p, X.refund); G.floatText(W, p.x, p.z, p.h + 34, 'คืนจักระ +' + X.refund, '#7ac8ff', 18); }
        if (i === 7) { G.shake(W, 10); W.hitstop = Math.max(W.hitstop, 0.08); }
      });
    },
  };

  // ------------------------------------------------------------------ the player gets hit
  G.hurtPlayer = (W, raw, o) => {
    const p = W.player; o = o || {};
    if (!p || p.dead || W.over) return;
    if (p.iframe > 0 && !o.dot) { G.floatText(W, p.x, p.z, p.h, 'หลบ!', '#bff', 16); return; }
    raw = G.monHit(W, o.from, raw);
    if (raw <= 0) { G.floatText(W, p.x, p.z, p.h, 'พลาด', '#cfd8ff', 15); if (W.stat) W.stat.dodged++; return; }
    const sub = !o.dot && p.buffs.find(b => b.sub);
    if (sub) { substitute(W, p, sub, o); return; }
    const mL = W.monLevel || p.pl.level;
    if (o.dodgeable && W.rng() < G.dodgeChance({ def: p.num.def }, mL)) { G.floatText(W, p.x, p.z, p.h, 'หลบ', '#bff', 15); return; }
    const taken = G.takenNow(W, p, mL, o.magic, o.el, o.from);
    let d;
    if (o.lethal) d = p.maxHp * 1.3 * taken / G.takenNow(W, p, mL, false);
    else d = raw * taken;
    if (p.pl.sin === 'หยิ่งผยอง') { const empty = Math.max(0, 6 - p.st.cfg.gems.length); d *= 1 - 0.03 * Math.min(3, empty); }
    if (p.num.thorns > 0 && o.from && o.from.st && !o.dot && o.from.melee) G.hitEnemy(W, o.from, raw * p.num.thorns, { el: 'กายภาพ', gem: 'โล่สะท้อน', noCrit: true, dotTick: true });
    const before = d; d = G.absorb(W, d);
    if (o.from && p.shields.some(q => q.chill) && !o.from.boss && o.from.st) G.slow(o.from, 0.3, 2);
    p.lastHurt = W.t;
    if (d <= 0.01) { W.nums.push({ x: p.x, z: p.z, y: p.h * 0.85, t: 0, life: 0.7, text: 'กัน ' + G.fmt(before), col: '#bfe6ff', size: 16, vy: 60 }); G.sfx('hit', 0.1); return; }
    p.hp -= d; p.flash = 0.1; G.sfx('hurt', 0.12);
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
      const rv = p.buffs.find(b => b.revive);
      if (rv) { p.buffs = p.buffs.filter(b => b !== rv); p.hp = p.maxHp * rv.revive; p.iframe = 2; G.floatText(W, p.x, p.z, p.h + 30, 'ฟื้นคืนชีพ!', '#ffe9a8', 26); G.ring(W, p.x, p.z, 180, '#ffe9a8', 0.6, 12); return; }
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
  // body swap: the blow lands on a log, the hero is two hundred pixels away
  const substitute = (W, p, sub, o) => {
    p.buffs = p.buffs.filter(b => b !== sub);
    const x0 = p.x, z0 = p.z, src = o.from || o.pushFrom, dir = src ? Math.sign(p.x - src.x) || -p.face : -p.face;
    p.x = G.clamp(p.x + dir * 200, 40, W.length - 40); if (Math.abs(p.x - x0) < 80) p.x = G.clamp(x0 - dir * 200, 40, W.length - 40);
    p.iframe = Math.max(p.iframe, 0.5); if (src) p.face = Math.sign(src.x - p.x) || p.face;
    G.fx(W, { kind: 'log', x: x0, z: z0, life: 0.9 }); G.burst(W, x0, z0, 60, '#e8e0f0', 16, 200, 0.5); G.burst(W, p.x, p.z, 60, '#e8e0f0', 10, 160, 0.4);
    G.floatText(W, p.x, p.z, p.h + 24, 'สลับร่าง!', '#ffe9a8', 20); G.sfx('dodge'); if (W.stat) W.stat.dodged++; G.log(W, 'sub', 'สลับร่าง หลบการโจมตี');
    G.later(W, 0.45, () => { for (const e of G.enemiesIn(W, e => G.inCircle(e, x0, z0, 130))) { G.pushEnemy(e, x0, 1.2); G.slow(e, 0.3, 2); } G.ring(W, x0, z0, 130, '#ffb050', 0.3, 9); G.burst(W, x0, z0, 30, '#ffb050', 14, 260); G.sfx('boom', 0.1); });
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
    const kh = p.num.def.kill_heal || 0;
    if (kh > 0) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * kh);
  };
})();
