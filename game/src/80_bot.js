// 80_bot.js — the automatic player: the "walk by itself" switch in the game and the tests. It steps out of red warnings,
// runs to the bells or pillars on a death move, fights the nearest enemy at its reach, walks from pack to pack and then
// to the way out. G.botSkill = the chance to notice a warning, G.botReact = seconds before it reacts (a human-like bot).
'use strict';
(function () {
  const A = G.lib('AldriaMaps', '../maps/src'), S = A.CONFIG.TILE;
  const seen = (W, w) => { if (w.botSeen == null) w.botSeen = W.rng() < (G.botSkill == null ? 1 : G.botSkill); return w.botSeen && w.t >= (G.botReact || 0); };
  // free ground at a point: walkable, in a straight line from the hero, outside every warning and enemy field
  const clear = (W, p, x, z) => (!W.map ? z > 0 && z < G.VIEW.band : A.walkable(W.map, x, z) && A.lineClear(W.map, p.x, p.z, x, z, 20));
  const danger = (W, q, but) => {
    let d = 0; for (const w of W.warns) if (!w.fired && w !== but && w.shape !== 'room' && (w.dmg || w.lethal || w.onFire) && G.unitInWarn(w, q)) d += 3;
    if (W.breath && W.breath.hits(q)) d += 4; for (const zn of W.zones) if (zn.team === 'm' && G.dd(q.x, q.z, zn.x, zn.z) < zn.r + 14) d += 1.5; return d;
  };
  // the nearest safe step out of what is about to land here
  function stepOut(W, p) {
    let best = null, bs = 1e9; const near = G.nearestEnemy(W, p.x, p.z, 400), keep = W.bot.way;
    for (const r of [70, 130, 210, 320]) {
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * G.TAU, q = { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r, r: p.r + 12 }; if (!clear(W, p, q.x, q.z)) continue;
        let s = r + danger(W, q) * 400; if (near) s -= Math.min(160, G.dd(q.x, q.z, near.x, near.z)) * 0.1; if (keep) s -= (Math.cos(a) * keep[0] + Math.sin(a) * keep[1]) * 26; if (s < bs) { bs = s; best = q; }
      }
      if (best && bs < 380) break;
    }
    return best;
  }
  // walk to a place on the map: a path, looked up again now and then
  function go(W, p, x, z, stop) {
    const B = W.bot, d = G.dd(p.x, p.z, x, z); if (d < (stop || 12)) return [0, 0];
    if (!W.map || (d < 700 && A.lineClear(W.map, p.x, p.z, x, z, 18))) { B.path = null; return [(x - p.x) / d, (z - p.z) / d]; }
    if (!B.path || !B.path.length || W.t > B.pathT || G.dd(B.gx, B.gz, x, z) > 90) { B.path = A.findPath(W.map, p.x, p.z, x, z); B.gx = x; B.gz = z; B.pathT = W.t + 1.6; }
    const L = B.path; while (L.length && G.dd(L[0].x, L[0].y, p.x, p.z) < 14) L.shift(); if (!L.length) return [0, 0];
    const dx = L[0].x - p.x, dz = L[0].y - p.z, n = Math.hypot(dx, dz) || 1; return [dx / n, dz / n];
  }
  // the nearest pack still asleep, by walking distance over the whole floor
  function nextPack(W, p) {
    const B = W.bot; if (B.pack && !B.pack.g.dead && W.t < B.packT) return B.pack; B.packT = W.t + 5; B.pack = null; if (!W.map) return null;
    const left = W.asleep.filter(q => !q.g.dead); if (!left.length || (W.cleared || 0) >= W.asleep.length * (G.botClear == null ? 1 : G.botClear)) return null;
    const f = A.distField(W.map, p.x, p.z); let bd = 1e9; for (const q of left) { const c = A.cellAt(W.map, q.g.x, q.g.y), d = c < 0 ? 1e9 : f.dist[c]; if (d < bd) { bd = d; B.pack = q; } } return B.pack;
  }
  // a chest or shrine close by, or loot on the floor
  function errand(W, p) {
    let best = null, bd = 420; for (const l of W.loot) if (!l.gold && l.t > 0.4) { const d = G.walkDist(W, l.x, l.z) || G.dd(l.x, l.z, p.x, p.z); if (d < bd) { bd = d; best = l; } } if (best) return { x: best.x, z: best.z };
    if (W.map && W.kind === 'floor' && G.botSpots !== false) for (const s of W.map.spots) if (!s.state && (s.type === 'chest' || s.type === 'shrine' || (s.type === 'event' && G.botEvents))) { const d = G.walkDist(W, s.x, s.y); if (d < 620 && d < bd + 200) { bd = d - 200; best = { x: s.x, z: s.y, spot: s }; } } return best;
  }
  // the most open way away from the crowd
  function runFrom(W, p, near) {
    const L = W.ents.filter(e => e.team === 'm' && !e.dead && G.dd(e.x, e.z, p.x, p.z) < 520); let best = null, bs = -1e9; const keep = W.bot.way2;
    for (let i = 0; i < 16; i++) { const a = i / 16 * G.TAU, c = Math.cos(a), n = Math.sin(a), len = G.reachTo(W, p.x, p.z, a, 420, 22), x = p.x + c * len, z = p.z + n * len; let s = len * 0.6 - danger(W, { x: p.x + c * 90, z: p.z + n * 90, r: 30 }) * 200; for (const e of L) s -= 9000 / Math.max(40, G.dd(e.x, e.z, p.x + c * Math.min(len, 160), p.z + n * Math.min(len, 160))); if (keep) s += (c * keep[0] + n * keep[1]) * 70; if (s > bs) { bs = s; best = [c, n]; } }
    W.bot.way2 = best; return best;
  }
  // a shot about to hit: step across its path
  function sidestep(W, p) {
    if (W.t < (W.bot.stepT || 0)) return W.bot.step; let best = null, bt = 0.55;
    for (const q of W.proj) {
      if (q.team === 'p' || q.arc) continue; const dx = p.x - q.x, dz = p.z - q.z, v2 = q.vx * q.vx + q.vz * q.vz; if (v2 < 1) continue; const t = (dx * q.vx + dz * q.vz) / v2; if (t < 0 || t > bt) continue;
      const mx = dx - q.vx * t, mz = dz - q.vz * t; if (Math.hypot(mx, mz) > q.r + p.r * 0.6 + 12) continue; if (q.botSeen == null) q.botSeen = W.rng() < (G.botSkill == null ? 0.85 : G.botSkill); if (!q.botSeen) continue;
      const n = Math.sqrt(v2), s = (mx * -q.vz + mz * q.vx) >= 0 ? 1 : -1; for (const k of [s, -s]) { const c = [-q.vz / n * k, q.vx / n * k]; if (clear(W, p, p.x + c[0] * 60, p.z + c[1] * 60) && !danger(W, { x: p.x + c[0] * 60, z: p.z + c[1] * 60, r: p.r })) { best = c; bt = t; break; } }
    }
    if (best) { W.bot.step = best; W.bot.stepT = W.t + 0.16; } return best;
  }
  G.botInput = (W, input) => {
    const p = W.player; input.mx = input.mz = 0; if (!p || p.dead || W.over) return; const B = W.bot || (W.bot = { stuckT: 0, side: 1 });
    let mv = null, flee = false;
    // 1. a death move: to the nearest place that is safe
    const room = W.warns.find(w => !w.fired && w.shape === 'room' && seen(W, w)), safe = W.safeSpots || (room && room.safe) || null;
    if (safe && safe.length) {
      let q = null, bd = 1e9; for (const s of safe) { const d = W.map ? A.distField ? G.walkDist(W, s.x, s.z) : 0 : G.dd(p.x, p.z, s.x, s.z), k = Math.min(d, 1e8) + G.dd(p.x, p.z, s.x, s.z) * 0.01; if (k < bd) { bd = k; q = s; } }
      const need = room ? !(room.safeAt ? room.safeAt(p.x, p.z) : G.dd(p.x, p.z, q.x, q.z) < q.r * 0.6) : G.dd(p.x, p.z, q.x, q.z) > q.r * 0.6; mv = need ? go(W, p, q.x, q.z, Math.min(24, q.r * 0.4)) : [0, 0]; flee = true;
      if (need && room && G.dd(p.x, p.z, q.x, q.z) > 200 && p.dodgeCd <= 0) input.dodge = true;
    }
    // the charm song: away from the singer, and a dodge to break it
    if (!mv && p.pull && W.boss) { const a = Math.atan2(p.z - W.boss.z, p.x - W.boss.x); mv = [Math.cos(a), Math.sin(a)]; flee = true; if (p.dodgeCd <= 0) input.dodge = true; }
    // 2. red warnings and burning ground under the hero
    if (!mv) {
      const hot = W.warns.find(w => !w.fired && w.shape !== 'room' && (w.dmg || w.lethal || w.onFire) && seen(W, w) && G.unitInWarn(w, { x: p.x, z: p.z, r: p.r + 8 })), burn = !hot && (!!(W.breath && W.breath.hits(p)) || W.zones.some(zn => zn.team === 'm' && G.dd(p.x, p.z, zn.x, zn.z) < zn.r + 10));
      if (hot || burn) {
        const q = stepOut(W, p); if (q) { const d = G.dd(p.x, p.z, q.x, q.z); mv = [(q.x - p.x) / d, (q.z - p.z) / d]; B.way = mv; B.wayT = W.t + 0.35; flee = true; const left = hot ? hot.tele - hot.t : 9; if (hot && p.dodgeCd <= 0 && (left < d / 200 + 0.05 || (hot.lethal && left < 0.7))) input.dodge = true; }
      } else if (B.way && W.t > B.wayT) B.way = null;
    }
    if (!mv) { const q = sidestep(W, p); if (q) mv = q; }
    // hurt: back off until the wounds close, and rest before waking the next pack
    if (!mv && W.map) {
      const f = p.hp / p.maxHp, near = G.nearestEnemy(W, p.x, p.z, 420), big = W.boss && !W.boss.dead; if (B.rest ? f > 0.8 : f > 0.34) B.rest = false; else if (f < 0.34) B.rest = true;
      if (big && f < 0.34 && W.t > (B.breakT || 0)) { B.breakT = W.t + 26; B.away = W.t + 8; } if (B.rest && near && (!big || W.t < B.away)) { const q = runFrom(W, p, near); if (q) { mv = q; flee = true; if (p.dodgeCd <= 0 && G.dd(near.x, near.z, p.x, p.z) < near.r + 70) input.dodge = true; } } else if (!near && f < 0.7 && !W.ents.some(e => e.team === 'm' && !e.dead && G.dd(e.x, e.z, p.x, p.z) < 760)) mv = [0, 0];
    }
    // 3. fight: the nearest awake enemy, at the reach of the main attack; ranged heroes step back when it gets close
    if (!mv) {
      const boss = W.boss && !W.boss.dead && W.boss.los !== false && !W.boss.untargetable ? W.boss : null; let e = G.nearestEnemy(W, p.x, p.z, 720, q => !W.map || G.dd(q.x, q.z, p.x, p.z) < 300 || G.walkDist(W, q.x, q.z) < 1400) || boss;      // not those across a wall or water, a long way round
      const it = !e || G.dd(e.x, e.z, p.x, p.z) > 420 ? errand(W, p) : null; if (it && it.spot && G.spotHere(W) === it.spot) { G.useSpot(W); }
      if (!e && !it) { let bd = 1e9; for (const q of W.ents) if (q.team === 'm' && !q.dead && !(q.wait > 0) && !q.untargetable && !q.hidden) { const d = W.map ? G.walkDist(W, q.x, q.z) : G.dd(q.x, q.z, p.x, p.z); if (d < bd) { bd = d; e = q; } } if (e && bd === Infinity) e = null; }
      if (it) mv = go(W, p, it.x, it.z);
      else if (e) {
        const g = p.mainGem, melee = !g || g.reach_th === 'ประชิด', want = (melee ? 52 : Math.min(300, G.reachOf ? G.reachOf(g) * 0.75 : 260)) + e.r, d = G.dd(p.x, p.z, e.x, e.z);
        if (e.los === false || d > want) mv = go(W, p, e.x, e.z); else if (!melee && d < want * 0.5) { const a = Math.atan2(p.z - e.z, p.x - e.x); for (const t of [0, 0.7, -0.7, 1.4, -1.4]) { const x = p.x + Math.cos(a + t) * 90, z = p.z + Math.sin(a + t) * 90; if (clear(W, p, x, z) && !danger(W, { x, z, r: 30 })) { mv = [Math.cos(a + t), Math.sin(a + t)]; break; } } }
        mv = mv || [0, 0];
      }
    }
    // 4. nothing awake: the next pack, then the way out
    if (!mv && W.map) {
      const q = nextPack(W, p); if (q) mv = go(W, p, q.g.x, q.g.y);
      else if (W.exit && !W.exit.locked) mv = go(W, p, W.exit.x, W.exit.y, 20); else if (W.kind === 'boss' && W.boss) mv = go(W, p, W.boss.x, W.boss.z, 300);
    }
    if (!mv) mv = [0, 0];
    if (!flee && danger(W, { x: p.x + mv[0] * 60, z: p.z + mv[1] * 60, r: p.r }) > 2 && !danger(W, p)) mv = [0, 0];                    // do not walk into something about to land
    // wants to walk but does not get anywhere: a step to the side, then look for a new path
    if (mv[0] || mv[1]) { if (Math.hypot(p.vx, p.vz) < 24 && p.busy <= 0 && !(p.stun > 0 || p.root > 0 || p.sleep > 0)) { B.stuckT += 1 / 60; if (B.stuckT > 0.45) { B.side = -B.side; B.asideT = W.t + 0.4; B.stuckT = 0; B.path = null; B.stuck = (B.stuck || 0) + 1; } } else B.stuckT = Math.max(0, B.stuckT - 1 / 30); }
    if (B.asideT > W.t) mv = [mv[0] * 0.3 - mv[1] * B.side, mv[1] * 0.3 + mv[0] * B.side];
    input.mx = mv[0]; input.mz = mv[1];
  };

  // ------------------------------------------------------------------ whole runs without drawing (tests; in node or a page)
  G.testRun = (no, o) => { const d = G.MON.difficulty[(o && o.dif) || 0] || {}; return { pl: G.pl, dungeon: no, dif: { hp: d.hp || 1, dmg: d.dmg || 1, elite_mods: d.elite_mods || 1 }, difIndex: (o && o.dif) || 0, seed: (o && o.seed) || 7, stats: G.statsOf(G.pl), anim: (o && o.anim) || G.testAnim, floor: 1, hpCarry: 1, totals: {} }; };
  G.testAnim = { info: () => ({ dur: 0.6, hits: [0.29] }), play() {}, playFit() {}, locomote() {}, update() {} };
  // one floor by the automatic player: { floor, t, win, kills, ... }
  G.playFloor = (run, f, o) => {
    o = o || {}; run.floor = f; const W = G.W = run.pit ? G.makePitWorld(run) : G.startFloor(run, f), max = (o.max || 900) * 60, was = G.botOn; G.botOn = true; let i = 0, idle = 0, lx = 0, lz = 0, far = 0;
    const lv0 = run.pl.level; for (; i < max && !W.over; i++) { G._readInput(); G.tickFight(1 / 60); if (!(i % 600)) { const p = W.player, k = W.kills + '|' + Math.round(W.dealt || 0); if (G.dd(p.x, p.z, lx, lz) < 60 && k === W._k) idle++; far += G.dd(p.x, p.z, lx, lz); lx = p.x; lz = p.z; W._k = k; } }
    G.botOn = was; const p = W.player, b = W.boss; run.hpCarry = Math.min(1, p.hp / p.maxHp + 0.35); if (run.pl.level !== lv0) run.stats = G.statsOf(run.pl);
    return { floor: f, t: +W.t.toFixed(1), win: !!(W.over && W.over.win), over: W.over || 'timeout', kills: W.kills, of: W.total, cleared: (W.cleared || 0) + '/' + W.asleep.length, hp: +(p.hp / p.maxHp).toFixed(2), low: +(W.lowHp == null ? 1 : W.lowHp).toFixed(2), lv: run.pl.level, xp: W.xpGained, gold: W.goldGained, items: W.itemsFound.length, taken: +((W.dmgTaken || 0) / p.maxHp).toFixed(2), stuck: (W.bot && W.bot.stuck) || 0, idle, by: Object.fromEntries(Object.entries(W.hurtBy || {}).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => [k, +(v / p.maxHp).toFixed(2)])), last: W.over && !W.over.win ? W.lastBlow : undefined, dps: Math.round((W.dealt || 0) / W.t), boss: b ? { name: b.name, L: b.L, hp: +(b.hp / b.maxHp).toFixed(2), t: +(b.fightT || 0).toFixed(1) } : null, W };
  };
  // three floors and the boss; stops at a death unless o.retry
  G.playRun = (no, o) => {
    const run = G.run = G.testRun(no, o), out = []; for (let f = (o && o.from) || 1; f <= 4; f++) { let r = G.playFloor(run, f, o); out.push(r); if (!r.win && o && o.retry) { run.hpCarry = 1; r = G.playFloor(run, f, o); out.push(r); } if (!r.win) break; }
    const last = out[out.length - 1]; if (last.win && last.floor === 4) G.firstClear(G.pl, no); return out;
  };
  // the meteor pit: floors until the bar is full, then its guardian
  G.playPit = (P, o) => { const run = G.run = Object.assign(G.testRun(1, o), { pit: P, dif: G.pitDif(P) }), out = []; for (let i = 0; i < 9; i++) { const r = G.playFloor(run, 1, Object.assign({ max: 960 }, o)); r.pit = +(run.pitTime || 0).toFixed(0); r.guard = !!r.W.pitBoss; out.push(r); if (!r.win || r.guard) break; } return out; };
  // damage check: dummies in front of the hero for `secs`, their HP bar running down like a boss's (some skills finish
  // off the weak); returns dealt / (sheet DPS x time). n > 3 = the pack value
  G.dpsCheck = (sin, level, secs, o) => {
    o = o || {}; if (sin) { G.pl = G.testHero(sin, level, o.style); } const run = G.run = G.testRun(1, { seed: o.seed || 5 }), n = o.n || 1; run.dummies = n; const W = G.W = G.makeDummyWorld(run), p = W.player, e = W.ents[0]; p.x = e.x - e.r - (p.mainGem.reach_th === 'ประชิด' ? 60 : 180); p.z = e.z;
    let from = 0, t0 = 0; const N = Math.round((secs || 60) * 60); for (let i = 0; i < N; i++) { G.input.mx = G.input.mz = 0; for (const q of W.ents) q.hp = q.maxHp * Math.max(0.02, 1 - i / N); G.tickFight(1 / 60); if (i === 300) { from = W.dealt || 0; t0 = W.t; } } const st = p.st, dps = ((W.dealt || 0) - from) / (W.t - t0), sheet = n > 3 ? st.dpsPack : st.dps;      // on the fight's own clock: it stands still for a moment at a heavy blow
    return { sin: G.pl.sin, style: G.pl.style, level: G.pl.level, n, sheet: Math.round(sheet), game: Math.round(dps), ratio: +(dps / sheet).toFixed(2), main: st.main, by: Object.fromEntries(Object.entries(W.dmgBy || {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, +(v / Math.max(1, W.dealt)).toFixed(2)])) };
  };
  // a hero of a sin at a level with the build of a style, wearing what a typical player wears at that level
  G.testHero = (sin, level, style) => { const pl = G.blankHero(sin, style); pl.level = level; pl.cleared = G.MON.dungeons.find(d => level <= d.lv[1]).no - 1; G.sys.setPlayer(pl.inv, { lv: level }); G.autoBuild(pl); if (level > 1) G.typicalGear(pl); else G.starterGear(pl, G.weaponOf(pl)); G.autoBuild(pl); return pl; };
  // jump straight into a floor of a dungeon at a level (tests and pictures); floor 4 = the boss
  G.debugJump = (no, floor, level, sin, style) => { G.pl = G.testHero(sin || 'หยิ่งผยอง', level || G.dunInfo(no).lv[0], style); G.pl.cleared = Math.max(G.pl.cleared, no - 1); return G.jumpTo ? G.jumpTo(no, floor) : null; };
})();
