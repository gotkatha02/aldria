'use strict';
{
  const E = AldriaEngine.create(ALDRIA_DATA), C = AldriaItemsConfig, D = AldriaItemsData;
  const sys = AldriaItems.create(D, C, E);
  const { w: W, h: H, t: T, b: B, a: A, s: O } = sys.SLOT;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const n0 = x => Math.round(x).toLocaleString('en-US');
  const short = { [B]: 'กางเกง', [O]: 'โล่' }, sn = s => short[s] || s;
  const KEY = 'aldria-items-v1', PRESETS = E.D.presets;
  const ICON = {
    [W]: 'M25 5l2 0 0 2-14 14-4-4zM7 15l8 8M10 20l-5 5', [H]: 'M5 21c0-9 4-15 11-15s11 6 11 15zM16 6v9M5 21h22v4H5z',
    [T]: 'M11 5l-7 4 3 7 3-2v13h12V14l3 2 3-7-7-4c-2 4-8 4-10 0z', [B]: 'M9 5h14l2 22h-6l-3-14-3 14H7zM9 9h14',
    [A]: 'M16 12a8 8 0 1 0 .1 0zM12 5h8l2 3-6 5-6-5z', [O]: 'M16 4l11 4c0 10-3 16-11 20C8 24 5 18 5 8zM16 4v24M6 14h20',
  };
  const icon = s => `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${ICON[s]}"/></svg>`;
  const opts = (list, sel) => list.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(sel) ? ' selected' : ''}>${esc(t)}</option>`).join('');
  const typeOpts = (slot, sel) => (slot === W ? D.weapons.map(g => `<optgroup label="${g.group}">${opts(g.types.map(t => [t, t]), sel)}</optgroup>`).join('') : opts(sys.LINES.map(t => [t, t]), sel));

  const fresh = () => ({ dungeon: 1, diff: 0, build: 0, tab: 'bag', slot: '', sort: 'new', limit: 60, open: null, sure: null,
    fuse: '', fuseIds: null, shopSlot: W, shopType: '', exSin: D.sets[0].sin, exSlot: W, exType: '', below: 2 });
  let S, ui, fromId = Infinity;

  // ------------------------------------------------------------ สถานะ
  const levelNow = () => (ui.diff >= 2 ? 99 : Math.min(99, D.dungeons[ui.dungeon - 1].lv[1] + (ui.diff ? 3 : 0)));
  let buildCfg = null;
  function setBuild(swap) {
    const p = PRESETS[ui.build], L = levelNow();
    sys.setPlayer(S, { lv: L });
    buildCfg = E.cfgFromState(Object.assign({ sin: p.sin, weapon: p.weapon, title: p.title }, E.presetAt(p, L)), L);
    // เปลี่ยนบิ้วแล้วถืออาวุธคนละประเภท: แจกอาวุธธรรมดาของบิ้วให้ 1 ชิ้น (ของเดิมกลับเข้ากระเป๋า)
    if (swap && (!S.equip[W] || S.equip[W].type !== p.weapon)) give(W, p.weapon);
  }
  function give(slot, type) {
    sys.equip(S, sys.put(S, sys.makeItem(sys.rngOf(S), { slot, type, lv: S.player.lv, rar: 0 })).id);
  }
  function start(seed) {
    S = sys.newGame(seed); fromId = Infinity; setBuild(true);
    const line = D.armourLine[S.player.weapon];
    for (const s of [T, B, A]) give(s, line);
    give(H, null);
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify({ save: sys.save(S), ui })); } catch (e) { /* ไม่มีที่เก็บก็เล่นต่อได้ */ }
  }
  function boot(kept) {
    ui = fresh();
    try {
      const old = kept && kept.save ? kept : JSON.parse(localStorage.getItem(KEY) || 'null');
      if (old) {
        const u = old.ui || {};
        for (const k of ['dungeon', 'diff', 'build', 'tab', 'slot', 'sort']) if (typeof u[k] === typeof ui[k]) ui[k] = u[k];
        if (!D.dungeons[ui.dungeon - 1] || !C.DIFFICULTY[ui.diff] || !PRESETS[ui.build]) Object.assign(ui, { dungeon: 1, diff: 0, build: 0 });
        S = sys.load(old.save); setBuild();
      }
    } catch (e) { S = null; }
    if (!S) start('aldria');
    $('dungeon').innerHTML = opts(D.dungeons.map(d => [d.no, `${d.no}. ${d.name}`]), ui.dungeon);
    $('diff').innerHTML = opts(C.DIFFICULTY.map((x, i) => [i, x]), ui.diff);
    $('build').innerHTML = opts(PRESETS.map((p, i) => [i, `${p.title} (${p.weapon})`]), ui.build);
    $('fslot').innerHTML = opts([['', 'ทุกช่อง']].concat(sys.SLOTS.map(s => [s, sn(s)])), ui.slot);
    $('fsort').value = ui.sort;
    $('last').textContent = 'กดฆ่ามอนเพื่อเริ่มเก็บของ';
    render();
  }

  // ------------------------------------------------------------ เทียบของ (จำผลไว้จนกว่าของที่ใส่จะเปลี่ยน)
  let ctx = '';
  const cache = new Map();
  function cmp(it) {
    const k = JSON.stringify(it);
    if (!cache.has(k)) cache.set(k, sys.compare(S, it, buildCfg));
    return cache.get(k);
  }
  function arrow(c) {
    if (!c) return '<span class="dim">…</span>';
    if (c.arrow === null) return '<span class="dim">ใส่ไม่ได้</span>';
    if (c.arrow === 'same') return '<span class="dim">เท่าเดิม</span>';
    return `<span class="${c.arrow}"><span class="arr" role="img" aria-label="${c.arrow === 'up' ? 'ดีกว่าที่ใส่' : 'แย่กว่าที่ใส่'}">${c.arrow === 'up' ? '▲' : '▼'}</span> ${pct(c.score)}</span>`;
  }
  const pct = x => (x === Infinity ? 'ใหม่' : (x > 0 ? '+' : '') + (x * 100).toFixed(Math.abs(x) < 0.1 ? 1 : 0) + '%');

  // ------------------------------------------------------------ วาดหน้า
  function render() {
    const now = JSON.stringify([S.equip, S.player, ui.build]);
    if (now !== ctx) { ctx = now; cache.clear(); }
    for (const t of ['bag', 'gear', 'forge']) { $(t).classList.toggle('on', ui.tab === t); $('tab-' + t).setAttribute('aria-selected', ui.tab === t); }
    $('tab-bag').textContent = `กระเป๋า ${S.bag.length}`;
    const tok = D.sets.filter(s => S.tokens[s.sin]).map(s => `<span class="tok">ตรา${s.sin} <b>${S.tokens[s.sin]}</b></span>`).join('');
    $('mats').innerHTML = `<span>ทอง <b>${n0(S.gold)}</b></span>` + Object.entries(C.MATS).map(([k, t]) => `<span>${t} <b>${n0(S.mats[k])}</b></span>`).join('') + tok;
    drawGear(); drawBag(); drawForge();
    if (ui.open != null) drawSheet();
    persist();
  }

  function drawGear() {
    const st = sys.stats(S, buildCfg), set = st.set && D.sets.find(s => s.name === st.set[0]);
    $('gear').innerHTML = `<div class="sum"><div>DPS<b>${n0(st.dps)}</b></div><div>ความทนทาน<b>${n0(st.ehp)}</b></div></div>
      <div class="doll">${sys.SLOTS.map(s => {
        const it = S.equip[s];
        if (!it) return `<div class="slot">${icon(s)}<b>${sn(s)}</b><small>${s === O && !sys.usesShield(st.weapon) ? 'อาวุธนี้ใช้โล่ไม่ได้' : 'ว่าง'}</small></div>`;
        const d = sys.describe(it);
        return `<button type="button" class="slot r${it.rar}" data-act="open" data-id="${it.id}">${icon(s)}<b>${esc(d.title)}</b><small>Lv ${it.lv}${d.quality == null ? '' : ' · คุณภาพ ' + d.quality + '%'}${d.power ? ' · ' + d.power.name + ' ' + d.power.tier : ''}</small></button>`;
      }).join('')}</div>
      ${st.set ? `<p class="note"><b>${set.name} ${st.set[1]}/3</b><br>2 ชิ้น: ${set.two}${st.set[1] === 3 ? '<br>3 ชิ้น: ' + set.three[st.set[2]] : ''}</p>` : ''}
      ${st.lostGems.length ? `<p class="note down">อาวุธนี้ใช้เจมไม่ได้: ${st.lostGems.join(', ')}</p>` : ''}
      <div class="kv"><span>เลเวลตัวละคร</span><span>${S.player.lv}</span><span>DPS เป้าเดียว / ฝูง</span><span>${n0(st.dps_st)} / ${n0(st.dps_pk)}</span><span>HP</span><span>${n0(st.hp)}</span>
      <span>DEF / MDEF</span><span>${n0(st.def)} / ${n0(st.mdef)}</span><span>FLEE / HIT</span><span>${n0(st.flee)} / ${n0(st.hit)}</span><span>บล็อก</span><span>${n0(st.block * 100)}%</span>
      <span>ดาเมจที่รับ</span><span>−${n0(st.dr * 100)}%</span><span>ความเร็วเคลื่อนที่</span><span>+${n0(st.move)}%</span></div>`;
  }

  let job = 0, exportRows = [];
  function drawBag() {
    const list = S.bag.filter(x => !ui.slot || x.slot === ui.slot).reverse();
    const known = x => cache.get(JSON.stringify(x)), val = x => { const c = known(x); return c && c.ok ? c.score : -2; };
    if (ui.sort === 'rar') list.sort((a, b) => b.rar - a.rar || b.lv - a.lv);
    if (ui.sort === 'best') list.sort((a, b) => val(b) - val(a));
    exportRows = list;
    const show = list.slice(0, ui.limit);
    $('list').innerHTML = show.map(it => {
      const d = sys.describe(it);
      return `<button type="button" class="it r${it.rar}" data-act="open" data-id="${it.id}">${icon(it.slot)}<span><b>${esc(d.title)}</b>
        <small>${it.id >= fromId ? 'ใหม่ · ' : ''}${it.lock ? 'ล็อก · ' : ''}${d.rarity} · ${it.slot === W ? it.type : sn(it.slot)} · Lv ${it.lv}${d.quality == null ? '' : ' · คุณภาพ ' + d.quality + '%'}${d.power ? ' · ' + d.power.name + ' ' + d.power.tier : ''}</small></span>
        <span class="cmp" data-cmp="${it.id}">${arrow(known(it))}</span></button>`;
    }).join('') || `<p class="empty">${S.bag.length ? 'ไม่มีของช่องนี้' : 'กระเป๋าว่าง กดฆ่ามอนหรือบอสด้านบน'}</p>`;
    if (list.length > show.length) $('list').insertAdjacentHTML('beforeend', `<button type="button" class="more" data-act="more">แสดงอีก ${list.length - show.length} ชิ้น</button>`);
    // คิดลูกศรทีละชุด หน้าจอไม่ค้าง (เรียงตามดีกว่าต้องคิดครบทุกชิ้นก่อน)
    const todo = (ui.sort === 'best' ? list : show).filter(x => !known(x)), my = ++job;
    const step = () => {
      if (my !== job) return;
      const end = performance.now() + 24;
      while (todo.length && performance.now() < end) {
        const it = todo.shift(), c = cmp(it), el = document.querySelector(`[data-cmp="${it.id}"]`);
        if (el) el.innerHTML = arrow(c);
      }
      if (todo.length) setTimeout(step); else if (ui.sort === 'best') drawBag();
    };
    if (todo.length) setTimeout(step);
  }

  function costHtml(cost) {
    const lack = sys.missing(S, cost), name = k => (k === 'gold' ? 'ทอง' : C.MATS[k]);
    const text = Object.entries(cost).map(([k, v]) => (k === 'token' ? `ตรา${v.sin} ${v.n}` : `${name(k)} ${n0(v)}`)).join(', ');
    return `<p class="cost dim${lack.length ? ' lack' : ''}">ใช้ ${text}${lack.length ? ' (ขาด ' + lack.join(', ') + ')' : ''}</p>`;
  }

  function fuseGroups() {
    const g = new Map();
    for (const it of S.bag) if (it.rar < 3 && !it.lock) { const k = it.rar + '|' + it.slot; if (!g.has(k)) g.set(k, []); g.get(k).push(it); }
    return [...g].filter(x => x[1].length >= C.FUSE_COUNT).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }
  function drawForge() {
    const held = S.player.weapon, line = D.armourLine[held], typeOf = (slot, t) => (sys.typesFor(slot).includes(t) ? t : slot === W ? held : line);
    const groups = fuseGroups(), g = groups.find(x => x[0] === ui.fuse) || groups[0];
    let fuse = '<p class="dim">ต้องมีของช่องและระดับเดียวกัน 3 ชิ้นที่ไม่ล็อก (ตำนานและเซ็ตหลอมไม่ได้)</p>';
    if (g) {
      ui.fuse = g[0];
      const list = g[1].slice().sort((a, b) => b.lv - a.lv), ids = list.map(x => x.id);
      ui.fuseIds = (ui.fuseIds || []).filter(x => ids.includes(x));
      const chosen = list.filter(x => ui.fuseIds.includes(x.id));
      fuse = `<label>กลุ่มที่หลอมได้<select id="fuse">${opts(groups.map(([k, its]) => { const [r, s] = k.split('|'); return [k, `${sn(s)} ${C.RARITY[r]} (${its.length} ชิ้น)`]; }), g[0])}</select></label>
        <div class="scroll">${list.map(x => `<label class="chk r${x.rar}"><input type="checkbox" data-fuse="${x.id}"${ui.fuseIds.includes(x.id) ? ' checked' : ''}>${esc(x.name)}${x.plus ? ' +' + x.plus : ''} Lv ${x.lv}</label>`).join('')}</div>
        ${chosen.length ? costHtml(sys.costs.fuse(chosen)) : '<p class="dim">เลือก 3 ชิ้น ได้ของเลเวลเท่าชิ้นที่ต่ำสุด</p>'}
        <button type="button" class="wide" data-act="fuse">หลอม ${chosen.length}/3 ชิ้นเป็น${C.RARITY[list[0].rar + 1]}</button>`;
    }
    ui.shopType = typeOf(ui.shopSlot, ui.shopType); ui.exType = typeOf(ui.exSlot, ui.exType);
    const codex = Object.keys(S.codex).sort(), below = [1, 2, 3].map(i => [i, 'ต่ำกว่า' + C.RARITY[i]]);
    const scroll = document.querySelector('#forge .scroll'), top = scroll ? scroll.scrollTop : 0;
    $('forge').innerHTML = `<div class="box"><h2>ย่อย</h2>
        <div class="two"><label>ย่อยทั้งหมดที่<select id="below">${opts(below, ui.below)}</select></label>
        <label>ย่อยอัตโนมัติตอนเก็บ<select id="auto">${opts([[0, 'ปิด']].concat(below), S.auto)}</select></label></div>
        <button type="button" class="wide" data-act="below">ย่อยทั้งหมด (${S.bag.filter(x => x.rar < ui.below && !x.lock).length} ชิ้น)</button></div>
      <div class="box"><h2>หลอมรวม</h2>${fuse}</div>
      <div class="box"><h2>ร้านเลือกประเภท</h2><p class="dim">ได้อีพิคขึ้นไป (ตำนาน 20%) เลเวล ${S.player.lv}</p>
        <div class="two"><label>ช่อง<select id="shopslot">${opts(sys.SLOTS.map(s => [s, sn(s)]), ui.shopSlot)}</select></label>
        ${sys.typesFor(ui.shopSlot).length > 1 ? `<label>ประเภท<select id="shoptype">${typeOpts(ui.shopSlot, ui.shopType)}</select></label>` : ''}</div>
        ${costHtml(sys.costs.shop())}<button type="button" class="wide" data-act="shop">สุ่ม 1 ชิ้น</button></div>
      <div class="box"><h2>แลกตราบอส</h2>
        <label>เซ็ต<select id="exsin">${opts(D.sets.map(s => [s.sin, `${s.name} (มี ${S.tokens[s.sin]} ตรา)`]), ui.exSin)}</select></label>
        <div class="two"><label>ชิ้น<select id="exslot">${opts(sys.SET_SLOTS.map(s => [s, s]), ui.exSlot)}</select></label>
        ${sys.typesFor(ui.exSlot).length > 1 ? `<label>ประเภท<select id="extype">${typeOpts(ui.exSlot, ui.exType)}</select></label>` : ''}</div>
        ${costHtml(sys.costs.exchange(ui.exSin, ui.exSlot))}<button type="button" class="wide" data-act="exchange">แลก</button></div>
      <div class="box"><h2>สมุดพลังตำนาน ${codex.length}/${D.powers.length}</h2>
        ${codex.length ? `<ul class="codex">${codex.map(k => `<li>${k} ${sys.TIER[S.codex[k]]}</li>`).join('')}</ul>` : '<p class="dim">ย่อยตำนานเพื่อจดพลัง แล้วแตะอีพิคหรือตำนานเพื่อสลัก</p>'}</div>
      <div class="box"><h2>สำหรับทดสอบ</h2><button type="button" class="wide" data-act="cheat">เติมทอง 1 ล้าน วัสดุและตราอย่างละ 100</button></div>`;
    const s2 = document.querySelector('#forge .scroll'); if (s2) s2.scrollTop = top;
  }

  function card(it, label) {
    const d = sys.describe(it);
    return `<div class="card r${it.rar}"><p class="dim">${label}</p><h3 class="name">${esc(d.title)}</h3><p class="dim">${d.rarity} · ${d.sub}</p>
      <ul>${d.base.map(x => `<li>${x}</li>`).join('')}</ul>
      <ul>${d.affixes.map(a => `<li${a.greater ? ' class="g"' : ''}>${a.greater ? '★ ' : ''}${esc(a.text)} <span class="q">(คุณภาพ ${a.quality}%${a.boost ? ' ตีบวกเพิ่ม ' + a.boost * 25 + '%' : ''})</span></li>`).join('')}</ul>
      ${d.power ? `<p class="pw"><b class="name">${d.power.name} ${d.power.tier}</b><br>${d.power.text}</p>` : ''}
      ${d.set ? `<p class="pw"><b class="name">${d.set.name}</b><br>2 ชิ้น: ${d.set.two}<br>3 ชิ้น: ${d.set.three}</p>` : ''}</div>`;
  }

  function drawSheet(msg, bad) {
    const it = sys.find(S, ui.open);
    if (!it) { closeSheet(); return; }
    const worn = S.equip[it.slot], on = worn === it, d = sys.describe(it), up = sys.costs.upgrade(it), affOpt = it.aff.map((a, i) => [i, sys.affixText(it, a)]);
    let verdict = '';
    if (!on) {
      const c = cmp(it), cls = x => (x > 0.0005 ? 'up' : x < -0.0005 ? 'down' : 'dim');
      verdict = `<div class="verdict">${c.ok ? `${arrow(c)}<span>DPS <span class="${cls(c.dps)}">${pct(c.dps)}</span></span><span>ความทนทาน <span class="${cls(c.ehp)}">${pct(c.ehp)}</span></span>` : esc(c.msg)}</div>` +
        (c.dropsShield ? '<p class="dim">ใส่แล้วโล่จะกลับเข้ากระเป๋า</p>' : '') + (c.lostGems && c.lostGems.length ? `<p class="dim">บิ้วนี้ใช้เจมกับอาวุธนี้ไม่ได้: ${c.lostGems.join(', ')}</p>` : '');
    }
    const choose = up && C.PLUS_AFFIX_AT.includes(it.plus + 1) && it.aff.length;
    const forge = [`<div class="box"><h3>ตีบวก ${it.plus}/${C.MAX_PLUS[it.rar]}</h3>${up ? `${choose ? `<label>ค่าสุ่มที่เพิ่ม 25%<select id="upaff">${opts(affOpt, 0)}</select></label>` : ''}${costHtml(up)}<button type="button" class="wide" data-act="upgrade">ตีเป็น +${it.plus + 1}</button>` : '<p class="dim">สูงสุดของระดับนี้แล้ว</p>'}</div>`];
    if (it.offer) {
      forge.unshift(`<div class="box"><h3>เลือกค่าใหม่</h3><div class="opts">${it.offer.map((a, i) => { const x = Object.assign({}, a, { b: it.aff[it.rr.i].b }); return `<button type="button" data-act="rpick" data-i="${i}">${a.g ? '★ ' : ''}${esc(sys.affixText(it, x))} (คุณภาพ ${Math.round(a.q * (1 + C.PLUS_AFFIX * (x.b || 0)) * 100)}%)</button>`; }).join('')}
        <button type="button" data-act="rpick" data-i="-1">เก็บค่าเดิม: ${esc(sys.affixText(it, it.aff[it.rr.i]))}</button></div></div>`);
    } else if (it.aff.length) {
      forge.push(`<div class="box"><h3>เปลี่ยนค่า</h3><label>${it.rr ? 'เปลี่ยนได้เฉพาะค่าที่เลือกไว้ครั้งแรก' : 'ค่าที่จะเปลี่ยน (เลือกแล้วเปลี่ยนค่าอื่นไม่ได้อีก)'}<select id="reaff"${it.rr ? ' disabled' : ''}>${opts(affOpt, it.rr ? it.rr.i : 0)}</select></label>${costHtml(sys.costs.reroll(it))}<button type="button" class="wide" data-act="reroll">สุ่มค่าใหม่ 2 แบบ</button></div>`);
    }
    if (it.rar === 2 || it.rar === 3) {
      const pw = sys.imprintable(S, it);
      forge.push(`<div class="box"><h3>สลักพลัง</h3>${pw.length ? `<label>พลังจากสมุด<select id="impow">${opts(pw.map(p => [p.name, p.name + ' ' + sys.TIER[p.tier]]), '')}</select></label><p class="dim" id="impt"></p>${costHtml(sys.costs.imprint(it))}<button type="button" class="wide" data-act="imprint">${it.rar === 2 ? 'สลัก (อีพิคกลายเป็นตำนาน)' : 'สลักแทนพลังเดิม'}</button>` : '<p class="dim">ในสมุดยังไม่มีพลังที่ใส่ช่องนี้ได้</p>'}</div>`);
    }
    $('sheetin').innerHTML = `<div class="head r${it.rar}"><h2 class="name">${esc(d.title)}</h2><button type="button" data-act="close">ปิด</button></div>${verdict}
      <div class="acts">${on ? '<button type="button" data-act="unequip">ถอด</button>' : '<button type="button" class="go" data-act="equip">ใส่</button>'}
        <button type="button" data-act="lock">${it.lock ? 'ปลดล็อก' : 'ล็อก'}</button>
        <button type="button" data-act="salvage" class="${ui.sure === it.id ? 'warn' : ''}"${on || it.lock ? ' disabled' : ''}>${ui.sure === it.id ? 'แตะอีกครั้ง' : 'ย่อย'}</button></div>
      <div class="pair">${card(it, on ? 'ใส่อยู่' : 'ชิ้นนี้')}${on ? '' : worn ? card(worn, 'ที่ใส่อยู่') : '<div class="card"><p class="dim">ช่องนี้ยังว่าง</p></div>'}</div>
      ${forge.join('')}<p id="msg" role="status" class="${bad ? 'down' : 'up'}">${msg ? esc(msg) : ''}</p>`;
    powerHint();
    if (!$('sheet').open) { $('sheet').showModal(); }
  }
  function powerHint() {
    const s = $('impow'), it = s && sys.find(S, ui.open);
    if (s) { const p = sys.imprintable(S, it).find(x => x.name === s.value); $('impt').textContent = D.powers.find(x => x.name === p.name).tiers[p.tier]; }
  }
  function closeSheet() { ui.open = null; ui.sure = null; if ($('sheet').open) $('sheet').close(); }
  const gainText = g => Object.entries(g).map(([k, v]) => `${C.MATS[k] || 'ตรา' + k} ${n0(v)}`).join(', ');
  const say = (text, bad) => { $('last').textContent = text; $('last').className = bad ? 'down' : ''; };

  // ------------------------------------------------------------ คำสั่ง
  // ผลของคำสั่งบนการ์ด: วาดใหม่ทั้งหน้าแล้วขึ้นข้อความบนการ์ด
  function done(r, text) { render(); if (ui.open != null) drawSheet(r.ok ? text : r.msg, !r.ok); }
  // ของใหม่จากโรงตีเหล็ก: เปิดการ์ดให้ดูเลย
  function made(r, text) { if (r.ok) { fromId = r.item.id; ui.open = r.item.id; } done(r, text); if (!r.ok) toastForge(r.msg); }
  function toastForge(msg) { say(msg, true); const b = document.activeElement; const el = document.createElement('p'); el.className = 'down'; el.setAttribute('role', 'alert'); el.textContent = msg; const box = b && b.closest && b.closest('.box'); (box || lastBox() || $('forge')).append(el); }
  let boxAt = -1;
  const lastBox = () => $('forge').querySelectorAll('.box')[boxAt];

  const act = {
    tab(b) { ui.tab = b.dataset.tab; render(); },
    more() { ui.limit += 60; drawBag(); },
    kill(b) {
      const kind = b.dataset.kind, before = S.nextId;
      const r = sys.kill(S, () => sys.monsterOf(S, ui.dungeon, kind, ui.diff), Number(b.dataset.n));
      fromId = before; ui.limit = 60;
      const by = C.RARITY.map((n, i) => [n, r.items.filter(x => x.rar === i).length]).filter(x => x[1]).map(x => x.join(' ')).join(', ');
      const tok = Object.entries(r.tokens).map(([s, n]) => `ตรา${s} ${n}`).join('');
      say(`ได้ทอง ${n0(r.gold)}${tok ? ', ' + tok : ''} และของ ${r.items.length} ชิ้น${by ? ' (' + by + ')' : ''}` + (r.salvaged.length ? ` ย่อยอัตโนมัติ ${r.salvaged.length} ชิ้นได้ ${gainText(r.gain)}` : ''));
      render();
    },
    open(b) { ui.open = Number(b.dataset.id); ui.sure = null; drawSheet(); $('sheet').scrollTop = 0; },
    close() { closeSheet(); $('savebox').close(); },
    equip() { const r = sys.equip(S, ui.open); done(r, 'ใส่แล้ว'); },
    unequip() { const r = sys.unequip(S, sys.find(S, ui.open).slot); done(r, 'ถอดแล้ว'); },
    lock() { const it = sys.find(S, ui.open), r = sys.setLock(S, ui.open, !it.lock); done(r, it.lock ? 'ล็อกแล้ว ของชิ้นนี้ย่อยและหลอมไม่ได้' : 'ปลดล็อกแล้ว'); },
    salvage() {
      const it = sys.find(S, ui.open);
      if ((it.rar >= 3 || it.plus) && ui.sure !== it.id) { ui.sure = it.id; drawSheet('ของชิ้นนี้หายาก แตะย่อยอีกครั้งเพื่อยืนยัน', true); return; }
      const r = sys.salvage(S, it.id);
      if (r.ok) { closeSheet(); say(`ย่อย ${it.name} ได้ ${gainText(r.gain)}`); render(); } else done(r);
    },
    upgrade() { const s = $('upaff'), r = sys.upgrade(S, ui.open, s ? Number(s.value) : undefined); done(r, r.ok && `ตีเป็น +${r.item.plus} แล้ว`); },
    reroll() { done(sys.reroll(S, ui.open, Number($('reaff').value)), 'เลือกค่าใหม่ หรือเก็บค่าเดิม'); const o = document.querySelector('#sheet .opts'); if (o) o.scrollIntoView({ block: 'center' }); },
    rpick(b) { done(sys.rerollPick(S, ui.open, Number(b.dataset.i)), b.dataset.i === '-1' ? 'เก็บค่าเดิมไว้' : 'เปลี่ยนค่าแล้ว'); },
    imprint() { done(sys.imprint(S, ui.open, $('impow').value), 'สลักพลังแล้ว'); },
    below() { const r = sys.salvageBelow(S, ui.below); render(); r.ok ? say(`ย่อย ${r.count} ชิ้นได้ ${gainText(r.gain)}`) : toastForge(r.msg); },
    fuse() { const r = sys.fuse(S, ui.fuseIds || []); if (r.ok) ui.fuseIds = null; made(r, 'หลอมได้ชิ้นนี้'); },
    shop() { made(sys.shop(S, ui.shopSlot, sys.typesFor(ui.shopSlot).length > 1 ? ui.shopType : null), 'ได้ชิ้นนี้จากร้าน'); },
    exchange() { made(sys.exchange(S, ui.exSin, ui.exSlot, sys.typesFor(ui.exSlot).length > 1 ? ui.exType : null), 'แลกได้ชิ้นนี้'); },
    cheat() { S.gold += 1e6; for (const m in S.mats) S.mats[m] += 100; for (const s in S.tokens) S.tokens[s] += 100; say('เติมทอง วัสดุ และตราแล้ว'); render(); },
    copy() { $('saveout').select(); const done2 = () => { $('savemsg').textContent = 'คัดลอกแล้ว'; }; navigator.clipboard ? navigator.clipboard.writeText($('saveout').value).then(done2, () => { $('savemsg').textContent = 'เลือกข้อความไว้แล้ว กดคัดลอกเองได้เลย'; }) : 0; },
    load() {
      try { S = sys.load($('savein').value); } catch (e) { $('savemsg').textContent = e.message; $('savemsg').className = 'down'; return; }
      fromId = Infinity;
      const i = PRESETS.findIndex(p => p.weapon === S.player.weapon);
      if (i >= 0 && PRESETS[ui.build].weapon !== S.player.weapon) { ui.build = i; $('build').value = i; }
      setBuild(); $('savebox').close(); say('โหลดเซฟแล้ว'); render();
    },
    reset() { start($('seed').value); $('savebox').close(); say('เริ่มใหม่แล้ว'); render(); },
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (b) { const box = b.closest('#forge .box'); if (box) boxAt = [...$('forge').querySelectorAll('.box')].indexOf(box); act[b.dataset.act](b); }
    else if (e.target === $('sheet')) closeSheet();
  });
  $('sheet').addEventListener('close', () => { ui.open = null; ui.sure = null; });
  $('saveopen').addEventListener('click', () => { $('saveout').value = sys.save(S); $('savein').value = ''; $('savemsg').textContent = ''; $('savemsg').className = ''; $('savebox').showModal(); });
  const change = {
    dungeon(v) { ui.dungeon = Number(v); setBuild(); render(); }, diff(v) { ui.diff = Number(v); setBuild(); render(); },
    build(v) { ui.build = Number(v); setBuild(true); render(); },
    fslot(v) { ui.slot = v; ui.limit = 60; render(); }, fsort(v) { ui.sort = v; render(); },
    below(v) { ui.below = Number(v); drawForge(); }, auto(v) { sys.setAuto(S, Number(v)); render(); },
    fuse(v) { ui.fuse = v; ui.fuseIds = null; drawForge(); },
    shopslot(v) { ui.shopSlot = v; drawForge(); }, shoptype(v) { ui.shopType = v; },
    exsin(v) { ui.exSin = v; drawForge(); }, exslot(v) { ui.exSlot = v; drawForge(); }, extype(v) { ui.exType = v; },
    impow() { powerHint(); },
  };
  document.addEventListener('change', e => {
    const t = e.target, id = t.id;
    if (t.dataset.fuse) {
      const n = Number(t.dataset.fuse), has = ui.fuseIds || [];
      ui.fuseIds = t.checked ? has.concat(n).slice(-C.FUSE_COUNT) : has.filter(x => x !== n);
      drawForge(); const el = document.querySelector(`[data-fuse="${n}"]`); if (el) el.focus();
    } else if (change[id]) { change[id](t.value); if ($(id)) $(id).focus(); }
  });
  addEventListener('claude:export', e => e.detail.setRows('#list', exportRows.map(it => { const d = sys.describe(it); return { ชื่อ: d.title, ความหายาก: d.rarity, รายละเอียด: d.sub, ค่าสุ่ม: d.affixes.map(a => a.text).join(', '), พลัง: d.power ? d.power.name + ' ' + d.power.tier : '' }; })));

  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ save: sys.save(S), ui }));
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
