// demo.js — หน้าทดลองมอนโลกเปิดโซน 10–12 (โครงเดียวกับ game/mobs/demo)  แก้ไฟล์นี้หรือ page.html แล้วรัน node tools/build_demo.js
{
  const A = AldriaMobs, $ = id => document.getElementById(id), cv = $('stage'), g = cv.getContext('2d');
  const ZONES = [{ no: 'zone10', name: 'โซน 10 ทุ่งดอกไม้วิญญาณ' }, { no: 'zone11', name: 'โซน 11 ทุ่งลาเวนเดอร์คริสตัล' }, { no: 'zone12', name: 'โซน 12 เกาะลอยฟ้า' }], CROWD = 40;
  // สีพื้นจริงของโซน: [พื้นหลัก, พื้นรอง, เส้นหญ้า, จุดประดับ 2 สี]
  const FLOOR = { zone10: ['#4f6f86', '#466379', '#6d8fa6', '#7ad8ff', '#ff9ae0', '#3a2f6a'], zone11: ['#a8c890', '#9abb83', '#c6e0b0', '#a884e0', '#c9a8f4', '#ecd8dc'], zone12: ['#a9dc7a', '#9bd06c', '#caf09c', '#ffffff', '#ffd766', '#d8c8a4'] };
  const KIND = { normal: 'มอนทั่วไป', elite: 'ตัวซุ่ม', miniboss: 'เจ้าถิ่น', boss: 'บอส' }, DIRS = [['ขวาล่าง', 0.7], ['ซ้ายล่าง', 2.4], ['ซ้ายบน', -2.4], ['ขวาบน', -0.7]], STAT = ['ไหม้', 'แข็ง', 'พิษ', 'มึน', 'ช้า'];
  const has = ZONES;
  const ui = { no: has[0].no, tab: 'one', name: null, dir: 0, hp: 1, spin: false, elite: false, stats: new Set(), slow: 1, fight: false, cstat: false, big: true };
  let set = null, cset = null, cap = 2, slowN = 0, seenPx = 0, idle = 0, mob = null, crowd = [], W = 0, H = 0, dpr = 1, last = 0, bake = 0, msg = '', hitFx = [], loop = null, tok = 0; const perf = { n: 0, t: 0, cost: 0, fps: 0, ms: 0 };
  const btn = (box, list) => { $(box).innerHTML = ''; for (const [t, on, fn] of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (on !== null) b.setAttribute('aria-pressed', on); b.onclick = fn; $(box).append(b); } };

  // แผ่นภาพควรละเอียดเท่าที่วาดจริง: ขนาดมอนทั่วไป x ซูม x ความละเอียดจอ
  const cz = () => Math.max(0.5, Math.min(1, W / 1000)), cscale = () => A.SIZE.normal * cz() * dpr;
  async function open(no) {
    const my = ++tok; idle = 0; ui.no = no; set = null; mob = null; crowd = []; const t = performance.now(), s = await A.load(no, { scale: cscale() }); if (my !== tok) return; bake = performance.now() - t; cset = s; set = new A.MobSet(no, 2.4);
    const names = set.names.filter(n => A.DEFS[n]); if (!names.includes(ui.name)) ui.name = names[names.length - 1]; pick(ui.name); spawn();
  }
  function pick(n) {
    ui.name = n; mob = set.make(n, { elite: ui.elite ? true : undefined }); loop = null; mob.on('hit', e => { hitFx.push(0); msg = e.n > 1 ? `โดน (${e.i + 1}/${e.n})` : 'โดน'; }).on('dead', () => { msg = 'ตายแล้ว จะเกิดใหม่'; const m = mob; setTimeout(() => { if (mob === m) pick(n); }, 700); }); mob.status([...ui.stats]); hurtTo(); aim(); msg = ''; draw_ui();
  }
  const hurtTo = () => { mob.hp(ui.hp).phase(ui.hp < 0.5 ? 2 : 1); $('hpbox').hidden = mob.kind !== 'miniboss'; };
  const aim = () => mob.face(DIRS[ui.dir][1]);
  function act(c, label) { msg = label || ''; if (c === 'idle' || c === 'walk') mob.stop().play(c); else if (c === 'hurt' || c === 'die') mob.play(c); else mob.play('windup', { skill: c }); draw_ui(); }
  function draw_ui() {
    $('t-one').setAttribute('aria-selected', ui.tab === 'one'); $('t-crowd').setAttribute('aria-selected', ui.tab === 'crowd'); $('one').hidden = ui.tab !== 'one'; $('crowd').hidden = ui.tab !== 'crowd'; if (!set || !mob) return;
    btn('mobs', set.names.filter(n => A.DEFS[n]).map(n => [n, n === ui.name, () => pick(n)]));
    const d = mob.data, sk = d.skills.map(s => { const m = A.move(mob.D, d, s.key); return [m.tele ? `${s.name} (เตือน ${s.tele} วิ)` : s.name, null, () => act(s.key, m.tele ? `${s.name}: ง้าง ${s.tele} วิ` : s.name)]; });
    btn('moves', [['พัก', mob.base === 'idle', () => act('idle')], ['เดิน', mob.base === 'walk', () => act('walk')], ['ตีปกติ', null, () => act('melee', 'ตีปกติ')], ...sk, ['เจ็บ', null, () => act('hurt')], ['ตาย', null, () => act('die')]]);
    btn('dirs', [...DIRS.map(([t], i) => [t, !ui.spin && ui.dir === i, () => { ui.spin = false; ui.dir = i; aim(); draw_ui(); }]), ['วนทุกทิศ', ui.spin, () => { ui.spin = !ui.spin; draw_ui(); }]]);
    btn('stats', [...STAT.map(s => [s, ui.stats.has(s), () => { ui.stats.has(s) ? ui.stats.delete(s) : ui.stats.add(s); mob.status([...ui.stats]); draw_ui(); }]), ...(d.kind === 'normal' ? [['แบบอีลิท', ui.elite, () => { ui.elite = !ui.elite; pick(ui.name); }]] : [])]);
  }
  function spawn() {
    crowd = []; if (!cset || !set) return; const by = k => set.names.filter(n => A.DEFS[n] && A.DATA.find(x => x.name === n).kind === k), N = by('normal'), add = n => { const a = Math.random() * 7, m = cset.make(n); m.x = Math.random() * 900 - 450; m.y = Math.random() * 1000 - 500; m.a = a; m.cd = Math.random() * 5; m.play('walk').face(a); if (m.kind === 'miniboss') m.hp(0.9); if (ui.cstat && Math.random() < 0.5) m.status([STAT[Math.floor(Math.random() * 5)]]); m.on('dead', () => { crowd[crowd.indexOf(m)] = Object.assign(add(n), {}); crowd.pop(); }); crowd.push(m); return m; };
    if (ui.big) { for (let i = 0; i < 2; i++) for (const n of by('elite')) add(n); by('miniboss').forEach(add); } while (crowd.length < CROWD && N.length) add(N[crowd.length % N.length]);
  }
  // พื้นอบครั้งเดียวต่อขนาดจอแล้วเป็นภาพพื้นหลังของแคนวาส เบราว์เซอร์ไม่ต้องลงสีใหม่ทุกเฟรม: หญ้า หย่อมพื้นรองของโซน ดอกไม้
  let fcv = null, fkey = '';
  function floor(z, ox, oy) {
    const key = [ui.no, W, H, dpr, z.toFixed(2), Math.round(ox), Math.round(oy)].join(); if (key !== fkey) {
      fkey = key; fcv = document.createElement('canvas'); fcv.width = W * dpr; fcv.height = H * dpr; const g = fcv.getContext('2d'), [a, b, c, f1, f2, soil] = FLOOR[ui.no]; g.scale(dpr, dpr); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
      g.fillStyle = a; g.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) { const x = R() * W, y = R() * H, r = (90 + R() * 130) * z; g.fillStyle = i % 4 ? b : soil; g.beginPath(); for (let k = 0; k < 9; k++) g.ellipse(x + Math.cos(k * 0.7) * r * 0.6, y + Math.sin(k * 0.7) * r * 0.3, r * (0.35 + R() * 0.25), r * (0.18 + R() * 0.12), 0, 0, 7); g.fill(); }
      g.lineCap = 'round'; g.lineWidth = 2.6 * z; for (let i = 0; i < W * H / 2600; i++) { const x = R() * W, y = R() * H; g.strokeStyle = c; g.beginPath(); g.moveTo(x - 5 * z, y - 7 * z); g.lineTo(x, y); g.lineTo(x + 3 * z, y - 9 * z); g.stroke(); if (i % 3 === 0) { g.fillStyle = i % 2 ? f1 : f2; g.beginPath(); g.arc(x + 12 * z, y - 5 * z, 3.4 * z, 0, 7); g.fill(); } }
    }
    if (fcv.key !== fkey) { fcv.key = fkey; cv.style.background = `url(${fcv.toDataURL('image/jpeg', 0.92)}) 0 0 / 100% 100%`; } g.clearRect(0, 0, W, H);
  }
  function frame(now) {
    requestAnimationFrame(frame); const raw = last ? (now - last) / 1000 : 0, dt = Math.min(0.05, raw); last = now; if (!W || !cset) return; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const t0 = performance.now();
    if (ui.tab === 'one' && mob) {
      const box = mob.h * 1.7 + 70 + (mob.D.fly || 0) * mob.size, z = Math.min(2.6, Math.min(H / box, W / (mob.D.w * mob.size * 4.2))), y = H * 0.5 + (mob.h * 0.5 + (mob.D.fly || 0) * mob.size * 0.5) * z; floor(z, W / 2, y);
      if (ui.spin) mob.face(now / 900 % 6.283); mob.update(dt * ui.slow); hitFx = hitFx.map(v => v + dt).filter(v => v < 0.35); for (const v of hitFx) { g.strokeStyle = `rgba(255,255,255,${1 - v / 0.35})`; g.lineWidth = 5; g.beginPath(); const r = (mob.r + 160 * v) * z; g.ellipse(W / 2, y, r, r / 2, 0, 0, 7); g.stroke(); }
      mob.draw(g, W / 2, y, z);
    } else {
      const z = cz(), ox = W / 2, oy = H / 2 + 20, lx = W / 2 / z, ly = H / z; floor(z, ox, oy);
      for (const m of crowd) { if (!m.busy) { m.x += Math.cos(m.a) * 60 * dt; m.y += Math.sin(m.a) * 60 * dt; if (Math.abs(m.x) > lx || Math.abs(m.y) > ly) { m.a = Math.atan2(-m.y + Math.random() * 300 - 150, -m.x + Math.random() * 300 - 150); m.x = Math.max(-lx, Math.min(lx, m.x)); m.y = Math.max(-ly, Math.min(ly, m.y)); m.face(m.a); } m.cd -= dt; if (ui.fight && m.cd < 0) { m.cd = 2 + Math.random() * 5; const k = m.data.skills.filter(s => s.tele), r = Math.random(); if (r < 0.1) m.play('hurt'); else if (r < 0.16 && m.kind === 'normal') m.play('die'); else m.play('windup', { skill: r < 0.6 || !k.length ? 'melee' : k[Math.floor(Math.random() * k.length)].key }); } } m.update(dt); }
      crowd.sort((a, b) => a.y - b.y); for (const m of crowd) m.draw(g, ox + m.x * z, oy + m.y * 0.5 * z, z);
    }
    perf.cost += performance.now() - t0; perf.t += raw; perf.n++; if (perf.t > 0.5) { perf.fps = perf.n / perf.t; perf.ms = perf.cost / perf.n; perf.n = perf.t = perf.cost = 0; info(); const px = cset.pixels, baking = px !== seenPx; seenPx = px; idle = baking ? 0 : idle + 1; slowN = ui.tab === 'crowd' && idle > 4 && perf.fps < 27 ? slowN + 1 : 0;   // ยังอบแผ่นภาพเบื้องหลังอยู่ ไม่นับว่าเครื่องช้า
      if (slowN > 3 && dpr > 1 && !/lock/.test(location.hash)) { cap = Math.max(1, dpr - 0.5); slowN = -2; size(); open(ui.no); } } else if (ui.tab === 'one') info();
  }
  function info() {
    const d = mob && mob.data, text = ui.tab === 'one' ? (d ? `${d.name} · ${KIND[d.kind]} · ${d.role} · ${d.element === 'ไม่มีธาตุ' ? '' : 'ธาตุ'}${d.element}${msg ? ' · ' + msg : ''}` : '') : `${crowd.length} ตัว · ${Math.round(perf.fps)} fps${cap < 2 ? ' (ลดความละเอียดให้เครื่องนี้แล้ว)' : ''} · คิดและวาดเฟรมละ ${perf.ms.toFixed(1)} ms · อบภาพตอนเข้าโซน ${(bake / 1000).toFixed(2)} วิ`; if ($('info').textContent !== text) $('info').textContent = text;
  }
  const size = () => { dpr = Math.min(cap, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  const ro = new ResizeObserver(size); ro.observe(cv); size();
  $('dungeon').innerHTML = has.map(d => `<option value="${d.no}">${d.name}</option>`).join(''); $('dungeon').onchange = e => open(e.target.value);
  $('t-one').onclick = () => { ui.tab = 'one'; draw_ui(); }; $('t-crowd').onclick = () => { ui.tab = 'crowd'; draw_ui(); info(); };
  $('hp').oninput = e => { ui.hp = e.target.value / 100; $('hpv').textContent = e.target.value + '%' + (ui.hp < 0.5 ? ' ดุแล้ว' : ''); hurtTo(); };
  $('slow').oninput = e => { ui.slow = Number(e.target.value); $('slowv').textContent = ui.slow === 1 ? 'ปกติ' : `ช้า ${ui.slow} เท่า`; };
  for (const [id, k] of [['c-fight', 'fight'], ['c-stat', 'cstat'], ['c-big', 'big']]) $(id).onclick = () => { ui[k] = !ui[k]; $(id).setAttribute('aria-pressed', ui[k]); if (k !== 'fight') spawn(); };
  cv.onclick = () => { if (ui.tab === 'one' && mob) act('melee', 'ตีปกติ'); };
  window.__demo = { get mob() { return mob; }, get crowd() { return crowd; }, get set() { return cset; }, get dpr() { return dpr; }, perf, get ready() { return idle > 4; }, get bake() { return bake; } };
  open(ui.no); requestAnimationFrame(frame); draw_ui();
}
