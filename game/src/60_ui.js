// 60_ui.js — screens in HTML over the game: title, choosing a knight, the pages of the town (hero, items, skills, tree,
// blacksmith, shop), the gates, the HUD of a fight, pause and results. All text is Thai.
// Order 13 makes the final HUD and menus; until then this is all of it. Everything it needs to know is in UI.state().
'use strict';
(function () {
  const $ = s => document.querySelector(s);
  const el = G.el;
  const UI = G.UI = {};
  const coarse = () => matchMedia('(pointer: coarse)').matches;

  UI.help = () => UI.modal('วิธีเล่น', [el('div', { class: 'help', html: `
    <p><b>เดิน</b> มือถือ ลากนิ้วฝั่งซ้าย · คอม คลิกพื้น (กดค้างได้) หรือ WASD · Space หลบ อมตะชั่วครู่</p>
    <p><b>สู้</b> สกิลหลักตีเองใส่ตัวที่ใกล้สุดที่มองเห็น สกิลอื่นใช้เองเมื่อคุ้ม ปิดได้ด้วยปุ่ม "ใช้สกิลเอง" แล้วกดเองด้วยปุ่มหรือ 1–5 วงแดงบนพื้นคือท่าที่กำลังจะลง เต็มเมื่อไรโดนเมื่อนั้น ไม่โดนตี 4 วิ HP ฟื้นเอง 5% ต่อวิ ตายแล้วไม่เสียของ</p>
    <p><b>ดัน</b> 3 ชั้นแล้วห้องบอส แมพสุ่มใหม่ทุกครั้ง ชั้น 2 มีอีลิทเฝ้าทางแยก ชั้น 3 มีมินิบอส เคลียร์ไปมากกว่าครึ่งแล้วลูกศรเหลืองจะชี้ทางออก ระหว่างทางมีหีบ ศาล และเหตุการณ์ เดินเข้าไปแล้วกดปุ่มที่ขึ้นมา (E) ปราบบอสครั้งแรกปลดดันถัดไป ช่องสกิล ช่องรูน และแต้มแขนงบาป</p>
    <p>${G.energyBars ? '<b>SP กับจักระ</b> แถบฟ้า SP จ่ายสกิลปกติ ฟื้นเอง · แถบม่วงจักระจ่ายสกิลนินจา ได้เพิ่มเมื่อสกิลหลักตีโดน โผล่เมื่อใส่สกิลนินจา · ออร่าจองไว้ส่วนหนึ่ง (แถบลาย)' : '<b>จักระ</b> แถบสีฟ้าใต้ HP ใช้จ่ายค่าสกิล ฟื้นเองและได้เพิ่มเมื่อสกิลหลักตีโดน ออร่าจองไว้ส่วนหนึ่ง (แถบลาย)'}</p>
    <p><b>คอมโบธาตุ</b> ธาตุติดศัตรู 4 วิ พอโดนอีกธาตุที่เข้าคู่กันจะเกิดปฏิกิริยา ปุ่มที่เรืองแสงคือกดตอนนี้แล้วติดคอมโบ</p>
    <div class="rxlist">${G.NINJA.reactions.map(r => '<span>' + UI.rxPair(r) + '<b>' + G.esc(r.name) + '</b> ' + G.esc(r.text) + '</span>').join('')}</div>
    <p><b>บิ้ว</b> บาปเปลี่ยนไม่ได้ แต่เปลี่ยนอาวุธ สกิล รูน ต้นไม้ได้ตลอด เปิดจากเมืองหรือตอนหยุดเกม เปิด "จัดให้เอง" ไว้ถ้าอยากให้เกมจัดตามบิ้วตัวอย่าง</p>
    <p><b>ของ</b> ธรรมดา หายาก อีพิค ตำนาน (มีพลังตำนาน) เซ็ตบอส · ลูกศรเขียว = ดีกว่าที่ใส่อยู่ · โรงตีเหล็ก: ตีบวก เปลี่ยนค่า หลอม 3 ชิ้น สลักพลัง · ร้าน: เลือกประเภท แลกเซ็ตด้วยตราบอส</p>
    <p class="dim small">คีย์: M แผนที่ใหญ่ · I ไอเท็ม · G สกิล · T ต้นไม้ · C ตัวละคร · Q ใช้สกิลเอง · Esc หยุด</p>` })]);
  // the two elements of a reaction as small coloured icons (HTML text)
  UI.rxIc = x => '<i class="rxi" style="--c:' + G.RX_COL[x] + '" title="' + x + '">' + G.iconSvg(G.RX_ICON[x], G.RX_COL[x]) + '</i>';
  UI.rxPair = r => UI.rxIc(r.pair[0]) + '<s>+</s>' + UI.rxIc(r.pair[1]);
  UI.show = id => {
    for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
    document.body.classList.toggle('playing', id === 'play'); document.body.classList.toggle('intown', !!(G.W && G.W.kind === 'town'));
    UI.cur = id;
  };

  // ------------------------------------------------------------------ title and a new knight
  UI.title = () => {
    const has = !!G.store.get('aldria_save', null), box = $('#title .menu'); box.innerHTML = '';
    if (has) box.append(el('button', { class: 'big primary', onclick: () => G.continueGame() }, 'เล่นต่อ'));
    box.append(el('button', { class: has ? 'big' : 'big primary', onclick: () => has ? UI.modal('เริ่มตัวใหม่?', [el('p', {}, 'ตัวเดิมจะถูกเขียนทับเมื่อกดเริ่มผจญภัย'), el('button', { class: 'primary', onclick: () => { UI.closeModal(); UI.create(); } }, 'เริ่มตัวใหม่')]) : UI.create() }, has ? 'เริ่มตัวใหม่' : 'เริ่มเกม'));
    UI.show('title');
  };
  // a knight on a small stage that swings now and then
  UI.stageKnight = (cv, look, o) => {
    const H = window.AldriaHeroes; if (!H) return null; const F = new G.Knight(look), k = F.h, g = cv.getContext('2d'); k.trail = true;      // the clothes too (game/gear)
    k.face(Math.PI * 0.42, true); let last = 0, t = 0, n = 0, on = true;
    const loop = now => {
      if (!on || !cv.isConnected) return; requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; t += dt;
      const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      if (t > (o && o.every || 2.6) && !k.busy) { t = 0; n++; k.play(n % 4 === 0 ? 'cast' : 'combo' + (1 + (n - 1) % 3)); } k.update(dt); g.clearRect(0, 0, w, h); const s = h / 205; g.fillStyle = 'rgba(20,10,24,.45)'; g.beginPath(); g.ellipse(w / 2, h * 0.84, 46 * s, 20 * s, 0, 0, 7); g.fill(); k.draw(g, w / 2, h * 0.84, s);
    };
    requestAnimationFrame(loop); return { set: q => { F.set(q); t = 9; }, stop: () => { on = false; } };
  };
  const SIN_COL = s => (window.AldriaHeroes && window.AldriaHeroes.SINS[s] ? window.AldriaHeroes.SINS[s].color : '#ff9a3c');
  UI.create = () => {
    const sins = G.D.sins, sel = { sin: sins[0].name, i: 0 }, root = $('#create .body'); root.innerHTML = '';
    const list = el('div', { class: 'sins', role: 'radiogroup', 'aria-label': 'เลือกบาป' }), info = el('div', { class: 'sininfo' }), cv = el('canvas', { class: 'knight', 'aria-hidden': 'true' }); let stage = null;
    const style = () => G.stylesOf(sel.sin)[sel.i], look = () => ({ sin: sel.sin, weapon: style().weapon, gear: { helmet: null, top: null, bottom: null, shield: G.sys.usesShield(style().weapon) ? 'อัศวิน' : null } });
    const show = () => {
      const s = sins.find(x => x.name === sel.sin), P = G.stylesOf(sel.sin), lo = G.STYLES[style().title][0]; root.style.setProperty('--sin', SIN_COL(sel.sin));
      list.querySelectorAll('button').forEach(b => { const on = b.dataset.s === sel.sin; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); info.innerHTML = '';
      info.append(el('h2', {}, 'บาป' + s.name), el('p', { class: 'power' }, s.power), el('div', { class: 'styles' }, ...P.map((p, i) => el('button', { class: 'style' + (i === sel.i ? ' on' : ''), onclick: () => { sel.i = i; show(); } }, el('b', {}, p.weapon), el('span', {}, p.title)))),
        el('p', { class: 'dim small' }, 'สกิลเริ่มต้น'), el('div', { class: 'gemrow' }, ...lo.gems.map(n => el('span', { class: 'gemchip' }, G.gemEl(G.GEM.get(n), 34), el('span', {}, n)))));
      if (stage) stage.set(look()); else stage = UI.stageKnight(cv, look(), { every: 2.2 });
    };
    for (const s of sins) list.append(el('button', { class: 'sin', 'data-s': s.name, role: 'radio', style: '--c:' + SIN_COL(s.name), onclick: () => { sel.sin = s.name; sel.i = 0; G.sfx('ui_tap'); show(); } }, el('i'), s.name));
    root.append(list, el('div', { class: 'pick' }, cv, info), el('div', { class: 'row end' }, el('button', { onclick: () => UI.title() }, 'กลับ'), el('button', { class: 'primary big', onclick: () => { if (stage) stage.stop(); G.newGame(sel.sin, style().title); } }, 'เริ่มผจญภัย')));
    UI.show('create'); show();
  };

  // ------------------------------------------------------------------ pages: opened from places in town or while paused
  UI.tab = 'hero';
  const TABS = [['hero', 'ตัวละคร'], ['items', 'ไอเท็ม'], ['skills', 'สกิล'], ['tree', 'ต้นไม้'], ['smith', 'โรงตีเหล็ก'], ['shop', 'ร้าน'], ['gates', 'ประตูดัน']]; if (window.AldriaWardrobeUI && G.ward) TABS.splice(2, 0, ['ward', 'ตู้เสื้อผ้า']);
  UI.town = tab => {
    if (wardUi) { if (wardUi.destroy) wardUi.destroy(); wardUi = null; } if (tab === 'ward' && !(G.ward && window.AldriaWardrobeUI)) tab = 'items';
    if (tab) UI.tab = tab; const pl = G.pl; if (!pl) return; if (UI.tab === 'dungeons') UI.tab = 'gates'; if (UI.cur !== 'town') { G.paused = true; UI.was = JSON.stringify([pl.gems, pl.runes, pl.nodes, pl.notables, pl.inv.equip, pl.kit]); }
    G.stats = G.statsOf(pl); const S = pl.inv, h = $('#town .hdr'); h.innerHTML = '';
    h.append(el('div', { class: 'who' }, el('b', {}, 'บาป' + pl.sin), el('span', {}, ' Lv ' + pl.level)), xpBar(pl), el('button', { class: 'helpb', 'aria-label': 'วิธีเล่น', onclick: () => UI.help() }, '?'),
      el('div', { class: 'money' }, el('span', { class: 'gold' }, 'ทอง ' + G.fmt(S.gold)), ...Object.entries(G.MATS).map(([k, n]) => el('span', { class: 'mat' }, n + ' ' + (S.mats[k] || 0)))), el('button', { class: 'primary back', onclick: () => UI.closePage() }, G.W ? (G.W.kind === 'town' ? 'กลับไปเดิน' : 'สู้ต่อ') : 'ปิด'));
    const tabs = $('#town .tabs'), fighting = G.W && G.W.kind !== 'town'; tabs.innerHTML = ''; for (const [k, n] of TABS) if (!(fighting && (k === 'gates' || k === 'shop'))) tabs.append(el('button', { class: k === UI.tab ? 'on' : '', onclick: () => { G.sfx('ui_tap'); UI.town(k); } }, n));
    const body = $('#town .tbody'); body.innerHTML = ''; $('#town').dataset.tab = UI.tab; $('#town').scrollTop = 0;
    UI.show('town');                       // shown first: the gem board and the tree measure their own size
    ({ ward: tabWard, hero: tabHero, items: UI.tabItems, skills: UI.tabSkills, tree: UI.tabTree, smith: UI.tabSmith, shop: UI.tabShop, gates: tabGates })[UI.tab](body, pl);
    G.tell('page', { tab: UI.tab }); G.save();
  };
  // the wardrobe (order 19): its own screen inside this page
  let wardUi = null;
  function tabWard(body, pl) { const box = el('div', { class: 'wardbox' }); body.append(box); wardUi = window.AldriaWardrobeUI.mount(box, { sys: G.sys, S: pl.inv, wardrobe: G.ward, hero: G.knight ? G.knight.h : { sin: pl.sin, weapon: G.weaponOf(pl) }, tab: UI.wardTab || 'look', onChange: () => { G.refreshHero(); G.save(); } }); }
  UI.closePage = () => {
    const pl = G.pl; if (!G.W) { UI.title(); return; } const now = JSON.stringify([pl.gems, pl.runes, pl.nodes, pl.notables, pl.inv.equip, pl.kit]); if (now !== UI.was) G.rebuilt(); G.sfx('ui_close');
    UI.show('play'); UI.hud(); const box = $('#pause'); G.paused = !!(box && !box.hidden); if (G.paused) UI.pauseMenu(box);
  };
  function xpBar(pl) { const need = G.xpNeed(pl.level), f = pl.level >= G.MAX_LEVEL ? 1 : pl.xp / need; return el('div', { class: 'xpbar', title: 'XP ' + G.fmt(pl.xp) + ' / ' + G.fmt(need) }, el('i', { style: 'width:' + (f * 100).toFixed(1) + '%' })); }

  // --- gates: the seven dungeons and the pit
  const difOpen = (pl, i) => i === 0 || (i === 1 && (pl.cleared || 0) >= 1) || (i >= 2 && (pl.pitBest || 0) >= [0, 0, 20, 35, 50, 65][i]);
  const difRow = (pl, redo) => el('div', { class: 'seg' }, ...G.MON.difficulty.map((d, i) => { const ok = difOpen(pl, i); return el('button', { class: (UI.difIndex || 0) === i ? 'on' : '', disabled: ok ? null : 'disabled', title: ok ? '' : i === 1 ? 'ปราบบอสดัน 1 ก่อน' : 'ผ่านหลุมดาวตกระดับ ' + [0, 0, 20, 35, 50, 65][i] + ' ก่อน', onclick: () => { UI.difIndex = i; redo(); } }, d.name); }));
  function tabGates(body, pl) {
    const list = el('div', { class: 'duns' });
    for (const d of G.MON.dungeons) {
      const open = d.no <= (pl.cleared || 0) + 1, boss = G.MON.monsters.find(m => m.dungeon === d.no && m.kind === 'boss'), done = d.no <= (pl.cleared || 0), th = G.THEMES[d.no], low = open && pl.level < d.lv[0] - 2;
      list.append(el('div', { class: 'dun' + (open ? '' : ' locked') + (done ? ' done' : ''), style: `background:linear-gradient(150deg, ${th[0]}, ${th[1]} 75%)` }, el('div', { class: 'dno' }, d.no), el('h3', {}, d.name), el('p', {}, 'บาป' + d.sin + ' · Lv ' + d.lv[0] + '–' + d.lv[1]), el('p', { class: 'boss' }, 'บอส ' + boss.name),
        open ? el('button', { class: 'primary', onclick: () => G.startRun(d.no, UI.difIndex || 0) }, done ? 'ลงอีกครั้ง' : 'เข้าดัน') : el('span', { class: 'dim' }, 'ปราบบอสดันก่อนหน้าก่อน'), low ? el('p', { class: 'warn' }, 'เลเวลคุณต่ำกว่าดันนี้ มอนจะแรงมาก') : null));
    }
    if ((pl.cleared || 0) >= 7) list.append(pitCard(pl));
    body.append(el('div', { class: 'row' }, el('b', {}, 'ความยาก '), difRow(pl, () => UI.town('gates')), el('span', { style: 'flex:1' }), el('button', { onclick: () => G.startDummy() }, 'ลานซ้อม')), list);
  }
  function pitCard(pl) {
    const best = pl.pitBest || 0, sel = el('select', { 'aria-label': 'ระดับ' }, ...Array.from({ length: Math.min(150, best + 1) }, (_, i) => el('option', { value: i + 1, selected: i + 1 === Math.min(150, best + 1) ? 'selected' : null }, 'ระดับ ' + (i + 1))));
    return el('div', { class: 'dun pit', style: 'background:linear-gradient(150deg,#4a3a9a,#0a0e2a 75%)' }, el('div', { class: 'dno' }, '★'), el('h3', {}, 'หลุมดาวตก'), el('p', {}, 'มอน Lv 99 · ฆ่าให้เต็มแถบใน 15 นาที แล้วปราบผู้เฝ้าหลุม'), el('p', { class: 'boss' }, 'ผ่านสูงสุด: ระดับ ' + best), el('div', { class: 'row' }, sel, el('button', { class: 'primary', onclick: () => G.startPit(+sel.value) }, 'ลงหลุม')));
  }
  UI.gate = no => {
    const pl = G.pl, d = G.dunInfo(no), m = G.MON.monsters.filter(q => q.dungeon === no), boss = m.find(q => q.kind === 'boss'), set = G.D.sets.find(s => s.sin === d.sin), redo = () => UI.gate(no);
    const th = G.THEMES[no], low = pl.level < d.lv[0] - 2, go = el('button', { class: 'primary big', onclick: () => { UI.closeModal(); G.startRun(no, UI.difIndex || 0); } }, 'เข้าดัน');
    UI.modal(d.name, [el('div', { class: 'gate', style: `background:linear-gradient(120deg, ${th[0]}, ${th[1]} 80%)` }, el('div', {}, el('p', {}, 'บาป' + d.sin + ' · Lv ' + d.lv[0] + '–' + d.lv[1]), el('p', {}, el('b', {}, 'บอส ' + boss.name), ' Lv ' + G.monLevelFor(no, pl.level, true)), el('p', { class: 'small' }, (G.MON.bosses[boss.name] || {}).sin_mech || ''), set ? el('p', { class: 'small' }, 'เซ็ตบอส: ' + set.name + ' · ตรา' + d.sin + ' ' + (pl.inv.tokens[d.sin] || 0)) : null), go),
      low ? el('p', { class: 'warn' }, 'เลเวลคุณ ' + pl.level + ' ต่ำกว่าดันนี้ มอนจะแรงมาก') : null, difRow(pl, redo)]);
  };
  UI.pitGate = () => UI.modal('หลุมดาวตก', [pitCard(G.pl)]);

  // --- hero
  function tabHero(body, pl) {
    const st = G.stats, s = G.D.sins.find(x => x.name === pl.sin), mL = G.monLevelFor(Math.min(7, (pl.cleared || 0) + 1), pl.level);
    const rows = [['ดาเมจต่อวินาที (เป้าเดียว)', G.fmt(st.dps)], ['ดาเมจต่อวินาที (ฝูง)', G.fmt(st.dpsPack)], ['HP สูงสุด', G.fmt(st.maxHp)], ['ลดดาเมจกายภาพ (มอน Lv ' + mL + ')', G.pct(1 - G.takenMult(st, mL, false))], ['ลดดาเมจเวท', G.pct(1 - G.takenMult(st, mL, true))],
      ['หลบ (ตีธรรมดา)', G.pct(G.dodgeChance(st, mL))], ['ความเร็วเดิน', G.pct(st.move)], ['คูลดาวน์เร็วขึ้น', G.pct(st.cdr)], ['ฟื้น HP ต่อวิ (ระหว่างสู้)', G.pct((st.def.regen || 0) + (st.def.heal || 0), 1)], ['ดูดเลือด', G.pct(st.def.leech_perm || 0, 1)], ['คะแนนบิ้วเทียบบิ้วตัวอย่าง', (st.score * 100).toFixed(0) + '%']];
    const cv = el('canvas', { class: 'heroview' }), sty = G.styleOf(pl);
    const share = el('div', { class: 'share' }, el('h3', {}, 'ดาเมจมาจากไหน (เป้าเดียว)'), ...Object.entries(st.frac).filter(([, v]) => v > 0.005).sort((a, b) => b[1] - a[1]).map(([k, v]) => el('div', { class: 'srow' }, el('span', {}, G.GEM.get(k) ? k : 'ผลติดตัวอื่นๆ'), el('i', { style: 'width:' + Math.round(v * 100) + '%' }), el('b', {}, Math.round(v * 100) + '%'))));
    body.append(el('div', { class: 'cols' }, el('div', {}, cv, el('p', { class: 'dim center' }, G.weaponOf(pl) + (sty ? ' · แนวทาง: ' + sty.title : ''))), el('div', {}, el('h3', {}, 'บาป' + pl.sin), el('p', { class: 'power' }, s.power), el('table', { class: 'stats' }, rows.map(([a, b]) => el('tr', {}, el('td', {}, a), el('td', {}, b)))), share)));
    UI.stageKnight(cv, G.lookOfHero(pl), { every: 3.2 });
  }

  // ------------------------------------------------------------------ HUD: top left the hero, top right the map and the
  // switches, top middle the place, boss or event, bottom right the skills. A skill that would set off an elemental
  // reaction right now glows and says which one.
  // the energy under the HP: one chakra bar today. Order 17 (SP for ordinary skills, chakra for ninja ones) answers
  // G.energyBars, G.costNow, G.canPay and G.costText, and everything here follows
  const paidWithHp = p => p.actives.length > 0 && p.actives.every(g => p.num.kit[g.name].cost <= 0 && p.num.kit[g.name].hpCost > 0);
  const energy = p => (G.energyBars ? G.energyBars(p).slice(0, paidWithHp(p) ? 1 : 9) : [{ key: 'one', name: 'จักระ', now: p.ch, max: p.num.max, usable: p.num.usable, flash: p.chFlash == null ? -9 : p.chFlash }]);
  const price = (p, g) => { if (G.costNow) return G.costNow(p, g); const c = Math.round(G.costOf(p, g)); return c < 1 && p.num.kit[g.name].hpCost > 0 ? { pool: 'hp', cost: 1 } : { pool: 'one', cost: c }; };
  const canPay = (p, g) => (G.canPay ? G.canPay(p, g) : p.ch >= G.costOf(p, g) - 0.01);
  const sBtn = (label, on, title, fn, cls2) => el('button', { class: 'hb ' + (cls2 || '') + (on ? ' on' : ''), title, 'aria-label': title, onclick: fn }, label);
  UI.hud = () => {
    const h = $('#hud'); h.innerHTML = ''; const W = G.W, p = W && W.player; if (!p) return;
    const N = p.num, town = W.kind === 'town', train = W.kind === 'dummy', R = UI.hudRef = { btns: [], at: 0, bEl: [], town };
    R.hpI = el('i'); R.sh = el('em'); R.hpT = el('span'); R.xp = el('i'); R.lv = el('b', { class: 'lv' }, String(G.pl.level));
    const blood = paidWithHp(p); R.blood = blood;
    R.en = town ? [] : energy(p).map(q => { const held = el('u'), I = el('i'), T = el('span'); held.style.width = ((1 - q.usable / q.max) * 100).toFixed(1) + '%'; return { I, T, box: el('div', { class: 'ch ' + q.key + (blood ? ' blood' : '') }, I, held, T) }; }); R.hp = el('div', { class: 'hp' }, R.hpI, R.sh, R.hpT); R.buffs = el('div', { class: 'buffs' }); R.status = el('div', { class: 'status' });
    R.gold = el('span', { class: 'gold' }); R.bag = el('span', { class: 'bagn' });
    h.append(el('div', { class: 'me' }, R.lv, el('div', { class: 'bars' }, R.hp, ...R.en.map(e => e.box), el('div', { class: 'xp' }, R.xp), el('div', { class: 'under2' }, R.gold, R.bag)), town ? null : mainsOf(p, R), R.buffs, R.status));
    // middle: place and progress, boss, event
    R.place = el('div', { class: 'place' }); R.prog = el('i'); R.boss = el('div', { class: 'bossbar', hidden: 'hidden' }); R.event = el('div', { class: 'event', hidden: 'hidden' }); R.say = el('div', { class: 'say' });
    h.append(el('div', { class: 'mid' }, R.boss, R.event, el('div', { class: 'where' }, R.place, town || train ? null : el('div', { class: 'prog' }, R.prog)), R.say));
    // right: the map, pages, pause, automatic play
    R.map = el('canvas', { class: 'mini', width: 300, height: 190, title: 'แผนที่ใหญ่ (M)', onclick: () => UI.bigMap() });
    h.append(el('div', { class: 'topr' }, el('div', { class: 'sw' }, sBtn('☰', false, town ? 'หน้าตัวละคร' : 'หยุดเกม (Esc)', () => (town ? UI.town('hero') : G.pause(true)), 'menu'), town ? null : sBtn('ใช้สกิลเอง', p.auto, 'ให้เกมกดสกิลให้ (Q)', e => { p.auto = !p.auto; e.currentTarget.classList.toggle('on', p.auto); }), town ? null : sBtn('เดินเอง', !!G.botOn, 'ให้ตัวละครเดินสู้เอง', e => { G.botOn = !G.botOn; e.currentTarget.classList.toggle('on', G.botOn); })), R.map));
    R.use = el('button', { class: 'use', hidden: 'hidden', onclick: () => UI.use() }); h.append(R.use);
    if (town) { h.append(el('div', { class: 'pages' }, ...[['items', 'ไอเท็ม', 'crate'], ['skills', 'สกิล', 'spark'], ['tree', 'ต้นไม้', 'leaf'], ['gates', 'ประตูดัน', 'area']].map(([k, n]) => el('button', { onclick: () => { G.sfx('ui_open'); UI.town(k); } }, n)))); UI.hudTick(); return; }
    const sk = el('div', { class: 'skills n' + p.actives.length });
    p.actives.forEach((g, i) => {
      const pay = price(p, g), cd = el('i', { class: 'cd' }), sec = el('b', { class: 'sec' }), go = el('span', { class: 'go' });
      const b = el('button', { class: 'sk s' + i + (g.ult ? ' ult' : ''), title: g.name + ' (ปุ่ม ' + (i + 1) + ')', 'aria-label': g.name, onpointerdown: e => { e.preventDefault(); G.input.skill = i; } }, el('span', { class: 'face' }, G.gemEl(g, 66), cd, sec), el('span', { class: 'kn' }, i + 1), pay.pool === 'hp' ? el('span', { class: 'cost blood' }, 'HP') : pay.cost > 0 ? el('span', { class: 'cost ' + pay.pool }, pay.cost) : null, el('span', { class: 'nm' }, g.name), go);
      b.style.setProperty('--ec', G.gemCol(g)); sk.append(b); R.btns.push({ b, cd, sec, go });
    });
    const dcd = el('i', { class: 'cd' }); R.dodge = dcd;
    sk.append(el('button', { class: 'sk dodge', title: 'หลบ (Space)', 'aria-label': 'หลบ', onpointerdown: e => { e.preventDefault(); G.input.dodge = true; } }, el('span', { class: 'face' }, G.iconEl('boot', '#bfe6ff'), dcd), el('span', { class: 'kn' }, '␣'), el('span', { class: 'nm' }, 'หลบ')));
    h.append(sk); R.log = train ? el('div', { class: 'logp' }) : null;
    if (train) { R.log.hidden = UI.logOff; R.meter = el('div', { class: 'meter' }); h.append(el('div', { class: 'train' }, R.meter, el('div', { class: 'row' }, ...[[1, 'หุ่น 1 ตัว'], [6, 'หุ่น 6 ตัว']].map(([n, t]) => sBtn(t, W.dummies === n, t, () => { G.setDummies(W, n); UI.hud(); })), sBtn('บันทึกการสู้', !UI.logOff, 'บันทึกการสู้', e => { UI.logOff = !UI.logOff; R.log.hidden = !!UI.logOff; e.currentTarget.classList.toggle('on', !UI.logOff); }), sBtn('แก้สกิล', false, 'แก้สกิล', () => UI.town('skills')), sBtn('กลับเมือง', false, 'กลับเมือง', () => G.leaveRun())), R.log)); }
    UI.hudTick();
  };
  // the attacks that come by themselves: one target and packs; the one in use is lit
  function mainsOf(p, R) { const L = [p.mainGem, p.packGem].filter(Boolean); R.mains = L.map(g => el('span', { class: 'mg', title: g.name }, G.gemEl(g, 26))); R.mainG = L; return el('div', { class: 'mains' }, el('small', {}, 'ตีเอง'), ...R.mains, ...p.auras.map(g => el('span', { class: 'mg on', title: 'ออร่า ' + g.name }, G.gemEl(g, 26)))); }
  let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (UI.cur === 'play' && G.W) UI.hud(); }, 160); });
  // the button for the place the hero stands on
  const VERB = { chest: 'เปิด', shrine: 'รับพร', event: 'เริ่ม' }, PAGE = { smithy: 'smith', stash: 'ward', gems: 'skills', tree: 'tree', shop: 'shop' };
  UI.use = () => {
    const W = G.W; if (!W || G.paused) return; const s = G.useSpot(W); if (!s || !W.safe) return; G.sfx('ui_open');
    if (s.locked) { UI.say(s.type === 'pit' ? 'ฝาหินปิดอยู่ ปราบบอสครบ 7 ดันก่อน' : 'ประตูล็อก ปราบบอสดันก่อนหน้าก่อน'); return; }
    if (s.type === 'dungeon') UI.gate(s.dungeon); else if (s.type === 'pit') UI.pitGate(); else if (s.type === 'training') G.startDummy(); else UI.town(PAGE[s.type] || 'hero');
  };
  UI.blank = () => { $('#hud').innerHTML = ''; UI.hudRef = null; $('#bigmap').hidden = true; };
  UI.say = t => { const R = UI.hudRef; if (!R || !R.say) return; R.say.textContent = t; R.say.classList.remove('go'); void R.say.offsetWidth; R.say.classList.add('go'); };
  UI.bigMap = () => { const b = $('#bigmap'); b.hidden = !b.hidden; };
  const cls = (e, k, on) => { if (e.classList.contains(k) !== !!on) e.classList.toggle(k, !!on); };
  const txt = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  UI.hudTick = () => {
    const W = G.W, p = W && W.player, R = UI.hudRef; if (!p || !R || !R.hp || !R.hp.isConnected) return;
    const now = performance.now(); if (now - R.at < (G.thrift ? 110 : 45)) return; R.at = now;                 // about 20 times a second, 9 on a slow device
    const hpF = G.clamp(p.hp / p.maxHp, 0, 1), sh = G.shieldOf(p), shF = Math.min(1, sh / p.maxHp);
    R.hpI.style.width = (hpF * 100).toFixed(1) + '%';
    R.sh.style.left = (Math.min(hpF, 1 - shF) * 100).toFixed(1) + '%'; R.sh.style.width = (shF * 100).toFixed(1) + '%';
    txt(R.hpT, G.fmt(Math.max(0, p.hp)) + ' / ' + G.fmt(p.maxHp) + (sh > 1 ? '  +โล่ ' + G.fmt(sh) : '')); cls(R.hp, 'low', hpF < 0.25 && !R.town);
    if (hpF < 0.25 && !p.dead && !R.town && now - (R.beat || 0) > 1000) { R.beat = now; G.sfx('low_hp'); }
    const S = G.pl.inv; txt(R.gold, 'ทอง ' + G.fmt(S.gold)); txt(R.bag, 'กระเป๋า ' + S.bag.length);
    middle(W, p, R); if (now - (R.mapAt || 0) > (G.thrift ? 240 : 90)) { R.mapAt = now; G.drawMini(W, R.map); const big = $('#bigmap'); if (!big.hidden) { const w = Math.round(innerWidth * Math.min(2, devicePixelRatio || 1)), h = Math.round(innerHeight * Math.min(2, devicePixelRatio || 1)); if (big.width !== w || big.height !== h) { big.width = w; big.height = h; } G.drawMini(W, big, true); } }
    if (R.town) { R.xp.style.width = (G.pl.xp / G.xpNeed(G.pl.level) * 100).toFixed(1) + '%'; return; }
    if (R.mains && R.using !== p.using) { R.using = p.using; R.mains.forEach((m, i) => cls(m, 'on', R.mainG[i] === p.using)); }
    const E = energy(p); if (E.length !== R.en.length) { UI.hud(); return; }
    R.en.forEach((r, i) => { const q = E[i]; if (R.blood) { r.I.style.width = '100%'; txt(r.T, 'สกิลจ่ายด้วย HP'); } else { r.I.style.width = (q.now / q.max * 100).toFixed(1) + '%'; txt(r.T, q.name + ' ' + Math.floor(q.now) + ' / ' + Math.round(q.usable)); } cls(r.box, 'flash', W.t - q.flash < 0.45); });
    R.xp.style.width = (G.pl.xp / G.xpNeed(G.pl.level) * 100).toFixed(1) + '%'; txt(R.lv, String(G.pl.level));
    p.actives.forEach((g, i) => {
      const q = R.btns[i]; if (!q) return;
      const left = p.cds[g.name] || 0, f = Math.round(G.clamp(left / G.periodOf(p, g), 0, 1) * (G.thrift ? 25 : 100)) * (G.thrift ? 4 : 1), dry = !canPay(p, g), open = left <= 0 && !dry && !(p.silence > 0);
      if (q.f !== f) { q.f = f; q.cd.style.setProperty('--f', f + '%'); }
      txt(q.sec, left > 0.95 ? String(Math.ceil(left)) : '');
      let hot = ''; const rx = open && G.rxOf(p, g)[0];
      if (rx) { const reach = G.reachOf(g), e = G.enemiesIn(W, e => G.dd(p.x, p.z, e.x, e.z) - e.r <= reach && G.wouldReact(e, rx))[0]; if (e) hot = G.wouldReact(e, rx).name; }
      cls(q.b, 'dry', dry); cls(q.b, 'open', open); cls(q.b, 'hot', hot); if (hot) txt(q.go, hot + '!');
    });
    const df = Math.round(p.dodgeCd * 20) * 5; if (df !== R.df) { R.df = df; R.dodge.style.setProperty('--f', df + '%'); }
    if (R.meter) { const a = W.meter[0], b = W.meter[W.meter.length - 1], v = a && b && b[0] - a[0] > 0.5 ? (b[1] - a[1]) / (b[0] - a[0]) : 0, rx = W._rxl || (W._rxl = G.reactionsOf(p.st.cfg.gems)); R.meter.innerHTML = 'ดาเมจต่อวิ <b>' + G.fmt(v) + '</b><small>หน้าสกิลบอก เป้าเดียว ' + G.fmt(p.st.dps) + ' · ฝูง ' + G.fmt(p.st.dpsPack) + (rx.length ? '<br>คอมโบธาตุ: ' + rx.map(r => r.name).join(' ') : '') + '</small>'; }
    // what is working on the hero, with the seconds left
    const L = p.buffs.map(b => [b.name, b.gem, b.until - W.t]);
    for (const s of p.shields) if (!p.buffs.some(b => b.name === s.name)) L.push([s.name, G.GEM.get(s.name), s.until - W.t]);
    for (const b of W.buffs || []) L.unshift([b.name, null, b.left]);
    const cl = W.allies.filter(a => a.clone && !a.dead); if (cl.length) L.unshift(['ร่างแยก ×' + cl.length, G.GEM.get('แยกเงาร่าง'), Math.max(...cl.map(a => a.life))]);
    const key = L.map(x => x[0]).join('|');
    if (key !== R.bKey) { R.bKey = key; R.buffs.innerHTML = ''; R.bEl = L.slice(0, 5).map(x => { const s = el('b'); R.buffs.append(el('span', { class: 'bf' }, x[1] ? G.gemEl(x[1], 22) : null, x[0], s)); return s; }); }
    R.bEl.forEach((s, i) => txt(s, String(Math.max(0, Math.ceil(L[i][2])))));
    const st = [];
    if (p.slow > 0 || W.slowAura > 0) st.push('ช้าลง' + (W.slowAura ? ' ' + Math.round(W.slowAura * 100) + '%' : ''));
    if (p.curse > 0) st.push('คำสาป'); if (p.silence > 0) st.push('ใบ้'); if (p.stun > 0) st.push('มึน'); if (p.root > 0) st.push('ตรึง'); if (p.sleep > 0) st.push('หลับ');
    txt(R.status, st.join(' · '));
    if (R.log && !R.log.hidden) { const last = W.log[W.log.length - 1]; if (last !== R.last) { R.last = last; R.log.innerHTML = ''; R.log.append(...UI.logLines(W.log.slice(-9))); } }
  };
  // the middle of the top edge: a boss, what an event wants, or where we are and how much is cleared
  function middle(W, p, R) {
    const b = W.boss && !W.boss.dead && !W.boss.decoy && !W.safe ? W.boss : null, run = W.map && W.map.runs && W.map.runs.find(r => r.type !== 'shrine');
    if (!!b === R.boss.hidden) { R.boss.hidden = !b; R.boss.innerHTML = ''; if (b) { R.bN = el('b'); R.bI = el('i'); R.bM = el('div', { class: 'marks' }); R.boss.append(R.bN, el('div', { class: 'bb' }, R.bI, el('u', { style: 'left:33.3%' }), el('u', { style: 'left:66.6%' })), R.bM); R.bK = null; } }
    if (b) { txt(R.bN, b.name + ' · Lv ' + b.L + (b.enraged ? ' · คลั่ง' : '')); R.bI.style.width = (G.clamp(b.hp / b.maxHp, 0, 1) * 100).toFixed(1) + '%'; const m = G.marksOf(W, b), k = m.map(x => x[0]).join(); if (k !== R.bK) { R.bK = k; R.bM.innerHTML = ''; for (const [ic, col] of m) { const c = el('canvas', { width: 48, height: 48 }); c.getContext('2d').drawImage(G.badge(ic, col), 0, 0); R.bM.append(c); } } }
    const ev = run ? run.name + '|' + run.goal : W.pit && !W.pitBoss ? 'pit' : ''; if (ev !== R.evK) { R.evK = ev; R.event.hidden = !ev; R.event.innerHTML = ''; if (ev) { R.eT = el('span'); R.eI = el('i'); R.event.append(el('b', {}, run ? run.name : 'หลุมดาวตก ระดับ ' + W.run.pit), el('span', { class: 'goal' }, run ? run.goal : 'ฆ่าให้เต็มแถบ แล้วผู้เฝ้าหลุมจะมา'), el('div', { class: 'eb' }, R.eI), R.eT); } }
    if (run) { const timed = run.total > 0 && run.left > 0; R.eI.style.width = ((timed ? run.left / run.total : run.need ? run.n / run.need : 0) * 100).toFixed(0) + '%'; txt(R.eT, [run.need ? run.n + '/' + run.need : '', timed ? Math.ceil(run.left) + ' วิ' : ''].filter(Boolean).join(' · ')); }
    else if (ev) { const left = Math.max(0, W.pit.time - (W.run.pitTime || 0)); R.eI.style.width = (W.pit.progress * 100).toFixed(1) + '%'; txt(R.eT, Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0')); }
    const d = W.map && G.dunInfo(W.map.dungeon), n = W.asleep ? W.asleep.length : 0; txt(R.place, W.kind === 'town' ? 'เมืองรอยดาว' : W.kind === 'dummy' ? 'ลานซ้อม' : b ? '' : d.name + (W.kind === 'boss' || W.pitBoss ? ' · ห้องบอส' : ' · ชั้น ' + W.floor)); if (n && R.prog) R.prog.style.width = ((W.cleared || 0) / n * 100).toFixed(1) + '%'; if (R.prog.parentNode) R.prog.parentNode.hidden = !n || !!b;
    const s = G.spotHere(W), way = W.exitT > 0 || (W.bossDead && W.exit && W.kind !== 'town' && G.dd(p.x, p.z, W.exit.x, W.exit.y) < 200) ? null : s, key = way ? way.id + way.type : ''; if (key !== R.useK) { R.useK = key; R.use.hidden = !way; if (way) { R.use.textContent = W.safe ? (way.type === 'dungeon' && !way.locked ? 'เข้า ' : '') + way.name : VERB[way.type] + ' ' + way.name; R.use.classList.toggle('locked', !!way.locked); } }
    if (W.bossDead && !R.home) { R.home = el('button', { class: 'use home', onclick: () => { if (!W.over) W.over = W.pitBoss ? { win: true, pit: true } : { win: true, boss: true }; } }, 'กลับเมืองพร้อมของ'); $('#hud').append(R.home); UI.say('ปราบแล้ว! เก็บของแล้วเดินออกทางประตู'); }
  }
  const LOGC = { rx: '#ffe14a', clone: '#c9a6ff', cut: '#ffb070', sub: '#9ae8ff', curse: '#ff9ad8', shield: '#bfe6ff' };
  UI.logLines = list => list.map(l => el('div', {}, el('i', {}, l.t.toFixed(1)), el('span', { style: LOGC[l.kind] ? 'color:' + LOGC[l.kind] : null }, l.text + (l.v ? ' (' + G.fmt(l.v) + ')' : ''))));
  UI.showLog = list => UI.modal('บันทึกการสู้ (ชั้นล่าสุด)', [el('p', { class: 'dim small' }, 'ตัวเลขหน้าบรรทัดคือวินาทีในการสู้ ตัวเลขในวงเล็บคือดาเมจรวม'), el('div', { class: 'logbox' }, ...(list.length ? UI.logLines(list) : [el('p', { class: 'dim' }, 'ยังไม่มีอะไรให้บันทึก')]))]);


  // ------------------------------------------------------------------ results, pause, toast, modal
  UI.pauseMenu = box => {
    const k = box.querySelector('.mbox'), W = G.W, town = W && W.kind === 'town', v = G.volume; k.innerHTML = '';
    const slide = (t, key) => el('label', { class: 'vol' }, t, el('input', { type: 'range', min: 0, max: 1, step: 0.05, value: v[key], oninput: e => G.setVolume({ [key]: +e.target.value }) }));
    k.append(el('h3', {}, 'หยุดเกม'), el('button', { class: 'primary', onclick: () => G.pause(false) }, 'เล่นต่อ'), el('div', { class: 'row' }, ...[['items', 'ไอเท็ม'], ['skills', 'สกิล'], ['tree', 'ต้นไม้'], ['hero', 'ตัวละคร']].map(([a, b]) => el('button', { onclick: () => UI.town(a) }, b))), slide('เพลง', 'music'), slide('เสียง', 'sfx'),
      el('label', { class: 'chk' }, el('input', Object.assign({ type: 'checkbox', onchange: e => { G.calm = e.target.checked; G.store.set('aldria_calm', G.calm); } }, G.calm ? { checked: 'checked' } : {})), 'ลดการเคลื่อนไหว (จอไม่สั่น ไม่กะพริบ)'), el('div', { class: 'row' }, el('button', { onclick: () => UI.help() }, 'วิธีเล่น'), town ? null : el('button', { onclick: () => G.leaveRun() }, 'กลับเมือง (เก็บของที่ได้)')));
  };
  UI.results = (r) => {
    const root = $('#results .body'); root.innerHTML = '';
    root.append(el('h2', {}, r.title), el('p', {}, r.sub || ''));
    const t = el('table', { class: 'stats' });
    for (const [a, b] of r.rows) t.append(el('tr', {}, el('td', {}, a), el('td', {}, b)));
    const right = el('div', {}, t), left = el('div', {});
    if (r.items && r.items.length) {
      const bag = el('div', { class: 'bag small' });
      for (const it of r.items.slice().sort((a, b) => b.rar - a.rar)) bag.append(el('button', { class: 'bslot', style: '--rc:' + G.RARITY[it.rar].col, title: it.name, onclick: () => UI.modal(it.name, [UI.itemCard(it)]) }, G.itemPic(it, 56)));
      left.append(el('h3', {}, 'ของที่เก็บได้'), bag);
    } else left.append(el('p', { class: 'dim' }, 'รอบนี้ไม่ได้ของ'));
    const log = r.log || (G.run && G.run.totals && G.run.totals.log);
    root.append(el('div', { class: 'cols' }, left, right), el('div', { class: 'row end' }, log && log.length ? el('button', { onclick: () => UI.showLog(log) }, 'บันทึกการสู้') : null, ...(r.buttons || [])));
    UI.show('results');
  };
  UI.toast = (msg) => {
    const t = el('div', { class: 'toast' }, msg); document.body.append(t);
    setTimeout(() => t.classList.add('out'), 1600); setTimeout(() => t.remove(), 2100);
  };
  UI.modal = (title, kids) => {
    UI.closeModal(); if (UI.cur === 'play') G.paused = true;
    const m = el('div', { class: 'modal', id: 'modal' }, el('div', { class: 'mbox' }, el('h3', {}, title), ...kids.filter(Boolean), el('button', { class: 'close', 'aria-label': 'ปิด', onclick: () => UI.closeModal() }, '×')));
    m.addEventListener('pointerdown', e => { if (e.target === m) UI.closeModal(); }); document.body.append(m);
  };
  UI.closeModal = () => { const m = $('#modal'); if (!m) return; m.remove(); if (UI.cur === 'play') { const b = $('#pause'); G.paused = !!(b && !b.hidden); } };
})();
