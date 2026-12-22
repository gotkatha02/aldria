// 56_floor.js — a dungeon run (GDD 2): floor 1 -> floor 2 (an elite) -> floor 3 (the mini-boss) -> the boss room.
// Packs wait along the floor and wake as the hero comes; stragglers keep coming from the sides (survivor-like).
// Monster level: the player's level held inside the dungeon's range; the boss is one level above (at most the top).
'use strict';
(function () {
  const FLOOR_LEN = 3400;

  G.dunInfo = no => G.MON.dungeons.find(d => d.no === no);
  // floors follow the player inside the dungeon's range; the boss stands at the top of the range (design: GDD 3)
  G.monLevelFor = (no, plL, boss) => {
    const d = G.dunInfo(no), lo = d.lv[0], hi = d.lv[1];
    return boss ? hi : G.clamp(plL, lo, hi);
  };

  G.startFloor = (run, floor) => {
    const pl = run.pl, no = run.dungeon;
    const bossRoom = floor === 4;
    const W = G.newWorld({ dungeon: no, floor, kind: bossRoom ? 'boss' : 'floor', length: bossRoom ? 1500 : FLOOR_LEN, seed: (run.seed + floor * 101) >>> 0 });
    W.run = run; W.pl = pl; W.dif = run.dif;
    W.monLevel = G.monLevelFor(no, pl.level, bossRoom);
    if (run.difIndex) W.monLevel = Math.min(99, run.difIndex >= 2 ? 99 : W.monLevel + 3);
    const p = G.makePlayer(W, pl, run.stats, run.anim);
    if (run.hpCarry != null) p.hp = Math.max(1, Math.min(p.maxHp, run.hpCarry * p.maxHp));
    const mons = G.MON.monsters.filter(m => m.dungeon === no);
    const normals = mons.filter(m => m.kind === 'normal');
    W.encounters = [];
    if (!bossRoom) {
      const n = 6;
      for (let i = 0; i < n; i++) {
        const x = 650 + i * (FLOOR_LEN - 1050) / (n - 1);
        const main = normals[(i + floor) % normals.length];
        const role = G.MON.roles[main.role] || { pack: [3, 5] };
        const cnt = Math.max(2, Math.round(G.lerp(role.pack[0], role.pack[1], W.rng()) * 0.8));
        const pack = [{ name: main.name, n: cnt }];
        if (i % 2 === 1) { const o = normals[(i + floor + 1) % normals.length]; pack.push({ name: o.name, n: Math.max(1, Math.round(cnt / 3)) }); }
        const enc = { x, pack, done: false, spawned: false };
        if (floor === 2 && i === 3) enc.elite = mons.find(m => m.kind === 'elite');
        if (floor === 3 && i === n - 1) enc.mini = mons.find(m => m.kind === 'miniboss');
        W.encounters.push(enc);
      }
      W.exitX = FLOOR_LEN - 120;
    } else {
      W.bossDef = mons.find(m => m.kind === 'boss');
      W.cam.x = 0;
      p.x = 220;
      G.later(W, 1.2, () => {
        const b = G.spawnMon(W, W.bossDef.name, W.monLevel, { x: 1050, z: G.VIEW.band * 0.5, elite: 0 });
        if (G.banner) G.banner(W.bossDef.name, (G.MON.bosses[W.bossDef.name] || {}).sin_mech || ''); else G.floatText(W, b.x, b.z, b.h + 40, W.bossDef.name, '#ffd23a', 30);
        G.shake(W, 10); G.sfx('boss');
      });
    }
    W.trickleT = 8;
    return W;
  };

  // ------------------------------------------------------------------ meteor pit (GDD 2: levels 1-150, 15 minutes,
  // fill the bar by killing, then the guardian; monsters are level 99, HP x1.0096^(P-1), damage x1.005^(P-1))
  G.PIT = G.D.survival.PIT;
  G.pitDif = P => ({ hp: Math.pow(G.PIT.hp_per_level, P - 1), dmg: Math.pow(G.PIT.dmg_per_level, P - 1), elite_mods: P >= 50 ? 3 : P >= 20 ? 2 : 1, drop: 1.5 + P / 50, seals: 1 });
  G.makePitWorld = (run, P) => {
    const W = G.newWorld({ dungeon: 1 + ((P - 1) % 7), floor: 1, kind: 'pit', length: 5200, seed: (run.seed + P * 977) >>> 0 });
    W.run = run; W.pl = run.pl; W.dif = G.pitDif(P); W.monLevel = 99; W.pitTier = P;
    W.timeLimit = 15 * 60; W.bar = 0; W.barNeed = 120;
    G.makePlayer(W, run.pl, run.stats, run.anim);
    W.player.x = 2600; W.cam.x = 2600 - G.VIEW.w * 0.42;
    W.spawnT = 1;
    return W;
  };
  function pitTick(W, dt) {
    const p = W.player;
    if (W.t > W.timeLimit && !W.over) { W.over = { win: false, reason: 'หมดเวลา' }; return; }
    if (!W.guardian) {
      W.spawnT -= dt;
      const alive = G.enemies(W).length;
      if (W.spawnT <= 0 && alive < 26) {
        W.spawnT = 2.2;
        const pool = G.MON.monsters.filter(m => m.kind === 'normal');
        const m = pool[Math.floor(W.rng() * pool.length)];
        const n = m.role === 'ฝูง' ? 6 : m.role === 'ถึก' ? 2 : 4, side = W.rng() < 0.5 ? -1 : 1;
        for (let i = 0; i < n; i++) G.spawnMon(W, m.name, 99, { x: G.clamp(p.x + side * (720 + W.rng() * 200), 40, W.length - 40), z: 10 + W.rng() * (G.VIEW.band - 20) });
        if (W.rng() < 0.12) { const el = G.MON.monsters.filter(x => x.kind === 'elite'); const e = el[Math.floor(W.rng() * el.length)]; G.spawnMon(W, e.name, 99, { x: G.clamp(p.x + side * 760, 40, W.length - 40), z: G.VIEW.band * 0.5, elite: W.dif.elite_mods, rigHero: e.name === 'ร่างเงาหมาป่า', tint: e.name === 'ร่างเงาหมาป่า' ? 'rgba(30,10,50,.72)' : null }); }
      }
      if (W.bar >= W.barNeed) {
        const bosses = G.MON.monsters.filter(m => m.kind === 'boss'); const b = bosses[Math.floor(W.rng() * bosses.length)];
        for (const e of G.enemies(W)) { e.dead = true; e.deadT = 0.3; }
        W.guardian = G.spawnMon(W, b.name, 99, { x: G.clamp(p.x + 420, 200, W.length - 200), z: G.VIEW.band * 0.5, label: 'ผู้เฝ้าหลุม: ' + b.name });
        W.guardian.name = b.name; W.boss = W.guardian; W.bossDef = b;
        G.floatText(W, W.guardian.x, W.guardian.z, W.guardian.h + 40, 'ผู้เฝ้าหลุมปรากฏ!', '#ffd23a', 28); G.shake(W, 12); G.sfx('boss');
      }
    } else if (W.bossDead && !W.over) {
      W.endT = (W.endT || 0) + dt;
      if (W.endT > 2.5) W.over = { win: true, pit: true };
    }
  }
  G.pitKill = (W, e) => { if (W.kind === 'pit' && !W.guardian) W.bar += e.kind === 'elite' ? 6 : e.role === 'ฝูง' ? 0.6 : 1; };

  // ------------------------------------------------------------------ training room: dummies that never die and a
  // live damage meter next to the build's sheet DPS (try gems, runes and items without risk)
  G.makeDummyWorld = (run) => {
    const W = G.newWorld({ dungeon: 0, floor: 0, kind: 'dummy', length: 1600, seed: 5 });
    W.run = run; W.pl = run.pl; W.dif = { hp: 1, dmg: 1 }; W.monLevel = run.pl.level;
    G.makePlayer(W, run.pl, run.stats, run.anim);
    W.player.x = 380;
    const dummy = (x, z, big) => {
      const e = G.spawnMon(W, 'หุ่นไล่กาคาวบอย', run.pl.level, { x, z, kind: 'normal', label: big ? 'หุ่นฝึก (เป้าเดียว)' : 'หุ่นฝึก', size: big ? 1.3 : 0.9 });
      e.hp = e.maxHp = 1e15; e.speed = 0; e.skills = []; e.atkT = 1e12; e.mon = null; e.xp = 0; e.gold = false; e.minion = true; e.heavy = true; e.dummy = true;
      return e;
    };
    dummy(760, G.VIEW.band * 0.5, true);
    for (let i = 0; i < 5; i++) dummy(1080 + (i % 3) * 70, 50 + i * 45, false);
    W.meter = [];
    return W;
  };
  G.updateFloor = (W, dt) => {
    const p = W.player; if (!p) return;
    if (W.kind === 'dummy') { W.meter.push([W.t, W.dealt || 0]); while (W.meter.length && W.meter[0][0] < W.t - 10) W.meter.shift(); return; }
    if (W.kind === 'pit') pitTick(W, dt);
    if (W.kind === 'floor') {
      for (const enc of W.encounters) {
        if (!enc.spawned && p.x > enc.x - 520) {
          enc.spawned = true; enc.ids = [];
          for (const grp of enc.pack) for (let k = 0; k < grp.n; k++) {
            const side = W.rng() < 0.82 ? 1 : -1;
            const x = side > 0 ? enc.x + 120 + W.rng() * 260 : p.x - 560 - W.rng() * 120;
            const e = G.spawnMon(W, grp.name, W.monLevel, { x: G.clamp(x, 40, W.length - 40), z: 10 + W.rng() * (G.VIEW.band - 20) });
            enc.ids.push(e.id);
          }
          if (enc.elite) {
            const nMods = (W.dif && W.dif.elite_mods) || 1;
            const isWolf = enc.elite.name === 'ร่างเงาหมาป่า';
            const e = G.spawnMon(W, enc.elite.name, W.monLevel, { x: enc.x + 300, z: G.VIEW.band * 0.5, elite: nMods, rigHero: isWolf, tint: isWolf ? 'rgba(30,10,50,.72)' : null });
            enc.ids.push(e.id);
            G.floatText(W, e.x, e.z, e.h + 40, 'อีลิท: ' + e.name, '#ffb84a', 22);
          }
          if (enc.mini) {
            const e = G.spawnMon(W, enc.mini.name, W.monLevel, { x: enc.x + 320, z: G.VIEW.band * 0.5 });
            enc.ids.push(e.id);
            G.floatText(W, e.x, e.z, e.h + 40, 'มินิบอส: ' + e.name, '#ff8a4a', 24);
          }
        }
        if (enc.spawned && !enc.done) {
          const left = W.ents.filter(e => enc.ids.includes(e.id) && !e.dead);
          if (!left.length) enc.done = true;
          else if (left.every(e => W.t - (e.lastHit || 0) > 40 && G.dd(e.x, e.z, p.x, p.z) > 700)) { for (const e of left) { e.dead = true; e.deadT = 0.6; } enc.done = true; }
        }
      }
      // stragglers from the sides while there is little to fight
      W.trickleT -= dt;
      const alive = G.enemies(W).length;
      if (W.trickleT <= 0) {
        W.trickleT = 7 + W.rng() * 4;
        if (alive < 5 && !W.encounters.every(e => e.done)) {
          const sw = G.MON.monsters.find(m => m.dungeon === W.dungeon && m.role === 'ฝูง') || G.MON.monsters.find(m => m.dungeon === W.dungeon && m.kind === 'normal');
          const n = 2 + Math.floor(W.rng() * 3), side = W.rng() < 0.5 ? -1 : 1;
          for (let i = 0; i < n; i++) G.spawnMon(W, sw.name, W.monLevel, { x: G.clamp(p.x + side * (700 + W.rng() * 120), 40, W.length - 40), z: 10 + W.rng() * (G.VIEW.band - 20) });
        }
      }
      W.cleared = W.encounters.every(e => e.done);
      if (W.cleared && p.x >= W.exitX - 30 && !W.over) W.over = { win: true, next: true };
    } else if (W.kind === 'boss') {
      if (W.bossDead && !W.over) {
        W.endT = (W.endT || 0) + dt;
        if (W.endT > 2.5 && W.loot.length === 0) W.over = { win: true, boss: true };
        if (W.endT > 12) W.over = { win: true, boss: true };
      }
    }
    // loot: walk over to pick up (gold flies to the hero)
    for (const l of W.loot) {
      l.t += dt;
      const d = G.dd(l.x, l.z, p.x, p.z);
      if (l.gold) {
        if (l.t > 0.35) { const k = Math.min(1, dt * 7); l.x += (p.x - l.x) * k; l.z += (p.z - l.z) * k; }
        if (d < 30) { l.taken = true; W.goldGained += l.gold; W.pl.gold += l.gold; G.sfx('gold', 0.07); }
      } else if (d < 150 && d >= 60 && l.t > 0.5) {         // items drift to a hero who walks close
        const k = Math.min(1, dt * 5); l.x += (p.x - l.x) * k; l.z += (p.z - l.z) * k;
      } else if (d < 60 && l.t > 0.4) {
        l.taken = true;
        if (W.pl.bag.length < G.BAG_MAX) { W.pl.bag.push(l.item); W.itemsFound.push(l.item); G.sfx(l.item.rarity >= 3 ? 'rare' : 'item'); G.floatText(W, p.x, p.z, p.h + 20, l.item.name, G.RARITY[l.item.rarity].col, 18); }
        else { const s = G.salvageOf(l.item); G.addMats(W.pl, s); G.floatText(W, p.x, p.z, p.h + 20, 'กระเป๋าเต็ม ย่อยให้แล้ว', '#ccc', 15); }
      }
    }
    W.loot = W.loot.filter(l => !l.taken);
  };
  G.BAG_MAX = 40;
  G.addMats = (pl, s) => {
    if (!s) return;
    if (s.seal) { pl.seals[s.seal[0]] = (pl.seals[s.seal[0]] || 0) + s.seal[1]; return; }
    for (const k in s) pl.mats[k] = (pl.mats[k] || 0) + s[k];
  };

  // ------------------------------------------------------------------ rewards
  G.gainXp = (W, xp) => {
    const pl = W.pl; if (!pl || pl.level >= G.MAX_LEVEL) return;
    // monsters far below the player give less (no farming dungeon 1 at level 60)
    const gap = pl.level - (W.monLevel || pl.level);
    const k = gap > 5 ? Math.max(0.1, 1 - (gap - 5) * 0.1) : 1;
    pl.xp += Math.round(xp * k); W.xpGained += Math.round(xp * k);
    while (pl.level < G.MAX_LEVEL && pl.xp >= G.xpNeed(pl.level)) {
      pl.xp -= G.xpNeed(pl.level); pl.level++;
      G.onLevelUp(W, pl);
    }
  };
  G.onLevelUp = (W, pl) => {
    if (pl.autoBuild !== false) G.autoBuild(pl);
    const st = G.statsOf(pl);
    W.run.stats = st;
    const p = W.player;
    if (p) {
      const keep = p.hp / p.maxHp;
      p.st = st; p.maxHp = st.maxHp; p.hp = Math.max(p.hp, p.maxHp * Math.max(keep, 0.6));
      G.refreshPlayerSkills(W, p);
      if (G.UI && G.UI.cur === 'play' && G.W === W) G.UI.hud();
      G.floatText(W, p.x, p.z, p.h + 50, 'เลเวล ' + pl.level + '!', '#ffe94a', 30);
      G.ring(W, p.x, p.z, 140, '#ffe94a', 0.6, 10); G.sfx('level'); G.burst(W, p.x, p.z, 60, '#ffe94a', 26, 260, 0.8);
    }
    W.levelUps = (W.levelUps || 0) + 1;
  };
  G.refreshPlayerSkills = (W, p) => {
    const st = p.st;
    p.skills = st.cfg.gems.map(n => G.GEM.get(n)).filter(Boolean);
    p.mainGem = G.GEM.get(st.main) || p.skills[0];
    p.cdSkills = p.skills.filter(g => g !== p.mainGem && G.gemUse(g) === 'skill');
    p.summons = p.skills.filter(g => G.gemUse(g) === 'summon');
    for (const g of p.cdSkills) if (p.cds[g.name] == null) p.cds[g.name] = 1;
    W.helpers = p.summons.map((g, i) => ({ gem: g, a: i * 2.1, t: 0.5 + i * 0.3 }));
  };

  G.dropGold = (W, e) => {
    let g = G.goldPerKill(e.L) * ({ normal: 1, elite: 8, miniboss: 15, boss: 40 }[e.kind] || 1);
    if (W.pl.sin === 'โลภ') g *= 1.05;
    g = Math.max(1, Math.round(g));
    const n = Math.min(6, 1 + Math.floor(g / 15));
    for (let i = 0; i < n; i++) W.loot.push({ x: e.x + (W.rng() - 0.5) * 50, z: G.clamp(e.z + (W.rng() - 0.5) * 30, 5, G.VIEW.band - 5), t: 0, gold: Math.round(g / n) || 1 });
  };
  G.rollLoot = (W, e) => {
    const drops = [];
    const mult = G.DROP_MULT * ((W.dif && W.dif.drop) || 1);
    const greater = !!(W.run && (W.run.difIndex >= 2 || W.run.pit >= 20));       // ★ affixes from torment I (GDD 6)
    if (e.kind === 'boss') {
      drops.push(G.rollDrop('boss', e.L, W.dungeon, W.rng, { greater }));
      drops.push(G.rollDrop('elite', e.L, W.dungeon, W.rng, { greater }));
      if (W.rng() < 0.015 * mult) { const s = G.D.sets.find(x => x.boss === e.name); if (s) drops.push(G.rollSetPiece(s.name, e.L, W.dungeon, W.rng)); }
      const s = G.D.sets.find(x => x.boss === e.name);
      if (s) { W.pl.seals[s.name] = (W.pl.seals[s.name] || 0) + ((W.dif && W.dif.seals) || 1); W.sealGained = s.name; }
    } else if (e.kind === 'miniboss') { drops.push(G.rollDrop('miniboss', e.L, W.dungeon, W.rng, { greater })); if (W.rng() < 0.5) drops.push(G.rollDrop('miniboss', e.L, W.dungeon, W.rng, { greater })); }
    else if (e.kind === 'elite') { drops.push(G.rollDrop('elite', e.L, W.dungeon, W.rng, { greater })); if (W.rng() < 0.4) drops.push(G.rollDrop('elite', e.L, W.dungeon, W.rng, { greater })); }
    else if (W.rng() < G.DROP_BASE.normal * mult) drops.push(G.rollDrop('normal', e.L, W.dungeon, W.rng, { greater }));
    drops.forEach((it, i) => W.loot.push({ x: e.x + (i - (drops.length - 1) / 2) * 45, z: e.z, t: 0, item: it }));
    if (drops.some(it => it.rarity >= 3)) G.shake(W, 4);
  };
})();
