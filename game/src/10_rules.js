// 10_rules.js — the player's build turned into numbers with the planner engine (same formulas as the design tools).
// Damage, HP, defence and the share of each skill all come from AldriaEngine.report(); the game only adds what the
// engine does not model per item: the item level of the weapon (base ATK) and of the armour pieces, and +N upgrades.
'use strict';
(function () {
  const E = G.E = AldriaEngine.create(ALDRIA_DATA);
  const D = G.D = E.D;
  const SV = D.survival, P = SV.PLAYER;
  G.SLOT = E.SLOT;                          // engine slot names (Thai)
  G.SLOTS = ['w', 'a', 'h', 't', 'b', 's'];   // our keys, in screen order
  G.SLOT_NAME = { w: 'อาวุธ', a: 'เครื่องประดับ', h: 'หมวก', t: 'เสื้อ', b: 'กางเกง', s: 'โล่' };
  G.WEAPON_TYPES = ['ดาบ', 'ขวาน'];         // the rig has one-handed moves only (sword set): these two have pictures
  G.GEM = E.GEM; G.RUNE = E.RUNE; G.PWR = E.PWR; G.SET = E.SET; G.AFF = E.AFF;

  // ---------------- progression rules (design: build/README, GDD 4) ----------------
  G.MAX_LEVEL = 99;
  // XP: a dungeon's levels take about three to four runs of its floors (prototype pacing, see game/README.md)
  G.xpNeed = L => Math.round(34 * Math.pow(L, 1.42) + 30);
  G.xpFor = (kind, mL) => {
    const base = (3 + 0.9 * mL) * 1.4;
    return Math.round(base * ({ normal: 1, elite: 12, miniboss: 25, boss: 80 }[kind] || 1));
  };
  G.slotsAt = E.slotsAt; G.socketsAt = E.socketsAt; G.tierAt = E.tierAt; G.treePointsAt = E.treePointsAt;
  G.ascPointsAt = E.ascPointsAt; G.affixCountAt = E.affixCountAt;
  // boss kills open what the design says (GDD 4: slots at dungeon 3 and 5, sockets at 1 and 4, ascendancy 2/4/6/7);
  // the engine's own rules are by level, the game takes whichever is lower so a boss is always worth beating
  G.unlocks = pl => {
    const b = pl.cleared || 0, L = pl.level;
    const slots = Math.min(E.slotsAt(L), 4 + (b >= 3 ? 1 : 0) + (b >= 5 ? 1 : 0));
    const sockets = Math.min(E.socketsAt(L), 1 + (b >= 1 ? 1 : 0) + (b >= 4 ? 1 : 0));
    const asc = Math.min(E.ascPointsAt(L), 2 * ([2, 4, 6, 7].filter(n => b >= n).length));
    return { slots, sockets, asc, tree: E.treePointsAt(L) };
  };

  // ---------------- engine config from the save ----------------
  function setOf(pl) {
    const cnt = {};
    for (const k of G.SLOTS) { const it = pl.equip[k]; if (it && it.set) cnt[it.set] = (cnt[it.set] || 0) + 1; }
    let best = null;
    for (const s in cnt) if (cnt[s] >= 2 && (!best || cnt[s] > cnt[best])) best = s;
    return best ? [best, cnt[best]] : null;
  }
  G.setOf = setOf;

  G.cfgOf = (pl, over) => {
    const L = pl.level, ti = E.tierAt(L), un = G.unlocks(pl);
    const gems = pl.gems.filter(Boolean).slice(0, un.slots);
    const runes = {};
    for (const g of gems) runes[g] = ((pl.runes || {})[g] || []).slice(0, un.sockets).map(r => [r, ti]);
    const slots = {};
    for (const k of G.SLOTS) {
      const it = (over && k in over) ? over[k] : pl.equip[k];
      slots[G.SLOT[k]] = it ? { aff: it.aff.map(a => (a[2] ? [a[0], a[1], a[2]] : [a[0], a[1]])), pow: it.pow ? [it.pow[0], it.pow[1]] : null }
                            : { aff: [], pow: null };
    }
    const eq = Object.assign({}, pl.equip, over || {});
    const st = setOf({ equip: eq });
    const shield = !!eq.s;
    const nodes = (pl.nodes || []).slice(0, un.tree);
    const notables = (pl.notables || []).slice(0, un.asc / 2);
    return { title: 'player', sin: pl.sin, weapon: pl.wtype || 'ดาบ', level: L, gems, runes, nodes, asc: notables.length ? pl.asc : null,
             notables, items: { slots, set: st ? [st[0], ti] : null, shield } };
  };

  // item level and upgrades: the engine assumes a typical weapon and armour of the player's level
  const armourAt = (line, L) => D.armour[line][Math.max(1, Math.min(99, L)) - 1];
  function gearMult(pl, over) {
    const L = pl.level, eq = Object.assign({}, pl.equip, over || {});
    const w = eq.w;
    const pw = l => E.powerAt(Math.max(1, Math.min(99, l)));
    const wMult = w ? (pw(w.lv) / pw(L)) * (1 + 0.05 * (w.plus || 0)) : 0.55;     // bare hands: 55%
    const aMult = eq.a ? 1 + 0.02 * (eq.a.plus || 0) : 1;
    let defR = 0, hpR = 0, n = 0;
    for (const k of ['h', 't', 'b', 's']) {
      const it = eq[k]; n++;
      if (!it) { defR += 0.6; hpR += 0.85; continue; }
      const a0 = armourAt('เกราะหนัก', L), a1 = armourAt('เกราะหนัก', it.lv);
      const r = (a1.def || 1) / (a0.def || 1) * (1 + 0.05 * (it.plus || 0));
      defR += r; hpR += 0.7 + 0.3 * r;
    }
    return { dmg: wMult * aMult, def: defR / n, hp: hpR / n };
  }

  // ---------------- the stats the game uses ----------------
  G.statsOf = (pl, over) => {
    const cfg = G.cfgOf(pl, over);
    const L = pl.level;
    if (!cfg.gems.length) cfg.gems = [G.starterMain(pl)];
    const rep = E.report(cfg, { dungeon: pl.lastDungeon || E.dungeonForLevel(L) });
    const gm = gearMult(pl, over);
    // the game pays with chakra (53_support.js), not SP: the numbers of a fight that never runs out of SP
    const dps = rep.main_dps * rep.r.st_u / E.C.DMAIN * gm.dmg, dpsPack = rep.main_dps * rep.r.pk_u / E.C.DMAIN * gm.dmg;
    // each gem's share of single-target damage (from the engine's 60 s fight log)
    const sh = rep.r.share_u || {}; let tot = 0; for (const k in sh) tot += sh[k];
    const frac = {};
    for (const k in sh) frac[k] = tot > 0 ? sh[k] / tot : 0;
    const fd = Object.assign({}, rep.fdef);
    fd.def_ *= gm.def; fd.max_hp *= gm.hp;
    const affSum = key => { let s = 0; for (const k of G.SLOTS) { const it = (over && k in over) ? over[k] : pl.equip[k]; if (it) for (const a of it.aff) if (a[0] === key) s += a[1]; } return s; };
    const treeMove = cfg.nodes.reduce((v, id) => v + E.NODE.get(id).mods.reduce((q, m) => q + (m[0] === 'move' ? m[1] : 0), 0), 0);   // some keystones trade speed for power
    const move = Math.max(0.7, 1 + affSum('move') / 100 + treeMove);
    const cdr = Math.min(0.4, affSum('cdr') / 100);
    return { cfg, rep, dps, dpsPack, frac, main: rep.r.main || cfg.gems[0], def: fd, maxHp: fd.max_hp, gear: gm, move, cdr,
             score: rep.cmp ? rep.cmp.score : 1, L };
  };

  // damage a monster hit does to the player (DEF / MDEF / resist / damage reduction / block); dodge is rolled apart
  G.takenMult = (st, mL, magic, el) => (magic ? E.takenMagic(st.def, mL, el) : E.takenPhys(st.def, mL)) * (st.def.less == null ? 1 : st.def.less);
  G.dodgeChance = (st, mL) => Math.min(P.dodge_cap, 1 - (1 - E.dodgeOf(st.def.flee, mL)) * (1 - (st.def.dodge_extra || 0)));
  G.P = P;

  // ---------------- monsters by level ----------------
  G.monAt = (mon, L, dif) => {
    const n = E.numbersAt(mon, L);
    const d = dif || { hp: 1, dmg: 1 };
    return { hp: n.hp * d.hp, hit: n.hit * d.dmg };
  };

  // ---------------- starting gems ----------------
  G.loadoutFor = (sin, L) => {
    const list = (G.LOADOUTS || {})[sin] || [];
    let best = list[0];
    for (const x of list) if (x.L <= L) best = x;
    return best;
  };
  // a ninja kit (design/ninja/ninja.json) replaces the sin's recommended skills, runes and tree when the player picks one
  G.kitOf = pl => (pl && pl.kit && G.NINJA && G.NINJA.kits.find(k => k.key === pl.kit)) || null;
  G.kitLoadout = (k, pl) => {
    const list = k.presets[pl.sin].levels; let best = list[0];
    for (const x of list) if (x.L <= pl.level) best = x;
    return best;
  };
  G.loadoutOf = pl => { const k = G.kitOf(pl); return k ? G.kitLoadout(k, pl) : G.loadoutFor(pl.sin, pl.level); };
  G.starterMain = pl => (G.loadoutOf(pl) || { gems: ['ฟาดเต็มแรง'] }).gems[0];
  G.presetFor = sin => {
    const own = D.presets.filter(p => p.sin === sin);
    return own.find(p => E.groupOf(p.weapon) === 'ประชิดมือเดียว') || own[0];
  };
  // the passive tree and ascendancy the sin's sample build takes at level L (the player can change them)
  G.presetOf = pl => { const k = G.kitOf(pl); return (k && k.presets[pl.sin]) || G.presetFor(pl.sin); };
  G.autoTree = (pl) => {
    const p = G.presetOf(pl);
    const st = E.presetAt(p, pl.level);
    return { nodes: st.nodes, asc: p.asc, notables: (p.typical.asc || []).length ? (st.notables.length ? st.notables : []) : [] };
  };
  G.fullAscList = (pl) => {
    const p = G.presetOf(pl);
    const runs = (p.typical && p.typical.asc) || [];
    const last = runs.length ? runs[runs.length - 1][2] : [];
    return { asc: p.asc, notables: last };
  };
})();
