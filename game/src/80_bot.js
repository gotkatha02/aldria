// 80_bot.js — a simple auto-player for tests (and an "auto walk" toggle): walks to the next fight, keeps near the
// nearest enemy, steps out of red warnings, goes to the safe circle on death moves, walks to the exit.
'use strict';
(function () {
  G.botInput = (W, input) => {
    const p = W.player; if (!p || p.dead) { input.mx = input.mz = 0; return; }
    let tx = null, tz = p.z;
    // 1. red warnings: move away from the centre of the nearest one we stand in
    for (const w of W.warns) {
      if (w.fired) continue;
      // a human-like bot: notices a warning only after a reaction time, and misses some (G.botSkill = chance to react)
      if (w.botSeen == null) w.botSeen = W.rng() < (G.botSkill == null ? 1 : G.botSkill);
      if (!w.botSeen || w.t < (G.botReact || 0)) continue;
      if (w.shape === 'room') { const s = w.safe[0]; let best = s, bd = 1e9; for (const q of w.safe) { const d = G.dd(p.x, p.z, q.x, q.z); if (d < bd) { bd = d; best = q; } } tx = best.x; tz = best.z; break; }
      if (G.playerInWarn(W, w)) {
        const cx = w.x, cz = w.z;
        let ax = p.x - cx, az = (p.z - cz) * 1.6;
        if (w.shape === 'line' || w.shape === 'cone') { ax = -Math.sin(w.ang); az = Math.cos(w.ang); if ((p.x - cx) * ax + (p.z - cz) * 1.6 * az < 0) { ax = -ax; az = -az; } }
        const n = Math.hypot(ax, az) || 1;
        tx = p.x + ax / n * 300; tz = p.z + az / n * 300 / 1.6;
        if (p.dodgeCd <= 0 && w.t > w.tele - 0.35) input.dodge = true;
        break;
      }
    }
    // 2. step out of enemy ground fields
    if (tx == null) for (const zn of W.zones) {
      if (zn.team !== 'm' || G.dd(p.x, p.z, zn.x, zn.z) > zn.r + 10) continue;
      const ax = p.x - zn.x, az = (p.z - zn.z) * 1.6, n = Math.hypot(ax, az) || 1;
      tx = p.x + ax / n * 200; tz = G.clamp(p.z + az / n * 200 / 1.6, 10, G.VIEW.band - 10); break;
    }
    if (tx == null) {
      const e = G.nearestEnemy(W, p.x, p.z, 1e9);
      if (e) { const reach = p.mainGem && p.mainGem.reach_th === 'ประชิด' ? 80 : 280; const side = Math.sign(p.x - e.x) || -1; tx = e.x + side * reach; tz = e.z; }
      else if (W.kind === 'floor') { const nxt = W.encounters.find(en => !en.done); tx = nxt ? nxt.x : W.exitX + 50; tz = G.VIEW.band * 0.5; }
      else if (W.loot.length) { tx = W.loot[0].x; tz = W.loot[0].z; }
      else { tx = p.x; }
    }
    // pick up loot close by
    const l = W.loot.find(q => !q.gold && G.dd(q.x, q.z, p.x, p.z) < 260);
    if (l && !W.warns.some(w => !w.fired && G.playerInWarn(W, w))) { tx = l.x; tz = l.z; }
    const dx = tx - p.x, dz = (tz - p.z) * 1.6, d = Math.hypot(dx, dz);
    if (d < 12) { input.mx = input.mz = 0; return; }
    input.mx = dx / d; input.mz = dz / d;
  };
})();

// fast-forward a whole run without drawing (tests): returns what happened on each floor
G.fastRun = (no, difIndex, maxSec) => new Promise(res => {
  const log = [];
  G.botOn = true;
  G.startRun(no, difIndex || 0);
  const t0 = performance.now();
  const step = () => {
    if (!G.W) { setTimeout(step, 50); return; }
    const W = G.W;
    for (let i = 0; i < 600 && !W.over; i++) { G._readInput(); G.tickFight(1 / 60); }
    if (W.over && !W.endHandled) {
      W.endHandled = true;
      const p = W.player;
      log.push({ floor: W.floor, t: +W.t.toFixed(1), win: W.over.win, kills: W.kills, hp: p ? +(p.hp / p.maxHp).toFixed(2) : 0, lvl: G.pl.level,
        taken: Math.round(W.dmgTaken || 0), maxHp: p ? Math.round(p.maxHp) : 0, items: W.itemsFound.length, boss: W.boss ? { name: W.boss.name, hp: Math.round(W.boss.maxHp), L: W.boss.L, fight: +(W.boss.fightT || 0).toFixed(1) } : null });
      const last = !W.over.win || W.over.boss;
      G._endFloor(W);
      if (last) { G.botOn = false; res(log); return; }
    }
    if ((performance.now() - t0) / 1000 > (maxSec || 120)) { G.botOn = false; log.push({ timeout: true, floor: W.floor, t: W.t }); res(log); return; }
    setTimeout(step, 0);
  };
  setTimeout(step, 300);
});

