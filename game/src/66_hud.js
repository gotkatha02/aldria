// 66_hud.js — the screen of a fight and every full screen (title, choosing a knight, pause, fallen, results, settings) are
// game/hud; this file tells it what goes on in W each frame and does what its buttons ask for.
'use strict';
(function () {
  const UI = G.UI, el = G.el, A = window.AldriaMaps, $ = s => document.querySelector(s);
  // the volume and "less movement" of players who set them before game/hud kept the settings
  try { if (!localStorage.getItem('aldria_hud')) { const v = G.store.get('aldria_volume', null), c = G.store.get('aldria_calm', null); if (v || c) localStorage.setItem('aldria_hud', JSON.stringify(Object.assign(v ? { music: v.music, sfx: v.sfx, mute: v.on === false } : {}, c == null ? {} : { calm: !!c }))); } } catch (e) { /* private window */ }

  const hud = UI.screen = window.AldriaHud.mount($('#hud'), {
    onSkill: i => { const p = G.W && G.W.player; if (p && i < p.actives.length) G.input.skill = i; }, onDodge: () => { G.input.dodge = true; },
    onMenu: () => G.pause(true), onUse: () => UI.use(), onToggle: id => toggle(id), onSound: n => G.sfx(n), onSettings: s => { G.calm = s.calm; }, keys: ['1', '2', '3', '4', '5'],
    // the quests being followed sit in the top left corner of a phone: the screen puts its own things beside them
    keep: () => { const t = $('.aq .trk'), b = t && t.firstElementChild && t.getBoundingClientRect(); if (!b || !b.height) return null; const o = $('#hud').getBoundingClientRect(), k = hud.L.scale; return { r: (b.right - o.left) / k, t: (b.top - o.top) / k, b: (b.bottom - o.top) / k }; },
  });
  const toggle = UI.toggle = id => { const p = G.W && G.W.player; if (!p) return; if (id === 'auto') p.auto = !p.auto; else if (id === 'bot') G.botOn = !G.botOn; };

  // ------------------------------------------------------------------ what the screen shows
  // R: what belongs to this fight and this build; the skills keep their objects, so their pictures are made once
  let R = null; const PX = () => 70 * Math.min(2, window.devicePixelRatio || 1) * hud.L.scale, STAT = [['slow', 'ช้าลง'], ['curse', 'คำสาป'], ['silence', 'ใบ้'], ['stun', 'มึน'], ['root', 'ตรึง'], ['sleep', 'หลับ']];
  const blood = p => p.actives.length > 0 && p.actives.every(g => p.num.kit[g.name].cost <= 0 && p.num.kit[g.name].hpCost > 0);      // everything is paid with HP: no bars
  UI.hud = () => {
    const W = G.W, p = W && W.player; if (!p) { R = null; return; } const pl = G.pl, town = W.kind === 'town', dry = {}; 
    const face = (g, more) => Object.assign({ name: g.name, icon: G.gemCanvas(g, PX()), color: G.gemCol(g), g }, more), act = p.actives.map(g => face(g, { cdMax: 1, cd: 0, ok: true })), own = [p.mainGem, p.packGem, ...p.auras].filter((g, i, L) => g && L.indexOf(g) === i && !p.actives.includes(g)).map(g => face(g, { auto: true }));
    const L = act.concat(own).slice(0, 6), open = G.unlocks(pl).slots; while (L.length < Math.min(6, open)) L.push(null);
    for (const k of ['sp', 'chakra']) dry[k] = p[k + 'Flash']; R = { W, p, kit: p.actives, act, dry, skills: town ? undefined : L, total: {}, gold: W.goldGained, goldT: 0, at: 0, buffs: [], town, blood: blood(p), use: null, exits: [], elites: [] };
    pages(town); train(W);
  };
  const VERB = { chest: 'เปิด', shrine: 'รับพร', event: 'เริ่ม' };
  const near = W => W.bossDead && W.exit && W.kind !== 'town' && G.dd(W.player.x, W.player.z, W.exit.x, W.exit.y) < 200;
  // twenty times a second: what costs a search or makes new text
  function slow(W, p) {
    const s = W.exitT > 0 || near(W) ? null : G.spotHere(W); R.use = s ? { label: W.safe ? (s.type === 'dungeon' && !s.locked ? 'เข้า ' : '') + s.name : VERB[s.type] + ' ' + s.name, locked: !!s.locked, key: 'E' } : W.bossDead && !W.over && W.endT > 1.5 && !W.safe ? { label: 'กลับเมืองพร้อมของ', key: 'E' } : null;
    for (const q of R.act) {
      const g = q.g, pay = G.costNow(p, g); q.count = G.stockOf(p, g); q.cost = pay.cost; q.pool = pay.pool; q.ok = G.canPay(p, g); q.hot = ''; const rx = q.ok && !(p.cds[g.name] > 0) && !(p.silence > 0) && G.rxOf(p, g)[0]; if (!rx) continue;
      const reach = G.reachOf(g), e = G.enemiesIn(W, e => G.dd(p.x, p.z, e.x, e.z) - e.r <= reach && G.wouldReact(e, rx))[0]; if (e) q.hot = G.wouldReact(e, rx).name + '!';
    }
    const B = R.buffs = [], add = (name, g, left, n) => { const k = R.total[name]; R.total[name] = k && left <= k ? k : left; B.push({ name, icon: g ? G.gemCanvas(g, 60) : undefined, left, total: R.total[name], n }); };
    for (const b of W.buffs || []) add(b.name, null, b.left); const cl = W.allies.filter(a => a.clone && !a.dead); if (cl.length) add('ร่างแยก', G.GEM.get('แยกเงาร่าง'), Math.max(...cl.map(a => a.life)), cl.length);
    for (const b of p.buffs) add(b.name, b.gem, b.until - W.t); for (const s of p.shields) if (!p.buffs.some(b => b.name === s.name)) add(s.name, G.GEM.get(s.name), s.until - W.t); for (const k in R.total) if (!B.some(b => b.name === k)) delete R.total[k];
    for (const [k, n] of STAT) if (p[k] > 0) B.push({ name: n, left: p[k], bad: true }); if (W.slowAura > 0 && !(p.slow > 0)) B.push({ name: 'ช้าลง', left: null, bad: true });
    R.exits = arrows(W, p);
    const got = W.goldGained - R.gold; if (got > 0 && W.t - R.goldT > 0.3) { hud.loot({ gold: got }); R.gold = W.goldGained; R.goldT = W.t; } else if (got < 0) R.gold = W.goldGained;
    if (R.meter) meter(W, p);
  }
  // the way out follows the corridors; an event's next aim is a second arrow
  function arrows(W, p) {
    const L = [], far = a => ({ x: p.x + Math.cos(a) * 4000, y: p.z + Math.sin(a) * 4000 }), run = W.map.runs && W.map.runs.find(r => r.type !== 'shrine' && r.aim);
    if (run && G.dd(p.x, p.z, run.aim.x, run.aim.y) > 150) L.push({ x: run.aim.x, y: run.aim.y, name: run.name });
    if (!G.exitShown(W) || G.dd(p.x, p.z, W.exit.x, W.exit.y) < 170) return L; const f = W.exitField, w = W.map.w; let c = A.cellAt(W.map, p.x, p.z); for (let i = 0; i < 5 && c >= 0 && f.prev[c] >= 0; i++) c = f.prev[c];
    if (c >= 0) { const q = A.toWorld((c % w) + 0.5, Math.floor(c / w) + 0.5), a = Math.atan2(q.y - p.z, q.x - p.x), d = W.arrowA == null ? a : W.arrowA + Math.atan2(Math.sin(a - W.arrowA), Math.cos(a - W.arrowA)) * 0.35; W.arrowA = d; L.push(Object.assign(far(d), { name: 'ทางออก' })); } return L;
  }
  const css = (W, x, z, y) => { const q = G.toScreen(W, x, z, y), k = G.stageR.zoom; return [q[0] * k, q[1] * k]; };
  // elites and mini-bosses carry a plate of the screen; G.plated tells 58_draw.js who has one
  function plates(W, p) {
    const vr = W.map.mechanics.visionRadius || 1e9, L = []; for (const e of W.ents) if (!e.dead && !e.boss && !e.hidden && !(e.wait > 0) && e.los !== false && !e.dummy && (e.kind !== 'normal' || e.mods.length)) { const d = G.dd(e.x, e.z, p.x, p.z); if (d < vr && d < 1300) L.push([d + (e.kind === 'miniboss' ? -9e3 : 0), e]); }
    G.plated = new Set(); return L.sort((a, b) => a[0] - b[0]).slice(0, hud.L.touch ? 3 : 6).map(([, e]) => { G.plated.add(e); const [x, y] = css(W, e.x, e.z, e.h + (G.marksOf(W, e).length ? 40 : 12)); return { name: e.name, kind: e.kind === 'miniboss' ? 'miniboss' : 'elite', mods: e.eliteNames, hp: e.hp, maxHp: e.maxHp, x, y }; });
  }
  const map = { draw: (g, w, h, big) => G.drawMini(G.W, g, w, h, big) };
  function state(W, p) {
    const pl = G.pl, b = W.boss && !W.boss.dead && !W.boss.decoy && !W.safe ? W.boss : null, run = W.map.runs && W.map.runs.find(r => r.type !== 'shrine'), n = W.asleep ? W.asleep.length : 0, st = { sin: pl.sin, level: pl.level, xp: pl.level >= G.MAX_LEVEL ? 1 : pl.xp / G.xpNeed(pl.level), hp: p.hp, maxHp: p.maxHp, shield: G.shieldOf(p), skills: R.skills, buffs: R.town ? [] : R.buffs, use: R.use };
    if (!R.town) {
      if (!R.blood) for (const q of G.energyBars(p)) { const K = q.key === 'sp' ? 'Sp' : 'Chakra'; st[q.key] = q.now; st['max' + K] = q.max; st[q.key + 'Held'] = 1 - q.usable / q.max; }
      for (const q of R.act) { q.cd = p.cds[q.g.name] || 0; q.cdMax = G.periodOf(p, q.g); } st.dodge = { cd: p.dodgeCd, cdMax: R.dodge = p.dodgeCd > 0 ? Math.max(R.dodge || 0, p.dodgeCd) : 0 };
      if (W.kind !== 'dummy') st.toggles = [{ id: 'auto', label: 'ใช้สกิลเอง', on: p.auto }, { id: 'bot', label: 'เดินเอง', on: !!G.botOn }]; st.elites = plates(W, p);
      if (b) st.boss = { name: b.name, level: b.L, hp: b.hp, maxHp: b.maxHp, phases: [66, 33], phase: b.phase || 1, enraged: b.enraged, marks: G.marksOf(W, b).map(([ic, col]) => ({ name: ic, icon: G.badge(ic, col) })) };
      if (W.pit && !W.pitBoss) st.pit = { level: W.run.pit, progress: W.pit.progress, left: Math.max(0, W.pit.time - (W.run.pitTime || 0)), total: W.pit.time }; if (run) st.event = { name: run.name, goal: run.goal, n: run.n, need: run.need, left: run.left, total: run.total };
    }
    const d = R.town || W.kind === 'dummy' ? null : G.dunInfo(W.map.dungeon), [hx, hy] = css(W, p.x, p.z, 0); st.map = Object.assign(map, { name: R.town ? 'เมืองรอยดาว' : d ? d.name : 'ลานซ้อม', floor: !d ? undefined : W.kind === 'boss' || W.pitBoss ? 'boss' : W.floor, cleared: n && !b ? (W.cleared || 0) / n : undefined, at: { x: p.x, y: p.z }, hero: { x: hx, y: hy }, scale: G.stageR.zoom, exits: R.town ? [] : R.exits });
    if (hud.L.touch) { const q = G.input.stick, r = hud.L.stick, k = hud.L.scale; st.stick = q ? { x: q.ox, y: q.oy, dx: q.x, dy: q.y } : { x: r.x * k, y: r.y * k, dx: 0, dy: 0 }; } return st;
  }
  // damage numbers: the rules write them down in W.nums, the screen draws them (the names of reactions stay in the world)
  function numbers(W) {
    if (!W.nums.length) return; const w = innerWidth, h = innerHeight; for (const n of W.nums) if (!n.big) { const [x, y] = css(W, n.x, n.z, n.y); if (x > -40 && y > -40 && x < w + 40 && y < h + 60) hud.number(x, y, n.v == null ? n.text : n.v, { crit: n.crit, color: n.col, kind: n.kind, key: n.key }); } W.nums = W.nums.filter(n => n.big);
  }
  UI.hudTick = real => {
    const W = G.W, p = W && W.player; if (!p || !W.map || !G.stageR) return; if (!R || R.W !== W || R.p !== p || R.kit !== p.actives) UI.hud();
    const now = performance.now(); if (now - R.at > (G.thrift ? 90 : 45)) { R.at = now; slow(W, p); if (!R.town && !p.dead && p.hp < p.maxHp * 0.25 && now - (UI.beat || 0) > 1000) { UI.beat = now; G.sfx('low_hp'); } }
    for (const k of ['sp', 'chakra']) if (R.dry[k] !== p[k + 'Flash']) { R.dry[k] = p[k + 'Flash']; hud.dry(k); }
    numbers(W); hud.update(state(W, p), real);
  };
  UI.blank = () => { hud.hide(); hud.clear(); R = null; pages(false); train(null); };
  UI.say = (a, b) => hud.say(a, b); UI.bigMap = () => hud.bigMap();

  const pic = (it, px) => () => G.itemPic(it, px);
  // what was picked up, at the side: things with their picture, the ones better than what is worn with an arrow
  G.listen((what, d) => {
    if (what === 'loot') for (const it of d.items || []) { let up = false; try { up = G.compareItem(G.pl, it).arrow === 'up'; } catch (e) { /* no arrow */ } hud.loot({ name: it.name, rar: it.rar, icon: pic(it, 44), better: up }); }
    else if (what === 'parts') for (const n in d) hud.loot({ name: G.partName(n), rar: 1, n: d[n], color: '#e8b06a' });
  });

  // ------------------------------------------------------------------ in town: the pages in reach of the thumb
  const PAGES = [['hero', 'ตัวละคร', 'home'], ['items', 'กระเป๋า', 'bag'], ['skills', 'สกิล', 'แสง'], ['tree', 'ต้นไม้', 'ลม'], ['gates', 'ประตูดัน', 'map']], ic = (n, c) => el('p', { html: window.AldriaHud.kit.icon(n, c || '#ffc23d') });
  let bar = null; function pages(on) { if (bar) { bar.remove(); bar = null; } if (!on) return; bar = el('div', { class: 'pages' }, ...PAGES.map(([k, n, i]) => el('button', { class: 'bt', type: 'button', onclick: () => { G.sfx('ui_open'); UI.town(k); } }, ic(i, k === 'items' ? '#d9925a' : undefined), n))); hud.play.append(bar); }

  // ------------------------------------------------------------------ the training ground: live damage and what happened
  let box = null; function train(W) {
    if (box) { box.remove(); box = null; } if (!W || W.kind !== 'dummy') return; R.meter = el('div', { class: 'meter' }); R.log = el('div', { class: 'logp', hidden: UI.logOff ? 'hidden' : null });
    const B = (t, on, f) => el('button', { class: 'tg', type: 'button', 'aria-pressed': String(!!on), onclick: f }, t); box = el('div', { class: 'train' }, R.meter, el('div', { class: 'row' }, ...[[1, 'หุ่น 1 ตัว'], [6, 'หุ่น 6 ตัว']].map(([n, t]) => B(t, W.dummies === n, () => { G.setDummies(W, n); UI.hud(); })), B('บันทึกการสู้', !UI.logOff, () => { UI.logOff = !UI.logOff; UI.hud(); }), B('แก้สกิล', false, () => UI.town('skills')), B('กลับเมือง', false, () => G.leaveRun())), R.log); hud.play.append(box);
  }
  function meter(W, p) {
    const a = W.meter[0], b = W.meter[W.meter.length - 1], v = a && b && b[0] - a[0] > 0.5 ? (b[1] - a[1]) / (b[0] - a[0]) : 0, rx = W._rxl || (W._rxl = G.reactionsOf(p.st.cfg.gems)); R.meter.innerHTML = 'ดาเมจต่อวิ <b>' + G.fmt(v) + '</b><small>หน้าสกิลบอก เป้าเดียว ' + G.fmt(p.st.dps) + ' · ฝูง ' + G.fmt(p.st.dpsPack) + (rx.length ? '<br>คอมโบธาตุ: ' + rx.map(r => r.name).join(' ') : '') + '</small>';
    const last = W.log[W.log.length - 1]; if (!R.log.hidden && last !== R.last) { R.last = last; R.log.replaceChildren(...UI.logLines(W.log.slice(hud.L.touch ? -4 : -9))); }
  }

  // ------------------------------------------------------------------ full screens
  const heroLine = h => 'บาป' + h.sin + ' Lv ' + h.level + ' · ' + h.weapon;
  UI.title = () => {
    const V = G.saves, L = V.heroes(), h = L.find(q => q.current) || L[0], open = tab => G.savePage(['heroes', 'backup'], tab, UI.title); G.W = null; G.pl = null; UI.blank(); UI.show('title');
    hud.show('title', { over: true, sub: 'อัศวินเจ็ดบาป ล่าดาวเจ็ดเสี่ยง', canContinue: !!h, who: h && heroLine(h), onContinue: () => G.continueGame(), newLabel: 'ตัวใหม่', onNew: () => (L.length >= V.MAX ? open('heroes') : UI.create()), more: h ? [['ตัวละคร ' + L.length + '/' + V.MAX, 'home', () => open('heroes')]] : [['นำเข้าเซฟ', 'retry', () => open('backup')]] });
    if (V.notices.length) UI.toast(V.notices.splice(0).join(' · '));
  };
  UI.create = () => {
    G.W = null; UI.blank(); UI.show('create'); hud.show('select', { sin: G.saves.heroes().length ? undefined : 'โทสะ', gear: (sin, style) => { const q = G.stylesOf(sin).find(s => s.title === style); return { helmet: null, top: null, bottom: null, shield: q && G.sys.usesShield(q.weapon) ? 'อัศวิน' : null }; }, onPick: q => { hud.hide(); G.newGame(q.sin, q.style); }, onBack: UI.title });
  };
  UI.pause = on => {
    if (!on) { hud.hide(); return; } const W = G.W, town = W.kind === 'town', d = town || W.kind === 'dummy' ? null : G.dunInfo(W.map.dungeon), P = [['items', 'กระเป๋า', 'bag'], ['skills', 'สกิล', 'แสง'], ['tree', 'ต้นไม้', 'ลม'], ['hero', 'ตัวละคร', 'home'], ['help', 'วิธีเล่น', 'hand']];
    hud.show('pause', { place: town ? 'เมืองรอยดาว' : d ? d.name : 'ลานซ้อม', sub: !d ? '' : W.run.pit ? 'หลุมดาวตก ระดับ ' + W.run.pit : (W.kind === 'boss' ? 'ห้องบอส' : 'ชั้น ' + W.floor) + ' · ' + G.MON.difficulty[W.run.difIndex || 0].name, pages: P.map(([id, label, icon]) => ({ id, label, icon })), onPage: id => (id === 'help' ? UI.help() : UI.town(id)), onResume: () => G.pause(false),
      onTown: town ? () => { G.save(); UI.title(); } : () => G.leaveRun(), townLabel: town ? 'เปลี่ยนตัวละคร' : 'กลับเมือง', townSub: town ? '' : 'เก็บของที่ได้' });
  };
  UI.fallen = o => { UI.show('results'); hud.show('dead', o); };
  UI.results = o => { UI.show('results'); hud.show('result', Object.assign(o, { items: o.items.map(it => ({ name: it.name, rar: it.rar, icon: pic(it, 56), it })), onItem: q => UI.modal(q.name, [UI.itemCard(q.it)]) })); };
})();
