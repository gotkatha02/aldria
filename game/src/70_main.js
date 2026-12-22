// 70_main.js — the game: save and load (old saves too), a new knight, the town -> dungeon -> town loop, input (keyboard,
// mouse, touch stick), the frame loop and pause.
'use strict';
(function () {
  const UI = G.UI, A = G.lib('AldriaMaps', '../maps/src');
  const SAVE = 'aldria_save';
  G.VERSION = 2;

  // ------------------------------------------------------------------ save
  // style: the title of the planner's sample build the hero follows ('' = none, plain sword); inv: the save of game/items
  G.blankHero = (sin, style) => {
    const p = G.D.presets.find(q => q.title === style && q.sin === sin) || null, weapon = p ? p.weapon : 'ดาบ';
    const pl = { v: G.VERSION, sin, style: p ? p.title : '', level: 1, xp: 0, inv: G.newBag(weapon, 1), gems: [], runes: {}, nodes: [], asc: null, notables: [], cleared: 0, autoBuild: true, stats: { runs: 0, deaths: 0, kills: 0, bosses: 0, time: 0 }, created: Date.now() };
    if (style && !p) pl.anyWeapon = true;               // heroes of the simulators (tools/sim_core.js): every skill with the weapon in hand
    return pl;
  };
  G.save = () => { if (G.pl) G.store.set(SAVE, G.pl); };
  G.load = () => {
    let s = G.store.get(SAVE, null); if (!s || !s.sin) return null;
    if (s.v !== 2) { G.store.set(SAVE + '_v1', s); s = G.oldSave(s); }                 // the side-view prototype's save is kept beside the new one
    const b = G.blankHero(s.sin, s.style); try { s.inv = G.sys.load(JSON.stringify(s.inv)); } catch (e) { console.warn(e); s.inv = G.mendBag(s.inv, b.inv); }
    return Object.assign(b, s, { stats: Object.assign(b.stats, s.stats || {}) });
  };
  // a bag the item system refuses: keep every single item it does accept
  G.mendBag = (S, fresh) => {
    const sys = G.sys, out = fresh; if (!S || typeof S !== 'object') return out; const num = v => (Number.isFinite(v) && v >= 0 ? v : 0);
    out.gold = num(S.gold); for (const k in out.mats) out.mats[k] = num((S.mats || {})[k]); for (const k in out.tokens) out.tokens[k] = num((S.tokens || {})[k]); for (const k in S.codex || {}) if (G.PWR.has(k)) out.codex[k] = Math.max(0, Math.min(2, S.codex[k] | 0));
    if (S.wardrobe && typeof S.wardrobe === 'object') out.wardrobe = S.wardrobe;
    if (S.player) sys.setPlayer(out, { lv: G.clamp(S.player.lv | 0, 1, 99), weapon: sys.TYPES.includes(S.player.weapon) ? S.player.weapon : undefined });
    const good = it => it && !sys.checkItem(it).length; for (const it of S.bag || []) if (good(it)) sys.put(out, it); for (const k of sys.SLOTS) { const it = (S.equip || {})[k]; if (good(it) && it.slot === k) { sys.put(out, it); sys.equip(out, it.id); } } return out;
  };
  // the save of the side-view prototype: same sin, level, dungeons and skills; every item comes along
  const OLD_SLOT = { w: 'w', a: 'a', h: 'h', t: 't', b: 'b', s: 's' }, OLD_MAT = { scrap: 'iron', dust: 'powder', crystal: 'crystal', core: 'core' };
  G.oldItem = o => {
    const sys = G.sys, slot = sys.SLOT[OLD_SLOT[o.slot]], w = o.slot === 'w' ? (sys.TYPES.includes(o.wtype) ? o.wtype : 'ดาบ') : null, type = w || (o.slot === 'h' || o.slot === 's' ? null : 'เกราะหนัก'), lv = G.clamp(Math.round(o.lv) || 1, 1, 99), rar = G.clamp(o.rarity | 0, 0, 4);
    const base = sys.makeItem(Math.random, { slot, type, lv, rar, set: rar === 4 ? o.set : undefined }), pool = sys.affixPool(slot, type).map(a => a.key), aff = [];
    for (const a of (o.aff || []).slice(0, sys.C.AFFIX_COUNT[rar])) {
      if (!pool.includes(a[0]) || aff.some(x => x.k === a[0])) continue; const full = sys.affixFull(a[0], lv), star = a[3] === '★', q = full ? a[1] / full : 0.75, row = { k: a[0], q: star ? sys.C.GREATER_ROLL : G.clamp(q > 1.001 ? q / 1.25 : q, sys.C.ROLL_MIN, 1) };
      if (star) row.g = 1; else if (q > 1.001 && (o.plus || 0) >= 5) row.b = 1; if (a[0] === 'res') row.el = sys.D.elements.includes(a[2]) ? a[2] : sys.D.elements[0]; aff.push(row);
    }
    const it = Object.assign(base, { plus: Math.min(o.plus || 0, sys.C.MAX_PLUS[rar]) }); if (aff.length) it.aff = aff; if (o.name) it.name = o.name; if (rar === 3 && o.pow && G.PWR.has(o.pow[0]) && G.PWR.get(o.pow[0]).slots.includes(slot)) it.pow = [o.pow[0], Math.min(o.pow[1] | 0, sys.tierAt(lv))]; if (o.locked) it.lock = true;
    return sys.checkItem(it).length ? base : it;
  };
  G.oldSave = s => {
    const n = G.blankHero(s.sin, ''), S = n.inv, sys = G.sys; Object.assign(n, { level: G.clamp(s.level | 0, 1, 99), gems: s.gems || [], runes: s.runes || {}, asc: s.asc || null, notables: s.notables || [], cleared: s.cleared | 0, pitBest: s.pitBest | 0, autoBuild: s.autoBuild !== false, kit: s.kit || null, created: s.created || Date.now(), from: 1 });
    n.nodes = (s.nodes || []).filter(id => G.E.NODE.has(id)); Object.assign(n.stats, s.stats || {}); n.xp = Math.min(s.xp | 0, G.xpNeed(n.level) - 1); S.gold = Math.max(0, Math.round(s.gold || 0)); for (const k in OLD_MAT) S.mats[OLD_MAT[k]] = Math.max(0, (s.mats || {})[k] | 0);
    for (const k in s.seals || {}) { const q = G.D.sets.find(x => x.name === k); if (q && q.sin in S.tokens) S.tokens[q.sin] = s.seals[k] | 0; } for (const k in s.codex || {}) if (G.PWR.has(k)) S.codex[k] = G.clamp(s.codex[k] | 0, 0, 2);
    sys.setPlayer(S, { lv: n.level, weapon: sys.TYPES.includes(s.wtype) ? s.wtype : 'ดาบ' }); for (const o of s.bag || []) try { sys.put(S, G.oldItem(o)); } catch (e) { console.warn(e); }
    for (const k of ['w', 'h', 't', 'b', 'a', 's']) if (s.equip && s.equip[k]) try { const it = sys.put(S, G.oldItem(s.equip[k])); sys.equip(S, it.id); } catch (e) { console.warn(e); } return n;
  };

  // ------------------------------------------------------------------ build helpers
  G.applyLoadout = pl => { const lo = G.loadoutOf(pl); pl.gems = lo.gems.slice(); pl.runes = JSON.parse(JSON.stringify(lo.runes)); };
  G.autoBuild = pl => {
    G.applyLoadout(pl);
    const t = G.autoTree(pl); pl.nodes = t.nodes; const fa = G.fullAscList(pl); pl.asc = fa.asc;
    pl.notables = fa.notables.slice(0, G.unlocks(pl).asc / 2);
  };

  // ------------------------------------------------------------------ the hero's figure
  G.heroFigure = () => { if (!G.knight) G.knight = G.makeKnight(G.pl); else G.knight.set(G.lookOfHero(G.pl)); return G.knight; };
  G.refreshHero = () => { if (G.knight) G.knight.set(G.lookOfHero(G.pl)); };

  // ------------------------------------------------------------------ flow
  // a dark moment between places: the title of where we go while its pictures are made
  let going = 0;
  const travel = async (title, sub, fn) => {
    const me = ++going, box = document.getElementById('load'), bar = box.querySelector('i'); box.querySelector('b').textContent = title; box.querySelector('span').textContent = sub || ''; bar.style.width = '0'; box.hidden = false; G.paused = true; await paint();
    try { await fn(f => { bar.style.width = Math.round(f * 100) + '%'; }); if (G.thrift && G.knight && G.stageR) { await G.bakeRest(1600); await G.keepAhead(G.knight, G.stageR.s, 2600); } } finally { if (me === going) { await paint(); box.hidden = true; } }
  };
  const paint = () => new Promise(r => { let n = 0; const go = () => { if (!n++) r(); }; requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 120); });
  const newRun = (no, difIndex) => {
    const d = G.MON.difficulty[difIndex || 0] || {};
    return { pl: G.pl, dungeon: no, dif: { hp: d.hp || 1, dmg: d.dmg || 1, elite_mods: d.elite_mods || 1 }, difIndex: difIndex || 0, seed: (Date.now() & 0xffffff) >>> 0, stats: G.statsOf(G.pl), anim: G.heroFigure(), floor: 1, hpCarry: 1, totals: blankTotals() };
  };
  const blankTotals = () => ({ kills: 0, xp: 0, gold: 0, items: [], levels: 0, t: 0 });
  function place(W) { G.W = W; if (G.stageR && W.map) { G.stageR.cam.set = false; } if (G.knight) G.knight.h.light = window.AldriaHeroes ? window.AldriaHeroes.scene(W.map ? W.map.dungeon : 0) : null; UI.show('play'); UI.hud(); G.paused = false; acc = 0; }

  // ------------------------------------------------------------------ scenes (game/scenes): while one plays it draws the
  // whole picture and the fight stands still. Without the module everything goes on without them
  G.cine = null;
  G.playScene = (id, o) => new Promise(done => {
    const S = window.AldriaScenes, cv = document.getElementById('cv'); if (!S || !G.stageR) { done({ skipped: true }); return; }
    let over = false; const end = e => { if (over) return; over = true; G.cine = null; document.body.classList.remove('cine'); done(e || {}); };
    try { const s = S.play(id, Object.assign({ ctx: cv.getContext('2d'), dpr: G.stageR.dpr, reduced: G.calm ? true : undefined, onSound: n => G.sfx(n), onEnd: end }, o)); if (!over) { G.cine = s; document.body.classList.add('cine'); const b = document.getElementById('banner'); if (b) b.classList.remove('go'); } } catch (e) { console.error(e); end({ skipped: true }); }
  });
  const seen = (k, set) => { const pl = G.pl; if (!pl) return true; pl.seen = pl.seen || {}; const was = !!pl.seen[k]; if (set) pl.seen[k] = 1; return was; };
  const actors = (W, e) => ({ map: W.map, renderer: G.stageR, hero: G.knight && G.knight.h, mob: e.view, heroAt: { x: W.player.x, y: W.player.z }, mobAt: { x: e.x, y: e.z } });
  // the boss is introduced in full the first time, in a second after that
  G.onBoss = (W, e) => { if (!e.view || W !== G.W) return; const first = !seen('boss' + e.look, true); if (G.stageR) G.stageR.cam.set = true; G.playScene('boss:' + e.look, Object.assign(actors(W, e), { first })).then(() => { W.lean = null; if (!first) return; const t = (G.MON.bosses[e.name] || {}).sin_mech; if (t && G.W === W) UI.say(t); }); };
  // its first fall in the story: a piece of the star comes loose
  G.onBossDead = (W, e) => { const no = W.map && W.map.dungeon; if (W !== G.W || W.pit || !e.view || !no || no <= (G.pl.cleared || 0) || e.decoy) return; setTimeout(() => { if (G.W === W && !W.over) G.playScene('dead:' + e.look, Object.assign(actors(W, e), { count: no })).then(() => { e.deadT = 99; W.lean = null; }); }, 380); };

  G.newGame = async (sin, style) => {
    G.pl = G.blankHero(sin, style); G.starterGear(G.pl, G.weaponOf(G.pl)); G.autoBuild(G.pl); G.tell('open', { fresh: true }); G.save(); G.W = null; G.scene = null; UI.show('play'); UI.blank(); G.song('town');
    await G.playScene('story:open', { hero: { sin, weapon: G.weaponOf(G.pl), gear: {} } }); G.enterTown(true);
  };
  G.continueGame = () => { G.pl = G.load(); if (!G.pl) { UI.create(); return; } G.tell('open', {}); G.enterTown(); };
  G.enterTown = first => travel('เมืองรอยดาว', '', async () => {
    G.tell('town', {}); const run = Object.assign(newRun(1, 0), { town: true }); G.run = run; run.anim.play('idle'); G.save(); place(G.makeTown(run)); G.song('town');
    if (first) banner('เมืองรอยดาว', 'เดินไปที่ประตูดันแรก แล้วกดเข้า'); else if (G.pl.from === 1) { G.pl.from = 2; G.save(); banner('ยินดีต้อนรับกลับมา', 'เกมย้ายมาเป็นมุมเฉียงแล้ว ของเดิมอยู่ในกระเป๋าครบ'); }
  });
  G.startRun = (no, difIndex) => {
    const d = G.dunInfo(no), pl = G.pl; pl.lastDungeon = no;
    const go = async prog => { await G.loadMobs(no, G.stageR ? G.stageR.s : 1.2, prog); G.run = newRun(no, difIndex); pl.stats.runs++; G.song('d' + no); enterFloor(1); };
    if (!window.AldriaScenes || seen('gate' + no, true)) return travel(d.name, 'บาป' + d.sin + ' · Lv ' + d.lv[0] + '–' + d.lv[1], async p => { await go(p); G.sfx('portal'); });
    // the first visit: the gate's own sign while the pictures are made
    let f = 0; G.W = null; UI.show('play'); UI.blank(); G.song('d' + no); return Promise.all([G.playScene('gate:' + no, { progress: () => f }), G.loadMobs(no, G.stageR ? G.stageR.s : 1.2, q => { f = q * (G.thrift ? 0.3 : 0.98); }).then(() => (G.thrift ? G.bakeRest(4000, q => { f = 0.3 + q * 0.3; }) : 0)).then(() => (G.thrift && G.stageR ? G.keepAhead(G.heroFigure(), G.stageR.s, 4500, q => { f = 0.6 + q * 0.38; }) : 0)).then(() => { f = 1; })]).then(() => go());
  };
  G.startDummy = () => travel('ลานซ้อม', '', async prog => {
    await G.loadMobs(1, G.stageR ? G.stageR.s : 1.2, prog); const run = G.run = Object.assign(newRun(1, 0), { floor: 0, dif: { hp: 1, dmg: 1 } }); place(G.makeDummyWorld(run)); banner('ลานซ้อม', 'หุ่นไม่ตายและไม่ตีกลับ ดูดาเมจจริงมุมซ้ายบน');
  });
  G.startPit = P => travel('หลุมดาวตก ระดับ ' + P, 'ฆ่าให้เต็มแถบใน 15 นาที แล้วปราบผู้เฝ้าหลุม', async () => { const run = G.run = Object.assign(newRun(1, 0), { pit: P, dif: G.pitDif(P) }); G.pl.stats.runs++; G.song('pit'); await pitFloor(run); });
  // the end of the story, once: after the seventh boss
  const home = async () => { if (!seen('end') && (G.pl.cleared || 0) >= 7) { seen('end', true); G.save(); G.W = null; UI.show('play'); UI.blank(); await G.playScene('story:end', { hero: G.heroFigure().h }); } return G.enterTown(); };
  const pitFloor = async run => { const W = G.makePitWorld(run); await G.loadMobs(W.map.dungeon, G.stageR ? G.stageR.s : 1.2); place(W); if (W.pitBoss) G.song('boss'); else banner('ชั้น ' + run.pitGame.floorNo, G.dunInfo(W.map.dungeon).name); };
  function enterFloor(f) {
    const run = G.run, d = G.dunInfo(run.dungeon); run.floor = f; const W = G.startFloor(run, f); place(W); if (f === 4) G.song('boss');
    const first = run.pl.stats.runs <= 1 && f === 1;
    if (f !== 4) banner(d.name + ' · ชั้น ' + f, first ? (TOUCH ? 'ลากนิ้วฝั่งซ้ายเพื่อเดิน ตัวละครตีเอง แตะปุ่มขวาใช้สกิล' : 'คลิกพื้นหรือ WASD เดิน ตัวละครตีเอง · 1–5 สกิล · Space หลบ') : f === 2 ? 'มีอีลิทสามตัวเฝ้าทางแยก' : f === 3 ? 'มินิบอสเฝ้าทางไปห้องบอส' : 'มอน Lv ' + W.monLevel);
  }
  function banner(a, b, kind) {
    const el = document.getElementById('banner'); if (!el) return; el.innerHTML = '<b>' + G.esc(a) + '</b><span>' + G.esc(b || '') + '</span>';
    el.classList.toggle('ult', kind === 'ult'); el.classList.toggle('boss', kind === 'boss'); el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
  }
  G.banner = banner; G.say = t => UI.say && UI.say(t);

  G._endFloor = W => endFloor(W);
  function endFloor(W) {
    const run = G.run, t = run.totals, pl = G.pl, o = W.over; if (o.left) return;
    if (W.spots) G.applySpots(W, W.spots.done());
    t.stat = G.addStat(t.stat, W.stat); t.log = W.log.slice(-200);
    t.dmgBy = t.dmgBy || {}; for (const k in (W.dmgBy || {})) t.dmgBy[k] = (t.dmgBy[k] || 0) + W.dmgBy[k];
    t.kills += W.kills; t.xp += W.xpGained; t.gold += W.goldGained; t.items.push(...W.itemsFound); t.levels += W.levelUps || 0; t.t += W.t; if (W.sealGained) t.seal = W.sealGained;
    if (W.parts) { t.parts = t.parts || {}; for (const k in W.parts) t.parts[k] = (t.parts[k] || 0) + W.parts[k]; }
    pl.stats.kills += W.kills; pl.stats.time = (pl.stats.time || 0) + W.t;
    run.hpCarry = W.player ? W.player.hp / W.player.maxHp : 1;
    const town = home;
    if (!o.win) {
      pl.stats.deaths++; G.save(); G.song(null);
      const btns = [G.el('button', { class: 'primary', onclick: town }, 'กลับเมือง')];
      if (W.kind === 'boss') btns.unshift(G.el('button', { onclick: () => { run.hpCarry = 1; run.stats = G.statsOf(pl); run.totals = blankTotals(); travel('ห้องบอส', '', async () => enterFloor(4)); } }, 'สู้บอสอีกครั้ง'));
      UI.results({ title: o.reason === 'หมดเวลา' ? 'หมดเวลา' : 'พ่ายแพ้…', sub: 'ไม่เสียของ ทุกอย่างที่เก็บได้อยู่ในกระเป๋าแล้ว' + (W.kind === 'boss' ? ' · บอสสูงกว่าคุณ 2 เลเวล ลงดันซ้ำเก็บของและตีบวกก่อนก็ได้' : ''), rows: summaryRows(t), items: t.items, buttons: btns });
      return;
    }
    if (o.next) {      // between floors: heal a little, carry on
      run.hpCarry = Math.min(1, run.hpCarry + 0.35); run.stats = G.statsOf(pl); G.save(); G.sfx('portal');
      if (run.pit) travel('หลุมดาวตก', run.pitGame.full ? 'ห้องผู้เฝ้าหลุม' : 'ชั้น ' + (run.pitGame.floorNo + 1), () => pitFloor(run)); else travel(run.floor === 3 ? 'ห้องบอส' : 'ชั้น ' + (run.floor + 1), G.dunInfo(run.dungeon).name, async () => enterFloor(run.floor + 1)); return;
    }
    G.song('town');
    if (o.pit) {
      const P = run.pit, before = pl.pitBest || 0; pl.pitBest = Math.max(before, P); pl.stats.bosses++; G.save();
      const unl = [20, 35, 50, 65].map((v, i) => (P >= v && before < v ? G.MON.difficulty[i + 2].name : null)).filter(Boolean);
      UI.results({ title: 'ผ่านหลุมดาวตกระดับ ' + P + '!', sub: unl.length ? 'ปลดความยาก: ' + unl.join(' · ') : 'ระดับสูงสุดที่ผ่าน: ' + pl.pitBest, rows: summaryRows(t), items: t.items, buttons: [G.el('button', { onclick: () => G.startPit(Math.min(150, P + 1)) }, 'ระดับ ' + Math.min(150, P + 1)), G.el('button', { class: 'primary', onclick: town }, 'กลับเมือง')] });
      return;
    }
    if (o.boss) {
      const first = run.dungeon > (pl.cleared || 0), gift = G.firstClear(pl, run.dungeon); if (gift) t.items.push(gift); pl.stats.bosses++; if (pl.autoBuild !== false) G.autoBuild(pl); G.save();
      const rows = summaryRows(t); if (t.seal) rows.push(['ตราบอส', 'ตรา' + t.seal[0] + ' +' + t.seal[1] + ' (มี ' + pl.inv.tokens[t.seal[0]] + ')']); const unl = [];
      if (first) { if (gift) unl.push('รางวัลปราบครั้งแรก: ' + gift.name); if (run.dungeon < 7) unl.push('ปลดดัน ' + (run.dungeon + 1) + ': ' + G.dunInfo(run.dungeon + 1).name); else unl.push('ปลดหลุมดาวตก'); if ([1, 4].includes(run.dungeon)) unl.push('ช่องรูนเพิ่ม 1 ช่อง'); if ([3, 5].includes(run.dungeon)) unl.push('ช่องสกิลเพิ่ม 1 ช่อง'); if ([2, 4, 6, 7].includes(run.dungeon)) unl.push('แต้มแขนงบาป +2'); if (run.dungeon === 1) unl.push('ความยาก "ยาก"'); }
      UI.results({ title: 'ปราบ' + (W.bossDef ? W.bossDef.name : 'บอส') + 'แล้ว!', sub: unl.join(' · '), rows, items: t.items, buttons: [G.el('button', { onclick: () => G.startRun(run.dungeon, run.difIndex) }, 'ลงซ้ำ'), G.el('button', { class: 'primary', onclick: town }, 'กลับเมือง')] });
    }
  }
  // reactions, clones, shields and interrupts of all floors together
  G.addStat = (q, s) => {
    q = q || G.newStat(); if (!s) return q;
    for (const k in s.rx) { const a = q.rx[k] = q.rx[k] || { n: 0, hits: 0 }; a.n += s.rx[k].n; a.hits += s.rx[k].hits; }
    for (const k in s.casts) q.casts[k] = (q.casts[k] || 0) + s.casts[k];
    for (const o of ['clone', 'chakra']) for (const k in s[o]) q[o][k] = (q[o][k] || 0) + s[o][k];
    for (const k of ['heal', 'absorb', 'cc', 'cut', 'dodged']) q[k] += s[k] || 0;
    return q;
  };
  function ninjaRows(t, tot) {
    const s = t.stat, rows = []; if (!s) return rows;
    const rx = Object.entries(s.rx).sort((a, b) => b[1].n - a[1].n); if (rx.length) rows.push(['คอมโบธาตุ', rx.map(([k, v]) => k + ' ×' + v.n).join(' · ')]);
    if (s.clone.made) rows.push(['ร่างแยก', 'เรียก ' + s.clone.made + ' ตัว · ดาเมจ ' + Math.round(s.clone.dmg / Math.max(1, tot) * 100) + '% · รับแทน ' + G.fmt(s.clone.took)]);
    if (s.absorb > 0) rows.push(['โล่กันดาเมจ', G.fmt(s.absorb)]);
    if (s.cut) rows.push(['ตัดท่าศัตรู', s.cut + ' ครั้ง']);
    return rows;
  }
  function summaryRows(t) {
    const tot = Object.values(t.dmgBy || {}).reduce((a, b) => a + b, 0);
    const by = Object.entries(t.dmgBy || {}).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => ['· ' + k, G.fmt(v) + ' (' + Math.round(v / Math.max(1, tot) * 100) + '%)']);
    return [['เวลา', Math.floor(t.t / 60) + ' นาที ' + Math.round(t.t % 60) + ' วิ'], ['ฆ่ามอน', t.kills], ['XP', G.fmt(t.xp) + (t.levels ? ' (เลเวลอัป ' + t.levels + ')' : '')], ['ทอง', G.fmt(t.gold)], ['ไอเท็ม', t.items.length], ...(t.parts ? [['ชิ้นส่วนมอน', Object.entries(t.parts).sort((a, b) => b[1] - a[1]).map(([k, v]) => G.partName(k) + ' ×' + v).join(' · ')]] : []), ...ninjaRows(t, tot), ...(by.length ? [['ดาเมจรวม', G.fmt(tot)]].concat(by) : [])];
  }
  // straight into a floor (4 = the boss) with the hero as he is: tests and pictures
  G.jumpTo = (no, f, difIndex) => travel(G.dunInfo(no).name, '', async prog => { await G.loadMobs(no, G.stageR ? G.stageR.s : 1.2, prog); G.run = newRun(no, difIndex); G.song('d' + no); enterFloor(f); });
  G.leaveRun = () => { if (!G.W || G.W.kind === 'town') { G.pause(false); return; } G.W.over = { win: false, left: true }; G.pause(false); G.save(); G.enterTown(); };
  // the build or the gear changed while a floor is on (pages opened from the pause menu)
  G.rebuilt = () => { const W = G.W; if (!W || !W.player || !G.run) return; const st = G.run.stats = G.statsOf(G.pl), p = W.player, k = p.hp / p.maxHp; G.setupFight(W, p, st); if (W.safe) p.auras.length = 0; p.hp = p.maxHp * k; G.refreshHero(); };

  // a phone held upright: the fight waits behind the "turn your phone" page until it is turned, or the player says upright is fine
  const tall = typeof matchMedia === 'function' ? matchMedia('(orientation: portrait) and (max-width: 760px)') : { matches: false };
  G.upright = on => { document.body.classList.toggle('upright', !!on); G.store.set('aldria_upright', on ? 1 : 0); };
  const turnFirst = W => tall.matches && W.kind !== 'town' && !document.body.classList.contains('upright');

  G.pause = on => { if (G.cine) return; const box = document.getElementById('pause'); if (!G.W) return; G.paused = on; if (box) { box.hidden = !on; if (on && UI.pauseMenu) UI.pauseMenu(box); } };

  // ------------------------------------------------------------------ input
  const TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const input = G.input = { mx: 0, mz: 0, dodge: false, skill: -1, keys: new Set(), stick: null, aim: null };
  const KEYMAP = { ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R', ArrowUp: 'U', KeyW: 'U', ArrowDown: 'D', KeyS: 'D' };
  window.addEventListener('keydown', e => {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (G.cine) { G.cine.key(e.code); e.preventDefault(); return; }
    if (UI.cur !== 'play') { if (e.code === 'Escape' && UI.cur === 'town' && G.W) UI.closePage(); return; }
    if (KEYMAP[e.code]) { input.keys.add(KEYMAP[e.code]); e.preventDefault(); }
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'KeyK') { input.dodge = true; e.preventDefault(); }
    const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4 }[e.code]; if (n != null) input.skill = n;
    if (e.repeat) return;
    if (e.code === 'Escape' || e.code === 'KeyP') G.pause(!G.paused);
    if (e.code === 'KeyE' || e.code === 'KeyF') UI.use();
    if (e.code === 'Tab' || e.code === 'KeyM') { UI.bigMap(); e.preventDefault(); }
    if (e.code === 'KeyI') UI.town('items'); if (e.code === 'KeyC') UI.town('hero'); if (e.code === 'KeyT') UI.town('tree'); if (e.code === 'KeyG') UI.town('skills');
    if (e.code === 'KeyQ' && G.W && G.W.player) { G.W.player.auto = !G.W.player.auto; UI.hud(); }
  });
  window.addEventListener('keyup', e => { if (KEYMAP[e.code]) input.keys.delete(KEYMAP[e.code]); });
  window.addEventListener('blur', () => input.keys.clear());
  // walk to a point on the floor through what has been explored
  G.walkTo = (W, x, z) => { const p = W.player, f = W.fog, path = A.findPath(W.map, p.x, p.z, x, z, { allow: c => f.seen[c] && !f.shut[c] }); W.path = path; W.goTo = path.length ? { x: path[path.length - 1].x, z: path[path.length - 1].y } : null; W.stuck = 0; };
  const follow = W => {
    const p = W.player, L = W.path; while (L && L.length && Math.hypot(L[0].x - p.x, L[0].y - p.z) < 9) L.shift(); if (!L || !L.length) { W.path = W.goTo = null; return [0, 0]; }
    if (Math.hypot(p.vx, p.vz) < 20 && p.busy <= 0) { if (++W.stuck > 24) { W.path = W.goTo = null; return [0, 0]; } } else W.stuck = 0;
    const dx = L[0].x - p.x, dz = L[0].y - p.z, d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d];
  };
  function readInput() {
    let mx = 0, mz = 0; const W = G.W;
    if (input.keys.has('L')) mx -= 1; if (input.keys.has('R')) mx += 1; if (input.keys.has('U')) mz -= 1; if (input.keys.has('D')) mz += 1;
    if (input.stick) { mx = input.stick.x; mz = input.stick.y; }
    if (W && W.map && W.player) { if (mx || mz) { W.path = null; W.goTo = null; } else if (W.path) [mx, mz] = follow(W); }
    input.mx = mx; input.mz = mz;
    if (G.botOn && W && G.botInput) G.botInput(W, input);
  }
  // touch: a stick where the thumb lands on the left half; mouse: click or hold to walk
  function setupPointer() {
    const area = document.getElementById('stickArea'), knob = document.getElementById('stick'), cv = document.getElementById('cv'); let id = null, ox = 0, oy = 0, held = false, lastGo = 0;
    const down = e => {
      if (G.cine) { G.cine.tap(e.clientX, e.clientY); return; }
      if (e.pointerType === 'mouse') { if (e.button) return; held = true; area.setPointerCapture(e.pointerId); go(e, true); return; }
      if (e.clientX > innerWidth * 0.5 || id != null) return; id = e.pointerId; ox = e.clientX; oy = e.clientY; area.setPointerCapture(id); knob.hidden = false; knob.style.left = ox + 'px'; knob.style.top = oy + 'px'; input.stick = { x: 0, y: 0 };
    };
    const go = (e, now) => { const t = performance.now(); if (!G.W || !G.W.map || G.paused || (!now && t - lastGo < 110)) return; lastGo = t; const b = cv.getBoundingClientRect(), q = G.toFloor(e.clientX - b.left, e.clientY - b.top); G.walkTo(G.W, q.x, q.z); };
    const move = e => {
      if (e.pointerType === 'mouse') { const b = cv.getBoundingClientRect(); if (G.stageR && G.stageR.view) input.aim = G.toFloor(e.clientX - b.left, e.clientY - b.top); if (held) go(e); return; }
      if (e.pointerId !== id) return; let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy), m = 50; if (d > m) { if (d > m * 1.7) { ox += dx * (1 - m * 1.7 / d); oy += dy * (1 - m * 1.7 / d); knob.style.left = ox + 'px'; knob.style.top = oy + 'px'; } dx = dx / d * m; dy = dy / d * m; }      // the stick follows a thumb that wanders off
      knob.firstChild.style.transform = `translate(${dx}px,${dy}px)`; input.stick = d < 8 ? { x: 0, y: 0 } : { x: dx / m, y: dy / m };
    };
    const up = e => { if (e.pointerType === 'mouse') { held = false; return; } if (e.pointerId !== id) return; id = null; input.stick = null; knob.hidden = true; knob.firstChild.style.transform = ''; };
    area.addEventListener('pointerdown', down); area.addEventListener('pointermove', move); area.addEventListener('pointerup', up); area.addEventListener('pointercancel', up); area.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !held) input.aim = null; });
  }

  // ------------------------------------------------------------------ the title: the seven knights in front of the fallen star
  G.titleScene = () => {
    const H = window.AldriaHeroes; if (!H || !G.stageR) return null; const map = A.generate({ dungeon: 'town', cleared: 7 }), fog = new A.Fog(map); fog.all(); const last = G.store.get(SAVE, null), sins = G.D.sins.map(s => s.name), first = last && sins.includes(last.sin) ? last.sin : 'โทสะ', order = [first, ...sins.filter(s => s !== first)];
    const at = [[0, 0], [-128, -16], [128, -16], [-252, -46], [252, -46], [-368, -92], [368, -92]], x0 = map.spawn.x, z0 = map.spawn.y + 6;
    const figures = order.map((s, i) => { const st = G.stylesOf(s)[i % 2], k = new G.Knight({ sin: s, weapon: st.weapon, gear: { helmet: null, top: null, bottom: null, shield: st.items && st.items.shield ? 'อัศวิน' : null } }); k.play('idle_gd'); k.h.face(Math.PI / 2 - at[i][0] * 0.0009, true); return { k, x: x0 + at[i][0], z: z0 + at[i][1], t: 1.2 + i * 1.7 }; });
    return { map, fog, x: x0, y: z0, figures, tick(dt) { for (const f of this.figures) { f.t -= dt; if (f.t <= 0 && !f.k.h.busy) { f.t = 5 + Math.random() * 6; f.k.play(['attack1', 'attack3', 'cast', 'attack2'][Math.floor(Math.random() * 4)]); } f.k.update(dt); } } };
  };

  // ------------------------------------------------------------------ frame loop
  let last = 0, acc = 0;
  const STEP = 1 / 60;
  G._readInput = () => readInput();
  G.tickFight = (dt) => {
    const W = G.W; if (!W || W.over) return;
    W.dt = dt;
    if (W.hitstop > 0) { W.hitstop -= dt; return; }
    W.t += dt;
    G.updatePlayer(W, dt, input);
    G.updateAllies(W, dt);
    G.updateMonsters(W, dt);
    G.updateShared(W, dt);
    G.updateFloor(W, dt); if (W.over) G.floorOver(W);
  };
  function frame(now) {
    requestAnimationFrame(frame);
    const real = Math.min(0.25, (now - last) / 1000 || 0); last = now;
    if (G.cine) { const s = G.cine; try { s.frame(Math.min(real, 0.05)); } catch (e) { console.error(e); s.finish(true); G.cine = null; document.body.classList.remove('cine'); } return; }
    if (UI.cur === 'title') { if (!G.scene) G.scene = G.titleScene(); if (G.scene) { const d = Math.min(real, 0.05); G.scene.tick(d); G.drawScene(G.scene, d, real); } return; }
    if (UI.cur !== 'play' || !G.W) return; G.scene = null;
    const W = G.W; let drawn = 0;
    if (!G.paused && !turnFirst(W)) {
      readInput(); acc += Math.min(real, 0.1); let n = 0;
      while (acc >= STEP && n < 6) { G.tickFight(STEP); acc -= STEP; drawn += STEP; n++; if (W.over) break; }
      if (acc > STEP * 6) acc = 0; if (W.over) { drawn = Math.min(real, 0.1); if (W.player.anim) W.player.anim.update(drawn, 0, 0); }
    }
    G.drawWorld(W, drawn, real);
    UI.hudTick();
    if (W.over && !W.endHandled) { W.endHandled = true; setTimeout(() => { if (G.W === W) endFloor(W); }, W.over.win ? (W.over.next ? 60 : 500) : 1700); }
  }
  const size = () => { G.sizeStage(innerWidth, innerHeight, Math.min(2, window.devicePixelRatio || 1)); };

  G.boot = async () => {
    const canvas = document.getElementById('cv'); G.stage(canvas); size(); window.addEventListener('resize', size); setupPointer();
    if (G.store.get('aldria_upright', 0)) document.body.classList.add('upright');
    if (G.store.get('aldria_slow', 0)) G.setThrift(1); G.calm = G.store.get('aldria_calm', false) || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
    try { await Promise.race([Promise.all([document.fonts.load('600 17px Mitr', 'ก'), document.fonts.load('17px Sarabun', 'ก')]), new Promise(r => setTimeout(r, 900))]); } catch (e) { /* system font */ }
    requestAnimationFrame(frame); UI.title(); setTimeout(() => { try { A.generate({ dungeon: 1, floor: 1, seed: 1 }); } catch (e) { /* only to warm up */ } }, 300);
  };
})();
