// 20_items.js — the game's side of the item system in game/items (AldriaItems): one shared copy of it, colours and
// icons, the bag kept in the save (pl.inv), and what a typical hero of a level wears (tests, training).
// Drops, crafting, wearing and comparing are all in game/items/items.js; prices and chances in game/items/config.js.
'use strict';
(function () {
  const AI = G.lib('AldriaItems', '../items/items.js'), DATA = G.lib('AldriaItemsData', '../items/data.js'), CFG = G.lib('AldriaItemsConfig', '../items/config.js');
  const sys = G.sys = AI.create(DATA, CFG, G.E), SL = sys.SLOT;
  G.RARITY = [['ธรรมดา', '#c9c4b8'], ['หายาก', '#5fb0ff'], ['อีพิค', '#c77dff'], ['ตำนาน', '#ff9a3c'], ['เซ็ตบอส', '#4fe08a']].map(([name, col]) => ({ name, col }));
  G.MATS = CFG.MATS;
  G.newBag = (weapon, lv) => sys.newGame('s' + Math.floor(G.rng() * 1e9), { weapon: weapon || 'ดาบ', lv: lv || 1 });
  // the weapon in hand decides which skills work and how the hero moves
  G.weaponOf = pl => { const S = pl.inv; return !S ? pl.wtype || 'ดาบ' : S.equip[SL.w] ? S.equip[SL.w].type : S.player.weapon; };
  G.shieldOn = pl => !!(pl.inv && pl.inv.equip[SL.s]);
  const rngOf = r => { let s = Math.floor((r || G.rng)() * 4294967296) >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // one item put straight into its slot
  G.wear = (pl, o) => { const it = sys.put(pl.inv, sys.makeItem(rngOf(o.rng), o)); if (o.start) it.start = 1; if (o.aff) it.aff = o.aff; if (o.pow !== undefined) it.pow = o.pow; sys.equip(pl.inv, it.id); return it; };
  const lineOf = w => sys.D.armourLine[w];
  // plain clothes and a weapon for a new hero (the planner assumes worn armour)
  G.starterGear = (pl, weapon) => { for (const slot of [SL.w, SL.h, SL.t, SL.b]) G.wear(pl, { start: 1, slot, type: slot === SL.w ? weapon : slot === SL.h ? null : lineOf(weapon), lv: 1, rar: 0 }); if (sys.usesShield(weapon)) G.wear(pl, { slot: SL.s, type: null, lv: 1, rar: 0 }); };
  // the gear the design's typical player wears at a level (the sample build's affixes at typical quality and its powers)
  G.typicalGear = (pl) => {
    const L = pl.level, p = G.presetOf(pl), st = G.E.presetAt(p, L), q = G.E.qTypical(L), w = G.weaponOf(pl);
    if (!pl.inv) pl.inv = G.newBag(w, L); pl.inv.bag = []; for (const s of sys.SLOTS) pl.inv.equip[s] = null; sys.setPlayer(pl.inv, { lv: L, weapon: w });
    for (const slot of sys.SLOTS) {
      if (slot === SL.s && !sys.usesShield(w)) continue; const it = st.items.slots[slot] || { aff: [], pow: null };
      G.wear(pl, { slot, type: slot === SL.w ? w : slot === SL.h || slot === SL.s ? null : lineOf(w), lv: L, rar: it.pow ? 3 : it.aff.length ? 2 : 0, aff: it.aff.map(a => Object.assign({ k: a[0], q }, a[1] ? { el: a[1] } : {})), pow: it.pow ? [it.pow, G.E.tierAt(L)] : null });
    }
  };

  G.buildOf = (pl, over) => { const c = G.cfgOf(pl, over); return { sin: c.sin, gems: c.gems, runes: c.runes, nodes: c.nodes, asc: c.asc, notables: c.notables }; };
  // what wearing this item would change for this build (damage, toughness, skills lost); game/items does the sum
  G.compareItem = (pl, it) => { const b = { sin: pl.sin, gems: pl.gems.filter(Boolean).slice(0, G.unlocks(pl).slots), nodes: pl.nodes || [], asc: null, notables: [] }, c = G.cfgOf(pl); b.asc = c.asc; b.notables = c.notables; b.nodes = c.nodes; b.runes = {}; const ti = G.tierAt(pl.level), n = G.unlocks(pl).sockets; for (const g of b.gems) b.runes[g] = ((pl.runes || {})[g] || []).slice(0, n).map(r => [r, ti]); return sys.compare(pl.inv, it, b); };
  // wear the best piece of every slot (score: damage × toughness, the same as the green arrows)
  G.autoEquip = pl => { let n = 0; for (const s of sys.SLOTS) { let best = null, bv = 0.004; for (const it of pl.inv.bag.filter(x => x.slot === s)) { const c = G.compareItem(pl, it); if (c.ok && c.score > bv) { bv = c.score; best = it; } } if (best && sys.equip(pl.inv, best.id).ok) n++; } if (n && G.refreshHero) G.refreshHero(); return n; };

  // put a ninja kit on. It must come with a weapon its main skill works with: the one in hand, else the best in the bag, else
  // a pair of daggers of the hero's level as a gift. Returns what happened to the weapon
  G.setKit = (pl, key) => {
    pl.kit = key || null; pl.autoBuild = true; const k = G.kitOf(pl), out = { swapped: null, gift: null };
    if (k && pl.inv) {
      const T = G.kitWeapons(k, pl);
      if (!T.includes(G.weaponOf(pl))) {
        const S = pl.inv, own = S.bag.filter(it => it.slot === SL.w && T.includes(it.type)).sort((a, b) => b.lv + b.rar * 6 - a.lv - a.rar * 6)[0], type = T.includes('มีดคู่') ? 'มีดคู่' : T[0];
        if (own) { sys.equip(S, own.id); out.swapped = own; } else if (type) out.gift = G.wear(pl, { slot: SL.w, type, lv: G.clamp(pl.level, 1, 99), rar: 1 });
      }
    }
    G.autoBuild(pl); return out;
  };

  // a picture of an item (game/items/icons.js): the frame at once, the thing itself a moment later, so nothing waits for it
  G.itemPic = (it, size) => { const c = G.el('canvas', { role: 'img', 'aria-label': it.name || '' }), d = Math.min(2, window.devicePixelRatio || 1); c.width = c.height = Math.round((size || 56) * d); c.style.width = c.style.height = (size || 56) + 'px'; window.AldriaItemIcons.paint(c, it); return c; };
})();
