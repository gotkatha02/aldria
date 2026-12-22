// 60_ui.js — screens in HTML over the canvas: title, new hero, town (dungeons, hero, items, skills, tree,
// blacksmith), the in-fight HUD, pause and results. All text is Thai.
'use strict';
(function () {
  const $ = s => document.querySelector(s);
  const el = G.el;
  const UI = G.UI = {};

  UI.help = () => UI.modal('วิธีเล่น', [el('div', { class: 'help', html: `
    <p><b>ปุ่ม</b> WASD หรือลูกศร เดิน · Space หลบ (อมตะชั่วครู่) · 1–5 ใช้สกิล · Q เปิดปิดสกิลอัตโนมัติ · Esc หยุดเกม · มือถือ: เล่นแนวนอน ลากนิ้วฝั่งซ้ายเพื่อเดิน แตะปุ่มฝั่งขวาใช้สกิล</p>
    <p><b>สู้</b> สกิลหลักตีเองใส่ตัวที่ใกล้สุด สกิลอื่นใช้เองเมื่อคุ้ม (ปิดได้แล้วกดเอง) วงแดงบนพื้นคือท่าที่กำลังจะตกลงมา เดินออกให้ทัน พื้นแดงทั้งจอคือท่าตายของบอส ไปยืนในวงเขียว ไม่โดนตี 4 วิ HP ฟื้นเอง 5% ต่อวิ ตายแล้วไม่เสียของ</p>
    <p><b>จักระ</b> แถบสีฟ้าใต้ HP ใช้จ่ายค่าสกิล (ตัวเลขบนปุ่ม) ฟื้นเองและได้เพิ่มเมื่อสกิลหลักตีโดน ออร่าจองจักระไว้ส่วนหนึ่ง (แถบลาย)</p>
    <p><b>คอมโบธาตุ</b> ธาตุติดศัตรู 4 วิ พอโดนอีกธาตุที่เข้าคู่กันจะเกิดปฏิกิริยา ปุ่มที่เรืองแสงคือกดตอนนี้แล้วติดคอมโบ</p>
    <div class="rxlist">${G.NINJA.reactions.map(r => '<span>' + UI.rxPair(r) + '<b>' + G.esc(r.name) + '</b> ' + G.esc(r.text) + '</span>').join('')}</div>
    <p><b>ร่างแยก</b> สูงสุด 3 ตัว อยู่ 8 วิ มี HP 20% ของคุณ ตีเอง ล่อศัตรู และตายได้ ใส่สกิลแยกเงาร่างหรือชุดนินจา "กองทัพเงา" ในแท็บสกิล</p>
    <p><b>ดัน</b> 3 ชั้นแล้วห้องบอส ชั้น 2 มีอีลิท (ม็อดสุ่มเขียนบนหัว) ชั้น 3 มีมินิบอส มอนเลเวลตามคุณภายในช่วงของดัน บอสอยู่เลเวลบนสุด ปราบบอสครั้งแรกปลดดันถัดไป ช่องสกิล ช่องรูน และแต้มแขนงบาป</p>
    <p><b>บิ้ว</b> บาปเปลี่ยนไม่ได้ · สกิล: ช่องแรกคือสกิลหลัก ใส่รูนเสริมได้ · ต้นไม้: 1 แต้มต่อเลเวล เดินต่อจากจุดเริ่มของบาป · แขนงบาป: เลือกโหนดเด่นด้วยแต้มจากบอส · ติ๊ก "จัดให้เอง" ถ้าอยากให้เกมจัดตามบิ้วตัวอย่าง</p>
    <p><b>ไอเท็ม</b> ธรรมดา หายาก อีพิค ตำนาน (มีพลังตำนาน) เซ็ตบอส · ลูกศรเขียวในกระเป๋า = ดีกว่าที่สวมอยู่ · โรงตีเหล็ก: ตีบวก เปลี่ยนค่า หลอมรวม 3 ชิ้น สลักพลังจากสมุด แลกเซ็ตด้วยตราบอส</p>
    <p class="dim small">ตัวเลขทุกตัวคิดด้วยเครื่องคิดของเครื่องมือวางแผนบิ้ว ชุดเดียวกับตัวจำลองสมดุลของดีไซน์</p>` })]);
  // the two elements of a reaction as small coloured icons (HTML text)
  UI.rxIc = x => '<i class="rxi" style="--c:' + G.RX_COL[x] + '" title="' + x + '">' + G.iconSvg(G.RX_ICON[x], G.RX_COL[x]) + '</i>';
  UI.rxPair = r => UI.rxIc(r.pair[0]) + '<s>+</s>' + UI.rxIc(r.pair[1]);
  UI.show = id => {
    for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
    document.body.classList.toggle('playing', id === 'play');
    UI.cur = id;
  };

  // ------------------------------------------------------------------ title and new hero
  UI.title = () => {
    const has = !!G.store.get('aldria_save', null);
    const box = $('#title .menu'); box.innerHTML = '';
    if (has) box.append(el('button', { class: 'big primary', onclick: () => G.continueGame() }, 'เล่นต่อ'));
    box.append(el('button', { class: has ? 'big' : 'big primary', onclick: () => has ? UI.modal('เริ่มตัวใหม่?', [el('p', {}, 'ตัวเดิมจะถูกเขียนทับเมื่อกดเริ่มผจญภัย'), el('button', { class: 'primary', onclick: () => { UI.closeModal(); UI.create(); } }, 'เริ่มตัวใหม่')]) : UI.create() }, has ? 'เริ่มตัวใหม่' : 'เริ่มเกม'));
    UI.show('title');
  };

  UI.create = () => {
    const sins = G.D.sins;
    let sel = { sin: sins[0].name, look: 'wolf8k' };
    const root = $('#create .body'); root.innerHTML = '';
    const grid = el('div', { class: 'sins' });
    const info = el('div', { class: 'sininfo' });
    const showInfo = () => {
      const s = sins.find(x => x.name === sel.sin);
      const dun = G.MON.dungeons.find(d => d.sin === s.name);
      const lo = G.loadoutFor(s.name, 1);
      info.innerHTML = `<h3>บาป${G.esc(s.name)}</h3><p class="power">${G.esc(s.power)}</p>
        <p class="dim">ดินแดน${G.esc(s.realm)} · ดันบาป: ${G.esc(dun ? dun.name : '-')} · แขนงบาป: ${s.ascendancies.map(G.esc).join(' / ')}</p>
        <p class="dim">สกิลเริ่มต้น: ${lo.gems.map(G.esc).join(' · ')}</p>`;
    };
    for (const s of sins) {
      const b = el('button', { class: 'sin' + (s.name === sel.sin ? ' on' : ''), onclick: () => { sel.sin = s.name; grid.querySelectorAll('.sin').forEach(x => x.classList.toggle('on', x === b)); showInfo(); } }, s.name);
      grid.append(b);
    }
    const looks = el('div', { class: 'looks' });
    for (const id of Object.keys(G.CHARS)) {
      const b = el('button', { class: 'look' + (id === sel.look ? ' on' : ''), onclick: () => { sel.look = id; looks.querySelectorAll('.look').forEach(x => x.classList.toggle('on', x === b)); } }, G.CHARS[id].label);
      looks.append(b);
    }
    root.append(el('h2', {}, 'เลือกบาป'), el('p', { class: 'dim' }, 'บาปคือคลาส: กำหนดจุดเริ่มบนต้นไม้แพสซีฟและพลังติดตัว (เปลี่ยนทีหลังไม่ได้)'), grid, info,
      el('h2', {}, 'หน้าตา'), el('p', { class: 'dim' }, 'หน้าตาไม่มีผลกับค่าพลัง เปลี่ยนได้ในเมือง'), looks,
      el('div', { class: 'row end' }, el('button', { onclick: () => UI.title() }, 'กลับ'), el('button', { class: 'primary big', onclick: () => G.newGame(sel.sin, sel.look) }, 'เริ่มผจญภัย')));
    showInfo();
    UI.show('create');
  };

  // ------------------------------------------------------------------ town
  UI.tab = 'dungeons';
  UI.town = (tab) => {
    if (tab) UI.tab = tab;
    const pl = G.pl;
    G.stats = G.statsOf(pl);
    $('#town .hdr').innerHTML = '';
    $('#town .hdr').append(
      el('div', { class: 'who' }, el('b', {}, G.CHARS[pl.look].label + ' · บาป' + pl.sin), el('span', {}, ' Lv ' + pl.level)),
      xpBar(pl), el('button', { class: 'helpb', 'aria-label': 'วิธีเล่น', onclick: () => UI.help() }, '?', el('span', {}, ' วิธีเล่น')),
      el('div', { class: 'money' }, el('span', { class: 'gold' }, '🪙 ' + G.fmt(pl.gold)), ...Object.entries(G.MATS).map(([k, n]) => el('span', { class: 'mat', title: n }, n + ' ' + (pl.mats[k] || 0)))));
    const tabs = $('#town .tabs'); tabs.innerHTML = '';
    const T = [['dungeons', 'ดันเจี้ยน'], ['hero', 'ตัวละคร'], ['items', 'ไอเท็ม'], ['skills', 'สกิล'], ['tree', 'ต้นไม้'], ['smith', 'โรงตีเหล็ก']];
    for (const [k, n] of T) tabs.append(el('button', { class: k === UI.tab ? 'on' : '', onclick: () => UI.town(k) }, n));
    const body = $('#town .tbody'); body.innerHTML = '';
    $('#town').dataset.tab = UI.tab; $('#town').scrollTop = 0;
    UI.show('town');                       // shown first: the gem board and the tree measure their own size
    ({ dungeons: tabDungeons, hero: tabHero, items: tabItems, skills: UI.tabSkills, tree: UI.tabTree, smith: tabSmith })[UI.tab](body, pl);
    G.save();
  };

  function xpBar(pl) {
    const need = G.xpNeed(pl.level), f = pl.level >= G.MAX_LEVEL ? 1 : pl.xp / need;
    return el('div', { class: 'xpbar', title: 'XP ' + G.fmt(pl.xp) + ' / ' + G.fmt(need) }, el('i', { style: 'width:' + (f * 100).toFixed(1) + '%' }));
  }

  // --- dungeons
  function tabDungeons(body, pl) {
    const list = el('div', { class: 'duns' });
    for (const d of G.MON.dungeons) {
      const open = d.no <= (pl.cleared || 0) + 1;
      const boss = G.MON.monsters.find(m => m.dungeon === d.no && m.kind === 'boss');
      const cleared = d.no <= (pl.cleared || 0);
      const th = G.THEMES[d.no];
      const card = el('div', { class: 'dun' + (open ? '' : ' locked') + (cleared ? ' done' : ''), style: `background:linear-gradient(135deg, ${th.sky[1]}, ${th.far})` },
        el('div', { class: 'dno' }, d.no), el('h3', {}, d.name),
        el('p', {}, 'บาป' + d.sin + ' · ' + d.realm + ' · Lv ' + d.lv[0] + '–' + d.lv[1]),
        el('p', { class: 'mood' }, d.mood), el('p', { class: 'boss' }, 'บอส: ' + (boss ? boss.name : '-') + ' · Lv ' + d.lv[1]),
        open ? el('button', { class: 'primary', onclick: () => G.startRun(d.no, UI.difIndex || 0) }, cleared ? 'ลงอีกครั้ง' : 'เข้าดัน') : el('span', { class: 'dim' }, 'ปราบบอสดันก่อนหน้าก่อน'));
      if (open && pl.level < d.lv[0] - 2) card.append(el('p', { class: 'warn' }, 'เลเวลคุณต่ำกว่าดันนี้ มอนจะแรงมาก'));
      list.append(card);
    }
    const difs = el('div', { class: 'seg' });
    G.MON.difficulty.forEach((d, i) => {
      const need = [0, 0, 20, 35, 50, 65][i];
      const ok = i === 0 || (i === 1 && (pl.cleared || 0) >= 1) || (i >= 2 && (pl.pitBest || 0) >= need);
      difs.append(el('button', { class: (UI.difIndex || 0) === i ? 'on' : '', disabled: ok ? null : 'disabled', title: ok ? '' : (i === 1 ? 'ปราบบอสดัน 1 ก่อน' : 'ผ่านหลุมดาวตกระดับ ' + need + ' ก่อน'), onclick: () => { UI.difIndex = i; UI.town(); } }, d.name || d.key || ('ระดับ ' + (i + 1))));
    });
    if ((pl.cleared || 0) >= 7) {
      const best = pl.pitBest || 0;
      const sel = el('select', {}, ...Array.from({ length: Math.min(150, best + 1) }, (_, i) => el('option', { value: i + 1, selected: i + 1 === Math.min(150, best + 1) ? 'selected' : null }, 'ระดับ ' + (i + 1))));
      list.append(el('div', { class: 'dun pit', style: 'background:linear-gradient(135deg,#3a2a7a,#0a0e2a)' }, el('div', { class: 'dno' }, '★'), el('h3', {}, 'หลุมดาวตก'),
        el('p', {}, 'มอน Lv 99 · ระดับ P: HP ×1.0096^(P−1) ดาเมจ ×1.005^(P−1)'), el('p', { class: 'mood' }, 'ฆ่าให้เต็มแถบใน 15 นาที แล้วปราบผู้เฝ้าหลุม ผ่านระดับ 20/35/50/65 ปลดความยากทรมาน I–IV'),
        el('p', { class: 'boss' }, 'ผ่านสูงสุด: ระดับ ' + best), el('div', { class: 'row' }, sel, el('button', { class: 'primary', onclick: () => G.startPit(+sel.value) }, 'ลงหลุม'))));
    }
    body.append(el('div', { class: 'row' }, el('b', {}, 'ความยาก '), difs, el('span', { style: 'flex:1' }), el('button', { onclick: () => G.startDummy() }, 'ห้องซ้อม (หุ่นฝึก)')), list,
      el('p', { class: 'dim small' }, 'ดันละ 3 ชั้นแล้วห้องบอส: ชั้น 1 มอนทั่วไป · ชั้น 2 มีอีลิท · ชั้น 3 มีมินิบอส · ห้องบอส ตายแล้วไม่เสียของ กลับเมืองพร้อมของที่เก็บได้'));
  }

  // --- hero
  function tabHero(body, pl) {
    const st = G.stats, s = G.D.sins.find(x => x.name === pl.sin);
    const mL = G.monLevelFor(Math.min(7, (pl.cleared || 0) + 1), pl.level);
    const rows = [
      ['ดาเมจต่อวินาที (เป้าเดียว)', G.fmt(st.dps)], ['ดาเมจต่อวินาที (ฝูง)', G.fmt(st.dpsPack)], ['HP สูงสุด', G.fmt(st.maxHp)],
      ['ลดดาเมจกายภาพ (มอน Lv ' + mL + ')', G.pct(1 - G.takenMult(st, mL, false))], ['ลดดาเมจเวท', G.pct(1 - G.takenMult(st, mL, true))],
      ['หลบ (ตีธรรมดา)', G.pct(G.dodgeChance(st, mL))], ['ความเร็วเดิน', G.pct(st.move)], ['คูลดาวน์เร็วขึ้น', G.pct(st.cdr)],
      ['ฟื้น HP ต่อวิ (ระหว่างสู้)', G.pct((st.def.regen || 0) + (st.def.heal || 0), 1)], ['ดูดเลือด', G.pct(st.def.leech_perm || 0, 1)],
      ['คะแนนบิ้วเทียบบิ้วตัวอย่าง', (st.score * 100).toFixed(0) + '%'],
    ];
    const tbl = el('table', { class: 'stats' }, rows.map(([a, b]) => el('tr', {}, el('td', {}, a), el('td', {}, b))));
    const share = el('div', { class: 'share' }, el('h3', {}, 'ดาเมจมาจากไหน (เป้าเดียว)'),
      ...Object.entries(st.frac).filter(([, v]) => v > 0.005).sort((a, b) => b[1] - a[1]).map(([k, v]) => el('div', { class: 'srow' }, el('span', {}, G.GEM.get(k) ? k : 'ผลติดตัวอื่นๆ'), el('i', { style: 'width:' + Math.round(v * 100) + '%' }), el('b', {}, Math.round(v * 100) + '%'))));
    const looks = el('div', { class: 'seg' });
    for (const id of Object.keys(G.CHARS)) looks.append(el('button', { class: pl.look === id ? 'on' : '', onclick: () => { pl.look = id; G.ensureAnim().then(() => UI.town()); } }, G.CHARS[id].label));
    const canvas = el('canvas', { class: 'heroview', width: 360, height: 420 });
    body.append(el('div', { class: 'cols' },
      el('div', {}, canvas, el('div', { class: 'row center' }, looks)),
      el('div', {}, el('h3', {}, 'บาป' + pl.sin), el('p', { class: 'power' }, s.power), tbl, share,
        el('p', { class: 'dim small' }, 'ตัวเลขคิดด้วยเครื่องคิดของเครื่องมือวางแผนบิ้ว (design/planner/engine.js) ชุดเดียวกับตัวจำลองสมดุล'))));
    UI.heroPreview(canvas);
  }
  UI.heroPreview = canvas => {
    G.ensureAnim().then(an => {
      const ctx = canvas.getContext('2d');
      const a = new G.Animator(an.pack, an.skin, { scale: 0.34 });
      a.play('idle', { loop: true });
      let last = performance.now();
      const loop = (now) => {
        if (!canvas.isConnected) return;
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        a.update(dt); ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(180, 380, 90, 18, 0, 0, G.TAU); ctx.fill();
        a.draw(ctx, 180, 380, 1, {}, 1);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
  };

  // --- items
  UI.itemCard = (it, opts) => {
    opts = opts || {};
    const r = G.RARITY[it.rarity];
    const card = el('div', { class: 'icard', style: '--rc:' + r.col },
      el('div', { class: 'ihead' }, el('img', { src: G.itemIcon(it, 56) }),
        el('div', {}, el('b', { style: 'color:' + r.col }, it.name + (it.plus ? ' +' + it.plus : '')),
          el('div', { class: 'dim small' }, r.name + ' · ' + G.SLOT_NAME[it.slot] + (it.wtype ? ' (' + it.wtype + ')' : '') + ' · Lv ' + it.lv + ' · ลวดลาย' + it.realm))));
    if (it.slot === 'w') card.append(el('div', { class: 'base' }, 'ATK อาวุธตามเลเวล ' + it.lv + (it.plus ? ' (+' + (it.plus * 5) + '%)' : '')));
    else card.append(el('div', { class: 'base' }, 'ค่าป้องกันพื้นฐานตามเลเวล ' + it.lv + (it.plus ? ' (+' + (it.plus * 5) + '%)' : '')));
    for (const a of it.aff) {
      const q = G.affQuality(a, it.lv);
      card.append(el('div', { class: 'aff' + (a[3] ? ' star' : '') }, G.affText(a), el('span', { class: 'q' }, ' (คุณภาพ ' + Math.round(q * 100) + '%)')));
    }
    if (it.pow) card.append(el('div', { class: 'pow' }, el('b', {}, it.pow[0] + ' ' + G.TIER_NAME[it.pow[1]]), el('div', {}, G.powText(it))));
    if (it.set) {
      const s = G.SET.get(it.set);
      if (s) card.append(el('div', { class: 'set' }, el('b', {}, s.name), el('div', {}, '2 ชิ้น: ' + s.two), el('div', {}, '3 ชิ้น: ' + (s.tiers ? s.tiers[G.tierAt(it.lv)].text : s.three))));
    }
    if (opts.cmp) card.append(opts.cmp);
    if (opts.buttons) card.append(el('div', { class: 'row' }, opts.buttons));
    return card;
  };

  // DPS / HP change if this item were worn
  UI.compare = (pl, it) => {
    const k = it.slot;
    const cur = G.stats;
    const nx = G.statsOf(pl, { [k]: it });
    const d1 = nx.dps / cur.dps - 1, d2 = nx.maxHp / cur.maxHp - 1;
    const mL = G.monLevelFor(Math.min(7, (pl.cleared || 0) + 1), pl.level);
    const t0 = G.takenMult(cur, mL, false), t1 = G.takenMult(nx, mL, false);
    const ehp = (nx.maxHp / t1) / (cur.maxHp / t0) - 1;
    const f = (v, n) => el('span', { class: v > 0.001 ? 'up' : v < -0.001 ? 'down' : 'same' }, n + ' ' + (v > 0 ? '▲ +' : v < 0 ? '▼ ' : '') + (v * 100).toFixed(1) + '%');
    return { node: el('div', { class: 'cmp' }, 'ถ้าสวมแทนชิ้นเดิม: ', f(d1, 'ดาเมจ'), ' · ', f(d2, 'HP'), ' · ', f(ehp, 'ความถึก')), better: d1 + ehp * 0.6 > 0.005 };
  };

  function tabItems(body, pl) {
    const eqBox = el('div', { class: 'equip' });
    const detail = el('div', { class: 'detail' }, el('p', { class: 'dim' }, 'กดไอเท็มเพื่อดูรายละเอียดและเทียบ'));
    const select = (it, where) => {
      detail.innerHTML = '';
      const btns = [];
      if (where === 'bag') {
        btns.push(el('button', { class: 'primary', onclick: () => { G.equip(pl, it); UI.town('items'); } }, 'สวม'));
        btns.push(el('button', { onclick: () => { G.salvage(pl, it); UI.town('items'); } }, 'ย่อย'));
        btns.push(el('button', { onclick: () => { it.locked = !it.locked; UI.town('items'); } }, it.locked ? 'ปลดล็อก' : 'ล็อก'));
      } else {
        btns.push(el('button', { onclick: () => { G.unequip(pl, it.slot); UI.town('items'); } }, 'ถอด'));
      }
      const cmp = where === 'bag' ? UI.compare(pl, it).node : null;
      detail.append(UI.itemCard(it, { cmp, buttons: btns }));
      if (where === 'bag' && pl.equip[it.slot]) detail.append(el('p', { class: 'dim small' }, 'ที่สวมอยู่:'), UI.itemCard(pl.equip[it.slot]));
    };
    for (const k of G.SLOTS) {
      const it = pl.equip[k];
      eqBox.append(el('div', { class: 'eslot' + (it ? '' : ' empty'), onclick: () => it && select(it, 'eq') },
        el('span', { class: 'slab' }, G.SLOT_NAME[k]), it ? el('img', { src: G.itemIcon(it, 56), title: it.name }) : el('i', {}, '—'),
        it ? el('span', { class: 'plus', style: 'color:' + G.RARITY[it.rarity].col }, it.plus ? '+' + it.plus : '') : null));
    }
    const bag = el('div', { class: 'bag' });
    const sorted = pl.bag.slice().sort((a, b) => b.rarity - a.rarity || G.SLOTS.indexOf(a.slot) - G.SLOTS.indexOf(b.slot) || b.lv - a.lv);
    for (const it of sorted) {
      let better = false;
      try { better = UI.compare(pl, it).better; } catch (e) { /* ignore */ }
      bag.append(el('div', { class: 'bslot', style: '--rc:' + G.RARITY[it.rarity].col, onclick: () => select(it, 'bag'), title: it.name },
        el('img', { src: G.itemIcon(it, 56) }), better ? el('b', { class: 'arrow' }, '▲') : null, it.locked ? el('b', { class: 'lock' }, '🔒') : null,
        el('span', { class: 'lv' }, it.lv)));
    }
    for (let i = pl.bag.length; i < G.BAG_MAX; i++) bag.append(el('div', { class: 'bslot empty' }));
    const salv = el('div', { class: 'row' }, el('button', { class: 'primary', onclick: () => { const n = G.autoEquip(pl); UI.toast(n ? 'เปลี่ยน ' + n + ' ชิ้น' : 'ที่สวมอยู่ดีที่สุดแล้ว'); UI.town('items'); } }, 'สวมชิ้นที่ดีที่สุด'), el('span', { class: 'dim' }, 'ย่อยทั้งหมดที่ไม่ได้ล็อก ระดับ: '),
      ...[0, 1, 2].map(r => el('button', { onclick: () => { const n = G.salvageBelow(pl, r); UI.toast('ย่อย ' + n + ' ชิ้น'); UI.town('items'); } }, 'ถึง' + G.RARITY[r].name)));
    body.append(el('div', { class: 'cols' }, el('div', {}, el('h3', {}, 'สวมอยู่'), eqBox, el('h3', {}, 'กระเป๋า ' + pl.bag.length + '/' + G.BAG_MAX), bag, salv), detail));
  }

  // skills: 62_gemboard.js, passive tree: 63_window.js

  // --- blacksmith
  function tabSmith(body, pl) {
    const all = G.SLOTS.map(k => pl.equip[k]).filter(Boolean).concat(pl.bag);
    let cur = UI.smithSel && all.find(i => i.id === UI.smithSel) || all[0];
    const list = el('div', { class: 'bag small' });
    for (const it of all) list.append(el('div', { class: 'bslot' + (cur === it ? ' on' : ''), style: '--rc:' + G.RARITY[it.rarity].col, onclick: () => { UI.smithSel = it.id; UI.town('smith'); } }, el('img', { src: G.itemIcon(it, 56) }), el('span', { class: 'lv' }, it.plus ? '+' + it.plus : it.lv)));
    const right = el('div', { class: 'detail' });
    if (cur) {
      const c = G.upgradeCost(cur);
      const up = el('button', { class: 'primary', disabled: c ? null : 'disabled', onclick: () => { const err = G.upgrade(pl, cur); if (err) UI.toast(err); else UI.toast('ตีบวกสำเร็จ +' + cur.plus); UI.town('smith'); } },
        c ? 'ตีบวก +' + ((cur.plus || 0) + 1) + ' (ทอง ' + c.gold + ' · ' + G.MATS[c.mat] + ' ' + c.amt + ')' : 'ตีบวกเต็มแล้ว');
      right.append(UI.itemCard(cur, { buttons: [up] }));
      if (cur.aff.length) {
        const rb = el('div', { class: 'reroll' }, el('h3', {}, 'เปลี่ยนค่า (ผงเวท ' + G.rerollCost(cur) + ')'));
        cur.aff.forEach((a, i) => {
          const locked = cur.rerollIdx != null && cur.rerollIdx !== i;
          rb.append(el('button', { disabled: locked ? 'disabled' : null, onclick: () => {
            const cost = G.rerollCost(cur);
            if ((pl.mats.dust || 0) < cost) { UI.toast('ผงเวทไม่พอ'); return; }
            const offer = G.rerollOffer(cur, i);
            pl.mats.dust -= cost; cur.rerolls = (cur.rerolls || 0) + 1; cur.rerollIdx = i;
            UI.modal('เลือกค่าใหม่', [a, ...offer].map((o, k) => el('button', { onclick: () => { cur.aff[i] = o; UI.closeModal(); UI.town('smith'); } }, (k ? 'ใหม่: ' : 'เก็บเดิม: ') + G.affText(o))));
          } }, G.affText(a)));
        });
        right.append(rb);
      }
      const worn = G.SLOTS.some(k => pl.equip[k] === cur);
      if (!worn && cur.rarity < 3) {
        const c = G.fuseCandidates(pl, cur);
        right.append(el('div', { class: 'reroll' }, el('h3', {}, 'หลอมรวม'), el('p', { class: 'dim small' }, '3 ชิ้น ช่องเดียวกัน ระดับเดียวกัน → 1 ชิ้นระดับสูงขึ้น' + (cur.rarity === 2 ? ' (อีพิค 3 ชิ้นได้ตำนานพร้อมพลังสุ่ม)' : '') + ' · มีชิ้นคู่ ' + c.length + ' ชิ้น'),
          el('button', { disabled: c.length >= 2 ? null : 'disabled', onclick: () => { const r = G.fuse(pl, cur); if (typeof r === 'string') UI.toast(r); else { UI.toast('ได้ ' + r.name + ' (' + G.RARITY[r.rarity].name + ')'); UI.smithSel = r.id; } UI.town('smith'); } }, 'หลอม (ทอง ' + Math.max(cur.lv, ...c.slice(0, 2).map(x => x.lv)) * 50 + ')')));
      }
      const opts = G.imprintOptions(pl, cur);
      if (cur.rarity === 2 || cur.rarity === 3) {
        const box = el('div', { class: 'reroll' }, el('h3', {}, 'สลักพลังจากสมุดพลังตำนาน'), el('p', { class: 'dim small' }, opts.length ? 'แก่นตำนาน 1 · ทอง ' + cur.lv * 100 + ' · อีพิคกลายเป็นตำนาน' : 'สมุดยังว่างสำหรับช่องนี้: ย่อยของตำนานเพื่อจดพลังของมัน'));
        for (const p of opts) box.append(el('button', { onclick: () => { const err = G.imprint(pl, cur, p.name); UI.toast(err || 'สลัก ' + p.name + ' แล้ว'); UI.town('smith'); } }, p.name + ' ' + G.TIER_NAME[Math.min(pl.codex[p.name], G.tierAt(cur.lv))] + ' · ' + p.text));
        right.append(box);
      }
      if (!worn) right.append(el('button', { onclick: () => { G.salvage(pl, cur); UI.smithSel = null; UI.town('smith'); } }, 'ย่อยชิ้นนี้'));
    }
    // boss seals -> set pieces
    const seals = el('div', { class: 'seals' }, el('h3', {}, 'แลกของเซ็ตบอสด้วยตรา'));
    for (const s of G.D.sets) {
      const have = pl.seals[s.name] || 0;
      const b = el('div', { class: 'row' }, el('b', {}, s.name), el('span', { class: 'dim' }, ' ตรา ' + have + ' '),
        ...[['h', 25], ['a', 25], ['w', 50]].map(([k, cost]) => el('button', { disabled: have >= cost ? null : 'disabled', onclick: () => {
          pl.seals[s.name] -= cost; const it = G.makeItem(k, pl.level, 4, { set: s.name, dungeon: G.MON.dungeons.find(d => d.sin === s.sin).no });
          pl.bag.push(it); UI.toast('ได้ ' + it.name); UI.town('smith'); } }, G.SLOT_NAME[k] + ' ' + cost)));
      seals.append(b);
    }
    body.append(el('div', { class: 'cols' }, el('div', {}, el('h3', {}, 'เลือกไอเท็ม'), list, seals), right));
  }

  // ------------------------------------------------------------------ in-fight HUD (HTML part)
  // left: HP (with the shield on it), chakra, XP and what is working on the hero; right: up to five skills with their
  // chakra cost. A skill that would set off an elemental reaction right now glows and says which one.
  UI.hud = () => {
    const h = $('#hud'); h.innerHTML = '';
    const W = G.W, p = W && W.player; if (!p) return;
    const N = p.num, R = UI.hudRef = { btns: [], at: 0, bEl: [] }, sk = el('div', { class: 'skills' });
    p.actives.forEach((g, i) => {
      const cost = Math.round(G.costOf(p, g)), hc = N.kit[g.name].hpCost;
      const cd = el('i', { class: 'cd' }), sec = el('b', { class: 'sec' }), go = el('span', { class: 'go' });
      const b = el('button', { class: 'sk' + (g.ult ? ' ult' : ''), 'data-i': i, title: g.name + ' (ปุ่ม ' + (i + 1) + ')', 'aria-label': g.name, onpointerdown: e => { e.preventDefault(); G.input.skill = i; } },
        el('span', { class: 'face' }, G.gemEl(g, 66), cd, sec), el('span', { class: 'kn' }, i + 1),
        cost > 0 ? el('span', { class: 'cost' }, cost) : hc > 0 ? el('span', { class: 'cost blood' }, 'HP') : null, el('span', { class: 'nm' }, g.name), go);
      b.style.setProperty('--ec', G.gemCol(g));
      sk.append(b); R.btns.push({ b, cd, sec, go });
    });
    const dcd = el('i', { class: 'cd' });
    sk.append(el('button', { class: 'sk dodge', title: 'หลบ (Space)', 'aria-label': 'หลบ', onpointerdown: e => { e.preventDefault(); G.input.dodge = true; } }, el('span', { class: 'face' }, G.iconEl('boot', '#bfe6ff'), dcd), el('span', { class: 'kn' }, '␣'), el('span', { class: 'nm' }, 'หลบ')));
    R.dodge = dcd;
    const blood = p.actives.length > 0 && p.actives.every(g => N.kit[g.name].cost <= 0 && N.kit[g.name].hpCost > 0);
    R.hpI = el('i'); R.sh = el('em'); R.hpT = el('span'); R.chI = el('i'); R.chT = el('span'); R.xp = el('i'); R.lv = el('div', { class: 'lv' }, 'Lv ' + G.pl.level); R.blood = blood;
    const held = el('u'); held.style.width = ((1 - N.usable / N.max) * 100).toFixed(1) + '%';
    R.ch = el('div', { class: 'ch' + (blood ? ' blood' : ''), title: 'จักระ' }, R.chI, held, R.chT);
    R.hp = el('div', { class: 'hp' }, R.hpI, R.sh, R.hpT); R.buffs = el('div', { class: 'buffs' }); R.status = el('div', { class: 'status' });
    const train = W.kind === 'dummy';
    R.log = train ? el('div', { class: 'logp' }) : null; if (R.log) R.log.hidden = UI.logOff;
    h.append(el('div', { class: 'hpbox' }, R.status, R.buffs, R.lv, R.hp, R.ch, el('div', { class: 'xp' }, R.xp)), sk,
      el('div', { class: 'topr' }, el('button', { class: 'auto' + (G.botOn ? ' on' : ''), title: 'ให้ตัวละครเดินสู้เอง (ทดลองบิ้วโดยไม่ต้องบังคับ)', onclick: e => { G.botOn = !G.botOn; e.currentTarget.classList.toggle('on', G.botOn); } }, 'เดินเอง'),
        el('button', { class: 'auto' + (p.auto ? ' on' : ''), onclick: e => { p.auto = !p.auto; e.currentTarget.classList.toggle('on', p.auto); } }, 'สกิลอัตโนมัติ'),
        el('button', { 'aria-label': 'เสียง', onclick: e => { e.currentTarget.textContent = G.toggleSound() ? '🔊' : '🔇'; } }, G.sound.on ? '🔊' : '🔇'),
        el('button', { 'aria-label': 'หยุดเกม', onclick: () => G.pause(true) }, '⏸')));
    if (train) h.append(el('div', { class: 'train' },
      ...[[1, 'หุ่น 1 ตัว'], [6, 'หุ่น 6 ตัว']].map(([n, t]) => el('button', { class: 'auto' + (W.dummies === n ? ' on' : ''), onclick: e => { G.setDummies(W, n); e.currentTarget.parentNode.querySelectorAll('.n').forEach(x => x.classList.remove('on')); UI.hud(); } }, t)),
      el('button', { class: 'auto' + (UI.logOff ? '' : ' on'), onclick: e => { UI.logOff = !UI.logOff; R.log.hidden = !!UI.logOff; e.currentTarget.classList.toggle('on', !UI.logOff); } }, 'บันทึกการสู้')), R.log);
    const cr = $('#cv').getBoundingClientRect(), tr = h.querySelector('.topr').getBoundingClientRect(); R.free = cr.width ? (tr.left - cr.left) / cr.width * G.VIEW.w : G.VIEW.w;
    // where the panels lie on the stage, so they can fade while the hero stands behind them
    const box = e => { const b = e.getBoundingClientRect(), k = G.VIEW.w / (cr.width || 1); return { e, x0: (b.left - cr.left) * k - 12, x1: (b.right - cr.left) * k - 24, y0: (b.top - cr.top) * k + 24 }; };
    R.veil = [box(sk), box(h.querySelector('.hpbox'))];
    R.at = 0; UI.hudTick();
  };
  // the phone was turned or the window resized: measure the panels again
  let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (UI.cur === 'play' && G.W) UI.hud(); }, 160); });
  const cls = (e, k, on) => { if (e.classList.contains(k) !== !!on) e.classList.toggle(k, !!on); };
  const txt = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  UI.hudTick = () => {
    const W = G.W, p = W && W.player, R = UI.hudRef; if (!p || !R || !R.hp || !R.hp.isConnected) return;
    const now = performance.now(); if (now - R.at < 45) return; R.at = now;                 // about 20 times a second
    const hpF = G.clamp(p.hp / p.maxHp, 0, 1), sh = G.shieldOf(p), shF = Math.min(1, sh / p.maxHp);
    R.hpI.style.width = (hpF * 100).toFixed(1) + '%';
    R.sh.style.left = (Math.min(hpF, 1 - shF) * 100).toFixed(1) + '%'; R.sh.style.width = (shF * 100).toFixed(1) + '%';
    txt(R.hpT, G.fmt(Math.max(0, p.hp)) + ' / ' + G.fmt(p.maxHp) + (sh > 1 ? '  +โล่ ' + G.fmt(sh) : ''));
    if (R.blood) { R.chI.style.width = '100%'; txt(R.chT, 'สกิลจ่ายด้วย HP'); }
    else { R.chI.style.width = (p.ch / p.num.max * 100).toFixed(1) + '%'; txt(R.chT, 'จักระ ' + Math.floor(p.ch) + ' / ' + Math.round(p.num.usable)); }
    cls(R.ch, 'flash', W.t - (p.chFlash == null ? -9 : p.chFlash) < 0.45);
    R.xp.style.width = (G.pl.xp / G.xpNeed(G.pl.level) * 100).toFixed(1) + '%'; txt(R.lv, 'Lv ' + G.pl.level);
    const [hx, hy] = G.toScreen(W, p.x, p.z); for (const v of R.veil) cls(v.e, 'under', hx > v.x0 && hx < v.x1 && hy > v.y0);
    p.actives.forEach((g, i) => {
      const q = R.btns[i]; if (!q) return;
      const left = p.cds[g.name] || 0, f = Math.round(G.clamp(left / G.periodOf(p, g), 0, 1) * 100), dry = p.ch < G.costOf(p, g) - 0.01, open = left <= 0 && !dry && !(p.silence > 0);
      if (q.f !== f) { q.f = f; q.cd.style.setProperty('--f', f + '%'); }
      txt(q.sec, left > 0.95 ? String(Math.ceil(left)) : '');
      let hot = ''; const rx = open && G.rxOf(p, g)[0];
      if (rx) { const reach = G.reachOf(g), e = G.enemiesIn(W, e => G.dd(p.x, p.z, e.x, e.z) - e.r <= reach && G.wouldReact(e, rx))[0]; if (e) hot = G.wouldReact(e, rx).name; }
      cls(q.b, 'dry', dry); cls(q.b, 'open', open); cls(q.b, 'hot', hot); if (hot) txt(q.go, hot + '!');
    });
    R.dodge.style.setProperty('--f', Math.round(p.dodgeCd * 100) + '%');
    // what is working on the hero, with the seconds left
    const L = p.buffs.map(b => [b.name, b.gem, b.until - W.t]);
    for (const s of p.shields) if (!p.buffs.some(b => b.name === s.name)) L.push([s.name, G.GEM.get(s.name), s.until - W.t]);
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
  const LOGC = { rx: '#ffe14a', clone: '#c9a6ff', cut: '#ffb070', sub: '#9ae8ff', curse: '#ff9ad8', shield: '#bfe6ff' };
  UI.logLines = list => list.map(l => el('div', {}, el('i', {}, l.t.toFixed(1)), el('span', { style: LOGC[l.kind] ? 'color:' + LOGC[l.kind] : null }, l.text + (l.v ? ' (' + G.fmt(l.v) + ')' : ''))));
  UI.showLog = list => UI.modal('บันทึกการสู้ (ชั้นล่าสุด)', [el('p', { class: 'dim small' }, 'ตัวเลขหน้าบรรทัดคือวินาทีในการสู้ ตัวเลขในวงเล็บคือดาเมจรวม'), el('div', { class: 'logbox' }, ...(list.length ? UI.logLines(list) : [el('p', { class: 'dim' }, 'ยังไม่มีอะไรให้บันทึก')]))]);

  // ------------------------------------------------------------------ results, pause, toast, modal
  UI.results = (r) => {
    const root = $('#results .body'); root.innerHTML = '';
    root.append(el('h2', {}, r.title), el('p', {}, r.sub || ''));
    const t = el('table', { class: 'stats' });
    for (const [a, b] of r.rows) t.append(el('tr', {}, el('td', {}, a), el('td', {}, b)));
    root.append(t);
    if (r.items && r.items.length) {
      const bag = el('div', { class: 'bag small' });
      for (const it of r.items) bag.append(el('div', { class: 'bslot', style: '--rc:' + G.RARITY[it.rarity].col, title: it.name }, el('img', { src: G.itemIcon(it, 56) })));
      root.append(el('h3', {}, 'ของที่เก็บได้'), bag);
    }
    const log = r.log || (G.run && G.run.totals && G.run.totals.log);
    root.append(el('div', { class: 'row end' }, log && log.length ? el('button', { onclick: () => UI.showLog(log) }, 'บันทึกการสู้') : null, ...(r.buttons || [])));
    UI.show('results');
  };
  UI.toast = (msg) => {
    const t = el('div', { class: 'toast' }, msg); document.body.append(t);
    setTimeout(() => t.classList.add('out'), 1600); setTimeout(() => t.remove(), 2100);
  };
  UI.modal = (title, kids) => {
    UI.closeModal();
    const m = el('div', { class: 'modal', id: 'modal' }, el('div', { class: 'mbox' }, el('h3', {}, title), ...kids, el('button', { class: 'close', onclick: () => UI.closeModal() }, '×')));
    document.body.append(m);
  };
  UI.closeModal = () => { const m = $('#modal'); if (m) m.remove(); };
})();
