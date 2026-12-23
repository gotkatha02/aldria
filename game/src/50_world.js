// 50_world.js — the fight: world space, entities, hits, projectiles, red ground warnings, status effects, floating
// numbers and small effects.
// Units: world px on the slanted floor of game/maps: x to the right, z down the screen (the map's y), y = height.
// On screen: sx = x, sy = z * 0.5 - y. Skill circles are 120 / 200 / 320, the hero stands 120 high.
// A world without a map (W.map null) is an open field: the tests and the balance tools use it.
'use strict';
(function () {
  const A = G.lib('AldriaMaps', '../maps/src');
  const VIEW = G.VIEW = { w: 1280, h: 720, band: 290 };      // band: how deep the open test field is
  const TILT = 0.5, quiet = () => {};
  for (const k of ['sfx', 'sfxAt', 'sfxHit']) G[k] = G[k] || quiet;      // 65_sfx.js puts the sounds in
  G.dd = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
  G.angTo = (a, b) => Math.atan2(b.z - a.z, b.x - a.x);
  // dir = where it looks on the floor (radians, 0 = right, +90° = down the screen); face = the same as left or right
  G.turn = (e, ang) => { e.dir = ang; const c = Math.cos(ang); if (Math.abs(c) > 0.08) e.face = c < 0 ? -1 : 1; };
  const ELCOL = G.ELCOL = { 'กายภาพ': '#f2ead8', 'ไฟ': '#ff8a3a', 'น้ำ': '#5ab8ff', 'ลม': '#7af0c0', 'ดิน': '#d8a860', 'มืด': '#a070ff',
    'แสง': '#ffe680', 'พิษ': '#a6e85a', 'วิญญาณ': '#9ae8ff', 'ศักดิ์สิทธิ์': '#fff2a8', 'ไม่มีธาตุ': '#e0e0e0', '-': '#f2ead8' };
  G.elCol = el => ELCOL[el] || ELCOL[(el || '').split('/')[0]] || '#f2ead8';

  // ------------------------------------------------------------------ the run
  G.newWorld = (opts) => {
    const W = {
      t: 0, dt: 0, ents: [], proj: [], warns: [], zones: [], fx: [], nums: [], loot: [], helpers: [], allies: [],
      map: opts.map || null, cam: { x: 0, y: 0, shake: 0 }, length: opts.length || 3200, dungeon: opts.dungeon || 1, floor: opts.floor || 1,
      kind: opts.kind || 'floor', rng: G.makeRng(opts.seed || (Date.now() & 0xffff)), hitstop: 0,
      kills: 0, xpGained: 0, goldGained: 0, itemsFound: [], log: [], over: null, boss: null, events: [],
    };
    return W;
  };

  // ------------------------------------------------------------------ walking and seeing on the map
  // slide along walls; true when it touched one
  G.walk = (W, e, dx, dz, r) => {
    if (!W.map) { e.x += dx; e.z += dz; return false; }
    const q = A.move(W.map, e.x, e.z, dx, dz, r || G.clamp(e.r * 0.8, 14, 40)); e.x = q.x; e.z = q.y; return q.hit;
  };
  // nothing solid between the two points (fences and water let shots through)
  G.sees = (W, ax, az, bx, bz) => !W.map || A.lineClear(W.map, ax, az, bx, bz, 0, true);
  // how far something of radius r gets on a straight way before a wall stops it
  G.reachTo = (W, x, z, ang, len, r, low) => (W.map ? Math.min(len, A.sweep(W.map, x, z, x + Math.cos(ang) * len, z + Math.sin(ang) * len, r || 0, low)) : len);
  // the free spot nearest to (x, z), looking outwards in rings
  G.freeSpot = (W, x, z, r, from) => {
    if (!W.map) return { x, z };
    const ok = (a, b) => A.walkable(W.map, a, b) && (!from || G.sees(W, from.x, from.z, a, b));
    const fit = (a, b) => { const q = A.move(W.map, a, b, 0, 0, r || 20); return { x: q.x, z: q.y }; };
    if (ok(x, z)) return fit(x, z);
    for (let d = 40; d <= 480; d += 40) for (let i = 0; i < 12; i++) { const a = i / 12 * G.TAU, u = x + Math.cos(a) * d, v = z + Math.sin(a) * d; if (ok(u, v)) return fit(u, v); }
    return from ? { x: from.x, z: from.z } : { x, z };
  };

  // ------------------------------------------------------------------ entities
  // every entity: { id, team: 'p'|'m', x, z, r (radius), hp, maxHp, dead, flash, st: {statuses}, dir, face }
  let EID = 1;
  G.addEnt = (W, e) => { e.id = EID++; e.st = e.st || {}; e.flash = 0; e.face = e.face || 1; if (e.dir == null) e.dir = e.face < 0 ? Math.PI : 0; W.ents.push(e); return e; };
  // e.los === false: a wall stands between it and the hero (54_monsters.js looks a few times a second)
  const shows = e => e.team === 'm' && !e.dead && !e.hidden && e.los !== false;
  G.enemies = W => W.ents.filter(e => e.team === 'm' && !e.dead && !e.hidden);
  G.nearestEnemy = (W, x, z, maxD, filter) => {
    let best = null, bd = maxD || 1e9;
    for (const e of W.ents) {
      if (!shows(e) || e.untargetable) continue;
      if (filter && !filter(e)) continue;
      const d = Math.hypot(x - e.x, z - e.z) - e.r;
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  };
  G.enemiesIn = (W, test) => W.ents.filter(e => shows(e) && !e.untargetable && test(e));

  // shapes (world): circle at (x,z) radius; rectangle line from (x,z) towards an angle; cone
  G.inCircle = (e, x, z, r) => Math.hypot(e.x - x, e.z - z) <= r + e.r;
  G.inLine = (e, x, z, ang, len, wid) => {
    const dx = e.x - x, dz = e.z - z, c = Math.cos(ang), s = Math.sin(ang), along = dx * c + dz * s, side = -dx * s + dz * c;
    return along >= -e.r && along <= len + e.r && Math.abs(side) <= wid / 2 + e.r;
  };
  G.inCone = (e, x, z, ang, len, half) => {
    const dx = e.x - x, dz = e.z - z, d = Math.hypot(dx, dz);
    if (d > len + e.r) return false;
    if (d < e.r + 10) return true;
    let a = Math.atan2(dz, dx) - ang; a = Math.atan2(Math.sin(a), Math.cos(a));
    return Math.abs(a) <= half + Math.atan2(e.r, d);
  };

  // ------------------------------------------------------------------ damage
  // a hit from the player: dmg already includes the build; crits are inside the engine's average, so here a hit
  // shows as a crit 1 time in 6 with the same total (5/6 x1.0 + 1/6 x... keeps the mean: big = 1.6x, normal = 0.88x)
  G.hitEnemy = (W, e, dmg, o) => {
    o = o || {};
    if (e.dead || dmg <= 0) return 0;
    if (e.wait > 0) return 0;                                         // still rising out of the ground (events)
    if (e.immune > 0) { G.floatText(W, e.x, e.z, e.h * 0.9, 'กันไว้', '#9ad8ff', 14); return 0; }
    let d = dmg * (o.raw ? 1 : G.heroMult(W, e));                     // buffs that are on, curses and cracked armour on it
    if (e.taken) d *= e.taken;                                        // statuses on the enemy (shield, sleep ...)
    const el = o.el || 'กายภาพ';
    if (e.mon && e.mon.takes_from_element) {                          // element table of the monster (75-125%)
      const k = el === 'แสง' ? 'ศักดิ์สิทธิ์' : el;
      const m = e.mon.takes_from_element[k];
      if (m) d *= m;
    }
    if (W.player && W.player.curse > 0) d *= 0.75;
    if (e.dodge && !o.reaction && W.rng() < e.dodge) { G.floatText(W, e.x, e.z, e.h * 0.9, 'หลบ', '#c8c8d8', 14); return 0; }
    const crit = !o.noCrit && W.rng() < 1 / 6;
    d *= o.noCrit ? 1 : crit ? 1.6 : 0.88;
    if (o.gem) { W.dmgBy = W.dmgBy || {}; W.dmgBy[o.gem] = (W.dmgBy[o.gem] || 0) + d; }
    if (o.clone && W.stat) W.stat.clone.dmg += d;
    W.dealt = (W.dealt || 0) + d;
    e.hp -= d; if (W.t - (e.flashT == null ? -9 : e.flashT) > (e.boss ? 1.1 : e.kind === 'normal' ? 0.3 : 0.6)) { e.flash = e.boss ? 0.07 : 0.1; e.flashT = W.t; if (e.view) e.view.play('hurt'); }      // many small hits must not strobe
    e.lastHit = W.t; e.hurtOnce = true;
    if (e.onHurt) e.onHurt(W, e, d);
    if (!o.dotTick) { G.elemBurst(W, e.x, e.z, e.h * 0.55, o.el, crit ? 7 : 3); G.sfxHit(W, e, o.el, crit); if (crit) W.hitstop = Math.max(W.hitstop, 0.025); }
    if (o.dotTick) { if (W.rng() < 0.35) W.nums.push({ x: e.x + (W.rng() - 0.5) * 30, z: e.z, y: e.h * 0.6, t: 0, life: 0.6, v: d, key: e, col: G.elCol(o.el), vy: 40 }); }
    else G.dmgNumber(W, e, d, crit, o.el);
    if (W.player && !o.reaction) G.onPlayerHit(W, e, d);
    if (o.rx && !o.reaction) G.markEl(W, e, o.rx);                    // may set off a reaction, even with the last blow
    if (o.cc && !e.dead) { if (typeof o.cc === 'string') G.applyCC(W, e, o.cc, o.fromX); else G.applyStatus(W, e, o.cc, o.fromX, { cut: o.cut, fromZ: o.fromZ, push: o.push }); }
    if (e.hp <= 0) G.killEnemy(W, e, o);
    return d;
  };

  G.dmgNumber = (W, e, d, crit, el) => {
    const col = crit ? '#ffd23a' : (el && el !== 'กายภาพ' ? G.elCol(el) : '#ffffff');
    W.nums.push({ x: e.x + (W.rng() - 0.5) * 30, z: e.z, y: e.h * (0.75 + W.rng() * 0.3), t: 0, life: 0.8, v: d, crit, key: e, col, vy: 70 });
  };
  G.floatText = (W, x, z, y, text, col, size) => { W.nums.push({ x, z, y, t: 0, life: 1.1, text, col, size: size || 18, vy: 45 }); };

  // ------------------------------------------------------------------ projectiles
  // { x, z, y (height), vx, vz, team, dmg, r, life, pierce, hitIds, col, kind, onHit }
  G.addProj = (W, p) => { p.t = 0; p.hitIds = p.hitIds || new Set(); p.y = p.y == null ? 60 : p.y; W.proj.push(p); return p; };

  // ------------------------------------------------------------------ red ground warnings (monster attacks)
  // { shape: 'circle'|'line'|'cone'|'ring'|'room', x, z, r | ang,len,wid | half, t, tele, onFire, col, ... }
  // 'room' covers everything in sight except where safeAt(x, z) is true (behind a pillar, under a bell)
  G.addWarn = (W, w) => { w.t = 0; W.warns.push(w); if (w.dmg || w.shape === 'room') G.sfxAt(W, w.lethal ? 'lethal_warn' : 'warn', w.x == null ? null : w, { dur: w.tele }); return w; };
  G.playerInWarn = (W, w) => !!W.player && G.unitInWarn(w, W.player);
  G.unitInWarn = (w, p) => {
    const pe = { x: p.x, z: p.z, r: p.r * 0.6 };
    if (w.shape === 'circle') return G.inCircle(pe, w.x, w.z, w.r);
    if (w.shape === 'line') return G.inLine(pe, w.x, w.z, w.ang, w.len, w.wid);
    if (w.shape === 'cone') return G.inCone(pe, w.x, w.z, w.ang, w.len, w.half);
    if (w.shape === 'ring') { const d = G.dd(pe.x, pe.z, w.x, w.z); return d >= w.r0 && d <= w.r; }
    if (w.shape === 'room') return w.safeAt ? !w.safeAt(p.x, p.z) : !(w.safe || []).some(s => G.dd(pe.x, pe.z, s.x, s.z) <= s.r);
    return false;
  };

  // ground zones: lasting areas (poison pools, fire trails, the player's own fields)
  G.addZone = (W, z) => { z.t = 0; z.tick = z.tick || 0.5; z.acc = z.acc || 0; W.zones.push(z); return z; };

  // ------------------------------------------------------------------ small effects
  G.fx = (W, f) => { f.t = 0; if (G.fxMute && f.kind !== 'spark') return f; W.fx.push(f); return f; };
  G.burst = (W, x, z, y, col, n, spd, life) => {
    if (W.fx.length > 260) n = Math.min(n || 8, 3);
    for (let i = 0; i < (n || 8); i++) {
      const a = W.rng() * G.TAU, s = (spd || 180) * (0.4 + W.rng() * 0.8);
      G.fx(W, { kind: 'spark', x, z, y, vx: Math.cos(a) * s, vy: Math.abs(Math.sin(a)) * s * 0.9 + 40, vz: Math.sin(a * 1.7) * s * 0.6, life: (life || 0.45) * (0.6 + W.rng() * 0.6), col, size: 3 + W.rng() * 3 });
    }
  };
  // a few particles that move the way the element does (fire rises, water falls, wind streaks, dark drifts)
  const EL_FX = { 'ไฟ': [0, 160, -260, 0.94], 'น้ำ': [140, 60, 700, 1], 'ลม': [380, 20, 0, 0.9], 'มืด': [40, 60, -90, 0.97], 'แสง': [90, 90, 0, 0.9], 'พิษ': [50, 70, -140, 0.96], 'ดิน': [160, 150, 900, 1] };
  G.elemBurst = (W, x, z, y, el, n) => {
    const m = EL_FX[el]; const col = G.elCol(el); if (W.fx.length > 260) n = 1;
    if (!m) { G.burst(W, x, z, y, col, n || 4, 160, 0.3); return; }
    for (let i = 0; i < (n || 4); i++) {
      const s = W.rng() < 0.5 ? -1 : 1;
      G.fx(W, { kind: 'spark', x: x + (W.rng() - 0.5) * 20, z, y: y + (W.rng() - 0.5) * 20, vx: s * m[0] * (0.4 + W.rng() * 0.6), vy: m[1] * (0.3 + W.rng()), vz: 0, g: m[2], drag: m[3],
        life: 0.35 + W.rng() * 0.3, col: W.rng() < 0.3 ? '#ffffff' : col, size: 2.5 + W.rng() * 3, star: el === 'แสง' });
    }
  };
  G.shake = (W, k) => { W.cam.shake = Math.max(W.cam.shake, k); };
  G.ring = (W, x, z, r, col, life, width) => G.fx(W, { kind: 'ring', x, z, r, col, life: life || 0.35, width: width || 6 });
  G.slashArc = (W, x, z, y, dir, r, col, life, ang) => G.fx(W, { kind: 'arc', x, z, y, dir, r, col, life: life || 0.18, ang: ang || 0 });
  G.beam = (W, x, z, y, ang, len, wid, col, life) => G.fx(W, { kind: 'beam', x, z, y, ang, len, wid, col, life: life || 0.25 });
  G.bolt = (W, pts, col, life) => G.fx(W, { kind: 'bolt', pts, col, life: life || 0.2 });

  // ------------------------------------------------------------------ update of shared things
  // a delayed action on the fight's own clock (pauses with the game, unlike setTimeout)
  G.later = (W, delay, fn) => { W.events.push({ at: W.t + delay, fn }); };
  const hitsWall = (W, pr) => { if (!W.map || pr.arc) return false; const c = A.cellAt(W.map, pr.x, pr.z); return c < 0 || !(A.isWalk(W.map.cells[c]) || A.isLow(W.map.cells[c])); };
  G.updateShared = (W, dt) => {
    const p = W.player;
    if (G.Vfx && G.Vfx.ok) G.Vfx.step(W, dt);
    if (W.events.length) {
      const due = W.events.filter(ev => ev.at <= W.t);
      if (due.length) { W.events = W.events.filter(ev => ev.at > W.t); for (const ev of due) ev.fn(); }
    }
    // projectiles
    for (const pr of W.proj) {
      pr.t += dt;
      if (pr.homing && pr.target && !pr.target.dead) {
        const a = Math.atan2(pr.target.z - pr.z, pr.target.x - pr.x), sp = Math.hypot(pr.vx, pr.vz);
        const cur = Math.atan2(pr.vz, pr.vx), da = Math.atan2(Math.sin(a - cur), Math.cos(a - cur)), na = cur + G.clamp(da, -pr.homing * dt, pr.homing * dt);
        pr.vx = Math.cos(na) * sp; pr.vz = Math.sin(na) * sp;
      }
      if (pr.returnAt && pr.t > pr.returnAt && !pr.returned && p) { pr.returned = true; pr.hitIds.clear(); pr.vx = -pr.vx; pr.vz = -pr.vz; }
      pr.x += pr.vx * dt; pr.z += pr.vz * dt;
      if (pr.arc) { const k = G.clamp(pr.t / pr.life, 0, 1); pr.y = pr.y0 + Math.sin(k * Math.PI) * pr.arc; }
      if (hitsWall(W, pr)) { if (pr.returnAt && !pr.returned) { pr.t = pr.returnAt; } else { pr.life = 0; if (!pr.vfx) G.burst(W, pr.x, pr.z, pr.y, pr.col || '#fff', 4, 120, 0.25); continue; } }
      if (pr.team === 'p') {
        for (const e of W.ents) {
          if (!shows(e) || pr.hitIds.has(e.id) || (pr.only && pr.only !== e && !pr.only.dead)) continue;
          if (Math.hypot(pr.x - e.x, pr.z - e.z) <= pr.r + e.r) {
            pr.hitIds.add(e.id);
            if (pr.onHit) pr.onHit(W, pr, e); else G.hitEnemy(W, e, pr.dmg, { el: pr.el, rx: pr.rx, cc: pr.cc, fromX: pr.x, fromZ: pr.z, gem: pr.gem });
            if (!pr.pierce) { pr.life = 0; break; }
            pr.pierce--;
          }
        }
      } else if (p && !p.dead && !pr.arc) {
        if (Math.hypot(pr.x - p.x, pr.z - p.z) <= pr.r + p.r * 0.6 && pr.y < 140) {
          pr.life = 0; if (pr.volley) { if (pr.volley.hit) continue; pr.volley.hit = true; }      // close to a field boss the whole fan would land at once
          G.hurtPlayer(W, pr.dmg, { magic: pr.magic, el: pr.el, from: pr.src, dodgeable: true, status: pr.status, how: pr.how });
        } else for (const a of W.allies) if (!a.dead && Math.hypot(pr.x - a.x, pr.z - a.z) <= pr.r + a.r * 0.6 && pr.y < 140) { pr.life = 0; G.hurtAlly(W, a, pr.dmg, { magic: pr.magic, el: pr.el, from: pr.src }); break; }
      }
      if (pr.arc && pr.t >= pr.life && pr.onLand) pr.onLand(W, pr);
    }
    W.proj = W.proj.filter(pr => pr.t < pr.life);

    // warnings
    for (const w of W.warns) {
      w.t += dt;
      if (!w.fired && w.t >= w.tele) {
        w.fired = true;
        if (w.dmg || w.lethal) for (const a of W.allies) if (!a.dead && G.unitInWarn(w, a)) G.hurtAlly(W, a, w.dmg, { magic: w.magic, el: w.el, from: w.src, lethal: w.lethal });
        if (G.playerInWarn(W, w) && (w.dmg || w.lethal)) G.hurtPlayer(W, w.dmg, { magic: w.magic, el: w.el, status: w.status, from: w.src, lethal: w.lethal, telegraphed: true, push: w.push, pushFrom: w, dodgeable: w.dodgeable });
        if (w.onFire) w.onFire(W, w);
        if (w.shape === 'circle') { G.ring(W, w.x, w.z, w.r, w.col || '#ff5a4a', 0.3, 10); G.burst(W, w.x, w.z, 10, w.col || '#ff8a5a', 10, 220); }
        if (w.shake) { G.shake(W, w.shake); if (w.shake >= 6) G.sfxAt(W, 'boom', w); }
      }
    }
    W.warns = W.warns.filter(w => !w.fired || w.t < w.tele + 0.25);

    // zones
    for (const zn of W.zones) {
      zn.t += dt; zn.acc += dt;
      if (zn.follow && !zn.follow.dead) { zn.x = zn.follow.x; zn.z = zn.follow.z; }
      if (zn.acc >= zn.tick) {
        zn.acc -= zn.tick;
        if (zn.team === 'm' && p && !p.dead && G.dd(p.x, p.z, zn.x, zn.z) <= zn.r) G.hurtPlayer(W, zn.dmg, { magic: true, el: zn.el, status: zn.status, dot: true });
        if (zn.team === 'm') for (const a of W.allies) if (!a.dead && G.dd(a.x, a.z, zn.x, zn.z) <= zn.r) G.hurtAlly(W, a, zn.dmg, { magic: true, el: zn.el });
        if (zn.team === 'p') {
          const rx = zn.rxs && zn.rxs.length ? zn.rxs[(zn.n = (zn.n || 0) + 1) % zn.rxs.length] : null;
          // a field clings to whoever stood in it for a moment, so foes that run through still take its worth
          const mem = zn.clings && (zn.mem = zn.mem || new Map());
          const caught = G.enemiesIn(W, e => { const on = G.inCircle(e, zn.x, zn.z, zn.r); if (on && mem) mem.set(e.id, zn.t); return on || (mem && zn.t - mem.get(e.id) < zn.clings); }), ck = zn.crowd ? zn.crowd(caught.length) : 1;
          for (const e of caught) G.hitEnemy(W, e, zn.dmg * ck * (zn.mult ? zn.mult(e) : 1), { el: zn.el, rx, noCrit: true, cc: zn.cc, dotTick: true, gem: zn.gem, reaction: zn.reaction });
        }
        if (zn.team === 's') for (const e of G.enemiesIn(W, e => G.inCircle(e, zn.x, zn.z, zn.r))) { G.slow(e, zn.slowV, 0.6); G.blind(e, zn.blindV, 0.6); }
      }
    }
    W.zones = W.zones.filter(zn => zn.t < zn.life);

    // effects and numbers
    for (const f of W.fx) {
      f.t += dt;
      if (f.kind === 'spark') { f.x += f.vx * dt; f.y += f.vy * dt; f.z += (f.vz || 0) * dt; f.vy -= (f.g == null ? 520 : f.g) * dt; f.vx *= f.drag || 1; if (f.y < 0) { f.y = 0; f.vy *= -0.3; f.vx *= 0.6; } }
    }
    W.fx = W.fx.filter(f => f.t < f.life);
    for (const n of W.nums) { n.t += dt; n.y += n.vy * dt; n.vy *= 0.92; }
    W.nums = W.nums.filter(n => n.t < n.life);
    W.cam.shake = Math.max(0, W.cam.shake - dt * 40);
  };

  // ------------------------------------------------------------------ drawing helpers: world to the view (world px, the
  // canvas is scaled); W.cam is the view's top left corner, set by 58_draw.js from the map renderer's camera
  G.toScreen = (W, x, z, y) => [x - W.cam.x, z * TILT - (y || 0) - W.cam.y];
  G.groundPath = (ctx, W, shape, o) => {
    ctx.beginPath();
    const P = (x, z) => G.toScreen(W, x, z);
    if (shape === 'circle') { const [sx, sy] = P(o.x, o.z); ctx.ellipse(sx, sy, Math.max(0, o.r), Math.max(0, o.r * TILT), 0, 0, G.TAU); }
    else if (shape === 'ring') { const [sx, sy] = P(o.x, o.z); ctx.ellipse(sx, sy, o.r, o.r * TILT, 0, 0, G.TAU); ctx.ellipse(sx, sy, o.r0, o.r0 * TILT, 0, 0, G.TAU, true); }
    else if (shape === 'line') {
      const c = Math.cos(o.ang), s = Math.sin(o.ang), w = o.wid / 2;
      for (const [a, b] of [[0, -w], [o.len, -w], [o.len, w], [0, w]]) ctx.lineTo(...P(o.x + c * a - s * b, o.z + s * a + c * b));
      ctx.closePath();
    } else if (shape === 'cone') {
      ctx.moveTo(...P(o.x, o.z));
      for (let i = 0; i <= 16; i++) { const a = o.ang - o.half + 2 * o.half * i / 16; ctx.lineTo(...P(o.x + Math.cos(a) * o.len, o.z + Math.sin(a) * o.len)); }
      ctx.closePath();
    }
  };
})();
