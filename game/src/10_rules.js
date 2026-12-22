// 10_rules.js — the player's build turned into numbers with the planner engine (same formulas as the design tools).
// Damage, HP, defence and the share of each skill all come from AldriaEngine.report(); what is really worn comes from
// game/items (base ATK and armour by item level, +N, affixes, powers, sets).
'use strict';
(function () {
  const E = G.E = AldriaEngine.create(ALDRIA_DATA);
  const D = G.D = E.D;
  const SV = D.survival, P = SV.PLAYER;
  G.GEM = E.GEM; G.RUNE = E.RUNE; G.PWR = E.PWR; G.SET = E.SET; G.AFF = E.AFF;

  // ---------------- progression rules (design: build/README, GDD 4) ----------------
  G.MAX_LEVEL = 99;
  // XP: one run of a dungeon (three floors of about 500 monsters and the boss) is worth about 1,500 kills of its level,
  // and the 14 levels of a dungeon take about four runs. The first levels go faster, so a new hero grows at once.
  const RUN = 1500, RUNS = 4;
  const killXp = mL => (3 + 0.9 * mL) * 1.4;
  G.xpFor = (kind, mL) => Math.round(killXp(mL) * ({ normal: 1, elite: 12, miniboss: 25, boss: 80 }[kind] || 1));
  G.xpNeed = L => Math.round(killXp(L) * RUN * RUNS / 14 * Math.min(1.08, 0.3 + 0.1 * L));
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
  // what is worn, with `over` put on instead: a map slot name -> item (or null)
  const wornBy = (pl, over) => Object.assign({}, pl.inv ? pl.inv.equip : {}, over || {});
  const typeOf = (pl, eq) => { const w = eq[G.sys.SLOT.w]; return w ? w.type : pl.inv ? pl.inv.player.weapon : pl.wtype || 'ดาบ'; };
  // which gems the weapon can use (the others stay in their slot but rest)
  G.fits = (pl, name, eq) => { const g = G.GEM.get(name), q = eq || wornBy(pl); return !!g && (!!pl.anyWeapon || E.gemFitsWeapon(g, typeOf(pl, q), !!q[G.sys.SLOT.s])); };
  // a gem opens at its level; the gems a style was given work from the start
  G.gemOpen = (pl, g) => g.lvl <= pl.level || !!(pl.style && (G.GIFT[pl.style] || []).includes(g.name));
  G.cfgOf = (pl, over) => {
    const L = pl.level, ti = E.tierAt(L), un = G.unlocks(pl), eq = wornBy(pl, over), weapon = typeOf(pl, eq), items = G.sys.toEngine(eq);
    const gems = pl.gems.filter(Boolean).slice(0, un.slots).filter(n => G.fits(pl, n, eq)), runes = {};
    for (const g of gems) runes[g] = ((pl.runes || {})[g] || []).slice(0, un.sockets).map(r => [r, ti]);
    const notables = (pl.notables || []).slice(0, un.asc / 2);
    return { title: 'player', sin: pl.sin, weapon, level: L, gems, runes, nodes: (pl.nodes || []).slice(0, un.tree), asc: notables.length ? pl.asc : null, notables, items };
  };

  // the planner assumes a typical weapon and armour of the player's level; these are the real ones against that
  // (the same sums as game/items/items.js stats())
  function gearOf(cfg, eq) {
    const L = cfg.level, sys = G.sys, b = {}; for (const s of sys.SLOTS) if (eq[s]) { const v = sys.baseStats(eq[s]); for (const k in v) b[k] = (b[k] || 0) + v[k]; }
    const v = k => b[k] || 0, PL = P, std = E.D.armour[E.armourLine(cfg.weapon)][L - 1], s0 = k => std[k] || 0;
    const ratio = (v('atk') + v('matk')) / sys.D.tempo[cfg.weapon] / E.powerAt(L);
    const set = sys.setOf(eq), d = E.defence(Object.assign({}, cfg, { items: Object.assign({}, cfg.items, { shield: false, set: set && [set[0], set[2]] }) }), L);
    d.def_ += v('def') - s0('def') - (2 + L / 6); d.mdef += v('mdef') - s0('mdef') - (1 + L / 8);
    d.flee += v('flee') - s0('flee') + 2 * (v('agi') - s0('agi')); d.hit += v('hit') - s0('hit') + 2 * (v('dex') - s0('dex'));
    d.hp_pct += (v('vit') - s0('vit')) / 100; d.hp_flat = v('hp'); d.block = Math.min(PL.block_cap, d.block + v('block') / 100);
    d.max_hp = (PL.hp_base[0] + PL.hp_base[1] * L + d.hp_flat) * (1 + d.hp_pct);
    // crit and SP that sit on the armour count as affixes on the weapon
    const extra = [['crit', v('crit')], ['max_sp', v('int') + 100 * v('sp') / (150 + 2.5 * L)]].filter(q => q[1] > 0), W0 = sys.SLOT.w, sl = cfg.items.slots;
    return { ratio: ratio || 0.55 * (1 - 0.15), d, move: v('move') / 100, items: Object.assign({}, cfg.items, { slots: Object.assign({}, sl, { [W0]: { aff: sl[W0].aff.concat(extra), pow: sl[W0].pow } }) }) };
  }

  // ---------------- the stats the game uses ----------------
  G.statsOf = (pl, over) => {
    const cfg = G.cfgOf(pl, over), L = pl.level, eq = wornBy(pl, over);
    // a weapon that none of the worn main skills fit still strikes: a plain attack of that weapon steps in
    const isMain = n => /spam|channel/.test((G.GEM.get(n) || {}).role), stand = cfg.gems.some(isMain) ? null : G.anyMain(pl, cfg.weapon, eq); if (stand) cfg.gems = [stand].concat(cfg.gems);
    const gear = gearOf(cfg, eq), typical = E.defence(cfg, L), soft = E.fullDefence(cfg, L, typical), real = E.fullDefence(cfg, L, gear.d); cfg.items = gear.items;
    const rep = E.report(cfg, { dungeon: pl.lastDungeon || E.dungeonForLevel(L) });
    // the numbers of a fight that never runs out of energy: the energy bars themselves are in 53_support.js
    const dps = rep.main_dps * rep.r.st_u / E.C.DMAIN * gear.ratio, dpsPack = rep.main_dps * rep.r.pk_u / E.C.DMAIN * gear.ratio;
    // each gem's share of single-target damage (from the engine's 60 s fight log)
    const sh = rep.r.share_u || {}; let tot = 0; for (const k in sh) tot += sh[k];
    const frac = {}; for (const k in sh) frac[k] = tot > 0 ? sh[k] / tot : 0;
    const affSum = key => { let s = 0; for (const k of G.sys.SLOTS) if (eq[k]) for (const a of eq[k].aff) if (a.k === key) s += G.sys.affixValue(eq[k], a); return s; };
    const treeMove = cfg.nodes.reduce((v, id) => v + E.NODE.get(id).mods.reduce((q, m) => q + (m[0] === 'move' ? m[1] : 0), 0), 0);   // some keystones trade speed for power
    const move = Math.max(0.7, 1 + affSum('move') / 100 + gear.move + treeMove), cdr = Math.min(0.4, affSum('cdr') / 100);
    // the main attack of the finished build (runes and tree can make another one better than the engine's first guess)
    const mains = cfg.gems.filter(n => /spam|channel/.test(G.GEM.get(n).role) && frac[n] > 0).sort((a, b) => frac[b] - frac[a]);
    return { cfg, rep, dps, dpsPack, frac, main: mains[0] || rep.r.main || cfg.gems[0], def: real, maxHp: real.max_hp, move, cdr, score: rep.cmp ? rep.cmp.score : 1, L, set: G.sys.setOf(eq),
             gear: { dmg: gear.ratio, def: soft.def_ > 0 ? real.def_ / soft.def_ : 1, hp: real.max_hp / soft.max_hp },
             stand, rest: pl.gems.filter(n => n && !cfg.gems.includes(n)).filter(n => !G.fits(pl, n, eq)) };
  };
  // any main skill the weapon can use (when nothing in the slots fits it)
  G.anyMain = (pl, weapon, eq) => { const shield = !!eq[G.sys.SLOT.s], L = pl.level; const list = D.gems.filter(g => g.role === 'spam' && !g.school && g.lvl <= L && E.gemFitsWeapon(g, weapon, shield)); return (list.find(g => g.req !== 'any' && g.req !== 'spell') || list[0] || { name: 'ฟาดเต็มแรง' }).name; };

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

  // ---------------- recommended builds ----------------
  // every sin has two styles: the planner's sample builds, each with a weapon of its own (05_loadouts.js STYLES)
  G.stylesOf = sin => D.presets.filter(p => p.sin === sin);
  G.styleOf = pl => (pl.style && D.presets.find(p => p.title === pl.style && p.sin === pl.sin)) || null;
  const stepAt = (list, L) => { let best = list[0]; for (const x of list) if (x.L <= L) best = x; return best; };
  G.loadoutFor = (sin, L) => stepAt((G.LOADOUTS || {})[sin] || [], L);                   // sword and shield, any sin
  // a ninja kit (design/ninja/ninja.json) replaces the recommended skills, runes and tree when the player picks one
  G.kitOf = pl => (pl && pl.kit && G.NINJA && G.NINJA.kits.find(k => k.key === pl.kit)) || null;
  G.kitLoadout = (k, pl) => stepAt(k.presets[pl.sin].levels, pl.level);
  // the weapons a kit's main skill works with, best first (how many of its skills fit)
  G.kitWeapons = (k, pl) => {
    const gems = G.kitLoadout(k, pl).gems.map(n => G.GEM.get(n)).filter(Boolean), mains = gems.filter(g => /spam|channel/.test(g.role)), fits = (g, t) => E.gemFitsWeapon(g, t, G.sys.usesShield(t));
    return G.sys.TYPES.filter(t => mains.some(g => fits(g, t))).sort((a, b) => gems.filter(g => fits(g, b)).length - gems.filter(g => fits(g, a)).length);
  };
  // for the weapon in hand: the style that uses it, else one whose skills all fit it, else what the sword list offers
  G.presetFor = (sin, weapon) => {
    const own = G.stylesOf(sin); if (!weapon) return own.find(p => E.groupOf(p.weapon) === 'ประชิดมือเดียว') || own[0];
    const ok = p => p.gems.every(n => E.gemFitsWeapon(G.GEM.get(n), weapon, false)), at = p => p.weapon === weapon;
    return own.find(at) || own.find(p => E.groupOf(p.weapon) === E.groupOf(weapon) && ok(p)) || own.find(ok) || D.presets.find(at) || D.presets.find(p => E.groupOf(p.weapon) === E.groupOf(weapon) && ok(p)) || D.presets.find(ok) || own[0];
  };
  G.presetOf = pl => { const k = G.kitOf(pl); if (k && k.presets[pl.sin]) return k.presets[pl.sin]; const st = G.styleOf(pl), w = G.weaponOf(pl); return !st ? G.presetFor(pl.sin, /^(ดาบ|ขวาน|กระบอง|หอก)$/.test(w) ? null : w) : st.weapon === w ? st : G.presetFor(pl.sin, w); };
  G.loadoutOf = pl => {
    const k = G.kitOf(pl); if (k) return G.kitLoadout(k, pl); const p = G.presetOf(pl), one = /^(ดาบ|ขวาน|กระบอง|หอก)$/.test(G.weaponOf(pl));
    if (!G.styleOf(pl) && one) return G.loadoutFor(pl.sin, pl.level);
    return stepAt(G.STYLES[p.title], pl.level);
  };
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
