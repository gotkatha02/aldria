// vfx.js — cartoon skill VFX engine for the Pose Studio (canvas 2D, skeleton space, y up).
// A recipe is a list of layers; each layer spawns relative to the move's hit time (t: seconds, negative = wind-up).
// Layers: slash thrust proj burst ring nova zone pillar bolt chain beam glyph aura icon summon ghost shield heal
//         vortex tornado meteor rain wave flash text speed dust crack charge cage orbit scatter stamp debris.
// Targets are three straw dummies in front of the hero that react (flash, knock, lift, pull, status icons).
(function (root) {
  const A = root.VFXArt || (typeof require !== 'undefined' ? require('./vfx_art.js') : null);
  const TLm = root.VFXTL || (typeof require !== 'undefined' ? (() => { try { return require('./vfx_tl.js'); } catch (e) { return null; } })() : null);   // Totem Legend kits (vfx_tl.js)
  const { pal, ink, hiFill, flame, circ, ell, poly, starPath, crescentPath, flamePath, leafPath, rrect, jag, SP, CR, IC, TAU } = A;
  const D2R = Math.PI / 180, M = 240;                       // preview metre in rig units
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const E = { out: k => 1 - (1 - k) * (1 - k), in: k => k * k, io: k => k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), back: k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }, pop: k => k < 0.3 ? E.back(k / 0.3) : 1 };
  let SEED = 1; const rnd = () => (SEED = (SEED * 16807) % 2147483647) / 2147483647;
  const rr = (a, b) => a + (b - a) * rnd();
  const TGX = [700, 1130, 1560], TGZ = [40, -60, 90], ALLYX = -880;
  class VFX {
    constructor(opts) {
      opts = opts || {}; this.low = !!opts.low; this.reduced = !!opts.reduced;
      this.host = null; this.items = []; this.ground = []; this.ui = []; this.runs = []; this.flashA = 0; this.flashC = '#fff'; this.time = 0;
      this.targets = TGX.map((x, i) => ({ x0: x, z: TGZ[i], dx: 0, dy: 0, vy: 0, lift: 0, flash: 0, wob: 0, st: {}, tint: null, h: 430, hk: 1 }));
      this.cap = 320;
    }
    clear() { this.tl = null; this.items = []; this.ground = []; this.ui = []; this.runs = []; this.flashA = 0; for (const T of this.targets) { T.dx = T.dy = T.vy = T.lift = T.flash = T.wob = T.hold = T.pop = T.reveal = 0; T.st = {}; T.tint = null; T.hp = 1; T.hk = 1; T.h = 430; T.pullTo = undefined; } }
    busy() { return this.runs.length || this.items.length || this.ground.length || (TLm && TLm.busy(this)); }
    // ---------------- positions ----------------
    tpos(i, part) { const T = this.targets[clamp(i, 0, 2)]; const x = T.x0 + T.dx, y = T.z + T.dy + T.lift; return part === 'feet' ? [x, T.z] : part === 'head' ? [x, y + T.h * 1.27] : part === 'top' ? [x, y + T.h * 1.5] : [x, y + T.h * 0.8]; }
    hs() { return this.host && this.host.heroScale ? this.host.heroScale() : 1; }
    pos(spec, L) {
      let p;
      if (Array.isArray(spec)) p = spec.slice();
      else if (!spec || spec === 'feet' || spec === 'root') p = [0, 0];
      else if (/^t[123]/.test(spec)) { const [k, part] = spec.split('.'); p = this.tpos(+k[1] - 1, part); }
      else if (/^ally/.test(spec)) { const part = spec.split('.')[1]; p = [ALLYX, part === 'head' ? 560 : part === 'feet' ? 0 : part === 'top' ? 700 : 330]; }
      else if (/^front:/.test(spec)) { const v = spec.slice(6).split(',').map(Number); p = [this.hx() + v[0] * M, (v[1] || 0) * M]; }
      else if (/^sky:/.test(spec)) { const v = spec.slice(4).split(',').map(Number); p = [this.hx() + v[0] * M, (v[1] || 8) * M]; }
      else if (this.host && this.host.anchor) p = this.host.anchor(spec) || [0, 500];
      else p = spec === 'head' ? [0, 1050] : spec === 'chest' ? [0, 650] : [180, 560];
      if (L) { p[0] += (L.dx || 0) * M; p[1] += (L.dy || 0) * M; }
      return p;
    }
    hx() { return this.host ? this.host.offX || 0 : 0; }
    nearTargets(p, r) { const out = []; this.targets.forEach((T, i) => { const q = this.tpos(i); if (Math.abs(q[0] - p[0]) <= r * M + 120) out.push(i); }); return out; }
    lineTargets(x0, x1) { const out = []; this.targets.forEach((T, i) => { const x = T.x0 + T.dx; if (x >= Math.min(x0, x1) - 140 && x <= Math.max(x0, x1) + 140) out.push(i); }); return out; }
    // react: { flash, knock (m), lift (m), pull ([x] point), st: [kind, sec], tint, pop }
    hit(i, R) {
      const T = this.targets[i]; if (!T) return; R = R || {};
      if (T.st.dead > 0 && !R.revive) return;
      if (!R.noflash) { T.flash = 0.12; if (!T.st.aff_steady) T.wob = 0.35; T.reveal = 1.2; }
      if (!R.nonum) this.num(i, R);
      if (R.knock) T.dx = clamp(T.dx + R.knock * M, -T.x0 + 260, 700);
      if (R.lift) { T.vy = Math.sqrt(2 * 5200 * R.lift * M) || 0; }
      if (R.pull !== undefined) T.pullTo = R.pull;
      if (R.pullBy) T.pullTo = T.x0 + T.dx - R.pullBy * M;
      if (R.snap !== undefined) { T.dx = R.snap - T.x0; T.pullTo = R.snap; }
      if (R.st) { const [k, d] = Array.isArray(R.st) ? R.st : [R.st, 1.5], was = (T.st[k] || 0) > 0; T.st[k] = Math.max(T.st[k] || 0, d); if (!was && TLm && TLm.status) TLm.status(this, i, k, T.st[k]); }
      if (R.warp) { T.dx = R.warp[0] - T.x0; T.hold = R.warp[1] || 1; T.pullTo = undefined; }   // blink to x (rig units) and stay there `hold` s
      if (R.kill) { T.st = { dead: R.kill }; T.hp = 0; T.lift = T.vy = 0; T.tint = null; T.pullTo = undefined; T.hold = 0; T.dx = 0; }   // dies: hidden for `kill` s, then stands up again
      if (R.tint) T.tint = [R.tint, R.tintT || 1.2];
    }
    // floating damage number (white, crit = yellow on an orange burst, damage over time = small pink)
    num(i, R) {
      const T = this.targets[i], crit = !!R.crit, dot = !!R.dot;
      const v = Math.max(1, Math.round((R.dmg || rr(70, 190)) * (crit ? 2.6 : 1) * (dot ? 0.35 : 1) * (T.st.stagger > 0 ? 1.2 : 1)));   // a staggered boss takes +20 %
      T.stack = T.stackT > 0 ? ((T.stack || 0) + 1) % 4 : 0; T.stackT = 0.35;
      const p = this.tpos(i, 'top');
      this.ui.push({ x: p[0] + rr(-70, 70), y: p[1] + 210 + T.stack * 80, age: 0, life: 0.95, v, crit, dot, draw: drawNum });
      T.hp = Math.max(0.06, (T.hp === undefined ? 1 : T.hp) - v / 2600); T.hpT = 0;
    }
    // ---------------- playback ----------------
    play(rec, o) {
      o = o || {}; SEED = (rec.seed || 7) * 7919 % 2147483646 + 1;
      const hits = o.hits || [o.hitT === undefined ? 0.3 : o.hitT];
      const run = { rec, el: 0, hits, todo: [] };
      for (const L of rec.layers) {
        const n = L.rep ? L.rep[0] : 1, every = L.rep ? L.rep[1] : 0, base = hits[Math.min(hits.length - 1, (L.h || 1) - 1)];
        for (let k = 0; k < n; k++) { const C = Object.assign({}, L, { t: (L.t || 0) + k * every, k }); if (L.each) Object.assign(C, L.each(k, C)); C.atRaw = base + C.t; run.todo.push(C); }
      }
      // wind-up: layers that start before the move can (charge-ups) hold the move's first frame for that long (studio preT)
      let min = 0; for (const C of run.todo) min = Math.min(min, C.atRaw);
      run.shift = Math.max(rec.pre || 0, -min);
      for (const C of run.todo) C.at0 = C.atRaw + run.shift;
      run.todo.sort((a, b) => a.at0 - b.at0);
      this.runs.push(run); return run;
    }
    update(dt) {
      if (dt <= 0) return; this.time += dt;
      for (const run of this.runs) {
        run.el += dt;
        while (run.todo.length && run.el >= run.todo[0].at0) this.spawn(run.todo.shift(), run);
      }
      this.runs = this.runs.filter(r => r.todo.length);
      for (const list of [this.items, this.ground, this.ui]) for (const it of list) {
        it.age += dt;
        if (it.fol) { const q = this.pos(it.fol); it.x = q[0] + (it.fx0 || 0); it.y = q[1] + (it.fy0 || 0); }
        if (it.step) it.step.call(this, it, dt);
      }
      this.items = this.items.filter(it => it.age < it.life && !it.dead);
      this.ground = this.ground.filter(it => it.age < it.life && !it.dead);
      this.ui = this.ui.filter(it => it.age < it.life);
      if (TLm && this.tl) TLm.update(this, dt);
      if (this.flashA > 0) this.flashA = Math.max(0, this.flashA - dt * 6);
      for (let i = 0; i < 3; i++) {
        const T = this.targets[i];
        if (T.flash > 0) T.flash -= dt; if (T.wob > 0) T.wob -= dt;
        if (T.vy || T.lift > 0) { T.lift += T.vy * dt; T.vy -= 5200 * dt; if (T.lift <= 0) { T.lift = 0; T.vy = 0; } }
        if (T.hold > 0) T.hold -= dt;
        else if (T.pullTo !== undefined) { const goal = T.pullTo - T.x0; T.dx += (goal - T.dx) * Math.min(1, dt * 6); if (Math.abs(goal - T.dx) < 8) T.pullTo = undefined; }
        else T.dx += (0 - T.dx) * Math.min(1, dt * 1.6);
        if (T.pop > 0) T.pop -= dt; if (T.reveal > 0) T.reveal -= dt;
        const hk = T.st.boss ? 1.45 : T.st.aff_thick ? 1.15 : 1; T.hk += (hk - T.hk) * Math.min(1, dt * 7); T.h = 430 * T.hk;   // a boss or a 'thick' elite is drawn bigger
        for (const k in T.st) { T.st[k] -= dt; if (T.st[k] <= 0) { delete T.st[k]; if (k === 'dead') { T.pop = 0.4; T.hp = 1; } } }
        if (T.tint) { T.tint[1] -= dt; if (T.tint[1] <= 0) T.tint = null; }
        T.hpT = (T.hpT || 0) + dt; if (T.hpT > 1.4) T.hp = Math.min(1, (T.hp === undefined ? 1 : T.hp) + dt * 0.7);
        if (T.stackT > 0) T.stackT -= dt;
      }
    }
    add(it, ground) {
      it.age = it.age || 0; it.life = it.life || 0.4; it.P = pal(it.pal || 'phys');
      const list = ground ? this.ground : this.items;
      if (list.length > this.cap) list.shift();
      list.push(it); return it;
    }
    fx(L, run) { this.spawn(L, run || { rec: { pal: L.pal } }); }
    spawn(L, run) {
      const rec = run.rec; L = Object.assign({ pal: rec.pal }, L); if (TLm && run.seed === undefined) { run.seed = 1; TLm.seed((rec.seed || rec.id || 7) * 7919 + 13); }
      const T = this.TY[L.type]; if (!T) return;
      if (L.at === 'tAll' || L.at === 'tNear') {
        const ids = L.at === 'tAll' ? [0, 1, 2] : this.nearTargets([0, 0], L.r || 4);
        for (const i of ids) T.call(this, Object.assign({}, L, { at: 't' + (i + 1) + (L.part ? '.' + L.part : ''), tid: i }), run);
        return;
      }
      if (L.shake && this.host && !this.reduced) this.host.shake(L.shake[0], L.shake[1]);
      if (L.stop && this.host) this.host.hitstop(L.stop);
      T.call(this, L, run);
    }
    react(L, ids) { if (!L.hit) return; for (const i of ids) this.hit(i, L.hit); }
    hitSel(L, p) {
      const H = L.hit; if (!H) return [];
      if (L.tid !== undefined) return [L.tid];
      const sel = H.sel || 'near';
      if (sel === 'all') return [0, 1, 2];
      if (sel === 'first') return [0];
      if (sel === 'line') return this.lineTargets(p[0], p[0] + (H.len || 6) * M);
      return this.nearTargets(p, H.r || 1.6);
    }
    // ---------------- drawing ----------------
    begin(g, view) { g.save(); g.setTransform(view[0], view[1], view[2], view[3], view[4], view[5]); }
    buf(key, w, h) {
      const B = this._bufs || (this._bufs = {}); w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h)); let c = B[key];
      if (!c || c.width !== w || c.height !== h) { c = this.host && this.host.makeCanvas ? this.host.makeCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }); B[key] = c; }
      return c;
    }
    // Night Camp look: draw the effects on their own canvas, add two blurred (down-scaled) copies with additive blending, then the sharp effects on top
    layer(g, view, list, W, H, key) {
      const tlL = key === 'g' ? ['ground'] : ['sorted', 'top'], hasTL = !!(TLm && TLm.has(this, tlL));   // Totem Legend pieces share the pass (and its bloom)
      if (!list.length && !hasTL) return;
      if (A.style !== 'nc' || this.low || !W || !H) { this.begin(g, view); for (const it of list) this.drawItem(g, it); g.restore(); if (hasTL) TLm.draw(this, g, view, tlL); return; }
      const E = this.buf(key, W, H), e = E.getContext('2d');
      e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, W, H);
      this.begin(e, view); for (const it of list) this.drawItem(e, it); e.restore();
      if (hasTL) TLm.draw(this, e, view, tlL);
      const b1 = this.buf(key + '1', W / 5, H / 5), b2 = this.buf(key + '2', W / 14, H / 14), b3 = this.buf(key + '3', W / 34, H / 34);
      for (const [dst, src] of [[b1, E], [b2, b1], [b3, b2]]) { const c = dst.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, dst.width, dst.height); c.imageSmoothingEnabled = true; c.drawImage(src, 0, 0, dst.width, dst.height); }
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter';
      const k2 = key === 'g' ? 0.6 : 1;
      g.globalAlpha = 0.8 * k2; g.drawImage(b3, 0, 0, W, H); g.globalAlpha = 0.85 * k2; g.drawImage(b2, 0, 0, W, H); g.globalAlpha = 0.5 * k2; g.drawImage(b1, 0, 0, W, H);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(E, 0, 0); g.restore();
    }
    drawGround(g, view, W, H) { this.layer(g, view, this.ground, W, H, 'g'); }
    drawTop(g, view, W, H) {
      this.layer(g, view, this.items, W, H, 'e');
      if (this.ui.length) { this.begin(g, view); for (const it of this.ui) this.drawItem(g, it); g.restore(); }
      if (this.flashA > 0 && !this.reduced) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.min(0.55, this.flashA); g.fillStyle = this.flashC; g.fillRect(0, 0, W, H); g.restore(); }
    }
    drawItem(g, it) {
      const k = clamp(it.age / it.life, 0, 1); g.save();
      if (it.x !== undefined) g.translate(it.x, it.y);
      try { it.draw.call(this, g, it, k); } catch (e) { if (VFX.debug) throw e; }
      g.restore();
    }
    drawTargets(g, view, front) {
      this.begin(g, view); const solid0 = g.__solid; g.__solid = true;
      const icons = { stun: 'stars', sleep: 'zzz', confuse: 'swirl', charm: 'hearts', bind: 'chains', slow: 'snail', blind: 'cloud', taunt: 'anger', bleed: 'drop', burn: 'flame', poison: 'bubbles', shock: 'sparks', weak: 'down', mark: 'crosshair', light: 'lightmark', crack: 'crack', dull: 'dull', prey: 'prey', curse: 'skull', puppet: 'eye', music: 'note', coin: 'coin', fear: 'exclaim', web: 'web', clock: 'clock', buff: 'up' };
      const order = this.targets.map((T, i) => i).sort((a, b) => this.targets[b].z - this.targets[a].z), tlS = (TLm && TLm.stKinds) || {};
      order.forEach(i => {
        const T = this.targets[i];
        if (front !== undefined && (T.z <= 0) !== !!front) return;
        if (T.st.dead > 0) return;
        const x = T.x0 + T.dx, y = T.lift, s = T.h, t = this.time;
        g.save(); g.translate(x, T.z); if (T.st.aff_invis && !(T.reveal > 0)) g.globalAlpha = 0.2;
        if (T.pop > 0) { const k = 1 - T.pop / 0.4, sc = Math.max(0.05, E.back(clamp(k, 0, 1))); g.scale(sc, sc); }
        g.save(); g.scale(1, 0.22); circ(g, 0, 0, 150 * (1 - Math.min(0.5, y / 900))); g.fillStyle = 'rgba(10,6,20,0.35)'; g.fill(); g.restore();
        g.save(); g.scale(1, 0.3); circ(g, 0, 0, s * 0.52); g.lineWidth = 7; g.strokeStyle = 'rgba(255,214,74,0.85)'; g.stroke(); g.restore();
        g.translate(0, y);
        const w = T.wob > 0 ? Math.sin(T.wob * 40) * T.wob * 0.45 : 0; g.save(); g.rotate(-w - (T.st.down ? Math.min(1.25, (2.2 - Math.min(2.2, T.st.down)) * 12) : 0));
        const P = T.tint ? pal(T.tint[0]) : null;
        dummy(g, s, T.st.petrify ? ['#3a3a3a', '#9a9a9a', '#d0d0d0'] : null);
        if (P) { g.save(); g.globalAlpha = 0.4; g.fillStyle = P[1]; rrect(g, -s * 0.23, s * 0.49, s * 0.46, s * 0.64, s * 0.16); g.fill(); circ(g, 0, s * 1.27, s * 0.2); g.fill(); g.restore(); }
        if (T.flash > 0) { g.save(); g.globalAlpha = Math.min(1, T.flash / 0.12) * 0.7; g.fillStyle = '#fff'; rrect(g, -s * 0.22, s * 0.5, s * 0.44, s * 0.62, s * 0.16); g.fill(); circ(g, 0, s * 1.27, s * 0.19); g.fill(); g.restore(); }
        if (T.st.freeze && !tlS.freeze) { rrect(g, -s * 0.5, -10, s, s * 1.62, s * 0.14); g.save(); g.globalAlpha = 0.5; ink(g, pal('ice'), 12); g.restore(); poly(g, [[-s * 0.34, s * 1.3], [-s * 0.12, s * 1.48], [-s * 0.36, s * 0.9]]); hiFill(g, pal('ice'), 0.85); }
        if (T.st.cage && !tlS.cage) { for (let j = -2; j <= 2; j++) { g.lineCap = 'round'; g.strokeStyle = '#3a2a14'; g.lineWidth = 18; g.beginPath(); g.moveTo(j * s * 0.24, 0); g.lineTo(j * s * 0.24, s * 1.58); g.stroke(); g.strokeStyle = '#c8a060'; g.lineWidth = 8; g.stroke(); } rrect(g, -s * 0.58, s * 1.55, s * 1.16, 44, 16); ink(g, pal('wood'), 10); }
        if (T.st.root && !tlS.root) { for (let j = -2; j <= 2; j++) { g.save(); g.translate(j * 46, 0); g.rotate(j * 0.18); SP.thorn(g, pal('leaf'), 46); g.restore(); } }
        if (T.st.sticky && !tlS.sticky) { g.save(); g.scale(1, 0.3); circ(g, 0, 0, s * 0.45); g.globalAlpha = 0.75; ink(g, pal('charm'), 10); g.restore(); }
        g.restore();
        const ty = s * (T.st.down ? 0.75 : 1.56), hp = T.hp === undefined ? 1 : T.hp;
        rrect(g, -136, ty, 272, 30, 15); g.fillStyle = 'rgba(26,18,30,0.9)'; g.fill(); if (hp > 0) { rrect(g, -130, ty + 5, 260 * hp, 20, 10); g.fillStyle = '#ff4a5e'; g.fill(); }
        g.save(); g.translate(0, ty + 78); g.scale(1, -1); g.font = '600 54px Mitr, "Noto Sans Thai", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
        let na = 0; for (const k in T.st) if (k.indexOf('aff_') === 0) na++;
        const label = T.st.boss ? 'บอสหุ่นฟางยักษ์' : 'หุ่นฝึก Lv 1', tw = g.measureText(label).width, nameC = T.st.boss ? '#ffa04a' : na >= 2 ? '#ffd84a' : na === 1 ? '#7ac0ff' : '#e8e4f0';   // name colour = tier (white · magic blue · rare yellow · boss orange) circ(g, -tw / 2 - 34, 0, 20); g.fillStyle = '#7ad66a'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#1a2418'; g.stroke();
        g.lineWidth = 12; g.strokeStyle = 'rgba(20,16,30,0.9)'; g.strokeText(label, 0, 0); g.fillStyle = nameC; g.fillText(label, 0, 0); g.restore();
        let iy = ty + 200;
        for (const k in T.st) { const ic = icons[k]; if (!ic || tlS[k]) continue; g.save(); g.translate(0, iy); IC[ic](g, 110, t + i); g.restore(); iy += 140; }
        g.restore();
      });
      g.__solid = solid0; g.restore();
    }
  }
  // straw training dummy (height unit s, stands on y = 0): post, cross bar with straw tufts, burlap sack body, round head, stitched eyes
  function dummy(g, s, sack) {
    const wood = pal('wood'), straw = pal('straw'), S = sack || ['#4a3a26', '#c9b28c', '#efe2c4'];
    rrect(g, -s * 0.05, 0, s * 0.1, s * 0.62, s * 0.03); ink(g, wood, 10);
    for (const d of [-1, 1]) { g.save(); g.translate(d * s * 0.45, s * 0.9); for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(d * s * 0.1, i * s * 0.055); g.lineCap = 'round'; g.lineWidth = 10; g.strokeStyle = straw[0]; g.stroke(); g.lineWidth = 4; g.strokeStyle = straw[1]; g.stroke(); } g.restore(); }
    rrect(g, -s * 0.45, s * 0.86, s * 0.9, s * 0.08, s * 0.04); ink(g, wood, 9);
    rrect(g, -s * 0.22, s * 0.5, s * 0.44, s * 0.62, s * 0.16); ink(g, S, 11);
    g.strokeStyle = S[0]; g.lineWidth = 8; for (const yy of [0.62, 1.02]) { g.beginPath(); g.moveTo(-s * 0.21, s * yy); g.quadraticCurveTo(0, s * (yy - 0.035), s * 0.21, s * yy); g.stroke(); }
    circ(g, 0, s * 0.8, s * 0.085); g.lineWidth = 9; g.strokeStyle = '#b8402c'; g.stroke(); circ(g, 0, s * 0.8, s * 0.025); g.fillStyle = '#b8402c'; g.fill();
    circ(g, 0, s * 1.27, s * 0.19); ink(g, S, 11);
    g.strokeStyle = S[0]; g.lineWidth = 9; g.lineCap = 'round';
    for (const ex of [-0.075, 0.075]) { const cx = ex * s, cy = s * 1.29, e = s * 0.035; g.beginPath(); g.moveTo(cx - e, cy - e); g.lineTo(cx + e, cy + e); g.moveTo(cx + e, cy - e); g.lineTo(cx - e, cy + e); g.stroke(); }
    g.beginPath(); g.moveTo(-s * 0.06, s * 1.19); g.lineTo(s * 0.06, s * 1.19); g.stroke();
  }
  function drawNum(g, it, k) {
    const pop = k < 0.14 ? E.back(k / 0.14) : 1, a = k > 0.72 ? 1 - (k - 0.72) / 0.28 : 1, sz = it.crit ? 196 : it.dot ? 108 : 154;
    g.translate(0, E.out(k) * 150); g.scale(pop, -pop); g.transform(1, 0, -0.2, 1, 0, 0); g.globalAlpha = a; g.lineJoin = 'round';
    if (it.crit) { g.save(); g.rotate(-0.12); starPath(g, 11, sz * 1.05, sz * 0.62, 0.2); g.fillStyle = '#ff8a1a'; g.fill(); starPath(g, 11, sz * 0.78, sz * 0.48, 0.5); g.fillStyle = '#ffc53a'; g.fill(); g.restore(); }
    g.font = '700 ' + sz + 'px Mitr, "Noto Sans Thai", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = sz * 0.2; g.strokeStyle = '#2a1830'; g.strokeText(String(it.v), 0, 0);
    g.fillStyle = it.hero ? '#ff6a5e' : it.crit ? '#fff4a8' : it.dot ? '#ffa8c8' : '#ffffff'; g.fillText(String(it.v), 0, 0);
  }
  function streaks(g, r, th, a0, a1) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,0.8)';
    for (let s = 0; s < 3; s++) { const rr2 = r - th * (0.18 + 0.17 * s), f0 = 0.28 + 0.16 * s; g.beginPath(); g.arc(0, 0, Math.max(1, rr2), a0 + (a1 - a0) * f0, a0 + (a1 - a0) * 0.96, a1 < a0); g.lineWidth = Math.max(2, th * (0.075 - s * 0.017)); g.stroke(); }
    g.restore();
  }
  // ---------------- particle debris (shared) ----------------
  function debris(fx, x, y, o) {
    const n = Math.round((o.n || 8) * (fx.low ? 0.5 : 1)), P = o.pal;
    for (let i = 0; i < n; i++) {
      const a = (o.dir === undefined ? rr(0, TAU) : (o.dir + rr(-o.spread || -0.6, o.spread || 0.6))), sp = rr(0.5, 1) * (o.speed || 1400);
      fx.add({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + (o.up || 0), g: o.grav === undefined ? 3200 : o.grav, rot: rr(0, TAU), vr: rr(-12, 12), sz: (o.size || 26) * rr(0.6, 1.2), spr: o.spr || 'rock', pal: P, life: (o.life || 0.5) * rr(0.7, 1.2), seed: rnd() < 0.5 ? 1 : -1,
        step(it, dt) { it.x += it.vx * dt; it.y += it.vy * dt; it.vy -= it.g * dt; it.rot += it.vr * dt; if (it.y < 0 && it.g > 0) { it.y = 0; it.vy *= -0.3; it.vx *= 0.6; } },
        draw(g, it, k) { g.rotate(it.rot); g.globalAlpha = 1 - k * k; const S = SP[it.spr] || SP.rock; S(g, it.P, it.sz * (1 - k * 0.3), it.age, it.seed); } });
    }
  }
  // ---------------- layer types ----------------
  const TY = {};
  VFX.prototype.TY = TY;
  // tl: a Totem Legend effect (vfx_tl.js FX[fx]), written in TL units; hits as usual through L.hit
  TY.tl = function (L, run) {
    if (!TLm) return;
    TLm.fire(this, L, run);
    if (L.hit) this.react(L, this.hitSel(L, this.pos(L.hitAt || L.at || 't1', L)));
  };
  // slash: crescent arc around a point. r (units), a0 -> a1 (deg), th thickness, style crescent|claw|double|cross|circle|fan|zig|moon
  TY.slash = function (L, run) {
    const p = this.pos(L.at || 'chest', L), styles = { claw: 3, fan: L.n || 4 };
    const hs = L.abs ? 1 : this.hs();
    const base = { x: p[0], y: p[1], life: L.life || 0.22, pal: L.pal, r: (L.r || 420) * hs, a0: (L.a0 === undefined ? 130 : L.a0) * D2R, a1: (L.a1 === undefined ? -40 : L.a1) * D2R, th: (L.th || 90) * hs, tilt: (L.tilt || 0) * D2R, sy: L.sy || 1, style: L.style || 'crescent', n: L.n || 1, glow: L.glow,
      draw(g, it, k) {
        const rev = E.out(clamp(k / 0.45, 0, 1)), fade = k < 0.45 ? 1 : 1 - (k - 0.45) / 0.55;
        g.rotate(it.tilt); g.scale(1, it.sy); g.globalAlpha = Math.max(0, fade);
        const arcs = it.style === 'claw' ? [[0, 1], [-0.16, 0.8], [0.16, 0.8]] : it.style === 'double' ? [[0, 1], [-0.22, 0.75]] : it.style === 'fan' ? Array.from({ length: it.n }, (_, j) => [(j - (it.n - 1) / 2) * 0.14, 0.7]) : [[0, 1]];
        for (const [off, w] of arcs) {
          const r = it.r * (1 + off * 0.6), a1 = it.a0 + (it.a1 - it.a0) * rev, th = it.th * w * (0.55 + 0.45 * fade);
          if (A.style === 'nc') {
            crescentPath(g, r, it.a0 + off, a1 + off * 0.5, th);
            const gr = g.createRadialGradient(0, 0, Math.max(1, r - th), 0, 0, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.28, it.P[2]); gr.addColorStop(0.7, it.P[1]); gr.addColorStop(1, it.P[0]);
            g.fillStyle = gr; g.fill(); streaks(g, r, th, it.a0 + off, a1 + off * 0.5);
          } else {
            crescentPath(g, r, it.a0 + off, a1 + off * 0.5, th); ink(g, it.P, 12);
            crescentPath(g, r - th * 0.12, it.a0 + off + (a1 - it.a0) * 0.3, a1 + off * 0.5, th * 0.4, 0.75); hiFill(g, it.P);
          }
        }
        if (it.style === 'cross') { g.scale(1, -1); crescentPath(g, it.r, it.a0, it.a0 + (it.a1 - it.a0) * rev, it.th * (0.55 + 0.45 * fade)); ink(g, it.P, 12); }
        if (it.style === 'moon') { g.globalAlpha *= 0.5; circ(g, 0, 0, it.r * 0.45 * rev); ink(g, it.P, 8, 2); }
        if (k < 0.5) { const a = it.a0 + (it.a1 - it.a0) * rev; g.save(); g.translate(Math.cos(a) * it.r, Math.sin(a) * it.r); if (A.style === 'nc') SP.twinkle(g, it.P, 90 * (1 - k), it.age); else SP.ember(g, it.P, 34 * (1 - k)); g.restore(); }
      } };
    if (L.style === 'circle') { base.a0 = (L.a0 || 0) * D2R; base.a1 = base.a0 + (L.dir || -1) * 350 * D2R; }
    const it = this.add(base);
    this.react(L, this.hitSel(L, [p[0] + (L.reach || 2) * M * 0.5, p[1]]));
    if (L.sparks) debris(this, p[0] + Math.cos(base.a1) * base.r, p[1] + Math.sin(base.a1) * base.r, { n: L.sparks, spr: L.spark || 'ember', pal: it.P, size: 22, speed: 900, grav: 600, life: 0.35 });
  };
  // thrust: tapered spike forward from a point. len (m), w, style lance|drill|needle|kick|claw
  TY.thrust = function (L) {
    const p = this.pos(L.at || 'hand', L), len = (L.len || 3) * M, w = L.w || 70, ang = (L.ang || 0) * D2R;
    this.add({ x: p[0], y: p[1], life: L.life || 0.24, pal: L.pal, len, w, ang, style: L.style || 'lance', n: L.n || 1,
      draw(g, it, k) {
        const grow = E.out(clamp(k / 0.35, 0, 1)), fade = k < 0.4 ? 1 : 1 - (k - 0.4) / 0.6; g.rotate(it.ang); g.globalAlpha = fade;
        for (let j = 0; j < it.n; j++) {
          const off = (j - (it.n - 1) / 2) * it.w * 1.3, L2 = it.len * grow * (1 - Math.abs(off) / (it.w * 6));
          if (it.style === 'kick' || it.style === 'smear') { g.beginPath(); g.moveTo(0, off - it.w); g.lineTo(L2, off - it.w * 0.2); g.lineTo(L2 + it.w * 0.6, off); g.lineTo(L2, off + it.w * 0.2); g.lineTo(0, off + it.w); g.closePath(); ink(g, it.P, 12); }
          else { poly(g, [[0, off - it.w * 0.5], [L2, off], [0, off + it.w * 0.5], [-it.w * 0.4, off]]); ink(g, it.P, 12); poly(g, [[it.w * 0.2, off - it.w * 0.15], [L2 * 0.85, off], [it.w * 0.2, off + it.w * 0.15]]); hiFill(g, it.P); }
          if (it.style === 'drill') { g.strokeStyle = it.P[0]; g.lineWidth = 8; for (let s = 1; s < 6; s++) { const x = L2 * s / 6; g.beginPath(); g.moveTo(x, off - it.w * 0.45 * (1 - s / 6)); g.lineTo(x + 40, off + it.w * 0.45 * (1 - s / 6)); g.stroke(); } }
          if (k < 0.5) { g.save(); g.translate(L2, off); g.scale(1, 1.6); circ(g, 0, 0, it.w * 0.6 * (0.6 + k)); g.lineWidth = 10; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = 5; g.strokeStyle = it.P[2]; g.stroke(); g.restore(); }
        }
        g.strokeStyle = it.P[0]; g.globalAlpha *= 0.6; g.lineWidth = 6; for (let s = 0; s < 4; s++) { const y = (s - 1.5) * it.w * 0.9; g.beginPath(); g.moveTo(-it.w * 2 + s * 30, y); g.lineTo(-it.w * 0.6, y); g.stroke(); }
      } });
    this.react(L, L.hit && L.hit.sel === 'line' ? this.lineTargets(p[0], p[0] + len) : this.hitSel(L, [p[0] + len, p[1]]));
  };
  // cut: straight anime cut mark (pointed ends, thick middle) across a point. ang (deg), len (m), w, n parallel cuts with gap (units), dl delay between cuts
  TY.cut = function (L) {
    const p = this.pos(L.at || 't1', L), n = L.n || 1;
    for (let j = 0; j < n; j++) {
      const off = (j - (n - 1) / 2) * (L.gap || 90);
      this.add({ x: p[0], y: p[1], life: (L.life || 0.3) + j * (L.dl || 0.04), pal: L.pal, ang: ((L.ang === undefined ? -30 : L.ang) + (L.fan || 0) * (j - (n - 1) / 2)) * D2R, len: (L.len || 2.4) * M, w: L.w || 46, off, d: j * (L.dl || 0.04),
        draw(g, it, k) {
          const t = it.age - it.d; if (t < 0) return;
          const kk = clamp(t / (it.life - it.d), 0, 1), grow = E.out(clamp(kk / 0.2, 0, 1)), thin = kk < 0.35 ? 1 : 1 - (kk - 0.35) / 0.65;
          g.rotate(it.ang); g.translate(0, it.off);
          const x0 = -it.len / 2, x1 = x0 + it.len * grow, w = it.w * (0.2 + 0.8 * thin), mx = (x0 + x1) / 2;
          g.globalAlpha = Math.min(1, thin * 1.6);
          g.beginPath(); g.moveTo(x0, 0); g.quadraticCurveTo(mx, w, x1, 0); g.quadraticCurveTo(mx, -w, x0, 0); g.closePath(); ink(g, it.P, 10);
          g.beginPath(); g.moveTo(x0 + (x1 - x0) * 0.12, 0); g.quadraticCurveTo(mx, w * 0.32, x1 - (x1 - x0) * 0.06, 0); g.quadraticCurveTo(mx, -w * 0.32, x0 + (x1 - x0) * 0.12, 0); hiFill(g, it.P, 1);
          if (kk < 0.3) { g.save(); g.translate(x1, 0); SP.ember(g, it.P, 46 * (1 - kk)); g.restore(); }
        } });
    }
    this.react(L, this.hitSel(L, p));
  };
  // projectile. spr, size, to, speed (units/s), motion line|arc|home|zig|boomer|spiral|wave|fall|bounce|orbitout, count, spread (deg), gap (s), trail ribbon|dots|puff|spark|ghost|none, pierce, hitfx (layer list)
  TY.proj = function (L, run) {
    const n = L.count || 1;
    for (let j = 0; j < n; j++) {
      const go = () => {
        const p0 = this.pos(L.from || 'hand'), dest = L.to === 'each' ? 't' + (j % 3 + 1) : L.to === 'rand' ? 't' + (1 + Math.floor(rnd() * 3)) : (L.to || 't1');
        const tgt = /^t[123]/.test(dest) ? +dest[1] - 1 : (L.nohit || (typeof dest === 'string' && !/^(front|sky)/.test(dest)) ? -2 : -1);
        const spread = L.to === 'each' || L.to === 'rand' ? 0 : (L.spread || 0) * D2R * (n > 1 ? (j / (n - 1) - 0.5) : 0);
        let p1 = this.pos(dest, L);
        if (spread) { const dx = p1[0] - p0[0], dy = p1[1] - p0[1], d = Math.hypot(dx, dy); const a = Math.atan2(dy, dx) + spread; p1 = [p0[0] + Math.cos(a) * d, p0[1] + Math.sin(a) * d]; }
        const it = this.add({ x: p0[0], y: p0[1], sx: p0[0], sy: p0[1], tx: p1[0], ty: p1[1], tgt, j, life: 6, pal: L.pal, spr: L.spr || 'orb', sz: (L.size || 60) * (A.style === 'nc' ? ((L.size || 60) < 60 ? 1.6 : 1.2) : 1), sp: L.speed || 2600, mo: L.motion || 'line', trail: [], tr: L.trail || 'ribbon', pierce: L.pierce, spin: L.spin || 0, L, run, dist: 0, hits: {}, phase: rr(0, TAU), ang: 0,
          step(it, dt) {
            const d = Math.hypot(it.tx - it.sx, it.ty - it.sy) || 1, f = clamp((it.dist += it.sp * dt) / d, 0, 1.4), ux = (it.tx - it.sx) / d, uy = (it.ty - it.sy) / d;
            let x = it.sx + (it.tx - it.sx) * f, y = it.sy + (it.ty - it.sy) * f;
            if (it.tgt >= 0 && (it.mo === 'home' || it.mo === 'line')) { const q = this.tpos(it.tgt); it.tx = q[0]; it.ty = q[1]; }
            if (it.mo === 'arc') y += Math.sin(Math.min(1, f) * Math.PI) * d * 0.35;
            if (it.mo === 'home') { const w = Math.sin(Math.min(1, f) * Math.PI) * 260 * (it.j % 2 ? 1 : -1) * (1 + it.j * 0.3); x += -uy * w; y += ux * w; }
            if (it.mo === 'zig') { const w = Math.sin(f * 18 + it.phase) * 70; x += -uy * w; y += ux * w; }
            if (it.mo === 'wave') { const w = Math.sin(f * 9 + it.phase) * 90; x += -uy * w; y += ux * w; }
            if (it.mo === 'spiral') { const w = 120 * Math.sin(f * 14), v = 120 * Math.cos(f * 14); x += -uy * w; y += ux * w + v * 0.3; }
            if (it.mo === 'boomer') { const back = f > 1 ? 1 - (f - 1) / 0.4 : 1; if (f > 1) { x = it.sx + (it.tx - it.sx) * back; y = it.sy + (it.ty - it.sy) * back + Math.sin((f - 1) * 7) * 120; } else y += Math.sin(f * Math.PI) * 160; }
            if (it.mo === 'bounce') y += Math.abs(Math.sin(f * Math.PI * 3)) * 220 * (1 - f);
            it.ang = Math.atan2(y - it.y, x - it.x) || it.ang;
            if (it.tr !== 'none') { it.trail.push([it.x, it.y, it.age]); if (it.trail.length > 14) it.trail.shift(); }
            it.x = x; it.y = y;
            // contact with targets on the way (pierce) or at the end
            if (it.tgt > -2) this.targets.forEach((T, i) => {
              if (it.hits[i]) return; const q = this.tpos(i); const near = Math.abs(q[0] - it.x) < 90 && Math.abs(q[1] - it.y) < 340;
              if (near && (it.pierce || i === it.tgt || (it.tgt < 0 && f >= 1))) { it.hits[i] = 1; this.impact(it, i); }
            });
            const end = it.mo === 'boomer' ? 1.4 : 1;
            if (f >= end) {
              if (it.tgt === -1 && !Object.keys(it.hits).length && it.L.groundfx !== false) this.impact(it, -1);
              if (it.tgt >= 0 && !it.hits[it.tgt]) { it.hits[it.tgt] = 1; this.impact(it, it.tgt); }
              if (it.L.endfx) for (const H of it.L.endfx) this.spawn(Object.assign({ pal: it.L.pal }, H, { at: H.at || [it.x, it.y], t: 0 }), it.run || { rec: {} });
              it.dead = true;
            }
          },
          draw(g, it, k) {
            if (it.trail.length > 1 && it.tr !== 'none') {
              g.save(); g.translate(-it.x, -it.y);
              if (it.tr === 'ribbon') { for (let i = 1; i < it.trail.length; i++) { const a = it.trail[i - 1], b = it.trail[i], w = it.sz * 0.9 * i / it.trail.length; g.globalAlpha = 0.85 * i / it.trail.length; g.lineCap = 'round'; g.strokeStyle = it.P[0]; g.lineWidth = w + 10; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = it.P[1]; g.lineWidth = w; g.stroke(); } }
              else for (let i = 0; i < it.trail.length; i += (it.tr === 'dots' ? 2 : 1)) { const a = it.trail[i], f = i / it.trail.length; g.save(); g.translate(a[0], a[1]); g.globalAlpha = f * 0.8; const S = it.tr === 'puff' ? SP.puff : it.tr === 'spark' ? SP.ember : it.tr === 'ghost' ? SP[it.spr] : SP.orb; if (it.tr === 'ghost') g.rotate(it.ang); S(g, it.P, it.sz * (it.tr === 'ghost' ? 1 : 0.35) * f, it.age); g.restore(); }
              g.restore();
            }
            if (!it.L.upright) g.rotate(it.spin ? it.age * it.spin : it.ang); else g.scale(it.x < it.tx ? 1 : -1, 1);
            (SP[it.spr] || SP.orb)(g, it.P, it.sz, it.age);
          } });
      };
      if (L.gap && j > 0) this.add({ life: L.gap * j + 0.001, step(it) { if (it.age >= it.life - 0.0005 && !it.done) { it.done = 1; go(); } }, draw() { } });
      else go();
    }
  };
  VFX.prototype.impact = function (it, i) {
    const L = it.L, run = it.run || { rec: {} };
    const at = i >= 0 ? this.tpos(i) : [it.x, it.y];
    if (i >= 0 && L.hit) this.hit(i, L.hit);
    for (const H of (L.hitfx || [{ type: 'burst', n: 8, r: 150 }])) this.spawn(Object.assign({ pal: L.pal }, H, { at: H.at || at, from: H.from || at, t: 0, tid: H.at || i < 0 ? undefined : i }), run);
    if (L.shakeHit && this.host && !this.reduced) this.host.shake(L.shakeHit[0], L.shakeHit[1]);
  };
  // burst: impact flash. style star|pop|flower|spike|cross|ring|splat|kapow|petal, r, n spikes, debris {spr, n, speed}
  TY.burst = function (L) {
    const p = this.pos(L.at || 't1', L), big = A.style === 'nc' ? 1.3 : 1;
    this.add({ x: p[0], y: p[1], life: (L.life || 0.3) * (A.style === 'nc' ? 1.25 : 1), pal: L.pal, r: (L.r || 160) * big, n: L.n || 8, style: L.style || 'star', rot: rr(0, 1), flat: L.flat,
      draw(g, it, k) {
        const s = E.out(clamp(k / 0.4, 0, 1)), a = 1 - k; g.globalAlpha = a; if (it.flat) g.scale(1, 0.38); g.rotate(it.rot);
        if (it.style === 'ring') { circ(g, 0, 0, it.r * (0.4 + s)); g.lineWidth = 26 * a + 6; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = 12 * a + 2; g.strokeStyle = it.P[2]; g.stroke(); return; }
        if (it.style === 'flower' || it.style === 'petal') { for (let i = 0; i < it.n; i++) { g.save(); g.rotate(i * TAU / it.n); g.translate(it.r * 0.5 * s, 0); leafPath(g, it.r * 0.7 * s, it.r * 0.28 * s); ink(g, it.P, 10); g.restore(); } circ(g, 0, 0, it.r * 0.25 * s); ink(g, it.P, 8, 2); return; }
        if (it.style === 'splat') { g.beginPath(); for (let i = 0; i < it.n * 2; i++) { const ang = i * Math.PI / it.n, r = it.r * s * (i % 2 ? 0.55 : 0.9 + 0.25 * Math.sin(i * 3.1)); i ? g.lineTo(Math.cos(ang) * r, Math.sin(ang) * r) : g.moveTo(r, 0); } g.closePath(); ink(g, it.P, 12); circ(g, -it.r * 0.15, it.r * 0.1, it.r * 0.25 * s); hiFill(g, it.P); return; }
        const ro = it.r * (0.5 + s * 0.7), ri = ro * (it.style === 'spike' ? 0.25 : it.style === 'kapow' ? 0.62 : 0.42);
        starPath(g, it.n, ro, ri, 0); ink(g, it.P, 14 * a + 4);
        starPath(g, it.n, ro * 0.55, ri * 0.55, 0.2); hiFill(g, it.P);
        if (it.style === 'cross') { g.rotate(Math.PI / 4); poly(g, [[-ro * 1.2, -12], [ro * 1.2, -12], [ro * 1.2, 12], [-ro * 1.2, 12]]); ink(g, it.P, 6, 2); }
        if (A.style === 'nc') {
          if (it.style !== 'kapow') { const R2 = ro * 1.7 * (1 - k * 0.3), gr = g.createRadialGradient(0, 0, 0, 0, 0, R2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.15)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; circ(g, 0, 0, R2); g.fill(); g.restore(); }
          g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
          for (let i = 0; i < 7; i++) { const ang = it.rot * 7 + i * 0.9, r0 = ro * (0.35 + 0.9 * s), r1 = r0 + ro * 0.55 * (1 - k); g.beginPath(); g.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0); g.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1); g.lineWidth = 11 * (1 - k) + 2; g.strokeStyle = it.P[2]; g.stroke(); }
          g.restore();
          for (let i = 0; i < 3; i++) { const ang = it.rot * 5 + i * 2.1, rad = ro * (0.55 + 0.45 * s); g.save(); g.translate(Math.cos(ang) * rad, Math.sin(ang) * rad); SP.twinkle(g, it.P, ro * 0.42 * (1 - k * 0.5), it.age); g.restore(); }
        }
      } });
    if (L.debris !== false) debris(this, p[0], p[1], Object.assign({ n: 6, spr: 'ember', pal: pal(L.pal), size: 24, speed: 1100, grav: 1600, life: 0.4 }, L.debris || {}, { pal: pal((L.debris && L.debris.pal) || L.pal) }));
    if (L.flash && !this.reduced) { this.flashA = Math.max(this.flashA, L.flash); this.flashC = pal(L.pal)[2]; }
    this.react(L.hit && L.style === 'kapow' ? Object.assign({}, L, { hit: Object.assign({ crit: 1 }, L.hit) }) : L, this.hitSel(L, p));
  };
  TY.debris = function (L) { const p = this.pos(L.at || 't1', L); debris(this, p[0], p[1], Object.assign({}, L, { pal: pal(L.pal) })); };
  // ring: expanding ellipse on the ground (or vertical). style solid|dash|double|wave|spike|rune
  TY.ring = function (L) {
    const p = this.pos(L.at || 'feet', L), gr = L.ground !== false;
    this.add({ x: p[0], y: p[1], life: L.life || 0.45, pal: L.pal, r0: (L.r0 || 0.3) * M, r1: (L.r || 3) * M, w: L.w || 40, style: L.style || 'solid', gr,
      draw(g, it, k) {
        const r = lerp(it.r0, it.r1, E.out(k)), a = 1 - k; g.globalAlpha = a; if (it.gr) g.scale(1, 0.32);
        if (it.style === 'spike') { starPath(g, 16, r, r * 0.86, k); g.lineWidth = it.w * a + 6; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = it.w * 0.4 * a + 2; g.strokeStyle = it.P[1]; g.stroke(); return; }
        if (it.style === 'wave') { g.beginPath(); for (let i = 0; i <= 64; i++) { const ang = i / 64 * TAU, rr2 = r * (1 + 0.05 * Math.sin(ang * 10 + k * 20)); i ? g.lineTo(Math.cos(ang) * rr2, Math.sin(ang) * rr2) : g.moveTo(rr2, 0); } g.closePath(); }
        else circ(g, 0, 0, r);
        if (it.style === 'dash') g.setLineDash([r * 0.2, r * 0.12]);
        g.lineWidth = it.w * (0.4 + a) + 8; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = it.w * (0.4 + a) * 0.5; g.strokeStyle = it.P[1]; g.stroke();
        if (A.style === 'nc') { g.lineWidth = Math.max(2, it.w * (0.4 + a) * 0.16); g.strokeStyle = '#ffffff'; g.stroke(); }
        if (it.style === 'double') { circ(g, 0, 0, r * 0.75); g.lineWidth = it.w * 0.5 * a + 4; g.strokeStyle = it.P[0]; g.stroke(); }
        if (it.style === 'rune') { g.setLineDash([]); for (let i = 0; i < 8; i++) { const ang = i * TAU / 8 + k * 2; g.save(); g.translate(Math.cos(ang) * r, Math.sin(ang) * r); g.rotate(ang); poly(g, [[0, 26], [22, -14], [-22, -14]]); ink(g, it.P, 6, 2); g.restore(); } }
      } }, gr);
    this.react(L, this.hitSel(L, p));
  };
  // nova: spikes erupting along a circle (mode ring) or a line (mode line, len m). spr crystal|rock|thorn|ray|flame|bone|bubble|geyser
  TY.nova = function (L) {
    const p = this.pos(L.at || 'feet', L), n = Math.round((L.n || 10) * (this.low ? 0.6 : 1)), mode = L.mode || 'ring';
    for (let i = 0; i < n; i++) {
      let x, y, delay;
      if (mode === 'line') { const f = (i + 0.5) / n; x = p[0] + f * (L.len || 5) * M; y = 0; delay = f * (L.sweep || 0.35); }
      else { const a = i / n * TAU; x = p[0] + Math.cos(a) * (L.r || 2) * M; y = Math.sin(a) * (L.r || 2) * M * 0.32; delay = rr(0, L.sweep || 0.12); }
      const sz = (L.size || 70) * rr(0.75, 1.25), spr = L.spr || 'crystal';
      this.add({ x, y: Math.max(y, -50), life: (L.life || 0.6) + delay, d: delay, pal: L.pal, sz, spr, tilt: rr(-0.25, 0.25),
        draw(g, it, k) { const t = it.age - it.d; if (t < 0) return; const kk = t / (it.life - it.d), up = E.back(clamp(kk / 0.3, 0, 1)), a = kk > 0.7 ? 1 - (kk - 0.7) / 0.3 : 1; g.globalAlpha = a; g.rotate(it.tilt); g.scale(1, up); if (it.spr === 'flame') { g.scale(0.6, 1.35); g.rotate(Math.PI / 2); flame(g, it.P, it.sz * 0.6, Math.sin(it.age * 12 + it.tilt * 9) * 0.35, 10); } else if (it.spr === 'geyser') { rrect(g, -it.sz * 0.4, 0, it.sz * 0.8, it.sz * 2.6, it.sz * 0.4); ink(g, it.P, 10); SP.puff(g, it.P, it.sz * 0.6); } else (SP[it.spr] || SP.crystal)(g, it.P, it.sz, it.age, 1); } });
    }
    this.react(L, L.hit && L.hit.sel === 'line' ? this.lineTargets(p[0], p[0] + (L.len || 5) * M) : this.hitSel(L, p));
  };
  // zone: looping ground area. kind fire|poison|ice|sand|light|lava|acid|water|thorn|shadow|storm|flower|sticky|frost|chi|blood
  TY.zone = function (L) {
    const p = this.pos(L.at || 'feet', L), r = (L.r || 3) * M, kind = L.kind || 'fire', tick = L.tick || 0;
    const z = this.add({ x: p[0], y: p[1], life: L.life || 2.5, pal: L.pal, r, kind, sd: rr(0, 99), tick, nextTick: 0.3, L,
      step(it, dt) { if (it.tick && it.age >= it.nextTick && it.age < it.life - 0.3) { it.nextTick += it.tick; const ids = this.nearTargets([it.x, 0], it.r / M); for (const i of ids) { this.hit(i, Object.assign({ dot: 1 }, it.L.hit || {})); if (it.L.pullIn) this.targets[i].pullTo = it.x; } } },
      draw(g, it, k) {
        const fin = clamp(it.age / 0.25, 0, 1), fout = k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1, a = fin * fout; g.globalAlpha = a;
        if (A.style === 'nc') {
          g.save(); g.scale(1, 0.34);
          const R0 = it.r * (0.72 + 0.28 * fin), sd = it.sd;
          const blob = (Rr, amp, ph) => { g.beginPath(); for (let i = 0; i <= 48; i++) { const an = i / 48 * TAU, r2 = Rr * (1 + amp * Math.sin(an * 5 + sd + ph) + amp * 0.6 * Math.sin(an * 9 - sd * 1.3 + ph)); i ? g.lineTo(Math.cos(an) * r2, Math.sin(an) * r2) : g.moveTo(Math.cos(an) * r2, Math.sin(an) * r2); } g.closePath(); };
          const soft = it.kind === 'shadow' || it.kind === 'wind' || it.kind === 'storm' || it.kind === 'sand';
          g.globalAlpha = a * (soft ? 0.5 : 0.88); blob(R0, 0.06, 0); g.fillStyle = it.P[0]; g.fill();
          blob(R0 * 0.82, 0.07, 1.7); g.fillStyle = it.P[1]; g.fill();
          g.lineCap = 'round'; g.globalAlpha = a * 0.85;
          for (let i = 0; i < 4; i++) { const r2 = R0 * (0.2 + 0.14 * i), a0 = sd + i * 1.9 + it.age * (i % 2 ? 0.5 : -0.4); g.beginPath(); g.arc(0, 0, r2, a0, a0 + 2.2); g.lineWidth = R0 * 0.055; g.strokeStyle = it.P[2]; g.stroke(); }
          if (it.kind === 'lava' || it.kind === 'fire') for (let i = 0; i < 5; i++) { const an = sd * 3 + i * 1.3, r2 = R0 * (0.35 + 0.08 * i); g.beginPath(); g.ellipse(Math.cos(an) * r2, Math.sin(an) * r2, R0 * 0.08, R0 * 0.06, 0, 0, TAU); g.fillStyle = 'rgba(90,16,10,0.6)'; g.fill(); }
          g.restore();
        } else { g.save(); g.scale(1, 0.3); circ(g, 0, 0, it.r * (0.7 + 0.3 * fin)); g.save(); g.globalAlpha *= 0.42; g.fillStyle = it.P[1]; g.fill(); g.restore(); g.lineWidth = 16; g.strokeStyle = it.P[0]; g.setLineDash(it.kind === 'sand' || it.kind === 'storm' ? [60, 40] : []); g.stroke(); g.restore(); }
        const t = it.age; let s = it.sd;
        const rn = () => (s = (s * 9301 + 49297) % 233280) / 233280;
        const cnt = this.low ? 6 : 11;
        for (let i = 0; i < cnt; i++) {
          const ang = rn() * TAU, rad = Math.sqrt(rn()) * it.r * 0.85, x = Math.cos(ang) * rad, y = Math.sin(ang) * rad * 0.3, ph = rn();
          g.save(); g.translate(x, y);
          if (it.kind === 'fire' && A.style === 'nc') { const q = (t * 1.25 + ph) % 1, h = Math.sin(q * Math.PI); g.scale(h, h); g.rotate(Math.PI / 2); flame(g, it.P, Math.min(95, it.r * 0.2), Math.sin(t * 8 + ph * 7) * 0.3, 8); }   // NC: flame tongues pop up and die all over the field
          else if (it.kind === 'fire' || it.kind === 'lava' || it.kind === 'blood') { const h = 0.7 + 0.3 * Math.sin(t * 10 + ph * 9); g.rotate(Math.PI / 2); flame(g, it.P, 46 * h, Math.sin(t * 8 + ph * 7) * 0.3, 8); }
          else if (it.kind === 'poison' || it.kind === 'acid' || it.kind === 'water') { const q = (t * 0.9 + ph) % 1; g.translate(0, q * 160); g.globalAlpha *= 1 - q; SP.bubble(g, it.P, 22 + 22 * ph); }
          else if (it.kind === 'ice' || it.kind === 'frost') { SP.crystal(g, it.P, 22 + ph * 18); }
          else if (it.kind === 'sand' || it.kind === 'storm' || it.kind === 'wind') { g.rotate(t * 3 + ph * 6); g.lineWidth = 10; g.strokeStyle = it.P[0]; g.beginPath(); g.arc(0, 0, 40 + ph * 30, 0, 2.2); g.stroke(); g.lineWidth = 4; g.strokeStyle = it.P[2]; g.stroke(); }
          else if (it.kind === 'light' || it.kind === 'chi') { const q = (t * 0.8 + ph) % 1; g.translate(0, q * 260); g.globalAlpha *= 1 - q; SP.star(g, it.P, 18 + ph * 14, t); }
          else if (it.kind === 'flower') { const q = clamp(t * 2 - ph, 0, 1); g.scale(q, q); SP.flower(g, it.P, 34); }
          else if (it.kind === 'thorn') { SP.thorn(g, it.P, 30 + ph * 16); }
          else if (it.kind === 'shadow') { const q = (t * 0.7 + ph) % 1; g.translate(0, q * 200); g.globalAlpha *= 1 - q; SP.puff(g, it.P, 30); }
          else if (it.kind === 'sticky') { ell(g, 0, 0, 40, 14); ink(g, it.P, 6); }
          g.restore();
        }
      } }, true);
    if (L.hit && !tick) this.react(L, this.nearTargets([p[0], 0], (L.r || 3) + 0.5));
    return z;
  };
  // pillar: vertical column. kind light|water|rock|fire|wind|ice|shadow, w (units), h (units)
  TY.pillar = function (L) {
    const p = this.pos(L.at || 't1.feet', L);
    this.add({ x: p[0], y: 0, life: L.life || 0.6, pal: L.pal, w: L.w || 180, h: L.h || 1500, kind: L.kind || 'light',
      draw(g, it, k) {
        const up = E.out(clamp(k / 0.25, 0, 1)), a = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1, w = it.w * (k > 0.6 ? a : 1); g.globalAlpha = a;
        if (it.kind === 'rock') { poly(g, [[-w * 0.5, 0], [-w * 0.32, it.h * 0.55 * up], [0, it.h * 0.7 * up], [w * 0.36, it.h * 0.5 * up], [w * 0.5, 0]]); ink(g, it.P, 14); poly(g, [[-w * 0.15, it.h * 0.1], [-w * 0.1, it.h * 0.5 * up], [w * 0.05, it.h * 0.55 * up]]); hiFill(g, it.P, 0.6); return; }
        if (it.kind === 'fire') { g.save(); g.translate(0, it.h * 0.35 * up); g.rotate(Math.PI / 2); g.scale(it.h / 700 * up, w / 200); flame(g, it.P, 200, Math.sin(it.age * 14) * 0.2, 12 * 200 / Math.max(80, w)); g.restore(); return; }
        rrect(g, -w / 2, 0, w, it.h * up, w * 0.45); ink(g, it.P, 14);
        rrect(g, -w * 0.18, 0, w * 0.36, it.h * up * 0.97, w * 0.18); hiFill(g, it.P);
        if (it.kind === 'water' || it.kind === 'wind') { g.save(); g.translate(0, it.h * up); SP.puff(g, it.P, w * 0.7); g.restore(); }
        g.save(); g.scale(1, 0.3); circ(g, 0, 0, w * (0.8 + up * 0.4)); g.lineWidth = 14; g.strokeStyle = it.P[0]; g.stroke(); g.restore();
      } });
    this.react(L, this.hitSel(L, p));
  };
  // bolt: lightning strike from the sky (from: 'sky') or between two points. n strikes over time with every
  TY.bolt = function (L) {
    const p1 = this.pos(L.at || 't1', L), p0 = L.from && L.from !== 'sky' ? this.pos(L.from) : [p1[0] + rr(-120, 120), 2300];
    const pts = [p0]; const segs = L.segs || 9;
    for (let i = 1; i < segs; i++) { const f = i / segs; pts.push([lerp(p0[0], p1[0], f) + rr(-90, 90), lerp(p0[1], p1[1], f) + rr(-30, 30)]); }
    pts.push(p1);
    this.add({ life: L.life || 0.32, pal: L.pal || 'bolt', pts, w: L.w || 36, br: L.branch !== false,
      draw(g, it, k) { g.globalAlpha = k < 0.15 ? 1 : 1 - (k - 0.15) / 0.85; const w = it.w * (1 - k * 0.6); jag(g, it.pts, w); ink(g, it.P, 10); jag(g, it.pts, w * 0.35); hiFill(g, it.P); if (it.br) { const q = it.pts[Math.floor(it.pts.length / 2)]; jag(g, [q, [q[0] + 160, q[1] - 140], [q[0] + 240, q[1] - 320]], w * 0.45); ink(g, it.P, 8); } } });
    TY.burst.call(this, { at: p1, pal: L.pal || 'bolt', r: L.r || 150, n: 10, style: 'spike', debris: { spr: 'lightning', n: 4, size: 26 }, hit: L.hit, tid: L.tid, flash: L.flash });
  };
  // chain: links between a start and every target (or a list). kind bolt|light|tether|vine|chain|beam
  TY.chain = function (L) {
    const p0 = this.pos(L.from || 'hand'); const ids = L.ids || (L.jumps ? [0, 1, 2].slice(0, L.jumps) : [0]);
    const pts = [p0].concat(ids.map(i => this.tpos(i)));
    this.add({ life: L.life || 0.45, pal: L.pal, kind: L.kind || 'bolt', pts, ids,
      draw(g, it, k) {
        g.globalAlpha = 1 - k * k; const fx = this; const live = it.ids.map(i => fx.tpos(i)); const P = [it.pts[0]].concat(live);
        for (let i = 1; i < P.length; i++) {
          const a = P[i - 1], b = P[i];
          if (it.kind === 'bolt') { const q = [a]; for (let s = 1; s < 7; s++) q.push([lerp(a[0], b[0], s / 7) + Math.sin(s * 9 + it.age * 50) * 40, lerp(a[1], b[1], s / 7) + Math.cos(s * 7 + it.age * 45) * 40]); q.push(b); jag(g, q, 24); ink(g, it.P, 8); }
          else if (it.kind === 'chain') { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let s = 0; s < d; s += 70) { g.save(); g.translate(a[0] + Math.cos(ang) * s, a[1] + Math.sin(ang) * s); g.rotate(ang + (s / 70 % 2) * 0.3); ell(g, 0, 0, 34, 18); g.lineWidth = 12; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = 5; g.strokeStyle = it.P[1]; g.stroke(); g.restore(); } }
          else { g.beginPath(); g.moveTo(a[0], a[1]); const mx = (a[0] + b[0]) / 2, my = Math.max(a[1], b[1]) + (it.kind === 'vine' ? 200 : 80) * Math.sin(it.age * 8); g.quadraticCurveTo(mx, my, b[0], b[1]); g.lineCap = 'round'; g.lineWidth = 30; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = 14; g.strokeStyle = it.P[1]; g.stroke(); if (it.kind === 'light' || it.kind === 'beam') { g.lineWidth = 5; g.strokeStyle = it.P[2]; g.stroke(); } }
        }
      } });
    for (const i of ids) { if (L.hit) this.hit(i, L.hit); if (L.hitfx !== false) TY.burst.call(this, { at: this.tpos(i), pal: L.pal, r: 110, n: 6, style: 'spike', debris: false }); }
  };
  // link: a tether between two anchors that follows them (tether, chain, light, vine, string, sight)
  TY.link = function (L) {
    const fx = this;
    this.add({ life: L.life || 0.6, pal: L.pal, kind: L.kind || 'tether', from: L.from || 'hand', to: L.to || 't1',
      draw(g, it, k) {
        const a = fx.pos(it.from), b = fx.pos(it.to), grow = E.out(clamp(it.age / 0.12, 0, 1)), bx = lerp(a[0], b[0], grow), by = lerp(a[1], b[1], grow);
        g.globalAlpha = k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1; g.lineCap = 'round';
        if (it.kind === 'chain') { const d = Math.hypot(bx - a[0], by - a[1]), ang = Math.atan2(by - a[1], bx - a[0]); for (let s = 0; s < d; s += 70) { g.save(); g.translate(a[0] + Math.cos(ang) * s, a[1] + Math.sin(ang) * s); g.rotate(ang + (s / 70 % 2) * 0.3); ell(g, 0, 0, 34, 18); g.lineWidth = 12; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = 5; g.strokeStyle = it.P[1]; g.stroke(); g.restore(); } return; }
        if (it.kind === 'sight') { g.setLineDash([40, 26]); g.lineDashOffset = -it.age * 400; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(bx, by); g.lineWidth = 10; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = 4; g.strokeStyle = it.P[1]; g.stroke(); g.setLineDash([]); circ(g, bx, by, 26 + 10 * Math.sin(it.age * 20)); g.lineWidth = 8; g.strokeStyle = it.P[1]; g.stroke(); return; }
        if (it.kind === 'string') { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + bx) / 2, Math.max(a[1], by) + 140 + Math.sin(it.age * 6) * 30, bx, by); g.lineWidth = 6; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = it.P[2]; g.stroke(); circ(g, bx, by, 12); ink(g, it.P, 4); return; }
        const sag = it.kind === 'vine' ? 160 * Math.sin(it.age * 9) : it.kind === 'tether' ? 90 : 40;
        g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + bx) / 2, (a[1] + by) / 2 + sag, bx, by);
        g.lineWidth = it.kind === 'vine' ? 30 : 24; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = it.kind === 'vine' ? 14 : 11; g.strokeStyle = it.P[1]; g.stroke();
        if (it.kind === 'light') { g.lineWidth = 4; g.strokeStyle = it.P[2]; g.stroke(); }
        if (it.kind === 'vine') for (let i = 1; i < 4; i++) { const f = i / 4, x = lerp(a[0], bx, f), y = lerp(a[1], by, f) + sag * 2 * f * (1 - f); g.save(); g.translate(x, y); g.rotate(i * 1.3); SP.leaf(g, it.P, 22); g.restore(); }
      } });
  };
  // beam: straight beam forward. len (m), w, kind laser|breath|wind|water
  TY.beam = function (L) {
    const p = this.pos(L.at || 'hand', L), len = (L.len || 6) * M;
    this.add({ x: p[0], y: p[1], life: L.life || 0.6, pal: L.pal, len, w: L.w || 110, kind: L.kind || 'laser',
      draw(g, it, k) {
        const grow = E.out(clamp(k / 0.2, 0, 1)), a = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1, w = it.w * (0.6 + 0.4 * Math.sin(it.age * 30)) * a; g.globalAlpha = a;
        if (it.kind === 'breath' || it.kind === 'wind') { g.beginPath(); g.moveTo(0, -w * 0.3); g.lineTo(it.len * grow, -w * 1.2); g.lineTo(it.len * grow, w * 1.2); g.lineTo(0, w * 0.3); g.closePath(); ink(g, it.P, 12); for (let i = 0; i < 5; i++) { const x = ((it.age * 3 + i / 5) % 1) * it.len * grow; g.save(); g.translate(x, Math.sin(i * 7) * w * 0.5); SP.puff(g, it.P, 30 + x / 30); g.restore(); } return; }
        rrect(g, 0, -w / 2, it.len * grow, w, w / 2); ink(g, it.P, 12); rrect(g, 0, -w * 0.18, it.len * grow, w * 0.36, w * 0.18); hiFill(g, it.P);
        if (A.style === 'nc') { rrect(g, 0, -w * 0.07, it.len * grow, w * 0.14, w * 0.07); g.fillStyle = '#ffffff'; g.fill(); }
        g.save(); g.translate(it.len * grow, 0); SP.star(g, it.P, w * 0.9, it.age); g.restore();
      } });
    this.react(L, this.lineTargets(p[0], p[0] + len));
  };
  // glyph: magic circle of our own (ground ellipse or upright disc). style tri|square|star|moon|cog|leaf|wave|eye
  TY.glyph = function (L) {
    const p = this.pos(L.at || 'feet', L), gr = L.ground !== false;
    this.add({ x: p[0], y: p[1], life: L.life || 0.8, pal: L.pal, r: (L.r || 1.6) * M, style: L.style || 'tri', gr, spin: L.spin || 1.5, fol: L.follow ? (L.at || 'feet') : null,
      draw(g, it, k) {
        const s = E.back(clamp(k / 0.25, 0, 1)), a = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1; g.globalAlpha = a; if (it.gr) g.scale(1, 0.32);
        const r = it.r * s, lw = A.style === 'nc' ? 0.5 : 1; g.rotate(it.age * it.spin);
        for (const [rad, w] of [[r, 18], [r * 0.78, 10]]) { circ(g, 0, 0, rad); g.lineWidth = (w + 8) * lw; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = w * 0.55 * lw; g.strokeStyle = lw < 1 ? it.P[2] : it.P[1]; g.stroke(); }
        const n = { tri: 3, square: 4, star: 5, moon: 2, cog: 8, leaf: 6, wave: 6, eye: 2 }[it.style] || 3;
        if (it.style === 'cog') { starPath(g, 12, r * 0.62, r * 0.5, 0); g.lineWidth = 10; g.strokeStyle = it.P[0]; g.stroke(); }
        else if (it.style === 'moon') { SP.moon(g, it.P, r * 0.4); }
        else if (it.style === 'eye') { ell(g, 0, 0, r * 0.55, r * 0.25); g.lineWidth = 12; g.strokeStyle = it.P[0]; g.stroke(); circ(g, 0, 0, r * 0.16); ink(g, it.P, 8); }
        else if (it.style === 'leaf') { for (let i = 0; i < n; i++) { g.save(); g.rotate(i * TAU / n); g.translate(r * 0.42, 0); leafPath(g, r * 0.4, r * 0.14); ink(g, it.P, 6); g.restore(); } }
        else { g.beginPath(); for (let i = 0; i <= n; i++) { const ang = i * TAU / n * (it.style === 'star' ? 2 : 1); const x = Math.cos(ang) * r * 0.74, y = Math.sin(ang) * r * 0.74; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.lineWidth = 12; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = 5; g.strokeStyle = it.P[2]; g.stroke(); }
        for (let i = 0; i < 12; i++) { const ang = i * TAU / 12; g.save(); g.translate(Math.cos(ang) * r * 0.89, Math.sin(ang) * r * 0.89); circ(g, 0, 0, i % 3 ? 7 : 13); ink(g, it.P, 4, 2); g.restore(); }
      } }, gr);
  };
  // aura: ring at the feet with rising particles. kind flame|wind|rage|holy|moon|speed|focus|chi|blood|shield|star|leaf|music
  TY.aura = function (L) {
    const p = this.pos(L.at || 'feet', L);
    const spr = L.spr || { flame: 'fireball', wind: 'leaf', rage: 'ember', holy: 'star', moon: 'moon', speed: 'feather', focus: 'ember', chi: 'orb', blood: 'drop', shield: 'shield', star: 'star', leaf: 'leaf', music: 'note', gold: 'coin', mana: 'orb', snow: 'flake', water: 'bubble', heart: 'heart', sword: 'sword', petal: 'petal', gem: 'gem', bat: 'bat', skull: 'skull' }[L.kind || 'holy'] || 'star';
    this.add({ x: p[0], y: p[1], life: L.life || 1.6, pal: L.pal, r: (L.r || 1.4) * M * this.hs(), spr, sd: rr(0, 99), arrows: L.arrows, fol: typeof L.at === 'string' && !/^t[123]/.test(L.at) ? (L.at || 'feet') : (L.at ? null : 'feet'),
      draw(g, it, k) {
        const a = k < 0.1 ? k / 0.1 : k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1, t = it.age; g.globalAlpha = a;
        g.save(); g.scale(1, 0.3); circ(g, 0, 0, it.r * (1 + 0.04 * Math.sin(t * 8))); g.lineWidth = 22; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = 10; g.strokeStyle = it.P[1]; g.stroke(); g.setLineDash([40, 30]); g.lineDashOffset = -t * 300; circ(g, 0, 0, it.r * 0.82); g.lineWidth = 6; g.strokeStyle = it.P[2]; g.stroke(); g.restore();
        let s = it.sd; const rn = () => (s = (s * 9301 + 49297) % 233280) / 233280;
        for (let i = 0; i < (this.low ? 5 : 9); i++) { const ph = rn(), x = (rn() * 2 - 1) * it.r * 0.9, q = (t * 0.7 + ph) % 1; g.save(); g.translate(x, q * 1100); g.globalAlpha *= (1 - q) * 0.9; g.rotate(it.spr === 'fireball' ? Math.PI / 2 : 0); (SP[it.spr])(g, it.P, 26 + ph * 14, t); g.restore(); }
        if (it.arrows) for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1; g.save(); g.translate((i - 1) * it.r * 0.55, 200 + q * 700); g.globalAlpha *= 1 - q; IC.up(g, 130, t); g.restore(); }
      } }, true);
  };
  TY.icon = function (L) { const p = this.pos(L.at || 'head', L); this.add({ x: p[0], y: p[1] + (L.lift || 180), life: L.life || 1.2, kind: L.kind || 'stars', sz: L.size || 140, draw(g, it, k) { g.globalAlpha = k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1; const s = E.back(clamp(k / 0.2, 0, 1)); g.scale(s, s); (IC[it.kind] || IC.stars)(g, it.sz, it.age); } }); };
  TY.status = function (L) { const ids = L.tid !== undefined ? [L.tid] : L.ids || [0]; for (const i of ids) this.hit(i, { st: [L.kind, L.life || 2], nonum: 1, noflash: 1 }); };
  // summon: a creature that pops in, idles, optionally shoots, then poofs. kind = CR key
  TY.summon = function (L, run) {
    const p = this.pos(L.at || 'front:1.2', L);
    const it = this.add({ x: p[0], y: p[1], life: L.life || 2.4, pal: L.pal, kind: L.kind || 'imp', s: L.size || 420, act: L.act, nopuff: L.nopuff, next: (L.act && L.act.first) || 0.5, run, flip: L.flip, rise: L.rise,
      step(it) { if (it.act && it.age >= it.next && it.age < it.life - 0.3) { it.next += it.act.every || 0.8; const A2 = Object.assign({}, it.act.fx, { from: [it.x + it.s * 0.3, it.y + it.s * (it.act.hy || 0.8)] }); this.spawn(Object.assign({ pal: it.pal }, A2, { t: 0 }), it.run || { rec: {} }); } },
      draw(g, it, k) {
        const t = it.age, inn = E.back(clamp(t / 0.3, 0, 1)), out = k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1, s = inn * out;
        if (t < 0.25 && !it.nopuff) { g.save(); g.globalAlpha = 1 - t / 0.25; SP.puff(g, it.P, it.s * 0.4 * (1 + t * 3)); g.restore(); }
        g.save(); if (it.flip) g.scale(-1, 1);
        if (it.rise) { const rk = E.out(clamp(t / 0.55, 0, 1)); g.beginPath(); g.rect(-it.s * 3, 0, it.s * 6, it.s * 4); g.clip(); g.translate(0, -it.s * 1.5 * (1 - rk)); }
        else g.scale(s, s);
        (CR[it.kind] || CR.imp)(g, it.P, it.s, t); g.restore();
        if (k > 0.85 && !it.nopuff) { g.globalAlpha = (k - 0.85) / 0.15; SP.puff(g, it.P, it.s * 0.5); }
      } });
    if (L.ring !== false) TY.glyph.call(this, { at: [p[0], p[1] > 150 ? 0 : p[1]], pal: L.pal, r: L.size ? L.size / 300 : 1.2, life: 0.6, style: L.glyph || 'tri' });
    if (L.rise) debris(this, p[0], p[1] + 20, { n: 8, spr: 'rock', pal: pal('earth'), size: 30, speed: 900, dir: Math.PI / 2, spread: 1.1, life: 0.6 });
    return it;
  };
  // ghost: afterimages of the hero (snapshot from the host) or a simple silhouette
  TY.ghost = function (L) {
    const snap = this.host && this.host.ghost ? this.host.ghost(L.tint === false ? null : pal(L.pal)[1]) : null, n = L.n || 4, x0 = this.pos(L.from || 'feet')[0], x1 = this.pos(L.to || 'front:3')[0];
    for (let i = 0; i < n; i++) {
      const f = n > 1 ? i / (n - 1) : 1;
      this.add({ x: lerp(x0, x1, f), y: 0, life: (L.life || 0.45) + f * 0.12, pal: L.pal, snap, f, flip: L.flip, ga: L.a || 1,
        draw(g, it, k) {
          g.globalAlpha = (1 - k) * (0.35 + 0.5 * it.f) * it.ga; if (it.flip) g.scale(-1, 1);
          if (it.snap) { g.save(); g.scale(1, -1); g.drawImage(it.snap.img, it.snap.x0, -it.snap.y1, it.snap.x1 - it.snap.x0, it.snap.y1 - it.snap.y0); g.restore(); }
          else CR.shadowclone(g, it.P, 900, it.age);
        } });
    }
  };
  // shield: dome around a point. kind bubble|hex|stone|ice|light|leaf|wind
  TY.shield = function (L) {
    const p = this.pos(L.at || 'feet', L);
    this.add({ x: p[0], y: p[1], life: L.life || 1.4, pal: L.pal, r: (L.r || 2.6) * M * (L.at && L.at !== 'feet' ? 1 : this.hs()), kind: L.kind || 'bubble', fol: !L.at || L.at === 'feet' ? 'feet' : null,
      draw(g, it, k) {
        const s = E.back(clamp(k / 0.2, 0, 1)), a = k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1, r = it.r * s; g.globalAlpha = a;
        g.beginPath(); g.arc(0, 0, r, 0, Math.PI); g.closePath(); g.save(); g.globalAlpha *= 0.3; g.fillStyle = it.P[1]; g.fill(); g.restore(); g.lineWidth = 18; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = 7; g.strokeStyle = it.P[2]; g.stroke();
        if (it.kind === 'hex' || it.kind === 'stone' || it.kind === 'ice') { g.lineWidth = 6; g.strokeStyle = it.P[0]; for (let i = 1; i < 6; i++) { const ang = i * Math.PI / 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(ang) * r, Math.sin(ang) * r); g.stroke(); } for (const f of [0.45, 0.75]) { g.beginPath(); g.arc(0, 0, r * f, 0, Math.PI); g.stroke(); } }
        if (it.kind === 'leaf') for (let i = 0; i < 7; i++) { const ang = i / 6 * Math.PI + it.age; g.save(); g.translate(Math.cos(ang) * r, Math.abs(Math.sin(ang)) * r); SP.leaf(g, it.P, 30); g.restore(); }
        circ(g, -r * 0.4, r * 0.55, r * 0.09); hiFill(g, it.P);
      } });
  };
  // heal: rising leaves/plus/hearts on a point (target or hero)
  TY.heal = function (L) {
    const p = this.pos(L.at || 'feet', L), n = L.n || 7, kind = L.kind || 'plus';
    for (let i = 0; i < n; i++) this.add({ x: p[0] + rr(-160, 160), y: p[1] + rr(0, 200), life: rr(0.7, 1.1) * (L.life || 1), pal: L.pal || 'heal', kind, sz: rr(40, 70), d: rr(0, 0.3), sw: rr(0, 9),
      draw(g, it, k) { const t = it.age - it.d; if (t < 0) return; g.translate(Math.sin(t * 5 + it.sw) * 40, t * 520); g.globalAlpha = 1 - k; if (it.kind === 'plus') IC.plus(g, it.sz * 3, 0); else (SP[it.kind] || SP.star)(g, it.P, it.sz * 0.7, t); } });
    TY.ring.call(this, { at: [p[0], 0], pal: L.pal || 'heal', r: 1.6, life: 0.5, w: 26 });
  };
  // vortex: spiral that pulls targets in. r (m), life
  TY.vortex = function (L) {
    const p = this.pos(L.at || 't2.feet', L), it = this.add({ x: p[0], y: p[1], life: L.life || 2, pal: L.pal, r: (L.r || 2.6) * M, tick: L.tick || 0.4, next: 0.2, L,
      step(it) { if (it.age > it.next) { it.next += it.tick; for (const i of this.nearTargets([it.x, 0], it.r / M + 1.2)) { this.targets[i].pullTo = it.x + (i - 1) * 60; if (it.L.hit) this.hit(i, it.L.hit); } } },
      draw(g, it, k) { const a = k < 0.1 ? k / 0.1 : k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1; g.globalAlpha = a; g.translate(0, 160); g.scale(1, 0.4); for (let arm = 0; arm < 4; arm++) { g.beginPath(); for (let i = 0; i < 26; i++) { const f = i / 25, ang = arm * TAU / 4 - it.age * 7 + f * 4, r = it.r * (1 - f); i ? g.lineTo(Math.cos(ang) * r, Math.sin(ang) * r) : g.moveTo(Math.cos(ang) * r, Math.sin(ang) * r); } g.lineCap = 'round'; g.lineWidth = 34; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = 14; g.strokeStyle = it.P[1]; g.stroke(); } circ(g, 0, 0, it.r * 0.18); ink(g, it.P, 10, 0); } });
    return it;
  };
  // tornado: moving funnel from -> to over its life, hits targets it passes
  TY.tornado = function (L) {
    const p0 = this.pos(L.from || 'front:1', L), p1 = this.pos(L.to || 'front:7');
    this.add({ x: p0[0], y: 0, x0: p0[0], x1: p1[0], life: L.life || 2, pal: L.pal, h: L.h || 900, w: L.w || 320, hits: {}, L,
      step(it) { it.x = lerp(it.x0, it.x1, E.io(it.age / it.life)); this.targets.forEach((T, i) => { const q = this.tpos(i); if (!it.hits[i] && Math.abs(q[0] - it.x) < it.w * 0.6) { it.hits[i] = 1; this.hit(i, it.L.hit || { lift: 1 }); } }); },
      draw(g, it, k) { const a = k < 0.1 ? k / 0.1 : k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1; g.globalAlpha = a; for (let i = 0; i < 7; i++) { const f = i / 6, y = f * it.h, w = it.w * (0.25 + f * 0.75), off = Math.sin(it.age * 9 + i) * 30 * f; g.save(); g.translate(off, y); g.scale(1, 0.32); circ(g, 0, 0, w * 0.5); g.lineWidth = 26; g.strokeStyle = it.P[0]; g.stroke(); g.lineWidth = 11; g.strokeStyle = it.P[1]; g.stroke(); g.restore(); } for (let i = 0; i < 4; i++) { const ang = it.age * 8 + i * 1.6, f = ((it.age * 0.8 + i / 4) % 1); g.save(); g.translate(Math.cos(ang) * it.w * 0.5 * f, f * it.h); SP[it.L.spr || 'leaf'](g, it.P, 24, it.age); g.restore(); } } });
  };
  // meteor: a sprite falling onto a point, then the impact layers
  TY.meteor = function (L, run) {
    const p1 = this.pos(L.at || 't1.feet', L), off = (L.slant === undefined ? -0.5 : L.slant) * 1400, p0 = [p1[0] + off, p1[1] + (L.hgt || 2200)];
    this.add({ x: p0[0], y: p0[1], x0: p0[0], y0: p0[1], x1: p1[0], y1: p1[1], life: L.fall || 0.45, pal: L.pal, spr: L.spr || 'comet', sz: L.size || 90, L, run, trail: [],
      step(it) { const f = E.in(clamp(it.age / it.life, 0, 1)); it.trail.push([it.x, it.y]); if (it.trail.length > 8) it.trail.shift(); it.x = lerp(it.x0, it.x1, f); it.y = lerp(it.y0, it.y1, f); if (it.age >= it.life - 0.016 && !it.done) { it.done = 1; const ids = this.nearTargets([it.x1, 0], (it.L.hit && it.L.hit.r) || 1.4); if (it.L.hit) for (const i of ids) this.hit(i, it.L.hit); for (const H of (it.L.hitfx || [{ type: 'burst', r: 170, style: 'kapow', debris: { spr: 'rock', n: 6 } }])) this.spawn(Object.assign({ pal: it.L.pal }, H, { at: H.at || [it.x1, it.y1 + 40], t: 0 }), it.run || { rec: {} }); if (it.L.shakeHit && this.host && !this.reduced) this.host.shake(it.L.shakeHit[0], it.L.shakeHit[1]); } },
      draw(g, it, k) { g.save(); g.translate(-it.x, -it.y); for (let i = 0; i < it.trail.length; i++) { const q = it.trail[i]; g.save(); g.translate(q[0], q[1]); g.globalAlpha = i / it.trail.length * 0.7; SP.puff(g, it.P, it.sz * 0.35 * i / it.trail.length); g.restore(); } g.restore(); g.rotate(Math.atan2(it.y1 - it.y0, it.x1 - it.x0)); (SP[it.spr] || SP.comet)(g, it.P, it.sz, it.age); } });
  };
  // rain: many small meteors over an area. area center at, r (m), n, every
  TY.rain = function (L, run) {
    const p = this.pos(L.at || 't2.feet', L), n = Math.round((L.n || 8) * (this.low ? 0.6 : 1));
    for (let i = 0; i < n; i++) {
      const x = p[0] + rr(-1, 1) * (L.r || 2.4) * M, d = i * (L.every || 0.12);
      this.add({ life: d + 0.001, step(it) { if (it.age >= it.life - 0.0005 && !it.done) { it.done = 1; TY.meteor.call(this, { at: [x, 0], pal: L.pal, spr: L.spr || 'arrow', size: L.size || 40, fall: L.fall || 0.32, slant: L.slant === undefined ? -0.25 : L.slant, hgt: L.hgt || 1900, hit: L.hit ? Object.assign({ r: 0.6 }, L.hit) : null, hitfx: L.hitfx || [{ type: 'burst', r: 90, n: 6, style: 'spike', debris: { n: 3, size: 18 } }] }, run); } }, draw() { } });
    }
  };
  // wave: crescent travelling along the ground; hits targets as it passes. kind water|wind|shock|sand|light|chi|fire|ice
  TY.wave = function (L) {
    const p = this.pos(L.at || 'front:0.6', L), len = (L.len || 6) * M;
    this.add({ x: p[0], y: 0, x0: p[0], life: L.life || len / (L.speed || 2600), pal: L.pal, len, h: L.h || 520, kind: L.kind || 'wind', hits: {}, L,
      step(it) { it.x = it.x0 + it.len * E.out(it.age / it.life); this.targets.forEach((T, i) => { const q = this.tpos(i); if (!it.hits[i] && Math.abs(q[0] - it.x) < 120) { it.hits[i] = 1; if (it.L.hit) this.hit(i, it.L.hit); TY.burst.call(this, { at: q, pal: it.L.pal, r: 110, n: 6, style: 'spike', debris: false }); } }); },
      draw(g, it, k) {
        const a = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1, h = it.h * (0.7 + 0.3 * Math.sin(it.age * 12)); g.globalAlpha = a;
        if (it.kind === 'water') { g.beginPath(); g.moveTo(-h * 0.9, 0); g.quadraticCurveTo(-h * 0.2, h * 1.1, h * 0.25, h * 0.9); g.quadraticCurveTo(h * 0.55, h * 0.7, h * 0.35, h * 0.45); g.quadraticCurveTo(h * 0.15, h * 0.6, h * 0.1, h * 0.35); g.quadraticCurveTo(h * 0.25, h * 0.1, h * 0.5, 0); g.closePath(); ink(g, it.P, 14); g.beginPath(); g.moveTo(-h * 0.6, h * 0.1); g.quadraticCurveTo(-h * 0.1, h * 0.8, h * 0.2, h * 0.75); hiFill(g, it.P); g.lineWidth = 10; g.strokeStyle = it.P[2]; g.stroke(); return; }
        if (it.kind === 'ice') { const sh = 1 - 0.55 * k; g.scale(sh, sh); for (let i = 0; i < 5; i++) { g.save(); g.translate(-i * 70, 0); g.rotate(-0.15 + i * 0.07); SP.crystal(g, it.P, h * (0.32 - i * 0.04)); g.restore(); } return; }
        if (it.kind === 'chi') { g.translate(0, h * 0.5); circ(g, -h * 0.15, 0, h * 0.42); ink(g, it.P, 12); crescentPath(g, h * 0.5, -1.4, 1.4, h * 0.22, 0.5); ink(g, it.P, 10, 2); g.rotate(-it.age * 8); g.beginPath(); for (let i = 0; i < 30; i++) { const a = i * 0.4, rr2 = 10 + i * h * 0.011; i ? g.lineTo(-h * 0.15 + Math.cos(a) * rr2, Math.sin(a) * rr2) : g.moveTo(-h * 0.15, 0); } g.lineWidth = 9; g.strokeStyle = it.P[2]; g.stroke(); return; }
        if (it.kind === 'shock' || it.kind === 'sand') { for (let i = 0; i < 3; i++) { g.save(); g.translate(-i * 60, 0); g.globalAlpha *= 1 - i * 0.3; poly(g, [[0, 0], [30, h * (0.5 - i * 0.12)], [70, h * (0.25 - i * 0.05)], [110, h * (0.6 - i * 0.15)], [150, 0]]); ink(g, it.P, 10); g.restore(); } return; }
        g.translate(0, h * 0.5); crescentPath(g, h * 0.5, -1.5, 1.5, h * 0.3, 0.5); ink(g, it.P, 12); crescentPath(g, h * 0.47, -1.1, 1.1, h * 0.1, 0.5); hiFill(g, it.P);
        g.globalAlpha *= 0.7; g.strokeStyle = it.P[0]; g.lineCap = 'round'; g.lineWidth = 10; for (let i = 0; i < 4; i++) { const y = (i - 1.5) * h * 0.22; g.beginPath(); g.moveTo(-h * 0.25 - i * 30, y); g.lineTo(-h * 0.95 - i * 40, y); g.stroke(); }
      } });
  };
  // shout: the skill's name above the hero when it is cast (white with a dark outline, no glow)
  TY.shout = function (L) {
    const p = this.pos(L.at || 'top', L);
    this.ui.push({ x: p[0], y: p[1] + 60, age: 0, life: L.life || 1.1, txt: (L.txt || '') + '!',
      draw(g, it, k) { const s = k < 0.15 ? E.back(k / 0.15) : 1, a = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1; g.translate(0, k * 60); g.scale(s, -s); g.globalAlpha = a; g.font = '600 62px Mitr, "Noto Sans Thai", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = 'rgba(24,16,36,0.95)'; g.strokeText(it.txt, 0, 0); g.fillStyle = '#ffffff'; g.fillText(it.txt, 0, 0); } });
  };
  TY.flash = function (L) { if (this.reduced) return; this.flashA = Math.max(this.flashA, L.a || 0.4); this.flashC = L.color || pal(L.pal)[2]; };
  TY.text = function (L) { const p = this.pos(L.at || 't1.head', L); this.add({ x: p[0], y: p[1] + 120, life: L.life || 0.9, pal: L.pal || 'gold', txt: L.txt || '!', sz: L.size || 170, draw(g, it, k) { const s = E.back(clamp(k / 0.25, 0, 1)); g.translate(0, k * 160); g.scale(s, -s); g.globalAlpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1; g.font = '900 ' + it.sz + 'px Mitr, sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = it.sz * 0.16; g.strokeStyle = it.P[0]; g.strokeText(it.txt, 0, 0); g.fillStyle = it.P[1]; g.fillText(it.txt, 0, 0); } }); };
  TY.speed = function (L) { const p = this.pos(L.at || 'chest', L); this.add({ x: p[0], y: p[1], life: L.life || 0.35, pal: L.pal || 'wind', n: L.n || 7, len: (L.len || 2) * M, dir: L.dir || -1, draw(g, it, k) { g.globalAlpha = 1 - k; g.strokeStyle = it.P[0]; g.lineCap = 'round'; for (let i = 0; i < it.n; i++) { const y = (i - it.n / 2) * 70 + Math.sin(i * 7) * 30, x = it.dir * (k * 400 + i * 30); g.lineWidth = 14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + it.dir * it.len * (0.4 + 0.6 * ((i * 37) % 10) / 10), y); g.stroke(); g.lineWidth = 5; g.strokeStyle = it.P[2]; g.stroke(); g.strokeStyle = it.P[0]; } } }); };
  TY.dust = function (L) { const p = this.pos(L.at || 'feet', L); debris(this, p[0], Math.max(20, p[1]), { n: L.n || 6, spr: 'puff', pal: pal(L.pal || 'sand'), size: L.size || 60, speed: 700, grav: -200, dir: L.dir === undefined ? Math.PI / 2 : L.dir, spread: 1.4, life: 0.5 }); };
  TY.crack = function (L) {
    const p = this.pos(L.at || 'feet', L), len = (L.len || 5) * M, n = L.n || 3, rad = L.radial;
    const lines = [];
    for (let j = 0; j < n; j++) { const pts = [[0, 0]], ang = rad ? j * TAU / n + rr(-0.2, 0.2) : rr(-0.08, 0.08); let x = 0, y = 0; for (let s = 1; s <= 7; s++) { x += Math.cos(ang) * len / 7 + rr(-30, 30); y += Math.sin(ang) * len / 7 * 0.32 + rr(-16, 16); pts.push([x, y]); } lines.push(pts); }
    this.add({ x: p[0], y: Math.max(p[1], 0), life: L.life || 1.2, pal: L.pal || 'earth', lines, draw(g, it, k) { const grow = clamp(k / 0.2, 0, 1); g.globalAlpha = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1; for (const pts of it.lines) { const m = Math.max(2, Math.ceil(pts.length * grow)); jag(g, pts.slice(0, m), 16); ink(g, it.P, 6, 0); } } }, true);
    this.react(L, L.hit && L.hit.sel === 'line' ? this.lineTargets(p[0], p[0] + len) : this.hitSel(L, p));
  };
  TY.charge = function (L) { const p = this.pos(L.at || 'hand', L), n = L.n || 10, fol = typeof (L.at || 'hand') === 'string' ? (L.at || 'hand') : null; for (let i = 0; i < n; i++) { const a = rr(0, TAU), d = rr(300, 520); this.add({ x: p[0], y: p[1], fol, life: L.life || 0.45, pal: L.pal, a, d, spr: L.spr || 'orb', sz: rr(22, 38), dl: rr(0, 0.15), draw(g, it, k) { const t = clamp((it.age - it.dl) / (it.life - it.dl), 0, 1); if (it.age < it.dl) return; const r = it.d * (1 - E.in(t)); g.translate(Math.cos(it.a) * r, Math.sin(it.a) * r); g.globalAlpha = t; (SP[it.spr] || SP.orb)(g, it.P, it.sz * (1.2 - t * 0.5), it.age); } }); } this.add({ x: p[0], y: p[1], fol, life: L.life || 0.45, pal: L.pal, draw(g, it, k) { g.globalAlpha = Math.min(1, k * 1.5); g.rotate(it.age * 6); starPath(g, 4, 40 + 90 * k, 14 + 20 * k, 0); ink(g, it.P, 8, 2); } }); };
  TY.orbit = function (L) { const p = this.pos(L.at || 'chest', L), n = L.n || 3; this.add({ x: p[0], y: p[1], fol: typeof (L.at || 'chest') === 'string' && !/^t[123]/.test(L.at || 'chest') ? (L.at || 'chest') : null, life: L.life || 1.5, pal: L.pal, n, r: (L.r || 1.3) * M, spr: L.spr || 'orb', sz: L.size || 50, sp: L.speed || 5, draw(g, it, k) { const a = k < 0.1 ? k / 0.1 : k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1; g.globalAlpha = a; for (let i = 0; i < it.n; i++) { const ang = it.age * it.sp + i * TAU / it.n; g.save(); g.translate(Math.cos(ang) * it.r, Math.sin(ang) * it.r * 0.35); g.rotate(ang + Math.PI / 2); (SP[it.spr] || SP.orb)(g, it.P, it.sz, it.age); g.restore(); } } }); };
  // scatter: items lying on the ground at points; optional pop (burst) after delay
  TY.scatter = function (L, run) {
    const p = this.pos(L.at || 't2.feet', L), n = L.n || 3, pts = L.pts || Array.from({ length: n }, (_, i) => [p[0] + (i - (n - 1) / 2) * (L.gapm || 1.2) * M, 0]);
    pts.forEach((q, i) => this.add({ x: q[0], y: q[1], life: L.life || 1.6, pal: L.pal, spr: L.spr || 'thorn', sz: L.size || 50, d: i * 0.06, pop: L.pop, run, popped: false,
      step(it) { if (it.pop && !it.popped && it.age > it.pop) { it.popped = true; this.spawn(Object.assign({ type: 'burst', pal: L.pal, r: 180, style: 'kapow' }, L.popfx || {}, { at: [it.x, 80], t: 0 }), it.run || { rec: {} }); for (const t of this.nearTargets([it.x, 0], 1)) this.hit(t, L.hit || {}); } },
      draw(g, it, k) { if (it.age < it.d) return; const s = E.back(clamp((it.age - it.d) / 0.2, 0, 1)); g.globalAlpha = k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1; g.scale(s, s); if (it.popped) g.globalAlpha *= 0.3; (SP[it.spr] || SP.thorn)(g, it.P, it.sz, it.age); } }, true));
  };
  // stamp: a big sprite that pops in at a point (dice, card, wheel, palm...), spins or bounces, then fades
  TY.stamp = function (L) { const p = this.pos(L.at || 't1.head', L); this.add({ x: p[0], y: p[1] + (L.lift || 0), life: L.life || 0.9, pal: L.pal, spr: L.spr || 'dice', sz: L.size || 110, rot: L.rot || 0, cr: L.cr, draw(g, it, k) { const s = E.back(clamp(k / 0.25, 0, 1)); g.globalAlpha = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1; g.scale(s, s); g.rotate(it.rot * it.age); if (it.cr) (CR[it.spr] || CR.palm)(g, it.P, it.sz, it.age); else (SP[it.spr] || SP.dice)(g, it.P, it.sz, it.age); } }); };
  TY.cage = function (L) { const ids = L.tid !== undefined ? [L.tid] : (L.ids || [0]); for (const i of ids) this.hit(i, { st: ['cage', L.life || 2], nonum: 1 }); };
  // dash: move the hero (host) forward dx metres in dur seconds (arc height dy), hold, then slide back. blink = teleport with puffs
  TY.dash = function (L) {
    const h = this.host; if (!h || !h.dashTo) return;
    const x0 = this.hx();
    if (L.blink) { for (const x of [x0, L.dx * M]) TY.burst.call(this, { at: [x, 420], pal: L.pal, r: 260, n: 9, style: L.style || 'pop', debris: { spr: L.spr || 'puff', n: 5, size: 50, speed: 600, grav: -300 } }); }
    h.dashTo(L.dx * M, (L.dy || 0) * M, L.blink ? 0.001 : (L.dur || 0.16), L.hold === undefined ? 0.35 : L.hold, L.back === undefined ? 0.28 : L.back);
    if (L.lines !== false && !L.blink) TY.speed.call(this, { at: [x0 + 200, 520], pal: L.pal, n: 6, len: 2.6, dir: L.dx >= 0 ? -1 : 1, life: (L.dur || 0.16) + 0.25 });
    if (L.dust !== false) TY.dust.call(this, { at: [x0, 40], pal: 'sand', n: 5, size: 70 });
  };
  // bite: two jaws with teeth closing on a point (shark bite, bear trap). size = scale
  TY.bite = function (L, run) {
    const p = this.pos(L.at || 't1', L), s = (L.size || 1) * 230;
    this.add({ x: p[0], y: p[1], life: L.life || 0.45, pal: L.pal || 'water', s, L, run, shut: false,
      step(it) { if (!it.shut && it.age >= it.life * 0.33) { it.shut = true; TY.burst.call(this, { at: [it.x + it.s * 0.4, it.y], pal: it.L.pal || 'water', r: it.s * 0.8, n: 9, style: 'kapow', debris: { spr: 'tooth', n: 4, size: 26 } }); if (it.L.shake && this.host && !this.reduced) this.host.shake(it.L.shake[0], it.L.shake[1]); } },
      draw(g, it, k) {
        const c = k < 0.33 ? E.in(k / 0.33) : 1, gap = it.s * 0.95 * (1 - c), a = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1; g.globalAlpha = a;
        for (const d of [1, -1]) {
          g.save(); g.scale(1, d); g.translate(0, gap + it.s * 0.04);
          g.beginPath(); g.moveTo(-it.s * 1.05, it.s * 0.1); g.quadraticCurveTo(0, it.s * 0.75, it.s * 1.05, it.s * 0.1); g.lineTo(it.s * 0.9, it.s * 0.04); g.quadraticCurveTo(0, it.s * 0.36, -it.s * 0.9, it.s * 0.04); g.closePath(); ink(g, it.P, 12);
          const n = 6; for (let i = 0; i < n; i++) { const f = (i + (d < 0 ? 0.5 : 0)) / n, x = -it.s * 0.78 + f * it.s * 1.5, y = it.s * 0.06 + Math.sin(f * Math.PI) * it.s * 0.24; poly(g, [[x - it.s * 0.1, y + 6], [x + it.s * 0.1, y + 6], [x, y - it.s * 0.22]]); ink(g, ['#4a4438', '#ffffff', '#fff'], 7); }
          g.restore();
        }
      } });
    if (L.hit) this.react(L, this.hitSel(L, p));
  };
  // block: a cube of ice (or stone) around the hero; shatters at the end
  TY.block = function (L, run) {
    const hs = this.hs(), P0 = this.pos('feet');
    this.add({ x: P0[0], y: 0, fol: 'feet', life: L.life || 1.6, pal: L.pal || 'ice', w: 760 * hs, h: 1280 * hs, L, run, broke: false,
      step(it) { if (!it.broke && it.age > it.life - 0.12) { it.broke = true; debris(this, it.x, it.h * 0.5, { n: 12, spr: 'shard', pal: it.P, size: 60, speed: 1500, grav: 2600, life: 0.6 }); } },
      draw(g, it, k) {
        const s = E.back(clamp(k / 0.15, 0, 1)), a = k > 0.9 ? 1 - (k - 0.9) / 0.1 : 1; g.globalAlpha = a; g.scale(1, s);
        rrect(g, -it.w / 2, -20, it.w, it.h, 70); g.save(); g.globalAlpha *= 0.42; g.fillStyle = it.P[1]; g.fill(); g.restore(); g.lineWidth = 18; g.strokeStyle = it.P[0]; g.stroke();
        poly(g, [[-it.w * 0.4, it.h * 0.82], [-it.w * 0.22, it.h * 0.96], [-it.w * 0.42, it.h * 0.45]]); hiFill(g, it.P);
        poly(g, [[it.w * 0.28, it.h * 0.16], [it.w * 0.42, it.h * 0.3], [it.w * 0.38, it.h * 0.05]]); hiFill(g, it.P, 0.7);
      } });
  };
  // cloud: storm cloud drifting from -> to, dropping small bolts on targets below
  TY.cloud = function (L) {
    const p0 = this.pos(L.from || 'front:1.4,4.6'), p1 = this.pos(L.to || 'front:7.5,4.6');
    this.add({ x: p0[0], y: p0[1], x0: p0[0], x1: p1[0], life: L.life || 2.4, pal: L.pal || 'ink', every: L.every || 0.3, next: 0.25, L,
      step(it) {
        it.x = lerp(it.x0, it.x1, it.age / it.life);
        if (it.age > it.next && it.age < it.life - 0.2) { it.next += it.every; const ids = this.nearTargets([it.x, 0], 0.9); const i = ids.length ? ids[0] : -1;
          TY.bolt.call(this, { at: i >= 0 ? this.tpos(i, 'head') : [it.x + rr(-60, 60), 0], from: [it.x + rr(-50, 50), it.y - 90], pal: it.L.bpal || 'bolt', r: 90, branch: false, w: 22, segs: 6, tid: i >= 0 ? i : undefined, hit: i >= 0 ? (it.L.hit || { st: ['shock', 1] }) : null }); }
      },
      draw(g, it, k) { const a = k < 0.1 ? k / 0.1 : k > 0.88 ? 1 - (k - 0.88) / 0.12 : 1; g.globalAlpha = a; g.translate(0, Math.sin(it.age * 3) * 14); g.save(); g.translate(-160, -25); SP.puff(g, it.P, 100); g.restore(); g.save(); g.translate(160, -15); SP.puff(g, it.P, 110); g.restore(); SP.puff(g, it.P, 140); }
    });
  };
  // grow / fade: tween the hero's scale (titan form) or opacity (stealth), then return
  TY.grow = function (L) { if (this.host && this.host.tweenHero) this.host.tweenHero('grow', L.to || 1.5, L.dur || 0.25, L.hold === undefined ? 1.2 : L.hold, L.back === undefined ? 0.3 : L.back); };
  TY.fade = function (L) { if (this.host && this.host.tweenHero) this.host.tweenHero('alpha', L.to === undefined ? 0.2 : L.to, L.dur || 0.2, L.hold === undefined ? 0.8 : L.hold, L.back === undefined ? 0.2 : L.back); };
  // ouch: an enemy attack lands on the hero — a red number over the hero's head (and a shake unless reduced motion)
  TY.ouch = function (L) { const p = this.pos('top', L); this.ui.push({ x: p[0] + rr(-60, 60), y: p[1] + 60, age: 0, life: 0.95, v: L.dmg || Math.round(rr(240, 420)), crit: !!L.crit, hero: 1, draw: drawNum }); if (this.host && !this.reduced) this.host.shake(L.amp || 10, L.dur || 0.22); };
  // move: the hero switches to another move mid-effect (an enemy attack lands: 'hurt', a dodge: 'run')
  TY.move = function (L) { const h = this.host; if (!h || !h.play) return; const n = h.full ? h.full(L.name || 'hurt') : L.name; if (h.skillAnims && h.skillAnims.indexOf(n) < 0) h.skillAnims = h.skillAnims.concat([n]); h.play(L.name || 'hurt', { mix: 0.06 }); };
  TY.shake = function (L) { if (this.host && !this.reduced) this.host.shake(L.amp || 8, L.dur || 0.2); };
  TY.hit = function (L) { const ids = L.tid !== undefined ? [L.tid] : (L.ids || [0]); for (const i of ids) this.hit(i, L.hit || L); };
  root.VFX = VFX; root.VFX.M = M; root.VFX.TY = TY;
  if (typeof module !== 'undefined' && module.exports) module.exports = { VFX, M };
})(typeof self !== 'undefined' ? self : this);
