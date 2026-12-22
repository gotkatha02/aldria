// 60_ui.js — the pages over the game (hero, items, wardrobe, skills, tree, blacksmith, shop, gates), help, messages and
// what the use button does. The screen of a fight and the full screens are in 66_hud.js. All text is Thai.
'use strict';
(function () {
  const $ = s => document.querySelector(s);
  const el = G.el;
  const UI = G.UI = {};

  UI.help = () => UI.modal('วิธีเล่น', [el('div', { class: 'help', html: `
    <p><b>เดิน</b> มือถือ ลากนิ้วฝั่งซ้าย · คอม คลิกพื้น (กดค้างได้) หรือ WASD · Space หลบ อมตะชั่วครู่</p>
    <p><b>สู้</b> สกิลหลักตีเองใส่ตัวที่ใกล้สุดที่มองเห็น สกิลอื่นใช้เองเมื่อคุ้ม ปิดได้ด้วยปุ่ม "ใช้สกิลเอง" แล้วกดเองด้วยปุ่มหรือ 1–5 วงแดงบนพื้นคือท่าที่กำลังจะลง เต็มเมื่อไรโดนเมื่อนั้น ไม่โดนตี 4 วิ HP ฟื้นเอง 5% ต่อวิ ตายแล้วไม่เสียของ</p>
    <p><b>ดัน</b> 3 ชั้นแล้วห้องบอส แมพสุ่มใหม่ทุกครั้ง ชั้น 2 มีอีลิทเฝ้าทางแยก ชั้น 3 มีมินิบอส เคลียร์ไปมากกว่าครึ่งแล้วลูกศรเหลืองจะชี้ทางออก ระหว่างทางมีหีบ ศาล และเหตุการณ์ เดินเข้าไปแล้วกดปุ่มที่ขึ้นมา (E) ปราบบอสครั้งแรกปลดดันถัดไป ช่องสกิล ช่องรูน และแต้มแขนงบาป</p>
    <p><b>SP กับจักระ</b> แถบฟ้า SP จ่ายสกิลปกติ ฟื้นเอง · แถบม่วงจักระจ่ายสกิลนินจา ได้เพิ่มเมื่อสกิลหลักตีโดน โผล่เมื่อใส่สกิลนินจา · ออร่าจองไว้ส่วนหนึ่ง (แถบลาย)</p>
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
  // ------------------------------------------------------------------ pages: opened from places in town or while paused
  UI.tab = 'hero';
  const TABS = [['hero', 'ตัวละคร'], ['items', 'ไอเท็ม'], ['skills', 'สกิล'], ['tree', 'ต้นไม้'], ['smith', 'โรงตีเหล็ก'], ['shop', 'ร้าน'], ['gates', 'ประตูดัน']]; if (window.AldriaWardrobeUI && G.ward) TABS.splice(2, 0, ['ward', 'ตู้เสื้อผ้า']);
  UI.town = tab => {
    if (wardUi) { if (wardUi.destroy) wardUi.destroy(); wardUi = null; } if (tab === 'ward' && !(G.ward && window.AldriaWardrobeUI)) tab = 'items';
    if (tab) UI.tab = tab; const pl = G.pl; if (!pl) return; if (UI.tab === 'dungeons') UI.tab = 'gates'; if (UI.cur !== 'town') { UI.fromPause = UI.screen.screen === 'pause'; UI.screen.hide(); G.paused = true; UI.was = JSON.stringify([pl.gems, pl.runes, pl.nodes, pl.notables, pl.inv.equip, pl.kit]); }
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
    UI.show('play'); UI.hud(); G.paused = false; if (UI.fromPause) G.pause(true);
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

  // the button for the place the hero stands on
  const PAGE = { smithy: 'smith', gems: 'skills', tree: 'tree', shop: 'shop' };
  UI.use = () => {
    const W = G.W; if (!W || W.over || G.paused) return; const s = G.useSpot(W); if (!s) { if (W.bossDead && W.endT > 1.5) W.over = W.pitBoss ? { win: true, pit: true } : { win: true, boss: true }; return; } if (!W.safe) return; G.sfx('ui_open');
    if (s.locked) { UI.say(s.type === 'pit' ? 'ฝาหินปิดอยู่' : 'ประตูล็อก', s.type === 'pit' ? 'ปราบบอสครบ 7 ดันก่อน' : 'ปราบบอสดันก่อนหน้าก่อน'); return; }
    if (s.type === 'dungeon') UI.gate(s.dungeon); else if (s.type === 'pit') UI.pitGate(); else if (s.type === 'training') G.startDummy(); else if (s.type === 'stash') { G.paused = true; G.savePage(['stash', 'build', 'backup'], 'stash', () => { G.paused = false; }); } else UI.town(PAGE[s.type] || 'hero');
  };
  const LOGC = { rx: '#ffe14a', clone: '#c9a6ff', cut: '#ffb070', sub: '#9ae8ff', curse: '#ff9ad8', shield: '#bfe6ff' };
  UI.logLines = list => list.map(l => el('div', {}, el('i', {}, l.t.toFixed(1)), el('span', { style: LOGC[l.kind] ? 'color:' + LOGC[l.kind] : null }, l.text + (l.v ? ' (' + G.fmt(l.v) + ')' : ''))));
  UI.showLog = list => UI.modal('บันทึกการสู้ (ชั้นล่าสุด)', [el('p', { class: 'dim small' }, 'ตัวเลขหน้าบรรทัดคือวินาทีในการสู้ ตัวเลขในวงเล็บคือดาเมจรวม'), el('div', { class: 'logbox' }, ...(list.length ? UI.logLines(list) : [el('p', { class: 'dim' }, 'ยังไม่มีอะไรให้บันทึก')]))]);


  // ------------------------------------------------------------------ toast, modal
  UI.toast = (msg) => {
    const t = el('div', { class: 'toast' }, msg); document.body.append(t);
    setTimeout(() => t.classList.add('out'), 1600); setTimeout(() => t.remove(), 2100);
  };
  UI.modal = (title, kids) => {
    UI.closeModal(); if (UI.cur === 'play') G.paused = true;
    const m = el('div', { class: 'modal', id: 'modal' }, el('div', { class: 'mbox' }, el('h3', {}, title), ...kids.filter(Boolean), el('button', { class: 'close', 'aria-label': 'ปิด', onclick: () => UI.closeModal() }, '×')));
    m.addEventListener('pointerdown', e => { if (e.target === m) UI.closeModal(); }); document.body.append(m);
  };
  window.addEventListener('keydown', e => { if (e.code === 'Escape' && $('#modal')) { UI.closeModal(); e.preventDefault(); e.stopImmediatePropagation(); } }, true);      // before the screen under it hears it
  UI.closeModal = () => { const m = $('#modal'); if (!m) return; m.remove(); if (UI.cur === 'play') G.paused = UI.screen.screen === 'pause'; };
})();
