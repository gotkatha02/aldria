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

  // ------------------------------------------------------------------ small pictures: the shared icon set when it is there
  // (order 7: AldriaItemIcons.draw(ctx, item, size)), else a simple one per slot
  const ICON = {}, GROUP = {}; for (const g of G.D.weapons) for (const t of g.types) GROUP[t] = g.group;
  // the same piece the knight wears (game/gear), so the picture in the bag is what shows on the body. Making one takes a
  // moment, so a simple picture stands in and the real ones follow a few at a time
  const realIcon = (it, size) => {
    const A = window.AldriaGear; if (!A || !A.icon) return null;
    try { const q = A.look(it), cv = A.icon(q.slot, q, size * 2, { weapon: it.slot === SL.w ? it.type : 'ดาบ' }), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let i = 3; i < d.length; i += 28) if (d[i]) return cv; } catch (e) { /* no picture for it yet */ } return null;
  };
  const keyOf = (it, size) => [it.slot, it.type, it.rar, it.set || '', it.name, it.d || Math.ceil(it.lv / 14), it.plus, it.pow ? it.pow[0] : '', size].join('|'), JOBS = [], WAIT = {}; let busy = false;
  const work = () => { const t = performance.now(); while (JOBS.length && performance.now() - t < 9) JOBS.shift()(); if (JOBS.length) setTimeout(work, 14); else busy = false; };
  G.itemIcon = (it, size, then) => {
    size = size || 56; const key = keyOf(it, size); if (ICON[key]) return ICON[key];
    if (WAIT[key]) { if (then) WAIT[key].push(then); } else { WAIT[key] = then ? [then] : []; JOBS.push(() => { ICON[key] = drawIcon(it, size, realIcon(it, size)); for (const f of WAIT[key]) f(ICON[key]); delete WAIT[key]; }); if (!busy) { busy = true; setTimeout(work, 0); } }
    return PLAIN[key] || (PLAIN[key] = drawIcon(it, size, null));
  };
  G.itemPic = (it, size) => { const img = G.el('img', { alt: it.name || '' }); img.src = G.itemIcon(it, size, src => { img.src = src; }); return img; };
  const PLAIN = {};
  function drawIcon(it, size, real) {
    const c = document.createElement('canvas'); c.width = c.height = size * 2; const x = c.getContext('2d'); x.scale(2, 2);
    if (window.AldriaItemIcons) { window.AldriaItemIcons.draw(x, it, size); return c.toDataURL(); }
    const col = G.RARITY[it.rar].col, g = x.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size * 0.7);
    g.addColorStop(0, G.rgba(col, 0.38)); g.addColorStop(1, G.rgba(col, 0.05)); x.fillStyle = g; x.beginPath(); x.roundRect(1, 1, size - 2, size - 2, 8); x.fill(); x.strokeStyle = G.rgba(col, 0.9); x.lineWidth = 2; x.stroke();
    if (real) { x.drawImage(real, 3, 3, size - 6, size - 6); return c.toDataURL(); }
    x.translate(size / 2, size / 2); x.scale(size / 56, size / 56); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = '#33232d'; x.lineWidth = 2.8;
    const P = (pts, f) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fillStyle = f; x.fill(); x.stroke(); }, O = (a, b, r, q, f) => { x.beginPath(); x.ellipse(a, b, r, q, 0, 0, G.TAU); x.fillStyle = f; x.fill(); x.stroke(); };
    if (it.slot === SL.w) weaponIcon(x, it.type, P, O);
    else if (it.slot === SL.a) { x.beginPath(); x.arc(0, -4, 15, 0.25, Math.PI - 0.25); x.stroke(); O(0, 13, 8, 8, '#ffd166'); O(0, 13, 3, 3, '#fff6cf'); }
    else if (it.slot === SL.h) { P([[-17, 6], [-15, -8], [-6, -17], [6, -17], [15, -8], [17, 6]], '#a8b2c4'); P([[-19, 6], [19, 6], [17, 13], [-17, 13]], '#7f8aa0'); }
    else if (it.slot === SL.t) { P([[-8, -18], [8, -18], [19, -10], [14, 0], [10, -4], [10, 18], [-10, 18], [-10, -4], [-14, 0], [-19, -10]], '#c25a4a'); P([[-10, 6], [10, 6], [10, 11], [-10, 11]], '#e8c060'); }
    else if (it.slot === SL.b) { P([[-12, -18], [12, -18], [13, 8], [3, 8], [0, -4], [-3, 8], [-13, 8]], '#6b6480'); P([[-16, 8], [-3, 8], [-3, 17], [-16, 17]], '#5a3a2a'); P([[3, 8], [16, 8], [16, 17], [3, 17]], '#5a3a2a'); }
    else P([[0, -20], [17, -13], [14, 8], [0, 21], [-14, 8], [-17, -13]], '#7a8fa8');
    return c.toDataURL();
  }
  function weaponIcon(x, t, P, O) {
    const g = GROUP[t], steel = '#e6ebf2', wood = '#a8743e', gold = '#e0b040'; x.rotate(Math.PI / 4);
    const pole = (a, b, w) => P([[-w, a], [w, a], [w, b], [-w, b]], wood), blade = (w, top, base) => { P([[-w, base], [-w, top + w * 1.6], [0, top], [w, top + w * 1.6], [w, base]], steel); P([[-w - 6, base], [w + 6, base], [w + 6, base + 4], [-w - 6, base + 4]], gold); pole(base + 4, base + 13, 2.4); };
    if (/ขวาน/.test(t)) { pole(-18, 22, 2.4); P([[2, -20], [16, -23], [19, -6], [2, -9]], steel); if (/ยักษ์/.test(t)) P([[-2, -20], [-16, -23], [-19, -6], [-2, -9]], steel); }
    else if (/ค้อน|กระบอง/.test(t)) { pole(-10, 22, 2.4); P([[-10, -23], [10, -23], [10, -9], [-10, -9]], '#9aa4b8'); }
    else if (/หอก/.test(t)) { pole(-10, 24, 2); P([[-5, -10], [0, -25], [5, -10]], steel); }
    else if (/เคียว/.test(t)) { pole(-18, 23, 2.2); P([[0, -20], [-14, -20], [-22, -8], [-12, -13], [0, -13]], steel); }
    else if (/พลอง/.test(t)) { pole(-24, 24, 3); }
    else if (/ปืน|ลูกซอง/.test(t)) { P([[-3, -22], [3, -22], [3, 6], [-3, 6]], '#8f98ac'); P([[-3, 4], [5, 4], [9, 17], [1, 18]], wood); }
    else if (/ธนู|หน้าไม้/.test(t)) { x.lineWidth = 5; x.beginPath(); x.arc(-6, 0, 20, -1.1, 1.1); x.stroke(); x.strokeStyle = wood; x.lineWidth = 2.4; x.stroke(); x.strokeStyle = '#33232d'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(3, -18); x.lineTo(3, 18); x.stroke(); }
    else if (g === 'ร่าย') { if (/คัมภีร์/.test(t)) P([[-13, -16], [13, -16], [13, 16], [-13, 16]], '#7a4a9a'); else { if (!/ออร์บ/.test(t)) pole(-6, 23, 2.2); O(0, -12, 9, 9, /ไฟ|เพลิง|ตะเกียง/.test(t) ? '#ffb04a' : '#8ad4ff'); O(-3, -15, 2.4, 2.4, '#fff'); } }
    else if (g === 'เส้น') { x.lineWidth = 5; x.beginPath(); x.moveTo(-4, 20); x.bezierCurveTo(-18, 0, 18, 0, 2, -20); x.stroke(); x.strokeStyle = '#c89a6a'; x.lineWidth = 2.2; x.stroke(); }
    else if (/สนับ|กรงเล็บ/.test(t)) { for (const a of [-8, 0, 8]) P([[a - 2.5, 2], [a, -20], [a + 2.5, 2]], steel); P([[-13, 2], [13, 2], [11, 14], [-11, 14]], '#8a5a3c'); }
    else if (/ดาวยักษ์/.test(t)) { P([[0, -21], [5, -5], [21, 0], [5, 5], [0, 21], [-5, 5], [-21, 0], [-5, -5]], steel); O(0, 0, 3, 3, '#33232d'); }
    else if (g === 'ถือคู่') { x.save(); x.translate(-7, 0); blade(2.6, -20, 5); x.restore(); x.save(); x.translate(7, 4); blade(2.6, -20, 5); x.restore(); }
    else blade(/ใหญ่/.test(t) ? 6 : 3.4, -24, 6);
  }
})();
