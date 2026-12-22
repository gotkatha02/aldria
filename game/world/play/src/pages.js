// pages.js — ป้ายกับหน้าต่างของโลกเปิด: ป้ายชื่อแมพ ม่านรอโหลด ป้ายหัวกะโหลก สถานีดาวหาง กระดานเจ้าถิ่น ขายของ หน้าล้ม
// หน้าตาเดียวกับ game/hud (หมึก กระดาษ แดด)   ใบ 55 (แผนที่โลก) กับใบ 57 (ภารกิจ) มาแทนสถานีกับกระดานได้ที่ plug.js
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

  // ------------------------------------------------------------ สถานีดาวหางแบบง่าย (ใบ 55 มีฉากบินบนแผนที่โลก)
  P.station = onGo => {
    const L = X.stations(G.pl), can = L.filter(s => s.open && s.seen), rest = L.filter(s => s.open && !s.seen).length, msg = el('p', { class: 'note' }, rest ? 'อีก ' + rest + ' เมืองจะเปิดเมื่อคุณเดินไปถึงด้วยเท้าครั้งแรก' : 'คุณไปครบทุกเมืองที่เปิดอยู่แล้ว');
    P.card({ cls: 'list', icon: 'comet', title: 'สถานีดาวหาง', sub: 'ทองที่มี ' + G.fmt(G.pl.inv.gold), body: [el('div', { class: 'rows' }, ...can.map(s => { const poor = !s.here && G.pl.inv.gold < s.fare, b = el('button', { type: 'button', class: 'rw' + (s.here ? ' here' : '') + (poor ? ' poor' : ''), disabled: s.here ? 'disabled' : null, onclick: () => { if (poor) { msg.textContent = 'ทองไม่พอ ไป' + short(s.name) + 'ต้องใช้ ' + G.fmt(s.fare); msg.classList.add('bad'); G.sfx('no'); return; } const r = X.ride(s.id); if (!r.ok) { msg.textContent = r.msg; return; } P.close(); onGo(s.id); } }, ic(s.zone ? 'home' : 'comet', s.zone ? X.danger(s.lv, false) : '#ffe08a'), el('div', {}, el('b', {}, s.name), el('small', {}, s.zone ? s.land + ' · ' + X.lvText(s.lv) : 'เมืองหลวงกลางทวีป')), s.here ? el('em', {}, 'อยู่ที่นี่') : el('em', { class: 'fare' }, ic('coin'), G.fmt(s.fare))); return b; })), msg] });
  };
  // ดาวหางพุ่งข้ามจอตอนมืด แตะเพื่อข้าม
  P.fly = (to, ms) => new Promise(ok => { const box = el('div', { id: 'wfly' }, ...Array.from({ length: 26 }, (_, i) => el('s', { style: `left:${(i * 37) % 100}%;top:${(i * 53) % 100}%;animation-delay:-${(i * 0.13).toFixed(2)}s` })), el('div', { class: 'st' }, el('u'), ic('comet')), el('b', {}, nameOf(to))); let over = false; const end = () => { if (over) return; over = true; box.classList.add('out'); setTimeout(() => box.remove(), 180); ok(); }; box.addEventListener('pointerdown', end); app.append(box); G.sfx('portal'); setTimeout(end, G.calm ? 500 : ms || 1500); });

  // ------------------------------------------------------------ กระดานประจำเมือง: เจ้าถิ่นอยู่ไหน กลับมาเมื่อไร และแมพที่เหมาะกับเลเวล (ใบ 57 มีภารกิจกับใบล่าค่าหัว)
  P.board = () => {
    const pl = G.pl, w = X.save(pl), fields = Object.values(X.K.MAPS).filter(m => m.kind === 'field' && X.has(m.id)), fit = fields.slice().sort((a, b) => Math.abs((a.lv[0] + a.lv[1]) / 2 - pl.level) - Math.abs((b.lv[0] + b.lv[1]) / 2 - pl.level))[0], lords = X.lordList(pl).filter(q => X.has(q.map)).sort((a, b) => Math.abs(a.level - pl.level) - Math.abs(b.level - pl.level)).slice(0, 8);
    const point = (id, name, icon) => () => { X.guide(id, name, icon); P.close(); UI.say('ชี้ทางให้แล้ว', 'ตามลูกศรไป' + name); }, L = lords.map(q => { const st = el('em'); return { q, st, row: el('button', { type: 'button', class: 'rw', onclick: point(q.map, nameOf(q.map), 'lord') }, ic('lord', '#ff9a3c'), el('div', {}, el('b', {}, q.name), el('small', {}, nameOf(q.map) + ' · Lv ' + q.level + (q.times ? ' · ปราบแล้ว ' + q.times + ' ครั้ง' : ''))), st) }; });
    const tick = () => { const now = new Map(X.lordList(pl).map(q => [q.name, q])); for (const { q, st } of L) { const s = now.get(q.name); st.className = s.up ? 'up' : ''; st.textContent = s.up ? 'อยู่ที่ลาน' : 'อีก ' + clock(s.left); } }; tick();
    P.card({ cls: 'list', icon: 'board', title: 'กระดานประจำเมือง', sub: 'แตะรายการเพื่อให้ลูกศรนำทาง', tick, body: [fit ? el('h3', {}, 'เหมาะกับเลเวลคุณ') : null, fit ? el('div', { class: 'rows' }, el('button', { type: 'button', class: 'rw', onclick: point(fit.id, fit.name, 'quest') }, ic('map', X.danger(fit.lv, false)), el('div', {}, el('b', {}, fit.name), el('small', {}, X.lvText(fit.lv) + (w.seen[fit.id] ? '' : ' · ยังไม่เคยไป'))), el('em', { class: 'go' }, 'นำทาง'))) : null, el('h3', {}, 'เจ้าถิ่น'), L.length ? el('div', { class: 'rows' }, ...L.map(q => q.row)) : el('p', { class: 'note' }, 'ยังไม่มีข่าวเจ้าถิ่นแถวนี้')].filter(Boolean) });
  };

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
  { const shop = UI.itemPages && UI.itemPages.shop; if (shop) UI.itemPages.shop = (body, pl) => { const tab = (t, on, f) => el('button', { type: 'button', class: on ? 'on' : '', onclick: () => { G.sfx('ui_tap'); f(); } }, t); body.append(el('div', { class: 'seg wsseg' }, tab('ซื้อของ', !selling, () => { selling = false; UI.town('shop'); }), tab('ขายของในกระเป๋า' + (pl.inv.bag.length ? ' (' + pl.inv.bag.length + ')' : ''), selling, () => { selling = true; UI.town('shop'); }))); const box = el('div', { class: 'wsbox' }); body.append(box); if (selling) sell(box, pl); else shop(box, pl); }; P.sellTab = on => { selling = on; }; }

  // ------------------------------------------------------------ ล้ม: บอกว่าจะตื่นที่ไหน เสียอะไร
  P.fallen = (W, onTown) => { const o = W.over; UI.fallen({ by: o.by, tip: 'จะตื่นที่' + nameOf(o.town) + (o.lost > 0 ? ' · เสีย EXP ' + (o.share * 100).toFixed(1).replace(/\.0$/, '') + '% ของเลเวล' : ' · ไม่เสียอะไรเลย') + ' ของที่เก็บได้อยู่ครบ', onTown, onLog: () => UI.showLog(W.log.slice(-200)) }); };
})();
