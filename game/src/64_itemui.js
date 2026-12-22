// 64_itemui.js — the bag, the blacksmith and the shop as pages over the game, on top of game/items (AldriaItems).
// Order 7 makes the final pages: when window.AldriaItemsUI exists, it is mounted here instead (one plug, itemPage()).
'use strict';
(function () {
  const UI = G.UI, el = G.el, sys = G.sys, SL = sys.SLOT, TH = { [SL.b]: 'กางเกง', [SL.s]: 'โล่' };
  const slotName = s => TH[s] || s;
  G.buildOf = (pl, over) => { const c = G.cfgOf(pl, over); return { sin: c.sin, gems: c.gems, runes: c.runes, nodes: c.nodes, asc: c.asc, notables: c.notables }; };
  const cmp = (pl, it) => { const b = { sin: pl.sin, gems: pl.gems.filter(Boolean).slice(0, G.unlocks(pl).slots), nodes: pl.nodes || [], asc: null, notables: [] }, c = G.cfgOf(pl); b.asc = c.asc; b.notables = c.notables; b.nodes = c.nodes; b.runes = {}; const ti = G.tierAt(pl.level), n = G.unlocks(pl).sockets; for (const g of b.gems) b.runes[g] = ((pl.runes || {})[g] || []).slice(0, n).map(r => [r, ti]); return sys.compare(pl.inv, it, b); };
  const done = (pl, r, ok) => { if (!r.ok) { UI.toast(r.msg); G.sfx('ui_error'); return false; } if (ok) { UI.toast(ok); } G.save(); return true; };
  const wearIt = (pl, it) => { const r = sys.equip(pl.inv, it.id); if (done(pl, r)) { G.sfx('equip'); if (it.slot === SL.w && pl.autoBuild !== false) G.autoBuild(pl); G.refreshHero(); } };
  // wear the best piece of every slot (score: damage × toughness, the same as the green arrows)
  G.autoEquip = pl => { let n = 0; for (const s of sys.SLOTS) { let best = null, bv = 0.004; for (const it of pl.inv.bag.filter(x => x.slot === s)) { const c = cmp(pl, it); if (c.ok && c.score > bv) { bv = c.score; best = it; } } if (best && sys.equip(pl.inv, best.id).ok) n++; } if (n && G.refreshHero) G.refreshHero(); return n; };

  UI.itemCard = (it, opt) => {
    opt = opt || {}; const d = sys.describe(it), c = G.RARITY[it.rar].col;
    const card = el('div', { class: 'icard', style: '--rc:' + c }, el('div', { class: 'ihead' }, el('img', { src: G.itemIcon(it, 56), alt: '' }), el('div', {}, el('b', { style: 'color:' + c }, d.title), el('div', { class: 'dim small' }, d.rarity + ' · ' + d.sub + (d.quality == null ? '' : ' · คุณภาพ ' + d.quality + '%')))),
      el('div', { class: 'base' }, d.base.join(' · ')), ...d.affixes.map(a => el('div', { class: 'aff' + (a.greater ? ' star' : '') }, (a.greater ? '★ ' : '') + a.text + (a.boost ? ' (ตีบวก +' + a.boost * 25 + '%)' : ''), el('span', { class: 'q' }, ' ' + a.quality + '%'))));
    if (d.power) card.append(el('div', { class: 'pow' }, el('b', {}, d.power.name + ' ' + d.power.tier), el('div', {}, d.power.text)));
    if (d.set) card.append(el('div', { class: 'set' }, el('b', {}, d.set.name), el('div', {}, '2 ชิ้น: ' + d.set.two), el('div', {}, '3 ชิ้น: ' + d.set.three)));
    if (opt.cmp) card.append(opt.cmp); if (opt.buttons) card.append(el('div', { class: 'row' }, opt.buttons)); return card;
  };
  const cmpLine = (pl, it) => {
    const c = cmp(pl, it); if (!c.ok) return el('div', { class: 'cmp down' }, c.msg); const f = (v, n) => el('span', { class: v > 0.004 ? 'up' : v < -0.004 ? 'down' : 'same' }, n + ' ' + (v > 0.004 ? '▲ +' : v < -0.004 ? '▼ ' : '') + (v * 100).toFixed(1) + '%');
    return el('div', { class: 'cmp' }, 'ถ้าใส่แทน: ', f(c.dps, 'ดาเมจ'), ' · ', f(c.ehp, 'ความถึก'), c.lostGems.length ? el('div', { class: 'down' }, 'ใช้ไม่ได้กับอาวุธนี้: ' + c.lostGems.join(', ') + (pl.autoBuild !== false ? ' (เกมจะจัดสกิลใหม่ให้)' : '')) : null, c.dropsShield ? el('div', { class: 'dim' }, 'ถืออาวุธนี้แล้วใช้โล่ไม่ได้') : null);
  };
  const cell = (it, on, click, arrow) => el('button', { class: 'bslot' + (on ? ' on' : ''), style: '--rc:' + G.RARITY[it.rar].col, title: it.name, onclick: click }, el('img', { src: G.itemIcon(it, 56), alt: it.name }), arrow === 'up' ? el('b', { class: 'arrow' }, '▲') : null, it.lock ? el('b', { class: 'lock' }, '🔒') : null, el('span', { class: 'lv' }, it.plus ? '+' + it.plus : it.lv));
  const costText = (S, c) => Object.entries(c).map(([k, v]) => (k === 'gold' ? 'ทอง ' + G.fmt(v) : k === 'token' ? 'ตรา' + v.sin + ' ' + v.n : G.MATS[k] + ' ' + v)).join(' · ');
  const poor = (S, c) => sys.missing(S, c).length > 0;

  let sel = null;
  function itemPage(body, pl, redo, which) {
    if (!window.AldriaItemsUI) return false; const box = el('div'); body.append(box);
    window.AldriaItemsUI.mount(box, { sys, S: pl.inv, build: G.buildOf(pl), page: which, onChange: () => { if (pl.autoBuild !== false) G.autoBuild(pl); G.refreshHero(); G.save(); } }); return true;
  }
  UI.tabItems = (body, pl) => {
    const S = pl.inv, redo = () => UI.town('items'); if (itemPage(body, pl, redo, 'bag')) return;
    const eq = el('div', { class: 'equip' }), bag = el('div', { class: 'bag' }), detail = el('div', { class: 'detail' });
    const show = () => {
      detail.innerHTML = ''; const it = sel && sys.find(S, sel); if (!it) { detail.append(el('p', { class: 'dim' }, S.bag.length ? 'แตะไอเท็มเพื่อดูและเทียบ ลูกศรเขียว = ดีกว่าที่ใส่อยู่' : 'กระเป๋าว่าง ลงดันแล้วเดินเก็บของที่ตก')); return; }
      const worn = S.equip[it.slot] === it, B = []; if (worn) B.push(el('button', { onclick: () => { if (done(pl, sys.unequip(S, it.slot))) { G.sfx('equip'); G.refreshHero(); redo(); } } }, 'ถอด'));
      else B.push(el('button', { class: 'primary', onclick: () => { wearIt(pl, it); redo(); } }, 'ใส่'), el('button', { onclick: () => { if (done(pl, sys.salvage(S, it.id), 'ย่อยแล้ว')) { sel = null; G.sfx('salvage'); redo(); } } }, 'ย่อย'));
      B.push(el('button', { onclick: () => { sys.setLock(S, it.id, !it.lock); redo(); } }, it.lock ? 'ปลดล็อก' : 'ล็อก'), el('button', { onclick: () => { UI.smithSel = it.id; UI.town('smith'); } }, 'ไปโรงตีเหล็ก'));
      detail.append(UI.itemCard(it, { cmp: worn ? null : cmpLine(pl, it), buttons: B })); if (!worn && S.equip[it.slot]) detail.append(el('p', { class: 'dim small' }, 'ที่ใส่อยู่'), UI.itemCard(S.equip[it.slot]));
    };
    const pick = it => { sel = it.id; body.querySelectorAll('.bslot.on').forEach(x => x.classList.remove('on')); show(); if (innerWidth < 820) detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
    for (const s of sys.SLOTS) { const it = S.equip[s]; eq.append(el('div', { class: 'eslot' + (it ? '' : ' empty') }, el('span', { class: 'slab' }, slotName(s)), it ? cell(it, sel === it.id, () => pick(it)) : el('i', {}, '—'))); }
    const list = S.bag.slice().sort((a, b) => b.rar - a.rar || sys.SLOTS.indexOf(a.slot) - sys.SLOTS.indexOf(b.slot) || b.lv - a.lv); for (const it of list) { let a = null; try { a = cmp(pl, it).arrow; } catch (e) { /* no arrow */ } bag.append(cell(it, sel === it.id, () => pick(it), a)); }
    const auto = el('select', { 'aria-label': 'ย่อยอัตโนมัติ', onchange: e => { sys.setAuto(S, +e.target.value); G.save(); } }, ...['ปิด', 'ธรรมดา', 'ถึงหายาก', 'ถึงอีพิค'].map((t, i) => el('option', { value: i, selected: S.auto === i ? 'selected' : null }, t)));
    body.append(el('div', { class: 'cols' }, el('div', {}, el('h3', {}, 'ใส่อยู่'), eq, el('div', { class: 'row' }, el('h3', {}, 'กระเป๋า ' + S.bag.length + ' ชิ้น'), el('span', { style: 'flex:1' }), el('button', { class: 'primary', onclick: () => { const n = G.autoEquip(pl); UI.toast(n ? 'เปลี่ยน ' + n + ' ชิ้น' : 'ที่ใส่อยู่ดีที่สุดแล้ว'); G.save(); redo(); } }, 'ใส่ชิ้นที่ดีที่สุด')), bag,
      el('div', { class: 'row' }, el('span', { class: 'dim small' }, 'ย่อยทั้งหมดที่ไม่ล็อก:'), ...[[1, 'ธรรมดา'], [2, 'ถึงหายาก'], [3, 'ถึงอีพิค']].map(([n, t]) => el('button', { onclick: () => { const r = sys.salvageBelow(S, n); if (done(pl, r, r.ok ? 'ย่อย ' + r.count + ' ชิ้น' : '')) { G.sfx('salvage'); redo(); } } }, t)), el('label', { class: 'dim small' }, 'ย่อยเองตอนเก็บ ', auto))), detail)); show();
  };

  UI.tabSmith = (body, pl) => {
    const S = pl.inv, redo = () => UI.town('smith'); if (itemPage(body, pl, redo, 'smith')) return;
    const all = sys.SLOTS.map(s => S.equip[s]).filter(Boolean).concat(S.bag), it = all.find(x => x.id === UI.smithSel) || all[0]; if (it) UI.smithSel = it.id;
    const list = el('div', { class: 'bag small' }, ...all.map(x => cell(x, x === it, () => { UI.smithSel = x.id; redo(); }))), right = el('div', { class: 'detail' });
    if (it) {
      right.append(UI.itemCard(it)); const up = sys.costs.upgrade(it), worn = S.equip[it.slot] === it;
      const go = i => { const r = sys.upgrade(S, it.id, i); if (done(pl, r, 'ตีบวกเป็น +' + (it.plus + (r.ok ? 0 : 1)))) { G.sfx('forge'); G.refreshHero(); redo(); } };
      const box = (t, note, ...k) => el('div', { class: 'reroll' }, el('h3', {}, t), note ? el('p', { class: 'dim small' }, note) : null, ...k);
      if (up) { const boost = sys.C.PLUS_AFFIX_AT.includes(it.plus + 1) && it.aff.length; right.append(box('ตีบวก +' + (it.plus + 1), 'ค่าพื้นฐาน +5% ทุกขั้น ไม่มีวันล้มเหลว · ใช้ ' + costText(S, up) + (boost ? ' · ขั้นนี้เลือกค่าสุ่มหนึ่งบรรทัดให้แรงขึ้น 25%' : ''), ...(boost ? it.aff.map((a, i) => el('button', { disabled: poor(S, up) ? 'disabled' : null, onclick: () => go(i) }, sys.affixText(it, a) + ' (+25%)')) : [el('button', { class: 'primary', disabled: poor(S, up) ? 'disabled' : null, onclick: () => go() }, poor(S, up) ? 'ขาด ' + sys.missing(S, up).join(', ') : 'ตีบวก')]))); } else right.append(box('ตีบวกเต็มแล้ว'));
      if (it.aff.length) {
        const c = sys.costs.reroll(it); right.append(box('เปลี่ยนค่าสุ่ม', it.offer ? 'เลือกค่าที่ต้องการ' : 'ได้ 2 ตัวเลือก เปลี่ยนได้บรรทัดเดียวต่อชิ้น · ใช้ ' + costText(S, c), ...(it.offer ? [el('button', { onclick: () => { if (done(pl, sys.rerollPick(S, it.id, -1))) redo(); } }, 'เก็บเดิม: ' + sys.affixText(it, it.aff[it.rr.i]))].concat(it.offer.map((a, i) => el('button', { class: 'primary', onclick: () => { if (done(pl, sys.rerollPick(S, it.id, i))) { G.sfx('forge'); redo(); } } }, 'ใหม่: ' + sys.affixText(it, a))))
          : it.aff.map((a, i) => el('button', { disabled: (it.rr && it.rr.i !== i) || poor(S, c) ? 'disabled' : null, onclick: () => { if (done(pl, sys.reroll(S, it.id, i))) redo(); } }, sys.affixText(it, a))))));
      }
      if (!worn && it.rar < 3) { const mate = S.bag.filter(x => x !== it && x.slot === it.slot && x.rar === it.rar && !x.lock).sort((a, b) => (b.type === it.type) - (a.type === it.type) || a.lv - b.lv).slice(0, 2), its = [it, ...mate], c = mate.length === 2 ? sys.costs.fuse(its) : null; right.append(box('หลอมรวม 3 ชิ้น', 'ช่องและระดับเดียวกัน 3 ชิ้น ได้ 1 ชิ้นที่ระดับสูงขึ้น' + (it.rar === 2 ? ' (ตำนานพร้อมพลังสุ่ม)' : ''), el('button', { disabled: !c || poor(S, c) ? 'disabled' : null, onclick: () => { const r = sys.fuse(S, its.map(x => x.id)); if (done(pl, r, r.ok ? 'ได้ ' + r.item.name : '')) { G.sfx('forge'); UI.smithSel = r.item.id; redo(); } } }, !c ? 'ยังมีไม่ครบ 3 ชิ้น' : 'หลอม (' + costText(S, c) + ')'))); }
      const pw = sys.imprintable(S, it); if (it.rar === 2 || it.rar === 3) { const c = sys.costs.imprint(it); right.append(box('สลักพลังจากสมุดพลังตำนาน', pw.length ? 'ใช้ ' + costText(S, c) + ' · อีพิคกลายเป็นตำนาน' : 'สมุดยังไม่มีพลังของช่องนี้ ย่อยของตำนานเพื่อจดพลังไว้', ...pw.map(p => el('button', { disabled: poor(S, c) ? 'disabled' : null, onclick: () => { if (done(pl, sys.imprint(S, it.id, p.name), 'สลัก ' + p.name)) { G.sfx('forge'); G.refreshHero(); redo(); } } }, p.name + ' · ' + p.tiers[Math.min(S.codex[p.name], sys.tierAt(it.lv))])))); }
    }
    body.append(el('div', { class: 'cols' }, el('div', {}, el('h3', {}, 'เลือกไอเท็ม'), all.length ? list : el('p', { class: 'dim' }, 'ยังไม่มีไอเท็ม')), right));
  };

  UI.tabShop = (body, pl) => {
    const S = pl.inv, redo = () => UI.town('shop'); if (itemPage(body, pl, redo, 'shop')) return; const w = G.weaponOf(pl), line = sys.D.armourLine[w], c = sys.costs.shop();
    const buy = (slot, type, f, cost, label) => el('button', { disabled: poor(S, cost) ? 'disabled' : null, onclick: () => { const r = f(); if (done(pl, r, r.ok ? 'ได้ ' + r.item.name : '')) { G.sfx('pickup'); sel = r.item.id; redo(); } } }, label);
    const types = el('select', { 'aria-label': 'ประเภทอาวุธ' }, ...sys.TYPES.map(t => el('option', { value: t, selected: t === (UI.shopType || w) ? 'selected' : null }, t))); types.onchange = () => { UI.shopType = types.value; };
    body.append(el('h3', {}, 'ร้านเลือกประเภท'), el('p', { class: 'dim' }, 'อีพิคแน่นอน มีโอกาส ' + Math.round(sys.C.SHOP_LEGENDARY * 100) + '% เป็นตำนาน เลเวลเท่าคุณ · ชิ้นละ ' + costText(S, c) + ' (มี ' + (S.mats.crystal || 0) + ')'),
      el('div', { class: 'row' }, el('span', {}, 'อาวุธ '), types, el('button', { disabled: poor(S, c) ? 'disabled' : null, onclick: () => { const r = sys.shop(S, SL.w, types.value); if (done(pl, r, r.ok ? 'ได้ ' + r.item.name : '')) { G.sfx('pickup'); redo(); } } }, 'ซื้อ')),
      el('div', { class: 'row' }, ...[SL.h, SL.t, SL.b, SL.a, SL.s].filter(s => s !== SL.s || sys.usesShield(w)).map(s => buy(s, line, () => sys.shop(S, s, s === SL.h || s === SL.s ? null : line), c, slotName(s)))),
      el('h3', {}, 'แลกของเซ็ตบอสด้วยตรา'), el('p', { class: 'dim' }, 'ปราบบอสได้ตราของบาปนั้นทุกครั้ง'));
    for (const s of sys.D.sets) { const have = S.tokens[s.sin] || 0; body.append(el('div', { class: 'row tokens' }, el('b', {}, s.name), el('span', { class: 'dim' }, 'ตรา' + s.sin + ' ' + have), ...sys.SET_SLOTS.map(k => { const q = sys.costs.exchange(s.sin, k); return buy(k, null, () => sys.exchange(S, s.sin, k, k === SL.w ? types.value : k === SL.h ? null : line), q, slotName(k) + ' ' + q.token.n); }))); }
  };
})();
