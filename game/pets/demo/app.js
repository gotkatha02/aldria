// หน้าทดลอง: เดินบนแมพจริง แตะพื้นเพื่อเดิน
(function () {
  'use strict';
  const X = AldriaPets, A = AldriaMaps, $ = q => document.querySelector(q), cv = $('#game'), R = new A.MapRenderer(cv), S = { mats: { powder: 200, crystal: 80 }, pets: { v: 1, own: Object.fromEntries(X.DATA.filter(d => d.from === 'mob').map(d => [d.name, [1, 1, 1]])), on: 'ซาลาเปาไส้ทะลัก' } }; X.open(S);
  const k = AldriaHeroes.create({ sin: 'โทสะ', weapon: 'ดาบใหญ่' }), h = { x: 0, y: 0, vx: 0, vy: 0, hp: 1 }; let map, fog, path = [], loot = [], gold = 0, p = null, ev = [], at = null, low = 0;
  const pet = () => { const c = X.current(S); if (!c) p = null; else if (!p || p.name !== c.name || p.color !== c.color) { p = X.load(c.name, { color: c.color }); X.warm(p, R.s || 1.5); } };
  function go(v) { map = v === 'town' ? A.generate({ dungeon: 'town', cleared: 7 }) : A.generate({ dungeon: +v, floor: 1, seed: 'pets' + v }); map.monsters.forEach(m => { m.dead = true; }); fog = new A.Fog(map); fog.all(); R.setMap(map, fog); h.x = map.spawn.x; h.y = map.spawn.y; path = []; loot = []; k.light = AldriaHeroes.scene(v === 'town' ? 0 : +v); if (v === 'town') ev.push('town'); }
  const M = $('#map'); for (const [v, t] of [['town', 'เมือง'], ...[1, 2, 3, 4, 5, 6, 7].map(n => [n, 'ดัน ' + n])]) M.append(new Option(t, v)); M.value = 2; M.onchange = () => go(M.value);
  $('#bar').addEventListener('click', e => { const q = e.target.dataset.e; if (!q) return; if (q === 'coins') { for (let i = 0; i < 9; i++) { const a = Math.random() * 7, r = 80 + Math.random() * 170, x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r; if (A.walkable(map, x, y)) loot.push({ x, y, t: 0, gold: 5 }); } } else if (q === 'habit') { if (p) p.play('habit'); } else if (q === 'low') { h.hp = 0.2; low = 5; } else { if (q === 'legend') at = { x: h.x + 90, y: h.y }; if (q === 'death') { h.hp = 0; low = 5; k.play('down'); path = []; } ev.push(q); } });
  cv.addEventListener('pointerdown', e => { if (h.hp <= 0) return; const b = cv.getBoundingClientRect(), q = R.toWorld(e.clientX - b.left, e.clientY - b.top); path = A.findPath(map, h.x, h.y, q.x, q.y); });
  const size = () => { const b = $('#stage').getBoundingClientRect(); R.resize(b.width, b.height, Math.min(2, devicePixelRatio || 1)); }; addEventListener('resize', size);
  function coin(g, l, x, y, s) { g.fillStyle = '#ffcf3a'; g.strokeStyle = '#33232d'; g.lineWidth = 3 * s; g.beginPath(); g.ellipse(x, y - 6 * s, 8 * s * (0.45 + 0.55 * Math.abs(Math.cos(l.t * 5))), 8 * s, 0, 0, 7); g.stroke(); g.fill(); }
  let last = 0; function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; if (low > 0 && (low -= dt) <= 0) { h.hp = 1; k.play('idle'); if (p) p.brain.revive = true; }
    h.vx = h.vy = 0; if (path.length) { const q = path[0], d = Math.hypot(q.x - h.x, q.y - h.y); if (d < 9) path.shift(); else { const m = A.move(map, h.x, h.y, (q.x - h.x) / d * 270 * dt, (q.y - h.y) / d * 270 * dt, 20); h.vx = (m.x - h.x) / dt; h.vy = (m.y - h.y) / dt; h.x = m.x; h.y = m.y; } }
    const v = Math.hypot(h.vx, h.vy); if (h.hp > 0) { if (v > 8) { k.face(Math.atan2(h.vy, h.vx)); k.play('run', { speed: v }); } else k.play('idle'); } k.update(dt, h.vx, h.vy);
    for (const l of loot) { l.t += dt; if (!p && !l.pet && Math.hypot(l.x - h.x, l.y - h.y) < 40) { l.taken = true; gold += l.gold; } } loot = loot.filter(l => !l.taken);
    if (p) { p.update(dt, { hero: h, map, event: ev, at, loot, take: l => loot.splice(loot.indexOf(l), 1), give: L => { for (const l of L) gold += l.gold; } }); } ev = []; at = null;
    const L = loot.map(l => ({ x: l.x, y: l.y, w: 50, h: 40, draw: (g, x, y, s) => coin(g, l, x, y, s) })); if (p) L.push({ x: p.x, y: p.y, w: 130, h: 120, draw: (g, x, y, s) => p.draw(g, x, y, s) });
    R.draw({ x: h.x, y: h.y, dt, player: (g, x, y, s) => k.draw(g, x, y, s), actors: L }); $('#info').textContent = 'ทอง ' + gold + (p ? ' · ' + p.name : '');
  }
  size(); go(2); pet(); AldriaPetsUI.mount($('#pick'), { S, cleared: 7, town: true, say: t => { $('#info').textContent = t; }, onChange: pet }); requestAnimationFrame(frame); Object.assign(window, { demo: { S, h, R, get p() { return p; }, get map() { return map; }, go, get loot() { return loot; }, get gold() { return gold; }, walk(x, y) { path = A.findPath(map, h.x, h.y, x, y); } } });
})();
