// 54_monsters.js — monsters from design/monsters: numbers by level (planner engine), behaviour by role, their skills
// with red ground warnings, elite modifiers and the seven bosses' own mechanics (simplified where marked).
// Each monster fights e.tg: the hero or one of the shadow clones (chosen in 55_allies.js).
'use strict';
(function () {
  const PX = 100;                             // screen height of a monster whose look size is 1.0
  const MON_BY = new Map(G.MON.monsters.map(m => [m.name, m]));
  const PLAN_BY = new Map(G.D.monsters.map(m => [m.name, m]));
  G.monInfo = name => MON_BY.get(name);
  const MAGIC_ROLES = new Set(G.D.survival.MAGIC_ROLES);
  G.ACTION_HP = 1.0;

  G.spawnMon = (W, name, L, o) => {
    o = o || {};
    const m = MON_BY.get(name) || o.mon, pm = PLAN_BY.get(name) || PLAN_BY.get(o.as || '') || null;
    const base = pm ? G.monAt(pm, L, W.dif) : { hp: 100, hit: 5 };
    // the action game keeps less uptime than the balance tools' 60 s fight (moving, dodging warnings): big
    // monsters get G.ACTION_HP of their design HP so a boss takes ~60-90 s like the design's 45-75 s
    if (!o.minion && (o.kind || (m && m.kind)) !== 'normal') base.hp *= G.ACTION_HP;
    const kind = o.kind || (m ? m.kind : 'normal');
    const rel = G.lookHeight(o.look || name) * (o.size || 1) * (kind === 'boss' ? 1.4 : kind === 'miniboss' ? 1.15 : 1);
    const e = G.addEnt(W, {
      team: 'm', name: o.label || name, look: o.look || name, mon: m, pm, kind, L,
      x: o.x, z: o.z, r: 14 + 20 * rel, h: PX * rel, px: PX * rel,
      hp: base.hp * (o.hpMult || 1), maxHp: base.hp * (o.hpMult || 1), hit: base.hit * (o.dmgMult || 1),
      speed: 150 * ((m && m.speed) || 1), interval: (m && m.interval) || 1.6, melee: m ? m.melee !== false : true,
      role: m ? m.role : 'ทั่วไป', element: m ? m.element : 'กายภาพ', atkT: 0.6 + W.rng() * 0.8, frame: W.rng() * 8,
      skills: (m ? m.skills : []).map(s => Object.assign({}, s, { cdT: (s.cd || 0) * (0.35 + W.rng() * 0.5) })),
      state: 'idle', wake: m && m.note && m.note.indexOf('หลับอยู่') >= 0 ? 300 : 0, boss: kind === 'boss', heavy: kind === 'boss' || kind === 'miniboss' || rel > 1.3,
      mods: [], ttl: o.ttl || 0, minion: !!o.minion, xp: o.minion ? 0 : G.xpFor(kind, L), gold: !o.minion,
    });
    e.magic = MAGIC_ROLES.has(e.role);
    if (kind === 'boss') { W.boss = e; e.enrageAt = 180; e.bossInfo = G.MON.bosses[name] || {}; }
    if (o.elite) G.makeElite(W, e, o.elite);
    if (o.tint) e.tint = o.tint;
    if (o.rigHero) e.rigHero = true;
    return e;
  };

  // ------------------------------------------------------------------ elite modifiers (monsters.json elite_mods)
  G.makeElite = (W, e, n) => {
    const pool = G.MON.elite_mods.filter(m => m.key !== 'waller').slice();
    for (let i = 0; i < n && pool.length; i++) {
      const m = pool.splice(Math.floor(W.rng() * pool.length), 1)[0];
      e.mods.push(m.key);
      if (m.key === 'tough') { e.hp *= 1.5; e.maxHp *= 1.5; }
      if (m.key === 'swift') { e.speed *= 1.4; e.interval /= 1.4; e.dodge = 0.25; }
      if (m.key === 'berserk') e.hit *= 1.5;
    }
    e.eliteNames = e.mods.map(k => (G.MON.elite_mods.find(m => m.key === k) || {}).name);
  };

  // ------------------------------------------------------------------ death
  G.killEnemy = (W, e, o) => {
    if (e.dead) return;
    e.dead = true; e.deadT = 0; e.hp = 0;
    W.kills += e.minion ? 0 : 1; G.sfx('kill', 0.06); if (!e.minion) G.pitKill(W, e);
    if (e.kind !== 'normal') W.hitstop = Math.max(W.hitstop, e.boss ? 0.25 : 0.1);
    G.burst(W, e.x, e.z, e.h * 0.5, '#fff4d8', 10, 220);
    G.onKill(W, e);
    if (e.xp) G.gainXp(W, e.xp);
    if (e.gold) G.dropGold(W, e);
    if (!e.minion) G.rollLoot(W, e);
    if (e.mods.includes('molten')) G.addWarn(W, { shape: 'circle', x: e.x, z: e.z, r: 150, tele: 1.5, dmg: e.hit * 4, magic: true, el: 'ไฟ', col: '#ff7a2a' });
    // split: two small ones for 6 s (HP 25%, damage 50%)
    if (e.skills.some(s => s.key === 'split') && !e.small) {
      for (const s of [-1, 1]) {
        const k = G.spawnMon(W, e.look, e.L, { x: e.x + s * 25, z: G.clamp(e.z + s * 12, 5, G.VIEW.band - 5), minion: true, hpMult: 0.25, dmgMult: 0.5, size: 0.6, kind: 'normal' });
        k.small = true; k.ttl = 6; k.xp = Math.round(e.xp * 0.2);
      }
    }
    if (e.kind === 'boss') G.bossDown(W, e);
    if (e.onDeath) e.onDeath(W, e);
  };

  // ------------------------------------------------------------------ behaviour
  G.updateMonsters = (W, dt) => {
    const p = W.player;
    for (const e of W.ents) {
      if (e.team !== 'm') continue;
      e.flash = Math.max(0, e.flash - dt);
      if (e.dead) { e.deadT += dt; continue; }
      if (e.ttl) { e.ttl -= dt; if (e.ttl <= 0) { e.dead = true; e.deadT = 0; G.burst(W, e.x, e.z, e.h * 0.4, '#ddd', 6, 120); continue; } }
      G.tickStatus(e, dt);
      if (e.immune) e.immune = Math.max(0, e.immune - dt);
      e.frame = (e.frame + dt * 8 * (e.moving ? 1.2 : 0.6)) % 8;
      if (e.kx) { const step = e.kx * dt * 6; e.x += step; e.kx -= step; if (Math.abs(e.kx) < 2) e.kx = 0; }
      e.x = G.clamp(e.x, 30, W.length - 30);
      if (e.windup > 0) { e.windup -= dt; if (e.windup <= 0 && e.onWind) { const f = e.onWind; e.onWind = null; f(); } continue; }
      if (e.st.stun > 0 || e.st.freeze > 0 || e.sleeping > 0) { if (e.sleeping) e.sleeping -= dt; e.moving = false; continue; }
      if (!p || p.dead) { e.moving = false; continue; }
      const tg = G.monTarget(W, e, dt); if (!tg) { e.moving = false; continue; }       // nobody in sight (the hero is hidden)
      const d = G.dd(e.x, e.z, tg.x, tg.z);
      if (e.wake && d > e.wake && !e.hurtOnce) { e.moving = false; continue; }
      if (e.lastHit) e.hurtOnce = true;
      if (e.boss) G.bossThink(W, e, dt, G.dd(e.x, e.z, p.x, p.z));
      e.atkT -= dt * G.slowOf(e);
      // skills first
      let used = false;
      for (const sk of e.skills) {
        if (!sk.cd || used) continue;
        sk.cdT -= dt;
        if (sk.cdT <= 0 && d < 700 && !(e.st.silence > 0)) { sk.cdT = sk.cd * (e.cdMult || 1); if (G.monSkill(W, e, sk, d)) used = true; }
      }
      if (used) continue;
      G.monMove(W, e, dt, d);
      G.monAttack(W, e, d);
      if (e.mods.length) G.eliteTick(W, e, dt, d);
    }
    W.ents = W.ents.filter(e => !(e.dead && e.team === 'm' && e.deadT > 0.6));
  };

  const keepOut = 26;
  G.monMove = (W, e, dt, d) => {
    const p = e.tg || W.player;
    let tx = p.x, tz = p.z, want = e.r + p.r * 0.6 + 18;
    if (e.role === 'ยิงไกล' || (!e.melee && e.role !== 'ระเบิด')) want = 330;
    if (e.role === 'สนับสนุน') want = 260;
    if (e.role === 'บิน') { want = e.swoopBack > 0 ? 260 : e.r + 30; e.swoopBack = Math.max(0, (e.swoopBack || 0) - dt); }
    let mx = 0, mz = 0;
    if (d > want + 10) { mx = tx - e.x; mz = (tz - e.z) * 1.6; }
    else if (d < want - 60 && want > 200) { mx = e.x - tx; mz = (e.z - tz) * 1.6; }
    // spread out a little from other monsters
    for (const o of W.ents) {
      if (o === e || o.team !== 'm' || o.dead) continue;
      const dx = e.x - o.x, dz = (e.z - o.z) * 1.6, dd = Math.hypot(dx, dz), min = e.r + o.r - 6;
      if (dd < min && dd > 0.01) { mx += dx / dd * keepOut * 3; mz += dz / dd * keepOut * 3; }
    }
    const n = Math.hypot(mx, mz);
    e.moving = n > 1;
    if (!e.moving || e.st.root > 0) return;
    const sp = e.speed * G.slowOf(e) * (e.sprint || 1);
    e.x += mx / n * sp * dt; e.z += mz / n * sp * dt / 1.6;
    e.z = G.clamp(e.z, 6, G.VIEW.band - 6); e.x = G.clamp(e.x, 30, W.length - 30);
    if (Math.abs(p.x - e.x) > 6) e.face = Math.sign(p.x - e.x);
  };

  G.monAttack = (W, e, d) => {
    const p = e.tg || W.player;
    if (e.atkT > 0) return;
    if (e.role === 'ระเบิด') {
      if (d < e.r + 70) {
        // the fuse: a red circle that the hero can step out of, then the bomber blows itself up
        e.atkT = 99; e.windup = 0.75; e.flash = 0.75;
        const bomb = e.skills.find(s => s.key === 'bomb');
        G.addWarn(W, { shape: 'circle', x: e.x, z: e.z, r: 115, tele: 0.75, dmg: e.hit * ((bomb && bomb.dmg) || 2), col: '#ffa040', src: e });
        e.onWind = () => { if (e.dead) return; G.burst(W, e.x, e.z, 20, '#ffb050', 16, 260); G.shake(W, 5); e.xp = Math.round(e.xp * 0.5); G.killEnemy(W, e); };
      }
      return;
    }
    if (e.role === 'บิน' && d < e.r + 60) {
      e.atkT = e.interval; e.swoopBack = 1.4; e.windup = 0.25;
      e.onWind = () => { if (!e.dead && G.dd(e.x, e.z, p.x, p.z) < e.r + 80) G.hurt(W, p, e.hit, { dodgeable: true, magic: e.magic, el: e.element, from: e }); };
      return;
    }
    const ranged = e.role === 'ยิงไกล' || !e.melee || e.role === 'สนับสนุน';
    if (ranged && d < 560) {
      e.atkT = e.interval; e.windup = 0.35; e.flash = 0.1;
      e.onWind = () => {
        if (e.dead) return;
        const a = Math.atan2((p.z - e.z) * 1.6, p.x - e.x), sp = 360;
        G.addProj(W, { team: 'm', x: e.x + e.face * e.r, z: e.z, y: e.h * 0.55, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp / 1.6, r: 16, life: 2.2, dmg: e.hit,
          magic: e.magic, el: e.element, col: G.elCol(e.element), kind: 'mon', src: e });
      };
      return;
    }
    if (!ranged && (e.boss || e.kind === 'miniboss') && d < e.r + p.r * 0.6 + 60) {
      // big monsters swing with a short warning in front (design: a boss's basic attack lands ~60% of the time)
      e.atkT = e.interval; e.face = Math.sign(p.x - e.x) || e.face;
      const ang = Math.atan2((p.z - e.z) * 1.6, p.x - e.x);
      G.addWarn(W, { shape: 'cone', x: e.x, z: e.z, ang, len: e.r + 150, half: 0.85, tele: 0.5, dmg: e.hit, magic: e.magic, el: e.element, src: e, col: '#ff7a5a', dodgeable: true });
      e.windup = 0.5; e.lunge = 0.5;
      return;
    }
    if (!ranged && d < e.r + p.r * 0.6 + 34) {
      e.atkT = e.interval; e.windup = 0.32; e.lunge = 0.32;
      e.onWind = () => {
        if (e.dead) return;
        if (G.dd(e.x, e.z, p.x, p.z) < e.r + p.r * 0.6 + 52) {
          G.hurt(W, p, e.hit, { dodgeable: true, magic: e.magic, el: e.element, from: e, status: e.mon && e.mon.status && W.rng() < 0.2 && e.kind === 'normal' ? e.mon.status : null });
          if (e.mods.includes('vampiric')) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.01);
          if (e.mods.includes('cursed') && p.hero && W.rng() < 0.25) G.playerStatus(W, 'คำสาป');
        }
      };
    }
  };

  // ------------------------------------------------------------------ monster skills (monsters.json "skills")
  const SIZE = { 'วงเล็ก': 120, 'วงกลาง': 200, 'วงใหญ่': 300 };
  G.monSkill = (W, e, sk, d) => {
    const p = e.tg || W.player, hit = e.hit * (sk.dmg || 1);
    const tele = Math.max(0.35, sk.tele || 0.6);
    const col = sk.type === 'magic' ? '#c070ff' : '#ff5040';
    const base = { dmg: hit, magic: sk.type === 'magic', el: e.element, status: sk.status, src: e, col };
    const face = () => { e.face = Math.sign(p.x - e.x) || e.face; };
    switch (sk.key) {
      case 'split': case 'hollow': return false;
      case 'charge': {
        if (d > 520) return false; face();
        const ang = Math.atan2((p.z - e.z) * 1.6, p.x - e.x), len = Math.min(520, d + 80);
        G.addWarn(W, Object.assign({}, base, { shape: 'line', x: e.x, z: e.z, ang, len, wid: e.r * 2 + 30, tele, push: true,
          onFire: () => { e.x += Math.cos(ang) * len * 0.95; e.z = G.clamp(e.z + Math.sin(ang) * len * 0.95 / 1.6, 6, G.VIEW.band - 6); G.burst(W, e.x, e.z, 20, '#e8d0a0', 10, 200); } }));
        e.windup = tele; return true;
      }
      case 'slam': case 'whirl': {
        if (d > 260) return false;
        const r = sk.key === 'whirl' ? 170 : SIZE[sk.area] || 150;
        G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: e.x, z: e.z, r, tele, dmg: sk.key === 'whirl' ? hit * 1.5 : hit, shake: 6 }));
        e.windup = tele; return true;
      }
      case 'swoop': {
        if (d > 420) return false; face();
        e.windup = tele; e.onWind = () => { e.x = p.x - e.face * 30; e.z = p.z; if (!p.dead && p.iframe <= 0) G.hurt(W, p, hit, { dodgeable: true, el: e.element, from: e }); e.swoopBack = 1.5; };
        return true;
      }
      case 'curse': case 'ink': case 'screech': {
        if (d > 520) return false;
        const st = sk.key === 'ink' ? 'ใบ้' : sk.key === 'screech' ? 'ใบ้' : 'คำสาป';
        G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: p.x, z: p.z, r: 70, tele, status: st, col: '#c070ff' }));
        return true;
      }
      case 'poison_pool': case 'spores': {
        if (d > 600) return false;
        const r = 160, dur = sk.key === 'spores' ? 4 : 5, tx = p.x, tz = p.z;
        G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: tx, z: tz, r, tele, dmg: 0, col: '#9fe05a',
          onFire: () => G.addZone(W, { team: 'm', x: tx, z: tz, r, life: dur, tick: 1, dmg: hit, el: 'พิษ', status: sk.status, col: sk.key === 'spores' ? '#c8e070' : '#8fd04a' }) }));
        return true;
      }
      case 'burrow': {
        if (d > 650) return false;
        e.hidden = true;
        const tx = p.x, tz = p.z;
        G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: tx, z: tz, r: 110, tele: Math.max(0.9, sk.tele), shake: 5,
          onFire: () => { e.hidden = false; e.x = tx; e.z = tz; G.burst(W, tx, tz, 10, '#a8805a', 14, 240); } }));
        return true;
      }
      case 'fire_trail': {
        e.sprint = 1.6; G.later(W, 4, () => { e.sprint = 1; });
        for (let i = 0; i < 8; i++) G.later(W, i * 0.5, () => { if (!e.dead) G.addZone(W, { team: 'm', x: e.x, z: e.z, r: 60, life: 4, tick: 0.5, dmg: hit * 0.5, el: 'ไฟ', status: 'เผา', col: '#ff7a2a' }); });
        return false;
      }
      case 'shield': {
        e.taken = 0.5; e.shieldUp = true;
        G.later(W, 3, () => { e.taken = 1; e.shieldUp = false; if (!e.dead) G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: e.x, z: e.z, r: 130, tele: 0.25, shake: 4 })); });
        return false;
      }
      case 'summon': {
        const sw = G.MON.monsters.find(m => m.dungeon === W.dungeon && m.role === 'ฝูง') || G.MON.monsters.find(m => m.dungeon === W.dungeon && m.kind === 'normal');
        for (let i = 0; i < 2; i++) { const k = G.spawnMon(W, sw.name, e.L, { x: e.x + (W.rng() - 0.5) * 120, z: G.clamp(e.z + (W.rng() - 0.5) * 80, 5, G.VIEW.band - 5), minion: true }); k.ttl = 12; }
        G.ring(W, e.x, e.z, 90, '#c8a0ff', 0.4, 6);
        return false;
      }
      case 'wave': case 'fan': {
        if (d > 600) return false; face();
        const ang0 = Math.atan2((p.z - e.z) * 1.6, p.x - e.x), n = sk.key === 'fan' ? 3 : 1;
        e.windup = tele;
        e.onWind = () => { for (let i = 0; i < n; i++) { const a = ang0 + (i - (n - 1) / 2) * 0.22; G.addProj(W, { team: 'm', x: e.x, z: e.z, y: 40, vx: Math.cos(a) * 420, vz: Math.sin(a) * 420 / 1.6, r: sk.key === 'wave' ? 34 : 18, life: 1.6, dmg: hit, magic: base.magic, el: e.element, col: G.elCol(e.element), kind: sk.key === 'wave' ? 'wave' : 'mon', status: sk.status, src: e }); } };
        return true;
      }
      case 'thread': {
        if (d > 600) return false;
        G.addWarn(W, Object.assign({}, base, { shape: 'line', x: e.x, z: e.z, ang: Math.atan2((p.z - e.z) * 1.6, p.x - e.x), len: d + 40, wid: 40, tele, dmg: hit * 0.6,
          onFire: (W2, w) => { if (G.unitInWarn(w, p)) { p.x += (e.x - p.x) * 0.6; p.z += (e.z - p.z) * 0.6; } } }));
        return true;
      }
      case 'jump': {
        if (d > 500) return false;
        const tx = p.x, tz = p.z;
        G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: tx, z: tz, r: 130, tele, shake: 6, onFire: () => { e.x = tx; e.z = tz; } }));
        e.windup = tele; return true;
      }
      case 'heal': {
        const hurt = G.enemiesIn(W, o => o !== e && o.hp < o.maxHp * 0.8 && G.dd(o.x, o.z, e.x, e.z) < 400)[0];
        if (!hurt) return false;
        hurt.hp = Math.min(hurt.maxHp, hurt.hp + hurt.maxHp * 0.15);
        G.bolt(W, [[e.x, e.z, e.h * 0.6], [hurt.x, hurt.z, hurt.h * 0.6]], '#8aff9a', 0.3); G.floatText(W, hurt.x, hurt.z, hurt.h, '+ฟื้น', '#8aff9a', 14);
        return false;
      }
      case 'meteor': {
        if (d > 700) return false;
        for (let i = 0; i < 3; i++) G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: p.x + (W.rng() - 0.5) * 220, z: G.clamp(p.z + (W.rng() - 0.5) * 120, 5, G.VIEW.band - 5), r: 90, tele: tele + i * 0.25, col: '#ffe680', shake: 3 }));
        return true;
      }
      case 'bomb': return false;
      default: return false;
    }
  };

  G.eliteTick = (W, e, dt, d) => {
    const p = e.tg || W.player;
    e.eT = (e.eT || 0) + dt;
    const every = (k, s, fn) => { const key = 'm_' + k; e[key] = (e[key] || 0) + dt; if (e[key] >= s) { e[key] = 0; fn(); } };
    if (e.mods.includes('molten')) every('molten', 0.5, () => G.addZone(W, { team: 'm', x: e.x, z: e.z, r: 50, life: 3, tick: 0.5, dmg: e.hit * 0.2, el: 'ไฟ', col: '#ff7a2a' }));
    if (e.mods.includes('frozen')) every('frozen', 6, () => { for (let i = 0; i < 3; i++) G.addWarn(W, { shape: 'circle', x: p.x + (W.rng() - 0.5) * 240, z: G.clamp(p.z + (W.rng() - 0.5) * 140, 5, G.VIEW.band - 5), r: 75, tele: 1.5, dmg: e.hit * 1.5, magic: true, el: 'น้ำ', status: 'แช่แข็ง', col: '#7ad0ff' }); });
    if (e.mods.includes('summoner')) every('summoner', 10, () => G.monSkill(W, e, { key: 'summon' }, d));
    if (e.mods.includes('shielded')) every('shielded', 10, () => { e.immune = 2; });
    if (e.mods.includes('vortex')) every('vortex', 8, () => { p.x += (e.x - p.x) * 0.4; p.z += (e.z - p.z) * 0.4; G.ring(W, e.x, e.z, 200, '#a070ff', 0.5, 8); });
    if (e.mods.includes('regen') && W.t - (e.lastHit || 0) > 2) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.03 * dt);
    if (e.mods.includes('mortar')) every('mortar', 4, () => G.addWarn(W, { shape: 'circle', x: p.x, z: p.z, r: 80, tele: 1, dmg: e.hit * 1.5, col: '#ffa040', shake: 3 }));
    if (e.mods.includes('shock') && !e.shockHook) {
      e.shockHook = true;
      e.onHurt = (W2, me) => { if (W.rng() < 0.3) for (let i = 0; i < 3; i++) { const a = W.rng() * G.TAU; G.addProj(W, { team: 'm', x: me.x, z: me.z, y: 40, vx: Math.cos(a) * 300, vz: Math.sin(a) * 300 / 1.6, r: 12, life: 1.2, dmg: me.hit * 0.8, magic: true, el: 'ลม', col: '#c8f0ff', kind: 'spark' }); } };
    }
  };

  // ------------------------------------------------------------------ bosses
  G.bossThink = (W, e, dt, d) => {
    const p = W.player, hpF = e.hp / e.maxHp;
    e.fightT = (e.fightT || 0) + dt;
    // phases: cooldowns shorten as HP drops (design: BOSSES[...].phases, simplified)
    e.cdMult = hpF < 0.25 ? 0.65 : hpF < 0.6 ? 0.8 : 1;
    if (e.fightT > e.enrageAt) { const over = e.fightT - e.enrageAt; e.hit = e.baseHit * (1.5 + 0.25 * Math.floor(over / 30)); if (!e.enraged) { e.enraged = true; G.floatText(W, e.x, e.z, e.h + 20, 'คลั่ง!', '#ff4040', 24); } }
    if (!e.baseHit) e.baseHit = e.hit;
    const name = e.name;
    const every = (k, s, fn) => { const key = 'b_' + k; e[key] = (e[key] == null ? s * 0.5 : e[key]) + dt; if (e[key] >= s) { e[key] = 0; fn(); } };
    if (name === 'หมีนายอำเภอหลับใหล') {
      // drowsy aura: slows the player 5% every 2 s inside 600 (max 40%), fades 10%/s outside; sleeps every 30 s
      e.aura = e.aura || 0;
      if (d < 600) every('aura', hpF < 0.25 ? 1 : 2, () => { e.aura = Math.min(0.4, e.aura + 0.05); }); else e.aura = Math.max(0, e.aura - 0.1 * dt);
      W.slowAura = e.aura;
      every('nap', 30, () => { e.sleeping = 4; e.taken = 1.5; G.floatText(W, e.x, e.z, e.h + 10, 'Zzz', '#c8e0ff', 26); G.later(W, 4, () => { e.taken = 1; }); });
      if (hpF < 0.6) every('cubs', 25, () => { for (const s of [-1, 1]) G.spawnMon(W, 'หมีรองนายอำเภอ', e.L, { as: 'หุ่นไล่กาคาวบอย', x: e.x + s * 120, z: G.clamp(e.z + s * 40, 5, G.VIEW.band - 5), minion: true, kind: 'normal', hpMult: 0.35, dmgMult: 0.6 }); });
    } else if (name === 'หมูป่ายักษ์ตะกละ') {
      every('piglets', hpF < 0.5 ? 15 : 20, () => {
        for (let i = 0; i < 4; i++) {
          const pig = G.spawnMon(W, 'ลูกหมูป่า', e.L, { as: 'ทากพิษตะกละ', x: e.x + (i - 1.5) * 70, z: G.clamp(e.z + (W.rng() - 0.5) * 100, 5, G.VIEW.band - 5), minion: true, kind: 'normal' });
          pig.xp = G.xpFor('normal', e.L);
          G.later(W, 12, () => { if (!pig.dead && !e.dead) { pig.dead = true; pig.deadT = 0; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.04); e.hit *= 1.1; e.baseHit = (e.baseHit || e.hit) * 1.1; G.floatText(W, e.x, e.z, e.h, 'งับ! +4%', '#ff9a6a', 20); } });
        }
      });
    } else if (name === 'จิ้งจอกนักร้องในหมอก') {
      // the charm song (its skill) pulls; here: while singing, the pull is on
      if (e.singing > 0) { e.singing -= dt; p.pull = { x: e.x, z: e.z, v: 150 }; if (d < e.r + 40) { G.hurtPlayer(W, e.hit * 5, { magic: true, el: 'น้ำ' }); e.singing = 0; } if (e.singing <= 0) p.pull = null; }
    } else if (name === 'อัศวินงูเชิดหุ่น') {
      // copies the player's latest skill now and then (its "ลอกสกิล")
    }
  };

  // boss skills by the area in the data (monsters.json bosses' skills)
  const bossSkill = (W, e, sk, d) => {
    const p = e.tg || W.player, hit = e.hit * (sk.dmg || 1), tele = sk.tele || 1;
    const base = { dmg: hit, magic: sk.type === 'magic', el: e.element, src: e, col: '#ff4a3a' };
    const ang = Math.atan2((p.z - e.z) * 1.6, p.x - e.x);
    e.face = Math.sign(p.x - e.x) || e.face;
    const a = sk.area || '';
    const statusOf = t => /หลับ/.test(t) ? 'หลับ' : /มึน/.test(t) ? 'มึน' : /ช้าลง/.test(t) ? 'ช้าลง' : /ตรึง/.test(t) ? 'ตรึง' : /พิษ/.test(t) ? 'พิษ' : null;
    const st = statusOf(sk.text || '');
    if (sk.lethal) {
      // death moves: hide in the safe spots (bell shadows / behind the rock pillars)
      const safe = [];
      const n = a.indexOf('ระฆัง') >= 0 ? 4 : 3;
      for (let i = 0; i < n; i++) safe.push({ x: G.clamp(W.cam.x + 160 + i * (G.VIEW.w - 320) / (n - 1), 80, W.length - 80), z: 60 + (i % 2) * 150, r: 70 });
      W.safeSpots = safe;
      // one bell shadow is real (design: 1 in 4): one of the two nearest the hero, so it can be reached in time
      const near2 = safe.slice().sort((A, B) => G.dd(A.x, A.z, p.x, p.z) - G.dd(B.x, B.z, p.x, p.z)).slice(0, 2);
      const real = a.indexOf('ระฆัง') >= 0 ? [near2[Math.floor(W.rng() * 2)]] : safe;
      G.addWarn(W, Object.assign({}, base, { shape: 'room', safe: real, tele: Math.max(2.2, tele) + 0.6, dmg: hit, lethal: true, col: '#ff2a2a', shake: 14,
        onFire: () => { W.safeSpots = null; } }));
      G.floatText(W, e.x, e.z, e.h + 30, sk.name + '!', '#ff4040', 26);
      e.windup = Math.max(2.2, tele) + 0.6;
      return true;
    }
    if (/กากบาท/.test(a)) {
      for (const k of [0.6, -0.6]) G.addWarn(W, Object.assign({}, base, { shape: 'line', x: p.x - Math.cos(k) * 400, z: p.z - Math.sin(k) * 400 / 1.6, ang: k, len: 800, wid: 70, tele }));
      e.windup = tele; return true;
    }
    if (/เส้นยาว/.test(a)) {
      const n = /3 เส้น/.test(a) ? 3 : 1;
      for (let i = 0; i < n; i++) G.addWarn(W, Object.assign({}, base, { shape: 'line', x: e.x, z: e.z, ang: ang + (i - (n - 1) / 2) * 0.3, len: 760, wid: 80, tele, status: st, push: true,
        onFire: n === 1 && /พุ่ง/.test(sk.name + (sk.card || '')) ? () => { e.x = G.clamp(e.x + Math.cos(ang) * 600, 60, W.length - 60); e.z = G.clamp(e.z + Math.sin(ang) * 600 / 1.6, 6, G.VIEW.band - 6); if (/ทางไฟ/.test(sk.text)) for (let k = 0; k < 6; k++) G.addZone(W, { team: 'm', x: e.x - Math.cos(ang) * k * 100, z: e.z - Math.sin(ang) * k * 100 / 1.6, r: 60, life: 4, tick: 0.5, dmg: e.hit * 0.3, el: 'ไฟ', col: '#ff7a2a' }); } : null }));
      e.windup = tele; return true;
    }
    if (/กรวย/.test(a)) {
      G.addWarn(W, Object.assign({}, base, { shape: 'cone', x: e.x, z: e.z, ang, len: 460, half: 0.75, tele, status: st }));
      e.windup = tele; return true;
    }
    if (/พัด|นัด/.test(a)) {
      const n = /12/.test(a) ? 12 : /3/.test(a) ? 3 : 5;
      e.windup = tele;
      e.onWind = () => { for (let i = 0; i < n; i++) G.later(W, n > 6 ? i * 0.22 : 0, () => { if (e.dead) return; const aa = ang + (n > 6 ? Math.sin(i) * 0.4 : (i - (n - 1) / 2) * 0.18); G.addProj(W, { team: 'm', x: e.x, z: e.z, y: e.h * 0.5, vx: Math.cos(aa) * 520, vz: Math.sin(aa) * 520 / 1.6, r: 16, life: 1.6, dmg: n > 6 ? hit * 0.33 : hit, el: e.element, col: '#ffd24a', kind: 'mon', src: e }); }); };
      return true;
    }
    if (/ทั้งห้อง/.test(a)) {          // the fox's charm song
      e.singing = 3; G.floatText(W, e.x, e.z, e.h + 20, '♪ ' + sk.name, '#ffb0e0', 22);
      return false;
    }
    if (/หุ่น/.test(a)) {
      for (let i = 0; i < 5; i++) { const k = G.spawnMon(W, 'หุ่นอัศวินไร้หน้า', e.L, { x: p.x + Math.cos(i / 5 * G.TAU) * 220, z: G.clamp(p.z + Math.sin(i / 5 * G.TAU) * 100, 5, G.VIEW.band - 5), minion: true, hpMult: 0.3, dmgMult: 0.4 }); k.ttl = 8; }
      return false;
    }
    if (/รูปเดียวกับ/.test(a)) {
      const g = W.player.lastSkill;
      G.floatText(W, e.x, e.z, e.h + 20, 'ลอก: ' + (g ? g.name : 'ฟัน'), '#c8a0ff', 20);
      G.addWarn(W, Object.assign({}, base, { shape: g && /line/.test(g.ctx && g.ctx.shape) ? 'line' : 'circle', x: g && /line/.test(g.ctx && g.ctx.shape) ? e.x : p.x, z: p.z, r: 170, ang, len: 700, wid: 80, tele, magic: true }));
      e.windup = tele; return true;
    }
    // circles: one or several (3 / 4 / 5 spots), "บ่อพิษ" leaves pools
    let n = 1;
    const m = a.match(/(\d+)\s*(วง|จุด)/); if (m) n = +m[1];
    const r = /เล็ก/.test(a) ? 100 : /ใหญ่/.test(a) ? 300 : 190;
    for (let i = 0; i < n; i++) {
      const cx = i === 0 && /วงกลาง$|วงกลาง \+/.test(a) ? e.x : p.x + (n > 1 ? (W.rng() - 0.5) * 360 : 0);
      const cz = i === 0 && /วงกลาง$|วงกลาง \+/.test(a) ? e.z : G.clamp(p.z + (n > 1 ? (W.rng() - 0.5) * 180 : 0), 5, G.VIEW.band - 5);
      G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: cx, z: cz, r: n > 1 ? Math.min(r, 120) : r, tele: tele + (n > 1 ? i * 0.12 : 0), status: st, shake: 6,
        onFire: /บ่อพิษ/.test(a) ? () => G.addZone(W, { team: 'm', x: cx, z: cz, r: 110, life: 8, tick: 1, dmg: e.hit, el: 'พิษ', status: 'พิษ', col: '#8fd04a' }) : null }));
    }
    if (/ลาวาพุ่ง/.test(a)) for (let i = 0; i < 4; i++) G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: p.x + (W.rng() - 0.5) * 420, z: G.clamp(p.z + (W.rng() - 0.5) * 200, 5, G.VIEW.band - 5), r: 90, tele: tele + 0.5 + i * 0.2, col: '#ff7a2a' }));
    e.windup = tele; return true;
  };
  const baseSkill = G.monSkill;
  G.monSkill = (W, e, sk, d) => (e.boss && String(sk.key).startsWith('boss:')) ? bossSkill(W, e, sk, d) : baseSkill(W, e, sk, d);

  G.bossDown = (W, e) => {
    W.slowAura = 0; if (W.player) W.player.pull = null;
    G.shake(W, 16);
    for (let i = 0; i < 4; i++) G.later(W, i * 0.15, () => G.burst(W, e.x + (W.rng() - 0.5) * 80, e.z, e.h * 0.5, '#ffe9a8', 20, 320, 0.8));
    W.bossDead = true; G.sfx('win');
  };
})();
