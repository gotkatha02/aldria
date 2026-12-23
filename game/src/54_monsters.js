// 54_monsters.js — monsters from design/monsters on the map: numbers by level (planner engine), walking around walls,
// behaviour by role, their skills with red ground warnings, elite modifiers and the seven bosses with their rooms.
// Each monster fights e.tg: the hero or one of the shadow clones (chosen in 55_allies.js). Pictures: e.view (30_views.js).
'use strict';
(function () {
  const A = G.lib('AldriaMaps', '../maps/src');
  const MON_BY = new Map(G.MON.monsters.map(m => [m.name, m]));
  const PLAN_BY = new Map(G.D.monsters.map(m => [m.name, m]));
  G.monInfo = name => MON_BY.get(name);
  const MAGIC_ROLES = new Set(G.D.survival.MAGIC_ROLES);
  const MOD = new Map(); for (const m of G.MON.elite_mods) { MOD.set(m.key, m); MOD.set(m.name, m); }

  // o: { x, z, kind, elite: how many mods, mods: [names], minion, hpMult, dmgMult, size, look, as, label, m: its record on the map }
  // the maps hold about 500 monsters a floor in packs bigger than the design's, so an ordinary one is a little softer
  const HORDE = 0.7;
  G.spawnMon = (W, name, L, o) => {
    o = o || {};
    const m = MON_BY.get(name) || o.mon, pm = PLAN_BY.get(name) || PLAN_BY.get(o.as || '') || null;
    const base = pm ? G.monAt(pm, L, W.dif) : { hp: 100, hit: 5 };
    if (W.map && !o.minion && (o.kind || (m && m.kind)) === 'normal') base.hp *= HORDE;
    const kind = o.kind || (m ? m.kind : 'normal'), modded = !!(o.elite || (o.mods && o.mods.length)), body = G.bodyOf(o.look || name, o.size, kind === 'elite' || modded);
    const e = G.addEnt(W, {
      team: 'm', name: o.label || name, look: o.look || name, size: o.size || 1, mon: m, pm, kind, L,
      x: o.x, z: o.z, r: body.r, h: body.h,
      hp: base.hp * (o.hpMult || 1), maxHp: base.hp * (o.hpMult || 1), hit: base.hit * (o.dmgMult || 1),
      speed: 150 * ((m && m.speed) || 1), interval: (m && m.interval) || 1.6, melee: m ? m.melee !== false : true,
      role: m ? m.role : 'ทั่วไป', element: m ? m.element : 'กายภาพ', atkT: 0.6 + W.rng() * 0.8,
      skills: (m ? m.skills : []).map(s => Object.assign({}, s, { cdT: (s.cd || 0) * (0.35 + W.rng() * 0.5) })),
      wake: m && m.note && m.note.indexOf('หลับอยู่') >= 0 ? 300 : 0, boss: kind === 'boss', heavy: kind === 'boss' || kind === 'miniboss' || body.r > 42,
      mods: [], ttl: o.ttl || 0, minion: !!o.minion, xp: o.minion ? 0 : G.xpFor(kind, L), gold: !o.minion, wait: o.wait || 0, side: W.rng() < 0.5 ? -1 : 1,
    });
    e.magic = MAGIC_ROLES.has(e.role); G.turn(e, W.rng() * G.TAU);
    if (kind === 'boss') { W.boss = e; e.enrageAt = 180; e.baseHit = e.hit; e.spill = name === 'คางคกมือปืนทองคำ'; }
    if (o.mods || o.elite) G.makeElite(W, e, o.elite || 0, o.mods);
    // its record on the map: the renderer, the minimap and the events of game/maps read it
    if (W.map) { if (o.m) e.m = o.m; else { e.m = { id: 1e6 + e.id, name: G.lookOf(e.look).name, kind, role: e.role, level: L, x: e.x, y: e.z, group: -1 }; W.map.monsters.push(e.m); } e.m.e = e; e.m.dead = false; }
    if (o.m && o.m.view) { e.view = o.m.view; o.m.view = null; }
    if (G.dressMon) G.dressMon(W, e);
    return e;
  };

  // ------------------------------------------------------------------ elite modifiers (monsters.json elite_mods)
  G.makeElite = (W, e, n, names) => {
    const pool = G.MON.elite_mods.slice(), take = (names || []).map(k => MOD.get(k)).filter(Boolean);
    while (take.length < n && pool.length) { const m = pool.splice(Math.floor(W.rng() * pool.length), 1)[0]; if (!take.includes(m)) take.push(m); }
    for (const m of take) {
      e.mods.push(m.key);
      if (m.key === 'tough') { e.hp *= 1.5; e.maxHp *= 1.5; }
      if (m.key === 'swift') { e.speed *= 1.4; e.interval /= 1.4; e.dodge = 0.25; }
      if (m.key === 'berserk') e.hit *= 1.5;
    }
    e.eliteNames = take.map(m => m.name);
  };

  // ------------------------------------------------------------------ death
  G.dropDead = (W, e, quiet) => {            // off the field without a reward (time is up, eaten, the event is over)
    e.dead = true; e.deadT = 0; e.hp = 0; if (e.m) { e.m.dead = true; e.m.e = null; }
    if (e.view) e.view.play('die'); if (!quiet) G.burst(W, e.x, e.z, e.h * 0.4, '#ddd', 6, 120);
  };
  G.killEnemy = (W, e, o) => {
    if (e.dead) return;
    G.dropDead(W, e, true); W.fresh = W.fresh || []; if (e.m) W.fresh.push(e.m);          // events of the map count the dead
    W.kills += e.minion ? 0 : 1; G.sfxAt(W, e.kind === 'normal' ? 'kill' : e.boss ? 'boss_die' : 'kill_big', e); if (!e.minion) G.pitKill(W, e);
    if (e.kind !== 'normal') W.hitstop = Math.max(W.hitstop, e.boss ? 0.25 : 0.1);
    G.burst(W, e.x, e.z, e.h * 0.5, '#fff4d8', e.kind === 'normal' ? 6 : 14, 220);
    G.onKill(W, e); if (!e.minion && !e.decoy) { const d = W.map && W.map.dungeon >= 1 && W.map.dungeon <= 7 ? G.dunInfo(W.map.dungeon) : null; G.tell('kill', { name: e.name, kind: e.kind, sin: d && d.sin, dungeon: d ? d.no : 0, level: e.L, mods: e.mods, event: !!e.event }); }
    if (e.xp) G.gainXp(W, e.xp);
    if (!e.minion) G.rollLoot(W, e);
    if (e.mods.includes('molten')) G.addWarn(W, { shape: 'circle', x: e.x, z: e.z, r: 150, tele: 1.5, dmg: e.hit * 4, magic: true, el: 'ไฟ', col: '#ff7a2a' });
    // split: two small ones for 6 s (HP 25%, damage 50%)
    if (e.skills.some(s => s.key === 'split') && !e.small) {
      for (const s of [-1, 1]) {
        const q = G.freeSpot(W, e.x + s * 26, e.z + s * 12, 14, e);
        const k = G.spawnMon(W, e.look, e.L, { x: q.x, z: q.z, minion: true, hpMult: 0.25, dmgMult: 0.5, size: 0.62, kind: 'normal' });
        k.small = true; k.ttl = 6; k.xp = Math.round(e.xp * 0.2);
      }
    }
    if (e.kind === 'boss' && !e.decoy) G.bossDown(W, e);
    if (e.onDeath) e.onDeath(W, e);
  };

  // ------------------------------------------------------------------ behaviour
  // the picture winds up for exactly as long as the warning lasts, so the blow lands on the frame the game deals it
  const act = (e, skill, tele, o) => { if (!e.view) return; e.view.face(e.dir); try { e.view.play('windup', Object.assign({ skill, dur: Math.max(0.05, tele) }, o)); } catch (x) { e.view.play('windup', { dur: tele }); } };
  const look = (e, p) => G.turn(e, G.angTo(e, p));

  G.updateMonsters = (W, dt) => {
    const p = W.player;
    if (W.turns != null) W.turns = Math.min(TURN_MAX, W.turns + TURNS * (LATE[W.map ? W.map.dungeon : 0] || 1) * dt);
    if (W.map && p && (W.fieldT = (W.fieldT || 0) - dt) <= 0) { W.fieldT = 0.22; W.field = A.distField(W.map, p.x, p.z, { max: 1700 }); }      // one map of walking distances for the whole pack
    for (const e of W.ents) {
      if (e.team !== 'm') continue;
      e.flash = Math.max(0, e.flash - dt);
      if (e.dead) { e.deadT += dt; continue; }
      if (e.wait > 0) { e.wait -= dt; continue; }
      if (e.ttl) { e.ttl -= dt; if (e.ttl <= 0) { G.dropDead(W, e); continue; } }
      if (W.map && (e.losT = (e.losT || 0) - dt) <= 0) { e.losT = 0.12 + (e.id % 5) * 0.02; e.los = !p || G.dd(e.x, e.z, p.x, p.z) < e.r + 60 || G.sees(W, p.x, p.z, e.x, e.z); }
      G.tickStatus(e, dt);
      if (e.immune) e.immune = Math.max(0, e.immune - dt);
      if (e.kx || e.kz) { const k = Math.min(1, dt * 6), sx = (e.kx || 0) * k, sz = (e.kz || 0) * k; G.walk(W, e, sx, sz); e.kx -= sx; e.kz = (e.kz || 0) - sz; if (Math.abs(e.kx) + Math.abs(e.kz) < 3) e.kx = e.kz = 0; }
      if (e.dash) { const d = e.dash; G.walk(W, e, d.vx * dt, d.vz * dt); if ((d.t -= dt) <= 0) { e.dash = null; if (d.end) d.end(); } }
      thinkOne(W, e, dt, p);
      if (e.m) { e.m.x = e.x; e.m.y = e.z; }
    }
    W.ents = W.ents.filter(e => !(e.dead && e.team === 'm' && e.deadT > (e.boss ? 2 : 0.9)));
  };
  function thinkOne(W, e, dt, p) {
    if (e.windup > 0) { e.windup -= dt; if (e.windup <= 0 && e.onWind) { const f = e.onWind; e.onWind = null; f(); } e.moving = false; return; }
    const held = e.st.stun > 0 || e.st.freeze > 0;
    if (held || e.sleeping > 0) { if (e.sleeping) e.sleeping = Math.max(0, e.sleeping - dt); if (held && e.view && e.view.busy) e.view.stop(); e.moving = false; if (e.boss) G.bossThink(W, e, dt, p ? G.dd(e.x, e.z, p.x, p.z) : 1e9, true); return; }
    if (!p || p.dead) { e.moving = false; return; }
    if (e.goal) { runTo(W, e, dt); return; }                                              // an event of the map moves it (the golden one)
    const tg = G.monTarget(W, e, dt); if (!tg) { e.moving = false; return; }              // nobody in sight (the hero is hidden)
    const d = G.dd(e.x, e.z, tg.x, tg.z);
    if (e.wake && d > e.wake && !e.hurtOnce) { e.moving = false; return; }
    if (e.boss) { G.bossThink(W, e, dt, G.dd(e.x, e.z, p.x, p.z)); if (e.windup > 0 || e.dead) return; }
    e.atkT -= dt * G.slowOf(e) * (e.haste || 1);
    for (const sk of e.skills) {                                                           // skills first
      if (!sk.cd) continue;
      sk.cdT -= dt * (e.haste || 1);
      if (sk.cdT <= 0 && d < 720 && !(e.st.silence > 0) && e.los !== false && !(sk.below && e.hp / e.maxHp > sk.below)) { sk.cdT = sk.cd * (e.cdMult || 1); if (G.monSkill(W, e, sk, d)) return; }
    }
    G.monMove(W, e, dt, d);
    G.monAttack(W, e, d);
    if (e.mods.length) G.eliteTick(W, e, dt, d);
  }
  const runTo = (W, e, dt) => { const g = e.goal, dx = g.x - e.x, dz = g.z - e.z, d = Math.hypot(dx, dz); e.moving = d > 6 && g.speed > 0; if (!e.moving) return; G.turn(e, Math.atan2(dz, dx)); const s = Math.min(d, g.speed * G.slowOf(e) * dt); G.walk(W, e, dx / d * s, dz / d * s); };

  G.monMove = (W, e, dt, d) => {
    const p = e.tg || W.player; let want = e.r + p.r * 0.6 + 18;
    const far = e.role === 'ยิงไกล' || (!e.melee && e.role !== 'ระเบิด') || e.role === 'สนับสนุน';
    if (far) want = e.role === 'สนับสนุน' ? 260 : 330;
    if (e.role === 'บิน') { want = e.swoopBack > 0 ? 260 : e.r + 30; e.swoopBack = Math.max(0, (e.swoopBack || 0) - dt); }
    let mx = 0, mz = 0;
    if (d > want + 10 || (far && e.los === false)) {
      // straight when nothing is in between, else along the walking distances to the hero
      const f = W.map && !(e.los !== false && p.hero && d < 420) && W.field ? A.flowDir(W.map, W.field, e.x, e.z) : null;
      if (f) { mx = f.x; mz = f.y; } else { mx = (p.x - e.x) / (d || 1); mz = (p.z - e.z) / (d || 1); }
    } else if (d < want - 60 && want > 200) { mx = (e.x - p.x) / (d || 1); mz = (e.z - p.z) / (d || 1); }
    else if (far && d > 60) { const t = e.side * 0.35; mx = -(p.z - e.z) / d * t; mz = (p.x - e.x) / d * t; }      // shooters drift sideways
    const go = Math.hypot(mx, mz);
    // spread out a little from other monsters
    let sx = 0, sz = 0;
    for (const o of W.ents) {
      if (o === e || o.team !== 'm' || o.dead || o.hidden) continue; const dx = e.x - o.x, dz = e.z - o.z, min = (e.r + o.r) * 0.92;
      if (dx > min || dx < -min || dz > min || dz < -min) continue; const dd = Math.hypot(dx, dz);
      if (dd < min && dd > 0.01) { const k = (min - dd) / min; sx += dx / dd * k; sz += dz / dd * k; }
    }
    e.moving = go > 0.3 && !(e.st.root > 0);
    if (e.st.root > 0) return;
    const sp = e.speed * G.slowOf(e) * (e.sprint || 1), x0 = e.x, z0 = e.z;
    mx = mx * sp + sx * 130; mz = mz * sp + sz * 130; if (!mx && !mz) { look(e, p); return; }
    const hit = G.walk(W, e, mx * dt, mz * dt);
    if (go > 0.3) { if (far && d <= want + 10) look(e, p); else G.turn(e, Math.atan2(mz, mx)); } else look(e, p);
    if (hit && go > 0.3 && Math.hypot(e.x - x0, e.z - z0) < sp * dt * 0.3) { e.side = -e.side; }
  };

  // however many crowd around, ordinary monsters take turns: about as many blows a second as the design gives one full pack
  const TURNS = 4.4, TURN_MAX = 3, LATE = { 5: 0.9, 6: 0.65, 7: 0.85 };      // one blow takes a bigger share of the HP in the late dungeons, so they come slower
  const myTurn = (W, e) => { if (e.kind !== 'normal' || !W.player || e.tg !== W.player) return true; if ((W.turns == null ? TURN_MAX : W.turns) < 1) { e.atkT = 0.1 + W.rng() * 0.3; return false; } W.turns = (W.turns == null ? TURN_MAX : W.turns) - 1; return true; };
  G.monAttack = (W, e, d) => {
    const p = e.tg || W.player, close = e.r + p.r * 0.6;
    if (e.atkT > 0) return;
    if (e.role === 'ระเบิด') {
      if (d < e.r + 70) {
        // the fuse: a red circle that the hero can step out of, then the bomber blows itself up
        e.atkT = 99; e.windup = 0.75; look(e, p); act(e, 'bomb', 0.75);
        const bomb = e.skills.find(s => s.key === 'bomb');
        G.addWarn(W, { shape: 'circle', x: e.x, z: e.z, r: 115, tele: 0.75, dmg: e.hit * ((bomb && bomb.dmg) || 2), col: '#ffa040', src: e });
        e.onWind = () => { if (e.dead) return; G.burst(W, e.x, e.z, 20, '#ffb050', 16, 260); G.shake(W, 5); G.sfxAt(W, 'boom', e); e.xp = Math.round(e.xp * 0.5); G.killEnemy(W, e); };
      }
      return;
    }
    const hurt = () => {
      G.hurt(W, p, e.hit, { dodgeable: true, magic: e.magic, el: e.element, from: e, status: e.mon && e.mon.status && W.rng() < 0.2 && e.kind === 'normal' ? e.mon.status : null });
      if (e.mods.includes('vampiric')) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.01);
      if (e.mods.includes('cursed') && p.hero && W.rng() < 0.25) G.playerStatus(W, 'คำสาป');
    };
    if (e.role === 'บิน' && d < e.r + 60) {
      if (!myTurn(W, e)) return; e.atkT = e.interval; e.swoopBack = 1.4; e.windup = 0.3; look(e, p); act(e, undefined, 0.3);
      e.onWind = () => { if (!e.dead && G.dd(e.x, e.z, p.x, p.z) < e.r + 80) hurt(); };
      return;
    }
    const ranged = e.role === 'ยิงไกล' || !e.melee || e.role === 'สนับสนุน';
    if (ranged && d < 560 && e.los !== false) {
      if (!myTurn(W, e)) return; const big = e.boss || e.kind === 'miniboss', T = big ? 0.55 : 0.4; e.atkT = e.interval; e.windup = T; look(e, p); act(e, undefined, T); const aim = e.dir;
      // big ones show the line of the shot first, so there is time to step off it even up close
      if (big) G.addWarn(W, { shape: 'line', x: e.x, z: e.z, ang: aim, len: 520, wid: 46, tele: T, col: '#ff9a5a', src: e, onFire: () => {} });
      e.onWind = () => {
        if (e.dead) return;
        const a = big ? aim : G.angTo(e, p), sp = big ? 460 : 360; G.turn(e, a); G.sfxAt(W, 'atk_shot', e);
        G.addProj(W, { team: 'm', x: e.x + Math.cos(a) * e.r, z: e.z + Math.sin(a) * e.r, y: Math.min(90, e.h * 0.5), vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, r: 16, life: 2.2, dmg: e.hit,
          magic: e.magic, el: e.element, col: G.elCol(e.element), kind: 'mon', src: e });
      };
      return;
    }
    if (!ranged && (e.boss || e.kind === 'miniboss') && d < close + 60) {
      // big monsters swing with a short warning in front (design: a boss's basic attack lands ~60% of the time)
      e.atkT = e.interval; look(e, p); act(e, undefined, 0.5);
      G.addWarn(W, { shape: 'cone', x: e.x, z: e.z, ang: e.dir, len: e.r + 150, half: 0.85, tele: 0.5, dmg: e.hit, magic: e.magic, el: e.element, src: e, col: '#ff7a5a', dodgeable: true });
      e.windup = 0.5;
      return;
    }
    if (!ranged && d < close + 34) {
      if (!myTurn(W, e)) return; e.atkT = e.interval; e.windup = 0.35; look(e, p); act(e, undefined, 0.35);
      e.onWind = () => { if (!e.dead && G.dd(e.x, e.z, p.x, p.z) < close + 52) hurt(); };
    }
  };

  // ------------------------------------------------------------------ monster skills (monsters.json "skills")
  const SIZE = { 'วงเล็ก': 120, 'วงกลาง': 200, 'วงใหญ่': 300 };
  const near = (W, p, r) => { const a = W.rng() * G.TAU, d = Math.sqrt(W.rng()) * r; return G.freeSpot(W, p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, 14, p); };
  // a rush along a line until something solid stops it; returns how far it can go and whether a wall is there
  const rush = (W, e, ang, len) => { const l = G.reachTo(W, e.x, e.z, ang, len, Math.min(40, e.r * 0.7)); return { len: l, wall: l < len - 8 }; };
  const goDash = (e, ang, len, secs, end) => { e.dash = { vx: Math.cos(ang) * len / secs, vz: Math.sin(ang) * len / secs, t: secs, end }; };
  const swarmOf = W => { const no = W.map ? W.map.dungeon : W.dungeon; return G.MON.monsters.find(m => m.dungeon === no && m.role === 'ฝูง') || G.MON.monsters.find(m => m.dungeon === no && m.kind === 'normal'); };

  const baseSkill = (W, e, sk, d) => {
    const p = e.tg || W.player, hit = e.hit * (sk.dmg || 1), tele = Math.max(0.35, sk.tele || 0.6), ang = G.angTo(e, p);
    const base = { dmg: hit, magic: sk.type === 'magic', el: e.element, status: sk.status, src: e, col: sk.type === 'magic' ? '#c070ff' : '#ff5040' };
    const wind = (secs) => { look(e, p); act(e, sk.key, secs == null ? tele : secs); };
    switch (sk.key) {
      case 'split': case 'hollow': case 'bomb': return false;
      case 'charge': {
        if (d > 520) return false; wind();
        const q = rush(W, e, ang, Math.min(520, d + 80));
        G.addWarn(W, Object.assign({}, base, { shape: 'line', x: e.x, z: e.z, ang, len: q.len + e.r * 0.5, wid: e.r * 2 + 30, tele, push: true, onFire: () => goDash(e, ang, q.len, 0.2, () => G.burst(W, e.x, e.z, 20, '#e8d0a0', 10, 200)) }));
        e.windup = tele; return true;
      }
      case 'slam': case 'whirl': {
        if (d > 260) return false; wind();
        const r = sk.key === 'whirl' ? 170 : SIZE[sk.area] || 150;
        G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: e.x, z: e.z, r, tele, dmg: sk.key === 'whirl' ? hit * 1.5 : hit, shake: 6 }));
        e.windup = tele; return true;
      }
      case 'swoop': {
        if (d > 420) return false; wind();
        e.windup = tele; e.onWind = () => { const l = Math.min(G.dd(e.x, e.z, p.x, p.z), 420), a = G.angTo(e, p); goDash(e, a, Math.max(0, l - 24), 0.16, () => { if (!p.dead && G.dd(e.x, e.z, p.x, p.z) < e.r + 60) G.hurt(W, p, hit, { dodgeable: true, el: e.element, from: e }); e.swoopBack = 1.5; }); };
        return true;
      }
      case 'curse': case 'ink': case 'screech': {
        if (d > 520) return false; wind();
        G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: p.x, z: p.z, r: 70, tele, status: sk.key === 'curse' ? 'คำสาป' : 'ใบ้', col: '#c070ff' }));
        e.windup = tele; return true;
      }
      case 'poison_pool': case 'spores': {
        if (d > 600) return false; wind();
        const r = 160, dur = sk.key === 'spores' ? 4 : 5, tx = p.x, tz = p.z;
        G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: tx, z: tz, r, tele, dmg: 0, col: '#9fe05a',
          onFire: () => G.addZone(W, { team: 'm', x: tx, z: tz, r, life: dur, tick: 1, dmg: hit, el: 'พิษ', status: sk.status, col: sk.key === 'spores' ? '#c8e070' : '#8fd04a' }) }));
        e.windup = tele; return true;
      }
      case 'burrow': {
        if (d > 650) return false;
        const T = Math.max(1.1, sk.tele + 0.3), tx = p.x, tz = p.z; act(e, sk.key, T); G.later(W, 0.35, () => { if (!e.dead) e.hidden = true; }); e.windup = T;
        G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: tx, z: tz, r: 110, tele: T, shake: 5,
          onFire: () => { e.hidden = false; const q = G.freeSpot(W, tx, tz, 20); e.x = q.x; e.z = q.z; G.burst(W, tx, tz, 10, '#a8805a', 14, 240); } }));
        return true;
      }
      case 'fire_trail': {
        e.sprint = 1.6; G.later(W, 4, () => { e.sprint = 1; });
        for (let i = 0; i < 8; i++) G.later(W, i * 0.5, () => { if (!e.dead) G.addZone(W, { team: 'm', x: e.x, z: e.z, r: 60, life: 4, tick: 0.5, dmg: hit * 0.5, el: 'ไฟ', status: 'เผา', col: '#ff7a2a' }); });
        return false;
      }
      case 'shield': {
        e.taken = 0.5; e.shieldUp = true; if (e.view) act(e, sk.key, 0.3);
        G.later(W, 3, () => { e.taken = 1; e.shieldUp = false; if (!e.dead) G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: e.x, z: e.z, r: 130, tele: 0.25, shake: 4 })); });
        return false;
      }
      case 'summon': {
        const sw = swarmOf(W), T = sk.tele || 0.6; look(e, p); act(e, 'summon', T);
        G.later(W, T, () => { if (e.dead) return; for (let i = 0; i < 2; i++) { const q = near(W, e, 110), k = G.spawnMon(W, sw.name, e.L, { x: q.x, z: q.z, minion: true, wait: 0.3 }); k.ttl = 12; } G.ring(W, e.x, e.z, 90, '#c8a0ff', 0.4, 6); G.sfxAt(W, 'summon', e); });
        e.windup = T; return true;
      }
      case 'wave': case 'fan': {
        if (d > 600) return false; wind(); const n = sk.key === 'fan' ? 3 : 1;
        e.windup = tele;
        e.onWind = () => { const volley = e.lord ? {} : null; for (let i = 0; i < n; i++) { const a = ang + (i - (n - 1) / 2) * 0.26; G.addProj(W, { team: 'm', volley, x: e.x, z: e.z, y: 26, vx: Math.cos(a) * 420, vz: Math.sin(a) * 420, r: sk.key === 'wave' ? 34 : 18, life: 1.6, dmg: hit, magic: base.magic, el: e.element, col: G.elCol(e.element), kind: sk.key === 'wave' ? 'wave' : 'mon', status: sk.status, src: e, how: sk.name }); } };
        return true;
      }
      case 'thread': {
        if (d > 600) return false; wind();
        G.addWarn(W, Object.assign({}, base, { shape: 'line', x: e.x, z: e.z, ang, len: d + 40, wid: 40, tele, dmg: hit * 0.6,
          onFire: (W2, w) => { if (G.unitInWarn(w, p) && !(p.iframe > 0)) G.walk(W, p, (e.x - p.x) * 0.6, (e.z - p.z) * 0.6, 22); } }));
        e.windup = tele; return true;
      }
      case 'jump': {
        if (d > 500) return false; wind();
        const q = G.freeSpot(W, p.x, p.z, 30);
        G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: q.x, z: q.z, r: 130, tele, shake: 6, onFire: () => { e.x = q.x; e.z = q.z; } }));
        e.windup = tele; return true;
      }
      case 'heal': {
        const hurt = W.ents.find(o => o.team === 'm' && !o.dead && o !== e && o.hp < o.maxHp * 0.8 && G.dd(o.x, o.z, e.x, e.z) < 400);
        if (!hurt) return false; act(e, 'heal', 0.4);
        hurt.hp = Math.min(hurt.maxHp, hurt.hp + hurt.maxHp * 0.15);
        G.bolt(W, [[e.x, e.z, e.h * 0.6], [hurt.x, hurt.z, hurt.h * 0.6]], '#8aff9a', 0.3); G.floatText(W, hurt.x, hurt.z, hurt.h, '+ฟื้น', '#8aff9a', 14);
        e.windup = 0.4; return true;
      }
      case 'meteor': {
        if (d > 700) return false; wind();
        for (let i = 0; i < 3; i++) { const q = i ? near(W, p, 150) : p; G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: q.x, z: q.z, r: 90, tele: tele + i * 0.25, col: '#ffe680', shake: 3 })); }
        e.windup = tele; return true;
      }
      default: return false;
    }
  };

  G.eliteTick = (W, e, dt, d) => {
    const p = e.tg || W.player;
    const every = (k, s, fn) => { const key = 'm_' + k; e[key] = (e[key] || 0) + dt; if (e[key] >= s) { e[key] = 0; fn(); } }, has = k => e.mods.includes(k);
    if (has('molten')) every('molten', 0.5, () => G.addZone(W, { team: 'm', x: e.x, z: e.z, r: 50, life: 3, tick: 0.5, dmg: e.hit * 0.2, el: 'ไฟ', col: '#ff7a2a' }));
    if (has('frozen')) every('frozen', 6, () => { for (let i = 0; i < 3; i++) { const q = near(W, p, 160); G.addWarn(W, { shape: 'circle', x: q.x, z: q.z, r: 75, tele: 1.5, dmg: e.hit * 1.5, magic: true, el: 'น้ำ', status: 'แช่แข็ง', col: '#7ad0ff' }); } });
    if (has('summoner')) every('summoner', 10, () => { const sw = swarmOf(W); for (let i = 0; i < 3; i++) { const q = near(W, e, 120), k = G.spawnMon(W, sw.name, e.L, { x: q.x, z: q.z, minion: true, wait: 0.4 }); k.ttl = 14; } G.ring(W, e.x, e.z, 100, '#c8a0ff', 0.4, 6); G.sfxAt(W, 'summon', e); });
    if (has('shielded')) every('shielded', 10, () => { e.immune = 2; });
    if (has('vortex')) every('vortex', 8, () => { if (d > 620) return; const k = Math.max(0, 1 - (e.r + 60) / Math.max(1, d)) * 0.6; if (!(p.iframe > 0)) G.walk(W, p, (e.x - p.x) * k, (e.z - p.z) * k, 22); G.ring(W, e.x, e.z, 200, '#a070ff', 0.5, 8); });
    if (has('regen') && W.t - (e.lastHit || 0) > 2) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.03 * dt);
    if (has('waller')) every('waller', 12, () => { if (d < 620 && p.hero) { W.cages = (W.cages || []).filter(c => c.until > W.t); W.cages.push({ x: p.x, z: p.z, r: 150, until: W.t + 4, t0: W.t }); G.shake(W, 4); G.floatText(W, p.x, p.z, p.h + 30, 'กำแพงหิน!', '#e8c890', 17); } });
    if (has('mortar')) every('mortar', 4, () => { if (d < 900) G.addWarn(W, { shape: 'circle', x: p.x, z: p.z, r: 80, tele: 1, dmg: e.hit * 1.5, col: '#ffa040', shake: 3 }); });
    if (has('shock') && !e.shockHook) {
      e.shockHook = true;
      e.onHurt = (W2, me) => { if (W.rng() < 0.3 && W.t - (me.shockT || -9) > 0.25) { me.shockT = W.t; for (let i = 0; i < 3; i++) { const a = W.rng() * G.TAU; G.addProj(W, { team: 'm', x: me.x, z: me.z, y: 30, vx: Math.cos(a) * 300, vz: Math.sin(a) * 300, r: 12, life: 1.2, dmg: me.hit * 0.8, magic: true, el: 'ลม', col: '#c8f0ff', kind: 'spark' }); } } };
    }
  };

  // ------------------------------------------------------------------ bosses: what each does beside its three skills
  // (monsters.json bosses.mech and phases; the rooms' pillars, bells, rocks and mirrors come from map.mechanics)
  const tell = (W, e, t, col, size) => G.floatText(W, e.x, e.z, e.h + 16, t, col || '#ffd23a', size || 24);
  const tick = (e, dt, k, s, fn, first) => { const key = 'b_' + k; e[key] = (e[key] == null ? s * (first == null ? 0.5 : first) : e[key]) + dt; if (e[key] >= s) { e[key] = 0; fn(); } };
  const calls = (W, e, n, name, o) => { const out = []; for (let i = 0; i < n; i++) { const a = i / n * G.TAU + 0.6, q = G.freeSpot(W, e.x + Math.cos(a) * (e.r + 60), e.z + Math.sin(a) * (e.r + 60), 24, e); out.push(G.spawnMon(W, name, e.L, Object.assign({ x: q.x, z: q.z, minion: true, kind: 'normal', wait: 0.4 }, o))); } G.sfxAt(W, 'summon', e); return out; };
  const MECH = {
    // drowsy aura: 5% slower every 2 s inside 600 (max 40%), fades outside; naps every 30 s, but ten hits wake it angry
    bear(W, e, dt, d, hpF, own) {
      e.aura = e.aura || 0;
      if (d < 600) tick(e, dt, 'aura', hpF < 0.25 ? 1 : 2, () => { e.aura = Math.min(0.4, e.aura + 0.05); }); else e.aura = Math.max(0, e.aura - 0.1 * dt);
      W.slowAura = e.aura; if (!own) return;
      if (e.sleeping > 0) { if (e.napHits >= 10) { e.sleeping = 0; e.taken = 1; e.angry = W.t + 10; tell(W, e, 'ตื่นแบบหงุดหงิด!', '#ff6a4a'); } return; }
      if (e.taken > 1 && !(e.sleeping > 0)) e.taken = 1;
      tick(e, dt, 'nap', 30, () => { e.sleeping = 4; e.napHits = 0; e.taken = 1.5; tell(W, e, 'Zzz', '#c8e0ff', 28); G.sfxAt(W, 'mech_d1', e); });
      if (hpF < 0.6) tick(e, dt, 'cubs', 25, () => calls(W, e, 2, 'หมีรองนายอำเภอ', { as: 'หุ่นไล่กาคาวบอย', hpMult: 0.35, dmgMult: 0.6 }));
    },
    // calls piglets; those alive after 12 s are eaten: +4% HP and +10% damage each
    boar(W, e, dt, d, hpF) {
      const eat = pig => { if (pig.dead || e.dead) return; G.dropDead(W, pig); e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.04); e.baseHit *= 1.1; tell(W, e, 'งับ! +4%', '#ff9a6a', 20); G.sfxAt(W, 'mech_d2', e); };
      tick(e, dt, 'piglets', hpF < 0.5 ? 15 : 20, () => { for (const pig of calls(W, e, 4, 'ลูกหมูป่า', { as: 'ทากพิษตะกละ' })) { pig.xp = G.xpFor('normal', e.L); (e.pigs = e.pigs || []).push(pig); G.later(W, 12, () => eat(pig)); } });
      if (hpF < 0.2 && e.pigs) for (const pig of e.pigs) if (!pig.dead && G.dd(pig.x, pig.z, e.x, e.z) < e.r + 40) eat(pig);
    },
    // coins it knocks out of the hero's pockets make it stronger when it licks them up; late they blow up
    toad(W, e, dt, d, hpF) {
      for (const l of W.loot) {
        if (!l.spilt || l.taken) continue;
        if (G.dd(l.x, l.z, e.x, e.z) < e.r + 70 && l.t > 0.3) { l.taken = true; e.licked = Math.min(20, (e.licked || 0) + 1); tell(W, e, 'เลียทอง +2%', '#ffd23a', 16); }
        else if (hpF < 0.3 && W.t - l.spilt > 8) { l.taken = true; G.addWarn(W, { shape: 'circle', x: l.x, z: l.z, r: 90, tele: 0.7, dmg: e.baseHit * 1.5, el: 'ไฟ', col: '#ffa040', src: e, shake: 3 }); }
      }
    },
    // sinks into the mist and leaves three copies that fall at one touch
    fox(W, e, dt, d, hpF) {
      if (hpF < 0.66) tick(e, dt, 'mist', 25, () => {
        const p = W.player, a0 = W.rng() * G.TAU, at = i => G.freeSpot(W, p.x + Math.cos(a0 + i * G.TAU / 4) * 380, p.z + Math.sin(a0 + i * G.TAU / 4) * 380, 40, p);
        G.burst(W, e.x, e.z, 80, '#e8e0f0', 24, 260, 0.6); const q = at(0); e.x = q.x; e.z = q.z; tell(W, e, 'หายเข้าหมอก', '#ffb0e0', 20);
        for (let i = 1; i < 4; i++) { const s = at(i), k = G.spawnMon(W, e.look, e.L, { x: s.x, z: s.z, minion: true, kind: 'boss', hpMult: 1e-6, dmgMult: 0.3 }); W.boss = e; k.boss = false; k.decoy = true; k.skills = []; k.ttl = 14; k.heavy = false; }
      });
    },
    // a mirror image of the hero steps out of a mirror; break it and the boss takes 25% more for 10 s
    snake(W, e, dt, d, hpF) {
      tick(e, dt, 'mirror', hpF < 0.3 ? 25 : 40, () => {
        const M = (W.map && W.map.mechanics.mirrors) || [], p = W.player, q0 = M.length ? M.slice().sort((a, b) => G.dd(a.x, a.y, p.x, p.z) - G.dd(b.x, b.y, p.x, p.z))[Math.floor(W.rng() * Math.min(3, M.length))] : { x: p.x + 200, y: p.z };
        const q = G.freeSpot(W, q0.x, q0.y, 24), k = G.spawnMon(W, 'ร่างเงาหมาป่า', e.L, { x: q.x, z: q.z, minion: true, kind: 'elite', label: 'ร่างกระจก', wait: 0.5 });
        k.hp = k.maxHp = e.maxHp * 0.15; k.hit = e.baseHit * 0.8; k.mirror = true; k.look = 'mirror'; k.r = 26; k.h = 128; if (k.view) k.view = null; if (G.dressMon) G.dressMon(W, k); k.heavy = false;
        k.onDeath = () => { if (e.dead) return; e.taken = 1.25; e.takenUntil = W.t + 10; tell(W, e, 'กระจกแตก! รับดาเมจ +25%', '#9ae8ff', 20); }; tell(W, k, 'ร่างกระจกของคุณ', '#9ae8ff', 20); G.sfxAt(W, 'mech_d5', k);
      });
      if (e.takenUntil && W.t > e.takenUntil) { e.taken = 1; e.takenUntil = 0; }
    },
    // the less blood, the stronger: +1% damage and +0.5% speed per 1% HP lost
    bull(W, e, dt, d, hpF, own) { e.rage = 1 + (1 - hpF); e.haste = (1 + (1 - hpF) * 0.5) * (own && hpF < 0.25 ? 1.3 : 1); if (hpF < 0.25 && !e.mad) { e.mad = true; G.sfxAt(W, 'mech_d6', e); } },
    charm(W, e) { sing(W, e, { dmg: 5, name: 'เพลงเสน่ห์', tele: 1 }); },
  };
  const BOSS = {
    'หมีนายอำเภอหลับใหล': { mech: ['bear'], below: { 'เหวี่ยงเก้าอี้โยก': 0.6 } },
    'หมูป่ายักษ์ตะกละ': { mech: ['boar'], below: { 'อาเจียนพิษ': 0.5 } },
    'คางคกมือปืนทองคำ': { mech: ['toad'], below: { 'ระเบิดไดนาไมต์': 0.6, 'กระโดดทับ': 0.3 } },
    'จิ้งจอกนักร้องในหมอก': { mech: ['fox'], below: { 'เพลงเสน่ห์': 0.66 } },
    'อัศวินงูเชิดหุ่น': { mech: ['snake'], below: { 'ลอกสกิล': 0.65, 'ร้อยเส้นด้าย': 0.65 } },
    'กระทิงซามูไรคลั่งลาวา': { mech: ['bull'], below: { 'ลมหายใจลาวา': 0.6 } },
    'ราชสีห์อัศวินดาวตก': { mech: [], below: {} },
  };
  G.bossThink = (W, e, dt, d, held) => {
    if (e.decoy) return;
    const hpF = e.hp / e.maxHp, B = BOSS[e.mon ? e.mon.name : e.name] || { mech: [], below: {} }, p = W.player;
    if (!e.setup) { e.setup = true; for (const s of e.skills) if (B.below[s.name]) s.below = B.below[s.name]; }
    e.fightT = (e.fightT || 0) + dt;
    e.phase = hpF < 0.33 ? 3 : hpF < 0.66 ? 2 : 1; if (e.phase > (e.seen || 1)) { e.seen = e.phase; tell(W, e, 'เฟส ' + e.phase, '#ff9a5a', 26); G.shake(W, 8); G.sfxAt(W, 'warn_boss', e); }
    e.cdMult = hpF < 0.25 ? 0.65 : hpF < 0.6 ? 0.8 : 1;
    const own = {}; for (const k of B.mech) { own[k] = 1; MECH[k](W, e, dt, d, hpF, true); }
    if (e.name === 'ราชสีห์อัศวินดาวตก' || (e.mon && e.mon.name === 'ราชสีห์อัศวินดาวตก')) {      // borrows two of the others' powers at a time, for 20 s each
      const pool = hpF < 0.33 ? ['charm', 'snake', 'bull'] : hpF < 0.66 ? ['bear', 'boar', 'toad'] : null;
      if (pool) { if (!e.lend || W.t > e.lendT || e.lendP !== e.phase) { const i = Math.floor(W.rng() * 3); e.lend = [pool[i], pool[(i + 1) % 3]]; e.lendT = W.t + 20; e.lendP = e.phase; e.rage = e.haste = 1; W.slowAura = 0; tell(W, e, 'ยืมพลังบาป', '#ffe9a5', 22); G.sfxAt(W, 'mech_d7', e); }
        for (const k of e.lend) if (k !== 'charm') MECH[k](W, e, dt, d, hpF, false); else tick(e, dt, 'charm', 16, () => MECH.charm(W, e)); }
      const s = e.skills.find(q => q.lethal); if (s) s.cd = hpF < 0.33 ? 45 : 60;
    }
    let k = 1; if (e.rage) k *= e.rage; if (e.angry > W.t) k *= 1.3; if (e.licked) k *= 1 + 0.02 * e.licked;
    if (e.fightT > e.enrageAt) { k *= 1.5 + 0.25 * Math.floor((e.fightT - e.enrageAt) / 30); if (!e.enraged) { e.enraged = true; tell(W, e, 'คลั่ง!', '#ff4040'); } }
    e.hit = e.baseHit * k;
    // the charm song pulls the hero in; walking against it helps, a dash breaks it
    if (e.singing > 0) {
      e.singing -= dt; if (p) { if (p.dodgeT > 0 && p.pull) { p.pull = null; e.singing = Math.min(e.singing, 0.01); } else p.pull = { x: e.x, z: e.z, v: 145 }; }
      // the kiss at the end of the pull: never more than half the HP, and not in the first second, so a hero who stood close can still step away
      if (p && e.singing < 2 && d < e.r + 46) { G.hurtPlayer(W, Math.min(e.hit * 5, p.maxHp * 0.5 / Math.max(0.2, G.takenMult(p.st, W.monLevel, true))), { magic: true, el: 'น้ำ', from: e, how: 'เพลงเสน่ห์' }); e.singing = 0; } if (e.singing <= 0 && p) p.pull = null;
    }
    void held;
  };
  const sing = (W, e, sk) => { e.singing = 3; if (e.view) act(e, sk.key, sk.tele || 1); tell(W, e, '♪ ' + sk.name, '#ffb0e0', 22); G.sfxAt(W, 'mech_d4', e); };

  // time a runner needs to the nearest of some places, so a death move can always be escaped
  const runTime = (W, p, spots) => {
    let best = 1e9; const v = 240 * (p.st ? p.st.move : 1) * 0.9;
    for (const s of spots) { let l = 0, x = p.x, z = p.z; const path = W.map ? A.findPath(W.map, x, z, s.x, s.y) : [s]; for (const q of path) { l += Math.hypot(q.x - x, q.y - z); x = q.x; z = q.y; } if (path.length) best = Math.min(best, l / v); }
    return best;
  };
  const cover = (W, e) => ((W.map && W.map.mechanics.pillars) || []).filter(q => q.hits > 0).map(q => { const a = Math.atan2(q.y - e.z, q.x - e.x); return { x: q.x + Math.cos(a) * 110, y: q.y + Math.sin(a) * 110, q }; });
  // death moves: stars over the whole room (hide under a bell) and the lava breath (hide behind a pillar)
  const lethal = (W, e, sk) => {
    const p = W.player, base = { dmg: e.hit * 6, magic: true, el: e.element, src: e, lethal: true, col: '#ff2a2a' }; look(e, p); tell(W, e, sk.name + '!', '#ff4040', 26);
    if (/ระฆัง/.test(sk.area)) {
      const bells = (W.map && W.map.mechanics.bells) || [], T = bells.length ? G.clamp(runTime(W, p, bells) + 0.9, 2.4, 6.5) : 3;
      const list = bells.length ? bells.map(b => ({ x: b.x, z: b.y, r: b.radius })) : [0, 1, 2].map(i => ({ x: p.x + Math.cos(i * 2.1) * 260, z: p.z + Math.sin(i * 2.1) * 260, r: 110 }));
      act(e, sk.key, T); e.windup = T; W.safeSpots = list; G.sfx('star_warn');
      G.addWarn(W, Object.assign(base, { shape: 'room', x: e.x, z: e.z, safe: list, tele: T, shake: 16, bells: true, onFire: () => { W.safeSpots = null; G.sfx('star'); } }));
      return true;
    }
    const spots = cover(W, e), T = spots.length ? G.clamp(runTime(W, p, spots) + 0.8, 2, 5.5) : 2.2, ang = G.angTo(e, p), half = 1.05;
    act(e, sk.key, T); e.windup = T + 2; W.safeSpots = spots.map(q => ({ x: q.x, z: q.y, r: 70 })); G.sfx('lava_warn');
    const x = e.x, z = e.z, hidden = (a, b) => !!W.map && A.behindCover(W.map, x, z, a, b), inFire = q => !hidden(q.x, q.z) && G.inCone({ x: q.x, z: q.z, r: 10 }, x, z, ang, 1500, half);
    G.addWarn(W, Object.assign({}, base, { shape: 'cone', x, z, ang, half, len: 1500, tele: T, dmg: 0, lethal: false, breath: true, hidden, shake: 10, onFire: () => {
      G.sfx('lava'); W.breath = { x, z, ang, half, until: W.t + 2, t0: W.t, hidden, hits: inFire };
      for (let i = 0; i < 8; i++) G.later(W, i * 0.25, () => { if (!e.dead && !p.dead && inFire(p) && !(p.iframe > 0)) G.hurtPlayer(W, p.maxHp * 1.3 / 8, { dot: true, flat: true, from: e, how: 'ลมหายใจลาวา' }); });
      G.later(W, 2, () => { W.breath = null; W.safeSpots = null; const P = (W.map && W.map.mechanics.pillars) || []; P.forEach((q, i) => { if (q.hits > 0 && G.inCone({ x: q.x, z: q.y, r: 60 }, x, z, ang, 1500, half)) { if (!A.hitPillar(W.map, i)) { G.shake(W, 10); G.burst(W, q.x, q.y, 60, '#8a7a74', 26, 320, 0.8); G.floatText(W, q.x, q.y, 120, 'เสาพัง!', '#ffb08a', 22); } else G.floatText(W, q.x, q.y, 120, 'เสาร้าว', '#ffd9a0', 17); } }); });
    } }));
    return true;
  };

  // boss skills by the area in the data (monsters.json bosses' skills)
  const bossSkill = (W, e, sk, d) => {
    const p = e.tg || W.player, hit = e.hit * (sk.dmg || 1), tele = sk.tele || 1, a = sk.area || '', t = sk.text || '';
    const st = /หลับ/.test(t) ? 'หลับ' : /มึนตัวเอง/.test(t) ? null : /มึน/.test(t) ? 'มึน' : /ช้าลง/.test(t) ? 'ช้าลง' : /ตรึง/.test(t) ? 'ตรึง' : null;
    const base = { dmg: hit, magic: sk.type === 'magic', el: e.element, src: e, col: '#ff4a3a' }, ang = G.angTo(e, p);
    if (sk.lethal) return lethal(W, e, sk);
    look(e, p); const wind = s => { act(e, sk.key, s == null ? tele : s); e.windup = s == null ? tele : s; };
    if (/กากบาท/.test(a)) {
      wind(); for (const k of [ang + 0.78, ang - 0.78]) G.addWarn(W, Object.assign({}, base, { shape: 'line', x: p.x - Math.cos(k) * 420, z: p.z - Math.sin(k) * 420, ang: k, len: 840, wid: 90, tele }));
      return true;
    }
    if (/เส้นยาว/.test(a)) {
      const n = /3 เส้น/.test(a) ? 3 : 1, runs = n === 1, times = runs && e.mon && e.mon.name === 'กระทิงซามูไรคลั่งลาวา' && e.hp / e.maxHp < 0.25 ? 3 : 1, thrown = /เก้าอี้/.test(sk.name);
      const one = (i, T) => {
        const A2 = i ? G.angTo(e, p) : ang, q = runs && !thrown ? rush(W, e, A2, 900) : { len: 760, wall: false }; if (i) { G.turn(e, A2); act(e, sk.key, T); e.windup = T; }
        for (let j = 0; j < n; j++) G.addWarn(W, Object.assign({}, base, { shape: 'line', x: e.x, z: e.z, ang: A2 + (j - (n - 1) / 2) * 0.34, len: q.len + (runs ? e.r * 0.6 : 0), wid: runs ? Math.min(190, e.r * 1.7) : 84, tele: T, status: st, push: true,
          onFire: !runs || thrown ? null : () => goDash(e, A2, q.len, 0.28, () => {
            if (/ทางไฟ/.test(t)) for (let k = 0; k < Math.floor(q.len / 90); k++) G.addZone(W, { team: 'm', x: e.x - Math.cos(A2) * k * 90, z: e.z - Math.sin(A2) * k * 90, r: 60, life: 4, tick: 0.5, dmg: e.hit * 0.3, el: 'ไฟ', col: '#ff7a2a' });
            // the boar runs its head into a wall or a rock: stunned for 2 s and softer
            if (q.wall && /มึนตัวเอง/.test(t)) { G.shake(W, 14); e.st.stun = Math.max(e.st.stun || 0, 2); e.taken = 1.3; tell(W, e, 'ชนกำแพง! มึน', '#ffe94a'); G.sfxAt(W, 'boom', e); G.later(W, 2, () => { e.taken = 1; }); }
            else if (i + 1 < times && !e.dead) one(i + 1, 0.55);
          }) }));
      };
      wind(); one(0, tele); return true;
    }
    if (/กรวย/.test(a)) { wind(); G.addWarn(W, Object.assign({}, base, { shape: 'cone', x: e.x, z: e.z, ang, len: 460, half: 0.75, tele, status: st })); return true; }
    if (/พัด|นัด/.test(a)) {
      const n = /12/.test(a) ? 12 : /3/.test(a) ? 3 : 5; wind(); if (e.hp / e.maxHp < 0.25 && sk.name === 'ยิงลูกซองนอนอยู่') sk.cdT = 6;
      e.onWind = () => { for (let i = 0; i < n; i++) G.later(W, n > 6 ? i * 0.22 : 0, () => { if (e.dead) return; const now = n > 6 ? G.angTo(e, p) : ang, aa = now + (n > 6 ? Math.sin(i) * 0.4 : (i - (n - 1) / 2) * 0.2); G.addProj(W, { team: 'm', x: e.x + Math.cos(aa) * e.r, z: e.z + Math.sin(aa) * e.r, y: 60, vx: Math.cos(aa) * 520, vz: Math.sin(aa) * 520, r: 16, life: 1.8, dmg: n > 6 ? hit * 0.33 : hit, el: e.element, col: '#ffd24a', kind: 'mon', src: e }); if (i % 3 === 0) G.sfxAt(W, 'atk_gun', e); }); };
      return true;
    }
    if (/ทั้งห้อง/.test(a)) { sing(W, e, sk); return false; }                               // the fox's charm song
    if (/หุ่น/.test(a)) {
      wind(); G.later(W, tele, () => { if (e.dead) return; for (let i = 0; i < 5; i++) { const q = G.freeSpot(W, p.x + Math.cos(i / 5 * G.TAU) * 230, p.z + Math.sin(i / 5 * G.TAU) * 230, 20, p), k = G.spawnMon(W, 'หุ่นอัศวินไร้หน้า', e.L, { x: q.x, z: q.z, minion: true, hpMult: 0.3, dmgMult: 0.4, wait: 0.3 }); k.ttl = 8; } });
      return true;
    }
    if (/รูปเดียวกับ/.test(a)) {                                                             // the hero's latest skill, thrown back
      const g = W.player.lastSkill, sh = (g && g.ctx && g.ctx.shape) || 'circle_m'; tell(W, e, 'ลอก: ' + (g ? g.name : 'ฟัน'), '#c8a0ff', 20); wind();
      if (/line|pierce|spread|barrage|st/.test(sh)) G.addWarn(W, Object.assign({}, base, { shape: 'line', x: e.x, z: e.z, ang, len: 720, wid: 90, tele, magic: true }));
      else if (/cone|cleave/.test(sh)) G.addWarn(W, Object.assign({}, base, { shape: 'cone', x: e.x, z: e.z, ang, len: 420, half: 0.7, tele, magic: true }));
      else G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: p.x, z: p.z, r: sh === 'circle_l' ? 300 : 200, tele, magic: true }));
      return true;
    }
    // circles: one or several (3 / 4 / 5 spots), "บ่อพิษ" leaves pools
    let n = 1; const m = a.match(/(\d+)\s*(วง|จุด)/); if (m && !/ลาวาพุ่ง/.test(a)) n = +m[1];
    const m2 = a.match(/^(\d+)\s*วง/); if (m2) n = +m2[1];
    const r = /เล็ก/.test(a) ? 100 : /ใหญ่/.test(a) ? 300 : 190, self = n === 1 && !/กระโดด/.test(sk.name), jump = /กระโดด/.test(sk.name); wind();
    for (let i = 0; i < n; i++) {
      const q = self ? e : i === 0 ? G.freeSpot(W, p.x, p.z, 20) : near(W, p, 280), x = q.x, z = q.z;
      G.addWarn(W, Object.assign({}, base, { shape: 'circle', x, z, r: n > 1 ? Math.min(r, 130) : self ? r + e.r * 0.6 : r, tele: tele + (n > 1 ? i * 0.12 : 0), status: st, shake: 6,
        onFire: /บ่อพิษ/.test(a) ? () => G.addZone(W, { team: 'm', x, z, r: 120, life: 8, tick: 1, dmg: e.hit, el: 'พิษ', status: 'พิษ', col: '#8fd04a' }) : jump ? () => { e.x = x; e.z = z; } : null }));
    }
    if (/ลาวาพุ่ง/.test(a)) for (let i = 0; i < 4; i++) { const q = near(W, p, 300); G.addWarn(W, Object.assign({}, base, { shape: 'circle', x: q.x, z: q.z, r: 95, tele: tele + 0.5 + i * 0.2, col: '#ff7a2a' })); }
    return true;
  };
  G.monSkill = (W, e, sk, d) => (String(sk.key).startsWith('boss:') ? bossSkill(W, e, sk, d) : baseSkill(W, e, sk, d));

  G.bossDown = (W, e) => {
    W.slowAura = 0; W.breath = null; W.safeSpots = null; if (W.player) W.player.pull = null; W.cages = []; if (G.onBossDead) G.onBossDead(W, e);
    for (const w of W.warns) if (w.src === e) w.fired = true;
    for (const k of W.ents) if (k !== e && !k.dead && k.minion) G.dropDead(W, k);
    G.shake(W, 16);
    for (let i = 0; i < 4; i++) G.later(W, i * 0.15, () => G.burst(W, e.x + (W.rng() - 0.5) * 80, e.z, e.h * 0.5, '#ffe9a8', 20, 320, 0.8));
    W.bossDead = true; W.bossDeadT = W.t; G.later(W, 1.5, () => G.sfx('win'));
  };
})();
