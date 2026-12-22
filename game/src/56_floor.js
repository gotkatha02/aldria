// 56_floor.js — a dungeon run on the random maps of game/maps: floor 1 -> floor 2 (elites) -> floor 3 (the mini-boss) ->
// the boss room -> town. Packs sleep where the map put them and wake when the hero comes near; only awake ones are
// worked out. Also the meteor pit, the training yard, the town, chests, shrines and events, loot and experience.
'use strict';
(function () {
  const A = G.lib('AldriaMaps', '../maps/src'), S = A.CONFIG.TILE;
  const WAKE = 640, SLEEP = 1700, CROWD = 110;

  G.dunInfo = no => G.MON.dungeons.find(d => d.no === no);
  // floors follow the player inside the dungeon's range; the boss is two levels ahead, up to the top of the range (GDD 3)
  G.monLevelFor = (no, plL, boss) => {
    const d = G.dunInfo(no), lo = d.lv[0], hi = d.lv[1];
    return G.clamp(plL + (boss ? 2 : 0), lo, hi);
  };
  // walking distance from the hero in px (from the shared field), or Infinity
  G.walkDist = (W, x, z) => { if (!W.map || !W.field) return 0; const c = A.cellAt(W.map, x, z), d = c < 0 ? 1e9 : W.field.dist[c]; return d >= 1e9 ? Infinity : d / 5 * S; };

  // ------------------------------------------------------------------ a world on a map
  function onMap(run, map, o) {
    const W = G.newWorld(Object.assign({ map, dungeon: map.dungeon === 'town' ? 0 : map.dungeon, seed: (run.seed + (o.salt || 0)) >>> 0 }, o));
    W.run = run; W.pl = run.pl; W.dif = run.dif; W.safe = !!map.safe; W.look = map.look || [];
    W.fog = new A.Fog(map); W.exit = map.exits[0] || null; W.exitField = W.exit ? A.distField(map, W.exit.x, W.exit.y) : null;
    W.asleep = map.groups.map(g => ({ g, on: false })); W.total = map.monsters.length;
    W.spots = A.Spots ? new A.Spots(map) : null; W.feel = null; W.cages = [];
    return W;
  }
  function enter(W, run) {
    const p = G.makePlayer(W, run.pl, run.stats, run.anim); W.fog.update(p.x, p.z);
    if (run.hpCarry != null) p.hp = Math.max(1, Math.min(p.maxHp, run.hpCarry * p.maxHp));
    G.turn(p, Math.PI / 2); W.field = A.distField(W.map, p.x, p.z, { max: 1700 });
    return p;
  }
  // how a dungeon looks on the harder levels (game/maps LOOKS): hard wears one that suits the place, torment one or two drawn
  // by the run, the ones that shorten the sight only from torment III on
  const SUITS = ['', 'storm', 'poison', 'gold', 'spirit', 'ice', 'blood', 'star'], CALM = ['fire', 'ice', 'poison', 'storm', 'blood', 'gold', 'star', 'spirit'], ALL = CALM.concat('dark', 'mist');
  G.LOOK_TH = { fire: 'ไฟ', ice: 'น้ำแข็ง', poison: 'พิษ', storm: 'พายุ', dark: 'มืด', mist: 'หมอก', blood: 'จันทร์เลือด', gold: 'ทอง', star: 'เศษดาว', spirit: 'วิญญาณ' };
  G.nightmare = (no, dif, seed) => { if (!dif) return []; if (dif === 1) return [SUITS[no]]; const r = G.makeRng(seed + no * 131), L = (dif >= 4 ? ALL : CALM).slice(), out = []; for (let i = 0; i < (dif >= 4 ? 2 : 1); i++) out.push(L.splice(Math.floor(r() * L.length), 1)[0]); return out; };
  G.startFloor = (run, floor) => {
    if (G.eg) floor = G.eg.floor(run, floor);                          // farm runs (game/endgame): two floors and the boss, with keys and modifiers
    const pl = run.pl, no = run.dungeon, boss = floor === 4;
    let lv = G.monLevelFor(no, pl.level, boss); if (run.difIndex) lv = run.difIndex >= 2 ? 99 : Math.min(99, lv + 3); if (G.eg) lv = G.eg.level(run, lv, boss);
    if (run.look === undefined) run.look = G.nightmare(no, run.difIndex || 0, run.seed);
    const map = A.generate({ dungeon: no, floor: boss ? 'boss' : floor, difficulty: run.difIndex || 0, level: lv, seed: run.seed + ':' + no, mods: run.mods, look: run.look });
    const W = onMap(run, map, { floor, kind: boss ? 'boss' : 'floor', salt: floor * 101 }); W.monLevel = lv; enter(W, run);
    if (boss) bossRoom(W, map); G.tell('floor', { dungeon: no, floor, boss, difficulty: run.difIndex || 0 });
    return W;
  };
  function bossRoom(W, map) {
    const m = map.monsters[0]; W.bossDef = W.pit && G.eg ? G.eg.guard(W).def : G.monInfo(m.name); W.asleep = []; m.level = W.monLevel;
    G.later(W, 0.7, () => {
      const b = W.pit && G.eg ? G.eg.spawnGuard(W, m) : G.spawnMon(W, m.name, W.monLevel, { x: m.x, z: m.y, kind: 'boss', m }); b.atkT = 1.6; for (const s of b.skills) s.cdT = Math.max(s.cdT, 2);
      if (G.onBoss) G.onBoss(W, b); else if (G.banner) G.banner(b.name, (G.MON.bosses[b.name] || {}).sin_mech || '', 'boss');      // the intro scene of game/scenes, or a plain banner
      G.shake(W, 10);
    });
  }

  // ------------------------------------------------------------------ packs wake and fall asleep again
  function packs(W) {
    const p = W.player, wake = WAKE + (G.eg ? G.eg.wake(W) : 0); let up = 0; for (const e of W.ents) if (e.team === 'm' && !e.dead) up++;
    for (const q of W.asleep) {
      const g = q.g; if (g.dead) continue; const far = G.dd(g.x, g.y, p.x, p.z);
      if (!q.on) {
        if (far > wake + 260) continue; const d = G.walkDist(W, g.x, g.y);
        if (!(d < wake || (far < 460 && G.sees(W, p.x, p.z, g.x, g.y))) || (up > CROWD && far > 330)) continue;
        q.on = true; q.ents = [];
        for (let i = g.first; i < g.first + g.count; i++) {
          const m = W.map.monsters[i]; if (m.dead) continue;
          const e = G.spawnMon(W, m.name, W.monLevel, { x: m.x, z: m.y, kind: m.kind, mods: m.mods, m }); if (m.left != null) e.hp = e.maxHp * m.left;
          G.turn(e, G.angTo(e, p)); q.ents.push(e); up++;
          if (m.stray) e.stray = m.stray; if (m.kind !== 'normal') G.floatText(W, e.x, e.z, e.h + 40, (m.kind === 'elite' ? 'อีลิท: ' : 'มินิบอส: ') + e.name, m.kind === 'elite' ? '#7dc4ff' : '#ffb03c', 23);
        }
      } else {
        const left = q.ents.filter(e => !e.dead); if (!left.length) { g.dead = true; W.cleared = (W.cleared || 0) + 1; continue; }
        if (far > SLEEP && left.every(e => G.dd(e.x, e.z, p.x, p.z) > SLEEP && W.t - (e.lastHit || -99) > 6)) {
          for (const e of left) { e.m.left = e.hp / e.maxHp; e.m.view = e.view; e.m.e = null; } const gone = new Set(left); W.ents = W.ents.filter(e => !gone.has(e)); q.on = false;
          let x = 0, y = 0; for (const e of left) { x += e.x; y += e.z; } g.x = x / left.length; g.y = y / left.length; const c = A.toGrid(g.x, g.y); g.u = c.u; g.v = c.v;
        } else { const e = left[0]; g.x = e.x; g.y = e.z; const c = A.toGrid(e.x, e.z); g.u = c.u; g.v = c.v; }       // the minimap follows the pack
      }
    }
  }

  // ------------------------------------------------------------------ chests, shrines and events (game/maps/src/spots.js)
  function feelOf(buffs) { if (!buffs.length) return null; const f = { move: 1, attackSpeed: 1, area: 1, size: 1 }; for (const b of buffs) for (const k in b.set) f[k] = k in { move: 1, attackSpeed: 1, area: 1, size: 1 } ? f[k] * b.set[k] : b.set[k]; return f; }
  G.applySpots = (W, out) => {
    const p = W.player; if (!out) return;
    for (const m of out.spawn) { const e = G.spawnMon(W, m.name, m.level, { x: m.x, z: m.y, kind: m.kind, mods: m.mods, m, wait: m.wait, hpMult: m.hp, minion: m.kind === 'normal' && !m.gold }); e.xp = G.xpFor(m.kind, m.level); if (m.gold) { e.golden = true; e.skills = []; } e.event = true; }
    for (const m of out.gone) if (m.e) G.dropDead(W, m.e);
    W.buffs = out.buffs; W.feel = feelOf(out.buffs);
    for (const h of out.hits) {
      G.ring(W, h.x, h.y, h.r, '#ff9a3c', 0.42, 12); G.burst(W, h.x, h.y, 20, '#ffb050', 14, 280); G.sfxAt(W, 'boom', { x: h.x, z: h.y });
      for (const e of W.ents) if (e.team === 'm' && !e.dead && !(e.wait > 0) && G.inCircle(e, h.x, h.y, h.r)) G.hitEnemy(W, e, e.maxHp * (e.kind === 'normal' ? h.mob : h.big), { raw: true, noCrit: true, dotTick: true, el: 'ไฟ', gem: 'แรงระเบิดของศาล' });
      if (h.player && G.dd(p.x, p.z, h.x, h.y) < h.r + 10 && !(p.iframe > 0)) G.hurtPlayer(W, 0.001 + p.maxHp * h.player, { dot: true, flat: true });
    }
    for (const q of out.pull) { G.ring(W, q.x, q.y, q.r, '#b07bff', 0.5, 9); for (const e of W.ents) { if (e.team !== 'm' || e.dead || e.heavy) continue; const d = G.dd(e.x, e.z, q.x, q.y); if (d < q.r && d > 50) { const k = Math.min(1, (d - 46) / d); e.kx = (e.kx || 0) + (q.x - e.x) * k; e.kz = (e.kz || 0) + (q.y - e.z) * k; } } }
    for (const a of out.allies) spirit(W, a);
    for (const d of out.drops) { const roll = []; for (const k in d.rolls) for (let i = 0; i < d.rolls[k]; i++) roll.push(k); G.dropAt(W, d.x, d.y, roll, d.level || W.monLevel); if (d.tier) { G.sfxAt(W, 'chest', { x: d.x, z: d.y }); G.ring(W, d.x, d.y, 90, '#ffd34e', 0.5, 9); } }
    for (const e of W.ents) if (e.goal) e.goal = null; for (const g of out.goals) { const e = W.ents.find(q => q.m && q.m.id === g.id); if (e) e.goal = { x: g.x, z: g.y, speed: g.speed }; }
    for (const c of out.cost) if (c.hp) p.hp = Math.max(1, p.hp * (1 - c.hp));
    for (const s of out.say) if (G.say) G.say(s);
  };
  // a slain monster gets up and fights for the hero for a while (the shrine of spirits)
  function spirit(W, a) {
    const p = W.player, body = G.bodyOf(a.name); const s = { id: 's' + W.t.toFixed(3) + a.x.toFixed(0), ally: true, spirit: true, team: 'p', gem: { element: 'วิญญาณ', name: 'ศาลปลุกวิญญาณ', s: { every: 0.8 } }, x: a.x, z: a.y, r: body.r, h: body.h, look: a.name, face: 1, dir: 0, vx: 0, vz: 0,
      hp: p.maxHp * 0.15, maxHp: p.maxHp * 0.15, life: a.dur, full: a.dur, dps: p.dps * 0.12, every: 0.8, atkT: 0.4, iframe: 0.4, born: W.t, slot: W.rng() * G.TAU, st: {}, flash: 0, anim: G.spiritAnim ? G.spiritAnim(W, a.name) : null };
    W.allies.push(s); G.burst(W, a.x, a.y, 40, '#7fe8a0', 8, 140, 0.5);
  }
  // the spot the hero stands on and can use now, or null
  G.spotHere = W => { const p = W.player; if (!W.map || !p) return null; const s = A.spotAt(W.map, p.x, p.z); return s && !s.state ? s : null; };
  G.useSpot = W => { const s = G.spotHere(W); if (!s) return null; if (W.safe) return s; G.sfx(s.type === 'shrine' ? 'shrine' : s.type === 'event' ? 'event' : 'ui_tap'); G.tell('spot', { type: s.type, kind: s.kind || s.id, name: s.name }); G.applySpots(W, W.spots.start(s, { x: W.player.x, y: W.player.z })); return s; };

  // ------------------------------------------------------------------ meteor pit (GDD 2: levels 1-150, 15 minutes, fill
  // the bar by killing, then the guardian; monsters are level 99, HP x1.0096^(P-1), damage x1.005^(P-1))
  G.PIT = G.D.survival.PIT;
  G.pitDif = P => ({ hp: Math.pow(G.PIT.hp_per_level, P - 1), dmg: Math.pow(G.PIT.dmg_per_level, P - 1), elite_mods: P >= 50 ? 3 : P >= 20 ? 2 : 1 });
  G.pitDifIndex = P => (P >= 65 ? 5 : P >= 50 ? 4 : P >= 35 ? 3 : P >= 20 ? 2 : 1);           // its drops: like the difficulty this level opens
  G.makePitWorld = (run) => {
    const pit = run.pitGame = run.pitGame || new A.MeteorPit({ seed: run.seed, tier: run.pit }), boss = pit.full, map = boss ? (G.eg ? G.eg.room(run, pit) : pit.bossRoom()) : pit.next();
    const W = onMap(run, map, { floor: boss ? 4 : pit.floorNo, kind: 'pit', salt: pit.floorNo * 977 }); W.monLevel = 99; W.pit = pit; W.pitBoss = boss; enter(W, run);
    if (boss) { bossRoom(W, map); W.asleep = []; } G.tell('floor', { dungeon: map.dungeon, floor: W.floor, boss, pit: run.pit });
    return W;
  };
  G.pitKill = (W, e) => { if (W.pit && !W.pitBoss && W.pit.kill({ kind: e.kind })) { W.pitDone = W.t; if (G.banner) G.banner('แถบเต็มแล้ว', 'กำลังเปิดห้องผู้เฝ้าหลุม', 'boss'); G.sfx('quest'); } };

  // ------------------------------------------------------------------ training: dummies that never die and a live damage
  // meter next to the build's sheet DPS (try gems, runes and items without risk)
  G.makeDummyWorld = (run) => {
    const map = A.generate({ dungeon: 1, floor: 'boss', seed: 5, level: run.pl.level }); map.monsters.length = 0; map.groups = [];
    const W = onMap(run, map, { floor: 0, kind: 'dummy' }); W.monLevel = run.pl.level; W.fog.all();
    const c = A.toWorld(map.w / 2 + 0.5, map.h / 2 + 0.5); enter(W, run); W.player.x = c.x - 150; W.player.z = c.y; W.exit = null;
    const dummy = (x, z, big) => {
      const e = G.spawnMon(W, 'หุ่นไล่กาคาวบอย', run.pl.level, { x, z, kind: 'normal', label: big ? 'หุ่นฝึก (เป้าเดียว)' : 'หุ่นฝึก', size: big ? 0.8 : 0.6, minion: true });
      e.hp = e.maxHp = 1e15; e.speed = 0; e.skills = []; e.atkT = 1e12; e.mon = null; e.gold = false; e.heavy = true; e.dummy = true; e.look0 = true; G.turn(e, Math.PI * 0.8);
      return e;
    };
    G.setDummies = (W, n) => {                       // one target, or a pack close enough for chains and blasts
      run.dummies = W.dummies = n; for (const e of W.ents) G.dropDead(W, e, true); W.ents = []; W.warns = []; W.zones = []; W.meter = [];
      const e = dummy(c.x, c.y, true); e.trainer = true;
      for (let i = 0; i < n - 1; i++) { const a = -0.9 + i * 0.45; dummy(c.x + Math.cos(a) * 130, c.y + Math.sin(a) * 130, false); }
    };
    G.setDummies(W, run.dummies || 6);
    return W;
  };

  // ------------------------------------------------------------------ the town: nothing to fight, places to use
  G.makeTown = run => {
    const map = A.generate({ dungeon: 'town', cleared: run.pl.cleared || 0 }), W = onMap(run, map, { floor: 0, kind: 'town' });
    W.monLevel = run.pl.level; enter(W, run); W.player.auras.length = 0; W.events = []; return W;
  };

  // ------------------------------------------------------------------ each step
  G.updateFloor = (W, dt) => {
    const p = W.player; if (!p) return;
    if (W.kind === 'dummy') { W.meter.push([W.t, W.dealt || 0]); while (W.meter.length && W.meter[0][0] < W.t - 10) W.meter.shift(); return; }
    if (!W.map) return; if (G.pet) G.pet.tick(W, dt);                 // AldriaPets walks and fetches coins (game/pets/src/plug.js)
    if (W.fog.update(p.x, p.z)) W.seenT = W.t;
    const room = A.openSecrets(W.map, W.fog, p.x, p.z); if (room) { G.sfx('event'); if (G.say) G.say('พบห้องลับ'); }
    if (W.kind === 'town') return;
    if (W.spots) { const dead = W.fresh || []; W.fresh = []; G.applySpots(W, W.spots.tick(dt, { x: p.x, y: p.z, dead })); }
    if ((W.packT = (W.packT || 0) - dt) <= 0) { W.packT = 0.15; packs(W); }
    // stone walls thrown up around the hero (an elite's power): inside until they crumble
    if (W.cages.length) { W.cages = W.cages.filter(c => c.until > W.t); for (const c of W.cages) { const d = G.dd(p.x, p.z, c.x, c.z); if (d > c.r - 24 && d < c.r + 40) { const k = (c.r - 24) / d; G.walk(W, p, (c.x + (p.x - c.x) * k) - p.x, (c.z + (p.z - c.z) * k) - p.z, 22); } } }
    if (W.pit && !W.over) {
      const T = W.run.pitTime = (W.run.pitTime || 0) + dt; if (T > W.pit.time) { W.over = { win: false, reason: 'หมดเวลา' }; return; }
      if (W.pitDone && W.t - W.pitDone > 1.6) { W.over = { win: true, next: true }; return; }
    }
    if (W.bossDead) { W.endT = (W.endT || 0) + dt; if (W.exit) W.exit.locked = false; }
    // standing on the way out for a moment leaves the floor
    const e = W.exit, open = e && !e.locked && (W.kind !== 'boss' || W.endT > 1.5) && (!W.pitBoss || W.bossDead);
    W.exitT = open && G.dd(p.x, p.z, e.x, e.y) < 74 ? (W.exitT || 0) + dt : 0;
    if (W.exitT > 0.55 && !W.over) W.over = W.pitBoss ? { win: true, pit: true } : W.kind === 'boss' ? { win: true, boss: true } : { win: true, next: true };
    pickUp(W, dt, p);
  };
  function pickUp(W, dt, p) {
    if (G.pet) G.pet.pick(W);
    for (const l of W.loot) {
      l.t += dt; if (l.taken || l.t < 0 || l.pet) continue;             // l.pet: AldriaPets is on its way to it
      const d = G.dd(l.x, l.z, p.x, p.z);
      if (l.gold) {
        if (l.spilt ? d < 90 : l.t > 0.35 && d < 700) { const k = Math.min(1, dt * 7); l.x += (p.x - l.x) * k; l.z += (p.z - l.z) * k; }
        if (d < 34) { l.taken = true; W.goldGained += l.gold; W.pl.inv.gold += l.gold; G.sfx('gold'); }
      } else if (l.t > 0.5 && d < 170 && d >= 56) { const k = Math.min(1, dt * 5); l.x += (p.x - l.x) * k; l.z += (p.z - l.z) * k; }
      else if (d < 56 && l.t > 0.4) {
        l.taken = true; const r = G.sys.collect(W.pl.inv, { items: [l.item], gold: 0, tokens: {} }); W.itemsFound.push(l.item); G.tell('loot', r);
        G.sfx('pickup'); if (r.salvaged.length) G.floatText(W, p.x, p.z, p.h + 20, l.item.name + ' (ย่อยแล้ว)', G.RARITY[l.item.rar].col, 18);
      }
    }
    W.loot = W.loot.filter(l => !l.taken);
  }

  G.pickUp = pickUp;      // the fields of the open world pick up the same way (59_world.js)

  // ------------------------------------------------------------------ rewards
  G.gainXp = (W, xp) => {
    const pl = W.pl; if (!pl || pl.level >= G.MAX_LEVEL) return;
    // monsters far below the player give less (no farming dungeon 1 at level 60)
    const gap = pl.level - (W.monLevel || pl.level), k = gap > 5 ? Math.max(0.1, 1 - (gap - 5) * 0.1) : 1;
    pl.xp += Math.round(xp * k); W.xpGained += Math.round(xp * k);
    while (pl.level < G.MAX_LEVEL && pl.xp >= G.xpNeed(pl.level)) {
      pl.xp -= G.xpNeed(pl.level); pl.level++; G.tell('level', { level: pl.level });
      G.onLevelUp(W, pl);
    }
  };
  G.onLevelUp = (W, pl) => {
    if (pl.inv) G.sys.setPlayer(pl.inv, { lv: pl.level });
    if (pl.autoBuild !== false) G.autoBuild(pl);
    const st = G.statsOf(pl);
    W.run.stats = st;
    const p = W.player;
    if (p) {
      const keep = p.hp / p.maxHp;
      G.setupFight(W, p, st); p.hp = Math.max(p.hp, p.maxHp * Math.max(keep, 0.6));
      if (G.UI && G.UI.cur === 'play' && G.W === W) G.UI.hud();
      G.floatText(W, p.x, p.z, p.h + 50, 'เลเวล ' + pl.level + '!', '#ffe94a', 30);
      G.ring(W, p.x, p.z, 140, '#ffe94a', 0.6, 10); G.sfx('level'); G.burst(W, p.x, p.z, 60, '#ffe94a', 26, 260, 0.8);
    }
    W.levelUps = (W.levelUps || 0) + 1;
  };
  const dropsOf = (W, kind, L) => { const r = W.run || {}, d = W.map && G.dunInfo(W.map.dungeon); return G.sys.rollDrop(W.pl.inv, { kind, level: G.clamp(L, 1, 99), difficulty: r.pit ? G.pitDifIndex(r.pit) : r.difIndex || 0, sin: d ? d.sin : undefined }); };
  // throw drops on the floor around a point; gold in a few coins
  G.dropAt = (W, x, z, kinds, L) => {
    if (!W.pl || !W.pl.inv) return []; const items = []; let gold = 0;
    for (const k of kinds) { const r = G.eg ? G.eg.drops(W, dropsOf(W, k, L)) : dropsOf(W, k, L); gold += r.gold; items.push(...r.items); for (const s in r.tokens) if (r.tokens[s]) { W.pl.inv.tokens[s] += r.tokens[s]; W.sealGained = [s, r.tokens[s]]; } }
    if (W.map && W.map.dungeon >= 1) for (const it of items) it.d = W.map.dungeon;                 // where it dropped: its looks (game/gear)
    if (W.pl.sin === 'โลภ') gold *= 1.05; gold = Math.round(gold);
    const at = i => { const a = W.rng() * G.TAU, d = 14 + W.rng() * 30 + i * 8; return G.freeSpot(W, x + Math.cos(a) * d, z + Math.sin(a) * d, 12, { x, z }); };
    const n = gold > 0 ? Math.min(8, 1 + Math.floor(gold / 18)) : 0; for (let i = 0; i < n; i++) { const q = at(i); W.loot.push({ x: q.x, z: q.z, t: -W.rng() * 0.1, gold: Math.max(1, Math.round(gold / n)) }); }
    items.forEach((it, i) => { const q = at(i + 2); W.loot.push({ x: q.x, z: q.z, x0: x, z0: z, t: 0, item: it }); if (it.rar >= 3) G.shake(W, 4); G.sfxAt(W, 'drop', q, it.rar); });
    return items;
  };
  // the first time a dungeon's boss falls: the next dungeon opens, and one legendary that suits the build, the best of a dozen
  G.firstClear = (pl, no) => {
    if (no <= (pl.cleared || 0)) return null; pl.cleared = no; const sys = G.sys, S = pl.inv, w = G.weaponOf(pl), line = sys.D.armourLine[w]; let best = null, bs = -1e9;
    for (let i = 0; i < 14; i++) {
      const slot = sys.SLOTS[i % (sys.usesShield(w) ? 6 : 5)], worn = S.equip[slot], it = sys.makeItem(() => G.rng(), { slot, type: slot === sys.SLOT.w ? w : slot === sys.SLOT.h || slot === sys.SLOT.s ? null : line, lv: G.clamp(pl.level, 1, 99), rar: 3 });
      const c = G.compareItem(pl, it), v = (c.ok ? c.score : -1) - (worn && worn.rar >= 3 ? 0.25 : 0); if (v > bs) { bs = v; best = it; }
    }
    if (best) best.d = no; return best ? sys.put(S, best) : null;
  };
  G.rollLoot = (W, e) => { if (e.golden) G.dropAt(W, e.x, e.z, ['elite', 'elite'], e.L); else G.dropAt(W, e.x, e.z, [e.kind], e.L); };
})();
