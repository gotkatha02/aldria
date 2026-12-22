// 70_main.js — the game: save and load, a new hero, the town -> dungeon -> town loop, input (keyboard, mouse,
// touch stick), the frame loop and pause.
'use strict';
(function () {
  const UI = G.UI;
  const SAVE = 'aldria_save';
  G.VERSION = 1;

  // ------------------------------------------------------------------ save
  G.blankHero = (sin, look) => ({
    v: G.VERSION, sin, look, level: 1, xp: 0, gold: 0, mats: { scrap: 0, dust: 0, crystal: 0, core: 0 }, seals: {},
    gems: [], runes: {}, nodes: [], asc: null, notables: [], equip: {}, bag: [], cleared: 0, wtype: 'ดาบ', autoBuild: true,
    stats: { runs: 0, deaths: 0, kills: 0, bosses: 0 }, created: Date.now(),
  });
  G.save = () => { if (G.pl) G.store.set(SAVE, G.pl); };
  G.load = () => {
    const s = G.store.get(SAVE, null);
    if (!s || !s.sin) return null;
    const b = G.blankHero(s.sin, s.look || 'wolf8k');
    return Object.assign(b, s, { mats: Object.assign(b.mats, s.mats || {}), stats: Object.assign(b.stats, s.stats || {}) });
  };

  // ------------------------------------------------------------------ build helpers
  G.applyLoadout = pl => {
    const lo = G.loadoutOf(pl);
    pl.gems = lo.gems.slice(); pl.runes = JSON.parse(JSON.stringify(lo.runes));
  };
  G.autoBuild = pl => {
    G.applyLoadout(pl);
    const t = G.autoTree(pl);
    pl.nodes = t.nodes;
    const fa = G.fullAscList(pl);
    pl.asc = fa.asc;
    const un = G.unlocks(pl);
    pl.notables = fa.notables.slice(0, un.asc / 2);
  };

  G.equip = (pl, it) => {
    const k = it.slot, old = pl.equip[k];
    pl.bag = pl.bag.filter(x => x !== it);
    if (old) pl.bag.push(old);
    pl.equip[k] = it;
    if (k === 'w') { pl.wtype = it.wtype || 'ดาบ'; G.ensureAnim(); }
  };
  G.unequip = (pl, k) => { const it = pl.equip[k]; if (!it) return; if (pl.bag.length >= G.BAG_MAX) { UI.toast('กระเป๋าเต็ม'); return; } delete pl.equip[k]; pl.bag.push(it); };
  G.salvage = (pl, it) => {
    if (it.locked) { UI.toast('ชิ้นนี้ล็อกไว้'); return; }
    pl.bag = pl.bag.filter(x => x !== it);
    G.addMats(pl, G.salvageOf(it));
    if (it.rarity === 3 && it.pow) { pl.codex = pl.codex || {}; pl.codex[it.pow[0]] = Math.max(pl.codex[it.pow[0]] || 0, it.pow[1]); }
  };
  // wear the best piece of every slot (score: damage x toughness^0.6, the same weights as the bag's green arrows)
  G.autoEquip = pl => {
    let changed = 0;
    for (const k of G.SLOTS) {
      const cands = pl.bag.filter(it => it.slot === k);
      if (!cands.length) continue;
      const cur = G.statsOf(pl);
      const mL = G.monLevelFor(Math.min(7, (pl.cleared || 0) + 1), pl.level);
      const val = st => st.dps * Math.pow(st.maxHp / G.takenMult(st, mL, false), 0.6);
      let best = null, bv = val(cur) * 1.002;
      for (const it of cands) { const v = val(G.statsOf(pl, { [k]: it })); if (v > bv) { bv = v; best = it; } }
      if (best) { G.equip(pl, best); changed++; }
    }
    return changed;
  };
  G.salvageBelow = (pl, maxR) => { const list = pl.bag.filter(it => it.rarity <= maxR && !it.locked); for (const it of list) G.salvage(pl, it); return list.length; };

  // ------------------------------------------------------------------ the hero's rig
  G.PACKS = {};
  let animCache = null;
  G.ensureAnim = () => {
    const pl = G.pl;
    const id = pl.look, skin = G.CHARS[id].skins[pl.wtype || 'ดาบ'] || G.CHARS[id].skins['ดาบ'];
    if (animCache && animCache.id === id && animCache.skin === skin) return Promise.resolve(animCache);
    return Promise.all([G.loadChar(id), G.loadChar('wolf8k')]).then(([pack, wolf]) => {
      G.PACKS[id] = pack; G.PACKS.wolf8k = wolf;
      animCache = { id, skin, pack, anim: new G.Animator(pack, skin, { scale: 0.16 }) };
      return animCache;
    });
  };

  // ------------------------------------------------------------------ flow
  G.newGame = (sin, look) => {
    G.pl = G.blankHero(sin, look);
    G.autoBuild(G.pl);
    // starting gear: a common sword, helmet, coat, trousers and a shield (the engine assumes worn armour)
    for (const k of ['w', 'h', 't', 'b', 's']) G.pl.equip[k] = G.makeItem(k, 1, 0, { dungeon: 1, wtype: 'ดาบ' });
    G.save();
    G.ensureAnim().then(() => UI.town('dungeons'));
  };
  G.continueGame = () => {
    G.pl = G.load();
    if (!G.pl) { UI.create(); return; }
    G.ensureAnim().then(() => UI.town('dungeons'));
  };

  G.startRun = (no, difIndex) => {
    const pl = G.pl;
    const d = G.MON.difficulty[difIndex || 0] || {};
    const dif = { hp: d.hp || 1, dmg: d.dmg || 1, elite_mods: d.elite_mods || 1, drop: [1, 1.25, 1.5, 1.75, 2, 2.5][difIndex || 0], seals: [1, 1, 2, 2, 3, 3][difIndex || 0] };
    G.ensureAnim().then(an => {
      pl.lastDungeon = no;
      const run = { pl, dungeon: no, dif, difIndex: difIndex || 0, seed: (Date.now() & 0xffffff) >>> 0, stats: G.statsOf(pl), anim: an.anim, floor: 1, hpCarry: 1,
        totals: { kills: 0, xp: 0, gold: 0, items: [], levels: 0, t: 0 } };
      an.anim.play('idle', { loop: true });
      G.run = run;
      pl.stats.runs++;
      enterFloor(1);
    });
  };
  G.startDummy = () => {
    const pl = G.pl;
    G.ensureAnim().then(an => {
      const run = { pl, dungeon: 0, dif: { hp: 1, dmg: 1 }, difIndex: 0, seed: 1, stats: G.statsOf(pl), anim: an.anim, floor: 0, hpCarry: 1, totals: { kills: 0, xp: 0, gold: 0, items: [], levels: 0, t: 0 } };
      G.run = run; G.W = G.makeDummyWorld(run);
      UI.show('play'); UI.hud(); banner('ห้องซ้อม', 'ตีหุ่นเพื่อดูดาเมจจริงของบิ้ว · Esc แล้วกดออกเพื่อกลับเมือง'); G.paused = false;
    });
  };
  G.startPit = (P) => {
    const pl = G.pl;
    G.ensureAnim().then(an => {
      const run = { pl, dungeon: 1, dif: G.pitDif(P), difIndex: 0, pit: P, seed: (Date.now() & 0xffffff) >>> 0, stats: G.statsOf(pl), anim: an.anim, floor: 1, hpCarry: 1,
        totals: { kills: 0, xp: 0, gold: 0, items: [], levels: 0, t: 0 } };
      G.run = run; pl.stats.runs++;
      G.W = G.makePitWorld(run, P);
      UI.show('play'); UI.hud();
      banner('หลุมดาวตก ระดับ ' + P, 'ฆ่าให้เต็มแถบภายใน 15 นาที แล้วปราบผู้เฝ้าหลุม');
      G.paused = false;
    });
  };
  function enterFloor(f) {
    const run = G.run;
    run.floor = f;
    G.W = G.startFloor(run, f);
    UI.show('play');
    UI.hud();
    const d = G.dunInfo(run.dungeon);
    const first = run.pl.stats.runs <= 1 && f === 1;
    banner(f === 4 ? 'ห้องบอส' : d.name + ' · ชั้น ' + f, first ? 'เดิน WASD/ลูกศร (มือถือลากนิ้วซ้าย) · ตีและใช้สกิลเอง · Space หลบ' : f === 4 ? (G.W.bossDef ? G.W.bossDef.name + ' · หลบวงแดง' : '') : (f === 2 ? 'มีอีลิทรออยู่' : f === 3 ? 'มินิบอสเฝ้าทางออก' : 'มอน Lv ' + G.W.monLevel));
    G.paused = false;
  }
  function banner(a, b, kind) {
    const el = document.getElementById('banner');
    el.innerHTML = '<b>' + G.esc(a) + '</b><span>' + G.esc(b || '') + '</span>';
    el.classList.toggle('ult', kind === 'ult'); el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
  }
  G.banner = banner;

  G._endFloor = W => endFloor(W);
  function endFloor(W) {
    const run = G.run, t = run.totals, pl = G.pl;
    t.stat = G.addStat(t.stat, W.stat); t.log = W.log.slice(-200);
    t.dmgBy = t.dmgBy || {}; for (const k in (W.dmgBy || {})) t.dmgBy[k] = (t.dmgBy[k] || 0) + W.dmgBy[k];
    t.kills += W.kills; t.xp += W.xpGained; t.gold += W.goldGained; t.items.push(...W.itemsFound); t.levels += W.levelUps || 0; t.t += W.t;
    pl.stats.kills += W.kills;
    run.hpCarry = W.player ? W.player.hp / W.player.maxHp : 1;
    const o = W.over;
    if (!o.win) {
      pl.stats.deaths++;
      G.save();
      const btns = [G.el('button', { class: 'primary', onclick: () => UI.town('items') }, 'กลับเมือง')];
      if (W.kind === 'boss') btns.unshift(G.el('button', { onclick: () => { run.hpCarry = 1; run.stats = G.statsOf(pl); run.totals = { kills: 0, xp: 0, gold: 0, items: [], levels: 0, t: 0 }; enterFloor(4); } }, 'สู้บอสอีกครั้ง'));
      UI.results({ title: 'พ่ายแพ้…', sub: 'ตายแล้วไม่เสียของ ของที่เก็บได้อยู่ในกระเป๋าแล้ว' + (W.kind === 'boss' ? ' · ลองสวมของที่ดีกว่า หรือเก็บเลเวลอีกหน่อย' : ''), rows: summaryRows(t),
        items: t.items, buttons: btns });
      return;
    }
    if (o.next) {
      // between floors: heal a little, carry on
      run.hpCarry = Math.min(1, run.hpCarry + 0.35);
      run.stats = G.statsOf(pl);
      G.save();
      enterFloor(run.floor + 1);
      return;
    }
    if (o.pit) {
      const P = run.pit;
      pl.pitBest = Math.max(pl.pitBest || 0, P);
      G.save();
      const unl = [20, 35, 50, 65].map((v, i) => P >= v && (pl.pitBest === P) ? G.MON.difficulty[i + 2].name : null).filter(Boolean);
      UI.results({ title: 'ผ่านหลุมดาวตกระดับ ' + P + '!', sub: unl.length ? 'ปลดความยาก: ' + unl.join(' · ') : 'ระดับสูงสุดที่ผ่าน: ' + pl.pitBest, rows: summaryRows(t), items: t.items,
        buttons: [G.el('button', { onclick: () => G.startPit(P + 1) }, 'ระดับ ' + (P + 1)), G.el('button', { class: 'primary', onclick: () => UI.town('items') }, 'กลับเมือง')] });
      return;
    }
    if (o.boss) {
      const first = run.dungeon > (pl.cleared || 0);
      if (first) pl.cleared = run.dungeon;
      pl.stats.bosses++;
      if (pl.autoBuild !== false) G.autoBuild(pl);
      G.save();
      const rows = summaryRows(t);
      if (W.sealGained) rows.push(['ตราบอส', W.sealGained + ' (มี ' + (pl.seals[W.sealGained] || 0) + ')']);
      const unl = [];
      if (first) {
        if (run.dungeon < 7) unl.push('ปลดดัน ' + (run.dungeon + 1) + ': ' + G.dunInfo(run.dungeon + 1).name);
        if ([1, 4].includes(run.dungeon)) unl.push('ช่องรูนเพิ่ม 1 ช่อง');
        if ([3, 5].includes(run.dungeon)) unl.push('ช่องสกิลเพิ่ม 1 ช่อง');
        if ([2, 4, 6, 7].includes(run.dungeon)) unl.push('แต้มแขนงบาป +2');
        if (run.dungeon === 1) unl.push('ความยาก "ยาก"');
      }
      UI.results({ title: 'ปราบ' + (W.bossDef ? W.bossDef.name : 'บอส') + 'แล้ว!', sub: unl.join(' · '), rows, items: t.items,
        buttons: [G.el('button', { onclick: () => G.startRun(run.dungeon, run.difIndex) }, 'ลงซ้ำ'), G.el('button', { class: 'primary', onclick: () => UI.town('items') }, 'กลับเมือง')] });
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
    return [['เวลา', Math.floor(t.t / 60) + ' นาที ' + Math.round(t.t % 60) + ' วิ'], ['ฆ่ามอน', t.kills], ['XP', G.fmt(t.xp) + (t.levels ? ' (เลเวลอัป ' + t.levels + ')' : '')], ['ทอง', G.fmt(t.gold)], ['ไอเท็ม', t.items.length], ...ninjaRows(t, tot), ...(by.length ? [['ดาเมจรวม', G.fmt(tot)]].concat(by) : [])];
  }
  G.leaveRun = () => { if (!G.W) return; G.W.over = { win: false, left: true }; G.paused = false; const t = G.run.totals; t.items.push(...G.W.itemsFound); G.save(); const train = G.W.kind === 'dummy'; G.W = null; UI.town(train ? null : 'items'); };

  G.pause = (on) => {
    if (!G.W) return;
    G.paused = on;
    document.getElementById('pause').hidden = !on;
  };

  // ------------------------------------------------------------------ input
  const input = G.input = { mx: 0, mz: 0, dodge: false, skill: -1, keys: new Set(), stick: null };
  const KEYMAP = { ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R', ArrowUp: 'U', KeyW: 'U', ArrowDown: 'D', KeyS: 'D' };
  window.addEventListener('keydown', e => {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (KEYMAP[e.code]) { input.keys.add(KEYMAP[e.code]); e.preventDefault(); }
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'KeyK') { input.dodge = true; e.preventDefault(); }
    const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4 }[e.code]; if (n != null) input.skill = n;
    if (e.code === 'Escape' || e.code === 'KeyP') G.pause(!G.paused);
    if (e.code === 'KeyQ' && G.W && G.W.player) { G.W.player.auto = !G.W.player.auto; UI.hud(); }
  });
  window.addEventListener('keyup', e => { if (KEYMAP[e.code]) input.keys.delete(KEYMAP[e.code]); });
  window.addEventListener('blur', () => input.keys.clear());
  function readInput() {
    let mx = 0, mz = 0;
    if (input.keys.has('L')) mx -= 1; if (input.keys.has('R')) mx += 1; if (input.keys.has('U')) mz -= 1; if (input.keys.has('D')) mz += 1;
    if (input.stick) { mx = input.stick.x; mz = input.stick.y; }
    input.mx = mx; input.mz = mz;
    if (G.botOn && G.W && G.botInput) G.botInput(G.W, input);
  }
  // touch / mouse stick on the left half of the play area
  function setupStick() {
    const area = document.getElementById('stickArea'), knob = document.getElementById('stick');
    let id = null, ox = 0, oy = 0;
    area.addEventListener('pointerdown', e => { id = e.pointerId; ox = e.clientX; oy = e.clientY; area.setPointerCapture(id); knob.hidden = false; knob.style.left = ox + 'px'; knob.style.top = oy + 'px'; input.stick = { x: 0, y: 0 }; });
    area.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return;
      let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy), m = 50;
      if (d > m) { dx = dx / d * m; dy = dy / d * m; }
      knob.firstChild.style.transform = `translate(${dx}px,${dy}px)`;
      input.stick = d < 8 ? { x: 0, y: 0 } : { x: dx / m, y: dy / m };
    });
    const up = e => { if (e.pointerId !== id) return; id = null; input.stick = null; knob.hidden = true; knob.firstChild.style.transform = ''; };
    area.addEventListener('pointerup', up); area.addEventListener('pointercancel', up);
  }

  // ------------------------------------------------------------------ frame loop
  let canvas, ctx, last = 0, acc = 0;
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
    G.updateFloor(W, dt);
  };
  function frame(now) {
    requestAnimationFrame(frame);
    const dtReal = Math.min(0.1, (now - last) / 1000 || 0); last = now;
    if (UI.cur !== 'play' || !G.W) return;
    if (!G.paused) {
      readInput();
      acc += dtReal;
      let n = 0;
      while (acc >= STEP && n < 6) { G.tickFight(STEP); acc -= STEP; n++; if (G.W.over) break; }
      if (acc > STEP * 6) acc = 0;
    }
    G.W.dt = dtReal;
    fit();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    G.drawWorld(ctx, G.W);
    UI.hudTick();
    if (G.W.over && !G.W.endHandled) {
      G.W.endHandled = true;
      const W = G.W;
      setTimeout(() => { if (G.W === W) endFloor(W); }, W.over.win ? 500 : 1400);
    }
  }
  let scale = 1;
  function fit() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    scale = w / G.VIEW.w;
    G.VIEW.h = Math.round(h / scale);
  }

  G.boot = () => {
    canvas = document.getElementById('cv'); ctx = canvas.getContext('2d');
    setupStick();
    document.getElementById('resume').onclick = () => G.pause(false);
    document.getElementById('leave').onclick = () => { G.pause(false); G.leaveRun(); };
    requestAnimationFrame(frame);
    UI.title();
  };
})();
