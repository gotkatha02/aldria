// plug.js — ต่อโลกเปิดเข้าเกมจริง: เปิดเกม ข้ามแมพ ล้มแล้วตื่น ปุ่มของแต่ละที่ในเมือง หน้าจอ เสียง และเซฟอัตโนมัติ   โหลดเป็นไฟล์สุดท้าย
// ไม่แก้ไฟล์ของเกม: ครอบฟังก์ชันที่เกมเรียกผ่าน G กับ G.UI   ช่องให้ใบอื่นเสียบอยู่ใน G.world (ดู README.md หัวข้อ "ใบอื่นเสียบยังไง")
(function () {
  'use strict'; const G = window.G, X = G && G.world, UI = G && G.UI; if (!X || !UI || !UI.screen || !X.pages || !X.baker || typeof document === 'undefined') return;
  const C = X.C, hud = UI.screen, P = X.pages, B = X.baker, I = X.iris, nameOf = id => (X.infoOf(id) || {}).name || id, wait = ms => new Promise(r => setTimeout(r, ms)), frames = n => new Promise(r => { let t = setTimeout(r, 400); const go = () => (n-- > 0 ? requestAnimationFrame(go) : (clearTimeout(t), r())); go(); }), idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 2500 }) : f => setTimeout(f, 60);
  const on = () => (G.W && G.W.world && !G.W.gone ? G.W : null);

  // ------------------------------------------------------------ ช่องเสียบของใบอื่น
  X.users = [];                 // (W, { type, spot, npc, got, shut }) => true ถ้าจัดการเอง ปุ่มนั้นไม่ทำอย่างอื่นต่อ
  X.first = [];                 // () => {} ก่อนออกเดินทางทุกครั้ง (ปลุกระบบที่หลับอยู่)
  X.ticks = [];                 // (W, วินาที) => {} ทุกเฟรมตอนอยู่ในโลกเปิด
  X.press = null;               // () => true ถ้าปุ่มใช้ของกำลังเป็นของงานที่ทำค้างอยู่ (จังหวะขุดแร่)
  X.busy = () => false;         // หน้าของใบอื่นเปิดทับอยู่ไหม
  X.marksFrom.push(W => (W.pl.level < 4 && !X.save(W.pl).seen.z01_f1 && X.has('z01_f1') ? [{ map: 'z01_f1', name: 'ทุ่งกังหันลม', icon: 'quest' }] : []));      // วันแรกของเกมใหม่

  // ------------------------------------------------------------ ตัววาด
  const stage = G.stage; G.stage = cv => { const R = stage(cv); B.hook(R); const label = R.label; R.label = (t, c, z) => { const W = on(); return label(W && ((z === 19 && c === '#fff1d2') || (z === 17 && (W.boss && t === W.boss.name || G.plated && [...G.plated].some(e => e.name === t)))) ? '' : t, c, z); }; return R; };      // ชื่อประตูย้ายขึ้นไปอยู่เหนือวงแสง (scene.js) ใต้วงมีปุ่มของหน้าจอบังอยู่   ชื่อเจ้าถิ่นอยู่บนแถบเลือด ชื่อตัวซุ่มอยู่บนป้ายของหน้าจอแล้ว
  const asleep = G.sleeperView; if (asleep) G.sleeperView = m => { if (m.view || !on()) return asleep(m); const n = X.lookOf(m.name); return n === m.name ? asleep(m) : (m.view = asleep({ name: n, id: m.id })); };      // ยังไม่มีภาพของตัวเอง ยืมตัวที่ใกล้ที่สุด

  // ------------------------------------------------------------ เพลง: แมพโลกเปิดดูแลเองใน game/audio/world/src/plug.js (เจ้าถิ่น เสียงเท้า บรรยากาศด้วย) ที่นี่เหลือแค่เมืองหลวงแบบเดิม
  const tune = W => { const A = window.AldriaAudio; if (!W.map.world) G.song(A && A.zoneSong ? A.zoneSong(C.CAPITAL) : 'town'); };

  // ------------------------------------------------------------ เข้าแมพ
  let first = false; G.listen((what, d) => { if (what === 'map') first = d.first; });
  function arrive(id, o) {
    const W = X.enter(id, o), H = window.AldriaHeroes; G.stageR.cam.set = false; if (G.knight) { G.knight.h.light = H ? H.scene(W.map.dungeon) : null; G.knight.play('idle_gd'); } X.hush(); P.signOff(); if (UI.cur !== 'play') UI.blank(); UI.show('play'); UI.hud(); tune(W); G.save(); W.met = new Set(); return W;
  }
  // ไปแมพ id   o: { gate, spot, x, y, hp, heal, from, dark: true = จอมืดอยู่แล้ว, say: [หัวข้อ, ข้อความ] }   ม่านปิดในเกม หรือจอมืดทันทีเมื่อมาจากหน้าอื่น
  let going = null; X.moving = () => !!going; for (const k of ['titleScene', 'drawScene']) { const f = G[k]; if (f) G[k] = (...a) => (going ? null : f(...a)); }      // กดเล่นต่อทันทีที่หน้าแรกขึ้น: ไม่เสียเวลาวาดฉากหลังของหน้าแรกอยู่ใต้จอโหลด
  X.go = (id, o) => going || (going = (async () => {
    o = o || {}; const F = window.AldriaFiles; if (F && F.ready && !F.ready()) { G.paused = true; document.body.classList.add('wdark'); P.late(nameOf(id), 'กำลังโหลดโลก')(0.02); await F.when(); }      // เน็ตช้า: ไฟล์เกมยังมาไม่ครบ
    for (const f of X.first) f(); G.paused = true; P.signOff(); if (UI.closeModal) UI.closeModal(); G.paused = true; const seen = on() && UI.cur === 'play'; if (!seen) { B.calm(false); if (!window.ALDRIA_NO_BAKER) B.start(); } const ready = B.ready(id, o), F1 = [ready ? 1 : 0, 1], bars = () => bar && bar(F1[0] * 0.65 + F1[1] * 0.35); let bar = null; const prep = ready ? null : B.prepare(id, o, f => { F1[0] = f; bars(); });
    try {
      if (seen && !o.dark) await X.close(); else { I.k = I.to = 0; document.body.classList.add('wdark'); if (!seen) bar = P.late(nameOf(id), 'กำลังเตรียมแมพ'); } const fit = seen ? null : steady(f => { F1[1] = f; bars(); });
      if (prep) { let ok = false; prep.then(() => { ok = true; }, () => { ok = true; }); await Promise.race([prep, wait(260)]); if (!ok && !bar) bar = P.late(nameOf(id), 'กำลังเตรียมแมพ'); await prep; }
      await G.loadMobs('world', G.stageR.s); await fit; B.hold(id); const W = arrive(id, o); X.open(); await frames(2); P.lateOff(); G.paused = false; P.sign(W.map, first); if (o.say) setTimeout(() => { if (G.W === W) UI.say(...o.say); }, 3100); B.tick(W); return W;
    } catch (e) { console.error(e); X.clearIris(); P.lateOff(); if (on()) G.paused = false; else UI.title(); return null; }
  })().finally(() => { going = null; B.calm(true); }));
  // เครื่องช้า: ทำภาพท่าประจำของอัศวินไว้หลังจอมืดครั้งแรก เหมือนตอนเข้าดัน   ทำไปพร้อมกับที่ช่างเตรียมแมพ
  let warmed = false; async function steady(prog) { if (!G.thrift || warmed || !G.keepAhead) return; warmed = true; prog(0); G.heroFigure(); await G.keepAhead(G.knight, G.stageR.s, 2200, prog); prog(1); }

  // ------------------------------------------------------------ ประตู
  X.cross = async (W, g) => {
    if (going || P.isOpen() || X.busy()) return; if (X.tooHigh(W.pl, g) && !X.save(W.pl).seen[g.to]) { const ok = await P.skull(g); if (G.W !== W) return; if (!ok) { const q = X.doorstep(W.map, g.key); if (q) { W.player.x = q.x; W.player.z = q.z; G.turn(W.player, q.dir); W.path = W.goTo = null; } return; } } X.warp(W, g); X.go(g.to, { gate: g.at, from: W.world.id });
  };

  // ------------------------------------------------------------ เริ่มเกม กลับจากดัน ลานซ้อม
  G.enterTown = fresh => {
    const pl = G.pl, back = G.W && !G.W.world ? G.W : null, old = !pl.world || !pl.world.map; let q;
    if (fresh) q = { id: C.CAPITAL, gate: C.FIRST_GATE, heal: true, say: ['ออกเดินทาง', 'ลงใต้ผ่านประตูนี้ ไปทุ่งกังหันลม'] }; else if (back) { const r = X.resume(pl), I0 = X.infoOf(r.id); q = back.kind === 'dummy' || (I0 && I0.kind === 'town') ? { id: r.id, x: r.x, y: r.y, heal: true } : X.wakeAt(pl); } else q = X.resume(pl);
    if (!fresh && !back && old) q.say = ['ยินดีต้อนรับสู่โลกเปิด', 'เดินออกประตูเมืองไปได้ทั้งสี่ทิศ ของเดิมอยู่ครบ']; if (pl.from === 1) pl.from = 2; return X.go(q.id, q);
  };
  for (const k of ['startRun', 'startDummy', 'startPit', 'jumpTo']) { const f = G[k]; if (f) G[k] = (...a) => { const W = on(); if (W) { X.remember(W); X.leave(W); X.hush(); P.signOff(); } return f(...a); }; }
  const leave = G.leaveRun; G.leaveRun = () => { const W = on(); if (!W) return leave(); G.pause(false); if (W.safe) return; if (!X.calm(W)) { G.sfx('no'); UI.say('ยังกลับไม่ได้', 'มอนยังอยู่ใกล้ ถอยออกมาแล้วรอ 5 วินาที'); return; } const q = X.wakeAt(G.pl); delete q.heal; X.go(q.id, q); };
  const title = UI.title; UI.title = () => { const W = on(); if (W) { X.remember(W); G.save(); X.leave(W); } X.hush(); P.signOff(); P.close(); X.clearIris(); warmed = false; title(); soon(); };

  // ------------------------------------------------------------ ล้ม
  X.onFall = W => { G.song(null); G.save(); X.hush(); setTimeout(() => { if (G.W === W && UI.cur === 'play') P.fallen(W, () => { const q = X.wakeAt(G.pl); hud.hide(); X.go(q.id, Object.assign(q, { say: ['ตื่นแล้ว', W.over.lost ? 'เสีย EXP นิดหน่อย ของอยู่ครบ' : 'ไม่เสียอะไรเลย ไปลุยใหม่ได้'] })); }); }, 1700); };

  // ------------------------------------------------------------ ปุ่มของแต่ละที่
  const use = UI.use; UI.use = () => { const W = on(); if (!W) return use(); if (W.over || G.paused || going || (X.press && X.press())) return; if (!W.use()) return; W.useAt = null; };
  const PAGE = { smithy: 'smith', gems: 'skills', tree: 'tree', shop: 'shop', ward: 'ward' };
  X.onUse = (W, q) => {
    for (const f of X.users) try { if (f(W, q) === true) return; } catch (e) { console.warn(e); } const s = q.spot, n = q.npc;
    if (q.type === 'talk') { G.sfx('ui_tap'); if (n) X.speak(n, n.hello || '…'); return; }
    if (q.type === 'gather') return;      // หีบเปิดแล้ว ของป่าไปทำต่อใน friends.js
    if (q.shut) { G.sfx('no'); if (s.type === 'pit') UI.say('ฝาหินปิดอยู่', G.farmOpen(W.pl) ? 'ปราบบอสครบ 7 ดันก่อน' : 'เปิดเมื่อถึงเลเวล ' + C.FARM_LEVEL); else UI.say('ประตูดันยังปิดอยู่', 'เปิดเมื่อถึงเลเวล ' + C.FARM_LEVEL + ' ตอนนี้คุณเลเวล ' + W.pl.level); return; }
    if (s.type === 'dungeon') { UI.gate(s.dungeon); return; } if (s.type === 'pit') { UI.pitGate(); return; } if (s.type === 'training') { G.startDummy(); return; }
    if (s.type === 'stash') { G.sfx('ui_open'); G.paused = true; G.savePage(['stash', 'build', 'backup'], 'stash', () => { G.paused = false; }); return; }
    if (s.type === 'inn') { X.sleep(W, s, n); return; }
    if (PAGE[s.type]) { G.sfx('ui_open'); UI.town(PAGE[s.type]); return; } if (n && n.hello) X.speak(n, n.hello); else UI.say(s.name || nameOf(W.world.id));
  };
  X.sleep = async (W, s, n) => { G.paused = true; await X.close(); const b = P.late('หลับปุ๋ย', 'zZz'); b(1); G.sfx('heal'); await wait(G.calm ? 250 : 750); P.lateOff(); X.open(); G.paused = false; UI.hud(); G.save(); UI.say('ฟื้นเต็มแล้ว', 'ถ้าล้ม จะตื่นที่' + (s.name && s.name.length < 24 && !n ? s.name : 'โรงแรมนี้')); };

  // ------------------------------------------------------------ หน้าจอ: ชื่อแมพ เลเวล ลูกศรที่หมาย ปุ่มที่ใช้ได้ และหน้าหยุดเกม
  const up = hud.update.bind(hud); let at = 0, hint = null;
  hud.update = (st, dt) => {
    const W = on(); if (W && st && st.map) {
      const t = performance.now(); if (t - at > 60) { at = t; const s = W.over || going ? null : G.spotHere(W); W.useAt = s; hint = X.hint && X.hint(W, s) || (s ? { label: s.label || s.name, locked: !!s.locked, key: 'E' } : null); }
      st.use = hint; st.map.name = W.safe ? W.map.name.split(' ')[0] : W.map.name; st.map.floor = W.safe ? 'เมือง' : X.lvText(W.map.lv); st.map.cleared = undefined; st.map.exits = X.marksOf(W).filter(q => G.dd(q.x, q.y, W.player.x, W.player.z) > 260).slice(0, 2).map(q => ({ x: q.x, y: q.y, name: q.name || 'ที่หมาย' })); if (st.boss && W.boss && W.boss.lord) { st.boss.phases = [50]; st.boss.phase = W.boss.enraged ? 2 : 1; st.boss.enraged = false; if (st.elites) st.elites = st.elites.filter(q => q.name !== W.boss.name); }
    } up(st, dt);
  };
  const bars = UI.hud; UI.hud = () => { bars(); const W = on(), bar = document.querySelector('.ah .pages'); if (!W || !bar) return; const b = bar.lastElementChild; if (!b || b.dataset.w33) return; const n = b.cloneNode(true); n.dataset.w33 = 1; n.lastChild.textContent = 'แผนที่โลก'; n.addEventListener('click', () => { G.sfx('ui_open'); X.openMap(); }); b.replaceWith(n); };
  const wide = hud.bigMap.bind(hud); hud.bigMap = o1 => { if (!on() || !X.openMap) return wide(o1); if (o1 !== false) X.openMap('map'); };
  const show = hud.show.bind(hud); hud.show = (n, o) => {
    // หน้าสรุปของดันฟาร์ม (ใบ 8) ส่งปุ่มมาเอง: เลือกของ ลงซ้ำพร้อมกุญแจ   วางลงแถวปุ่มของหน้าจอใบ 29
    if (n === 'result' && o && o.buttons && o.buttons.some(b => b && b.nodeType)) { o.onAgain = null; const r = show(n, o), ft = document.querySelector('.ah .res .ft'); if (ft) for (const b of o.buttons) if (b && b.nodeType) { b.className = 'bt' + (b.classList.contains('primary') ? ' go' : ''); ft.insertBefore(b, ft.lastElementChild); } return r; }
    const W = on(); if (n === 'pause' && W && o) { o.place = W.map.name; o.sub = W.safe ? 'เมือง' : X.lvText(W.map.lv); if (!W.safe) o.townSub = 'ไป' + nameOf(X.wakeAt(G.pl).id).split(' ')[0]; } return show(n, o); };
  const results = UI.results; UI.results = o => { if (o && o.kind === 'dungeon') { o.unlocks = (o.unlocks || []).filter(t => /^(รางวัล|ความยาก)/.test(t)); if (gift && !o.unlocks.some(t => /^รางวัล/.test(t))) o.unlocks.unshift('รางวัลปราบครั้งแรก: ' + gift.name); } gift = null; if (o) o.buttons = o.buttons || []; results(o); };
  let gift = null; const clear1 = G.firstClear; G.firstClear = (pl, no) => (gift = clear1(pl, no));
  // หน้าเมนูในเมืองไม่มีแท็บประตูดัน: เข้าดันจากปากทางในทุ่งกับลานหลุมดาว
  const pages = UI.town; UI.town = k => { if (k === 'gates' || (!k && UI.tab === 'gates')) k = UI.tab = 'hero'; pages(k); const T = document.querySelectorAll('#town .tabs button'); for (const b of T) if (b.textContent === 'ประตูดัน') b.remove(); };
  const gate = UI.gate; if (!G.eg) UI.gate = no => { gate(no); const a = document.querySelector('#modal .gate p'), s = G.dunInfo(no); if (a) a.textContent = 'บาป' + s.sin + ' · มอนเลเวลเท่าคุณ ตีแรงขึ้นตามไปด้วย'; };
  G.lockWhy = i => 'เปิดที่เลเวล ' + (i >= 5 ? 71 : 43); G.runeLockWhy = k => 'เปิดที่เลเวล ' + (k === 1 ? 15 : 57);      // ในโลกเปิดปลดตามเลเวลอย่างเดียว
  const help = UI.help; UI.help = () => { help(); const L = [...document.querySelectorAll('#modal .help p')], d = L.find(p => /^\s*ดัน/.test(p.textContent)); if (d) d.innerHTML = '<b>โลกเปิด</b> เดินผ่านวงแสงที่ขอบแมพเพื่อไปแมพถัดไป แมพที่มีหัวกะโหลกแรงกว่าคุณมาก ในเมืองเดินใกล้คนหรือสถานที่แล้วกดปุ่มที่ขึ้นมา (E) โรงแรมฟื้นเต็มและเป็นจุดตื่น สถานีดาวหางพาไปเมืองที่เคยเดินถึง ล้มแล้วตื่นที่เมืองล่าสุด ตั้งแต่เลเวล ' + C.XP_LOSS_FROM + ' เสีย EXP นิดหน่อย</p><p><b>เจ้าถิ่นกับดัน</b> เจ้าถิ่นโซนละตัว ปราบแล้วกลับมาใน 15 นาที · ดันทั้ง 7 เปิดที่เลเวล ' + C.FARM_LEVEL + ' เข้าได้จากปากทางในทุ่งและลานหลุมดาวในเมืองหลวง'; };

  // ------------------------------------------------------------ ข่าว
  G.listen((what, d) => {
    if (what === 'gateShut') { G.sfx('no'); UI.say('ทางนี้ยังไม่เปิด', d.name + (d.lv ? ' · ' + X.lvText(d.lv) : '')); }
    else if (what === 'fieldBoss' && d.up) { UI.say('เจ้าถิ่นกลับมาแล้ว', d.name + ' · ' + nameOf(d.map) + ' Lv ' + d.level); }
    else if (what === 'fieldBoss') UI.say('ปราบเจ้าถิ่นแล้ว!', d.name + ' จะกลับมาในอีก 15 นาที');
  });
  const auto = G.botInput; if (auto) G.botInput = (W, input) => { if (!W.world || G.botClear != null) return auto(W, input); G.botClear = 1; try { auto(W, input); } finally { G.botClear = null; } };      // ปุ่ม "เดินเอง" ในทุ่งไล่ฝูงไปเรื่อยๆ

  // เครื่องช้า: แผ่นตัวเลขดาเมจเต็มจอใช้ความละเอียดเท่าจอพอ
  let thin = 0; const slim = () => { const n = G.thrift ? 1 : 0; if (n === thin || !hud.ink || !hud.L) return; thin = n; hud.ink.size(hud.w, hud.h, hud.L.scale, n ? 1 : hud.dpr); };

  // ------------------------------------------------------------ ทุกเฟรม
  let saved = 0, lord = null; const tick = UI.hudTick; UI.hudTick = real => {
    tick(real); const W = on(); if (!W || W.over) return; const p = W.player, t = performance.now(); B.tick(W); slim();
    if (W.boss !== lord) { lord = W.boss; if (lord && lord.lord) P.lord(lord); }
    if (W.met && W.t > 3.3 && !G.paused && !going) for (const n of W.map.npcs) { if (n.role === 'talk' || !n.hello || W.met.has(n) || Math.abs(n.x - p.x) > 230 || Math.abs(n.y - p.z) > 260) continue; W.met.add(n); X.speak(n, n.hello, 3.4, { small: true }); break; }      // คนให้บริการทักเมื่อเดินเข้ามาครั้งแรก
    if (t - saved > 10000) { saved = t; idle(() => { if (on() && !G.paused) G.save(); }); } for (const f of X.ticks) try { f(W, real); } catch (e) { console.warn(e); }
  };

  // ที่ยืนล่าสุดของตัวที่เล่นอยู่ จดแยกไว้ให้หน้าแรกเตรียมแมพล่วงหน้าได้โดยไม่ต้องเปิดเซฟ
  const save = G.save; G.save = () => { save(); const pl = G.pl; if (pl && pl.id != null && pl.world && pl.world.map) G.store.set('aldria_at', { id: pl.id, map: pl.world.map, x: pl.world.x, y: pl.world.y }); };

  // ------------------------------------------------------------ เปิดเกม: หน้าแรกขึ้นก่อน แล้วค่อยปลุกช่างกับเตรียมแมพที่ค้างไว้
  const soon = () => idle(async () => { B.calm(false); if (window.AldriaFiles && AldriaFiles.when) await AldriaFiles.when(); if (UI.cur !== 'title' && UI.cur !== 'create') return; if (X.poster && UI.cur === 'title') await X.poster(); else await B.start(); if (UI.cur !== 'title' && UI.cur !== 'create' || !G.stageR || !G.stageR.s) return; const h = G.saves && G.saves.heroes().find(q => q.current), w = h && G.store.get('aldria_at', null), q = w && w.id === h.id && X.has(w.map) ? [w.map, { x: w.x, y: w.y }] : [C.CAPITAL, h ? {} : { gate: C.FIRST_GATE }]; B.prepare(q[0], q[1], null, true).catch(() => {}); });
  const boot = G.boot; G.boot = async () => { await boot(); if (!window.ALDRIA_NO_BAKER) soon(); };
})();
