// demo.js — หน้าทดลองมอนโลกเปิด โซน 1–3 (ดัดจาก game/mobs/demo/demo.js)
{
  const A = AldriaMobs, $ = id => document.getElementById(id), cv = $('stage'), g = cv.getContext('2d', { alpha: false });
  const ZONE = { 1: 'ทุ่งกังหันลม', 2: 'ป่าเห็ดยักษ์', 3: 'ชายฝั่งเปลือกหอย' };
  // พื้น [หลัก, แต้ม, เส้นหญ้าหรือคลื่น, ของประดับ] จากสีในใบของแต่ละโซน
  const FLOOR = { 1: ['#93c55f', '#e3c793', '#7aad4b', ['#f6b6cc', '#ffffff', '#ffd94a']], 2: ['#6fa058', '#4f8557', '#8fbf6d', ['#8fe8ff', '#e2954a', '#f2e3c8']], 3: ['#f3e2b0', '#e6cd92', '#fff1cc', ['#e8735a', '#ffffff', '#cfeef5']] };
  const KIND = { normal: 'มอนทั่วไป', elite: 'ตัวซุ่ม', miniboss: 'เจ้าถิ่น' }, DIRS = [['ขวาล่าง', 0.7], ['ซ้ายล่าง', 2.4], ['ซ้ายบน', -2.4], ['ขวาบน', -0.7]], STAT = ['ไหม้', 'แข็ง', 'พิษ', 'มึน', 'ช้า'];
  const has = [1, 2, 3].filter(z => A.DATA.some(m => m.dungeon === 'zone' + z && A.DEFS[m.name]));
  const ui = { no: has[0], tab: 'one', name: null, dir: 0, spin: false, elite: false, stats: new Set(), slow: 1, fight: true, cstat: false, big: true, low: false };
  let set = null, cset = null, cap = 2, slowN = 0, mob = null, crowd = [], W = 0, H = 0, dpr = 1, last = 0, bake = 0, msg = '', hitFx = [], loop = null, tok = 0; const perf = { n: 0, t: 0, cost: 0, fps: 0, ms: 0 };
  const btn = (box, list) => { $(box).innerHTML = ''; for (const [t, on, fn] of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (on !== null) b.setAttribute('aria-pressed', on); b.onclick = fn; $(box).append(b); } };

  // แผ่นภาพควรละเอียดเท่าที่วาดจริง: ขนาดมอนทั่วไป x ซูม x ความละเอียดจอ
  const cz = () => Math.max(0.5, Math.min(1, W / 1000)), cscale = () => A.SIZE.normal * cz() * dpr;
  async function open(no) {
    const my = ++tok; ui.no = no; set = null; mob = null; crowd = []; const t = performance.now(), s = await A.load('zone' + no, { scale: cscale() }); if (my !== tok) return; bake = performance.now() - t; cset = s; set = new A.MobSet('zone' + no, 2.4);
    const names = set.names.filter(n => A.DEFS[n]); if (!names.includes(ui.name)) ui.name = names[names.length - 1]; pick(ui.name); spawn();
  }
  function pick(n) {
    ui.name = n; mob = set.make(n, { elite: ui.elite ? true : undefined }); loop = null; mob.on('hit', e => { hitFx.push(0); msg = e.n > 1 ? `โดน (${e.i + 1}/${e.n})` : 'โดน'; }).on('dead', () => { msg = 'ตายแล้ว จะเกิดใหม่'; const m = mob; setTimeout(() => { if (mob === m) pick(n); }, 700); }); mob.status([...ui.stats]); mob.phase(ui.low ? 2 : 1).hp(ui.low ? 0.35 : 1); aim(); msg = ''; draw_ui();
  }
  const aim = () => mob.face(DIRS[ui.dir][1]);
  function act(c, label) { msg = label || ''; if (c === 'idle' || c === 'walk') mob.stop().play(c); else if (c === 'hurt' || c === 'die') mob.play(c); else mob.play('windup', { skill: c }); draw_ui(); }
  function draw_ui() {
    $('t-one').setAttribute('aria-selected', ui.tab === 'one'); $('t-crowd').setAttribute('aria-selected', ui.tab === 'crowd'); $('one').hidden = ui.tab !== 'one'; $('crowd').hidden = ui.tab !== 'crowd'; if (!set || !mob) return;
    btn('mobs', set.names.filter(n => A.DEFS[n]).map(n => [n, n === ui.name, () => pick(n)]));
    const d = mob.data, sk = d.skills.map(s => { const m = A.move(mob.D, d, s.key); return [m.tele ? `${s.name} (เตือน ${s.tele} วิ)` : s.name, null, () => act(s.key, m.tele ? `${s.name}: ง้าง ${s.tele} วิ` : s.name)]; });
    btn('moves', [['พัก', mob.base === 'idle', () => act('idle')], ['เดิน', mob.base === 'walk', () => act('walk')], ['ตีปกติ', null, () => act('melee', 'ตีปกติ')], ...sk, ['เจ็บ', null, () => act('hurt')], ['ตาย', null, () => act('die')]]);
    btn('dirs', [...DIRS.map(([t], i) => [t, !ui.spin && ui.dir === i, () => { ui.spin = false; ui.dir = i; aim(); draw_ui(); }]), ['วนทุกทิศ', ui.spin, () => { ui.spin = !ui.spin; draw_ui(); }]]);
    btn('stats', [...STAT.map(s => [s, ui.stats.has(s), () => { ui.stats.has(s) ? ui.stats.delete(s) : ui.stats.add(s); mob.status([...ui.stats]); draw_ui(); }]), ...(d.kind === 'miniboss' ? [['เลือดต่ำกว่าครึ่ง', ui.low, () => { ui.low = !ui.low; mob.phase(ui.low ? 2 : 1).hp(ui.low ? 0.35 : 1); draw_ui(); }]] : []), ...(d.kind === 'normal' ? [['แบบอีลิท', ui.elite, () => { ui.elite = !ui.elite; pick(ui.name); }]] : [])]);
  }
  function spawn() {
    crowd = []; if (!cset || !set) return; const by = k => set.names.filter(n => A.DEFS[n] && A.DATA.find(x => x.name === n).kind === k), N = by('normal'), add = n => { const a = Math.random() * 7, m = cset.make(n); m.x = Math.random() * 900 - 450; m.y = Math.random() * 1000 - 500; m.a = a; m.cd = Math.random() * 5; m.play('walk').face(a); if (ui.cstat && Math.random() < 0.5) m.status([STAT[Math.floor(Math.random() * 5)]]); m.on('dead', () => { crowd[crowd.indexOf(m)] = Object.assign(add(n), {}); crowd.pop(); }); crowd.push(m); return m; };
    if (ui.big) { for (let i = 0; i < 2; i++) for (const n of by('elite')) add(n); by('miniboss').forEach(add); } while (crowd.length < 40 && N.length) add(N[crowd.length % N.length]);
  }
  const tile = {}; function floor(z, ox, oy) {     // พื้นวาดครั้งเดียวต่อขนาดจอ
    const id = [ui.no, W, H, z.toFixed(3), Math.round(ox), Math.round(oy), dpr].join(); let c = tile.cv; if (tile.id !== id) {
      tile.id = id; c = tile.cv = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; const q = c.getContext('2d'), [a, b, l, D] = FLOOR[ui.no]; q.scale(dpr, dpr); q.fillStyle = a; q.fillRect(0, 0, W, H); const R = i => { const v = Math.sin(i * 127.1 + ui.no * 31) * 43758.5; return v - Math.floor(v); };
      q.fillStyle = b; for (let i = 0; i < 9; i++) { q.beginPath(); q.ellipse(R(i) * W, R(i + 50) * H, (70 + 90 * R(i + 9)) * z, (26 + 30 * R(i + 7)) * z, 0, 0, 7); q.fill(); }
      q.strokeStyle = l; q.lineWidth = Math.max(2, 3.4 * z); q.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = R(i + 100) * W, y = R(i + 200) * H, k = 9 * z; q.beginPath(); if (ui.no === 3) { q.moveTo(x - k, y); q.quadraticCurveTo(x, y - k * 0.6, x + k, y); } else { q.moveTo(x - k * 0.5, y - k * 0.7); q.lineTo(x, y); q.lineTo(x + k * 0.5, y - k * 0.8); } q.stroke(); }
      for (let i = 0; i < 26; i++) { const x = R(i + 300) * W, y = R(i + 400) * H, k = (3 + 2 * R(i)) * z; q.fillStyle = D[i % 3]; for (let j = 0; j < 4; j++) { q.beginPath(); q.arc(x + Math.cos(j * 1.57) * k, y + Math.sin(j * 1.57) * k * 0.7, k * 0.8, 0, 7); q.fill(); } }
    } g.drawImage(c, 0, 0, W, H);
  }
  function frame(now) {
    requestAnimationFrame(frame); const raw = last ? (now - last) / 1000 : 0, dt = Math.min(0.05, raw); last = now; if (!W || !cset) return; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const t0 = performance.now();
    if (ui.tab === 'one' && mob) {
      const box = mob.h * (mob.kind === 'miniboss' ? 2 : 1.95) + 70, z = Math.min(2.6, Math.min(H / box, W / (mob.D.w * mob.size * 4.2))), y = H * 0.5 + mob.h * (mob.kind === 'miniboss' ? 0.62 : 0.5) * z; floor(z, W / 2, y);
      if (ui.spin) mob.face(now / 900 % 6.283); mob.update(dt * ui.slow); hitFx = hitFx.map(v => v + dt).filter(v => v < 0.35); for (const v of hitFx) { g.strokeStyle = `rgba(255,255,255,${1 - v / 0.35})`; g.lineWidth = 5; g.beginPath(); const r = (mob.r + 160 * v) * z; g.ellipse(W / 2, y, r, r / 2, 0, 0, 7); g.stroke(); }
      mob.draw(g, W / 2, y, z);
    } else {
      const z = cz(), ox = W / 2, oy = H / 2 + 20, lx = W / 2 / z, ly = H / z; floor(z, ox, oy);
      for (const m of crowd) { if (!m.busy) { m.x += Math.cos(m.a) * 60 * dt; m.y += Math.sin(m.a) * 60 * dt; if (Math.abs(m.x) > lx || Math.abs(m.y) > ly) { m.a = Math.atan2(-m.y + Math.random() * 300 - 150, -m.x + Math.random() * 300 - 150); m.x = Math.max(-lx, Math.min(lx, m.x)); m.y = Math.max(-ly, Math.min(ly, m.y)); m.face(m.a); } m.cd -= dt; if (ui.fight && m.cd < 0) { m.cd = 2 + Math.random() * 5; const k = m.data.skills.filter(s => s.tele), r = Math.random(); if (r < 0.1) m.play('hurt'); else if (r < 0.16 && m.kind === 'normal') m.play('die'); else m.play('windup', { skill: r < 0.6 || !k.length ? 'melee' : k[Math.floor(Math.random() * k.length)].key }); } } m.update(dt); }
      crowd.sort((a, b) => a.y - b.y); for (const m of crowd) m.draw(g, ox + m.x * z, oy + m.y * 0.5 * z, z);
    }
    perf.cost += performance.now() - t0; perf.t += raw; perf.n++; if (perf.t > 0.5) { perf.fps = perf.n / perf.t; perf.ms = perf.cost / perf.n; perf.n = perf.t = perf.cost = 0; info(); slowN = ui.tab === 'crowd' && perf.fps < 27 ? slowN + 1 : 0; if (slowN > 3 && dpr > 1 && !__demo.hold) { cap = Math.max(1, dpr - 0.5); slowN = -2; size(); open(ui.no); } } else if (ui.tab === 'one') info();
  }
  function info() {
    const d = mob && mob.data, text = ui.tab === 'one' ? (d ? `${d.name} · ${KIND[d.kind]} · ${d.role} · ${d.element === 'ไม่มีธาตุ' ? '' : 'ธาตุ'}${d.element}${msg ? ' · ' + msg : ''}` : '') : `${crowd.length} ตัว · ${Math.round(perf.fps)} fps${cap < 2 ? ' (ลดความละเอียดให้เครื่องนี้แล้ว)' : ''} · คิดและวาดเฟรมละ ${perf.ms.toFixed(1)} ms · อบภาพตอนเข้าโซน ${(bake / 1000).toFixed(2)} วิ`; if ($('info').textContent !== text) $('info').textContent = text;
  }
  const size = () => { dpr = Math.min(cap, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  const ro = new ResizeObserver(size); ro.observe(cv); size();
  $('dungeon').innerHTML = has.map(z => `<option value="${z}">โซน ${z} ${ZONE[z]}</option>`).join(''); $('dungeon').onchange = e => open(Number(e.target.value));
  $('t-one').onclick = () => { ui.tab = 'one'; draw_ui(); }; $('t-crowd').onclick = () => { ui.tab = 'crowd'; draw_ui(); info(); };
  $('slow').oninput = e => { ui.slow = Number(e.target.value); $('slowv').textContent = ui.slow === 1 ? 'ปกติ' : `ช้า ${ui.slow} เท่า`; };
  for (const [id, k] of [['c-fight', 'fight'], ['c-stat', 'cstat'], ['c-big', 'big']]) $(id).onclick = () => { ui[k] = !ui[k]; $(id).setAttribute('aria-pressed', ui[k]); if (k !== 'fight') spawn(); };
  cv.onclick = () => { if (ui.tab === 'one' && mob) act('melee', 'ตีปกติ'); };
  window.__demo = { hold: false, get mob() { return mob; }, get crowd() { return crowd; }, get set() { return cset; }, get dpr() { return dpr; }, perf, get bake() { return bake; } };
  open(ui.no); requestAnimationFrame(frame); draw_ui();
}
