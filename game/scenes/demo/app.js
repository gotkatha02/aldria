// หน้าทดลองฉาก: ดูเป็นตัวอย่างการต่อฉากเข้าลูปของเกม
(function () {
  const S = AldriaScenes, M = AldriaMaps, H = AldriaHeroes, B = AldriaMobs, $ = id => document.getElementById(id), cv = $('cv'), g = cv.getContext('2d', { alpha: false }), D = M.DATA.dungeons;
  let sin = 'โทสะ', calm = matchMedia('(prefers-reduced-motion: reduce)').matches, scene = null, room = null, last = 0, wait = 0, now = null;
  const size = () => { const d = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (room) room.R.resize(w, h, devicePixelRatio || 1); else { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } };
  // ห้องบอสแบบในเกม: MapRenderer ของเกมวาดลง canvas เดียวกับฉาก
  function enter(no) {
    const map = M.generate({ dungeon: no, floor: 'boss', seed: 7 }), fog = new M.Fog(map), R = new M.MapRenderer(cv), b = map.monsters[0], set = new B.MobSet(no, 1.5), hero = H.create({ sin }), mob = set.make(b.name), at = { x: b.x - 430, y: b.y + 330 }; fog.update(at.x, at.y); R.setMap(map, fog); hero.light = H.scene(no); hero.play('ready'); hero.face(-0.6, true); mob.face(2.4); room = { no, map, fog, R, set, hero, mob, name: b.name, heroAt: at, mobAt: { x: b.x, y: b.y } }; size();
  }
  function game(dt) {                                               // วาดเกมตอนไม่มีฉาก
    const r = room; r.hero.update(dt); r.mob.update(dt); r.map.monsters[0].dead = true; r.R.draw({ x: r.heroAt.x, y: r.heroAt.y, dt, player: (c, sx, sy, s) => { if (!r.gone) r.mob.draw(c, sx + (r.mobAt.x - r.heroAt.x) * s, sy + (r.mobAt.y - r.heroAt.y) * 0.5 * s, s); r.hero.draw(c, sx, sy, s); } }); r.map.monsters[0].dead = false;
  }
  function start(id, o) {
    now = [id, o]; $('menu').hidden = true; $('bar').hidden = true; const [k, n] = id.split(':'), end = () => { scene = null; if (k === 'boss' || k === 'dead') { if (k === 'dead') room.gone = true; $('bar').hidden = false; $('kill').hidden = k === 'dead'; } else menu(); };
    if (k === 'boss' || k === 'dead') { if (k === 'boss' || !room || room.name !== n || room.gone) enter(S.BOSS_NO[n]); wait = 0.35; room.next = () => { const r = room; scene = S.play(id, Object.assign({ ctx: g, renderer: r.R, map: r.map, hero: r.hero, mob: r.mob, heroAt: r.heroAt, mobAt: r.mobAt, reduced: calm, count: r.no, onEnd: end }, o)); }; }
    else { room = null; size(); let p = 0; scene = S.play(id, Object.assign({ ctx: g, hero: { sin }, reduced: calm, onEnd: end }, k === 'gate' ? { progress: () => (p = Math.min(1, p + 0.008)) } : {}, o)); }
  }
  function menu() { scene = room = null; $('menu').hidden = false; $('bar').hidden = true; }
  const btn = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; return b; };
  $('story').append(btn('ฉากเปิดเกม', () => start('story:open')), btn('ฉากจบ', () => start('story:end')));
  for (const d of D) { const tr = document.createElement('tr'); tr.style.setProperty('--c', S.U.SIN[d.no]); const n = d.boss.name; for (const b of [btn(n, () => start('boss:' + n)), btn('เจออีกครั้ง', () => start('boss:' + n, { first: false })), btn('บอสตาย', () => start('dead:' + n)), btn('ป้าย' + d.name, () => start('gate:' + d.no))]) { const td = document.createElement('td'); td.append(b); tr.append(td); } $('boss').append(tr); }
  const opts = () => { $('sins').replaceChildren(...Object.keys(H.SINS).map(n => { const b = btn('อัศวิน' + n, () => { sin = n; opts(); }); b.setAttribute('aria-pressed', n === sin); return b; })); $('calm').setAttribute('aria-pressed', calm); }; $('calm').onclick = () => { calm = !calm; opts(); };
  $('again').onclick = () => start(now[0], now[1]); $('kill').onclick = () => start('dead:' + room.name); $('back').onclick = menu;
  cv.addEventListener('pointerdown', e => { if (scene) scene.tap(e.clientX, e.clientY); }); addEventListener('keydown', e => { if (scene) { scene.key(e.code); e.preventDefault(); } else if (e.code === 'Escape') menu(); });
  addEventListener('resize', size); opts(); size();
  function step(dt) { if (scene) scene.frame(dt); else if (room) { if (room.next && (wait -= dt) < 0) { const f = room.next; room.next = null; f(); } game(dt); } }
  function loop(t) { const dt = Math.min(0.05, Math.max(0.001, (t - last) / 1000)); last = t; if (!DEMO.stop) step(dt); requestAnimationFrame(loop); }
  window.DEMO = { start, menu, step, get scene() { return scene; }, get room() { return room; }, set calm(v) { calm = v; opts(); }, set sin(v) { sin = v; opts(); } };
  document.fonts.load('600 40px Mitr', 'ก').then(() => document.fonts.load('500 20px Mitr', 'ก')).finally(() => requestAnimationFrame(loop));
})();
