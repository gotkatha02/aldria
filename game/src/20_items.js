// 20_items.js — Diablo-style items from the design (GDD 6, design/items): rarity, rolled affixes, legendary powers,
// boss sets, salvage and +N upgrades. Affix values and power tiers come from the planner data, so an item's numbers
// are the same ones the planner and the balance tools use.
'use strict';
(function () {
  const E = G.E, D = G.D;
  const RAR = G.RARITY = [
    { key: 0, name: 'ธรรมดา', col: '#c9c4b8', aff: 0, maxPlus: 3 },
    { key: 1, name: 'หายาก', col: '#5fb0ff', aff: 1, maxPlus: 5 },
    { key: 2, name: 'อีพิค', col: '#c77dff', aff: 2, maxPlus: 8 },
    { key: 3, name: 'ตำนาน', col: '#ff9a3c', aff: 3, maxPlus: 10 },
    { key: 4, name: 'เซ็ตบอส', col: '#4fe08a', aff: 2, maxPlus: 10 },
  ];
  // drop table by level band (GDD 6 "อัตราดรอปจากข้อมูล")
  const BANDS = [[20, [70.5, 18.9, 10.6, 0.0], 2.6], [40, [59.8, 30.3, 9.2, 0.8], 4.7], [60, [60.4, 28.4, 10.8, 0.4], 7.3],
                 [80, [57.1, 30.8, 11.0, 1.1], 13.8], [999, [49.5, 29.7, 20.2, 0.6], 17.1]];
  G.band = L => BANDS.find(b => L <= b[0]);
  G.goldPerKill = L => G.band(L)[2] * (0.6 + 0.8 * G.rng());
  // equipment per normal monster from the data is ~0.5%; the prototype's floors are short, so it drops 6x as often
  // (one knob: G.DROP_MULT) — bosses always drop epic or better (20% legendary) as the design says
  G.DROP_MULT = 6;
  G.DROP_BASE = { normal: 0.005, elite: 0.25, miniboss: 0.6, boss: 1 };

  const WEAPON_NAMES = {
    'ดาบ': { 'คาวบอย': ['ดาบทหารม้า', 'ดาบนายอำเภอ', 'ดาบชายแดน'], 'ซามูไร': ['คาตานะ', 'ดาบวากิซาชิ', 'ดาบโรนิน'], 'อัศวิน': ['ดาบอัศวิน', 'ดาบสองคม', 'ดาบศักดิ์สิทธิ์'] },
    'ขวาน': { 'คาวบอย': ['ขวานผ่าฟืน', 'ขวานโทมาฮอว์ก', 'ขวานคนตัดไม้'], 'ซามูไร': ['ขวานภูเขา', 'ขวานนักพรต', 'ขวานโอนิ'], 'อัศวิน': ['ขวานศึก', 'ขวานประหาร', 'ขวานผู้พิทักษ์'] },
  };
  const ARMOR_NAMES = {
    a: { 'คาวบอย': ['ดาวนายอำเภอ', 'หัวเข็มขัดเงิน', 'สร้อยกระสุน'], 'ซามูไร': ['เครื่องรางโอมาโมริ', 'ลูกประคำไม้', 'พู่ดาบ'], 'อัศวิน': ['แหวนตราประจำตระกูล', 'สร้อยไม้กางเขน', 'เข็มกลัดอัศวิน'] },
    h: { 'คาวบอย': ['หมวกคาวบอย', 'หมวกปีกกว้าง', 'หมวกพราน'], 'ซามูไร': ['คาบูโตะ', 'หมวกสาน', 'ผ้าคาดหัว'], 'อัศวิน': ['หมวกเกราะ', 'หมวกเหล็กปิดหน้า', 'มงกุฎเหล็ก'] },
    t: { 'คาวบอย': ['เสื้อกั๊กหนัง', 'โค้ตยาว', 'เสื้อเชิ้ตลายสก็อต'], 'ซามูไร': ['เกราะโด', 'ชุดฮาโอริ', 'เสื้อเกราะไม้ไผ่'], 'อัศวิน': ['เกราะอก', 'เสื้อเกราะโซ่', 'เกราะเพลต'] },
    b: { 'คาวบอย': ['กางเกงยีนส์และบูท', 'กางเกงหนังกับเดือย', 'บูทขี่ม้า'], 'ซามูไร': ['ฮากามะกับรองเท้าฟาง', 'กางเกงพันแข้ง', 'สนับแข้ง'], 'อัศวิน': ['เกราะขา', 'บูทเหล็ก', 'สนับขาโซ่'] },
    s: { 'คาวบอย': ['ฝาถังเหล็ก', 'โล่ไม้กระดาน', 'โล่หนังวัว'], 'ซามูไร': ['โล่ไม้ไผ่', 'โล่ทาเตะ', 'โล่ตราตระกูล'], 'อัศวิน': ['โล่ว่าว', 'โล่หอระฆัง', 'โล่ตราราชสีห์'] },
  };
  const REALM_OF = no => (G.MON.dungeons.find(d => d.no === no) || {}).realm || 'คาวบอย';

  let NEXT = (G.store.get('aldria_item_id', 1) | 0) || 1;
  const nid = () => { const v = NEXT++; G.store.set('aldria_item_id', NEXT); return 'i' + v + '_' + Math.floor(G.rng() * 1e6); };

  // the engine's affix pool for a slot (weapon: physical weapon affixes; no element-convert affixes on shields etc.)
  function pool(k) {
    return E.affixPool(G.SLOT[k], 'ดาบ').filter(a => !(a.key === 'minion_speed'));
  }
  const ELEMENTS = ['ไฟ', 'น้ำ', 'ลม', 'ดิน', 'มืด', 'แสง', 'พิษ'];

  // smart loot: affixes that help the hero's own skills come up three times as often (the rest still can)
  G.affWeight = (key) => {
    const pl = G.pl; if (!pl || !pl.gems) return 1;
    const gems = pl.gems.map(n => G.GEM.get(n)).filter(Boolean);
    const tags = new Set(); const els = new Set();
    for (const g of gems) { for (const t of g.tags || []) tags.add(t); if (g.element) els.add(g.element); if (g.cooldown_s) tags.add('cd'); if (g.role === 'summon') tags.add('มินเนียน'); }
    const rel = {
      dmg_melee: tags.has('ประชิด'), dmg_proj: tags.has('ลูกยิง'), dmg_spell: tags.has('เวท'), dmg_attack: tags.has('โจมตี'), dmg_area: tags.has('พื้นที่'),
      dmg_cd: tags.has('cd'), dmg_dot: tags.has('ต่อเนื่อง'), minion_dmg: tags.has('มินเนียน'), minion_speed: tags.has('มินเนียน'), dmg_gun: tags.has('ปืน'), dmg_line: tags.has('เส้น'),
      dmg_main: true, dmg_all: true, weapon_atk: true, attack_speed: true, crit: true, crit_dmg: true, hp: true, def: true, dr: true,
    };
    if (key.startsWith('elem_')) { const el = key.slice(5).replace('ธาตุ', '').replace('!', ''); return [...els].some(x => x && x.indexOf(el) >= 0) ? 3 : 0.5; }
    if (key in rel) return rel[key] ? 3 : 0.4;
    return 1;
  };
  function rollAffixes(k, lv, n, rng, greater) {
    const p = pool(k).slice(), out = [];
    while (out.length < n && p.length) {
      const ws = p.map(a => G.affWeight(a.key)), tot = ws.reduce((x, y) => x + y, 0);
      let r = rng() * tot, i = 0; for (; i < p.length - 1; i++) { r -= ws[i]; if (r <= 0) break; }
      const a = p.splice(i, 1)[0];
      const full = E.affixFull(a.key, lv);
      const star = greater && rng() < 0.03;
      const q = star ? 1.5 : 0.5 + 0.5 * rng();
      const v = +(full * q).toFixed(a.unit === '%' ? 2 : 1);
      const row = [a.key, v];
      if (a.key === 'res') row.push(ELEMENTS[Math.floor(rng() * ELEMENTS.length)]);
      else row.push(null);
      if (star) row.push('★');
      out.push(row);
    }
    return out;
  }
  G.rollAffixes = rollAffixes;

  G.makeItem = (k, lv, rarity, opt) => {
    opt = opt || {};
    const rng = opt.rng || G.rng;
    lv = G.clamp(Math.round(lv), 1, 99);
    const realm = opt.realm || REALM_OF(opt.dungeon || 1);
    const it = { id: nid(), slot: k, lv, rarity, plus: 0, aff: [], pow: null, set: null, realm };
    if (k === 'w') it.wtype = opt.wtype || (rng() < 0.75 ? 'ดาบ' : 'ขวาน');
    const nAff = RAR[rarity].aff;
    it.aff = rollAffixes(k, lv, nAff, rng, opt.greater);
    if (rarity === 3) {
      const pp = E.powerPool(G.SLOT[k]);
      if (pp.length) { const pw = pp[Math.floor(rng() * pp.length)]; it.pow = [pw.name, E.tierAt(lv)]; }
    }
    if (rarity === 4 && opt.set) {
      it.set = opt.set;
    }
    it.name = G.itemName(it, rng);
    return it;
  };

  G.itemName = (it, rng) => {
    rng = rng || G.rng;
    if (it.set) {
      const s = G.SET.get(it.set);
      const idx = { w: 0, h: 1, a: 2 }[it.slot];
      return (s && s.pieces[idx]) ? s.pieces[idx].replace(/ \(.*\)$/, '') : it.set;
    }
    if (it.slot === 'w') {
      const list = WEAPON_NAMES[it.wtype][it.realm] || WEAPON_NAMES[it.wtype]['คาวบอย'];
      return list[Math.floor(rng() * list.length)];
    }
    const list = ARMOR_NAMES[it.slot][it.realm] || ARMOR_NAMES[it.slot]['คาวบอย'];
    return list[Math.floor(rng() * list.length)];
  };

  // a drop: rarity by the level band (bosses: epic or better, 20% legendary; 1% set piece of their own set)
  G.rollDrop = (kind, mL, dungeonNo, rng, opt) => {
    rng = rng || G.rng; opt = opt || {};
    const slots = ['w', 'a', 'h', 't', 'b', 's'];
    const k = opt.slot || slots[Math.floor(rng() * slots.length)];
    let rarity;
    if (kind === 'boss' || opt.guaranteedEpic) {
      rarity = rng() < 0.2 ? 3 : 2;
    } else {
      const w = G.band(mL)[1];
      const tbl = [[0, w[0]], [1, w[1]], [2, w[2]], [3, w[3]]];
      if (kind === 'elite' || kind === 'miniboss') { tbl[0][1] *= 0.3; tbl[2][1] *= 2; tbl[3][1] = Math.max(tbl[3][1], 0.8) * 2; }
      rarity = rng.weighted ? rng.weighted(tbl) : G.rng.weighted(tbl);
    }
    return G.makeItem(k, mL, rarity, { dungeon: dungeonNo, rng, greater: opt.greater });
  };
  G.rollSetPiece = (setName, lv, dungeonNo, rng) => {
    rng = rng || G.rng;
    const k = ['w', 'h', 'a'][Math.floor(rng() * 3)];
    return G.makeItem(k, lv, 4, { set: setName, dungeon: dungeonNo, rng });
  };

  // ---------------- text ----------------
  const AFF_TEXT = key => (G.AFF.get(key) || { text: key }).text;
  G.affText = a => {
    const t = AFF_TEXT(a[0]);
    const v = a[1];
    const num = Math.abs(v) >= 10 ? v.toFixed(0) : v.toFixed(1);
    let s = t.indexOf('X') >= 0 ? t.replace('X', num) : t + ' ' + num;
    if (a[0] === 'res' && a[2]) s = s.replace('ธาตุ', 'ธาตุ' + a[2]);
    return (a[3] === '★' ? '★ ' : '') + s;
  };
  G.affQuality = (a, lv) => { const full = E.affixFull(a[0], lv); return full ? a[1] / full : 1; };
  G.powText = it => { if (!it.pow) return ''; const p = G.PWR.get(it.pow[0]); return p ? p.tiers[it.pow[1]].text : it.pow[0]; };
  G.TIER_NAME = ['I', 'II', 'III'];

  // ---------------- blacksmith (GDD 6 "คราฟต์") ----------------
  G.MATS = { scrap: 'เศษเหล็ก', dust: 'ผงเวท', crystal: 'ผลึก', core: 'แก่นตำนาน' };
  G.salvageOf = it => {
    if (it.rarity === 4) return { seal: [it.set, 3] };
    return [{ scrap: 2 }, { scrap: 2, dust: 1 }, { dust: 2, crystal: 1 }, { crystal: 2, core: 1 }][it.rarity];
  };
  G.upgradeCost = it => {
    const n = (it.plus || 0) + 1;
    if (n > RAR[it.rarity].maxPlus) return null;
    const gold = it.lv * 10 * n;
    if (n <= 3) return { gold, mat: 'scrap', amt: [5, 10, 15][n - 1] };
    if (n <= 6) return { gold, mat: 'dust', amt: [5, 8, 12][n - 4] };
    if (n <= 9) return { gold, mat: 'crystal', amt: [3, 5, 8][n - 7] };
    return { gold, mat: 'core', amt: 2 };
  };
  G.upgrade = (pl, it) => {
    const c = G.upgradeCost(it);
    if (!c) return 'ตีบวกเต็มแล้ว';
    if (pl.gold < c.gold) return 'ทองไม่พอ';
    if ((pl.mats[c.mat] || 0) < c.amt) return G.MATS[c.mat] + 'ไม่พอ';
    pl.gold -= c.gold; pl.mats[c.mat] -= c.amt; it.plus = (it.plus || 0) + 1;
    if (it.plus === 5 || it.plus === 10) {          // the design: at +5 and +10 one affix grows by 25%
      if (it.aff.length) { const a = it.aff[Math.floor(G.rng() * it.aff.length)]; a[1] = +(a[1] * 1.25).toFixed(2); }
    }
    return null;
  };
  // reroll one affix (เปลี่ยนค่า): offer two new rolls; first chosen affix becomes the only one that can be rerolled
  G.rerollCost = it => Math.min(10, 3 + (it.rerolls || 0));
  G.rerollOffer = (it, idx) => {
    const lv = it.lv, used = new Set(it.aff.map(a => a[0]));
    used.delete(it.aff[idx][0]);
    const p = pool(it.slot).filter(a => !used.has(a.key));
    const pick = () => {
      const a = p[Math.floor(G.rng() * p.length)];
      const v = +(E.affixFull(a.key, lv) * (0.5 + 0.5 * G.rng())).toFixed(2);
      return [a.key, v, a.key === 'res' ? ELEMENTS[Math.floor(G.rng() * ELEMENTS.length)] : null];
    };
    return [pick(), pick()];
  };

  // fuse (หลอมรวม): three items of one slot and rarity -> one of the next rarity (epic x3 -> legendary with a power)
  G.fuseCandidates = (pl, it) => pl.bag.filter(x => x !== it && x.slot === it.slot && x.rarity === it.rarity && !x.locked && (it.slot !== 'w' || x.wtype === it.wtype));
  G.fuse = (pl, it) => {
    if (it.rarity >= 3) return 'ตำนานและเซ็ตบอสหลอมต่อไม่ได้';
    const others = G.fuseCandidates(pl, it).slice(0, 2);
    if (others.length < 2) return 'ต้องมีชิ้นช่องเดียวกันระดับเดียวกันอีก 2 ชิ้น';
    const lv = Math.max(it.lv, ...others.map(x => x.lv)), gold = lv * 50;
    if (pl.gold < gold) return 'ทองไม่พอ (' + gold + ')';
    pl.gold -= gold;
    const used = new Set([it, ...others]);
    pl.bag = pl.bag.filter(x => !used.has(x));
    const out = G.makeItem(it.slot, lv, it.rarity + 1, { realm: it.realm, wtype: it.wtype });
    pl.bag.push(out);
    return out;
  };
  // imprint (สลักพลัง): a power from the codex (powers of salvaged legendaries) onto an epic or legendary
  G.imprintOptions = (pl, it) => {
    if (!(it.rarity === 2 || it.rarity === 3)) return [];
    const cx = pl.codex || {};
    return E.powerPool(G.SLOT[it.slot]).filter(p => p.name in cx);
  };
  G.imprint = (pl, it, name) => {
    const gold = it.lv * 100;
    if ((pl.mats.core || 0) < 1) return 'แก่นตำนานไม่พอ';
    if (pl.gold < gold) return 'ทองไม่พอ (' + gold + ')';
    pl.mats.core -= 1; pl.gold -= gold;
    it.pow = [name, Math.min(pl.codex[name], E.tierAt(it.lv))];
    if (it.rarity === 2) it.rarity = 3;
    return null;
  };

  // icon: a small picture per slot, drawn once and cached as a data URL
  const ICON = {};
  G.itemIcon = (it, size) => {
    size = size || 56;
    const key = it.slot + '|' + (it.wtype || '') + '|' + it.rarity + '|' + size;
    if (ICON[key]) return ICON[key];
    const c = document.createElement('canvas'); c.width = c.height = size * 2;
    const x = c.getContext('2d'); x.scale(2, 2);
    const col = RAR[it.rarity].col;
    const g = x.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size * 0.7);
    g.addColorStop(0, G.rgba(col, 0.38)); g.addColorStop(1, G.rgba(col, 0.05));
    x.fillStyle = g; x.beginPath(); x.roundRect(1, 1, size - 2, size - 2, 8); x.fill();
    x.strokeStyle = G.rgba(col, 0.9); x.lineWidth = 2; x.stroke();
    x.save(); x.translate(size / 2, size / 2); x.scale(size / 56, size / 56);
    x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = '#1b1420'; x.lineWidth = 2.6;
    const fillStroke = (f) => { x.fillStyle = f; x.fill(); x.stroke(); };
    const s = it.slot;
    if (s === 'w' && it.wtype === 'ขวาน') {
      x.beginPath(); x.moveTo(-14, 18); x.lineTo(10, -14); x.lineTo(13, -11); x.lineTo(-11, 21); x.closePath(); fillStroke('#a8743e');
      x.beginPath(); x.moveTo(4, -20); x.quadraticCurveTo(22, -16, 20, 2); x.lineTo(8, -8); x.closePath(); fillStroke('#d8dde6');
    } else if (s === 'w') {
      x.rotate(-Math.PI / 4);
      x.beginPath(); x.moveTo(-3, -24); x.lineTo(3, -24); x.lineTo(3.5, 8); x.lineTo(-3.5, 8); x.closePath(); fillStroke('#e6ebf2');
      x.beginPath(); x.rect(-10, 8, 20, 4); fillStroke('#e0b040');
      x.beginPath(); x.rect(-2.5, 12, 5, 11); fillStroke('#5a3a2a');
    } else if (s === 'a') {
      x.beginPath(); x.arc(0, 4, 11, 0, G.TAU); fillStroke('#ffd166');
      x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4.5 : 9, an = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(Math.cos(an) * r, 4 + Math.sin(an) * r); } x.closePath(); fillStroke('#fff2b0');
      x.beginPath(); x.moveTo(-8, -14); x.lineTo(0, -6); x.lineTo(8, -14); x.lineWidth = 2; x.stroke();
    } else if (s === 'h') {
      x.beginPath(); x.ellipse(0, 6, 20, 6, 0, 0, G.TAU); fillStroke('#8a5a36');
      x.beginPath(); x.moveTo(-11, 5); x.quadraticCurveTo(-12, -14, 0, -15); x.quadraticCurveTo(12, -14, 11, 5); x.closePath(); fillStroke('#a8703f');
      x.beginPath(); x.rect(-11, 0, 22, 4); x.fillStyle = '#3a2418'; x.fill();
    } else if (s === 't') {
      x.beginPath(); x.moveTo(-8, -18); x.lineTo(8, -18); x.lineTo(18, -10); x.lineTo(14, -2); x.lineTo(10, -6); x.lineTo(10, 18); x.lineTo(-10, 18); x.lineTo(-10, -6); x.lineTo(-14, -2); x.lineTo(-18, -10); x.closePath(); fillStroke('#b33a3a');
      x.beginPath(); x.moveTo(-10, 2); x.lineTo(10, 2); x.moveTo(-10, 9); x.lineTo(10, 9); x.strokeStyle = '#e8c060'; x.lineWidth = 1.8; x.stroke();
    } else if (s === 'b') {
      x.beginPath(); x.moveTo(-12, -18); x.lineTo(12, -18); x.lineTo(13, 8); x.lineTo(3, 8); x.lineTo(0, -4); x.lineTo(-3, 8); x.lineTo(-13, 8); x.closePath(); fillStroke('#4a4458');
      x.beginPath(); x.roundRect(-16, 8, 13, 9, 3); fillStroke('#5a3a2a'); x.beginPath(); x.roundRect(3, 8, 13, 9, 3); fillStroke('#5a3a2a');
    } else {
      x.beginPath(); x.moveTo(0, -20); x.lineTo(17, -13); x.quadraticCurveTo(16, 10, 0, 21); x.quadraticCurveTo(-16, 10, -17, -13); x.closePath(); fillStroke('#7a8fa8');
      x.beginPath(); x.moveTo(0, -12); x.lineTo(0, 12); x.moveTo(-9, -2); x.lineTo(9, -2); x.strokeStyle = '#e0c060'; x.lineWidth = 3; x.stroke();
    }
    x.restore();
    return (ICON[key] = c.toDataURL());
  };
})();
