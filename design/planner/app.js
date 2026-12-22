/* Aldria build planner: the page. All numbers come from engine.js (same math as the balance tools). */
{
  'use strict';
  const D = window.ALDRIA_DATA;
  const E = window.AldriaEngine.create(D);
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SIN_COL = { 'เกียจคร้าน': '#45b3d6', 'ตะกละ': '#f08a3c', 'โลภ': '#e3c22b', 'ราคะ': '#ec5fa8', 'ริษยา': '#3fbf72', 'โทสะ': '#f0444f', 'หยิ่งผยอง': '#9b7cf2' };
  const SLOT = E.SLOT, SLOTS = E.SLOT_ORDER;
  const SET_SLOTS = [SLOT.w, SLOT.h, SLOT.a];
  const ELEMENTS = ['ไฟ', 'น้ำ', 'ลม', 'ดิน', 'พิษ', 'ศักดิ์สิทธิ์', 'มืด'];
  const KIND_TH = { pack: 'ฝูงมอน', elite: 'อีลิท + ลูกน้อง', miniboss: 'มินิบอส', boss: 'บอส' };
  const NOTE_KIND = { sig: 'ประจำแขนง', skill: 'สกิล', form: 'ร่างตื่น' };
  const NODE_KIND = { start: 'จุดเริ่ม', small: 'โหนดเล็ก', notable: 'โหนดเด่น', keystone: 'คีย์สโตน' };
  const STORE = 'aldria-planner-v1';

  // ------------------------------------------------------------ state
  const blankItems = () => { const slots = {}; for (const s of SLOTS) slots[s] = { aff: [], pow: null }; return { slots, set: null, shield: false }; };

  // a sample build as a typical player has it at level L (the same rules as the level curve in sim_builds.py):
  // first gems and runes that fit, 70% of tree points on its damage path and the rest along its defence plan,
  // legendaries (no boss set) with affixes and powers by level, and the ascendancy notables the curve picks
  function presetState(p, L) {
    return Object.assign({ v: 1, level: L, sin: p.sin, weapon: p.weapon }, E.presetAt(p, L),
                         { quality: null, dungeon: null, difficulty: 0 });
  }

  function clean(s) {
    if (!s || typeof s !== 'object') return null;
    const L = Math.max(1, Math.min(99, Math.round(Number(s.level) || 70)));
    const sin = E.SIN.has(s.sin) ? s.sin : D.sins[0].name;
    const weapon = D.weapons.some(w => w.types.includes(s.weapon)) ? s.weapon : 'ดาบ';
    const gems = (Array.isArray(s.gems) ? s.gems : []).filter((g, i, a) => E.GEM.has(g) && a.indexOf(g) === i).slice(0, 6);
    const runes = {};
    for (const g of gems) runes[g] = ((s.runes || {})[g] || []).filter(r => E.RUNE.has(r)).slice(0, 3);
    const nodes = (Array.isArray(s.nodes) ? s.nodes : []).filter(n => E.NODE.has(n) && E.NODE.get(n).kind !== 'start');
    const asc = E.ASC.has(s.asc) && E.ASC.get(s.asc).sin === sin ? s.asc : null;
    const notables = asc ? (s.notables || []).filter(n => E.ASC.get(asc).notables.some(x => x.name === n)) : [];
    const items = blankItems();
    const si = (s.items && s.items.slots) || {};
    for (const slot of SLOTS) {
      const it = si[slot] || {};
      items.slots[slot].aff = (it.aff || []).filter(a => Array.isArray(a) && E.AFF.has(a[0])).slice(0, 3)
        .map(a => (a[0] === 'res' ? [a[0], ELEMENTS.includes(a[1]) ? a[1] : 'ไฟ'] : [a[0]]));
      items.slots[slot].pow = E.PWR.has(it.pow) ? it.pow : null;
    }
    items.set = s.items && E.SET.has(s.items.set) ? s.items.set : null;
    items.shield = Boolean(s.items && s.items.shield);
    const quality = s.quality == null ? null : Math.max(0.5, Math.min(1.5, Number(s.quality) || 1));
    const dungeon = s.dungeon >= 1 && s.dungeon <= 7 ? s.dungeon : null;
    const difficulty = s.difficulty >= 0 && s.difficulty < 6 ? s.difficulty : 0;
    return { v: 1, level: L, sin, weapon, gems, runes, nodes: Array.from(new Set(nodes)), asc, notables, items, quality, dungeon, difficulty };
  }

  let S = null;
  const undoStack = [];
  function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* no storage */ } }
  function change(fn) {
    undoStack.push(JSON.stringify(S));
    if (undoStack.length > 80) undoStack.shift();
    fn(S);
    save();
    render();
  }
  function undo() {
    if (!undoStack.length) return;
    S = JSON.parse(undoStack.pop());
    save();
    render();
  }

  // ------------------------------------------------------------ planner state -> engine build
  const qOf = () => (S.quality == null ? E.qTypical(S.level) : S.quality);
  const affVal = key => E.affixFull(key, S.level) * qOf();
  const isSetSlot = slot => Boolean(S.items.set) && SET_SLOTS.includes(slot);
  const shieldOn = () => S.items.shield && E.shieldWeapon(S.weapon);

  function cfgOf() {
    const L = S.level, ti = E.tierAt(L);
    const runes = {};
    for (const g of S.gems) runes[g] = (S.runes[g] || []).map(r => [r, ti]);
    const slots = {};
    for (const slot of SLOTS) {
      const it = S.items.slots[slot];
      if (slot === SLOT.s && !shieldOn()) { slots[slot] = { aff: [], pow: null }; continue; }
      slots[slot] = { aff: it.aff.map(a => (a[1] ? [a[0], affVal(a[0]), a[1]] : [a[0], affVal(a[0])])),
                      pow: it.pow && !isSetSlot(slot) ? [it.pow, ti] : null };
    }
    return { title: 'บิ้วของฉัน', sin: S.sin, weapon: S.weapon, level: L, gems: S.gems.slice(), runes, nodes: S.nodes.slice(),
             asc: S.asc, notables: S.notables.slice(), items: { slots, set: S.items.set ? [S.items.set, ti] : null, shield: shieldOn() } };
  }

  function issuesOf(cfg) {
    const out = E.validate(cfg);
    const err = t => out.push({ t, w: false });
    for (const slot of SET_SLOTS) {
      if (!S.items.set) break;
      if (S.items.slots[slot].pow) err(`${slot} เป็นชิ้นเซ็ต ใส่พลังตำนานไม่ได้ (ไม่นับพลังนี้)`);
      if (S.items.slots[slot].aff.length > 2) err(`${slot} เป็นชิ้นเซ็ต มีค่าสุ่มได้ 2 ค่า`);
    }
    if (S.items.shield && !E.shieldWeapon(S.weapon)) err('อาวุธนี้ถือโล่ไม่ได้ (ไม่นับโล่)');
    return out;
  }

  // fit everything to the current level (slots, sockets, tree points, ascendancy points, affixes)
  function trimToLevel() {
    change(s => {
      const L = s.level;
      s.gems = s.gems.slice(0, E.slotsAt(L));
      for (const g of Object.keys(s.runes)) if (!s.gems.includes(g)) delete s.runes[g];
      for (const g of s.gems) s.runes[g] = (s.runes[g] || []).slice(0, E.socketsAt(L));
      s.nodes = s.nodes.slice(0, E.treePointsAt(L));
      const conn = E.connectedFrom(E.startNode(s.sin), s.nodes);
      s.nodes = s.nodes.filter(n => conn.has(n));
      s.notables = s.notables.slice(0, E.ascPointsAt(L) / 2);
      if (!s.notables.length) s.asc = s.asc && E.ascPointsAt(L) ? s.asc : null;
      for (const slot of SLOTS) {
        const cap = isSetSlot(slot) ? 2 : 3;
        s.items.slots[slot].aff = s.items.slots[slot].aff.slice(0, cap);
        if (isSetSlot(slot)) s.items.slots[slot].pow = null;
      }
      if (!E.shieldWeapon(s.weapon)) s.items.shield = false;
    });
  }

  // ------------------------------------------------------------ formatting
  const num = x => (x >= 1e6 ? (x / 1e6).toFixed(x >= 1e7 ? 1 : 2) + ' ล้าน' : x >= 100 ? Math.round(x).toLocaleString('th-TH') : x.toFixed(1));
  const pct = (x, d) => (x * 100).toFixed(d == null ? 0 : d) + '%';
  const sec = x => (x >= 100 ? Math.round(x) : x.toFixed(x < 10 ? 1 : 0)) + ' วิ';

  // ------------------------------------------------------------ header controls
  function renderTop() {
    $('lv').value = S.level;
    $('lvn').textContent = S.level;
    const wsel = $('weapon');
    if (!wsel.options.length) {
      wsel.innerHTML = D.weapons.map(g => `<optgroup label="${esc(g.group)}">${g.types.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}</optgroup>`).join('');
    }
    wsel.value = S.weapon;
    const psel = $('preset');
    if (!psel.options.length) {
      psel.innerHTML = '<option value="">โหลดบิ้วตัวอย่าง…</option>' + D.presets.map((p, i) => `<option value="${i}">${esc(p.title)} (${esc(p.sin)})</option>`).join('');
    }
    $('sins').innerHTML = D.sins.map(s => `<button type="button" class="sin" data-act="sin" data-v="${esc(s.name)}" style="color:${SIN_COL[s.name]}" aria-pressed="${s.name === S.sin}">${esc(s.name)}</button>`).join('');
    $('undo').disabled = !undoStack.length;
  }

  function renderSummary(rep, issues) {
    const box = $('sum');
    if (!rep) { box.innerHTML = '<div><b>-</b><span>ใส่เจมอย่างน้อย 1 อันเพื่อคำนวณ</span></div>'; return; }
    const boss = rep.fights.boss, [cls, word] = verdict(boss);
    box.innerHTML = [
      `<div><b>${num(rep.dps_st)}</b><span>DPS เป้าเดียว</span></div>`,
      `<div><b>${num(rep.dps_pk)}</b><span>DPS ฝูง (รวมทุกตัว)</span></div>`,
      rep.cmp ? `<div><b>×${rep.cmp.score.toFixed(2)}</b><span>คะแนนเคลียร์ดันเทียบบิ้วตัวอย่าง</span></div>` : '',
      `<div><b>${num(rep.fdef.max_hp)}</b><span>HP</span></div>`,
      `<div><b class="${cls}">${word}</b><span>บอสดัน ${rep.dungeon.no} (${esc(rep.difficulty.name)})</span></div>`,
      issues.some(i => !i.w) ? `<div><b class="bad">${issues.filter(i => !i.w).length}</b><span>เรื่องต้องแก้ในบิ้ว</span></div>` : '',
    ].join('');
  }

  // ------------------------------------------------------------ gems and runes
  function renderSinPower() {
    const s = E.SIN.get(S.sin);
    $('sinpower').innerHTML = `<h2 style="color:${SIN_COL[s.name]}">พลังบาป${esc(s.name)}</h2><p>${esc(s.power)}</p>
      <p class="note">คิดในตัวเลขแบบ: ${esc(s.expected)} · ต้นไม้เริ่มที่สาย ${esc(s.start_note)} · แขนงบาป: ${s.ascendancies.map(esc).join(', ')}</p>`;
  }

  function gemInfo(g) {
    const parts = [g.role_th, g.req_th, g.element];
    const lv = E.gemLevelAt(g, S.level);
    parts.push(lv ? `เจม Lv ${lv}` : `ต้องการ Lv ${g.lvl}`);
    if (g.cooldown_s) parts.push(`คูลดาวน์ ${g.cooldown_s} วิ`);
    if (g.sp_cost) parts.push(`SP ${g.sp_cost.L1}→${g.sp_cost.L20}`);
    if (g.reserve) parts.push(`จอง SP ${g.reserve}%`);
    if (g.hp_cost) parts.push(`HP ${g.hp_cost}%`);
    if (g.school) parts.push(g.chakra_reserve ? `จองจักระ ${g.chakra_reserve}` : g.chakra ? `จักระ ${g.chakra}` : 'ไม่เสียจักระ');
    if (g.damage) parts.push(`${g.damage.L1}→${g.damage.L20}% ${g.power} ${g.damage.kind}`);
    for (const f of g.effects) parts.push(`${f.label} ${f.L1}→${f.L20}`);
    return parts.map(esc).join(' · ') + `<br>${esc(g.desc)}${g.special.length ? ' · ' + g.special.map(esc).join(' · ') : ''}`;
  }

  function gemOptions(cur) {
    const shield = shieldOn();
    const used = new Set(S.gems.filter(g => g !== cur));
    const groups = {};
    for (const g of D.gems) {
      if (used.has(g.name)) continue;
      const ok = E.gemFitsWeapon(g, S.weapon, shield);
      if (!ok && g.name !== cur) continue;
      (groups[g.role_th] = groups[g.role_th] || []).push(g);
    }
    const opt = g => `<option value="${esc(g.name)}"${g.name === cur ? ' selected' : ''}>${esc(g.name)}${g.lvl > S.level ? ` (Lv ${g.lvl})` : ''}${E.gemFitsWeapon(g, S.weapon, shield) ? '' : ' (ใช้ไม่ได้)'}</option>`;
    return `<option value="">— ว่าง —</option>` + Object.entries(groups).map(([k, v]) => `<optgroup label="${esc(k)}">${v.map(opt).join('')}</optgroup>`).join('');
  }

  function runeOptions(gname, k) {
    const chosen = S.runes[gname] || [];
    const cur = chosen[k];
    const others = chosen.filter((_, i) => i !== k);
    const clearTaken = others.some(r => E.RUNE.get(r).kind === E.C.CLEAR);
    const groups = {};
    for (const r of E.runesFor(gname)) {
      if (others.includes(r.name)) continue;
      if (clearTaken && r.kind === E.C.CLEAR && r.name !== cur) continue;
      (groups[r.kind] = groups[r.kind] || []).push(r);
    }
    return `<option value="">— ว่าง —</option>` + Object.entries(groups).map(([kind, rs]) => `<optgroup label="${esc(kind)}">${rs.map(r => `<option value="${esc(r.name)}"${r.name === cur ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</optgroup>`).join('');
  }

  function renderGems(rep) {
    const L = S.level, slots = E.slotsAt(L), sockets = E.socketsAt(L), ti = E.tierAt(L);
    const share = rep ? rep.r.share_st : {};
    const total = Object.values(share).reduce((a, v) => a + v, 0) || 1;
    const unlock = ['', '', '', '', 'ปลดเมื่อชนะบอสดัน 3 (Lv 43)', 'ปลดเมื่อชนะบอสดัน 5 (Lv 71)'];
    let html = `<p class="note">ช่องสกิล ${slots}/6 · ช่องรูน ${sockets}/3 ต่อเจม · รูนขั้น ${['I', 'II', 'III'][ti]} (ขั้นขึ้นที่ Lv 35 และ 70) · ตัวเลขด้านขวาคือส่วนของ DPS เป้าเดียว</p>`;
    for (let i = 0; i < 6; i++) {
      const name = S.gems[i];
      if (i >= slots && !name) { html += `<div class="gem lock"><div class="gh"><span class="no">${i + 1}</span><span class="dim">ช่องที่ ${i + 1} ${unlock[i]}</span><span></span></div></div>`; continue; }
      if (i > S.gems.length) break;
      const g = name ? E.GEM.get(name) : null;
      const sh = g ? Object.entries(share).filter(([k]) => k === name).reduce((a, [, v]) => a + v, 0) / total : 0;
      html += `<div class="gem${i >= slots ? ' lock' : ''}"><div class="gh"><span class="no">${i + 1}</span>
        <select data-act="gem" data-i="${i}" aria-label="เจมช่องที่ ${i + 1}">${gemOptions(name)}</select>
        <span class="pct">${g && rep ? pct(sh) : ''}</span></div>`;
      if (g) {
        html += `<div class="gi">${gemInfo(g)}</div><div class="runes">`;
        for (let k = 0; k < sockets; k++) html += `<select data-act="rune" data-g="${esc(name)}" data-k="${k}" aria-label="รูนช่องที่ ${k + 1} ของ ${esc(name)}">${runeOptions(name, k)}</select>`;
        html += '</div>';
        const rs = (S.runes[name] || []);
        if (rs.length > sockets) html += `<div class="rt bad">รูนเกินช่อง: ${rs.slice(sockets).map(esc).join(', ')}</div>`;
        html += rs.slice(0, sockets).map(r => `<div class="rt">${esc(r)}: ${esc(E.RUNE.get(r).tiers[ti].text)}</div>`).join('');
      }
      html += '</div>';
    }
    $('gems').innerHTML = html;
  }

  // ------------------------------------------------------------ passive tree
  const svg = $('tree');
  const nodeEl = new Map(), edgeEl = [];
  const TREE_W = 2 * (Math.max(...D.tree.nodes.map(n => Math.hypot(n.x, n.y))) + 1.2);      // the whole tree with its labels
  let vb = { x: -TREE_W / 2, y: -TREE_W / 2, w: TREE_W, h: TREE_W };
  let selNode = null, searchHits = new Set();
  const NINJA_COL = '#b79bff', nodeCol = n => (n.ninja ? NINJA_COL : SIN_COL[n.sector]);          // the ninja nodes belong to no sin
  const nodePlace = n => (n.ninja ? (n.ninja === 'วงจักระ' ? 'วงจักระกลางต้นไม้' : 'ดอกนินจา ' + n.ninja) : 'ฝั่ง' + n.sector + (n.sector2 ? 'กับ' + n.sector2 : ''));

  function buildTree() {
    const NS = 'http://www.w3.org/2000/svg';
    const ge = document.createElementNS(NS, 'g'), gn = document.createElementNS(NS, 'g'), gt = document.createElementNS(NS, 'g');
    const defs = document.createElementNS(NS, 'defs'), two = new Map();
    const fillOf = n => {                                   // a node that belongs to two sins is half and half
      if (n.ninja || !n.sector2) return nodeCol(n);
      const id = 'two' + n.sector + n.sector2;
      if (!two.has(id)) {
        two.set(id, 'half' + two.size);
        const g = document.createElementNS(NS, 'linearGradient');
        g.id = two.get(id);
        const r = Math.hypot(n.x, n.y), dx = -n.y / r / 2, dy = n.x / r / 2;          // each colour on its own sin's side
        g.setAttribute('x1', 0.5 - dx); g.setAttribute('y1', 0.5 - dy); g.setAttribute('x2', 0.5 + dx); g.setAttribute('y2', 0.5 + dy);
        for (const [at, sin] of [[0, n.sector], [0.5, n.sector], [0.5, n.sector2], [1, n.sector2]]) {
          const st = document.createElementNS(NS, 'stop');
          st.setAttribute('offset', at); st.setAttribute('stop-color', SIN_COL[sin]);
          g.appendChild(st);
        }
        defs.appendChild(g);
      }
      return `url(#${two.get(id)})`;
    };
    for (const [a, b] of D.tree.edges) {
      const A = E.NODE.get(a), B = E.NODE.get(b);
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', A.x); l.setAttribute('y1', A.y); l.setAttribute('x2', B.x); l.setAttribute('y2', B.y);
      l.setAttribute('class', 'e');
      ge.appendChild(l); edgeEl.push([a, b, l]);
    }
    for (const n of D.tree.nodes) {
      let el;
      const r = { start: 0.36, keystone: 0.36, notable: 0.26, small: 0.15 }[n.kind];
      if (n.kind === 'keystone') {
        el = document.createElementNS(NS, 'polygon');
        el.setAttribute('points', [[0, -r], [r, 0], [0, r], [-r, 0]].map(([x, y]) => `${n.x + x},${n.y + y}`).join(' '));
      } else {
        el = document.createElementNS(NS, 'circle');
        el.setAttribute('cx', n.x); el.setAttribute('cy', n.y); el.setAttribute('r', r);
      }
      el.setAttribute('fill', fillOf(n));
      el.dataset.id = n.id;
      const t = document.createElementNS(NS, 'title');
      t.textContent = n.name;
      el.appendChild(t);
      gn.appendChild(el); nodeEl.set(n.id, el);
      if (n.kind === 'start') {                               // the sin's name at the rim, in line with its start
        const len = Math.hypot(n.x, n.y), at = TREE_W / 2 - 0.75;
        const tx = document.createElementNS(NS, 'text');
        tx.setAttribute('x', n.x / len * at); tx.setAttribute('y', n.y / len * at + 0.15);
        tx.textContent = n.sector;
        gt.appendChild(tx);
      }
    }
    svg.append(defs, ge, gn, gt);
  }

  function setVB() { svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`); }
  function fitTree() {
    const r = svg.getBoundingClientRect();
    const aspect = r.width && r.height ? r.width / r.height : 1;
    const size = TREE_W;
    if (aspect >= 1) { vb.h = size; vb.w = size * aspect; } else { vb.w = size; vb.h = size / aspect; }
    vb.x = -vb.w / 2; vb.y = -vb.h / 2 - 0.4;
    setVB();
  }
  function svgPoint(cx, cy) {
    const m = svg.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }
  function zoomAt(f, cx, cy) {
    const p = cx == null ? { x: vb.x + vb.w / 2, y: vb.y + vb.h / 2 } : svgPoint(cx, cy);
    const nw = Math.max(3, Math.min(TREE_W * 1.7, vb.w * f));
    const k = nw / vb.w;
    vb.x = p.x - (p.x - vb.x) * k; vb.y = p.y - (p.y - vb.y) * k; vb.w = nw; vb.h *= k;
    setVB();
  }

  function haveSet() { return new Set([E.startNode(S.sin), ...S.nodes]); }
  function removalOf(id) {
    const rest = S.nodes.filter(x => x !== id);
    const conn = E.connectedFrom(E.startNode(S.sin), rest);
    return S.nodes.filter(x => x === id || !conn.has(x));
  }

  function renderTree() {
    const have = haveSet(), start = E.startNode(S.sin);
    const path = selNode != null && !have.has(selNode) ? new Set(E.pathTo(selNode, have) || []) : new Set();
    for (const [id, el] of nodeEl) {
      const n = E.NODE.get(id);
      const c = ['n', n.kind];
      if (id === start) c.push('start');
      else if (have.has(id)) c.push('on');
      if (path.has(id)) c.push('path');
      if (searchHits.has(id)) c.push('hit');
      if (id === selNode) c.push('sel');
      el.setAttribute('class', c.join(' '));
    }
    for (const [a, b, l] of edgeEl) l.setAttribute('class', have.has(a) && have.has(b) ? 'e on' : 'e');
    const used = S.nodes.length, max = E.treePointsAt(S.level);
    $('pts').innerHTML = `<span class="${used > max ? 'bad' : ''}">ใช้ ${used} / ${max} แต้ม</span>`;
    const box = $('tinfo');
    if (selNode == null) {
      box.innerHTML = `<div class="dim">${searchHits.size ? `พบ ${searchHits.size} โหนด (เรืองแสงสีเหลือง)` : 'แตะโหนดเพื่อดูผลของโหนดนั้น'}</div><span></span>`;
      return;
    }
    const n = E.NODE.get(selNode);
    let btn = '';
    if (selNode === start) btn = '';
    else if (n.kind === 'start' && !have.has(selNode)) btn = '<span class="dim">จุดเริ่มของบาปอื่น ลงแต้มและเดินผ่านไม่ได้</span>';
    else if (have.has(selNode)) btn = `<button type="button" data-act="tdel">เอาออก (−${removalOf(selNode).length})</button>`;
    else {
      const p = E.pathTo(selNode, have);
      btn = p ? `<button type="button" data-act="tadd">เพิ่ม (+${p.length} แต้ม)</button>` : '';
    }
    box.innerHTML = `<div><b style="color:${nodeCol(n)}">${esc(n.name)}</b> <span class="dim">· ${esc(NODE_KIND[n.kind])} · ${esc(nodePlace(n))}</span><br>${esc(n.text)}</div>${btn}`;
  }

  function treeAdd(id) {
    const p = E.pathTo(id, haveSet());
    if (p && p.length) change(s => { s.nodes = s.nodes.concat(p); });
  }
  function treeDel(id) {
    const gone = new Set(removalOf(id));
    change(s => { s.nodes = s.nodes.filter(x => !gone.has(x)); });
  }

  // pan, pinch and click on the tree
  const ptrs = new Map();
  let downAt = null, moved = false, pinch = null;
  svg.addEventListener('pointerdown', e => {
    svg.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 1) { downAt = { x: e.clientX, y: e.clientY, t: e.target }; moved = false; }
    if (ptrs.size === 2) { const [a, b] = Array.from(ptrs.values()); pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; }
  });
  svg.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return;
    const prev = ptrs.get(e.pointerId);
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2 && pinch) {
      const [a, b] = Array.from(ptrs.values());
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d > 0) zoomAt(pinch.d / d, (a.x + b.x) / 2, (a.y + b.y) / 2);
      pinch.d = d; moved = true;
      return;
    }
    if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) moved = true;
    if (moved) {
      const r = svg.getBoundingClientRect();
      const k = Math.max(vb.w / r.width, vb.h / r.height);
      vb.x -= (e.clientX - prev.x) * k; vb.y -= (e.clientY - prev.y) * k;
      setVB();
      svg.classList.add('drag');
    }
  });
  const up = e => {
    ptrs.delete(e.pointerId);
    if (ptrs.size < 2) pinch = null;
    if (ptrs.size === 0) {
      svg.classList.remove('drag');
      if (!moved && downAt) {
        const t = downAt.t.closest && downAt.t.closest('[data-id]');
        selNode = t ? Number(t.dataset.id) : null;
        renderTree();
      }
      downAt = null;
    }
  };
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);
  svg.addEventListener('dblclick', e => {
    const t = e.target.closest('[data-id]');
    if (!t) return;
    const id = Number(t.dataset.id);
    if (E.NODE.get(id).kind === 'start') return;
    selNode = id;
    if (haveSet().has(id)) treeDel(id); else treeAdd(id);
  });
  svg.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.deltaY > 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });

  // ------------------------------------------------------------ ascendancy
  function renderAsc() {
    const L = S.level, max = E.ascPointsAt(L) / 2;
    const ascs = D.ascs.filter(a => a.sin === S.sin);
    let html = `<h2>แขนงบาปของ${esc(S.sin)}</h2><p class="note">เลือกได้ ${max} โหนดที่ Lv ${L} (แต้มแขนงปลดจากบอสดัน 2, 4, 6 และ 7: ได้ 1, 2, 3, 4 โหนด) · เลือกแล้ว ${S.notables.length}</p><div class="asc">`;
    for (const a of ascs) {
      const on = S.asc === a.name;
      html += `<div><label class="opt"><input type="radio" name="asc" data-act="asc" value="${esc(a.name)}"${on ? ' checked' : ''}><span><b>${esc(a.name)}</b><small>${esc(a.from_class)} · สายแท็ก ${esc(a.skill_tag)}</small></span></label>`;
      for (const n of a.notables) {
        const chk = on && S.notables.includes(n.name);
        const dis = !on || (!chk && S.notables.length >= max);
        html += `<label class="opt${dis ? ' dis' : ''}"><input type="checkbox" data-act="notable" value="${esc(n.name)}"${chk ? ' checked' : ''}${dis ? ' disabled' : ''}><span><b>${esc(n.name)}</b> <span class="dim">· ${esc(NOTE_KIND[n.kind] || n.kind)}</span><small>${esc(n.text)}</small></span></label>`;
      }
      html += '</div>';
    }
    $('asc').innerHTML = html + '</div>';
  }

  // ------------------------------------------------------------ items
  function affText(a, v) {
    const val = a.unit === '%' ? `+${v.toFixed(v < 1 ? 2 : 1)}%` : `+${v.toFixed(v < 10 ? 1 : 0)}`;
    return val;
  }

  function renderItems() {
    const L = S.level, ti = E.tierAt(L), q = qOf();
    const qs = [null, 0.5, 0.75, 1, 1.25, 1.5];
    $('itemtop').innerHTML = `<h2>ไอเท็ม</h2>
      <p class="note">ค่าสุ่มคิดที่เลเวลไอเท็ม = เลเวลตัวละคร (Lv ${L}) พลังตำนานและเซ็ตขั้น ${['I', 'II', 'III'][ti]} ตำนานมีค่าสุ่ม 3 ค่าและพลัง 1 อัน ชิ้นเซ็ตบอสมีค่าสุ่ม 2 ค่า พลังเดียวกันใส่ได้ชิ้นเดียว</p>
      <div class="fsel">
        <label>คุณภาพค่าสุ่ม<select id="quality" data-act="quality">${qs.map(x => `<option value="${x == null ? '' : x}"${S.quality === x ? ' selected' : ''}>${x == null ? `ผู้เล่นทั่วไป (${pct(E.qTypical(L))})` : pct(x) + (x > 1 ? ' (ตีบวก/ค่ายิ่งใหญ่)' : '')}</option>`).join('')}</select></label>
        <label>เซ็ตบอส (อาวุธ หมวก เครื่องประดับ)<select id="setsel" data-act="set"><option value="">ไม่ใส่เซ็ต</option>${D.sets.map(s => `<option value="${esc(s.name)}"${S.items.set === s.name ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
      </div>
      ${S.items.set ? (() => { const s = E.SET.get(S.items.set); return `<p class="ptxt">2 ชิ้น: ${esc(s.two)}<br>3 ชิ้น: ${esc(s.tiers[ti].text)}</p>`; })() : ''}
      <div class="row">
        ${E.shieldWeapon(S.weapon) ? `<label class="opt" style="margin:0"><input type="checkbox" data-act="shield"${S.items.shield ? ' checked' : ''}><span>ถือโล่มือรอง</span></label>` : '<span class="note">อาวุธนี้ถือโล่ไม่ได้</span>'}
        <button type="button" data-act="typdef">ใส่ของป้องกันแบบผู้เล่นทั่วไป</button>
        <button type="button" data-act="clearitems">ล้างไอเท็ม</button>
      </div>`;
    let html = '';
    for (const slot of SLOTS) {
      if (slot === SLOT.s && !shieldOn()) continue;
      const it = S.items.slots[slot];
      const setPiece = isSetSlot(slot);
      const cap = setPiece ? 2 : 3;
      const pool = E.affixPool(slot, S.weapon);
      html += `<div class="slot"><h3>${esc(slot)}${setPiece ? ' <span class="dim">· ชิ้นเซ็ต</span>' : ''}</h3>`;
      for (let k = 0; k < cap; k++) {
        const cur = it.aff[k];
        const used = new Set(it.aff.filter((_, i) => i !== k).map(a => a[0]));
        const opts = `<option value="">— ค่าสุ่ม —</option>` + pool.filter(a => !used.has(a.key)).map(a => `<option value="${esc(a.key)}"${cur && cur[0] === a.key ? ' selected' : ''}>${esc(a.text)}</option>`).join('');
        const a = cur ? E.AFF.get(cur[0]) : null;
        const elSel = a && a.key === 'res' ? `<select data-act="affel" data-s="${esc(slot)}" data-k="${k}" aria-label="ธาตุที่ต้าน">${ELEMENTS.map(x => `<option${cur[1] === x ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select>` : '';
        html += `<div class="ar${elSel ? ' el' : ''}"><select data-act="aff" data-s="${esc(slot)}" data-k="${k}" aria-label="${esc(slot)} ค่าสุ่มที่ ${k + 1}">${opts}</select>${elSel}<b>${a ? affText(a, E.affixFull(a.key, L) * q) : ''}</b></div>`;
      }
      if (it.aff.length > cap) html += `<div class="ptxt bad">ค่าสุ่มเกิน ${cap} ค่า: ${it.aff.slice(cap).map(a => esc(a[0])).join(', ')}</div>`;
      if (setPiece) html += `<p class="ptxt">ชิ้นเซ็ตไม่มีพลังตำนาน${it.pow ? ` (พลัง ${esc(it.pow)} ไม่ถูกนับ)` : ''}</p>`;
      else {
        const pp = E.powerPool(slot);
        const usedP = new Set(SLOTS.filter(s2 => s2 !== slot).map(s2 => S.items.slots[s2].pow).filter(Boolean));
        const cats = {};
        for (const p of pp) if (!usedP.has(p.name)) (cats[p.cat_th] = cats[p.cat_th] || []).push(p);
        html += `<div class="ar" style="grid-template-columns:minmax(0,1fr)"><select data-act="pow" data-s="${esc(slot)}" aria-label="${esc(slot)} พลังตำนาน"><option value="">— พลังตำนาน —</option>${Object.entries(cats).map(([c, ps]) => `<optgroup label="${esc(c)}">${ps.map(p => `<option value="${esc(p.name)}"${it.pow === p.name ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</optgroup>`).join('')}</select></div>`;
        if (it.pow) html += `<p class="ptxt">${esc(E.PWR.get(it.pow).tiers[ti].text)}</p>`;
      }
      html += '</div>';
    }
    $('slots').innerHTML = html;
  }

  // ------------------------------------------------------------ results
  function verdict(f) {
    if (f.lost < 0.6) return ['ok', 'สบาย'];
    if (f.lost < 1) return ['mid', 'เสี่ยง'];
    if (f.lost_skilled < 1) return ['mid', 'ต้องหลบเก่ง'];
    return ['bad', 'ไม่รอด'];
  }
  const bar = (label, v, txt, plain) => `<div class="bar"><span>${esc(label)}</span><u class="${plain ? 'plain' : ''}"><i style="width:${Math.max(1, Math.min(100, plain ? v * 100 : v * 50)).toFixed(1)}%"></i></u><em>${txt}</em></div>`;

  function renderResults(rep, cfg, issues) {
    let html = '';
    const errs = issues.filter(i => !i.w), notes = issues.filter(i => i.w);
    if (errs.length) {
      html += `<div class="card iss"><h2>เรื่องต้องแก้ในบิ้ว</h2><ul>${errs.map(i => `<li>${esc(i.t)}</li>`).join('')}</ul><button type="button" data-act="trim">ตัดให้พอดีเลเวล ${S.level}</button></div>`;
    }
    if (notes.length) html += `<div class="card"><h3 style="margin-top:0">หมายเหตุ</h3><ul class="note">${notes.map(i => `<li>${esc(i.t)}</li>`).join('')}</ul></div>`;
    if (!rep) { $('res').innerHTML = html + '<div class="card"><h2>ยังไม่มีเจม</h2><p>เลือกเจมในแท็บสกิลและรูน หรือโหลดบิ้วตัวอย่างจากด้านบน</p></div>'; return; }
    const r = rep.r;
    html += `<div class="card"><h2>ความแรงที่ Lv ${S.level}</h2><div class="big">
      <div><b>${num(rep.dps_st)}</b><span>DPS เป้าเดียว (×${rep.x_st.toFixed(1)} ของสกิลหลักเปล่า)</span></div>
      <div><b>${num(rep.dps_pk)}</b><span>DPS ฝูง รวมทุกตัว (×${rep.x_pk.toFixed(1)})</span></div></div>`;
    if (rep.cmp) {
      html += `<h3>เทียบค่าเฉลี่ยบิ้วตัวอย่าง 14 แบบที่เลเวลนี้ (เส้นประ = เท่ากัน)</h3><div class="bars">
        ${bar('เป้าเดียว', rep.cmp.st, '×' + rep.cmp.st.toFixed(2))}${bar('ฝูง', rep.cmp.pk, '×' + rep.cmp.pk.toFixed(2))}${bar('คะแนนเคลียร์ดัน', rep.cmp.score, '×' + rep.cmp.score.toFixed(2))}</div>
        <p class="note">บิ้วตัวอย่างใส่ไอเท็มแบบผู้เล่นทั่วไปตามเลเวล คะแนนเคลียร์ดันในเกณฑ์สมดุลคือ 0.85–1.15</p>`;
    }
    if (r.chakra && r.chakra.want > r.chakra.have * 1.02) html += `<p class="mid">จักระไม่พอ สกิลนินจาอยากใช้ ${r.chakra.want.toFixed(1)} ต่อวิ แต่ได้ ${r.chakra.have.toFixed(1)} ต่อวิ จึงใช้ได้ราว ${pct(r.chakra.have / r.chakra.want)} ของที่คูลดาวน์พร้อม</p>`;
    if (r.starve > 0.005) html += `<p class="mid">SP ไม่พอ ${pct(r.starve)} ของเวลา (ต้องตีปกติแทน) ลองใส่ SP สูงสุด ฟื้น SP หรือลด SP ที่ใช้</p>`;
    const total = Object.values(r.share_st).reduce((a, v) => a + v, 0) || 1;
    const rows = Object.entries(r.share_st).sort((a, b) => b[1] - a[1]).filter(([, v]) => v / total > 0.004);
    const label = k => (k === 'proc' ? 'ดาเมจเสริม (ต้นไม้ แขนง ไอเท็ม)' : k === 'basic' ? 'ตีปกติ (SP ไม่พอ)' : k);
    html += `<h3>DPS เป้าเดียวมาจาก</h3><div class="bars">${rows.map(([k, v]) => bar(label(k), v / total, pct(v / total), true)).join('')}</div></div>`;

    const d = rep.fdef, L = S.level, Lm = rep.fights.boss.L;
    const dodge = Math.min(D.survival.PLAYER.dodge_cap, 1 - (1 - E.dodgeOf(d.flee, Lm)) * (1 - (d.dodge_extra || 0)));
    const onhit = E.onhitPs(d, 1);
    html += `<div class="card"><h2>ป้องกัน</h2><div class="kv">
      <span>HP สูงสุด</span><span>${num(d.max_hp)}</span>
      <span>DEF ลดดาเมจกายภาพ (มอน Lv ${Lm})</span><span>${Math.round(d.def_)} · ${pct(E.cut(d.def_, Lm))}</span>
      <span>MDEF ลดดาเมจเวท</span><span>${Math.round(d.mdef)} · ${pct(E.cut(d.mdef, Lm))}</span>
      <span>หลบตีปกติ (FLEE ${Math.round(d.flee)})</span><span>${pct(dodge)}</span>
      <span>บล็อก (โล่ ดาเมจ −60%)</span><span>${pct(d.block)}</span>
      <span>ดาเมจที่รับ −</span><span>${pct(1 - (1 - d.dr) * (d.less == null ? 1 : d.less))}</span>
      <span>ฟื้นจากการตี ต่อวิ (เพดาน 3%)</span><span>${pct(onhit, 1)}</span>
      <span>ฟื้น HP ต่อวิ + ฮีลและโล่จากเจม</span><span>${pct(d.regen, 1)} ${d.heal ? (d.heal > 0 ? '+' : '') + pct(d.heal, 1) : ''}</span>
      ${d.kill_heal ? `<span>ฟื้นต่อการฆ่า</span><span>${pct(d.kill_heal, 1)}</span>` : ''}
      ${d.aggro ? `<span>มินเนียนดึงการตีปกติ</span><span>${pct(d.aggro)}</span>` : ''}
      ${Object.keys(d.res_el || {}).length ? `<span>ต้านธาตุ</span><span>${Object.entries(d.res_el).map(([k, v]) => esc(k) + ' ' + pct(v)).join(' ')}</span>` : ''}
    </div>${d.gem_sources.length ? `<p class="note">การฟื้นและป้องกันจากเจม: ${d.gem_sources.map(esc).join(', ')}</p>` : ''}
    ${d.notes.length ? `<p class="note">ไม่ได้นับในตัวเลข (ทำงานตามเงื่อนไข): ${d.notes.map(esc).join(', ')}</p>` : ''}</div>`;

    const dun = rep.dungeon;
    const kt = D.survival.KILL_TARGET, frac = (dun.no - 1) / 6;
    const target = k => (kt[k] && !S.difficulty ? Math.round(kt[k][0] + (kt[k][1] - kt[k][0]) * frac) : null);
    html += `<div class="card"><h2>สู้มอน</h2><div class="fsel">
      <label>ดัน<select id="dunsel" data-act="dungeon"><option value="">ตามเลเวล (ดัน ${E.dungeonForLevel(L)})</option>${D.survival.DUNGEONS.map(x => `<option value="${x.no}"${S.dungeon === x.no ? ' selected' : ''}>ดัน ${x.no} ${esc(x.name)} (Lv ${x.lv[0]}–${x.lv[1]})</option>`).join('')}</select></label>
      <label>ความยาก<select id="difsel" data-act="difficulty">${D.survival.DIFFICULTY.map((x, i) => `<option value="${i}"${S.difficulty === i ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label></div>
      <div class="scroll"><table><thead><tr><th>การสู้</th><th>เวลาฆ่า</th><th>เสีย HP</th><th>หลบเก่ง</th><th>ผล</th></tr></thead><tbody>`;
    for (const k of ['pack', 'elite', 'miniboss', 'boss']) {
      const f = rep.fights[k], [cls, word] = verdict(f), tg = target(k);
      html += `<tr><td>${KIND_TH[k]}<br><span class="dim">Lv ${f.L}</span></td><td class="n">${sec(f.kill_s)}${tg ? `<br><span class="dim">เป้า ${tg} วิ</span>` : ''}</td><td class="n ${f.lost >= 1 ? 'bad' : ''}">${pct(f.lost)}</td><td class="n">${pct(f.lost_skilled)}</td><td class="${cls}">${word}</td></tr>`;
    }
    html += '</tbody></table></div>';
    const b = rep.burst;
    html += `<p class="note">ตีปกติของบอส 1 ครั้ง = ${pct(b.basic, 1)} ของ HP${b.big ? ` · ท่าแรงสุด ${esc(b.big.name)} = ${pct(b.big.share)}` : ''}${b.lethal ? ` · ท่าตาย ${esc(b.lethal.name)} = ${pct(b.lethal.share)}${b.lethal.share >= 1 ? ' (ตายถ้าไม่หลบตามกลไก)' : ' (รอดได้ 1 ครั้ง)'}` : ''}</p>
      <p class="note">เสีย HP = ดาเมจที่รับตลอดการสู้หักการฟื้น เทียบ HP สูงสุด ผู้เล่นทั่วไปโดนท่าที่มีวงเตือน 30–40% หลบเก่งโดนครึ่งหนึ่ง เกิน 100% คือตาย ทุกการสู้เริ่มที่ HP เต็ม${S.difficulty ? '' : ' เป้าของเกมคือบิ้วทั่วไปเสียราวครึ่งหนึ่งกับบอส'}</p></div>`;
    $('res').innerHTML = html;
  }

  // ------------------------------------------------------------ render all
  function render() {
    const cfg = cfgOf();
    let rep = null;
    try { rep = cfg.gems.length ? E.report(cfg, { dungeon: S.dungeon, difficulty: S.difficulty }) : null; } catch (e) { console.error(e); }
    const issues = issuesOf(cfg);
    renderTop();
    renderSummary(rep, issues);
    renderSinPower();
    renderGems(rep);
    renderTree();
    renderAsc();
    renderItems();
    renderResults(rep, cfg, issues);
  }

  // ------------------------------------------------------------ events
  document.addEventListener('change', e => {
    const t = e.target, act = t.dataset && t.dataset.act;
    if (t.id === 'weapon') { change(s => { s.weapon = t.value; if (!E.shieldWeapon(s.weapon)) s.items.shield = false; }); return; }
    if (t.id === 'preset') {
      const p = D.presets[Number(t.value)];
      t.value = '';
      if (p) change(s => Object.assign(s, presetState(p, s.level)));
      return;
    }
    if (!act) return;
    if (act === 'gem') {
      const i = Number(t.dataset.i), v = t.value;
      change(s => {
        const old = s.gems[i];
        if (v) { if (i < s.gems.length) s.gems[i] = v; else s.gems.push(v); s.runes[v] = old && old !== v ? [] : (s.runes[v] || []); }
        else s.gems.splice(i, 1);
        if (old && old !== v) delete s.runes[old];
      });
    } else if (act === 'rune') {
      const g = t.dataset.g, k = Number(t.dataset.k), v = t.value;
      change(s => { const rs = (s.runes[g] || []).slice(); if (v) rs[k] = v; else rs.splice(k, 1); s.runes[g] = rs.filter(Boolean); });
    } else if (act === 'asc') change(s => { s.asc = t.value; s.notables = []; });
    else if (act === 'notable') change(s => { s.notables = t.checked ? s.notables.concat([t.value]) : s.notables.filter(n => n !== t.value); });
    else if (act === 'quality') change(s => { s.quality = t.value === '' ? null : Number(t.value); });
    else if (act === 'set') change(s => {
      s.items.set = t.value || null;
      if (!s.items.set) return;
      for (const slot of SET_SLOTS) {
        const it = s.items.slots[slot];
        it.aff = it.aff.slice(0, 2);
        const pw = it.pow && E.PWR.get(it.pow);
        it.pow = null;
        if (pw && pw.cat !== 'atk') {          // a support or defence power moves to a free slot that takes it
          const free = [SLOT.t, SLOT.b, SLOT.s].find(x => !s.items.slots[x].pow && pw.slots.includes(x) && (x !== SLOT.s || (s.items.shield && E.shieldWeapon(s.weapon))));
          if (free) s.items.slots[free].pow = pw.name;
        }
      }
    });
    else if (act === 'shield') change(s => { s.items.shield = t.checked; });
    else if (act === 'aff') {
      const slot = t.dataset.s, k = Number(t.dataset.k), v = t.value;
      change(s => { const a = s.items.slots[slot].aff.slice(); if (v) a[k] = v === 'res' ? [v, 'ไฟ'] : [v]; else a.splice(k, 1); s.items.slots[slot].aff = a.filter(Boolean); });
    } else if (act === 'affel') {
      const slot = t.dataset.s, k = Number(t.dataset.k);
      change(s => { s.items.slots[slot].aff[k] = ['res', t.value]; });
    } else if (act === 'pow') change(s => { s.items.slots[t.dataset.s].pow = t.value || null; });
    else if (act === 'dungeon') change(s => { s.dungeon = t.value ? Number(t.value) : null; });
    else if (act === 'difficulty') change(s => { s.difficulty = Number(t.value); });
  });

  document.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;
    const act = t.dataset.act;
    if (act === 'sin') { const v = t.dataset.v; if (v !== S.sin) change(s => { s.sin = v; s.nodes = []; s.asc = null; s.notables = []; }); selNode = null; }
    else if (act === 'tadd' && selNode != null) treeAdd(selNode);
    else if (act === 'tdel' && selNode != null) treeDel(selNode);
    else if (act === 'trim') trimToLevel();
    else if (act === 'typdef') {
      change(s => {
        const td = E.typicalDefenceItems(s.weapon, s.level, s.quality);
        s.items.slots[SLOT.t].aff = td.t.map(([k]) => [k]);
        s.items.slots[SLOT.b].aff = td.b.map(([k]) => [k]);
        const hOff = s.items.slots[SLOT.h].aff.filter(a => !['hp', 'def', 'mdef', 'res'].includes(a[0])).slice(0, 1);
        s.items.slots[SLOT.h].aff = hOff.concat(td.h.map(([k]) => [k])).slice(0, 3);
        if (td.tp && !s.items.slots[SLOT.t].pow) s.items.slots[SLOT.t].pow = td.tp[0];
        if (td.bp && !s.items.slots[SLOT.b].pow) s.items.slots[SLOT.b].pow = td.bp[0];
        if (E.shieldWeapon(s.weapon)) s.items.shield = true;
      });
    } else if (act === 'clearitems') change(s => { s.items = blankItems(); });
    else if (t.dataset.tab) selectTab(t.dataset.tab);
  });

  $('lv').addEventListener('pointerdown', () => { undoStack.push(JSON.stringify(S)); });
  $('lv').addEventListener('keydown', () => { undoStack.push(JSON.stringify(S)); });
  $('lv').addEventListener('input', () => { S.level = Number($('lv').value); save(); render(); });
  $('undo').addEventListener('click', undo);
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); undo(); }
  });
  $('tsearch').addEventListener('input', () => {
    const q = $('tsearch').value.trim();
    searchHits = new Set(q ? D.tree.nodes.filter(n => (n.name + ' ' + n.text + (n.ninja ? ' นินจา ' + n.ninja : '')).includes(q)).map(n => n.id) : []);
    renderTree();
  });
  $('tfit').addEventListener('click', fitTree);
  $('treset').addEventListener('click', () => { selNode = null; change(s => { s.nodes = []; }); });
  $('zin').addEventListener('click', () => zoomAt(1 / 1.3));
  $('zout').addEventListener('click', () => zoomAt(1.3));

  function selectTab(name) {
    for (const b of document.querySelectorAll('#tabs button')) b.setAttribute('aria-selected', String(b.dataset.tab === name));
    for (const p of document.querySelectorAll('.pane')) p.classList.toggle('on', p.id === 'p-' + name);
    $('res').classList.toggle('hide', name !== 'res');
    if (name === 'tree') requestAnimationFrame(fitTree);
  }

  // build code (copy / paste)
  const encode = s => 'ALDRIA1:' + btoa(unescape(encodeURIComponent(JSON.stringify(s))));
  function decode(txt) {
    const m = txt.trim().match(/^ALDRIA1:([A-Za-z0-9+/=]+)$/);
    if (!m) return null;
    try { return clean(JSON.parse(decodeURIComponent(escape(atob(m[1]))))); } catch (e) { return null; }
  }
  $('code').addEventListener('click', () => { $('codeout').value = encode(S); $('copied').textContent = ''; $('loaderr').textContent = ''; $('dlg').classList.add('on'); });
  $('close').addEventListener('click', () => $('dlg').classList.remove('on'));
  $('dlg').addEventListener('click', e => { if (e.target === $('dlg')) $('dlg').classList.remove('on'); });
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('codeout').value); $('copied').textContent = 'คัดลอกแล้ว'; }
    catch (e) { $('codeout').select(); $('copied').textContent = 'กด Ctrl+C เพื่อคัดลอก'; }
  });
  $('load').addEventListener('click', () => {
    const s = decode($('codein').value);
    if (!s) { $('loaderr').textContent = 'รหัสไม่ถูกต้อง'; return; }
    change(st => Object.assign(st, s));
    $('dlg').classList.remove('on');
  });

  // ------------------------------------------------------------ start
  function start(data) {
    let s = data && data.level ? clean(data) : null;
    if (!s) { try { s = clean(JSON.parse(localStorage.getItem(STORE) || 'null')); } catch (e) { s = null; } }
    S = s || presetState(D.presets[0], 70);
    buildTree();
    render();
    fitTree();
    const hot = window.claude && window.claude.hot;
    if (hot && hot.snapshot) hot.snapshot(() => S);
    addEventListener('resize', () => { if (document.querySelector('#p-tree.on')) fitTree(); });
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
