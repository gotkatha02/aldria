// demo.js — หน้าทดลองมอนโซน 7–9: ดูทีละตัว และปล่อยเดินเป็นฝูง 40 ตัว
{
  const A = AldriaMobs, $ = id => document.getElementById(id), cv = $('stage'), g = cv.getContext('2d'), N = 40;
  const ZONE = { 7: ['ทุ่งน้ำแข็ง', '#eef4fb', '#dfeaf5', '#b9cfe6'], 8: ['หุบผาเครื่องจักร', '#b5683f', '#a85e38', '#c98257'], 9: ['ป่าดงดิบ', '#4d8f56', '#457f4c', '#6aa860'] };
  const KIND = { normal: 'ทั่วไป', elite: 'ตัวซุ่ม', miniboss: 'เจ้าถิ่น' }, DIRS = [['หน้าขวา', 0.7], ['หน้าซ้าย', 2.4], ['หลังซ้าย', -2.4], ['หลังขวา', -0.7]], STAT = ['ไหม้', 'แข็ง', 'พิษ', 'มึน', 'ช้า'];
  const ui = { z: 7, tab: 'one', name: null, dir: 0, stats: new Set(), slow: 1, hp: 1, fight: true, big: true };
  let one = null, set = null, mob = null, crowd = [], W = 0, H = 0, dpr = 1, cap = 2, slowN = 0, last = 0, msg = '', tok = 0; const perf = { n: 0, t: 0, cost: 0, fps: 0, ms: 0 };
  const btn = (box, L) => { $(box).textContent = ''; for (const [t, on, fn] of L) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (on !== null) b.setAttribute('aria-pressed', on); b.onclick = fn; $(box).append(b); } };
  const zoom = () => Math.max(0.5, Math.min(1, W / 1000));
  async function open(z) { const my = ++tok; ui.z = z; const s = await A.load('zone' + z, { scale: A.SIZE.normal * zoom() * dpr }); if (my !== tok) return; set = s; one = new A.MobSet('zone' + z, 2.6); pick(set.names.includes(ui.name) ? ui.name : set.names[0]); spawn(); }
  function hp() { mob.hp(ui.hp).phase(ui.hp < 0.5 ? 2 : 1); }
  function pick(n) { ui.name = n; msg = ''; const m = mob = one.make(n); m.on('hit', () => { msg = 'โดน'; info(); }).on('dead', () => setTimeout(() => { if (mob === m) pick(n); }, 700)); m.status([...ui.stats]).face(DIRS[ui.dir][1]); hp(); draw(); }
  function act(c, label) { msg = label; if (c === 'idle' || c === 'walk') mob.stop().play(c); else if (c === 'hurt' || c === 'die') mob.play(c); else mob.play('windup', { skill: c }); draw(); }
  function draw() {
    btn('zones', [7, 8, 9].map(z => [`${z} ${ZONE[z][0]}`, z === ui.z, () => open(z)])); btn('tabs', [['ทีละตัว', ui.tab === 'one', () => { ui.tab = 'one'; draw(); }], ['ฝูง 40 ตัว', ui.tab === 'crowd', () => { ui.tab = 'crowd'; draw(); }]]); $('one').hidden = ui.tab !== 'one'; $('crowd').hidden = ui.tab === 'one';
    btn('copts', [['สุ่มตี', ui.fight, () => { ui.fight = !ui.fight; draw(); }], ['มีตัวซุ่มกับเจ้าถิ่น', ui.big, () => { ui.big = !ui.big; spawn(); draw(); }]]); if (!mob) return;
    btn('mobs', set.names.map(n => [n, n === ui.name, () => pick(n)])); $('hpbox').hidden = mob.kind !== 'miniboss';
    btn('moves', [['พัก', mob.base === 'idle', () => act('idle', '')], ['เดิน', mob.base === 'walk', () => act('walk', '')], ['ตีปกติ', null, () => act('melee', 'ตีปกติ')], ...mob.data.skills.map(s => [s.name, null, () => act(s.key, s.tele ? `${s.name}: ง้าง ${s.tele} วิ` : s.name)]), ['เจ็บ', null, () => act('hurt', 'เจ็บ')], ['ตาย', null, () => act('die', 'ตาย')]]);
    btn('dirs', DIRS.map(([t, a], i) => [t, ui.dir === i, () => { ui.dir = i; mob.face(a); draw(); }])); btn('stats', STAT.map(s => [s, ui.stats.has(s), () => { ui.stats.has(s) ? ui.stats.delete(s) : ui.stats.add(s); mob.status([...ui.stats]); draw(); }])); info();
  }
  function spawn() {
    crowd = []; const by = k => set.names.filter(n => A.DATA.find(d => d.name === n).kind === k), norm = by('normal'), R = Math.random, z = zoom(), X = W / 2 / z, Y = H / z;
    const add = n => { const m = set.make(n), a = R() * 6.28; m.x = (R() * 2 - 1) * X; m.y = (R() * 2 - 1) * Y; m.a = a; m.cd = R() * 5; m.play('walk').face(a); m.on('dead', () => { const i = crowd.indexOf(m); if (i >= 0) crowd[i] = add(n); }); return m; };
    if (ui.big) crowd.push(...[...by('elite'), ...by('elite'), ...by('miniboss')].map(add)); while (crowd.length < N) crowd.push(add(norm[crowd.length % norm.length]));
  }
  function floor(z, ox, oy) { const [, a, b, c] = ZONE[ui.z], s = 120 * z; g.fillStyle = a; g.fillRect(0, 0, W, H); g.fillStyle = b; g.beginPath(); for (let i = -14; i < 15; i++) for (let j = -14; j < 15; j++) if (!((i + j) % 2)) { const x = ox + (i - j) * s * 0.707, y = oy + (i + j) * s * 0.3535; if (x < -s || x > W + s || y < -s || y > H + s) continue; g.moveTo(x, y - s * 0.3535); g.lineTo(x + s * 0.707, y); g.lineTo(x, y + s * 0.3535); g.lineTo(x - s * 0.707, y); } g.fill(); g.strokeStyle = c; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 24; i++) { const x = (i * 197.3) % (W + 40), y = (i * 131.7) % (H + 20); g.moveTo(x, y); g.lineTo(x + 9, y - 3); } g.stroke(); }
  function frame(now) {
    requestAnimationFrame(frame); const raw = last ? (now - last) / 1000 : 0, dt = Math.min(0.05, raw); last = now; if (!mob || !W) return; const t0 = performance.now(); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (ui.tab === 'one') { const z = Math.min(2.6, H / (mob.h * 1.75 + 70), W / (mob.D.w * mob.size * 3.6)), y = H * 0.54 + mob.h * 0.5 * z; floor(z, W / 2, y); mob.update(dt * ui.slow).draw(g, W / 2, y, z); }
    else {
      const z = zoom(), X = W / 2 / z, Y = H / z; floor(z, W / 2, H / 2);
      for (const m of crowd) { if (!m.busy) { m.x += Math.cos(m.a) * 60 * dt; m.y += Math.sin(m.a) * 60 * dt; if (Math.abs(m.x) > X || Math.abs(m.y) > Y) { m.x = Math.max(-X, Math.min(X, m.x)); m.y = Math.max(-Y, Math.min(Y, m.y)); m.a = Math.atan2(Math.random() * 300 - 150 - m.y, Math.random() * 300 - 150 - m.x); m.face(m.a); } m.cd -= dt; if (ui.fight && m.cd < 0) { m.cd = 2 + Math.random() * 5; const k = m.data.skills, r = Math.random(); r < 0.1 ? m.play('hurt') : m.play('windup', { skill: r < 0.4 ? 'melee' : k[Math.floor(Math.random() * k.length)].key }); } } m.update(dt); }
      crowd.sort((a, b) => a.y - b.y); for (const m of crowd) m.draw(g, W / 2 + m.x * z, H / 2 + m.y * 0.5 * z, z);
    }
    perf.cost += performance.now() - t0; perf.t += raw; perf.n++; if (perf.t > 0.5) { perf.fps = perf.n / perf.t; perf.ms = perf.cost / perf.n; perf.n = perf.t = perf.cost = 0; if (ui.tab !== 'one') info();
      // เครื่องช้าลดความละเอียดลงทีละขั้น แบบเดียวกับหน้าทดลองของ game/mobs
      slowN = ui.tab === 'crowd' && perf.fps < 29 ? slowN + 1 : 0; if (slowN > 3 && dpr > 1) { cap = Math.max(1, dpr - 0.5); slowN = -3; size(); open(ui.z); } }
  }
  function info() { const d = mob.data; $('info').textContent = ui.tab === 'one' ? [d.name, KIND[d.kind], d.role, d.element === 'ไม่มีธาตุ' ? d.element : 'ธาตุ' + d.element, msg].filter(Boolean).join(' · ') : `${crowd.length} ตัว · ${Math.round(perf.fps)} fps · คิดและวาดเฟรมละ ${perf.ms.toFixed(1)} ms${cap < 2 ? ' · ลดความละเอียดให้เครื่องนี้แล้ว' : ''}`; }
  const size = () => { dpr = Math.min(cap, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }; new ResizeObserver(size).observe(cv); size();
  $('hp').oninput = e => { ui.hp = e.target.value / 100; $('hpv').textContent = e.target.value + '%'; hp(); }; $('slow').oninput = e => { ui.slow = +e.target.value; $('slowv').textContent = ui.slow === 1 ? 'ปกติ' : `ช้า ${ui.slow} เท่า`; };
  cv.onclick = () => { if (ui.tab === 'one' && mob) act('melee', 'ตีปกติ'); };
  window.__demo = { ui, perf, get set() { return set; }, get crowd() { return crowd; }, get mob() { return mob; }, get dpr() { return dpr; } };
  draw(); open(7); requestAnimationFrame(frame);
}
