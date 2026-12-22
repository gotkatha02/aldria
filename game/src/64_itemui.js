// 64_itemui.js — the bag, the blacksmith and the shop are the pages of game/items (AldriaItemsUI); this file opens them
// inside the pages of the game and tells the game what changed. Also the card of one item, for the results.
'use strict';
(function () {
  const UI = G.UI, el = G.el, sys = G.sys, SL = sys.SLOT;
  // the same stat twice on one line (the armour's own and its kind's) reads better as one number
  const summed = L => { const out = []; for (const t of L) { const m = /^(.*) \+([\d.]+)(%?)$/.exec(t), o = m && out.find(q => q.k === m[1] && q.u === m[3]); if (o) o.v += +m[2]; else out.push(m ? { k: m[1], v: +m[2], u: m[3] } : { t }); } return out.map(q => q.t || q.k + ' +' + +q.v.toFixed(1) + q.u); };
  UI.itemCard = it => {
    const d = sys.describe(it), c = G.RARITY[it.rar].col;
    const card = el('div', { class: 'icard', style: '--rc:' + c }, el('div', { class: 'ihead' }, G.itemPic(it, 56), el('div', {}, el('b', { style: 'color:' + c }, d.title), el('div', { class: 'dim small' }, d.rarity + ' · ' + d.sub + (d.quality == null ? '' : ' · คุณภาพ ' + d.quality + '%')))),
      el('div', { class: 'base' }, summed(d.base).join(' · ')), ...d.affixes.map(a => el('div', { class: 'aff' + (a.greater ? ' star' : '') }, (a.greater ? '★ ' : '') + a.text + (a.boost ? ' (ตีบวก +' + a.boost * 25 + '%)' : ''), el('span', { class: 'q' }, ' ' + a.quality + '%'))));
    if (d.power) card.append(el('div', { class: 'pow' }, el('b', {}, d.power.name + ' ' + d.power.tier), el('div', {}, d.power.text)));
    if (d.set) card.append(el('div', { class: 'set' }, el('b', {}, d.set.name), el('div', {}, '2 ชิ้น: ' + d.set.two), el('div', {}, '3 ชิ้น: ' + d.set.three)));
    return card;
  };

  let ui = null;
  const page = which => (body, pl) => {
    const S = pl.inv, box = el('div', { class: 'itembox' }), plus = new Map(), see = () => { for (const it of S.bag) plus.set(it.id, it.plus); for (const s of sys.SLOTS) if (S.equip[s]) plus.set(S.equip[s].id, S.equip[s].plus); }; let was = Object.assign({}, S.equip), type = G.weaponOf(pl); body.append(box); see();
    ui = window.AldriaItemsUI.mount(box, {
      sys, S, build: G.buildOf(pl), page: which, hero: G.knight && G.knight.h, wardrobe: G.ward,
      // the seven stars add damage and HP on top of what is worn: the bag and the knight's page show the same numbers
      totals: q => { const X = window.AldriaEndgame, n = X && X.starPower(pl); return n && n.n ? Object.assign({}, q, { dps: q.dps * n.dmg, dps_st: q.dps_st * n.dmg, dps_pk: q.dps_pk * n.dmg, hp: q.hp * n.hp, ehp: q.ehp * n.hp }) : q; }, onSound: n => G.sfx(n), onWardrobe: G.ward ? tab => { UI.wardTab = tab; UI.town('ward'); } : undefined,
      onChange() {
        for (const s of sys.SLOTS) { const it = S.equip[s]; if (it && it !== was[s]) G.tell('equip', { item: it }); } was = Object.assign({}, S.equip);
        for (const it of S.bag.concat(sys.SLOTS.map(s => S.equip[s]).filter(Boolean))) if (plus.has(it.id) && it.plus > plus.get(it.id)) G.tell('upgrade', { item: it }); see();
        const now = G.weaponOf(pl); if (now !== type) { type = now; if (pl.autoBuild !== false) G.autoBuild(pl); const st = G.statsOf(pl); if (st.stand) UI.toast('สกิลหลักใช้กับ' + now + 'ไม่ได้ ตอนนี้ตีธรรมดาแทน ดูที่หน้าสกิล'); }
        G.refreshHero(); G.save(); return G.buildOf(pl);
      },
    });
  };
  UI.itemPages = { items: page('bag'), smith: page('forge'), shop: page('shop') }; UI.dropItems = () => { if (ui) { ui.destroy(); ui = null; } };
})();
