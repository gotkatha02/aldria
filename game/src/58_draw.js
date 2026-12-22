// 58_draw.js — one frame of the fight on the map renderer of game/maps: red warnings and fields on the floor, everyone in
// depth order between the walls, the skill effects of 46_vfx.js in their three layers, then bars, numbers and names.
// The renderer keeps the camera; W.cam is told where it stands, so G.toScreen works everywhere.
'use strict';
(function () {
  const V = G.VIEW, TS = (W, x, z, y) => G.toScreen(W, x, z, y), TILT = 0.5;
  let A = null, R = null, FX = null, shown = null, U = 1;                       // U: how many world px one CSS px is (small screens: more)

  G.stage = canvas => { A = window.AldriaMaps; R = G.stageR = new A.MapRenderer(canvas); const q = G.store.get('aldria_q', null); if (q != null) R.quality = lastQ = q;
    const label = R.label.bind(R); R.label = (t, c, z) => label(shown && (shown.figures || (shown.boss && t === shown.boss.look)) ? '' : t, c, z);      // the boss's name stands on the bar at the top
    if (G.Vfx) G.Vfx.midLayer = true; FX = G.foeFx = window.AldriaFoeFx && AldriaFoeFx.plug ? AldriaFoeFx.plug(G, R) : null; return R; };      // FX: what enemies do on the floor and in the air (game/foefx)
  G.sizeStage = (w, h, dpr) => { if (R) { R.resize(w, h, dpr); U = 1 / R.zoom; } };
  G.toFloor = (px, py) => { const q = R.toWorld(px, py); return { x: q.x, z: q.y }; };
  // the canvas in world px with the renderer's camera; at = where a figure was asked to be drawn (behind walls the
  // renderer draws figures on a sheet of its own first)
  const inView = (W, g, at) => { const s = R.s; if (at) { W.cam.x = at.x - at.sx / s; W.cam.y = at.z * TILT - at.sy / s; } else { W.cam.x = -R.ox / s; W.cam.y = -R.oy / s; } g.setTransform(s, 0, 0, s, 0, 0); };

  // ------------------------------------------------------------------ slow devices
  // G.thrift = 1: the knights come from kept pictures and the effect layers are drawn anew in turns, one a frame. It goes
  // on after a moment under about 38 frames a second (before the renderer gives up resolution), and is tried off again once after a quiet while
  let lastQ = -1, avg = 16, slowT = 0, fastT = 0, tries = 0, turn = 0; const LAYER = {}; G.thrift = 0;      // remembered for the next visit
  G.setThrift = n => { G.thrift = n; if (G.Vfx) { G.Vfx.midLayer = !n; G.Vfx.detail = n ? 0 : 1; } slowT = fastT = 0; if (G.store) G.store.set('aldria_slow', n); };
  function watch(real) {
    const ms = real * 1000; if (!(ms > 0) || ms > 240 || G.thriftFixed) return; avg += (ms - avg) * 0.06;
    if (R.quality !== lastQ) { lastQ = R.quality; G.store.set('aldria_q', lastQ); }       // the renderer picks its own resolution; start there next time
    slowT = avg > 26 ? slowT + real : 0; fastT = avg < 18.5 ? fastT + real : 0; if (!G.thrift && slowT > 0.7) G.setThrift(1); else if (G.thrift && fastT > 20 && tries < 2) { tries++; G.setThrift(0); }
  }
  function effects(W, g, id) {
    if (!G.thrift) { G.Vfx.draw(g, W, id); return; } if (id === 'mid') return;
    const L = LAYER[id] || (LAYER[id] = { cv: document.createElement('canvas') }), w = R.cv.width, h = R.cv.height; if (!L.g) L.g = L.cv.getContext('2d');
    if (turn % 2 === id || L.cv.width !== w || L.cv.height !== h) {
      if (L.cv.width !== w || L.cv.height !== h) { L.cv.width = w; L.cv.height = h; } else if (L.any) { L.g.setTransform(1, 0, 0, 1, 0, 0); L.g.clearRect(0, 0, w, h); }
      L.any = G.Vfx.busy() || W.helpers.length > 0; L.x = W.cam.x; L.y = W.cam.y; if (L.any) { L.g.setTransform(R.s, 0, 0, R.s, 0, 0); G.Vfx.draw(L.g, W, id); }
    }
    if (L.any) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(L.cv, Math.round((L.x - W.cam.x) * R.s), Math.round((L.y - W.cam.y) * R.s)); g.restore(); }
  }

  G.drawWorld = (W, dt, real) => {
    const p = W.player; if (!R || !p || !W.map) return; watch(real); turn++;
    if (shown !== W) { shown = W; R.setMap(W.map, W.fog); W.mini = new A.Minimap(W.map, W.fog); }
    const sh = W.cam.shake, dx = sh > 0 && !G.calm ? (Math.random() - 0.5) * sh : 0, dy = sh > 0 && !G.calm ? (Math.random() - 0.5) * sh * 0.7 : 0;
    W.frameDt = dt; W.lateMid = false; U = 1 / R.zoom; R.cam.x += dx; R.cam.y += dy; V.w = R.cv.width / R.s; V.h = R.cv.height / R.s;
    // in a boss fight the camera leans towards the boss, so a tall one is not cut off
    const b = W.boss && !W.boss.dead && !W.boss.decoy && !W.safe ? W.boss : null, k = b && G.dd(b.x, b.z, p.x, p.z) < 1100 ? 1 : 0, L = W.lean || (W.lean = [0, 0]), ease = Math.min(1, dt * 2.5), f = Math.exp(-Math.max(dt, 0.0001) * 9);
    L[0] += (k * G.clamp(b ? (b.x - p.x) * 0.3 : 0, -190, 190) - L[0]) * ease; L[1] += (k * G.clamp(b ? (b.z - p.z) * TILT * 0.4 - b.h * 0.3 : 0, -V.h * 0.2, V.h * 0.12) - L[1]) * ease;
    if (R.cam.set && f > 0.01) { R.cam.x += L[0] * (1 - f) / f; R.cam.y += L[1] * (1 - f) / f; }
    const F = W.feel, go = W.goTo; if (FX) FX.frame(W, dt);
    R.draw({ x: p.x, y: p.z, dt: Math.max(dt, 0.0001), real, size: (F && F.size) || 1, target: go ? { x: go.x, y: go.z } : null, player: (g, x, y, s) => { hero(W, g, x, y, s); g.setTransform(1, 0, 0, 1, 0, 0); }, ground: g => ground(W, g), mob: (g, m, x, y, s, born) => mob(W, g, m, x, y, s, born), actors: actors(W) });
    R.cam.x -= dx * 0.86; R.cam.y -= dy * 0.86;
    top(W, R.g);
  };

  // a picture without a fight: figures standing on a map (the title page)
  G.drawScene = (S, dt, real) => {
    if (!R) return; if (shown !== S) { shown = S; R.setMap(S.map, S.fog); } watch(real); V.w = R.cv.width / R.s; V.h = R.cv.height / R.s; const [me, ...rest] = S.figures;
    R.draw({ x: S.x, y: S.y, dt: Math.max(dt, 0.0001), real, size: 1, player: (g, x, y, s) => { g.setTransform(1, 0, 0, 1, 0, 0); me.k.draw(g, x, y, s); }, actors: rest.map(f => ({ x: f.x, y: f.z, w: 260, h: 230, draw: (g, x, y, s) => f.k.draw(g, x, y, s) })) });
  };

  // ------------------------------------------------------------------ on the floor, under everyone
  function ground(W, g) {
    inView(W, g); const calm = G.calm ? 0 : 1;
    if (W.trail) W.trail(g);
    for (const zn of W.zones) {
      const a = Math.min(1, zn.t * 4) * Math.min(1, (zn.life - zn.t) * 2);
      if (FX && zn.team === 'm') continue;
      if (zn.lava) { drawLava(g, W, zn, a); continue; }
      if (zn.soft) { drawSoft(g, W, zn, a); continue; }
      g.fillStyle = G.rgba(zn.col || '#8fd04a', (zn.vfx ? 0.10 : 0.30) * a); G.groundPath(g, W, 'circle', zn); g.fill();
      g.strokeStyle = G.rgba(zn.col || '#8fd04a', (zn.vfx ? 0.25 : 0.65) * a); g.lineWidth = 3; g.stroke();
      if (zn.team === 'm') bubbles(g, W, zn, a);
    }
    if (FX) FX.ground(g);
    else { for (const w of W.warns) warn(g, W, w, calm); if (W.breath) breath(g, W, W.breath); if (W.safeSpots) for (const s of W.safeSpots) safeSpot(g, W, s); }
    for (const e of W.ents) if (!e.dead && e.kind === 'normal' && e.mods.length) { const [x, y] = TS(W, e.x, e.z); g.strokeStyle = 'rgba(125,196,255,.8)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, e.r * 1.5, e.r * 0.75, 0, 0, G.TAU); g.stroke(); }
    for (const a of W.allies) if (!a.dead) { const [x, y] = TS(W, a.x, a.z), c = a.spirit ? '#7fe8a0' : '#8a4aff'; g.fillStyle = G.rgba(c, 0.3); g.beginPath(); g.ellipse(x, y, 34, 17, 0, 0, G.TAU); g.fill(); }
    for (const l of W.loot) if (l.item && l.t >= 0) { const [x, y] = TS(W, l.x, l.z), c = G.RARITY[l.item.rar].col, q = 0.5 + 0.5 * Math.sin(l.t * 4); g.fillStyle = G.rgba(c, 0.22 + 0.14 * q); g.beginPath(); g.ellipse(x, y, 26, 13, 0, 0, G.TAU); g.fill(); }
    arrows(W, g);
    if (G.Vfx && G.Vfx.ok) effects(W, g, 0);
  }
  function bubbles(g, W, zn, a) {
    const n = 5, [x, y] = TS(W, zn.x, zn.z); g.fillStyle = G.rgba(G.mix(zn.col || '#8fd04a', '#ffffff', 0.3), 0.7 * a); g.strokeStyle = G.rgba(G.mix(zn.col || '#8fd04a', '#000000', 0.45), 0.8 * a); g.lineWidth = 2;
    for (let i = 0; i < n; i++) { const q = (zn.t * 0.9 + i / n) % 1, b = i * 2.4 + zn.x, r = 7 * Math.sin(q * Math.PI); if (r < 1) continue; g.beginPath(); g.arc(x + Math.cos(b) * zn.r * 0.6, y + Math.sin(b) * zn.r * 0.3 - q * 16, r, 0, G.TAU); g.fill(); g.stroke(); }
  }
  // red shapes fill up as the blow comes nearer; what kills at once has a double edge and a skull (plain ones, used only without game/foefx)
  function warn(g, W, w, calm) {
    const k = G.clamp(w.t / w.tele, 0, 1), col = w.col || '#ff4a3a';
    if (w.shape === 'room') {
      if (w.fired) { g.fillStyle = 'rgba(255,240,200,' + (0.5 * (1 - (w.t - w.tele) / 0.25)).toFixed(3) + ')'; g.fillRect(0, 0, V.w, V.h); return; }
      g.beginPath(); g.rect(0, 0, V.w, V.h); for (const s of w.safe || []) { const [x, y] = TS(W, s.x, s.z); g.moveTo(x + s.r, y); g.ellipse(x, y, s.r, s.r * TILT, 0, 0, G.TAU, true); }
      g.fillStyle = G.rgba('#ff2020', 0.12 + 0.28 * k * (1 - 0.3 * calm + 0.3 * calm * Math.sin(W.t * 9))); g.fill('evenodd'); return;
    }
    if (w.fired) return;
    const path = o => { if (w.hidden) shadowCone(g, W, o); else G.groundPath(g, W, w.shape, o); };
    path(w); g.fillStyle = G.rgba(col, 0.17); g.fill(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(60,10,14,.75)'; g.lineWidth = 7; g.stroke(); g.strokeStyle = G.rgba(col, 0.95); g.lineWidth = 3.5; g.stroke();
    const q = Object.assign({}, w); if (w.shape === 'circle' || w.shape === 'ring') q.r = w.r * k; else q.len = w.len * k; path(q); g.fillStyle = G.rgba(col, 0.36); g.fill();
    if (w.lethal || w.breath) { path(w); g.setLineDash([22, 16]); g.lineDashOffset = -W.t * 90 * calm; g.strokeStyle = '#fff1d2'; g.lineWidth = 3; g.stroke(); g.setLineDash([]); }
  }
  // the part of a cone that is not in the shadow of a pillar
  function shadowCone(g, W, o) {
    const w = o, n = 40; g.beginPath(); g.moveTo(...TS(W, o.x, o.z));
    for (let i = 0; i <= n; i++) { const a = o.ang - o.half + 2 * o.half * i / n, l = A.sweep(W.map, o.x, o.z, o.x + Math.cos(a) * o.len, o.z + Math.sin(a) * o.len, 0, true); g.lineTo(...TS(W, o.x + Math.cos(a) * l, o.z + Math.sin(a) * l)); } g.closePath(); void w;
  }
  function breath(g, W, b) {
    const k = (W.t - b.t0) / 2, o = { x: b.x, z: b.z, ang: b.ang, half: b.half, len: 1500 * Math.min(1, k * 5) };
    for (const [c, a, m] of [['#c4320a', 0.75, 1], ['#ff8a1e', 0.7, 0.78], ['#ffe27a', 0.6, 0.5]]) { shadowCone(g, W, Object.assign({}, o, { half: b.half * m })); g.fillStyle = G.rgba(c, a * Math.min(1, (1 - k) * 4)); g.fill(); }
  }
  function safeSpot(g, W, s) {
    const [x, y] = TS(W, s.x, s.z), q = 0.5 + 0.5 * Math.sin(W.t * 6); g.beginPath(); g.ellipse(x, y, s.r, s.r * TILT, 0, 0, G.TAU); g.fillStyle = 'rgba(120,255,180,' + (0.16 + 0.14 * q) + ')'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#123a26'; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#8affc0'; g.stroke();
  }
  // arrows round the hero's feet: the way out (it follows the corridors), and what an event wants next
  function arrows(W, g) {
    const p = W.player, one = (a, col, far) => { const [x, y] = TS(W, p.x + Math.cos(a) * 104, p.z + Math.sin(a) * 104), b = Math.sin(W.t * 5) * 5; g.save(); g.translate(x, y); g.scale(1, TILT); g.rotate(a); g.translate(b, 0); g.beginPath(); g.moveTo(30, 0); g.lineTo(-14, -24); g.lineTo(-4, 0); g.lineTo(-14, 24); g.closePath(); g.fillStyle = col; g.strokeStyle = '#33232d'; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke(); g.fill(); g.restore(); void far; };
    const run = W.map.runs && W.map.runs.find(r => r.type !== 'shrine' && r.aim); if (run && G.dd(p.x, p.z, run.aim.x, run.aim.y) > 150) one(Math.atan2(run.aim.y - p.z, run.aim.x - p.x), '#ff9de0');
    if (!G.exitShown(W) || G.dd(p.x, p.z, W.exit.x, W.exit.y) < 170) return;
    const f = W.exitField, w = W.map.w; let c = A.cellAt(W.map, p.x, p.z); for (let i = 0; i < 5 && c >= 0 && f.prev[c] >= 0; i++) c = f.prev[c];
    if (c >= 0) { const q = A.toWorld((c % w) + 0.5, Math.floor(c / w) + 0.5), a = Math.atan2(q.y - p.z, q.x - p.x), d = W.arrowA == null ? a : W.arrowA + Math.atan2(Math.sin(a - W.arrowA), Math.cos(a - W.arrowA)) * Math.min(1, (W.frameDt || 0.016) * 8); W.arrowA = d; one(d, '#ffd23a'); }
  }
  // the way out is shown once it was seen, or when most of the floor is cleared
  G.exitShown = W => !!W.exit && !W.exit.locked && W.kind !== 'town' && (W.kind === 'boss' || W.fog.sees(W.exit.x, W.exit.y) || (W.asleep.length && (W.cleared || 0) / W.asleep.length > 0.6));

  // ------------------------------------------------------------------ figures
  function hero(W, g, sx, sy, s) {
    const p = W.player, at = { x: p.x, z: p.z, sx, sy }, tucked = g !== R.cv.getContext('2d'), fx = G.Vfx && G.Vfx.ok, dt = W.frameDt; inView(W, g, at);
    if (fx) { if (tucked) W.lateMid = true; else effects(W, g, 'mid'); inView(W, g, at); }
    const hk = p.hop ? (W.t - p.hop.t0) / p.hop.d : 2, up = hk < 1 ? Math.sin(hk * Math.PI) * p.hop.h : 0, x = sx / R.s, y = sy / R.s - up, sh = p.shields[0];
    p.flash = Math.max(0, (p.flash || 0) - dt); if (p.vanish > 0) { if (p.anim.flush) p.anim.flush(); return; }                 // inside the shadow: only the cuts are seen
    W.heroUp = up; W.heroS = s; if (sh) drawShield(g, W, p, sh, x, y, false);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = p.stealth ? 0.42 : p.iframe > 0 && p.dodgeT > 0 ? 0.6 : p.flash > 0 ? 0.55 : 1; p.anim.draw(g, sx, sy - up * R.s, s); g.globalAlpha = 1; inView(W, g, at);
    if (sh) drawShield(g, W, p, sh, x, y, true);
    if (p.pull && W.boss && !FX) {      // the charm song: pink notes pulling the hero
      const [bx, by] = TS(W, W.boss.x, W.boss.z, W.boss.h * 0.5); g.strokeStyle = 'rgba(255,150,220,.75)'; g.lineWidth = 4; g.beginPath();
      for (let i = 0; i <= 20; i++) { const k = i / 20, a = bx + (x - bx) * k, b = by + (y - 60 - by) * k + Math.sin(k * 12 + W.t * 10) * 10; i ? g.lineTo(a, b) : g.moveTo(a, b); } g.stroke();
    }
    if (p.stun > 0) stars(g, W, x, y - p.h - 4, 24); if (p.sleep > 0) word(g, 'Zzz', x + 26, y - p.h - 8 - Math.sin(W.t * 3) * 6, '#c8e0ff', 22);
  }
  function stars(g, W, x, y, r) { g.fillStyle = '#ffe94a'; g.strokeStyle = '#4a3208'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const a = W.t * 6 + i * 2.1, u = x + Math.cos(a) * r, v = y + Math.sin(a) * 7; g.beginPath(); for (let j = 0; j < 10; j++) { const q = j * Math.PI / 5 - Math.PI / 2, l = j % 2 ? 3 : 7; g.lineTo(u + Math.cos(q) * l, v + Math.sin(q) * l); } g.closePath(); g.stroke(); g.fill(); } }
  function mob(W, g, m, sx, sy, s, born) {
    const e = m.e, v = e ? e.view : G.sleeperView(m); if (!v) return e ? true : false; const dt = W.frameDt;
    if (e) { if (e.hidden && FX) return true; if (e.hidden) { g.fillStyle = 'rgba(80,50,30,.6)'; g.beginPath(); g.ellipse(sx, sy, e.r * 1.1 * s, e.r * 0.5 * s, 0, 0, G.TAU); g.fill(); return true; } G.tellMon(e, dt); } else { if (m.face0 == null) { m.face0 = (m.id * 2.4) % G.TAU; v.face(m.face0); } v.update(dt); }
    const a = born < 1 ? born : 1; if (a < 1) g.globalAlpha = a; if (e && FX) FX.mobBack(g, e, sx, sy, s); v.draw(g, sx, sy + (1 - a) * 30 * s, s); if (e && FX) FX.mobFront(g, e, sx, sy, s); g.globalAlpha = 1;
    if (e && !FX && (e.shieldUp || e.immune > 0)) { g.strokeStyle = 'rgba(190,235,255,.95)'; g.fillStyle = 'rgba(170,225,255,.24)'; g.lineWidth = 4 * s; g.beginPath(); g.ellipse(sx, sy - e.h * 0.45 * s, (e.r * 1.3 + 14) * s, (e.h * 0.62 + 10) * s, 0, 0, G.TAU); g.fill(); g.stroke(); }
    return true;
  }
  // things the renderer does not know: the falling dead, clones, coins and items, shots, stones, afterimages
  function actors(W) {
    const L = [];
    for (const e of W.ents) if (e.dead && e.view && !(e.view.st && e.view.st.done)) L.push({ x: e.x, y: e.z, w: e.r * 5 + 60, h: e.h + 120, draw: (g, x, y, s) => { G.tellMon(e, W.frameDt); e.view.draw(g, x, y, s); } });
    for (const a of W.allies) if (!a.dead) L.push({ x: a.x, y: a.z, w: 300, h: 220, draw: (g, x, y, s) => ally(W, g, a, x, y, s) });
    if (window.AldriaMinions) window.AldriaMinions.game.actors(G, W, L, R.s);
    if (W.shades && W.shades.length) { W.shades = W.shades.filter(q => W.t - q.t0 < q.life); for (const q of W.shades) L.push({ x: q.x, y: q.z, z: q.y, w: 260, h: 240, draw: (g, x, y, s) => shade(W, g, q, x, y, s) }); }
    if (G.pet) G.pet.draw(W, L);                                         // AldriaPets
    if (G.mount) G.mount.draw(W, L);                                     // AldriaMounts
    for (const l of W.loot) if (l.t >= 0 && !l.taken) L.push({ x: l.x, y: l.z, w: 60, h: 60, draw: (g, x, y, s) => loot(W, g, l, x, y, s) });
    if (FX) L.push(...FX.actors());
    for (const q of W.proj) if (!q.vfx && !(FX && q.team === 'm')) L.push({ x: q.x, y: q.z, z: q.y, w: 120, h: 60, draw: (g, x, y, s) => shot(g, q, x, y, s) });
    for (const c of (!FX && W.cages) || []) { const k = Math.min(1, (W.t - c.t0) * 5, (c.until - W.t) * 4); for (let i = 0; i < 14; i++) { const a = i / 14 * G.TAU; L.push({ x: c.x + Math.cos(a) * c.r, y: c.z + Math.sin(a) * c.r, w: 80, h: 90, draw: (g, x, y, s) => stone(g, x, y, s, k, i) }); } }
    for (const f of W.fx) if (f.kind === 'log') L.push({ x: f.x, y: f.z, w: 90, h: 150, draw: (g, x, y, s) => { inView(W, g, { x: f.x, z: f.z, sx: x, sy: y }); drawLog(g, W, f, f.t / f.life); g.setTransform(1, 0, 0, 1, 0, 0); } });
    return L;
  }
  function ally(W, g, a, x, y, s) {
    const born = Math.min(1, (W.t - a.born) / 0.2), out = Math.min(1, a.life / 0.6 + 0.35); if (!a.anim) return;
    g.globalAlpha = (a.spirit ? 0.6 : 0.92) * born * out * (a.flash > 0 ? 0.6 : 1) * (a.rush ? 0.65 + 0.35 * Math.sin(W.t * 40) : 1); a.anim.draw(g, x, y, s); g.globalAlpha = 1;
  }
  // afterimages in mid-cut, for skills that strike from several sides at once (พิฆาตเงา, เงาประสาน): drawn once, then fading
  let SHN = 0;
  G.afterimage = (W, t, i) => {
    const k = G.cloneAnim(W, 10 + (SHN++ % 3)); if (!k) return; const a = i * 2.4 + 0.6, mv = ['attack1', 'attack3', 'attack2'][i % 3], x = t.x - Math.cos(a) * (t.r + 34), z = t.z - Math.sin(a) * (t.r + 34);
    const inf = k.info(mv); k.h.face(a, true); k.playFit(mv, inf.dur); k.h.update(Math.max(0.02, (inf.hits[0] || inf.dur * 0.4) * 0.85)); k.pend = 0;
    const s = R ? R.s : 1, c = document.createElement('canvas'); c.width = c.height = Math.ceil(300 * s); k.h.draw(c.getContext('2d'), c.width / 2, c.height * 0.72, s);
    (W.shades = W.shades || []).push({ x, z, y: ((i * 5) % 3) * 18, dx: Math.cos(a) * 60, dz: Math.sin(a) * 60, t0: W.t, life: 0.34, c });
  };
  function shade(W, g, q, x, y, s) { const k = G.clamp((W.t - q.t0) / q.life, 0, 1), e = G.easeOut(k); g.globalAlpha = 0.95 * (1 - k * k); g.drawImage(q.c, x + q.dx * e * s - q.c.width / 2, y + q.dz * TILT * e * s - q.y * s - q.c.height * 0.72); g.globalAlpha = 1; }
  function loot(W, g, l, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = '#33232d';
    if (l.gold) { const b = Math.abs(Math.sin(Math.min(l.t, 1.2) * 8)) * 12 * Math.max(0, 1 - l.t); g.translate(0, -5 - b); const sq = 0.45 + 0.55 * Math.abs(Math.cos(l.t * 5 + l.x)); g.fillStyle = '#ffcf3a'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 8 * sq, 8, 0, 0, G.TAU); g.stroke(); g.fill(); g.fillStyle = '#fff2b0'; g.beginPath(); g.ellipse(-2 * sq, -2, 2.4 * sq, 2.4, 0, 0, G.TAU); g.fill(); g.restore(); return; }
    const c = G.RARITY[l.item.rar].col, k = Math.min(1, l.t / 0.35), hop = Math.sin(k * Math.PI) * 60, big = l.item.rar >= 3;
    if (l.item.rar >= 1) { const H2 = big ? 260 : 120, w = big ? 16 : 9, gr = g.createLinearGradient(0, -H2, 0, 0); gr.addColorStop(0, G.rgba(c, 0)); gr.addColorStop(1, G.rgba(c, big ? 0.75 : 0.45)); g.fillStyle = gr; g.fillRect(-w, -H2, w * 2, H2); }
    const ic = G.iconImg(l.item); if (ic) g.drawImage(ic, -19, -38 - hop - (k >= 1 ? 3 * Math.sin(l.t * 3) : 0), 38, 38); g.restore();
  }
  function shot(g, q, x, y, s) {
    const c = q.col || '#fff', Y = y - q.y * s, sp = Math.hypot(q.vx, q.vz) || 1, ux = q.vx / sp, uy = q.vz * TILT / sp; g.save(); g.lineCap = 'round';
    g.fillStyle = 'rgba(25,12,30,.3)'; g.beginPath(); g.ellipse(x, y, 11 * s, 5 * s, 0, 0, G.TAU); g.fill();
    if (q.kind === 'wave') { g.translate(x, y - 6 * s); g.scale(s, s * 0.62); g.rotate(Math.atan2(q.vz, q.vx)); g.beginPath(); g.moveTo(-10, -q.r * 1.3); g.quadraticCurveTo(34, 0, -10, q.r * 1.3); g.quadraticCurveTo(8, 0, -10, -q.r * 1.3); g.closePath(); g.fillStyle = c; g.strokeStyle = '#33232d'; g.lineWidth = 5; g.stroke(); g.fill(); g.restore(); return; }
    const r = (q.team === 'p' ? 11 : q.kind === 'spark' ? 7 : 10) * s, len = 34 * s; for (const [col, w] of [['#3a1418', r * 2 + 6 * s], [c, r * 2 - 1], ['#fff6da', r * 0.8]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x - ux * len * (w > r ? 1 : 0.5), Y - uy * len * (w > r ? 1 : 0.5)); g.lineTo(x, Y); g.globalAlpha = 1; g.stroke(); } g.restore();
  }
  function stone(g, x, y, s, k, i) { g.save(); g.translate(x, y); g.scale(s, s * Math.max(0.05, k)); g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#33232d'; g.fillStyle = i % 2 ? '#9a8a78' : '#b09c84'; g.beginPath(); g.moveTo(-24, 6); g.lineTo(-20, -44 - (i % 3) * 8); g.lineTo(-4, -62 - (i % 2) * 8); g.lineTo(16, -48); g.lineTo(23, 6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(-14, -40, 9, 38); g.restore(); }

  // ------------------------------------------------------------------ over everyone
  const FONT = '"Mitr", "Sarabun", sans-serif';
  function word(g, t, x, y, col, size, line) { g.font = '600 ' + Math.round(size) + 'px ' + FONT; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = line || Math.max(4, size * 0.22); g.strokeStyle = 'rgba(36,18,28,.92)'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
  // damage numbers repeat a lot and outlined text is slow to draw: each one is written once and kept
  const WORDS = new Map();
  function stamp(g, t, x, y, col, size) {
    const q = Math.max(8, Math.round(size * R.s)), id = t + col + q; let e = WORDS.get(id);
    if (!e) { const cv = document.createElement('canvas'), c = cv.getContext('2d'), f = '600 ' + q + 'px ' + FONT; c.font = f; const w = Math.ceil(c.measureText(t).width + q * 0.5 + 4); cv.width = w; cv.height = Math.ceil(q * 1.9); c.font = f; word(c, t, w / 2, q * 1.35, col, q); e = { cv, y: q * 1.35 }; if (WORDS.size > 300) WORDS.delete(WORDS.keys().next().value); WORDS.set(id, e); }
    const s = R.s; g.drawImage(e.cv, x - e.cv.width / 2 / s, y - e.y / s, e.cv.width / s, e.cv.height / s);
  }
  // the hero can always be found: behind a crowd he shines through it
  function through(W, g) {
    const p = W.player; if (p.dead || p.vanish > 0 || W.safe || !W.heroS) return; let n = 0;
    for (const e of W.ents) if (!e.dead && !e.hidden && e.z > p.z && e.z - p.z < 2 * (e.h - 34) && Math.abs(e.x - p.x) < e.r * 1.15 + 16) n++;
    W.veil = (W.veil || 0) + ((n ? Math.min(0.62, 0.34 + n * 0.09) : 0) - (W.veil || 0)) * Math.min(1, W.frameDt * 9); if (W.veil < 0.05) return;
    const [x, y] = TS(W, p.x, p.z); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = W.veil * (p.stealth ? 0.5 : 1); p.anim.draw(g, x * R.s, (y - W.heroUp) * R.s, W.heroS); g.restore();
  }
  function top(W, g) {
    const p = W.player, fx = G.Vfx && G.Vfx.ok; g.save(); inView(W, g); const T = G.clamp(U * 0.86, 0.9, 1.7);
    through(W, g); if (W.dimT > 0) { W.dimT -= W.frameDt; g.fillStyle = 'rgba(10,4,26,' + (0.42 * Math.min(1, W.dimT * 3)).toFixed(3) + ')'; g.fillRect(0, 0, V.w, V.h); }
    if (fx) { if (W.lateMid) effects(W, g, 'mid'); effects(W, g, 1); } if (FX) { FX.top(g); inView(W, g); }
    for (const f of W.fx) drawFx(g, W, f);
    for (const zn of W.zones) if (zn.team === 's') drawSmoke(g, W, zn);
    const vr = W.map.mechanics.visionRadius || 1e9;
    for (const e of W.ents) {
      if (e.dead || e.hidden || e.wait > 0 || e.los === false || e.dummy && !e.trainer || G.dd(e.x, e.z, p.x, p.z) > vr) continue; const [x, y] = TS(W, e.x, e.z); if (x < -80 || x > V.w + 80 || y < -40 || y > V.h + e.h) continue;
      if (e.st.silence > 0) talisman(g, W, e, x, y); const y1 = y - e.h - 12;
      if (e.boss) { if (e.singing > 0) word(g, '♪', x + e.r * 0.7, y1 - 10 + Math.sin(W.t * 8) * 8, '#ffb0e0', 34); continue; }
      const named = e.kind !== 'normal' || e.mods.length;
      if (named) { bar(g, x - 48, y1 - 4, 96, 8, e.hp / e.maxHp, e.kind === 'miniboss' ? '#ff9a3c' : '#ff5a4a'); if (e.eliteNames && e.eliteNames.length) word(g, e.eliteNames.join(' · '), x, y1 - 32, '#bfe0ff', 13 * T, 4); }
      else if (e.hp < e.maxHp && !e.dummy) bar(g, x - 21, y1, 42, 5, e.hp / e.maxHp, '#ff5a4a');
      badges(g, W, e, x, y1 - (named ? 52 : 14), named ? 24 : 19);
    }
    for (const a of W.allies) if (!a.dead && !a.rush) { const [x, y] = TS(W, a.x, a.z); bar(g, x - 20, y - a.h - 10, 40, 5, a.hp / a.maxHp, a.spirit ? '#7fe8a0' : '#b98aff'); g.fillStyle = '#efe6ff'; g.fillRect(x - 20, y - a.h - 4, 40 * G.clamp(a.life / a.full, 0, 1), 2); }
    const put = []; for (const l of W.loot) if (l.item && l.t > 0.3 && !l.taken) {      // names step up when they would cover each other
      const [x, y] = TS(W, l.x, l.z), q = 14 * T, w = l.item.name.length * q * 0.27; let yy = y - 46; if (x < -90 || x > V.w + 90) continue;
      for (let i = 0; i < 6 && put.some(o => Math.abs(o[0] - x) < o[2] + w && Math.abs(o[1] - yy) < q * 1.25); i++) yy -= q * 1.3; put.push([x, yy, w]); stamp(g, l.item.name, x, yy, G.RARITY[l.item.rar].col, q);
    }
    for (const n of W.nums) {
      const [x, y] = TS(W, n.x, n.z, n.y); if (x < -60 || x > V.w + 60) continue; const a = 1 - Math.max(0, (n.t - n.life * 0.6) / (n.life * 0.4)), sc = n.t < 0.08 ? 1 + (0.08 - n.t) * 6 : 1; g.globalAlpha = a;
      if (n.big) { drawReactionName(g, n, x, y); continue; } if (sc > 1) { g.save(); g.translate(x, y); g.scale(sc, sc); stamp(g, n.text, 0, 0, n.col, n.size * T); g.restore(); } else stamp(g, n.text, x, y, n.col, n.size * T);
    }
    g.globalAlpha = 1; g.restore();
  }
  function bar(g, x, y, w, h, f, col) { g.fillStyle = '#33232d'; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x, y, w, h); g.fillStyle = col; g.fillRect(x, y, w * G.clamp(f, 0, 1), h); }

  // ------------------------------------------------------------------ what sticks to a monster
  // round badges, made once per icon and colour: element marks (they fade as their 4 s run out), seals, cracks ...
  const BADGE = {};
  G.badge = (name, col) => {
    const k = name + col; if (BADGE[k]) return BADGE[k];
    const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'); x.translate(24, 24);
    x.beginPath(); x.arc(0, 0, 20.5, 0, G.TAU); x.fillStyle = '#1a0d28'; x.fill(); x.lineWidth = 3.4; x.strokeStyle = col; x.stroke();
    G.icon(x, name, 0, 0, 26, G.mix(col, '#ffffff', 0.35), 0.4);
    return (BADGE[k] = c);
  };
  const SEAL = '#ff8ad0', MARK_S = G.NINJA.marks.seconds;
  function marksOf(W, e) {
    const L = [];
    if (e.el) for (const k in e.el) L.push([G.RX_ICON[k], G.RX_COL[k], e.el[k] / MARK_S]);
    const s = e.st;
    if (s.stun > 0) L.push(['orb', '#ffe14a', 1]);
    if (s.silence > 0) L.push(['lock', SEAL, 1]);
    if (s.sunder > 0) L.push(['crack', '#ffb070', 1]);
    if (e.curses) for (const n in e.curses) if (e.curses[n].until > W.t) { L.push(['eye', '#d88aff', 1]); break; }
    if (s.blind > 0) L.push(['cloud', '#cfdcf0', 1]);
    if (s.slow > 0) L.push(['hourglass', '#8ad4ff', 1]);
    if (e.dots) for (const k in e.dots) L.push([/ไหม้|ไฟ/.test(k) ? 'flame' : 'drop', /พิษ/.test(k) ? '#a6e85a' : /ไหม้|ไฟ/.test(k) ? '#ff8a3a' : '#ff5a6e', 1]);
    return L.slice(0, 6);
  }
  G.marksOf = marksOf;
  function badges(ctx, W, e, x, y, size) {
    const L = marksOf(W, e); if (!L.length) return;
    const gap = size + 2, x0 = x - (L.length - 1) * gap / 2;
    L.forEach(([ic, col, f], i) => { ctx.globalAlpha = f < 0.25 ? 0.45 + 0.55 * Math.abs(Math.sin(W.t * 12)) : 1; ctx.drawImage(G.badge(ic, col), x0 + i * gap - size / 2, y - size / 2, size, size); });
    ctx.globalAlpha = 1;
  }
  // a paper seal stuck on whoever cannot use skills now
  function talisman(ctx, W, e, sx, sy) {
    const h = G.clamp(e.h * 0.42, 30, 74), w = h * 0.46;
    ctx.save(); ctx.translate(sx + e.face * e.r * 0.1, sy - e.h * 0.62); ctx.rotate(-0.1 + 0.07 * Math.sin(W.t * 5 + e.id)); ctx.globalAlpha = Math.min(1, e.st.silence * 3);
    ctx.fillStyle = '#ffe08a'; ctx.strokeStyle = '#7a2410'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-w / 2, -h * 0.42); ctx.lineTo(w / 2, -h * 0.42); ctx.quadraticCurveTo(w * 0.56, h * 0.2, w * 0.44, h * 0.6); ctx.lineTo(-w * 0.5, h * 0.55); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c4202e'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, w * 0.13); ctx.beginPath(); ctx.moveTo(0, -h * 0.3); ctx.lineTo(0, h * 0.42); ctx.moveTo(-w * 0.28, -h * 0.14); ctx.lineTo(w * 0.28, -h * 0.14); ctx.moveTo(-w * 0.26, h * 0.12); ctx.quadraticCurveTo(0, 0, w * 0.26, h * 0.12); ctx.stroke();
    ctx.restore();
  }

  // ------------------------------------------------------------------ what is around the hero and on the ground
  // a soft cartoon cloud, drawn once
  let PUFF = null;
  function puffImg() {
    if (PUFF) return PUFF; PUFF = document.createElement('canvas'); PUFF.width = PUFF.height = 96; const c = PUFF.getContext('2d');
    const blob = (r, dx, dy, col) => { c.fillStyle = col; c.beginPath(); for (const [x, y, q] of [[0, 4, 26], [-17, 8, 17], [17, 8, 17], [-9, -13, 18], [12, -11, 17]]) { c.moveTo(48 + x + dx + q * r, 48 + y + dy); c.arc(48 + x + dx, 48 + y + dy, q * r, 0, G.TAU); } c.fill(); };
    blob(1.16, 0, 0, '#6a5a94'); blob(1.04, 0, 0, '#cfc2ea'); blob(0.84, -2, -4, '#f6f0ff');
    return PUFF;
  }
  function drawSmoke(ctx, W, zn) {
    const im = puffImg(), a = Math.min(1, zn.t * 4) * Math.min(1, (zn.life - zn.t) * 2);
    for (let i = 0; i < 14; i++) {
      const w = i * 2.4 + zn.t * (0.18 + 0.05 * (i % 3)), d = zn.r * (0.35 + 0.6 * ((i * 37) % 10) / 10), [sx, sy] = TS(W, zn.x + Math.cos(w) * d, zn.z + Math.sin(w) * d * 0.5, 20 + 26 * ((i * 13) % 5) / 4), r = 34 + 16 * ((i * 7) % 4) / 3 + 4 * Math.sin(zn.t * 2 + i);
      ctx.globalAlpha = 0.3 * a; ctx.drawImage(im, sx - r, sy - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
  }
  function drawSoft(ctx, W, zn, a) {                            // healing light, or the floor of a smoke cloud
    const [sx, sy] = TS(W, zn.x, zn.z), heal = zn.team === 'a', col = zn.col, R = zn.r;
    ctx.save(); ctx.translate(sx, sy); ctx.scale(1, 0.5);
    const g = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R); g.addColorStop(0, G.rgba(col, 0.1 * a)); g.addColorStop(0.85, G.rgba(col, 0.24 * a)); g.addColorStop(1, G.rgba(col, 0.02)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, G.TAU); ctx.fill();
    ctx.strokeStyle = G.rgba(col, 0.7 * a); ctx.lineWidth = 4; ctx.setLineDash([26, 16]); ctx.lineDashOffset = -zn.t * 26; ctx.beginPath(); ctx.arc(0, 0, R * 0.96, 0, G.TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    if (heal) { ctx.fillStyle = G.rgba('#c8ffd0', 0.9 * a); for (let i = 0; i < 6; i++) { const q = (zn.t * 0.55 + i / 6) % 1, b = i * 2.4, x = sx + Math.cos(b) * R * 0.6, y = sy + Math.sin(b) * R * 0.34 - q * 70, s = 7 * (1 - q); ctx.fillRect(x - s / 2, y - 1.5 * s, s, 3 * s); ctx.fillRect(x - 1.5 * s, y - s / 2, 3 * s, s); } }
  }
  function drawLava(ctx, W, zn, a) {
    const [sx, sy] = TS(W, zn.x, zn.z), R = zn.r * (0.75 + 0.25 * Math.min(1, zn.t * 5)), sd = zn.seed || (zn.seed = 1 + Math.random() * 9);
    const blob = (k, w) => { ctx.beginPath(); for (let i = 0; i <= 26; i++) { const t = i / 26 * G.TAU, r = R * k * (0.9 + 0.1 * Math.sin(t * 3 + sd) + 0.05 * Math.sin(t * 7 + sd * 2 + w)); ctx.lineTo(Math.cos(t) * r, Math.sin(t) * r); } ctx.closePath(); };
    ctx.save(); ctx.globalAlpha = a; ctx.translate(sx, sy); ctx.scale(1, 0.5);
    blob(1.08, 0); ctx.fillStyle = 'rgba(60,14,6,.85)'; ctx.fill(); blob(0.94, zn.t * 2); ctx.fillStyle = '#e8420e'; ctx.fill(); blob(0.72, zn.t * 3); ctx.fillStyle = '#ff8a1e'; ctx.fill(); blob(0.42 + 0.05 * Math.sin(zn.t * 5), zn.t * 4); ctx.fillStyle = '#ffd84a'; ctx.fill();
    for (let i = 0; i < 5; i++) { const q = (zn.t * 1.1 + i * 0.2) % 1, b = i * 2.4 + sd, r = 11 * Math.sin(q * Math.PI); ctx.beginPath(); ctx.arc(Math.cos(b) * R * 0.55, Math.sin(b) * R * 0.55 - q * 26, r, 0, G.TAU); ctx.fillStyle = q > 0.75 ? 'rgba(255,240,170,.5)' : '#ffc23a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#a82a06'; ctx.stroke(); }
    ctx.restore();
  }
  // the shield that is still holding: a bubble, or slabs of rock circling the hero (one falls for every fifth lost)
  function drawShield(ctx, W, p, s, sx, sy, front) {
    const f = s.hp / s.max, cy = sy - p.h * 0.48;
    if (s.rock) {
      const n = Math.max(1, Math.ceil(f * 5));
      for (let i = 0; i < n; i++) { const a = W.t * 1.7 + i / n * G.TAU, z = Math.sin(a); if ((z > 0) !== front) continue; const x = sx + Math.cos(a) * 62, y = cy + z * 17 + Math.sin(W.t * 3 + i) * 5, k = 1 + 0.18 * z; ctx.save(); ctx.translate(x, y); ctx.rotate(0.12 * Math.sin(W.t + i)); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(-13, 24); ctx.lineTo(-15, -14); ctx.lineTo(-2, -29); ctx.lineTo(13, -16); ctx.lineTo(14, 20); ctx.closePath(); ctx.fillStyle = '#c08a4a'; ctx.fill(); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = '#4a2a10'; ctx.stroke(); ctx.fillStyle = '#ecc182'; ctx.beginPath(); ctx.moveTo(-11, 18); ctx.lineTo(-12, -13); ctx.lineTo(-2, -24); ctx.lineTo(-2, 21); ctx.fill(); ctx.restore(); }
      return;
    }
    const col = s.chill ? '#8ae0ff' : s.boom ? '#ff5a6e' : '#ffe08a', a = (0.35 + 0.45 * f) * (front ? 1 : 0.6);
    ctx.save(); ctx.translate(sx, cy);
    if (!front) { const g = ctx.createRadialGradient(0, -10, 20, 0, 0, 96); g.addColorStop(0, G.rgba(col, 0)); g.addColorStop(1, G.rgba(col, 0.4 * a)); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 60, 92, 0, 0, G.TAU); ctx.fill(); }
    else { ctx.strokeStyle = G.rgba(col, a); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(0, 0, 60, 92, 0, 0, G.TAU); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 * a).toFixed(2) + ')'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(0, 0, 50, 80, 0, Math.PI * 1.12, Math.PI * 1.42); ctx.stroke(); }
    ctx.restore();
  }
  // the log left behind by a body swap
  function drawLog(ctx, W, f, k) {
    const [sx, sy] = TS(W, f.x, f.z), drop = Math.min(1, f.t / 0.16);
    ctx.save(); ctx.globalAlpha = k < 0.78 ? 1 : (1 - k) / 0.22; ctx.translate(sx, sy - 6 - 26 * (1 - drop)); ctx.rotate(-0.16 + 0.22 * Math.sin(f.t * 26) * Math.exp(-f.t * 7));
    ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#2c160a'; ctx.fillStyle = '#8a5630'; ctx.beginPath(); ctx.moveTo(-27, -104); ctx.lineTo(-29, -4); ctx.quadraticCurveTo(0, 12, 29, -4); ctx.lineTo(27, -104); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a96e40'; ctx.fillRect(-22, -98, 13, 92); ctx.strokeStyle = 'rgba(44,22,10,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (const x of [-4, 8, 18]) { ctx.moveTo(x, -92 + x); ctx.lineTo(x + 2, -20 + x); } ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = '#2c160a'; ctx.fillStyle = '#e2b57a'; ctx.beginPath(); ctx.ellipse(0, -104, 27, 11, 0, 0, G.TAU); ctx.fill(); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#a5703c'; for (const r of [17, 9]) { ctx.beginPath(); ctx.ellipse(0, -104, r, r * 0.42, 0, 0, G.TAU); ctx.stroke(); }
    ctx.fillStyle = '#c4202e'; ctx.fillRect(-29, -62, 58, 9); ctx.fillStyle = '#ffe08a'; ctx.fillRect(4, -60, 15, 27); ctx.strokeStyle = '#7a2410'; ctx.strokeRect(4, -60, 15, 27);
    ctx.restore();
  }
  // the name of a reaction in its two elements' colours, with their badges on both sides
  function drawReactionName(ctx, n, sx, sy) {
    const pop = n.t < 0.14 ? 1.7 - 5 * n.t : 1; ctx.save(); ctx.translate(G.clamp(sx, 110, V.w - 110), Math.max(74, sy)); ctx.scale(pop, pop);
    ctx.font = '800 ' + n.size + 'px "Sarabun", sans-serif'; ctx.textAlign = 'center'; const w = ctx.measureText(n.text).width, g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    g.addColorStop(0, G.mix(n.col2, '#ffffff', 0.25)); g.addColorStop(1, G.mix(n.col, '#ffffff', 0.25)); ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(24,8,32,.92)'; ctx.strokeText(n.text, 0, 0); ctx.fillStyle = g; ctx.fillText(n.text, 0, 0);
    if (n.pair) { const s = 26; ctx.drawImage(G.badge(G.RX_ICON[n.pair[0]], n.col2), -w / 2 - s - 5, -n.size * 0.36 - s / 2, s, s); ctx.drawImage(G.badge(G.RX_ICON[n.pair[1]], n.col), w / 2 + 5, -n.size * 0.36 - s / 2, s, s); }
    ctx.restore();
  }

  function drawFx(ctx, W, f) {
    const k = f.t / f.life;
    if (f.kind === 'spark') {
      const [sx, sy] = TS(W, f.x, f.z, f.y);
      ctx.fillStyle = f.col; ctx.globalAlpha = 1 - k;
      if (f.star) { const r = f.size * 1.6 * (1 - k * 0.5); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.35 : r; ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(sx, sy, f.size * (1 - k * 0.5), 0, G.TAU); ctx.fill(); } ctx.globalAlpha = 1;
    } else if (f.kind === 'puff') {
      const [sx, sy] = TS(W, f.x, f.z, 56), im = puffImg();
      for (let i = 0; i < 7; i++) { const a = i / 7 * G.TAU + 0.4, d = 14 + 50 * G.easeOut(k), r = 28 * (0.6 + 0.6 * G.easeOut(k)); ctx.globalAlpha = 0.85 * (1 - k * k); ctx.drawImage(im, sx + Math.cos(a) * d - r, sy + Math.sin(a) * d - r, r * 2, r * 2); }
      ctx.globalAlpha = 1;
    } else if (f.kind === 'ring') {
      const [sx, sy] = TS(W, f.x, f.z), r = f.r * (0.6 + 0.4 * G.easeOut(k));
      ctx.beginPath(); ctx.ellipse(sx, sy, r, r * TILT, 0, 0, G.TAU); ctx.fillStyle = G.rgba(f.col, 0.18 * (1 - k)); ctx.fill(); ctx.strokeStyle = G.rgba(f.col, 1 - k); ctx.lineWidth = f.width * (1 - k) + 1; ctx.stroke();
    } else if (f.kind === 'arc') {
      const [sx, sy] = TS(W, f.x, f.z, f.y); ctx.save(); ctx.translate(sx, sy); ctx.scale(1, 0.62); ctx.rotate(f.dir + f.ang); ctx.lineCap = 'round';
      for (const [w, a] of [[16, 0.25], [8, 0.65], [3, 1]]) { ctx.strokeStyle = a === 1 ? 'rgba(255,255,255,' + (1 - k) + ')' : G.rgba(f.col, a * (1 - k)); ctx.lineWidth = w * (1 - k * 0.5); ctx.beginPath(); ctx.arc(0, 0, f.r * (0.85 + 0.15 * k), -1.15 + 0.4 * k, 1.05); ctx.stroke(); }
      ctx.restore();
    } else if (f.kind === 'beam') {
      const [x0, y0] = TS(W, f.x, f.z, f.y), l = f.len * Math.min(1, k * 4), [x1, y1] = TS(W, f.x + Math.cos(f.ang) * l, f.z + Math.sin(f.ang) * l, f.y); ctx.lineCap = 'round';
      for (const [c, w] of [[G.rgba(f.col, 0.5 * (1 - k)), 0.7], ['rgba(255,255,255,' + (1 - k) + ')', 0.28]]) { ctx.strokeStyle = c; ctx.lineWidth = f.wid * w * (1 - k); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    } else if (f.kind === 'cone') {
      ctx.fillStyle = G.rgba(f.col, 0.35 * (1 - k)); G.groundPath(ctx, W, 'cone', Object.assign({}, f, { len: f.len * (0.5 + 0.5 * k) })); ctx.fill();
    } else if (f.kind === 'bolt') {
      ctx.strokeStyle = G.rgba(f.col, 1 - k); ctx.lineWidth = 4 * (1 - k) + 1; ctx.beginPath();
      f.pts.forEach(([x, z, y], i) => { const [sx, sy] = TS(W, x, z, y); if (!i) ctx.moveTo(sx, sy); else { const [px, py] = TS(W, f.pts[i - 1][0], f.pts[i - 1][1], f.pts[i - 1][2]); ctx.lineTo((px + sx) / 2 + (Math.random() - 0.5) * 14, (py + sy) / 2 + (Math.random() - 0.5) * 14); ctx.lineTo(sx, sy); } });
      ctx.stroke();
    }
  }

  // the small map: a corner of the screen, or the whole screen see-through
  G.drawMini = (W, cv, big) => { if (!W.mini) return; const g = cv.getContext('2d'), p = W.player; g.clearRect(0, 0, cv.width, cv.height); W.mini.draw(g, cv.width, cv.height, p.x, p.z, big ? (innerWidth < 900 ? 27 : 46) : 23, big ? 0.7 : 1, big ? (innerWidth < 900 ? 1 : 0.55) : 1.3); };

  // item icons as images for the canvas
  const IMG = {};
  G.iconImg = it => {
    const src = G.itemIcon(it, 56);
    if (IMG[src]) return IMG[src].complete ? IMG[src] : null;
    const im = new Image(); im.src = src; IMG[src] = im; return null;
  };
})();
