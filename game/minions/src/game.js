// game.js — มินเนียนในเกมจริง: เดินบนแมพ อ้อมกำแพง เลือกเป้า ตีจากตัวเอง   เกมเรียกจาก G.summon G.updateHelpers (52_player.js)
// และ actors() ใน 58_draw.js   ส่วนคิดไม่แตะ DOM ภาพสร้างตอนวาดครั้งแรก
// ดาเมจ: ส่วนแบ่งของเจมต่อวินาทีเท่าเดิมทุกหยด ทยอยสะสมไว้ในแต่ละตัวระหว่างสู้ แล้วปล่อยออกตอนตัวนั้นตีโดน เวลาเดินจึงไม่ทำให้เบาลง
(function (root) {
  const M = root.AldriaMinions, FD = M.field, TAU = Math.PI * 2, { cos, sin, hypot, atan2, min, max } = Math;
  // n ตัว  every วินาทีต่อการตีของหนึ่งตัว  how: bite วิ่งกัด, shoot ยิง, near เข้าใกล้แล้วยิง, swoop โฉบ, blade ดาบพุ่ง, still ปักอยู่กับที่, doll หุ่น
  const KIND = {
    'ไวเวิร์นคู่ใจ': { n: 1, every: 1.2, how: 'shoot', r: 84, col: '#ff8a2e', y: 74, big: 1.5 }, 'เรียกวิญญาณ': { n: 6, every: 1.8, how: 'shoot', r: 104, orbit: 0.55, col: '#b58cff', y: 52 },
    'ภูตตะเกียง': { n: 1, every: 1, how: 'near', r: 72, keep: 130, speed: 250, col: '#ffb04a', y: 46 }, 'เรียกหมาป่า': { n: 2, every: 1, how: 'bite', r: 78, speed: 350 }, 'หมาป่าเงา': { n: 2, every: 0.9, how: 'bite', r: 92, speed: 370, mute: true },
    'เหยี่ยวโฉบล่า': { n: 1, every: 1.5, how: 'swoop', r: 96, orbit: 1.5 }, 'จันทร์พันดาบ': { n: 6, every: 3, how: 'blade', r: 74, orbit: -1.3 }, 'ดาบเวทลอย': { n: 4, every: 1.4, how: 'blade', r: 104, orbit: 0.9 },
    'สร้างหุ่นรบ': { n: 1, every: 1, how: 'doll', r: 96, speed: 215 }, 'ปักคบเพลิง': { n: 3, every: 1.3, how: 'still', r: 110, col: '#ff8a2e', y: 62 },
  };
  const NEAR = 490, FAR = 640, ENVY = 'ริษยา', canDraw = () => typeof document !== 'undefined' && !!(root.document && root.document.createElement('canvas').getContext('2d'));
  const D = (a, b) => hypot(a.x - b.x, a.z - b.z), alive = e => e && !e.dead && !e.hidden;
  let G = null, drawOk = null;

  // ------------------------------------------------------------ เรียกออกมา
  function group(W, p, g, name) {
    const K = KIND[name], h = { gem: g, name, K, until: g && g.duration_s ? W.t + g.duration_s : Infinity, bodies: [], rxT: 0, born: W.t };
    for (let i = 0; i < K.n; i++) { const slot = i / K.n * TAU, a = p.dir + Math.PI * 0.75 + slot, q = K.how === 'bite' || K.how === 'doll' || K.how === 'still' ? G.freeSpot(W, p.x + cos(a) * K.r, p.z + sin(a) * K.r, 18, p) : { x: p.x + cos(a) * K.r, z: p.z + sin(a) * K.r }; h.bodies.push({ i, slot, x: q.x, z: q.z, r: 18, dir: p.dir, t: 0.35 + i * K.every / K.n, bank: 0, wait: -i * 0.09, seek: 0, mv: 0 }); }
    if (K.how === 'doll') { const b = h.bodies[0]; h.ally = { id: 'doll' + W.t.toFixed(3), ally: true, doll: true, team: 'p', gem: g, x: b.x, z: b.z, r: 24, h: 118, face: 1, dir: p.dir, hp: p.maxHp, maxHp: p.maxHp, life: 1e9, full: 1e9, iframe: 0.5, born: W.t, st: {}, flash: 0, rush: { t: Infinity } }; W.allies.push(h.ally); }      // rush: ร่างแยกใน 55_allies.js ไม่ขยับตัวที่ติดธงนี้ หุ่นจึงเดินเอง
    return h;
  }
  const dismiss = (W, h) => { if (!h) return; for (const b of h.bodies) { (W.mgone = W.mgone || []).push(b); b.out = 0; b.name = h.name; if (b.m) b.m.play('die'); } if (h.ally) h.ally.dead = true, h.ally.deadT = 0; };
  function summon(g_, W, p, g) { G = g_; if (!KIND[g.name]) return; const was = W.helpers.find(h => h.gem === g);
    if (was && was.until > W.t && !was.ally) { was.until = g.duration_s ? W.t + g.duration_s : Infinity; for (const b of was.bodies) act(b, 'born'); G.sfx('summon'); return; }      // เรียกซ้ำ: ตัวเดิมอยู่ต่อ ไม่หายแล้วเกิดใหม่
    dismiss(W, W.helpers.find(h => h.gem === g)); W.helpers = W.helpers.filter(h => h.gem !== g); W.helpers.push(group(W, p, g, g.name)); G.sfx('summon'); }

  // ------------------------------------------------------------ ดาเมจ
  const shareOf = (p, g) => p.dps * (p.st.frac[g.name] || 0);
  function strike(W, h, b, e, dmg) {
    if (h.K.mute || dmg <= 0 || !alive(e)) return; const p = W.player, g = h.gem, rx = W.t >= h.rxT ? G.rxOf(p, g)[0] : null, o = { el: g.element, rx, gem: g.name }; if (rx) h.rxT = W.t + 1;
    G.hitEnemy(W, e, dmg, o); const one = shareOf(p, g), more = min(one, ((p.packShare[g.name] || 0) * p.st.dpsPack - one) / 3) / max(1e-9, one) * dmg;      // หน้าวางแผนคิดว่ากับฝูงแรงกว่า ส่วนเกินลงตัวข้างๆ
    if (more > 0) for (const q of G.enemiesIn(W, q => q !== e && G.inCircle(q, e.x, e.z, 150)).slice(0, 3)) G.hitEnemy(W, q, more, Object.assign({}, o, { rx: null, noCrit: true }));
  }
  const spend = b => { const d = b.bank; b.bank = 0; return d; };
  function shoot(W, h, b, e) { const d = spend(b), T = max(0.1, min(0.5, D(b, e) / 680)); (W.mshots = W.mshots || []).push({ x: b.x, z: b.z, y: h.K.y, e, tx: e.x, tz: e.z, ty: e.h * 0.5, t: 0, T, col: h.K.col, big: h.K.big || 1 }); G.later(W, T, () => { if (W.over) return; const q = alive(e) ? e : G.nearestEnemy(W, e.x, e.z, 160); if (q) strike(W, h, b, q, d); else b.bank += d; }); }

  // ------------------------------------------------------------ เดิน: ตรงไปถ้าเห็น ไม่เห็นก็อ้อมกำแพงกลับหาผู้เล่น
  function walk(W, b, x, z, speed, dt, stop) {
    const dx = x - b.x, dz = z - b.z, d = hypot(dx, dz); if (d <= stop) return false; let ux = dx / d, uz = dz / d; const A = root.AldriaMaps;
    if (W.map && !G.sees(W, b.x, b.z, x, z) && W.field && A) { const f = A.flowDir(W.map, W.field, b.x, b.z); if (f) { ux = f.x; uz = f.y; } }
    const s = min(d - stop * 0.5, speed * dt), x0 = b.x, z0 = b.z; G.walk(W, b, ux * s, uz * s, 16); b.dir = atan2(uz, ux); const went = hypot(b.x - x0, b.z - z0); b.stuck = went < s * 0.25 ? (b.stuck || 0) + dt : 0; return true;
  }
  const glide = (b, x, z, k) => { b.x += (x - b.x) * k; b.z += (z - b.z) * k; };
  function pick(W, h, b, p, dt) {
    if (alive(b.tgt) && b.tgt.los !== false && D(b.tgt, p) - b.tgt.r < NEAR + 60 && (b.seek -= dt) > 0) return b.tgt; b.seek = 1;
    const from = h.K.how === 'swoop' || h.K.how === 'blade' || h.K.how === 'shoot' ? p : b, ok = e => D(e, p) - e.r < NEAR; return (b.tgt = G.nearestEnemy(W, from.x, from.z, NEAR + 200, e => ok(e) && !(h.K.how === 'bite' && h.bodies.some(q => q !== b && q.tgt === e && !e.heavy))) || G.nearestEnemy(W, from.x, from.z, NEAR + 200, ok));
  }
  const act = (b, clip, o) => { if (b.m) b.m.play(clip, o); };

  function moveGround(W, h, b, p, e, dt) {
    const K = h.K, home = p.dir + Math.PI + (b.slot - (h.bodies.length - 1) / h.bodies.length * Math.PI) * 0.62, far = D(b, p);
    if (far > FAR || b.stuck > 1.2) { const q = G.freeSpot(W, p.x + cos(home) * 60, p.z + sin(home) * 60, 18, p); b.x = q.x; b.z = q.z; b.stuck = 0; b.tgt = null; act(b, 'born'); return; }      // หลงหรือติด: โผล่ใหม่ข้างตัว
    if (b.hold > 0) { b.hold -= dt; if (e) b.dir = atan2(e.z - b.z, e.x - b.x); b.mv = 0; return; }
    if (e && !(K.mute && !(p.busy > 0) && !b.on)) {
      b.on = true; const reach = e.r + (K.how === 'doll' ? 46 : 34), d = D(b, e); if (d > reach) { const a = atan2(b.z - e.z, b.x - e.x) + (b.i ? 0.5 : -0.5) * min(1, d / 200); b.mv = walk(W, b, d > reach + 40 && G.sees(W, b.x, b.z, e.x, e.z) ? e.x + cos(a) * reach * 0.9 : e.x, d > reach + 40 && G.sees(W, b.x, b.z, e.x, e.z) ? e.z + sin(a) * reach * 0.9 : e.z, K.speed, dt, 8) ? K.speed : 0; return; }
      b.mv = 0; b.dir = atan2(e.z - b.z, e.x - b.x); if (b.t <= 0) { b.t = K.every; b.hold = 0.42; act(b, 'windup', { dur: 0.2 }); const dmg = spend(b); G.later(W, 0.2, () => { if (W.over) return; const q = alive(e) ? e : G.nearestEnemy(W, b.x, b.z, 90); if (q) strike(W, h, b, q, dmg); else b.bank += dmg; }); } return;
    }
    b.on = false; const gx = p.x + cos(home) * K.r, gz = p.z + sin(home) * K.r, go = D(b, { x: gx, z: gz }); if (go > (b.mv ? 16 : 56)) b.mv = walk(W, b, gx, gz, go > 160 ? K.speed * 1.15 : K.speed * max(0.55, go / 160), dt, 14) ? K.speed : 0; else { b.mv = 0; b.dir = p.dir; }
  }
  function moveOne(W, h, b, p, e, dt) {
    const K = h.K, a = b.slot + (W.t - h.born) * (K.orbit || 0);
    if (K.how === 'bite' || K.how === 'doll') return moveGround(W, h, b, p, e, dt);
    if (K.how === 'still') {
      if (D(b, p) > 400) { if (!b.leave) { b.leave = 0.45; act(b, 'die'); } if ((b.leave -= dt) <= 0) { const q = G.freeSpot(W, p.x + cos(b.slot + p.dir) * K.r, p.z + sin(b.slot + p.dir) * K.r, 18, p); b.x = q.x; b.z = q.z; b.leave = 0; b.tgt = null; act(b, 'born'); } return; }      // ผู้เล่นไปไกล: ถอนแล้วปักใหม่ใกล้ตัว
      b.leave = 0; if (e && b.t <= 0 && G.sees(W, b.x, b.z, e.x, e.z)) { b.t = K.every; b.dir = atan2(e.z - b.z, e.x - b.x); act(b, 'attack'); shoot(W, h, b, e); } else if (!e) b.dir = p.dir; return;
    }
    if (K.how === 'shoot') { const side = K.orbit ? a : p.dir + 2.5; glide(b, p.x + cos(side) * K.r, p.z + sin(side) * K.r * (K.orbit ? 0.9 : 1), min(1, dt * 6)); b.dir = e ? atan2(e.z - b.z, e.x - b.x) : p.dir; if (e && b.t <= 0) { b.t = K.every; act(b, 'attack'); shoot(W, h, b, e); } return; }
    if (K.how === 'near') { if (e) { const c = atan2(p.z - e.z, p.x - e.x) + 0.7, q = e.r + K.keep; glide(b, e.x + cos(c) * q, e.z + sin(c) * q, min(1, dt * 3)); b.dir = atan2(e.z - b.z, e.x - b.x); if (b.t <= 0) { b.t = K.every; act(b, 'attack'); shoot(W, h, b, e); } } else { glide(b, p.x + cos(p.dir - 2.4) * K.r, p.z + sin(p.dir - 2.4) * K.r, min(1, dt * 5)); b.dir = p.dir; } return; }
    // เหยี่ยวกับดาบ: วนรอบตัว พุ่งไปโดนแล้วกลับ
    const hx = p.x + cos(a) * K.r, hz = p.z + sin(a) * K.r, IN = K.how === 'swoop' ? 0.26 : 0.16, OUT = K.how === 'swoop' ? 0.4 : 0.26;
    if (b.dash) {
      const q = b.dash; q.t += dt; if (alive(q.e)) { q.x = q.e.x; q.z = q.e.z; }
      if (q.t < IN) { const k = (q.t / IN) ** 1.6; b.x = q.x0 + (q.x - q.x0) * k; b.z = q.z0 + (q.z - q.z0) * k; b.low = k; b.dir = atan2(q.z - q.z0, q.x - q.x0); }
      else { if (!q.done) { q.done = true; const t = alive(q.e) ? q.e : G.nearestEnemy(W, q.x, q.z, 110); if (t) strike(W, h, b, t, q.dmg); else b.bank += q.dmg; } const k = min(1, (q.t - IN) / OUT), s = k * k * (3 - 2 * k); b.x = q.x + (hx - q.x) * s; b.z = q.z + (hz - q.z) * s; b.low = 1 - s; if (k > 0.35) b.dir = K.how === 'swoop' ? atan2(hz - q.z, hx - q.x) : b.dir; if (k >= 1) b.dash = null; } return;
    }
    glide(b, hx, hz, min(1, dt * 9)); b.low = 0; b.dir = K.how === 'swoop' ? (e ? atan2(e.z - b.z, e.x - b.x) : a + Math.PI / 2) : p.dir; if (K.how === 'swoop' && !e) b.dir = a + Math.PI / 2;
    if (e && b.t <= 0) { b.t = K.every; act(b, 'windup', { dur: IN }); b.dash = { e, t: 0, x0: b.x, z0: b.z, x: e.x, z: e.z, dmg: spend(b) }; }
  }

  // ------------------------------------------------------------ ทุกก้าวของเกม
  function runGroup(W, h, p, dt) {
    const K = h.K, n = h.bodies.length, per = K.mute ? 0 : shareOf(p, h.gem) / n;
    for (const b of h.bodies) {
      if (b.wait < 0) { b.wait += dt; continue; } b.t -= dt; const e = W.safe || p.dead ? null : pick(W, h, b, p, dt); if (e) b.bank = min(b.bank + per * dt, per * max(3, K.every * 2)); moveOne(W, h, b, p, e, dt);
    }
    if (h.ally) {
      const a = h.ally, b = h.bodies[0]; a.x = b.x; a.z = b.z; a.dir = b.dir; if (a.dead) return false; a.y = a.z; const foes = W.ents.filter(e => e.team === 'm' && alive(e)), hp = a.hp, r = FD.doll(a, dt, foes.map(e => ({ x: e.x, y: e.z, r: e.r, boss: e.boss, e }))); if (h.seen !== undefined && hp < h.seen - 1e-9) act(b, 'hurt'); h.seen = a.hp;
      if (r.taunt && r.taunt.length) { for (const q of r.taunt) if (!(q.e.taunt > W.t)) { q.e.tg = a; q.e.tgT = FD.CFG.TAUNT_FOR; } b.shout = 0.6; } b.shout = max(0, (b.shout || 0) - dt);
    }
    return true;
  }
  function update(g_, W, dt) {
    G = g_; const p = W.player; if (drawOk === null) drawOk = canDraw();
    W.helpers = W.helpers.filter(h => { if (h.until > W.t && !p.dead && (!h.ally || !h.ally.dead)) return true; dismiss(W, h); return false; });
    for (const h of W.helpers) if (h.bodies) runGroup(W, h, p, dt);
    if (p.pl.sin === ENVY && !p.dead) { if (!W.envy) W.envy = group(W, p, null, 'หมาป่าเงา'); runGroup(W, W.envy, p, dt); } else if (W.envy) { dismiss(W, W.envy); W.envy = null; }
    if (W.mshots && W.mshots.length) { for (const s of W.mshots) { s.t += dt; if (alive(s.e)) { s.tx = s.e.x; s.tz = s.e.z; } } W.mshots = W.mshots.filter(s => s.t < s.T); }
    if (W.mgone && W.mgone.length) { for (const b of W.mgone) b.out += dt; W.mgone = W.mgone.filter(b => b.out < 0.5); }
    if (W.mfield) stepTraps(W, p, dt); if (drawOk && !W.mbaked) { W.mbaked = true; warm(W, p); }
  }

  // ------------------------------------------------------------ กับดัก
  const foesOf = W => G.enemiesIn(W, () => true).map(e => ({ x: e.x, y: e.z, r: e.r }));
  const fieldOf = W => W.mfield || (W.mfield = FD.create());
  function place(g_, W, p, g, tgt, dmg) {
    G = g_; const q = tgt && !tgt.dead ? tgt : { x: p.x + cos(p.dir) * 120, z: p.z + sin(p.dir) * 120 }, at = G.freeSpot(W, q.x, q.z, 14, p), r = FD.CFG.BLAST[g.ctx && g.ctx.shape] || 120, { trap, old } = fieldOf(W).place({ gem: g.name, x: at.x, y: at.z, r, dmg, max: FD.maxOf(g), data: g }); trap.b = { x: at.x, z: at.z, dir: 0.8, slot: 0, wait: 0 }; W.mtraps = (W.mtraps || []).filter(t => t !== old); W.mtraps.push(trap); if (old) (W.mgone = W.mgone || []).push(Object.assign(old.b, { out: 0, name: old.gem }));
  }
  function spring(W, p, t) {
    const spot = { x: t.x, z: t.y, r: 10, h: 40, id: -1, dead: false, st: {}, spot: true }; G.gemVfx(W, p, t.data, spot, { lead: 0 }); G.useGem(W, p, t.data, spot, t.dmg, false); act(t.b, 'attack'); t.out = 0; }
  function stepTraps(W, p, dt) {
    const F = W.mfield; if (!W.over && !p.dead) for (const t of F.step(dt, F.traps.length ? foesOf(W) : [])) spring(W, p, t);
    if (W.mtraps) W.mtraps = W.mtraps.filter(t => { if (t.out !== undefined) return (t.out += dt) < 0.55; if (t.gone) { (W.mgone = W.mgone || []).push(Object.assign(t.b, { out: 0, name: t.gem })); act(t.b, 'die'); return false; } return true; });
  }
  const waiting = W => (W.mfield ? W.mfield.traps.length : 0), dollOf = W => { const h = W.helpers.find(h => h.ally && !h.ally.dead); return h || null; };
  function detonate(g_, W, p, g) { G = g_; const k = p.num.kit[g.name], L = fieldOf(W).blow((k && k.fx['ดาเมจกับดักเพิ่ม %']) || 0.3); L.forEach((t, i) => { t.sprung = true; G.later(W, i * 0.08, () => { if (!W.over) spring(W, p, t); }); }); if (L.length) G.floatText(W, p.x, p.z, p.h + 34, 'จุดระเบิด ×' + L.length, '#ffd23a', 20); return true; }
  function swap(g_, W, p) {
    G = g_; const h = dollOf(W); if (!h) return true; const a = h.ally, b = h.bodies[0], x = p.x, z = p.z; for (const q of [p, a]) G.burst(W, q.x, q.z, 60, '#ffe7b0', 12, 170, 0.4); p.x = b.x; p.z = b.z; b.x = a.x = x; b.z = a.z = z; p.iframe = max(p.iframe, 0.35); p.lunge = null; a.iframe = max(a.iframe, 0.35); a.tauntT = 0; act(b, 'born'); return true;
  }
  // กดแล้วไม่มีอะไรให้ใช้: บอกเหตุผลและไม่เสียพลังงาน
  function refuse(g_, W, p, g, manual) { const t = g.name === 'จุดระเบิดกับดัก' && !waiting(W) ? 'ยังไม่มีกับดักที่วางไว้' : g.name === 'สลับร่างหุ่น' && !dollOf(W) ? 'ต้องมีหุ่นรบก่อน' : null; if (t && manual) g_.floatText(W, p.x, p.z, p.h + 18, t, '#ffb0a0', 16); return !!t; }
  // เกมกดให้เองเมื่อไร: จุดระเบิดเมื่อมีศัตรู 2 ตัวขึ้นไปในวงแต่ยังไม่เหยียบ  สลับกับหุ่นเมื่อเลือดน้อยและฝั่งหุ่นปลอดภัยกว่า
  function want(g_, W, p, g) {
    G = g_; if (g.name === 'จุดระเบิดกับดัก') return { s: waiting(W) && W.mfield.caught(foesOf(W)) >= 2 ? 61 : 0, tgt: null }; if (g.name !== 'สลับร่างหุ่น') return null;
    const h = dollOf(W), a = h && h.ally, n = q => G.enemiesIn(W, e => G.inCircle(e, q.x, q.z, 170)).length; return { s: a && p.hp / p.maxHp < 0.4 && a.hp / a.maxHp > 0.3 && D(a, p) > 130 && n(a) < n(p) ? 93 : 0, tgt: null };
  }
  // สั่งขย้ำ: หมาป่าทุกตัวกระโจนพร้อมกัน (ดาเมจเป็นของสกิลเอง)
  function pounce(W, tgt) { if (!tgt) return; for (const h of W.helpers) if (h.name === 'เรียกหมาป่า') for (const b of h.bodies) { const a = b.slot + 0.6; b.x = tgt.x + cos(a) * (tgt.r + 26); b.z = tgt.z + sin(a) * (tgt.r + 26); b.dir = atan2(tgt.z - b.z, tgt.x - b.x); b.hold = 0.45; act(b, 'attack'); } }

  // ------------------------------------------------------------ วาด: เพิ่มเข้ารายการ actors ของ MapRenderer
  let S = 1.2; const SETS = new Map(), px = s => max(0.75, Math.ceil(s * 4) / 4), setOf = (W, name) => { const c = W.pl.sin, k = name + c + px(S); let q = SETS.get(k); if (!q) { if (SETS.size > 30) SETS.clear(); SETS.set(k, q = M.set(name, { color: c, scale: px(S) })); } return q; };
  // อบภาพของเจมที่ใส่อยู่ล่วงหน้าทีละแผ่น ระหว่างที่ยังไม่ได้เรียก
  async function warm(W, p) { const L = p.skills.filter(g => KIND[g.name] || M.TRAPS.includes(g.name)).map(g => g.name).concat(p.pl.sin === ENVY ? ['หมาป่าเงา'] : []); for (const n of L) await setOf(W, n).bake(); }
  function figure(W, b, name, dt) {
    let m = b.m; const st = setOf(W, name); if (!m) { m = b.m = st.make({ size: 1 }); m.D = Object.assign({}, m.D); b.fly = m.D.fly || 0; } else if (m.set !== st) m.set = st;
    if (b.mv > 0) m.play('walk'); else m.play('idle'); if (m.lift !== undefined || m.D.blade) { m.lift = b.fly * (1 - 0.45 * (b.low || 0)); m.aim = b.dash && !b.dash.done || b.low > 0.5 ? atan2(sin(b.dir) * 0.5, cos(b.dir)) : null; } else if (b.low !== undefined) m.D.fly = b.fly * (1 - 0.62 * b.low); m.face(b.dir); m.update(dt); return m;
  }
  const OVER = 170;
  function actors(g_, W, L, s) {
    G = g_; if (drawOk === false || !W.player) return; S = s || S; const dt = W.frameDt || 0.016, add = (b, name, h) => { if (b.wait < 0) return; const m = figure(W, b, name, dt), D0 = m.D; L.push({ x: b.x, y: b.z, w: 190, h: 130 + (D0.fly || D0.h || 60) * 1.3, draw: (g, x, y, k) => { m.draw(g, x, y, k); if (h && h.ally) bar(g, x, y, k, h.ally, b); } });
      // มอนยืนบังอยู่: ทับเงาจางไว้บนสุด จะได้ไม่หาตัวไม่เจอตอนฝูงรุม
      if (!m.dead && !M.TRAPS.includes(name) && hypot(b.x - W.player.x, (b.z - W.player.z) * 0.6) > 52 && W.ents.some(e => !e.dead && e.team === 'm' && e.z > b.z && e.z < b.z + 150 && Math.abs(e.x - b.x) < 62 + e.r * 0.5)) L.push({ x: b.x, y: b.z + OVER, w: 190, h: 330, draw: (g, x, y, k) => { g.save(); g.globalAlpha *= 0.5; m.draw(g, x, y - OVER * 0.5 * k, k); g.restore(); } }); };
    for (const h of W.helpers) if (h.bodies) for (const b of h.bodies) add(b, h.name, h); if (W.envy) for (const b of W.envy.bodies) add(b, 'หมาป่าเงา'); for (const t of W.mtraps || []) add(t.b, t.gem);
    for (const b of W.mgone || []) if (b.m) { if (!b.m.dead) b.m.play('die'); add(Object.assign(b, { mv: 0 }), b.name); }
    for (const q of W.mshots || []) { const k = q.t / q.T, x = q.x + (q.tx - q.x) * k, z = q.z + (q.tz - q.z) * k, y = q.y + (q.ty - q.y) * k + sin(k * Math.PI) * 14, a = atan2((q.tz - q.z) * 0.5 - (q.ty - q.y), q.tx - q.x); L.push({ x, y: z, z: y, w: 90, h: 60, draw: (g, sx, sy, u) => orb(g, sx, sy - y * u, u * q.big, a, q.col) }); }
  }
  function orb(g, x, y, s, a, c) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineJoin = 'round'; for (const [f, w] of [['#ffffff', 5], ['#21161f', 3], [c, 0]]) { g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(-8, -9, 2, -8); g.arc(2, 0, 8, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(-8, 9, -26, 0); g.closePath(); if (w) { g.strokeStyle = f; g.lineWidth = w * 1.6; g.stroke(); } else { g.fillStyle = f; g.fill(); } } g.fillStyle = '#fff8dc'; g.beginPath(); g.arc(3, -1, 4, 0, TAU); g.fill(); g.restore(); }
  function bar(g, x, y, s, a, b) { const w = 62 * s, h = 7 * s, Y = y - 142 * s; g.fillStyle = '#21161f'; g.fillRect(x - w / 2 - 2 * s, Y - 2 * s, w + 4 * s, h + 4 * s); g.fillStyle = '#6fd68a'; g.fillRect(x - w / 2, Y, w * max(0, a.hp / a.maxHp), h); if (b.shout > 0) { const k = 1 - b.shout / 0.6; g.save(); g.globalAlpha *= 1 - k; g.strokeStyle = '#ffe27a'; g.lineWidth = 5 * s; g.beginPath(); g.ellipse(x, y, FD.CFG.TAUNT_R * k * s, FD.CFG.TAUNT_R * 0.5 * k * s, 0, 0, TAU); g.stroke(); g.restore(); } }

  M.game = { KIND, summon, update, actors, place, detonate, swap, refuse, want, pounce, waiting, dollOf };
})(typeof self !== 'undefined' ? self : globalThis);
