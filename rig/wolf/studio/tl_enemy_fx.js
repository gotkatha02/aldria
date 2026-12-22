// tl_enemy_fx.js — one-off enemy and boss events in the Totem Legend look (design doc 'ศัตรูและบอส', 'ป้ายเตือนและความแฟร์', 'เสียหลัก'):
// the stagger gauge and its break, death (a straw burst, a fading ghost of the body, potion-refill orbs that fly to the hero, rare loot),
// explode-on-death, the red ground warnings of enemy and boss attacks (circle, cone, line, donut, rain, instant death) with their strikes,
// the yellow (can be parried) and purple (a grab, must dodge) body flashes, the ranged aim line and the bomber.
// Needs tl_enemy.js (TL.enemy). TL units: 1 m = 24 px, ground direction 0 = toward the dummies (+x), PI = toward the hero.
(function (root) {
  const TL = root.VFXTL || (typeof require !== 'undefined' ? require('./vfx_tl.js') : null); if (!TL || !TL.enemy) return;
  const { VK, K3, SH } = TL, E = TL.enemy, { M, rgba, sil, drawSil, tilt, bp, paintOn, ripple, puff } = E;
  const TAU = Math.PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = k => k * k * (3 - 2 * k), RND = () => TL.RND(), R = (a, b) => a + (b - a) * TL.RND();
  const sys = () => VK.sys('top'), pal = k => TL.pal(k);
  const host = a => a.vfx.host;
  const shake = (a, amp, dur) => { const h = host(a); if (h && h.shake && !a.vfx.reduced) h.shake(amp, dur); };
  const stop = (a, s) => { const h = host(a); if (h && h.hitstop) h.hitstop(s); };
  const efx = (a, L) => a.vfx.spawn(L, { rec: { pal: L.pal || 'gold' }, seed: 1 });   // an engine layer now (seed set: no reseeding of the TL random stream)
  const say = (a, at, txt, p, size) => efx(a, { type: 'text', at, txt, pal: p || 'gold', size: size || 150 });   // the engine's popping word
  const ouch = (a, dmg, crit) => efx(a, { type: 'ouch', dmg, crit });
  const tgt = (a, L) => { const i = L.tid || 0; return [i, a.ent(i), a.vfx.targets[i]]; };
  // a ground point given as an anchor ('t2.feet', 'feet', [x, y] rig units …) plus ox/oy in metres
  const gpt = (a, spec, L, ox, oy) => { const p = a.at(spec, L); return [p[0] + (ox || 0) * M, p[1] + (oy || 0) * M]; };

  // ---------------- ground warnings ----------------
  // a shape on the ground as screen points: circle / ring (r, r2), cone (r = length, ang = half angle, dir), line (len, w, dir)
  function shapePts(c, o, k) {
    const P = (x, y) => TL.P(x, y, 0), pts = [];
    if (o.shape === 'cone') { const L = o.r * k, n = 18; pts.push(P(c[0], c[1])); for (let j = 0; j <= n; j++) { const a = o.dir - o.ang + 2 * o.ang * j / n; pts.push(P(c[0] + Math.cos(a) * L, c[1] + Math.sin(a) * L * 0.9)); } return [pts]; }
    if (o.shape === 'line') { const L = o.len * k, w = o.w / 2, cx = Math.cos(o.dir), sy = Math.sin(o.dir), nx = -sy, ny = cx; return [[P(c[0] + nx * w, c[1] + ny * w), P(c[0] + cx * L + nx * w, c[1] + sy * L + ny * w), P(c[0] + cx * L - nx * w, c[1] + sy * L - ny * w), P(c[0] - nx * w, c[1] - ny * w)]]; }
    const ring = (r) => { const q = []; for (let j = 0; j <= 40; j++) { const a = j / 40 * TAU; q.push(P(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r)); } return q; };
    if (o.shape === 'donut') return [ring(o.r2 + (o.r - o.r2) * k), ring(o.r2)];
    return [ring(o.r * k)];
  }
  const trace = (g, polys) => { g.beginPath(); for (const q of polys) { q.forEach((p, j) => j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); } };
  // the warning: a translucent fill, a bright edge, and an inner fill that grows to the edge exactly when the attack lands (dur s).
  // col 'red' = dodge out or roll through · 'dark' = instant death (deep red, alarm rings, a skull). Cone / line: chevrons run the way it will go.
  function warn(a, c, o) {
    const dark = o.col === 'dark', C0 = dark ? '#7a0010' : '#ff3a2a', C1 = dark ? '#ff2a3a' : '#ff6a4a', dur = o.dur || 0.8;
    K3.sprite({ x: c[0], y: c[1], z: 0, w: 1, life: dur + 0.18, fi: 0.06, fo: 0.16, layer: 'ground', paint: (f, X, Y, s, al) => {
      const g = TL.ctx, t = f.t, k = cl(t / dur, 0, 1), end = t > dur ? 1 - (t - dur) / 0.18 : 1, pul = 0.5 + 0.5 * Math.sin(t * (dark ? 18 : 12)), full = shapePts(c, o, 1);
      g.save(); g.lineJoin = 'round';
      trace(g, full); g.fillStyle = rgba(C0, (dark ? 0.3 : 0.15 + 0.05 * pul) * al); g.fill('evenodd');
      trace(g, shapePts(c, o, k)); if (o.shape === 'donut') { g.fillStyle = rgba(C1, 0.3 * al); g.fill('evenodd'); } else { g.fillStyle = rgba(C1, (dark ? 0.32 : 0.28) * al); g.fill(); }
      g.globalCompositeOperation = 'lighter'; trace(g, full); g.strokeStyle = rgba(C1, 0.28 * al); g.lineWidth = 3.6; g.stroke(); g.strokeStyle = rgba(dark ? '#ff8a8a' : '#ffb0a0', (0.75 + 0.25 * pul) * al); g.lineWidth = 1.1; g.stroke();
      if (t > dur) { trace(g, full); g.fillStyle = rgba('#ffd0c0', 0.5 * end * al); g.fill('evenodd'); }
      g.globalCompositeOperation = 'source-over';
      if (o.shape === 'line' || o.shape === 'cone') { const L = o.shape === 'line' ? o.len : o.r, cx = Math.cos(o.dir), sy = Math.sin(o.dir), nx = -sy, ny = cx;   // chevrons running the way the attack goes
        for (let j = 0; j < 4; j++) { const u = ((j / 4 + t * 0.9) % 1), d = L * (0.12 + 0.8 * u), w = (o.shape === 'line' ? o.w * 0.3 : Math.tan(o.ang) * d * 0.4), hx = c[0] + cx * d, hy = c[1] + sy * d;
          const A = TL.P(hx - cx * 6 + nx * w, hy - sy * 6 + ny * w), B = TL.P(hx, hy), D = TL.P(hx - cx * 6 - nx * w, hy - sy * 6 - ny * w); g.strokeStyle = rgba('#ffd0c0', 0.55 * al * Math.sin(u * Math.PI)); g.lineWidth = 1.4; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(D[0], D[1]); g.stroke(); } }
      if (o.shape === 'donut') { const q = shapePts(c, { shape: 'circle', r: o.r2 }, 1); trace(g, q); g.setLineDash([3, 3]); g.lineDashOffset = -t * 10; g.strokeStyle = rgba('#e8fff0', 0.6 * al); g.lineWidth = 1; g.stroke(); g.setLineDash([]); }
      if (dark) { for (let j = 0; j < 2; j++) { const u = ((t / 0.42) + j * 0.5) % 1, q = shapePts(c, { shape: 'circle', r: o.r * (0.35 + 0.75 * u) }, 1); trace(g, q); g.strokeStyle = rgba('#ff3a4a', 0.6 * (1 - u) * al); g.lineWidth = 1.6; g.stroke(); }
        const P0 = TL.P(c[0], c[1], 0); K3.art('wolf:skull', P0[0], P0[1] - 4, 15 * (1 + 0.08 * pul), { a: 0.9 * al * end, under: '#3a0008', ua: 0.7 }); }
      g.restore(); } });
  }

  // ---------------- body flashes and rims on a target ----------------
  // the attacker glows: yellow = a blow that can be parried, purple = a grab (dodge it), red = it is about to blow up
  function tell(a, i, e, T, col, dur) {
    const C = { yellow: '#ffd84a', purple: '#c060ff', red: '#ff3a2a' }[col] || col;
    K3.sprite({ x: 0, y: 0, z: 0, follow: e, w: 1, life: dur, fi: 0.04, fo: 0.08, layer: 'top', paint: (f, x, y, s, al) => { const g = TL.ctx, pul = 0.5 + 0.5 * Math.sin(f.t * 22), S = sil(e.h, tilt(T), C, 0), Rm = sil(e.h, tilt(T), C, 1.4);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (0.18 + 0.3 * pul); drawSil(g, S, x, y); g.globalAlpha = al * (0.6 + 0.4 * pul); drawSil(g, Rm, x, y); g.restore(); } });
    SH.every(dur, (f) => { f.n = (f.n || 0) + 1; if (f.n % 6 === 0) { const d = bp(e, T, R(0.3, 1.4), R(-12, 12)); sys().add({ im: VK.tx('star', C), x: e.x + d[0], y: e.y + 1, z: (e.z || 0) + d[1], s0: 2, s1: 10, life: 0.3, add: 1, fo: 0.6, rot: R(0, 0.8) }); } });
  }

  // ---------------- stagger gauge ----------------
  // a gold gauge just under the health bar; each landed hit knocks a chunk off (the chunk flashes white and drains),
  // at zero it shatters: a white-gold burst, 'เสียหลัก!', hit-stop, and the enemy falls (1.5 s) — or a boss reels for 3 s and takes +20 %
  function gauge(a, i, e, T, L) {
    const steps = L.steps || 4, boss = !!L.boss, life = L.life || 4;
    let v = L.v0 == null ? 1 : L.v0, ghost = v, pf = T.flash || 0, broke = false, br = 0;   // a new blow = the target's hit flash rises (it only falls otherwise)
    K3.sprite({ x: 0, y: 0, z: 0, follow: e, w: 1, life, fi: 0.15, fo: 0.2, layer: 'top', tick: (f, dt) => {
      const fl = T.flash || 0; if (!broke && fl > pf + 0.001) { v = Math.max(0, v - 1 / steps); f.hitT = 0.2; if (v <= 0.001) breakIt(); } pf = fl;
      ghost += (v - ghost) * Math.min(1, dt * (ghost - v > 0.2 ? 4 : 2.6)); f.hitT = Math.max(0, (f.hitT || 0) - dt); if (broke) { br += dt; if (br > 0.05) f.life = Math.min(f.life, f.t + 0.05); } },
      paint: (f, x, y, s, al) => { const g = TL.ctx, w = 26, hgt = 2, z = 1.56 * e.h - 1.9, X = x - w / 2 + (v < 0.34 && !broke ? Math.sin(f.t * 50) * 0.6 : 0), Y = y - z;
        g.save(); g.globalAlpha = al; g.fillStyle = 'rgba(20,14,26,0.85)'; g.fillRect(X - 0.8, Y - hgt / 2 - 0.8, w + 1.6, hgt + 1.6);
        g.fillStyle = '#ffffff'; g.fillRect(X, Y - hgt / 2, w * ghost, hgt);
        const gr = g.createLinearGradient(0, Y - hgt / 2, 0, Y + hgt / 2); gr.addColorStop(0, '#fff2a0'); gr.addColorStop(1, '#e8a01a'); g.fillStyle = gr; g.fillRect(X, Y - hgt / 2, w * v, hgt);
        if (f.hitT > 0) { g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba('#ffffff', f.hitT * 2.5 * al); g.fillRect(X, Y - hgt / 2, w * ghost, hgt); }
        g.restore(); } });
    function breakIt() {
      broke = true; const c = [e.x, e.y + 1, (e.z || 0) + 1.56 * e.h - 1.9], ch = [e.x, e.y + 1, (e.z || 0) + 0.85 * e.h], S = sys();
      for (let j = 0; j < 10; j++) { const an = R(0, TAU), sp = R(50, 130); S.add({ im: VK.tx('shard', j % 2 ? '#ffd84a' : '#fff6c8', j % 5), x: c[0] + R(-12, 12), y: c[1], z: c[2], vx: Math.cos(an) * sp, vy: 0, vz: R(30, 120), g: 420, dr: 0.8, s0: R(3, 5), s1: 2, life: R(0.5, 0.8), fo: 0.4, rot: R(0, 6), vr: R(-12, 12) }); }
      VK.G.flare(S, ch[0], ch[1], ch[2], boss ? 100 : 72, '#ffe07a', 0.3); VK.G.sparks(S, ch[0], ch[1], ch[2], 10, '#fff2b8', 240, 140, 0.45);
      a.add(new VK.CRing({ x: e.x, y: e.y, r0: 10, r1: boss ? 80 : 56 })); K3.dust(e.x, e.y, 5, { size: 26, spd: 70, life: 0.7 });
      say(a, 't' + (i + 1) + '.head', boss ? 'บอสเสียหลัก!' : 'เสียหลัก!', 'gold', boss ? 150 : 135);
      stop(a, boss ? 0.2 : 0.12); shake(a, boss ? 14 : 9, 0.25);
      a.vfx.hit(i, boss ? { st: ['stagger', L.dur || 3], nonum: 1, noflash: 1 } : { st: ['down', L.dur || 1.5], nonum: 1, noflash: 1 });
    }
  }

  // ---------------- death ----------------
  // the enemy pops: a white ghost of it lifts and fades, straw and dust burst out; orbs fly to the hero and refill the potions (red = health, blue = mana)
  function death(a, i, e, T, L) {
    const h = e.h, th = tilt(T), F = a.P(e.x, e.y, e.z || 0), ch = [e.x, e.y + 1, (e.z || 0) + 0.85 * h], S = sys();
    a.vfx.hit(i, { kill: L.kill || 2.4, nonum: 1, noflash: 1 });
    K3.sprite({ x: e.x, y: e.y, z: e.z || 0, w: 1, life: 0.5, fi: 0.001, fo: 0.4, layer: 'top', paint: (f, x, y, s, al) => { const g = TL.ctx, k = f.t / f.life, Sl = sil(h, th, '#ffffff', 0);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (1 - k) * 0.6; g.translate(x, y - 10 * sm(k)); g.scale(1 + 0.18 * k, 1 + 0.08 * k); drawSil(g, Sl, 0, 0); g.restore(); } });
    VK.G.flare(S, ch[0], ch[1], ch[2], 80, '#fff2d0', 0.24); K3.straw(ch[0], ch[1], ch[2], 14, { spd: 150, up: 170 }); K3.dust(e.x, e.y, 6, { size: 30, spd: 70, life: 0.8 });
    puff(ch, 3, '#f0e8d8|#6a5a48', 26, 18, 0.9);
    const [nr, nb] = L.orbs || [2, 1]; let k = 0;
    for (let j = 0; j < nr + nb; j++) orb(a, ch, j < nr ? 'en:orbR' : 'en:orbB', j < nr ? '#ff5a6a' : '#5aa8ff', 0.05 + (k++) * 0.07, j);
    if (L.loot) loot(a, [e.x + 8, e.y + 3], L.loot);
  }
  // one orb: pops out in an arc, hovers, then curves into the hero's chest leaving a light trail; a small flash and ring when it arrives
  function orb(a, from, n, col, delay, j) {
    const out = [from[0] + R(-14, 18), from[1] + R(-2, 6), from[2] + R(8, 20)], t1 = 0.3, t2 = 0.48, fly = 0.42 + j * 0.04;
    K3.sprite({ n, x: from[0], y: from[1], z: from[2], w: 7.6, life: t2 + fly, fi: 0.04, fo: 0.05, delay, pop: 0.14, s0: 0.3, s1: 1, layer: 'top', under: '#14081c', ua: 0.4,
      tick: (q, dt) => { const t = q.t; if (t < t1) { const u = sm(t / t1); q.x = from[0] + (out[0] - from[0]) * u; q.y = from[1] + (out[1] - from[1]) * u; q.z = from[2] + (out[2] - from[2]) * u + Math.sin(u * Math.PI) * 10; }
        else if (t < t2) { q.z = out[2] + Math.sin((t - t1) * 14) * 1.2; }
        else { const u = Math.min(1, (t - t2) / fly), e2 = u * u, H = [a.hero.x, a.hero.y + 1, (a.hero.z || 0) + 36], cx = (out[0] + H[0]) / 2, cz = Math.max(out[2], H[2]) + 26;
          q.x = (1 - e2) * (1 - e2) * out[0] + 2 * (1 - e2) * e2 * cx + e2 * e2 * H[0]; q.y = out[1] + (H[1] - out[1]) * e2; q.z = (1 - e2) * (1 - e2) * out[2] + 2 * (1 - e2) * e2 * cz + e2 * e2 * H[2];
          q.acc = (q.acc || 0) + dt; while (q.acc > 0.025) { q.acc -= 0.025; sys().add({ im: VK.tx('core', col), x: q.x, y: q.y, z: q.z, s0: 4.6, s1: 0.8, life: 0.22, add: 1, fo: 0.8 }); }
          if (u >= 1 && !q.got) { q.got = 1; const S = sys(); VK.G.flare(S, H[0], H[1], H[2], 34, col, 0.18); S.add({ im: VK.ringTex(col), x: H[0], y: H[1], z: H[2], s0: 6, s1: 30, life: 0.3, add: 1, fo: 0.8 }); } } } });
  }
  // rare loot: a gem drops, bounces, and a beam of light in the rarity colour stands on it
  function loot(a, p, col) {
    const C = { blue: '#5aa8ff', yellow: '#ffd84a', orange: '#ff8a2a', gold: '#ffd84a' }[col] || col;
    K3.sprite({ x: p[0], y: p[1], z: 0, w: 1, life: 2.4, fi: 0.2, fo: 0.5, delay: 0.25, layer: 'top', paint: (f, x, y, s, al) => { const g = TL.ctx, H = 70 * sm(Math.min(1, f.t / 0.3)), w = 5 + Math.sin(f.t * 5) * 0.6;
      g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, y - H, 0, y); gr.addColorStop(0, rgba(C, 0)); gr.addColorStop(0.7, rgba(C, 0.35 * al)); gr.addColorStop(1, rgba('#ffffff', 0.6 * al));
      g.fillStyle = gr; g.fillRect(x - w / 2, y - H, w, H); g.fillStyle = rgba('#ffffff', 0.5 * al); g.fillRect(x - w / 6, y - H * 0.9, w / 3, H * 0.9); g.restore(); } });
    K3.sprite({ n: 'gem:stone', x: p[0], y: p[1], z: 30, w: 6, life: 2.4, fi: 0.05, fo: 0.4, delay: 0.15, vz: 40, layer: 'top', under: '#14081c', ua: 0.45, tint: col === 'blue' ? 'water' : 'gold',
      tick: (q, dt) => { q.vz -= 400 * dt; if (q.z < 1.5 && q.vz < 0) { q.z = 1.5; q.vz = Math.abs(q.vz) > 40 ? -q.vz * 0.35 : 0; } q.rot = Math.sin(q.t * 3) * 0.15; } });
  }

  // ---------------- strikes ----------------
  // a heavy blow lands on a circle: broken ground, a ring, stones, dust and a shake
  function slam(a, c, r, o) {
    const sc = (r / (2 * M)) * 0.5; VK.groundBreak(c[0], c[1], sc, o && o.cold ? 1 : 0); VK.G.flare(sys(), c[0], c[1], 8, 90 * sc / 0.5, '#ffd0a0', 0.24);
    K3.stones(c[0], c[1], 8, { spd: 160, up: 230 }); K3.dust(c[0], c[1], 7, { size: 34, spd: 90, life: 0.9, ring: r * 0.4 }); shake(a, 12, 0.3);
  }
  // fire breath: flames pour out of the mouth in a cone toward dir for `life` s, scorch the ground, embers fly
  function breath(a, A, o) {
    const life = o.life || 0.7, len = o.len, half = o.ang, dir = o.dir;
    SH.every(life, (f, dt) => { f.acc = (f.acc || 0) + dt; while (f.acc > 0.03) { f.acc -= 0.03; const sp = R(-half, half) * 0.9, d2 = dir + sp, dur = R(0.34, 0.46), zz = R(-6, 6);
      K3.sprite({ n: 'cat:flame' + ((RND() * 3) | 0), x: A[0], y: A[1], z: A[2], w: 10, life: dur, fi: 0.02, fo: 0.16, rot: Math.PI / 2 * Math.sign(Math.cos(d2)) - Math.sin(sp) * 0.3, s0: 0.45, s1: 2.6, layer: 'top',
        tick: (q) => { const k = q.t / dur; q.x = A[0] + Math.cos(d2) * len * k; q.y = A[1] + Math.sin(d2) * len * k * 0.9; q.z = A[2] * (1 - k) + 6 * k + zz * k + Math.sin(q.t * 20) * 1.5; } }); }
      if (RND() < dt * 10) K3.embers(A[0] + Math.cos(dir) * len * R(0.3, 1), A[1] + R(-6, 6), R(4, 14), 1, { spd: 30, up: 60 }); });
    K3.sprite({ x: A[0], y: A[1], z: 0, w: 1, life: life + 0.9, fi: 0.2, fo: 0.6, layer: 'ground', paint: (f, x, y, s, al) => { const g = TL.ctx, k = Math.min(1, f.t / life); g.save(); g.globalCompositeOperation = 'lighter';
      const B = TL.P(A[0] + Math.cos(dir) * len * k, A[1], 0), gr = g.createLinearGradient(x, y, B[0], B[1]); gr.addColorStop(0, rgba('#ff8a2a', 0.05 * al)); gr.addColorStop(1, rgba('#ff5a1a', 0.35 * al));
      g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.lineTo(B[0], B[1] - Math.tan(half) * len * k * 0.9 * TL.K); g.lineTo(B[0], B[1] + Math.tan(half) * len * k * 0.9 * TL.K); g.closePath(); g.fill(); g.restore(); } });
  }
  // ring eruption (the donut): flame columns and stones burst out all round the ring band, the safe middle stays calm
  function erupt(a, c, r2, r) {
    const n = 16; for (let j = 0; j < n; j++) { const an = j / n * TAU + R(-0.1, 0.1), d = r2 + (r - r2) * R(0.25, 0.85), x = c[0] + Math.cos(an) * d, y = c[1] + Math.sin(an) * d, dl = R(0, 0.08);
      K3.sprite({ n: 'cat:flame' + (j % 3), x, y, z: 0, w: R(11, 15), ay: 0.95, life: 0.55, fi: 0.03, fo: 0.3, delay: dl, pop: 0.12, s0: 0.2, s1: 1, layer: 'top', tick: (q) => { q.sy2 = 1 + 0.25 * Math.sin(q.t * 16 + j); } });
      if (j % 2 === 0) { K3.stones(x, y, 2, { spd: 80, up: 200, s: 0.7 }); } }
    a.add(new VK.CRing({ x: c[0], y: c[1], r0: r2, r1: r })); K3.dust(c[0], c[1], 8, { size: 30, spd: 40, life: 0.8, ring: (r + r2) / 2 }); VK.G.flare(sys(), c[0] + (r + r2) / 2 * Math.cos(Math.PI), c[1], 10, 70, '#ffb04a', 0.2); shake(a, 12, 0.3);
  }
  // instant death: a huge dark-red pillar, a crater and a black-red cloud
  function doom(a, c, r) {
    a.add(new SH.Pillar({ x: c[0], y: c[1], R: r * 0.9, H: 300, life: 0.8, drop: 0.1, pal: pal('blood') })); VK.groundBreak(c[0], c[1], r / (2 * M) * 0.7, 0);
    VK.G.flare(sys(), c[0], c[1], 20, 160, '#ff3a3a', 0.3); puff([c[0], c[1], 10], 5, '#a03a3a|#1a0408', 50, 20, 1.2); shake(a, 18, 0.4);
  }
  // a big swipe that comes in from the attacker and sweeps across the hero (gold-red crescent, white edge)
  function swipe(a, H, o) {
    K3.sprite({ x: H[0], y: H[1], z: 0, w: 1, life: 0.32, fi: 0.01, fo: 0.18, layer: 'top', paint: (f, x, y, s, al) => { const g = TL.ctx, k = Math.min(1, f.t / 0.11), R0 = 34, a0 = -0.9, a1 = a0 + 2.6 * sm(k), cy = y - 34;
      g.save(); g.globalCompositeOperation = 'lighter'; for (const [w, c, aa] of [[9, o.c1 || '#ff7a3a', 0.45], [5, o.c2 || '#ffd84a', 0.8], [1.8, '#ffffff', 1]]) {
        g.strokeStyle = rgba(c, aa * al); g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x + 6, cy, R0, Math.max(a0, a1 - 1.5), a1); g.stroke(); } g.restore(); } });
  }
  // the hero parries: a gold shield arc flashes in front, sparks fly back toward the attacker
  function parry(a, H) {
    const S = sys(), p = [H[0] + 14, H[1] + 1, H[2]]; VK.G.flare(S, p[0], p[1], p[2], 80, '#ffd84a', 0.22); VK.G.sparks(S, p[0], p[1], p[2], 8, '#fff2b8', 240, 120, 0.4);
    K3.sprite({ x: p[0], y: p[1], z: p[2], w: 1, life: 0.35, fi: 0.01, fo: 0.25, layer: 'top', paint: (f, x, y, s, al) => { const g = TL.ctx, k = sm(Math.min(1, f.t / 0.08)); g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (const [w, c, aa] of [[6, '#ffb02a', 0.5], [2.4, '#fff2b8', 1]]) { g.strokeStyle = rgba(c, aa * al); g.lineWidth = w; g.beginPath(); g.arc(x - 12, y, 18 * k, -1.1, 1.1); g.stroke(); } g.restore(); } });
    say(a, 'top', 'ปัดได้!', 'gold', 140);
  }
  // a shadow hand flies from the attacker to the hero and closes on him; a violet burst
  function grab(a, A, H, dur) {
    K3.sprite({ n: 'gem:hand', x: A[0], y: A[1], z: A[2], w: 34, life: dur + 0.35, fi: 0.05, fo: 0.2, sx: -1, layer: 'top', tick: (q) => { const k = Math.min(1, q.t / dur), e2 = k * k;
      q.x = A[0] + (H[0] + 10 - A[0]) * e2; q.z = A[2] + (H[2] - A[2]) * e2 + Math.sin(k * Math.PI) * 12; q.sy2 = q.t > dur ? 0.7 : 1; q.rot = Math.sin(k * Math.PI) * 0.2;
      q.acc = (q.acc || 0) + 1; if (q.acc % 2 === 0 && k < 1) VK.G.smoke(sys(), q.x + 8, q.y, q.z, 1, '#b890ff|#1e0832', 12, 4, 0.5, 4);
      if (k >= 1 && !q.got) { q.got = 1; VK.G.flare(sys(), H[0], H[1], H[2], 70, '#c060ff', 0.22); VK.G.sparks(sys(), H[0], H[1], H[2], 6, '#e0b0ff', 160, 80, 0.35); } } });
  }
  // the ranged enemy aims: a thin red line from it to the hero that brightens, a dot on the hero; then the shot
  function aim(a, A, H, dur) {
    K3.sprite({ x: A[0], y: A[1], z: A[2], w: 1, life: dur + 0.05, fi: 0.05, fo: 0.05, layer: 'top', paint: (f, x, y, s, al) => { const g = TL.ctx, k = cl(f.t / dur, 0, 1), B = TL.P(H[0], H[1], H[2]), fl = k > 0.8 ? 0.6 + 0.4 * Math.sin(f.t * 60) : 1;
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.strokeStyle = rgba('#ff3a3a', (0.15 + 0.5 * k) * fl * al); g.lineWidth = 0.6 + 1.2 * k; g.beginPath(); g.moveTo(x, y); g.lineTo(B[0], B[1]); g.stroke();
      g.strokeStyle = rgba('#ff6a5a', (0.4 + 0.5 * k) * al); g.lineWidth = 1; g.beginPath(); g.arc(B[0], B[1], 3 + 4 * (1 - k), 0, TAU); g.stroke(); g.fillStyle = rgba('#ffffff', 0.9 * al); g.beginPath(); g.arc(B[0], B[1], 0.9, 0, TAU); g.fill(); g.restore(); } });
  }
  function shot(a, A, H, n, dur) {
    K3.sprite({ n: n || 'x:arrow', x: A[0], y: A[1], z: A[2], w: 18, life: dur, fi: 0.01, fo: 0.02, sx: -1, layer: 'top', tick: (q, dt) => { const k = Math.min(1, q.t / dur); q.x = A[0] + (H[0] - A[0]) * k; q.z = A[2] + (H[2] - A[2]) * k;
      sys().add({ im: VK.tx('core', '#ffb0a0'), x: q.x + 6, y: q.y, z: q.z, s0: 3, s1: 0.5, life: 0.12, add: 1, fo: 0.8 });
      if (k >= 1 && !q.got) { q.got = 1; q.life = q.t + 0.02; VK.G.flare(sys(), H[0], H[1], H[2], 50, '#ff8a6a', 0.16); VK.G.sparks(sys(), H[0], H[1], H[2], 5, '#ffd0c0', 160, 80, 0.3); } } });
  }
  // a big fiery blast (a bomber, an elite that explodes on death)
  function blast(a, c, r) {
    const S = sys(); VK.G.flare(S, c[0], c[1], 18, r * 2.6, '#ffb04a', 0.3); VK.G.sparks(S, c[0], c[1], 14, 12, '#ffd84a', 260, 200, 0.5);
    VK.G.smoke(S, c[0], c[1], 10, 6, '#ffb070|#3a1a10', r * 0.8, 50, 1.1, 30); K3.embers(c[0], c[1], 14, 10, { spd: 140, up: 160 }); a.add(new VK.CRing({ x: c[0], y: c[1], r0: 6, r1: r * 1.1 }));
    VK.groundBreak(c[0], c[1], r / (2 * M) * 0.45, 0); shake(a, 13, 0.3);
  }

  // ---------------- effects for recipes ----------------
  const heroPt = (a, z) => [a.hero.x, a.hero.y + 1, (a.hero.z || 0) + (z == null ? 34 : z)];
  TL.fx({
    // stagger gauge on target tid: steps = landed hits to break it, boss = a boss reels 3 s (+20 %) instead of falling for 1.5 s
    'en.gauge'(a, L) { const [i, e, T] = tgt(a, L); gauge(a, i, e, T, L); },
    // the enemy dies: orbs [red, blue] fly to the hero; loot = 'blue' | 'yellow' | 'orange' (a gem and a beam of that rarity)
    'en.death'(a, L) { const [i, e, T] = tgt(a, L); death(a, i, e, T, L); },
    // explode on death: it dies, a red circle r m round the body for `wait` s, then it blows up (the hero is hit when inside)
    'en.boom'(a, L) { const [i, e, T] = tgt(a, L), r = (L.r || 2) * M, wait = L.wait || 1; death(a, i, e, T, { orbs: L.orbs || [1, 0], kill: L.kill || 2.8 }); const c = [e.x, e.y];
      warn(a, c, { shape: 'circle', r, dur: wait }); SH.every(wait + 0.05, (f) => { if (f.t >= wait && !f.done) { f.done = 1; blast(a, c, r); if (Math.abs(a.hero.x - c[0]) < r) ouch(a); } });
      K3.sprite({ n: 'en:b_bomb', x: c[0], y: c[1], z: 18, w: 9, life: wait, fi: 0.05, fo: 0.05, layer: 'top', under: '#140a1e', ua: 0.5, tick: (q) => { const p = Math.max(0, Math.sin(q.t * (8 + q.t * 16))); q.sx = q.sy2 = 1 + 0.2 * p; } }); },
    // a red ground warning: shape circle | cone | line | donut | doom; at (anchor) + ox/oy (m); r / r2 / len / w in m; ang (deg); dir (rad, default toward the hero); dur (s)
    'en.warn'(a, L) { const c = gpt(a, L.at || 'feet', L, L.ox, L.oy), dir = L.dir != null ? L.dir : Math.atan2(0, a.hero.x - c[0]);
      warn(a, c, { shape: L.shape === 'doom' ? 'circle' : L.shape || 'circle', col: L.shape === 'doom' ? 'dark' : L.col, r: (L.r || 2) * M, r2: (L.r2 || 1) * M, len: (L.len || 6) * M, w: (L.w || 1.4) * M, ang: (L.ang || 40) * Math.PI / 180, dir, dur: L.dur || 0.8 }); },
    // a body flash on target tid: col yellow | purple | red, for dur s
    'en.tell'(a, L) { const [i, e, T] = tgt(a, L); tell(a, i, e, T, L.col || 'yellow', L.dur || 0.6); },
    'en.slam'(a, L) { const c = gpt(a, L.at || 'feet', L, L.ox, L.oy); slam(a, c, (L.r || 2) * M, L); },
    'en.breath'(a, L) { const [, e] = tgt(a, L), A = [e.x - 8, e.y + 1, (e.z || 0) + (L.mz || 0.95) * e.h]; breath(a, A, { len: (L.len || 5) * M, ang: (L.ang || 35) * Math.PI / 180, dir: Math.PI, life: L.life || 0.7 }); },
    // the boss charges along a line: it slides toward x (rig units) while a red streak and dust follow it
    'en.charge'(a, L) { const [i, e] = tgt(a, L), x0 = e.x, x1 = (L.to != null ? L.to : -150) / TL.S, y = e.y, w = (L.w || 1.4) * M;
      a.vfx.hit(i, { pull: x1 * TL.S, nonum: 1, noflash: 1 });
      a.add(new K3.KStreak({ a: [x0, y], b: [x1, y], z: 26, w: w * 0.55, life: 0.34, pal: pal('blood'), ink: 0.3 }));
      SH.every(0.4, (f, dt) => { f.acc = (f.acc || 0) + dt; while (f.acc > 0.045) { f.acc -= 0.045; const ex = a.ent(i).x; K3.dust(ex + 6, y, 1, { size: 22, spd: 40, dir: 0, spread: 0.5, life: 0.6 }); } });
      K3.sprite({ x: x0, y, z: 0, w: 1, life: 1.4, fi: 0.05, fo: 0.6, layer: 'ground', paint: (f, x, yy, s, al) => { const g = TL.ctx, B = TL.P(x1, y, 0), k = Math.min(1, f.t / 0.3); g.save(); g.strokeStyle = rgba('#3a2414', 0.55 * al); g.lineWidth = 1.2; g.lineCap = 'round';
        for (const o of [-3, 3]) { g.beginPath(); g.moveTo(x, yy + o * TL.K); g.lineTo(x + (B[0] - x) * k, yy + o * TL.K); g.stroke(); } g.restore(); } }); },
    'en.erupt'(a, L) { const c = gpt(a, L.at || 't2.feet', L, L.ox, L.oy); erupt(a, c, (L.r2 || 2) * M, (L.r || 6) * M); },
    'en.doom'(a, L) { const c = gpt(a, L.at || 'feet', L, L.ox, L.oy); doom(a, c, (L.r || 2.5) * M); },
    'en.swipe'(a, L) { swipe(a, heroPt(a, 0), L); },
    'en.parry'(a, L) { parry(a, heroPt(a)); },
    'en.grab'(a, L) { const [, e] = tgt(a, L); grab(a, [e.x - 10, e.y + 1, (e.z || 0) + 0.85 * e.h], heroPt(a, 40), L.dur || 0.3); },
    'en.aim'(a, L) { const [, e] = tgt(a, L); aim(a, [e.x - 8, e.y + 1, (e.z || 0) + 0.85 * e.h], heroPt(a), L.dur || 0.5); },
    'en.shot'(a, L) { const [, e] = tgt(a, L); shot(a, [e.x - 8, e.y + 1, (e.z || 0) + 0.85 * e.h], heroPt(a), L.n, L.dur || 0.12); },
    'en.blast'(a, L) { const c = gpt(a, L.at || 't1.feet', L, L.ox, L.oy); blast(a, c, (L.r || 2) * M); },
  });
  Object.assign(E, { warn, tell, gauge, death, orb, slam, breath, erupt, doom, swipe, parry, grab, aim, shot, blast });
})(typeof window !== 'undefined' ? window : globalThis);
