// demo.js — มินเนียนกับมอน 30 ตัว ใช้กติกาตัวเดียวกับเกม (AldriaMinions.game) บนเกมจำลองเล็กๆ ข้างล่าง
{
  const A = AldriaMobs, M = AldriaMinions, MI = M.game, H = AldriaHeroes, $ = id => document.getElementById(id), { cos, sin, hypot, atan2, min, max, random } = Math, TAU = Math.PI * 2;
  const cv = $('stage'), g = cv.getContext('2d'), vv = $('view'), vg = vv.getContext('2d'), FLOOR = [0, ['#c49a5a', '#b88c4d'], ['#7d8a72', '#718066'], ['#a5794c', '#976c42'], ['#94664f', '#875b46'], ['#6d6787', '#625c7a'], ['#6a4d55', '#5e434b'], ['#4b4c86', '#434478']];
  const DUR = { 'ไวเวิร์นคู่ใจ': 40, 'เรียกวิญญาณ': 22, 'ภูตตะเกียง': 80, 'จันทร์พันดาบ': 16, 'ดาบเวทลอย': 20, 'ปักคบเพลิง': 20 }, GEMS = Object.keys(MI.KIND).filter(n => n !== 'หมาป่าเงา'), START = ['ไวเวิร์นคู่ใจ', 'ภูตตะเกียง', 'เรียกหมาป่า', 'เหยี่ยวโฉบล่า', 'ดาบเวทลอย', 'สร้างหุ่นรบ'];      // 1+1+2+1+4+1 = 10 ตัว
  const ui = { sin: 'โทสะ', no: 1, on: new Set(START), pick: 'เรียกหมาป่า', move: 'walk' }, card = n => ({ name: n, element: '-', data: 1, ctx: { shape: n === 'กับดักระเบิด' ? 'circle_m' : 'circle_s' }, desc: n === 'กับดักระเบิด' ? 'มีได้ 3 อัน' : '' }), CARD = {}, gem = n => CARD[n] || (CARD[n] = card(n));
  let W = null, set = null, hero = null, dpr = 1, cw = 0, ch = 0, vw = 0, S = 1, last = 0, toks = 0, view = null;

  // ---- เกมจำลอง: เท่าที่กติกามินเนียนเรียกใช้
  const foes = f => W.ents.filter(e => !e.dead && (!f || f(e))), later = [], G = {
    walk: (W, e, dx, dz) => { e.x += dx; e.z += dz; }, freeSpot: (W, x, z) => ({ x, z }), sees: () => true, rxOf: () => [], sfx() {}, floatText() {}, burst() {}, gemVfx() {}, later: (W, t, f) => later.push([W.t + t, f]), inCircle: (e, x, z, r) => hypot(e.x - x, e.z - z) <= r + e.r,
    enemiesIn: (W, f) => foes(f), nearestEnemy: (W, x, z, r, f) => { let b = null, m = r; for (const e of foes(f)) { const d = hypot(e.x - x, e.z - z) - e.r; if (d < m) { m = d; b = e; } } return b; },
    hitEnemy: (W, e, d) => { if (e.dead) return; e.hp -= d; if (e.hp <= 0) { e.dead = true; e.m.play('die'); e.gone = 1.4; } else e.m.play('hurt'); }, useGem: (W, p, g, t, d) => { W.boom.push({ x: t.x, z: t.z, t: 0, r: M.field.CFG.BLAST[g.ctx.shape], c: g.name === 'กับดักน้ำแข็ง' ? '#9fe0ff' : g.name === 'กับดักเถาวัลย์' ? '#8fd06a' : '#ffb04a' }); for (const e of foes(e => G.inCircle(e, t.x, t.z, M.field.CFG.BLAST[g.ctx.shape]))) { G.hitEnemy(W, e, d); e.stop = 2; } },
  };
  function spawn(first) { const d = set.names.filter(n => A.DEFS[n] && A.DATA.find(x => x.name === n).kind === ((W.n || 0) % 8 === 7 ? 'elite' : 'normal')), a = random() * TAU, r = first ? 170 + random() * 330 : 480 + random() * 120, m = set.make(d[(W.n = (W.n || 0) + 1) % d.length]), p = W.player; return { m, team: 'm', x: p.x + cos(a) * r, z: p.z + sin(a) * r, r: 26 * (m.size || 1), h: 90, hp: 100, maxHp: 100, sp: 50 + random() * 40, cd: random() * 2, st: {}, tg: p, tgT: 0 }; }
  function world() { const frac = {}; for (const n of GEMS) frac[n] = 0.11; W = { t: 0, safe: false, player: { x: 0, z: 0, dir: 0.6, r: 22, h: 120, hp: 1e6, maxHp: 1e6, dps: 170, st: { frac, dpsPack: 0 }, packShare: {}, pl: { sin: ui.sin }, skills: [], num: { kit: {} }, iframe: 0, busy: 1 }, ents: [], helpers: [], allies: [], boom: [], pl: { sin: ui.sin }, go: 0 }; for (let i = 0; i < 30; i++) W.ents.push(spawn(true)); for (const n of ui.on) MI.summon(G, W, W.player, gem(n)); }
  async function open(no) { const my = ++toks; $('info').textContent = 'กำลังวาดมอน'; const s = await A.load(no, { scale: 1.2 * S * dpr }); if (my !== toks) return; ui.no = no; set = s; world(); buttons(); }
  function dress() { hero = new H.Hero({ sin: ui.sin, weapon: 'ดาบใหญ่' }); hero.play('idle'); if (W) { W.pl.sin = W.player.pl.sin = ui.sin; for (const h of W.helpers) for (const b of h.bodies) b.m = null; for (const t of W.mtraps || []) t.b.m = null; } look(); }

  // ---- ก้าวของโลก
  function step(dt) {
    W.t += dt; W.frameDt = dt; const p = W.player; for (let i = later.length; i--;) if (later[i][0] <= W.t) later.splice(i, 1)[0][1]();
    const want = (W.t * 0.22) % TAU, moving = W.t % 9 > 5; if (moving) { p.x += cos(want) * 120 * dt; p.z += sin(want) * 120 * dt; p.dir = want; } W.moving = moving;
    for (const h of W.helpers) if (h.until - W.t < 0.3) MI.summon(G, W, p, h.gem);
    for (const e of W.ents) {
      e.m.update(dt); if (e.dead) { e.gone -= dt; continue; } e.tgT -= dt; const t = e.tg && !e.tg.dead && e.tgT > 0 ? e.tg : p, d = hypot(t.x - e.x, t.z - e.z), a = atan2(t.z - e.z, t.x - e.x); e.m.face(a); if (e.stop > 0) { e.stop -= dt; e.m.play('idle'); continue; }
      if (d > t.r + e.r + 60) { e.m.play('walk'); e.x += cos(a) * e.sp * dt; e.z += sin(a) * e.sp * dt; } else { e.m.play('idle'); if ((e.cd -= dt) <= 0) { e.cd = 2 + random(); e.m.play('windup', { skill: 'melee' }); if (t.doll) t.hp = max(1, t.hp - t.maxHp * 0.02); } }
      for (const q of W.ents) if (q !== e && !q.dead) { const x = e.x - q.x, z = e.z - q.z, l = hypot(x, z), r = (e.r + q.r) * 1.55; if (l < r && l > 0) { e.x += x / l * (r - l) * 0.4; e.z += z / l * (r - l) * 0.4; } }
    }
    W.ents = W.ents.map(e => (e.dead && e.gone <= 0) || hypot(e.x - p.x, e.z - p.z) > 800 ? spawn() : e); MI.update(G, W, dt); W.allies = W.allies.filter(a => !a.dead); for (const b of W.boom) b.t += dt; W.boom = W.boom.filter(b => b.t < 0.4); hero.face(p.dir); hero.play(moving ? 'run' : 'idle'); hero.update(dt);
  }
  function ground(c, w, h, x0, y0, s) { const [a, b] = FLOOR[ui.no]; c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; const q = 170 * s, u = q / 2; for (let j = Math.floor(-y0 / (u / 2)) - 1; j * u / 2 < h - y0 + u; j++) for (let i = Math.floor(-x0 / q) - 1; i * q < w - x0 + q; i++) { if (j % 2) continue; const x = x0 + i * q + (j / 2 % 2 ? u : 0), y = y0 + j * u / 2; c.beginPath(); c.moveTo(x, y - u / 2); c.lineTo(x + u, y); c.lineTo(x, y + u / 2); c.lineTo(x - u, y); c.fill(); } }
  function paint() {
    const p = W.player, x0 = cw / 2 - p.x * S, y0 = ch * 0.56 - p.z * 0.5 * S; g.setTransform(dpr, 0, 0, dpr, 0, 0); ground(g, cw, ch, x0, y0, S); const L = []; MI.actors(G, W, L, S * dpr); L.push({ x: p.x, y: p.z, draw: (c, x, y, s) => { c.fillStyle = 'rgba(25,12,30,.32)'; c.beginPath(); c.ellipse(x, y, 30 * s, 14 * s, 0, 0, TAU); c.fill(); hero.draw(c, x, y, s); } }); for (const e of W.ents) L.push({ x: e.x, y: e.z, draw: (c, x, y, s) => e.m.draw(c, x, y, s) });
    for (const b of W.boom) { const k = b.t / 0.4; g.globalAlpha = 1 - k; g.fillStyle = b.c; g.beginPath(); g.ellipse(x0 + b.x * S, y0 + b.z * S * 0.5, b.r * S * (0.4 + k * 0.6), b.r * S * 0.5 * (0.4 + k * 0.6), 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
    L.sort((a, b) => a.y - b.y); for (const q of L) q.draw(g, x0 + q.x * S, y0 + q.y * 0.5 * S, S);
    const n = W.helpers.reduce((a, h) => a + h.bodies.length, 0) + (W.envy ? W.envy.bodies.length : 0), t = `มินเนียน ${n} ตัว มอน ${foes().length} ตัว กับดักรออยู่ ${MI.waiting(W)} อัน`; if ($('info').textContent !== t) $('info').textContent = t;
  }

  // ---- ดูทีละท่า: หน้าสองทิศ หลังสองทิศ
  async function look() { const n = ui.pick, st = await M.load(n, { color: ui.sin, scale: 1.7 * dpr, hero: { sin: ui.sin, weapon: 'ดาบใหญ่' } }); if (n !== ui.pick) return; view = [0.7, 2.4, -2.4, -0.7].map(a => { const m = st.make(); m.a = a; m.born = ui.move === 'born' ? 0 : 9; return m; }); again(); }
  function again() { if (view) for (const m of view) { if (m.D && m.D.blade) m.aim = ui.move === 'attack' ? atan2(sin(m.a) * 0.5, cos(m.a)) : null; if (m.dead) { look(); return; } m.face(m.a); m.play(ui.move === 'attack' ? 'windup' : ui.move, { dur: 0.5 }); } }
  let loopT = 0; function paintView(dt) { vg.setTransform(dpr, 0, 0, dpr, 0, 0); ground(vg, vw, 300, 0, 0, 1); if (!view) return; loopT += dt; if (loopT > 1.7) { loopT = 0; again(); } const k = min(1.25, vw / 620); view.forEach((m, i) => { m.update(dt); m.draw(vg, vw * (i + 0.5) / 4, 252, k); vg.lineWidth = 4; vg.lineJoin = 'round'; vg.strokeStyle = '#fff3d6'; vg.fillStyle = '#21161f'; vg.font = '600 14px Kanit,"Noto Sans Thai",sans-serif'; vg.textAlign = 'center'; for (const f of ['strokeText', 'fillText']) vg[f](['หน้า ขวา', 'หน้า ซ้าย', 'หลัง ซ้าย', 'หลัง ขวา'][i], vw * (i + 0.5) / 4, 288); }); }

  const row = (id, L) => { $(id).replaceChildren(...L.map(([t, on, f, c]) => { const b = document.createElement('button'); b.type = 'button'; if (c) { const i = document.createElement('i'); i.className = 'sw'; i.style.background = c; b.append(i); } b.append(t); if (on !== null) b.setAttribute('aria-pressed', on); b.onclick = () => { f(); buttons(); }; return b; })); };
  function buttons() {
    row('sins', Object.keys(H.SINS).map(s => [s, s === ui.sin, () => { ui.sin = s; dress(); }, H.SINS[s].color]));
    row('gems', GEMS.map(n => [n, ui.on.has(n), () => { if (ui.on.delete(n)) { const h = W.helpers.find(h => h.name === n); if (h) h.until = 0; } else { ui.on.add(n); MI.summon(G, W, W.player, gem(n)); } }]));
    row('traps', [...M.TRAPS.map(n => ['วาง' + n, null, () => { const a = random() * TAU, p = W.player; MI.place(G, W, p, gem(n), { x: p.x + cos(a) * 150, z: p.z + sin(a) * 150 }, 60); }]), ['จุดระเบิดกับดัก', null, () => MI.detonate(G, W, W.player, { name: 'จุดระเบิดกับดัก' })], ['สลับร่างหุ่น', null, () => MI.swap(G, W, W.player)]]);
    row('pick', M.GEMS.concat(M.TRAPS).map(n => [n, n === ui.pick, () => { ui.pick = n; view = null; look(); }])); row('moves', [['เกิด', 'born'], ['ยืน', 'idle'], ['ตาม', 'walk'], ['ตี', 'attack'], ['เจ็บ', 'hurt'], ['หาย', 'die']].map(([t, k]) => [t, k === ui.move, () => { ui.move = k; loopT = 0; look(); }]));
  }
  function size() { dpr = min(2, devicePixelRatio || 1); cw = cv.clientWidth; ch = cv.clientHeight; vw = vv.clientWidth; for (const [c, w, h] of [[cv, cw, ch], [vv, vw, 300]]) { c.width = w * dpr; c.height = h * dpr; } S = max(0.5, min(0.95, cw / 1150)); }
  function frame(now) { requestAnimationFrame(frame); const dt = min(0.05, (now - last) / 1000 || 0.016); last = now; if (W && hero) { step(dt); paint(); } paintView(dt); }
  addEventListener('resize', size); size(); for (const d of A.DUNGEONS) { const o = document.createElement('option'); o.value = d.no; o.textContent = d.no + ' ' + (d.name || ''); $('dun').append(o); } $('dun').onchange = () => open(+$('dun').value); buttons(); dress(); open(1); requestAnimationFrame(frame); globalThis.DEMO = { ui, get W() { return W; }, step: n => { for (let i = 0; i < n; i++) step(1 / 60); paint(); } };
}