// several runs in a row, wearing the best items between runs (tests progression and balance)
G.fastCampaign = async (runs, maxSec) => {
  const out = [];
  for (let i = 0; i < runs; i++) {
    const no = Math.min(7, (G.pl.cleared || 0) + 1);
    const before = G.pl.level;
    const log = await G.fastRun(no, 0, maxSec || 150);
    G.autoEquip(G.pl); G.salvageBelow(G.pl, 1);
    if (G.pl.autoBuild !== false) G.autoBuild(G.pl);
    const last = log[log.length - 1];
    out.push({ run: i + 1, dungeon: no, from: before, to: G.pl.level, floors: log.map(f => f.floor + (f.win ? 'W' : 'L') + '@' + f.t + 's' + (f.boss ? ' boss L' + f.boss.L + ' ' + f.boss.fight + 's' : '')).join(' '), cleared: G.pl.cleared, endHp: last.hp,
      dps: Math.round(G.statsOf(G.pl).dps), hp: Math.round(G.statsOf(G.pl).maxHp) });
    await new Promise(r => setTimeout(r, 50));
  }
  return out;
};

// the gear the design's typical player wears at a level (the sample build's affixes at typical quality and its powers)
G.typicalGear = (pl, no) => {
  const L = pl.level, p = G.presetFor(pl.sin), st = G.E.presetAt(p, L), q = G.E.qTypical(L);
  const keyOf = { 'อาวุธ': 'w', 'เครื่องประดับ': 'a', 'หมวก': 'h', 'เสื้อ': 't', 'กางเกง (รวมรองเท้า)': 'b', 'มือรอง: โล่': 's' };
  for (const [slot, it] of Object.entries(st.items.slots)) {
    const k = keyOf[slot]; if (!k) continue;
    const item = G.makeItem(k, L, it.pow ? 3 : 2, { dungeon: no, wtype: 'ดาบ' });
    item.aff = it.aff.map(a => [a[0], +(G.E.affixFull(a[0], L) * q).toFixed(2), a[1] || null]);
    item.pow = it.pow ? [it.pow, G.E.tierAt(L)] : null;
    pl.equip[k] = item;
  }
};
// jump straight into a floor of a dungeon at a level (tests and screenshots)
G.debugJump = (no, floor, level, sin, look) => {
  localStorage.clear();
  G.pl = G.blankHero(sin || 'หยิ่งผยอง', look || 'wolf8k');
  G.pl.level = level; G.pl.cleared = no - 1;
  G.autoBuild(G.pl);
  G.typicalGear(G.pl, no);
  return G.ensureAnim().then(an => {
    const d = G.MON.difficulty[0];
    G.run = { pl: G.pl, dungeon: no, dif: { hp: 1, dmg: 1, elite_mods: 1, drop: 1, seals: 1 }, difIndex: 0, seed: 7, stats: G.statsOf(G.pl), anim: an.anim, floor, hpCarry: 1,
      totals: { kills: 0, xp: 0, gold: 0, items: [], levels: 0, t: 0 } };
    G.W = G.startFloor(G.run, floor);
    G.UI.show('play'); G.UI.hud(); G.paused = false;
    return 'ok';
  });
};

// each dungeon once at its top level with epic gear (tests every monster and boss)
G.sweep = async (sin, look) => {
  const out = [];
  for (let no = 1; no <= 7; no++) {
    const d = G.MON.dungeons.find(x => x.no === no);
    await G.debugJump(no, 1, d.lv[1], sin, look);
    G.W = null;
    const log = await G.fastRun(no, 0, 200);
    out.push({ no, L: d.lv[1], floors: log.map(f => f.floor + (f.win ? 'W' : 'L') + '@' + f.t + 's hp' + f.hp + (f.boss ? ' bossfight ' + f.boss.fight + 's' : '')).join(' | ') });
  }
  return out;
};

// fight only the boss room of a dungeon (tests)
G.fastBoss = async (no, level, sin) => {
  await G.debugJump(no, 4, level || G.MON.dungeons.find(x => x.no === no).lv[1], sin);
  G.botOn = true;
  const W = G.W;
  for (let i = 0; i < 60 * 400 && !W.over; i++) { G._readInput(); G.tickFight(1 / 60); }
  G.botOn = false;
  const b = W.boss;
  return { no, win: !!(W.over && W.over.win), t: +W.t.toFixed(1), bossHp: b ? +(b.hp / b.maxHp).toFixed(2) : null, hp: +(W.player.hp / W.player.maxHp).toFixed(2), taken: Math.round(W.dmgTaken || 0), maxHp: Math.round(W.player.maxHp) };
};

// damage check: a dummy with endless HP in front of the hero for `secs`; returns dealt / (sheet DPS x time)
G.dpsCheck = async (sin, level, secs) => {
  await G.debugJump(1, 4, level, sin);
  const W = G.W; W.events = [];
  W.boss = null;
  const d = G.spawnMon(W, 'ฟักทองหาวนอน', level, { x: W.player.x + 90, z: W.player.z, kind: 'normal' });
  d.hp = d.maxHp = 1e12; d.speed = 0; d.skills = []; d.atkT = 1e9; d.mon = null; d.xp = 0; d.heavy = true;
  W.player.face = 1;
  let dealt = 0; const h = G.hitEnemy;
  G.hitEnemy = (W2, e, dmg, o) => { const r = h(W2, e, dmg, o); dealt += r; return r; };
  const n = Math.round(secs * 60);
  for (let i = 0; i < n; i++) { G.input.mx = 0; G.input.mz = 0; G.tickFight(1 / 60); }
  G.hitEnemy = h;
  const st = W.player.st;
  return { sin, level, dps_sheet: Math.round(st.dps), dps_game: Math.round(dealt / secs), ratio: +(dealt / secs / st.dps).toFixed(2), main: st.main, frac: Object.fromEntries(Object.entries(st.frac).map(([k, v]) => [k, +v.toFixed(2)])) };
};
