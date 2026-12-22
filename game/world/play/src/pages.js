// pages.js — ป้ายกับหน้าต่างของโลกเปิด: ป้ายชื่อแมพ ม่านรอโหลด ป้ายหัวกะโหลก ขายของ หน้าล้ม
// หน้าตาเดียวกับ game/hud (หมึก กระดาษ แดด)   แผนที่โลก สถานีดาวหาง กระดาน และภารกิจ อยู่ใน friends.js
(function () {
  'use strict'; const G = window.G, X = G && G.world, UI = G && G.UI, K = window.AldriaHudKit; if (!X || !UI || !K || typeof document === 'undefined') return;
  const el = G.el, app = document.getElementById('app'), ic = (n, c, cls) => el('i', { class: cls || 'wi', html: K.icon(n, c) }), nameOf = id => (X.infoOf(id) || {}).name || id, short = n => String(n).split(' ')[0], clock = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  X.pages = {}; const P = X.pages;

  // ------------------------------------------------------------ ป้ายชื่อแมพกับเลเวล 3 วินาที
  let sign = null, signT = 0; const post = (cls, title, sub, ms) => {
    P.signOff(); sign = el('div', { id: 'wsign', class: cls, role: 'status' }, el('div', { class: 'pl' }, el('s'), el('s'), el('div', { class: 'in' }, el('b', {}, title), el('div', { class: 'sub' }, ...sub.filter(Boolean))))); app.append(sign);
    signT = setTimeout(() => { if (sign) { sign.classList.add('out'); const q = sign; sign = null; setTimeout(() => q.remove(), 320); } }, ms);
  }, pill = (text, color, icon) => el('span', { class: 'lv', style: '--c:' + color }, icon ? ic(icon, '#fff1d2') : null, text);
  P.sign = (map, first) => { const z = X.K.ZONES.find(q => q.n === map.zone), town = !!map.safe, deadly = !town && map.lv[0] - G.pl.level > X.C.SKULL; post((town ? 'town' : deadly ? 'deadly' : '') + (first ? ' first' : ''), map.name, [pill(town ? 'เมือง · ปลอดภัย' : X.lvText(map.lv), X.danger(map.lv, town), deadly && 'skull'), first ? el('span', { class: 'new' }, 'ค้นพบครั้งแรก') : !town && z && z.name !== map.name ? el('span', {}, z.name) : null], 3000); };
  P.lord = e => post('deadly lord', e.name, [pill('เจ้าถิ่น · Lv ' + e.L, '#ffb03c', 'lord'), el('span', {}, 'โกรธเมื่อเลือดเหลือครึ่ง')], 2200);
  P.signOff = () => { clearTimeout(signT); if (sign) { sign.remove(); sign = null; } };

  // ------------------------------------------------------------ แมพยังไม่เสร็จตอนมืดสนิท: ดาวหางวิ่งรอ
  let late = null; P.late = (title, sub) => { if (!late) { late = { box: el('div', { id: 'wlate' }, el('div', { class: 'cm' }, el('u'), ic('comet')), late0 = el('b'), late1 = el('span'), el('div', { class: 'lb' }, bar0 = el('i'))) }; app.append(late.box); } late0.textContent = title; late1.textContent = sub || ''; bar0.style.width = '4%'; return f => { bar0.style.width = Math.round(Math.max(0.04, f) * 100) + '%'; }; };
  let late0, late1, bar0; P.lateOff = () => { if (late) { const q = late.box; late = null; q.classList.add('out'); setTimeout(() => q.remove(), 200); } };

  // ------------------------------------------------------------ การ์ดกลางจอ   card({ title, icon, sub, body: [], buttons: [[ข้อความ, ทำอะไร, คลาส]], onClose })
  let open = null; P.close = () => { if (!open) return; const o = open; open = null; o.box.remove(); clearInterval(o.tm); if (o.held) G.paused = false; if (o.onClose) o.onClose(); };
  P.card = o => {
    P.close(); const x = el('button', { class: 'wx', type: 'button', 'aria-label': 'ปิด', html: K.icon('close', '#21161f'), onclick: () => { G.sfx('ui_close'); P.close(); } }), btns = (o.buttons || []).map(([t, f, c]) => el('button', { type: 'button', class: 'wb ' + (c || ''), onclick: () => { G.sfx('ui_tap'); f(); } }, t));
    const card = el('div', { class: 'wc ' + (o.cls || ''), role: 'dialog', 'aria-label': o.title }, el('div', { class: 'wh' }, o.icon ? ic(o.icon, o.color, 'wbig') : null, el('div', {}, el('h2', {}, o.title), o.sub ? el('p', {}, o.sub) : null), x), el('div', { class: 'wbody' }, ...(o.body || [])), btns.length ? el('div', { class: 'wf' }, ...btns) : null), box = el('div', { class: 'wm' }, card);
    box.addEventListener('pointerdown', e => { if (e.target === box) P.close(); }); app.append(box); open = Object.assign({ box, card }, { onClose: o.onClose, held: !G.paused, go: btns[btns.length - 1] }); G.paused = true; if (o.tick) open.tm = setInterval(o.tick, 500); G.sfx('ui_open'); return open;
  };
  P.isOpen = () => !!open; addEventListener('keydown', e => { if (!open) return; if (e.code === 'Escape') P.close(); else if ((e.code === 'Enter' || e.code === 'KeyE') && open.go && !(document.activeElement && open.card.contains(document.activeElement) && e.code === 'Enter')) open.go.click(); else if (e.code === 'Enter' || e.code === 'Tab' || e.code === 'Space') return; e.preventDefault(); e.stopImmediatePropagation(); }, true);

  // ------------------------------------------------------------ ป้ายหัวกะโหลก: เตือนก่อนเข้าแมพที่แรงกว่ามาก แต่ไม่ห้าม   คืน true = ไปต่อ
  P.skull = g => new Promise(done => {
    let go = false; const q = X.infoOf(g.to); P.card({ cls: 'skull', icon: 'skull', color: '#ffb4a0', title: 'ข้างหน้าแรงกว่าคุณมาก', sub: q.name, body: [el('div', { class: 'vs' }, el('div', {}, el('small', {}, 'มอนที่นั่น'), el('b', { class: 'hot' }, X.lvText(q.lv))), el('i', {}, '›'), el('div', {}, el('small', {}, 'คุณ'), el('b', {}, 'Lv ' + G.pl.level))), el('p', { class: 'note' }, 'โดนไม่กี่ทีก็ล้มได้ เข้าไปดูแล้ววิ่งกลับก็ไม่เสียหาย')],
      buttons: [['เข้าไปเลย', () => { go = true; P.close(); }, 'red'], ['ถอยก่อน', () => P.close(), 'go']], onClose: () => done(go) });
  });

  // ------------------------------------------------------------ ขายของ: แท็บเพิ่มในหน้าร้าน
  const RAR = [['ธรรมดา', 0], ['หายากลงไป', 1], ['อีพิคลงไป', 2]]; let selling = false; const picked = new Set();
  function sell(body, pl) {
    const S = pl.inv, better = it => { try { return G.compareItem(pl, it).arrow === 'up'; } catch (e) { return false; } }, up = new Map(S.bag.map(it => [it.id, better(it)])), L = S.bag.slice().sort((a, b) => a.rar - b.rar || a.lv - b.lv); for (const id of [...picked]) if (!S.bag.some(it => it.id === id)) picked.delete(id);
    const info = el('div', { class: 'wsinfo' }), go = el('button', { type: 'button', class: 'wb go' }), grid = el('div', { class: 'wsgrid' }), tell = it => { info.replaceChildren(el('b', { style: 'color:' + G.RARITY[it.rar].col }, it.name), el('span', {}, ' Lv ' + it.lv + ' · ' + G.RARITY[it.rar].name + ' · ขายได้ ' + G.fmt(G.priceOf(it)) + ' ทอง' + (it.lock ? ' · ล็อกอยู่' : up.get(it.id) ? ' · ดีกว่าที่ใส่' : ''))); };
    const sum = () => { let n = 0, g = 0; for (const it of S.bag) if (picked.has(it.id)) { n++; g += G.priceOf(it); } go.disabled = !n; go.replaceChildren(n ? 'ขาย ' + n + ' ชิ้น' : 'แตะเลือกของที่จะขาย', ...(n ? [ic('coin'), G.fmt(g)] : [])); };
    const cells = new Map(); for (const it of L) { const c = el('button', { type: 'button', class: 'wsit' + (it.lock ? ' lock' : ''), style: '--rc:' + G.RARITY[it.rar].col, title: it.name, 'aria-pressed': String(picked.has(it.id)), onclick: () => { tell(it); if (it.lock) { G.sfx('no'); return; } if (picked.has(it.id)) picked.delete(it.id); else picked.add(it.id); c.setAttribute('aria-pressed', String(picked.has(it.id))); G.sfx('ui_tap'); sum(); } }, G.itemPic(it, 56), el('small', {}, G.fmt(G.priceOf(it))), !it.lock && up.get(it.id) ? ic('up', '#8fdc7a', 'mk') : null); cells.set(it.id, c); grid.append(c); }
    const mark = max => { picked.clear(); if (max >= 0) for (const it of L) if (!it.lock && it.rar <= max && !up.get(it.id)) picked.add(it.id); for (const [id, c] of cells) c.setAttribute('aria-pressed', String(picked.has(id))); G.sfx('ui_tap'); sum(); };
    go.onclick = () => { const r = G.sellItems(pl, [...picked]); picked.clear(); if (r.n) { G.sfx('coin'); UI.toast('ขาย ' + r.n + ' ชิ้น ได้ ' + G.fmt(r.gold) + ' ทอง'); G.save(); UI.town('shop'); } };
    body.append(el('div', { class: 'wsell' }, el('div', { class: 'wsbar' }, el('span', { class: 'purse' }, ic('coin'), G.fmt(S.gold)), ...RAR.map(([n, r]) => el('button', { type: 'button', class: 'wb sm', onclick: () => mark(r) }, 'เลือก' + n)), el('button', { type: 'button', class: 'wb sm', onclick: () => mark(-1) }, 'ล้าง')), L.length ? grid : el('p', { class: 'note' }, 'กระเป๋าว่าง ออกไปสู้ก่อนแล้วค่อยกลับมาขาย'), el('div', { class: 'wsfoot' }, info, go))); info.append(el('span', {}, 'เครื่องหมายลูกศรเขียว = ดีกว่าที่ใส่อยู่ ปุ่มเลือกด่วนจะข้ามให้')); sum();
  }
  // ของที่เมืองนี้ขายวันนี้ (ใบ 60): ของขึ้นชื่อของเมือง ของหายากหกชิ้น ของพื้นฐานที่ตัวนี้ใส่ได้ และวัสดุ
  function local(body, pl) {
    const zone = G.W && G.W.world ? G.W.world.zone : 0, L = X.goods(pl, zone), info = el('div', { class: 'wsinfo' }), go = el('button', { type: 'button', class: 'wb go', disabled: 'disabled' }, 'แตะเลือกของ'), grid = el('div', { class: 'wsgrid' }); let pick = null;
    const COL = { mat: '#c9b48a', use: '#8fdc7a' }, tell = q => { pick = q; const it = q.item, c = it ? (() => { try { return G.compareItem(pl, it); } catch (e) { return null; } })() : null; info.replaceChildren(el('b', { style: 'color:' + (it ? G.RARITY[it.rar].col : COL[q.use ? 'use' : 'mat']) }, it ? it.name : q.name || (G.MATS || {})[q.mat] || q.mat), el('span', {}, it ? ' Lv ' + it.lv + ' · ' + G.RARITY[it.rar].name + (it.type ? ' · ' + it.type : ' · ' + it.slot) + (c && c.ok ? (c.arrow === 'up' ? ' · ดีกว่าที่ใส่' : ' · ไม่ดีกว่าที่ใส่') : '') : q.use ? ' · ' + (q.text || 'ใช้ทันทีที่ซื้อ') : ' × ' + q.n)); go.disabled = q.sold || pl.inv.gold < q.price; go.replaceChildren(q.sold ? 'ขายไปแล้ว' : pl.inv.gold < q.price ? 'ทองไม่พอ' : 'ซื้อ', ...(q.sold ? [] : [ic('coin'), G.fmt(q.price)])); for (const [o, c] of cells) c.setAttribute('aria-pressed', String(o === q)); };
    const cells = new Map(); for (const q of L) { const it = q.item, c = el('button', { type: 'button', class: 'wsit' + (q.sold ? ' lock' : ''), style: '--rc:' + (it ? G.RARITY[it.rar].col : COL[q.use ? 'use' : 'mat']), title: it ? it.name : q.name || q.mat, 'aria-pressed': 'false', onclick: () => { G.sfx('ui_tap'); tell(q); } }, it ? G.itemPic(it, 56) : ic(q.use ? 'herb' : q.mat === 'iron' ? 'ore' : 'gems', '#fff1d2', 'wsic'), el('small', {}, q.sold ? 'หมด' : G.fmt(q.price)), q.own ? ic('comet', '#ffe08a', 'mk') : null); cells.set(q, c); grid.append(c); }
    go.onclick = () => { if (!pick) return; const r = X.buyGood(pl, zone, pick.id); if (!r.ok) { UI.toast(r.msg); G.sfx('no'); return; } G.sfx('coin'); UI.toast('ได้ ' + (r.good.item ? r.good.item.name : r.good.name || (G.MATS || {})[r.good.mat]) + (r.good.use ? ' เริ่มทำงานแล้ว' : '')); G.save(); UI.town('shop'); };
    body.append(el('div', { class: 'wsell' }, el('div', { class: 'wsbar' }, el('span', { class: 'purse' }, ic('coin'), G.fmt(pl.inv.gold)), el('span', { class: 'note' }, 'ของกรอบสีเปลี่ยนทุกวัน · ดาวหาง = มีขายที่เมืองนี้เมืองเดียว')), grid, el('div', { class: 'wsfoot' }, info, go))); info.append(el('span', {}, 'แตะของเพื่อดูว่าดีกว่าที่ใส่อยู่ไหม'));
  }
  { const shop = UI.itemPages && UI.itemPages.shop; let tab = 'local'; if (shop) UI.itemPages.shop = (body, pl) => {
    const L = [...(X.goods(pl, 0).length ? [['local', 'ของเมืองนี้']] : []), ['make', 'สั่งทำกับแลกตรา'], ['sell', 'ขายของในกระเป๋า' + (pl.inv.bag.length ? ' (' + pl.inv.bag.length + ')' : '')]]; if (selling) tab = 'sell'; else if (tab === 'sell' || !L.some(q => q[0] === tab)) tab = L[0][0];
    body.append(el('div', { class: 'seg wsseg' }, ...L.map(([k, t]) => el('button', { type: 'button', class: k === tab ? 'on' : '', onclick: () => { G.sfx('ui_tap'); tab = k; selling = k === 'sell'; UI.town('shop'); } }, t)))); const box = el('div', { class: 'wsbox' }); body.append(box); box.style.setProperty('--top', Math.round(box.getBoundingClientRect().top + document.getElementById('town').scrollTop) + 12 + 'px'); ({ local, sell, make: shop })[tab](box, pl);
  }; P.sellTab = on => { selling = on; }; }

  // ------------------------------------------------------------ ล้ม: บอกว่าจะตื่นที่ไหน เสียอะไร
  P.fallen = (W, onTown) => { const o = W.over; UI.fallen({ by: o.by, tip: 'จะตื่นที่' + nameOf(o.town) + (o.lost > 0 ? ' · เสีย EXP ' + (o.share * 100).toFixed(1).replace(/\.0$/, '') + '% ของเลเวล' : ' · ไม่เสียอะไรเลย') + ' ของที่เก็บได้อยู่ครบ', onTown, onLog: () => UI.showLog(W.log.slice(-200)) }); };
})();
