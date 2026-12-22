// demo.js — หน้าทดลองมอนโลกเปิดโซน 13–15 และตัวอย่างการเรียกใช้   รวมเป็นไฟล์เดียวด้วย tools/build_demo.js
{
  const A = AldriaMobs, $ = id => document.getElementById(id), cv = $('stage'), g = cv.getContext('2d'), N40 = 40;
  const ZONE = { 13: 'แดนใต้สมุทร', 14: 'ที่ราบกระดูกมังกร', 15: 'ชายขอบดาวตก' }, KIND = { normal: 'ทั่วไป', elite: 'ตัวซุ่ม', miniboss: 'เจ้าถิ่น' };
  const DIRS = [['ขวาล่าง', 0.7], ['ซ้ายล่าง', 2.4], ['ซ้ายบน', -2.4], ['ขวาบน', -0.7]], STAT = ['ไหม้', 'แข็ง', 'พิษ', 'มึน', 'ช้า'];
  const ui = { z: 13, tab: 'one', name: null, dir: 0, spin: false, elite: false, stats: new Set(), slow: 1, hp: 1, fight: true, cstat: false, big: true };
  let set = null, cset = null, cap = 2, slowN = 0, mob = null, crowd = [], W = 0, H = 0, dpr = 1, last = 0, bake = 0, msg = '', hitFx = [], tok = 0, ground = null; const perf = { n: 0, t: 0, cost: 0, fps: 0, ms: 0 };
  const btn = (box, list) => { $(box).innerHTML = ''; for (const [t, on, fn] of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (on !== null) b.setAttribute('aria-pressed', on); b.onclick = fn; $(box).append(b); } };
  const cz = () => Math.max(0.5, Math.min(1, W / 1000)), cscale = () => A.SIZE.normal * cz() * dpr;
  async function open(z) { const my = ++tok; ui.z = z; set = mob = null; crowd = []; ground = null; const t = performance.now(), s = await A.load('zone' + z, { scale: cscale() }); if (my !== tok) return; bake = performance.now() - t; cset = s; set = new A.MobSet('zone' + z, 2.6); if (!set.names.includes(ui.name)) ui.name = set.names[0]; pick(ui.name); spawn(); warm(s, my); }
  // อบแผ่นที่เหลือ (ท่าตาย อีลิท ตอนวาบขาว) ต่อทีละนิดระหว่างเล่น เสร็จแล้วค่อยวัดความลื่นจริง
  let ready = false; function warm(s, my) { ready = false; const jobs = []; for (const n of s.names) { const d = AldriaWorld.mob(n), sh = s.sheets(A.DEFS[n]), e = d.kind === 'elite' ? 'elite' : ''; if (d.kind !== 'miniboss') for (const [a, st] of sh.atoms(cset.make(n).data)) for (const v of [1, -1]) for (const w of ['', '+white']) jobs.push(() => sh.get(a, st, v, e + w)); } const next = () => { if (my !== tok) return; const t = performance.now(); while (jobs.length && performance.now() - t < 12) jobs.shift()(); if (jobs.length) setTimeout(next, 30); else { ready = true; slowN = 0; } }; setTimeout(next, 300); }
  function pick(n) { ui.name = n; mob = set.make(n, { elite: ui.elite ? true : undefined }); mob.hp(ui.hp); mob.on('hit', e => { hitFx.push(0); msg = e.n > 1 ? `โดน (${e.i + 1}/${e.n})` : 'โดน'; }).on('dead', () => { msg = 'ตายแล้ว จะเกิดใหม่'; const m = mob; setTimeout(() => { if (mob === m) pick(n); }, 700); }); mob.status([...ui.stats]); aim(); msg = ''; panel(); }
  const aim = () => mob.face(DIRS[ui.dir][1]);
  function act(c, label) { msg = label || ''; if (c === 'idle' || c === 'walk') mob.stop().play(c); else if (c === 'hurt' || c === 'die') mob.play(c); else mob.play('windup', { skill: c }); panel(); }
  function panel() {
    $('t-one').setAttribute('aria-selected', ui.tab === 'one'); $('t-crowd').setAttribute('aria-selected', ui.tab === 'crowd'); $('one').hidden = ui.tab !== 'one'; $('crowd').hidden = ui.tab !== 'crowd'; if (!set || !mob) return; const d = mob.data; $('look').textContent = ui.tab === 'one' ? AldriaWorld.mob(d.name).look : ''; $('boss').hidden = d.kind !== 'miniboss';
    btn('mobs', set.names.map(n => [n, n === ui.name, () => pick(n)]));
    btn('moves', [['พัก', mob.base === 'idle', () => act('idle')], ['เดิน', mob.base === 'walk', () => act('walk')], ['ตีปกติ', null, () => act('melee', 'ตีปกติ')], ...d.skills.map(s => { const m = A.move(mob.D, d, s.key); return [m.tele ? `${s.name} (เตือน ${s.tele} วิ)` : s.name, null, () => act(s.key, s.name)]; }), ['เจ็บ', null, () => act('hurt')], ['ตาย', null, () => act('die')]]);
    btn('dirs', [...DIRS.map(([t], i) => [t, !ui.spin && ui.dir === i, () => { ui.spin = false; ui.dir = i; aim(); panel(); }]), ['วนทุกทิศ', ui.spin, () => { ui.spin = !ui.spin; panel(); }]]);
    btn('stats', [...STAT.map(s => [s, ui.stats.has(s), () => { ui.stats.has(s) ? ui.stats.delete(s) : ui.stats.add(s); mob.status([...ui.stats]); panel(); }]), ...(d.kind === 'normal' ? [['แบบอีลิท', ui.elite, () => { ui.elite = !ui.elite; pick(ui.name); }]] : [])]);
  }
  function spawn() {
    crowd = []; if (!cset) return; const by = k => cset.names.filter(n => AldriaWorld.mob(n).kind === k), N = by('normal'), R = Math.random;
    const add = n => { const m = cset.make(n); m.x = (R() - 0.5) * W / cz(); m.y = (R() - 0.5) * 2 * H / cz(); m.a = R() * 7; m.cd = R() * 5; m.play('walk').face(m.a); if (ui.cstat && R() < 0.5) m.status([STAT[Math.floor(R() * 5)]]); m.on('dead', () => { const i = crowd.indexOf(m); add(n); crowd[i] = crowd.pop(); }); crowd.push(m); };
    if (ui.big) { by('elite').forEach(n => { add(n); add(n); }); by('miniboss').forEach(add); } while (crowd.length < N40) add(N[crowd.length % N.length]);
  }
  // พื้นใช้สีจากใบของแต่ละโซน วาดครั้งเดียวเก็บไว้
  function floor(z, ox, oy) {
    const key = [ui.z, z.toFixed(3), W, H, dpr, oy | 0].join(); if (!ground || ground.key !== key) {
      const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; const q = c.getContext('2d'); q.scale(dpr, dpr); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, el = (x, y, a, b, f) => { q.fillStyle = f; q.beginPath(); q.ellipse(x, y, a * z, b * z, 0, 0, 7); q.fill(); }, line = (x, y, n, f, w) => { q.strokeStyle = f; q.lineWidth = w * z; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(x, y); for (let i = 0; i < n; i++) q.lineTo(x += (r() - 0.3) * 60 * z, y += (r() - 0.5) * 34 * z); q.stroke(); };
      const each = (n, f) => { for (let i = 0; i < n; i++) f(r() * W, r() * H, r()); }, many = Math.round(W * H / 26000 / z / z);
      if (ui.z === 13) { q.fillStyle = '#c8d8b8'; q.fillRect(0, 0, W, H); each(many, (x, y, k) => el(x, y, 60 + 70 * k, 22 + 22 * k, k > 0.5 ? '#bccfb0' : '#d6e3c6')); each(many, (x, y) => line(x, y, 3, 'rgba(127,255,224,.3)', 5)); each(many * 2, (x, y, k) => el(x, y, 4 + 4 * k, 2.4 + 2 * k, ['#ff8a9a', '#f4f0ff', '#ffb06a', '#9a7ae0'][Math.floor(k * 4)])); }
      if (ui.z === 14) { q.fillStyle = '#7a4f44'; q.fillRect(0, 0, W, H); each(many, (x, y, k) => el(x, y, 60 + 70 * k, 22 + 22 * k, k > 0.6 ? '#8f6a5c' : '#70463c')); each(many / 2, (x, y) => { q.save(); line(x, y, 0, '#0000', 1); s -= 9; const s0 = s; line(x, y, 4, '#4a2a2a', 9); s = s0; line(x, y, 4, '#ff7a2e', 3.4); q.restore(); }); each(many, (x, y, k) => { q.save(); q.translate(x, y); q.rotate(k * 3); el(0, 0, 9, 2.6, '#d9c6a4'); q.restore(); }); }
      if (ui.z === 15) { q.fillStyle = '#6a5aa8'; q.fillRect(0, 0, W, H); each(many, (x, y, k) => el(x, y, 60 + 70 * k, 22 + 22 * k, k > 0.5 ? '#7566b4' : '#5f509b')); each(many / 2, (x, y) => { const s0 = s; line(x, y, 4, '#4a3d80', 8); s = s0; line(x, y, 4, '#ffd97a', 2.6); }); each(many * 2, (x, y, k) => el(x, y, 2 + 2 * k, 2 + 1.6 * k, k > 0.5 ? '#9ad0ff' : '#fff8e0')); }
      ground = { key, c };
    } g.drawImage(ground.c, 0, 0, W, H);
  }
  function frame(now) {
    requestAnimationFrame(frame); const raw = last ? (now - last) / 1000 : 0, dt = Math.min(0.05, raw); last = now; if (!W || !cset) return; g.setTransform(dpr, 0, 0, dpr, 0, 0); const t0 = performance.now();
    if (ui.tab === 'one' && mob) {
      const top = (mob.D.fly || 0) * mob.size + mob.h, z = Math.min(2.8, H / (top * 1.5 + 70), W / (mob.D.w * mob.size * 4.4)), y = H * 0.5 + top * 0.5 * z + 8; floor(z, W / 2, y);
      if (ui.spin) mob.face(now / 900 % 6.283); mob.update(dt * ui.slow); hitFx = hitFx.map(v => v + dt).filter(v => v < 0.35); for (const v of hitFx) { g.strokeStyle = `rgba(255,255,255,${1 - v / 0.35})`; g.lineWidth = 5; g.beginPath(); const r = (mob.r + 160 * v) * z; g.ellipse(W / 2, y, r, r / 2, 0, 0, 7); g.stroke(); } mob.draw(g, W / 2, y, z);
    } else if (ui.tab === 'crowd') {
      const z = cz(), ox = W / 2, oy = H / 2 + 20, lx = W / 2 / z, ly = H / z; floor(z, ox, oy);
      for (const m of crowd.slice()) { if (!m.busy) { m.x += Math.cos(m.a) * 60 * dt; m.y += Math.sin(m.a) * 60 * dt; if (Math.abs(m.x) > lx || Math.abs(m.y) > ly) { m.a = Math.atan2(-m.y + Math.random() * 300 - 150, -m.x + Math.random() * 300 - 150); m.x = Math.max(-lx, Math.min(lx, m.x)); m.y = Math.max(-ly, Math.min(ly, m.y)); m.face(m.a); } m.cd -= dt; if (ui.fight && m.cd < 0) { m.cd = 2 + Math.random() * 5; const k = m.data.skills, r = Math.random(); if (r < 0.1) m.play('hurt'); else if (r < 0.16 && m.kind === 'normal') m.play('die'); else m.play('windup', { skill: r < 0.55 ? 'melee' : k[Math.floor(Math.random() * k.length)].key }); } } m.update(dt); }
      crowd.sort((a, b) => a.y - b.y); for (const m of crowd) m.draw(g, ox + m.x * z, oy + m.y * 0.5 * z, z);
    }
    perf.cost += performance.now() - t0; perf.t += raw; perf.n++; if (perf.t > 0.5) { perf.fps = perf.n / perf.t; perf.ms = perf.cost / perf.n; perf.n = perf.t = perf.cost = 0; slowN = ready && ui.tab === 'crowd' && perf.fps < 27 ? slowN + 1 : 0; if (slowN > 3 && dpr > 1 && location.hash !== '#keep') { cap = Math.max(1, dpr - 0.5); slowN = -2; size(); open(ui.z); } } info();
  }
  function info() { const d = mob && mob.data, t = ui.tab === 'one' ? (d ? `${d.name} · ${KIND[d.kind]} · ${d.role} · ${d.element === 'ไม่มีธาตุ' ? '' : 'ธาตุ'}${d.element} · Lv ${[...new Set(AldriaWorld.mob(d.name).lv)].join('–')}${msg ? ' · ' + msg : ''}` : '') : `${crowd.length} ตัว · ${Math.round(perf.fps)} fps${cap < 2 ? ' (ลดความละเอียดให้เครื่องนี้แล้ว)' : ''} · คิดและวาดเฟรมละ ${perf.ms.toFixed(1)} ms · อบภาพ ${(bake / 1000).toFixed(2)} วิ`; if ($('info').textContent !== t) $('info').textContent = t; }
  const size = () => { dpr = Math.min(cap, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  new ResizeObserver(size).observe(cv); size();
  $('zone').innerHTML = Object.keys(ZONE).map(z => `<option value="${z}">โซน ${z} ${ZONE[z]}</option>`).join(''); $('zone').onchange = e => open(Number(e.target.value));
  $('t-one').onclick = () => { ui.tab = 'one'; panel(); }; $('t-crowd').onclick = () => { ui.tab = 'crowd'; panel(); };
  $('slow').oninput = e => { ui.slow = Number(e.target.value); $('slowv').textContent = ui.slow === 1 ? 'ปกติ' : `${ui.slow} เท่า`; };
  $('hp').oninput = e => { ui.hp = Number(e.target.value); $('hpv').textContent = Math.round(ui.hp * 100) + '%'; if (mob) mob.hp(ui.hp); };
  for (const [id, k] of [['c-fight', 'fight'], ['c-stat', 'cstat'], ['c-big', 'big']]) $(id).onclick = () => { ui[k] = !ui[k]; $(id).setAttribute('aria-pressed', ui[k]); if (k !== 'fight') spawn(); };
  cv.onclick = () => { if (ui.tab === 'one' && mob) act('melee', 'ตีปกติ'); };
  window.__demo = { get mob() { return mob; }, get crowd() { return crowd; }, get set() { return cset; }, get dpr() { return dpr; }, perf, get bake() { return bake; }, get ready() { return ready; } };
  open(ui.z); requestAnimationFrame(frame); panel();
}
