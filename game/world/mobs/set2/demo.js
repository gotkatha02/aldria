// demo.js — หน้าทดลองมอนโซน 4–6 ดัดจาก game/mobs/demo/demo.js: เลือกโซน ตัว ท่า ทิศ เลือดเจ้าถิ่น และฝูง 40 ตัว
{
  const A = AldriaMobs, $ = id => document.getElementById(id), cv = $('stage'), g = cv.getContext('2d');
  const ZONES = [{ no: 4, name: 'ทะเลทรายนาฬิกาทราย' }, { no: 5, name: 'หุบเขาใบไม้แดง' }, { no: 6, name: 'บึงหิ่งห้อย' }];
  // สีพื้นจากใบของโซน: พื้นหลัก พื้นรอง (ทรายเงา กองใบไม้ โคลน) และลายเล็ก
  const FLOOR = { 4: ['#ecca86', '#dba966', '#fbe3ae'], 5: ['#a89a90', '#cf6a42', '#f2bf4e'], 6: ['#3f7f8f', '#80694f', '#7cc0c4'] };
  const KIND = { normal: 'มอนทั่วไป', elite: 'ตัวซุ่ม', miniboss: 'เจ้าถิ่น' }, DIRS = [['ขวาล่าง', 0.7], ['ซ้ายล่าง', 2.4], ['ซ้ายบน', -2.4], ['ขวาบน', -0.7]], STAT = ['ไหม้', 'แข็ง', 'พิษ', 'มึน', 'ช้า'];
  const has = ZONES;
  const ui = { no: has[0].no, tab: 'one', name: null, dir: 0, spin: false, elite: false, stats: new Set(), slow: 1, hp: 1, fight: true, cstat: false, big: true };
  let set = null, cset = null, cap = 2, slowN = 0, mob = null, crowd = [], W = 0, H = 0, dpr = 1, last = 0, bake = 0, msg = '', hitFx = [], loop = null, tok = 0; const perf = { n: 0, t: 0, cost: 0, fps: 0, ms: 0 };
  const btn = (box, list) => { $(box).innerHTML = ''; for (const [t, on, fn] of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (on !== null) b.setAttribute('aria-pressed', on); b.onclick = fn; $(box).append(b); } };

  // แผ่นภาพควรละเอียดเท่าที่วาดจริง: ขนาดมอนทั่วไป x ซูม x ความละเอียดจอ
  const cz = () => Math.max(0.5, Math.min(1, W / 1000)), cscale = () => A.SIZE.normal * cz() * dpr;
  async function open(no) {
    const my = ++tok; ui.no = no; set = null; mob = null; crowd = []; const t = performance.now(), s = await A.load('zone' + no, { scale: cscale() }); if (my !== tok) return; bake = performance.now() - t; cset = s; set = new A.MobSet('zone' + no, 2.4);
    const names = set.names.filter(n => A.DEFS[n]); if (!names.includes(ui.name)) ui.name = names[names.length - 1]; pick(ui.name); spawn();
  }
  function pick(n) {
    ui.name = n; mob = set.make(n, { elite: ui.elite ? true : undefined }); loop = null; mob.on('hit', e => { hitFx.push(0); msg = e.n > 1 ? `โดน (${e.i + 1}/${e.n})` : 'โดน'; }).on('dead', () => { msg = 'ตายแล้ว จะเกิดใหม่'; const m = mob; setTimeout(() => { if (mob === m) pick(n); }, 700); }); mob.status([...ui.stats]).hp(ui.hp); aim(); msg = ''; draw_ui();
  }
  const aim = () => mob.face(DIRS[ui.dir][1]);
  function act(c, label) { msg = label || ''; if (c === 'idle' || c === 'walk') mob.stop().play(c); else if (c === 'hurt' || c === 'die') mob.play(c); else mob.play('windup', { skill: c }); draw_ui(); }
  function draw_ui() {
    $('t-one').setAttribute('aria-selected', ui.tab === 'one'); $('t-crowd').setAttribute('aria-selected', ui.tab === 'crowd'); $('one').hidden = ui.tab !== 'one'; $('crowd').hidden = ui.tab !== 'crowd'; if (!set || !mob) return;
    btn('mobs', set.names.filter(n => A.DEFS[n]).map(n => [n, n === ui.name, () => pick(n)]));
    const d = mob.data; $('hpbox').hidden = d.kind !== 'miniboss'; const sk = d.skills.map(s => { const m = A.move(mob.D, d, s.key); return [m.tele ? `${s.name} (เตือน ${s.tele} วิ)` : s.name, null, () => act(s.key, m.tele ? `${s.name}: ง้าง ${s.tele} วิ` : s.name)]; });
    btn('moves', [['พัก', mob.base === 'idle', () => act('idle')], ['เดิน', mob.base === 'walk', () => act('walk')], ['ตีปกติ', null, () => act('melee', 'ตีปกติ')], ...sk, ['เจ็บ', null, () => act('hurt')], ['ตาย', null, () => act('die')]]);
    btn('dirs', [...DIRS.map(([t], i) => [t, !ui.spin && ui.dir === i, () => { ui.spin = false; ui.dir = i; aim(); draw_ui(); }]), ['วนทุกทิศ', ui.spin, () => { ui.spin = !ui.spin; draw_ui(); }]]);
    btn('stats', [...STAT.map(s => [s, ui.stats.has(s), () => { ui.stats.has(s) ? ui.stats.delete(s) : ui.stats.add(s); mob.status([...ui.stats]); draw_ui(); }]), ...(d.kind === 'normal' ? [['แบบอีลิท', ui.elite, () => { ui.elite = !ui.elite; pick(ui.name); }]] : [])]);
  }
  function spawn() {
    crowd = []; if (!cset) return; const by = k => set.names.filter(n => A.DEFS[n] && A.DATA.find(x => x.name === n).kind === k), N = by('normal'), add = n => { const a = Math.random() * 7, m = cset.make(n); m.x = Math.random() * 900 - 450; m.y = Math.random() * 1000 - 500; m.a = a; m.cd = Math.random() * 5; m.play('walk').face(a); if (ui.cstat && Math.random() < 0.5) m.status([STAT[Math.floor(Math.random() * 5)]]); m.on('dead', () => { crowd[crowd.indexOf(m)] = Object.assign(add(n), {}); crowd.pop(); }); crowd.push(m); return m; };
    if (ui.big) { for (let i = 0; i < 4; i++) for (const n of by('elite')) add(n); by('miniboss').forEach(add); } while (crowd.length < 40 && N.length) add(N[crowd.length % N.length]);
  }
  function floor(z, ox, oy) {
    const [a, b, c] = FLOOR[ui.no]; g.fillStyle = a; g.fillRect(0, 0, W, H); g.fillStyle = b; g.beginPath();
    // แต้มพื้นรองเป็นหย่อม ให้เห็นว่ามอนไม่กลืนทั้งสองสี
    for (let i = 0; i < 9; i++) { const x = ox + (((i * 311) % 1300) - 650) * z, y = oy + (((i * 197) % 700) - 400) * z, w = (90 + (i * 53) % 90) * z; g.moveTo(x + w, y); g.ellipse(x, y, w, w * 0.42, 0, 0, 7); g.moveTo(x + w * 1.5, y + w * 0.2); g.ellipse(x + w * 0.8, y + w * 0.2, w * 0.7, w * 0.3, 0, 0, 7); } g.fill();
    g.strokeStyle = c; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 30; i++) { const x = (i * 197.3) % (W + 40), y = (i * 131.7) % (H + 20); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - 4, x + 13, y - 1); } g.stroke();
  }
  function frame(now) {
    requestAnimationFrame(frame); const raw = last ? (now - last) / 1000 : 0, dt = Math.min(0.05, raw); last = now; if (!W || !cset) return; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const t0 = performance.now();
    if (ui.tab === 'one' && mob) {
      const box = mob.h * 1.85 + 60, z = Math.min(2.6, Math.min(H / box, W / (mob.D.w * mob.size * 4.2))), y = H * 0.5 + mob.h * 0.5 * z; floor(z, W / 2, y);
      if (ui.spin) mob.face(now / 900 % 6.283); mob.update(dt * ui.slow); hitFx = hitFx.map(v => v + dt).filter(v => v < 0.35); for (const v of hitFx) { g.strokeStyle = `rgba(255,255,255,${1 - v / 0.35})`; g.lineWidth = 5; g.beginPath(); const r = (mob.r + 160 * v) * z; g.ellipse(W / 2, y, r, r / 2, 0, 0, 7); g.stroke(); }
      mob.draw(g, W / 2, y, z);
    } else {
      const z = cz(), ox = W / 2, oy = H / 2 + 20, lx = W / 2 / z, ly = H / z; floor(z, ox, oy);
      for (const m of crowd) { if (!m.busy) { m.x += Math.cos(m.a) * 60 * dt; m.y += Math.sin(m.a) * 60 * dt; if (Math.abs(m.x) > lx || Math.abs(m.y) > ly) { m.a = Math.atan2(-m.y + Math.random() * 300 - 150, -m.x + Math.random() * 300 - 150); m.x = Math.max(-lx, Math.min(lx, m.x)); m.y = Math.max(-ly, Math.min(ly, m.y)); m.face(m.a); } m.cd -= dt; if (ui.fight && m.cd < 0) { m.cd = 2 + Math.random() * 5; const k = m.data.skills.filter(s => s.tele), r = Math.random(); if (r < 0.1) m.play('hurt'); else if (r < 0.16 && m.kind === 'normal') m.play('die'); else m.play('windup', { skill: r < 0.6 || !k.length ? 'melee' : k[Math.floor(Math.random() * k.length)].key }); } } m.update(dt); }
      crowd.sort((a, b) => a.y - b.y); for (const m of crowd) m.draw(g, ox + m.x * z, oy + m.y * 0.5 * z, z);
    }
    perf.cost += performance.now() - t0; perf.t += raw; perf.n++; if (perf.t > 0.5) { perf.fps = perf.n / perf.t; perf.ms = perf.cost / perf.n; perf.n = perf.t = perf.cost = 0; info(); slowN = ui.tab === 'crowd' && perf.fps < 27 ? slowN + 1 : 0; if (slowN > 3 && dpr > 1) { cap = Math.max(1, dpr - 0.5); slowN = -2; size(); open(ui.no); } } else if (ui.tab === 'one') info();
  }
  function info() {
    const d = mob && mob.data, text = ui.tab === 'one' ? (d ? `${d.name} · ${KIND[d.kind]} · ${d.role} · ${d.element === 'ไม่มีธาตุ' ? '' : 'ธาตุ'}${d.element}${msg ? ' · ' + msg : ''}` : '') : `${crowd.length} ตัว · ${Math.round(perf.fps)} fps${cap < 2 ? ' (ลดความละเอียดให้เครื่องนี้แล้ว)' : ''} · คิดและวาดเฟรมละ ${perf.ms.toFixed(1)} ms · อบภาพตอนเข้าโซน ${(bake / 1000).toFixed(2)} วิ`; if ($('info').textContent !== text) $('info').textContent = text;
  }
  const size = () => { dpr = Math.min(cap, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  const ro = new ResizeObserver(size); ro.observe(cv); size();
  $('dungeon').innerHTML = has.map(d => `<option value="${d.no}">โซน ${d.no} ${d.name}</option>`).join(''); $('dungeon').onchange = e => open(Number(e.target.value));
  $('t-one').onclick = () => { ui.tab = 'one'; draw_ui(); }; $('t-crowd').onclick = () => { ui.tab = 'crowd'; draw_ui(); info(); };
  $('slow').oninput = e => { ui.slow = Number(e.target.value); $('slowv').textContent = ui.slow === 1 ? 'ปกติ' : `ช้า ${ui.slow} เท่า`; };
  $('hp').oninput = e => { ui.hp = Number(e.target.value); $('hpv').textContent = Math.round(ui.hp * 100) + '%'; if (mob) mob.hp(ui.hp); };
  for (const [id, k] of [['c-fight', 'fight'], ['c-stat', 'cstat'], ['c-big', 'big']]) $(id).onclick = () => { ui[k] = !ui[k]; $(id).setAttribute('aria-pressed', ui[k]); if (k !== 'fight') spawn(); };
  cv.onclick = () => { if (ui.tab === 'one' && mob) act('melee', 'ตีปกติ'); };
  window.__demo = { get mob() { return mob; }, get crowd() { return crowd; }, get set() { return cset; }, get dpr() { return dpr; }, perf, get bake() { return bake; } };
  open(ui.no); requestAnimationFrame(frame); draw_ui();
}
