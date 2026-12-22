// หน้าทดลองไอเท็ม: เดินบนแมพจริง ของตกพื้น เก็บเข้ากระเป๋า เปิดหน้าไอเท็ม   ดูไฟล์นี้เป็นตัวอย่างการต่อเข้าเกม
'use strict';
(function () {
  const A = AldriaMaps, M = A.CONFIG, H = AldriaHeroes, E = AldriaEngine.create(ALDRIA_DATA), C = AldriaItemsConfig, D = AldriaItemsData, sys = AldriaItems.create(D, C, E), P = E.D.presets, W = sys.SLOT.w, $ = id => document.getElementById(id);
  const KEY = 'aldria-items-v2', cv = $('game'), R = new A.MapRenderer(cv), DPR = () => cv.width / Math.max(1, innerWidth);
  const st = { dungeon: 1, diff: 0, build: 0 }; let S, map, fog, L, hero, ui = null, x = 0, y = 0, path = [], target = null, seed = 1, vx = 0, vy = 0;
  let tt = 0; const say = t => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2200); };
  const levelNow = () => (st.diff >= 2 ? 99 : Math.min(99, D.dungeons[st.dungeon - 1].lv[1] + (st.diff ? 3 : 0)));
  // บิ้วตามอาวุธที่ถือ: เกมจริงใช้เจมกับต้นไม้ของผู้เล่นแทน
  const buildNow = () => { const p = P[st.build], lv = S.player.lv; return E.cfgFromState(Object.assign({ sin: p.sin, weapon: p.weapon, title: p.title }, E.presetAt(p, lv)), lv); };

  function start(s) {
    S = sys.newGame(s === undefined ? 'aldria' : s, { weapon: P[st.build].weapon, lv: levelNow() }); const r = sys.rngOf(S), w = S.player.weapon;
    for (const slot of sys.SLOTS) if (slot !== sys.SLOT.s || sys.usesShield(w)) sys.equip(S, sys.put(S, sys.makeItem(r, { slot, type: slot === W ? w : sys.typesFor(slot).length > 1 ? D.armourLine[w] : null, lv: S.player.lv, rar: 0 })).id);
  }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify({ st, save: sys.save(S) })); } catch (e) { /* เล่นต่อได้ แค่ไม่จำ */ } $('n').textContent = S.bag.length; }
  function dress() { hero.set({ sin: P[st.build].sin, weapon: S.player.weapon }); AldriaGear.wear(hero, AldriaGear.from(S)); }
  function enter() {
    sys.setPlayer(S, { lv: levelNow() }); map = A.generate({ dungeon: st.dungeon, floor: 1, seed: 7 }); map.monsters = []; fog = new A.Fog(map); fog.all(); R.setMap(map, fog); size(); x = map.spawn.x; y = map.spawn.y; path = []; target = null; hero.light = H.scene(st.dungeon);
    L = new AldriaLoot.Ground({ seed: seed++, min: S.lootMin, ok: (a, b) => A.walkable(map, a, b) });
    $('where').firstChild.textContent = D.dungeons[st.dungeon - 1].name; $('where').lastChild.textContent = `${C.DIFFICULTY[st.diff]} · Lv ${S.player.lv}`; keep();
  }
  const size = () => R.resize(innerWidth, innerHeight, devicePixelRatio || 1);

  // ---- ดรอป
  const spot = () => { for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, d = 110 + Math.random() * 90, p = [x + Math.cos(a) * d, y + Math.sin(a) * d]; if (A.walkable(map, p[0], p[1])) return p; } return [x, y]; };
  function kill(kind, n) { const sum = { items: [], gold: 0, tokens: {} }; for (let i = 0; i < n; i++) { const m = sys.monsterOf(S, st.dungeon, kind, st.diff), d = sys.rollDrop(S, m); S.maxDiff = Math.max(S.maxDiff, st.diff); sum.gold += d.gold; sum.items.push(...d.items); for (const s in d.tokens) sum.tokens[s] = (sum.tokens[s] || 0) + d.tokens[s]; } L.drop(...spot(), sum, { d: st.dungeon }); keep(); if (!sum.items.length) say('รอบนี้มีแต่ทอง ' + sum.gold); }
  const make = o => sys.makeItem(sys.rngOf(S), Object.assign({ lv: S.player.lv, greater: true }, o)), typeOf = slot => { const T = sys.typesFor(slot); return T[Math.floor(Math.random() * T.length)]; };
  const one = rar => { const slot = sys.SLOTS[Math.floor(Math.random() * 6)]; return make({ slot, type: typeOf(slot), rar }); };
  function got(q) { const r = sys.collect(S, q); if (r.items.length) { const b = r.items.slice().sort((p, q2) => q2.rar - p.rar)[0]; say('ได้ ' + b.name + (r.items.length > 1 ? ' และอีก ' + (r.items.length - 1) + ' ชิ้น' : '')); } else if (r.salvaged.length) say('ย่อยเอง ' + r.salvaged.length + ' ชิ้น'); keep(); }

  // ---- กระเป๋า
  function openBag(page) {
    menu(false); $('bag').hidden = false; path = []; target = null;
    ui = AldriaItemsUI.mount($('bag'), { sys, S, build: buildNow(), hero, tabs: true, page, onClose: closeBag, onChange() { dress(); L.filter(S.lootMin || 0); keep(); } });
  }
  function closeBag() { if (ui) ui.destroy(); ui = null; $('bag').hidden = true; keep(); $('bagb').focus({ preventScroll: true }); }
  const menu = on => { $('menu').hidden = !on; $('menub').setAttribute('aria-expanded', Boolean(on)); };

  const act = {
    menu() { menu(false); $('menub').focus(); }, run() { kill('normal', 1500); kill('boss', 1); menu(false); },
    shower() { L.drop(...spot(), { items: [3, 3, 3, 3].map(one).concat([sys.SLOT.w, sys.SLOT.h].map(slot => make({ slot, type: typeOf(slot), rar: 4, set: D.sets[st.dungeon - 1].name }))), gold: 0, tokens: {} }, { d: st.dungeon }); menu(false); },
    pile() { L.drop(...spot(), { items: Array.from({ length: 40 }, (_, i) => one(i % 9 === 0 ? 3 : i % 3)), gold: 900, tokens: {} }, { d: st.dungeon }); menu(false); },
    hundred() { while (S.bag.length < 100) sys.put(S, one(Math.floor(Math.random() * 4))); keep(); openBag('bag'); },
    cheat() { S.gold += 1e6; for (const m in S.mats) S.mats[m] += 100; for (const s in S.tokens) S.tokens[s] += 100; keep(); say('เติมให้แล้ว'); },
    reset() { start(String(Date.now())); dress(); enter(); say('เริ่มใหม่แล้ว'); menu(false); },
    copy() { const t = $('save'); t.value = sys.save(S); t.select(); if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(() => say('คัดลอกแล้ว'), () => say('เลือกข้อความไว้ให้แล้ว คัดลอกได้เลย')); },
    load() {
      try { const q = JSON.parse($('save').value); if (AldriaItemsConvert.isOld(q)) { const r = AldriaItemsConvert.fromPrototype(sys, q); S = r.S; say(`แปลงเซฟเกมต้นแบบแล้ว ของครบ ${r.report.items} ชิ้น` + (r.report.lost.length ? ' อ่านไม่ออก ' + r.report.lost.length : '')); } else { S = sys.load(JSON.stringify(q.inv || q)); say('โหลดแล้ว'); } } catch (e) { say(e.message.includes('JSON') ? 'ข้อความนี้ไม่ใช่เซฟ' : e.message); return; }
      const lv = S.player.lv, i = P.findIndex(p => p.weapon === S.player.weapon); if (i >= 0) st.build = i; st.dungeon = D.dungeons.find(d => lv <= d.lv[1]).no; fill(); dress(); enter(); sys.setPlayer(S, { lv }); keep(); menu(false);
    },
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-do],[data-kill]'); if (!b) return; if (b.dataset.kill) kill(b.dataset.kill, { normal: 100, elite: 4, boss: 1 }[b.dataset.kill]); else act[b.dataset.do](); });
  $('menub').onclick = () => menu($('menu').hidden); $('bagb').onclick = () => openBag('bag');
  const fill = () => { const f = (id, list, v) => { $(id).textContent = ''; for (const [k, t] of list) $(id).add(new Option(t, k, false, k === v)); }; f('dungeon', D.dungeons.map(d => [d.no, d.no + '. ' + d.name]), st.dungeon); f('diff', C.DIFFICULTY.map((t, i) => [i, t]), st.diff); f('build', P.map((p, i) => [i, `${p.title} (${p.weapon})`]), st.build); };
  $('dungeon').onchange = e => { st.dungeon = +e.target.value; enter(); }; $('diff').onchange = e => { st.diff = +e.target.value; enter(); };
  $('build').onchange = e => { st.build = +e.target.value; const w = P[st.build].weapon; if (S.player.weapon !== w) sys.equip(S, sys.put(S, make({ slot: W, type: w, rar: 0 })).id); dress(); keep(); };

  // ---- เดิน: แตะพื้น แตะป้าย หรือ WASD   ค้าง Alt = โชว์ป้ายทุกชิ้น
  const keys = {}, dir = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  addEventListener('keydown', e => { if (e.key === 'Alt') { L.filter(L.min, true); e.preventDefault(); } if (ui) { if (e.key === 'Escape' || e.code === 'KeyI') closeBag(); return; } if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; if (e.code === 'KeyI') openBag('bag'); if (dir[e.code]) { keys[e.code] = 1; path = []; target = null; e.preventDefault(); } });
  addEventListener('keyup', e => { delete keys[e.code]; if (e.key === 'Alt') L.filter(L.min, false); }); addEventListener('blur', () => { for (const k in keys) delete keys[k]; L.filter(L.min, false); });
  cv.addEventListener('pointerdown', e => { menu(false); const p = R.toWorld(e.clientX, e.clientY), q = L.find(p.x, p.y, 6), to = q || p; path = A.findPath(map, x, y, to.x, to.y) || []; target = path.length ? path[path.length - 1] : null; });
  addEventListener('resize', size);

  // ---- ลูป
  const modern = typeof R.collect === 'function';                          // ตัววาดแมพรุ่นใบ 4 เรียงของกับกำแพงให้เอง รุ่นก่อนหน้าเรียงกับตัวละครเอง
  let last = 0; const perf = { ms: 0, n: 0 };
  function step(dt) {
    let a = 0, b = 0; for (const k in keys) { a += dir[k][0]; b += dir[k][1]; } if (!a && !b && path.length) { a = path[0].x - x; b = path[0].y - y; while (path.length && Math.hypot(a, b) < 14) { path.shift(); if (!path.length) { target = null; a = b = 0; break; } a = path[0].x - x; b = path[0].y - y; } }
    const d = Math.hypot(a, b), sp = d ? M.PLAYER_SPEED : 0, e = 1 - Math.exp(-dt / 0.055); vx += ((d ? a / d * sp : 0) - vx) * e; vy += ((d ? b / d * sp : 0) - vy) * e; if (!d && Math.hypot(vx, vy) < 4) vx = vy = 0; let rx = 0, ry = 0;
    if (vx || vy) { const p = A.move(map, x, y, vx * dt, vy * dt, M.PLAYER_RADIUS); rx = (p.x - x) / dt; ry = (p.y - y) / dt; x = p.x; y = p.y; } if (d) hero.face(Math.atan2(vy, vx)); const run = Math.hypot(rx, ry); if (run > 30) hero.play('run', { speed: run }); else if (hero.clip.name === 'run') hero.play('idle'); hero.update(dt, rx, ry);
    const q = L.update(dt, x, y); if (q) got(q);
  }
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(0.05, Math.max(0.001, (t - last) / 1000)); last = t; if (ui || !map) return; const t0 = performance.now(); step(dt); let ox = 0, oy = 0, s = 1;
    const player = (g, sx, sy, k) => { ox = sx - x * k; oy = sy - y * 0.5 * k; s = k; if (modern) { hero.draw(g, sx, sy, k); return; } L.floor(g, ox, oy, k); const T = L.actors().sort((p, q) => p.y - q.y), put = q => q.draw(g, q.x * k + ox, q.y * 0.5 * k + oy, k); for (const q of T) if (q.y <= y) put(q); hero.draw(g, sx, sy, k); for (const q of T) if (q.y > y) put(q); };
    R.draw(modern ? { x, y, dt, target, player, ground: (g, a, b, k) => L.floor(g, a, b, k), actors: L.actors() } : { x, y, dt, target, player }); const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); L.over(g, ox, oy, s, DPR()); perf.ms += (performance.now() - t0 - perf.ms) * 0.1; perf.n++;
  }

  // ---- เปิดหน้า
  function boot(old) {
    try { const k = old && old.save ? old : JSON.parse(localStorage.getItem(KEY) || 'null'); if (k) { S = sys.load(k.save); for (const q in st) if (Number.isInteger(k.st[q])) st[q] = k.st[q]; if (!D.dungeons[st.dungeon - 1] || !C.DIFFICULTY[st.diff] || !P[st.build]) Object.assign(st, { dungeon: 1, diff: 0, build: 0 }); } } catch (e) { S = null; }
    if (!S) start(); hero = new H.Hero({ sin: P[st.build].sin, weapon: S.player.weapon }); hero.trail = false; fill(); size(); dress(); enter(); say('แตะบอสให้ของตก แล้วเดินไปเก็บ'); requestAnimationFrame(frame);
  }
  const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ st, save: sys.save(S) })); if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
  window.DEMO = { sys, act, openBag, closeBag, perf, get S() { return S; }, get L() { return L; }, get ui() { return ui; }, get hero() { return hero; }, pos: () => [x, y], go(a, b) { path = [{ x: a, y: b }]; } };
})();
