// หน้าทดลอง: ผู้เล่นอยู่กลางลาน หุ่น 8 ตัวรอบตัว  ดู optsFor() เป็นตัวอย่างการเรียก G.Vfx.cast แบบมุมเฉียง
(async function () {
  const A = AldriaMaps, V = G.Vfx, $ = id => document.getElementById(id), cv = $('cv'), g = cv.getContext('2d', { alpha: false }), PI = Math.PI, HASH = /^#(\d{3})/.exec(location.hash);
  const imgs = {}; await Promise.all(Object.entries(WOLF.images).map(([k, v]) => new Promise(y => { const i = imgs[k] = new Image(); i.onload = y; i.src = v; }))); const wolf = new A.Wolf(WOLF, imgs); try { await Promise.race([document.fonts.load('600 17px Mitr', 'ก'), new Promise(r => setTimeout(r, 800))]); } catch (e) {}
  const W = { cam: { x: 0 }, helpers: [], player: { x: 0, z: 0, face: 1 } }, R = new A.MapRenderer(cv), st = { i: HASH ? Math.max(0, GEMS.findIndex(x => x.id.slice(1) === HASH[1])) : 12, dir: 0, spin: true, slow: false, nine: false, len: 70, map: 0 };
  let foes = [], map = null, fog = null, mx = 0, my = 0, wait = 0, view = { s: 1, ox: 0, oy: 0 }, fps = 60, aimA = 0; V.midLayer = true;
  G.VIEW = { w: 1280, h: 720 }; G.toScreen = (w, x, z, y) => [(x + view.ox), z * 0.5 - (y || 0) + view.oy];
  const SR = { circle_s: 120, circle_m: 200, circle_l: 320 }, RANGE = { 'ประชิด': 115, 'กลาง': 200, 'ไกล': 270 };
  const reach = q => RANGE[q.reach_th] || 170;
  function ring(r) { foes.forEach((f, i) => { const a = i * PI / 4; f.x = mx + Math.cos(a) * r; f.z = f.y = my + Math.sin(a) * r; }); }
  function optsFor(q, a) {
    const melee = q.reach_th === 'ประชิด', dot = q.role === 'dot', f = foes[Math.round(a / (PI / 4)) & 7], face = wolf.dir, k = Math.cos(a), n = Math.sin(a);
    const o = { x: mx, z: my, angle: a, tx: f.x, tz: f.z, target: f, self: melee, r: SR[q.shape], lead: 0.35, from: { x: k * st.len, y: n * st.len, z: 72 } };   // from = h.tip() ของอัศวินได้ตรงๆ
    if (dot) { o.r = o.r || 170; o.dur = Math.max(2, q.duration_s || 4); } if (!melee && !dot && /^(pierce|spread|barrage|return|st|st2)$/.test(q.shape)) o.travel = Math.min(0.6, Math.max(0.06, (reach(q) - 40) / 820));
    if (q.shape === 'chain') { const j = foes.indexOf(f); o.pts = [f, foes[(j + 1) & 7], foes[(j + 2) & 7]].map(p => [p.x, p.z]); } void face; return o;
  }
  const cast = (q, a) => { aimA = a; if (Math.abs(Math.cos(a)) > 0.02) wolf.dir = Math.cos(a) < 0 ? -1 : 1; W.player.face = wolf.dir; return V.cast(W, q, optsFor(q, a)); };
  function setMap(n) {
    st.map = n; V.clear(W); foes = Array.from({ length: 8 }, (_, i) => ({ id: i, dead: false }));
    if (n) { map = A.generate({ dungeon: n, floor: 'boss', seed: 7 }); map.spots = []; const D = A.DATA.dungeons[n - 1], b = map.monsters[0]; mx = b.x; my = b.y; map.groups = []; map.monsters = foes; foes.forEach((f, i) => { f.name = D.normals[i % 3].name; f.kind = 'normal'; f.group = 0; }); ring(200); map.mechanics.visionRadius = 0; fog = new A.Fog(map); fog.all(); R.setMap(map, fog); } else { map = null; mx = my = 0; ring(200); }
    W.player.x = mx; W.player.z = my; size();
  }
  function size() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2); R.resize(w, h, d); if (!map) { const s = Math.max(Math.min(w, h) / 720, Math.max(w, h) / 1150) * R.dpr; view.s = s; } else view.s = R.s; G.VIEW = { w: cv.width / view.s, h: cv.height / view.s }; } addEventListener('resize', size);
  const vf = l => { g.save(); g.setTransform(view.s, 0, 0, view.s, 0, 0); V.draw(g, W, l); g.restore(); };
  function hero(x, y, s) { vf('mid'); g.setTransform(1, 0, 0, 1, 0, 0); wolf.draw(g, x, y, s); }
  function plain() {
    const s = view.s, w = G.VIEW.w, h = G.VIEW.h; view.ox = w / 2 - mx; view.oy = h * 0.56 - my * 0.5; g.setTransform(s, 0, 0, s, 0, 0); g.fillStyle = '#4b4460'; g.fillRect(0, 0, w, h); const K = A.K, x0 = view.ox, y0 = view.oy;
    for (let v = -16; v < 16; v++) for (let u = -16; u < 16; u++) { const x = (u - v) * K + x0, y = (u + v + 1) * K / 2 + y0; if (x < -60 || x > w + 60 || y < -40 || y > h + 40) continue; g.beginPath(); g.moveTo(x, y - K / 2); g.lineTo(x + K, y); g.lineTo(x, y + K / 2); g.lineTo(x - K, y); g.closePath(); g.fillStyle = (u + v) & 1 ? '#5a5272' : '#625a7c'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#4a4362'; g.stroke(); }
    for (const r of [120, 200, 320]) { g.beginPath(); g.ellipse(x0 + mx, y0 + my * 0.5, r, r / 2, 0, 0, 7); g.lineWidth = 2; g.strokeStyle = 'rgba(255,241,210,.16)'; g.stroke(); }
    vf(0); const L = foes.map(f => ({ y: f.z, f })).concat({ y: my }); L.sort((a, b) => a.y - b.y); for (const e of L) { g.setTransform(s, 0, 0, s, 0, 0); if (e.f) dummy(e.f.x + x0, e.f.z / 2 + y0); else { g.fillStyle = 'rgba(25,12,30,.36)'; g.beginPath(); g.ellipse(mx + x0, my / 2 + y0, 27, 12, 0, 0, 7); g.fill(); hero((mx + x0) * s, (my / 2 + y0) * s, s); } } vf(1);
  }
  const P = new A.Pen(g); function dummy(x, y) { g.save(); g.translate(x, y); P.shadow(24, 11); P.path('M-5 0L-5 -50L5 -50L5 0Z', '#8f5f38', 3.5).path('M-19 -28Q-22 -66 0 -66Q22 -66 19 -28Q0 -20 -19 -28Z', '#e0c27e', 3.5).path('M-32 -56L32 -60L32 -52L-32 -48Z', '#a87446', 3.5).dot(0, -80, 15, '#ead49a', 3.5).path('M-7 -84l5 5M-2 -84l-5 5M3 -84l5 5M8 -84l-5 5', null, 2.5).dot(0, -44, 8, '#d9604c', 2.5); g.restore(); }
  // แมพจริง: ชั้นล่างสุดของเอฟเฟกต์ต้องแทรกระหว่างพื้นกับตัวละคร ตัววาดแมพเริ่มวาดตัวละครหลังตั้งค่า labels จึงดักตรงนั้น
  let lab = []; Object.defineProperty(R, 'labels', { get: () => lab, set(v) { lab = v; view.ox = Math.round(cv.width / 2 - R.cam.x * R.s) / R.s; view.oy = Math.round(cv.height / 2 - R.cam.y * R.s) / R.s; const m = g.getTransform(); vf(0); g.setTransform(m); } });
  function render(dt) { if (map) { R.draw({ x: mx, y: my, dt, player: (_, x, y, s) => hero(x, y, s) }); vf(1); } else plain(); }
  const NINE = ['018', '075', '164', '175', '070', '067', '053', '220', '168'];
  function ui() { const q = GEMS[st.i]; $('nm').textContent = st.nine ? '9 สกิลพร้อมกัน' : q.name; $('mt').textContent = st.nine ? 'ชุดที่ใหญ่ที่สุดซ้อนกัน' : `${q.id.slice(1)} · ${q.role_th} · ${q.element}`; for (const k of ['spin', 'slow', 'nine']) $(k).setAttribute('aria-pressed', st[k]); [...$('dirs').children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === st.dir)); document.querySelectorAll('#list button').forEach(b => b.setAttribute('aria-current', +b.dataset.i === st.i)); }
  const pick = i => { st.i = (i + GEMS.length) % GEMS.length; st.nine = false; V.clear(W); wait = 0; ring(reach(GEMS[st.i])); ui(); }, ARR = [5, 6, 7, 4, -1, 0, 3, 2, 1];
  $('dirs').innerHTML = ARR.map(d => d < 0 ? '<span></span>' : `<button data-d="${d}" aria-label="ทิศ ${d * 45} องศา"><svg width="22" height="22" viewBox="-11 -11 22 22" style="transform:rotate(${d * 45}deg)"><path d="M-8 0H7M1 -6L8 0L1 6" fill="none" stroke="#21161f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join(''); $('dirs').onclick = e => { const b = e.target.closest('button'); if (b) { st.dir = +b.dataset.d; st.spin = false; V.clear(W); wait = 0; ui(); } };
  const list = () => { const s = $('q').value.trim(); $('list').innerHTML = GEMS.map((q, i) => [q, i]).filter(([q]) => !s || q.name.includes(s) || q.id.includes(s)).map(([q, i]) => `<button data-i="${i}">${q.name}<small>${q.id.slice(1)}</small></button>`).join(''); ui(); }; $('q').oninput = list; $('list').onclick = e => { const b = e.target.closest('button'); if (b) { pick(+b.dataset.i); if (innerWidth < 800) panel(false); } };
  const panel = on => { $('panel').classList.toggle('on', on); $('menu').setAttribute('aria-expanded', on); }; $('menu').onclick = () => panel(!$('panel').classList.contains('on')); $('prev').onclick = () => pick(st.i - 1); $('next').onclick = () => pick(st.i + 1); for (const k of ['spin', 'slow', 'nine']) $(k).onclick = () => { st[k] = !st[k]; if (k === 'nine') { V.clear(W); ring(220); wait = 0; } ui(); };
  $('len').oninput = e => { st.len = +e.target.value; }; $('map').innerHTML = '<option value="0">ลานเรียบ</option>' + A.DATA.dungeons.map(d => `<option value="${d.no}">${d.name}</option>`).join(''); $('map').onchange = e => { setMap(+e.target.value); ring(st.nine ? 220 : reach(GEMS[st.i])); };
  cv.onpointerdown = e => { const x = e.clientX * R.dpr / view.s - view.ox, z = (e.clientY * R.dpr / view.s - view.oy) * 2; st.dir = Math.round(Math.atan2(z - my, x - mx) / (PI / 4)) & 7; st.spin = false; V.clear(W); wait = 0; ui(); }; addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'ArrowRight') pick(st.i + 1); if (e.key === 'ArrowLeft') pick(st.i - 1); });
  let t0 = performance.now(), hud = 0; function step(dt) { if ((wait -= dt) <= 0) { if (st.nine) { wait = 1.5; NINE.forEach((id, i) => cast(GEMS.find(q => q.id === 'G' + id), i % 8 * PI / 4)); } else { const c = cast(GEMS[st.i], st.dir * PI / 4); wait = c ? c.K.T - c.t + 0.3 : 1; if (st.spin) st.dir = (st.dir + 1) & 7; ui(); } } wolf.update(dt, 0, 0); V.step(W, dt); }
  function frame(t) { const raw = t - t0; t0 = t; if (raw > 0) fps += (1000 / raw - fps) * 0.05; const dt = Math.min(0.05, Math.max(0.001, raw / 1000)) * (st.slow ? 0.25 : 1); step(dt); render(dt); if ((hud -= raw) < 0) { hud = 300; const s = V.stats(); $('fps').textContent = `${Math.round(fps)} fps · ${s.casts} สกิล · ภาพ${['ประหยัด', 'กลาง', 'เต็ม'][V.detail]}`; } if (!TEST.stop) requestAnimationFrame(frame); }
  window.TEST = { stop: false, st, V, W, GEMS, cast, step, render, setMap, ring, get view() { return view; }, wolf, foes: () => foes,
    // ภาพนิ่งหนึ่งจังหวะ: at = 'fly' ก่อนโดนนิดเดียว, 'hit' ตอนโดน, 'late' หลังโดน
    shot(id, d, at) { this.stop = true; const q = GEMS.find(x => x.id === 'G' + id); V.clear(W); V.detail = 2; ring(reach(q)); const c = cast(q, d * PI / 4), h = c.K.h, T = at === 'fly' ? c.K.hs[0] - 0.035 : at === 'late' ? h + (c.K.T - h) * 0.45 : h + 0.05; let n = 0; while (c.t < T && n++ < 600) V.step(W, 1 / 60 / c.rate); render(0.0001); return [q.name, c.K.form]; } };
  setMap(0); list(); pick(st.i); if (innerWidth >= 1000) panel(true); requestAnimationFrame(frame);
})();
