// studio.js — playback engine for the rig preview: animation queue + cross-fade, hit-stop, screen shake,
// slash trail, sparks, close-up and in-game views, and a pose mode driven by pose parameters (with leg IK).
(function (root) {
  const RAD = Math.PI / 180;
  const wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
  class Studio {
    constructor(rig, rigdef, meta, opts) {
      this.rig = rig; this.rd = rigdef; this.meta = meta; this.opts = opts || {};
      this.makeCanvas = this.opts.makeCanvas || ((w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; });
      this.anim = 'idle'; this.t = 0; this.speed = 1; this.playing = true;
      this.prev = null; this.mixDur = 0.1; this.queue = []; this.home = 'idle';
      this.freeze = 0; this.shakeT = 0; this.shakeAmp = 0; this.trail = []; this.sparks = []; this.rings = [];
      this.view = 'close'; this.mode = 'anim'; this.poseP = null; this.scroll = 0;
      this.show = { bones: false, mesh: false, fx: true };
      this.weapon = { f: 'sword', b: '' };
      this.set = '';      // '' = one-handed moves, '_2h' = two-handed moves (back hand on the handle)
      this.name = this.opts.name || 'Shiro'; this.hp = 1; this.mp = 1;
      this._bg = {}; this.listeners = {};
      this.vfx = null; this.skillAnims = null; this.skillRec = null; this.dash = null; this.offX = 0; this.offY = 0; this.shakeD = 0.28; this.skillDay = false;
      this.hv = { alpha: 1, grow: 1 }; this.htw = {};
      this.box = (meta && meta.box) || this.opts.box || { x0: -560, x1: 520, y0: -30, y1: 1220 };
    }
    // swap the whole character (1 outfit = 1 full body), keep the current move and time
    setCharacter(rig, rigdef, meta) {
      this.rig = rig; this.rd = rigdef; this.meta = meta; if (meta.box) this.box = meta.box;
      if (this.set && meta.durations['idle' + this.set] && meta.box2) this.box = meta.box2;
      this.prev = null; this.trail = []; this.sparks = []; this.rings = []; this.freeze = 0;
      if (this.mode === 'pose') { this.mode = 'anim'; this.anim = this.home; this.t = 0; }
      if (this.set && !meta.durations['idle' + this.set]) this.set = '';
      if (!meta.durations[this.anim]) { this.anim = this.full('idle'); this.t = 0; }
      if (!meta.durations[this.home]) this.home = this.full('idle');
      this.t = Math.min(this.t, this.dur());
      if (this.weapon.f && !(rigdef.weapons && rigdef.weapons[this.weapon.f])) this.weapon.f = '';
    }
    on(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); }
    emit(ev, x) { (this.listeners[ev] || []).forEach(f => f(x)); }
    dur(a) { return this.meta.durations[a || this.anim]; }
    base(name) { return name.replace(/_(2h|sh|bow|st|dg|hv|bk)$/, ''); }
    full(name) { const n = this.base(name) + this.set; return this.meta.durations[n] !== undefined ? n : this.base(name); }
    // switch between the one-handed and the two-handed move sets: the same move continues in the other set
    setSet(set) {
      if (set && !this.meta.durations['idle' + set]) set = '';
      if (this.sheathFrom && set === this.sheathFrom) return;      // still drawn after an attack: keep the drawn set
      if (set === this.set) return;
      this.sheathFrom = null;
      this.set = set; this.home = this.full(this.home); this.queue = [];
      this.box = (set && this.meta.box2) || this.meta.box || this.box;
      if (this.mode === 'pose') return;
      const n = this.full(this.anim);
      if (this.isLoop(n)) { const t = this.t; this._switch(n, 0.15); this.t = t % this.dur(n); }
      else this._switch(this.home, 0.15);
    }
    isLoop(a) { return this.meta.loops.indexOf(a || this.anim) >= 0; }
    play(name, opts) {
      opts = opts || {}; this.preT = 0;
      if (this.mode === 'pose') this.mode = 'anim';
      const D = this.meta.drawn && this.meta.drawn[this.set];          // weapon carried on the back: the first attack draws it (attack1 + set) and the moves go on in the drawn set
      if (D && /^attack/.test(this.base(name))) {
        const sh = this.set; this.set = D; this.sheathFrom = sh; this.home = this.full('idle');
        name = 'attack1' + sh;
      } else name = this.full(name);
      if (/^attack/.test(name)) this.calmT = 0;
      if (this.isLoop(name)) this.home = name;
      this.queue = opts.queue ? opts.queue.map(q => this.full(q)) : [];
      this._switch(name, opts.mix === undefined ? 0.1 : opts.mix);
      this.playing = true;
    }
    combo() { this.play('attack1', { queue: ['attack2', 'attack3'] }); }
    _switch(name, mix) {
      if (mix > 0 && this.anim) this.prev = { anim: this.anim, t: this.t, w: 0, dur: mix }; else this.prev = null;
      this.anim = name; this.t = 0; this.trail = [];
      if (this.skillAnims && this.skillAnims.indexOf(name) < 0) { this.skillAnims = null; this.skillRec = null; }
      this.emit('anim', name);
    }
    seek(t) { this.t = Math.max(0, Math.min(this.dur(), t)); this.prev = null; this.trail = []; }
    swordLen(side) { const w = this.rd.weapons && this.rd.weapons[this.weapon[side]]; return w ? w.grip[1] : 0; }
    update(dt) {
      // effects age in real time
      this.sparks = this.sparks.filter(s => (s.age += dt) < s.life);
      this.rings = this.rings.filter(s => (s.age += dt) < s.life);
      if (this.shakeT > 0) this.shakeT = Math.max(0, this.shakeT - dt);
      if (this.mode === 'pose') return;
      let adt = this.playing ? dt * this.speed * (this.anim.indexOf('attack') === 0 ? (this.aspd || 1) : 1) : 0;   // aspd: the held weapon's attack speed
      if (this.freeze > 0) { this.freeze -= dt; adt = 0; }
      if (adt <= 0) return;
      if (this.vfx) this.vfx.update(adt);
      if (this.preT > 0) { this.preT = Math.max(0, this.preT - adt); return; }   // hold the first frame during a wind-up
      if (this.dash) this._dashStep(adt);
      for (const k in this.htw) this._tweenStep(k, adt);
      const t0 = this.t; this.t += adt;
      const hit = this.meta.hits[this.anim];
      if (hit !== undefined && t0 < hit && this.t >= hit) this._hit();
      if (this.prev) {
        this.prev.w += adt / this.prev.dur;
        this.prev.t = this.isLoop(this.prev.anim) ? (this.prev.t + adt) % this.dur(this.prev.anim) : Math.min(this.prev.t + adt, this.dur(this.prev.anim));
        if (this.prev.w >= 1) this.prev = null;
      }
      if (this.sheathFrom && this.isLoop() && /^idle/.test(this.anim)) {   // drawn and not attacking for a while: put the weapon back
        this.calmT = (this.calmT || 0) + adt;
        if (this.calmT > (this.meta.sheathe_after || 4) && this.meta.durations['sheathe' + this.sheathFrom]) {
          const sh = this.sheathFrom; this.sheathFrom = null; this.calmT = 0; this.set = sh; this.home = this.full('idle');
          this._switch('sheathe' + sh, 0.12); return;
        }
      }
      const sp = this.meta.speed && this.meta.speed[this.anim];
      if (sp) this.scroll += sp * adt;
      if (this.t >= this.dur()) {
        if (this.isLoop()) this.t %= this.dur();
        else if (this.queue.length) this._switch(this.queue.shift(), 0);
        else this._switch(this.home, 0.12);
      }
      // slash trail capture (skeleton space)
      this.trail.forEach(p => p.age += adt);
      this.trail = this.trail.filter(p => p.age < 0.09);
      const L = this.swordLen('f');
      if (L && /^attack/.test(this.anim) && (!this.skillAnims || (this.skillRec && this.skillRec.trail)) && hit !== undefined && this.t > hit - 0.09 && this.t < hit + 0.11) {
        this._poseNow();
        const h = this.rig.bonePoint('weapon_f', 0), bt = this.rig.bonePoint('weapon_f', L);
        this.trail.push({ age: 0, h, ang: Math.atan2(bt[1] - h[1], bt[0] - h[0]), len: Math.hypot(bt[0] - h[0], bt[1] - h[1]) });
      }
    }
    _hit() {
      const big = /^attack3/.test(this.anim);
      if (this.skillAnims) {                       // a skill brings its own impact effects (vfx.js): keep only the hit-stop
        const r = this.skillRec || {};
        this.freeze = Math.max(this.freeze, r.stop !== undefined ? r.stop : (big ? 0.1 : 0.06));
        this.emit('hit', this.anim); return;
      }
      this.freeze = big ? 0.12 : 0.07; this.shakeT = big ? 0.28 : 0.16; this.shakeAmp = big ? 14 : 6;
      this._poseNow();
      const L = this.swordLen('f');
      const p = L ? this.rig.bonePoint('weapon_f', L * 0.8) : this.rig.bonePoint('weapon_f', 0);
      this.sparks.push({ x: p[0], y: p[1], age: 0, life: big ? 0.3 : 0.2, big });
      if (big) { const r = this.rig.boneByName.root; this.rings.push({ x: r.worldX + 150, y: r.worldY, age: 0, life: 0.35 }); }
      this.emit('hit', this.anim);
    }
    _poseNow() {
      if (this.mode === 'pose') {
        this.rig.poseDeltas(this.poseToDeltas(this.poseP));
        // same draw-order rules as the baked moves: two-handed -> far arm in front of the torso; fist above the shoulder -> front arm + weapon over the head
        const names = this.rig.slots.map(x => x.data.name); let order = names.slice();
        const moveTo = (list, at) => { const mv = list.filter(n => order.indexOf(n) >= 0); order = order.filter(n => mv.indexOf(n) < 0); order.splice(at(order), 0, ...mv); };
        if (this.set && this.rd.grip2h && names.indexOf('torso') >= 0) moveTo(['arm_b', 'arm_b_fur'], o => o.indexOf('torso') + 1);
        const sh = this.rig.boneByName.arm_f, wp = this.rig.boneByName.weapon_f;
        if (sh && wp && wp.worldY > sh.worldY - 0.15 * (sh.data.length || 0) && names.indexOf('head') >= 0)
          moveTo(['weapon_f', 'hand_f', 'hand_f_fur', 'arm_f', 'arm_f_fur'], o => o.length);
        if (order.join() !== names.join()) this.rig.drawOrder = order.map(n => names.indexOf(n));
      }
      else this.rig.pose(this.anim, this.t, this.prev ? { anim: this.prev.anim, t: this.prev.t, w: this.prev.w } : null);
    }
    // ---------------- pose parameters -> bone deltas (same math as rigkit/anim.py) ----------------
    ankle0(side) { const W = this.rd.W, ft = 'foot_' + side; return W[ft] ? [W[ft][0], W[ft][1]] : this.rd.ankle[side]; }
    footLow(side, tilt) {   // lowest point of the sole relative to the ankle, foot turned by tilt (deg, + = toe up)
      const f = this.rd.feet[side], r = tilt * RAD, pts = f.pts || [[f.heel, -f.drop], [0, -f.drop], [f.toe, -f.drop]];
      return Math.min(...pts.map(([px, py]) => px * Math.sin(r) + py * Math.cos(r)));
    }
    leg(side, hip, ank, tilt) {   // the clip's skeleton has no foot bone: lift the ankle so the heel / toe stays on the ground
      if (this.rd.W['foot_' + side]) return this.ikLeg(side, hip, ank, tilt);
      const off = [ank[0], ank[1]]; let D = null;
      for (let i = 0; i < 4; i++) {
        const r = this.ikLeg(side, hip, off, 0, true); D = r.D;
        const need = -this.footLow(side, r.rel) - (this.ankle0(side)[1] + off[1]);
        if (need <= 0.05) break; off[1] += need;
      }
      return D;
    }
    ikLeg(side, hip, ank, tilt, wantRel) {
      const W = this.rd.W, Ls = this.rd.lengths;
      const th = 'thigh_' + side, sh = 'shin_' + side, ft = 'foot_' + side, A0 = this.ankle0(side);
      const H = [W[th][0] + hip[0], W[th][1] + hip[1]], A = [A0[0] + ank[0], A0[1] + ank[1]];
      const L1 = Ls[th], L2 = Ls[sh];
      const vx = A[0] - H[0], vy = A[1] - H[1];
      let d = Math.hypot(vx, vy); d = Math.min(Math.max(d, 0.25 * (L1 + L2)), (L1 + L2) * 0.9999);
      const phi = Math.atan2(vy, vx), al = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
      const t1 = phi + al, K = [H[0] + L1 * Math.cos(t1), H[1] + L1 * Math.sin(t1)], t2 = Math.atan2(A[1] - K[1], A[0] - K[0]);
      const t1d = t1 / RAD, t2d = t2 / RAD, t1s = W[th][2], t2s = W[sh][2];
      const D = { [th]: { rot: wrap(t1d - t1s) }, [sh]: { rot: wrap((t2d - t1d) - (t2s - t1s)) } };
      if (W[ft]) D[ft] = { rot: wrap((tilt || 0) - (t2d - t2s)) };
      return wantRel ? { D, rel: wrap(t2d - t2s) } : D;
    }
    poseToDeltas(P) {
      const W = this.rd.W, D = {};
      const hx = P.x || 0, hy = P.y || 0, lean = P.lean || 0;
      D[this.rd.hipbone || 'hip'] = { x: hx, y: hy };
      D.torso = { rot: -lean, sx: P.sq === undefined ? 1 : P.sq, sy: P.sw === undefined ? 1 : P.sw };
      D.head = { rot: -(P.head || 0) };
      for (const s of ['f', 'b']) {
        const aw = W['arm_' + s][2], fw = W['fore_' + s][2], ww = W['weapon_' + s][2];
        const U = P['U' + s], F = P['F' + s], Wp = P['W' + s];
        D['arm_' + s] = { rot: U - aw + lean };
        D['fore_' + s] = { rot: (F - U) - (fw - aw) };
        const wrel = (Wp - F) - (ww - fw), sx = P['Ws' + s] === undefined ? 1 : P['Ws' + s];
        if (W['hand_' + s]) {
          let flex = P['H' + s];
          if (flex === undefined) {   // separate hand image: the fist turns with the weapon (soft limit 55); mesh wrist: half, max 30
            const x = wrap((Wp - F) - 90);
            flex = this.rd.hands ? 55 * Math.tanh((x + 45) / 55) : Math.max(-30, Math.min(30, 0.5 * x));
          }
          D['hand_' + s] = { rot: flex };
          D['weapon_' + s] = { rot: wrel - flex, sx };
        } else D['weapon_' + s] = { rot: wrel, sx };
        Object.assign(D, this.leg(s, [hx, hy], P['f' + s] || [0, 0], P['t' + s] || 0));
      }
      if (this.set && this.rd.grip2h && W.arm_b) Object.assign(D, this.gripBack(D));     // only if built with both hands on big weapons
      return D;
    }
    // big weapons held with BOTH hands (build option --grip2h): 2-bone IK puts the far fist on the handle, grip2 above the near fist (same math as rigkit/anim.py)
    gripBack(D) {
      const r = this.rig, g2 = this.rd.grip2, Ls = this.rd.lengths; r.poseDeltas(D);
      const wb = r.boneByName.weapon_f, ab = r.boneByName.arm_b, tb = r.boneByName.torso;
      const T = [wb.worldX + wb.a * g2, wb.worldY + wb.c * g2], S = [ab.worldX, ab.worldY], L1 = Ls.arm_b, L2 = Ls.fore_b;
      let dist = Math.hypot(T[0] - S[0], T[1] - S[1]); dist = Math.min(Math.max(dist, Math.abs(L1 - L2) + 1), 0.999 * (L1 + L2));
      const phi = Math.atan2(T[1] - S[1], T[0] - S[0]), al = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist))));
      let best = null;
      for (const t1 of [phi + al, phi - al]) {
        const E = [S[0] + L1 * Math.cos(t1), S[1] + L1 * Math.sin(t1)], Tc = [S[0] + dist * Math.cos(phi), S[1] + dist * Math.sin(phi)];
        const t2 = Math.atan2(Tc[1] - E[1], Tc[0] - E[0]), bend = wrap((t2 - t1) / RAD);
        if (!best || bend > best[2]) best = [t1, t2, bend];          // natural elbow: forearm turned forward
      }
      const pt = Math.atan2(tb.c, tb.a) / RAD, la = this.rd.local.arm_b[2], lf = this.rd.local.fore_b[2];
      return { arm_b: { rot: wrap(best[0] / RAD - pt - la) }, fore_b: { rot: wrap((best[1] - best[0]) / RAD - lf) } };
    }
    setPose(P) { this.mode = 'pose'; this.poseP = P; this.trail = []; this.prev = null; }
    // Night Camp Pose Studio units -> rig params (same math as rigkit/moves.py Converter)
    ncToParams(Q) {
      const q = Object.assign({ x: 0, air: 0, sq: 1, sw: 1, Ws: 1 }, Q), W = this.rd.W, L = this.rd.lengths;
      const leg = L.thigh_f + L.shin_f, feetDef = this.rd.feet || {};
      const pts = s => { const f = feetDef[s] || { drop: L['foot_' + s], heel: -0.5 * L['foot_' + s], toe: 0.9 * L['foot_' + s] }; return f.pts || [[f.heel, -f.drop], [0, -f.drop], [f.toe, -f.drop]]; };
      const low = (s, t) => { const r = t * RAD; return Math.min(...pts(s).map(([px, py]) => px * Math.sin(r) + py * Math.cos(r))); };
      const vec = {}, dev = {}, base = {}, flat = {};
      for (const s of ['f', 'b']) {
        const th = (-90 + q['L' + s]) * RAD, sh = th - q['K' + s] * RAD;
        vec[s] = [L['thigh_' + s] * Math.cos(th) + L['shin_' + s] * Math.cos(sh), L['thigh_' + s] * Math.sin(th) + L['shin_' + s] * Math.sin(sh)];
        dev[s] = sh / RAD + 90; base[s] = W['thigh_' + s][1] + vec[s][1]; flat[s] = base[s] + low(s, 0);
      }
      const lowest = Math.min(flat.f, flat.b), air = q.air * leg, tilt = {};
      const rigid = !W.foot_f;
      for (const s of ['f', 'b']) {
        if (q['t' + s] !== undefined) tilt[s] = q['t' + s];
        else if (rigid) tilt[s] = dev[s];
        else if (air > 2 || flat[s] - lowest > 0.06 * leg) tilt[s] = 0.75 * dev[s];
        else if (dev[s] < -22) tilt[s] = dev[s] + 22;
        else tilt[s] = 0;
      }
      const hy = air - Math.min(base.f + low('f', tilt.f), base.b + low('b', tilt.b)), hx = q.x * leg;
      const out = { x: hx, y: hy, lean: q.lean, head: q.head - 0.4 * q.lean, sq: q.sq, sw: q.sw };
      for (const s of ['f', 'b']) {
        const A0 = this.ankle0(s), sl = [A0[0] - W['thigh_' + s][0], A0[1] - W['thigh_' + s][1]];
        out['f' + s] = [hx + vec[s][0] - sl[0], hy + vec[s][1] - sl[1]]; out['t' + s] = tilt[s];
      }
      out.Uf = -q.Uf; out.Ff = -(q.Uf - q.Ef); out.Wf = -q.Sf; out.Wsf = q.Ws;
      out.Ub = -q.Ub; out.Fb = -(q.Ub - q.Eb); out.Wb = q.Sb !== undefined ? -q.Sb : -((q.Ub - q.Eb) - 75);
      return out;
    }
    // ---------------- skill effects (vfx.js): the engine asks the studio for bone anchors, afterimages, shake and hit-stop ----------------
    attachVFX(vfx) { this.vfx = vfx; vfx.host = this; }
    playSkill(rec) {
      if (!this.vfx) return;
      this.dash = null; this.offX = this.offY = 0; this.htw = {}; this.hv = { alpha: 1, grow: 1 };
      const moves = [rec.move || 'attack1'].concat(rec.queue || []);
      this.play(moves[0], { queue: moves.slice(1), mix: 0.06 });
      const names = [this.anim].concat(this.queue), hits = []; let acc = 0;
      for (const n of names) { const h = this.meta.hits[n]; hits.push(acc + (h !== undefined ? h : Math.min(0.3, this.dur(n) * 0.4))); acc += this.dur(n); }
      if (rec.hitT !== undefined) hits[0] = rec.hitT;
      this.skillAnims = names; this.skillRec = rec;
      this.vfx.clear(); const run = this.vfx.play(rec, { hits });
      this.preT = run.shift || 0;                    // charge-up: the move waits on its first frame while the wind-up effects play
      return hits.map(h => h + this.preT);
    }
    _posed() { const k = this.anim + '|' + this.t + '|' + (this.prev ? this.prev.w : '') + '|' + this.mode; if (k !== this._poseKey) { this._poseNow(); this._poseKey = k; } }
    anchor(name) {
      this._posed();
      const r = this.rig, B = this.meta.body || this.box, by = n => r.boneByName[n];
      const bp = (b, d) => by(b) ? r.bonePoint(b, d) : null;
      let p = null;
      if (name === 'tip' || name === 'mid') { const L = this.swordLen('f'); p = bp('weapon_f', L ? L * (name === 'tip' ? 0.92 : 0.55) : 0); }
      else if (name === 'hand') p = bp('weapon_f', 0);
      else if (name === 'hand_b') p = bp('weapon_b', 0);
      else if (name === 'head' || name === 'top') { const h = by('head'); p = h ? [h.worldX, name === 'top' ? B.y1 + 40 : h.worldY + (B.y1 - h.worldY) * 0.45] : null; }
      else if (name === 'chest') { const t = by('torso'); p = t ? r.bonePoint('torso', ((t.data && t.data.length) || 240) * 0.45) : null; }
      else if (name === 'back') { const t = by('torso'); p = [B.x0 * 0.6, t ? t.worldY + 120 : 500]; }
      else if (name === 'swing') { const o = by('root'), Hh = B.y1 - B.y0; p = [(o ? o.worldX : 0) + Hh * 0.26, Hh * 0.5]; }
      else { const o = by('root'); p = [o ? o.worldX : 0, 0]; }
      if (!p) p = [0, (B.y1 || 1000) * 0.5];
      const gk = this.hv.grow;
      return [p[0] * gk + this.offX, p[1] * gk + this.offY];
    }
    tweenHero(key, to, dur, hold, back) { this.htw[key] = { from: this.hv[key], to, dur: Math.max(0.001, dur), hold: hold || 0, back: Math.max(0.001, back || 0.001), t: 0 }; }
    _tweenStep(k, dt) {
      const w = this.htw[k], base = 1, e = f => f * f * (3 - 2 * f); w.t += dt;
      if (w.t < w.dur) this.hv[k] = w.from + (w.to - w.from) * e(w.t / w.dur);
      else if (w.t < w.dur + w.hold) this.hv[k] = w.to;
      else if (w.t < w.dur + w.hold + w.back) this.hv[k] = w.to + (base - w.to) * e((w.t - w.dur - w.hold) / w.back);
      else { this.hv[k] = base; delete this.htw[k]; }
    }
    ghost(col) {                                  // flat-colour silhouette of the current pose for afterimages
      const B = this.box, k = 0.3, pad = 60, w = Math.max(2, Math.ceil((B.x1 - B.x0 + pad * 2) * k)), h = Math.max(2, Math.ceil((B.y1 - B.y0 + pad * 2) * k));
      const c = this.makeCanvas(w, h), g = c.getContext('2d');
      this._posed(); this.rig.draw(g, [k, 0, 0, -k, (pad - B.x0) * k, (B.y1 + pad) * k], {});
      if (col) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.7; g.fillStyle = col; g.fillRect(0, 0, w, h); }
      return { img: c, x0: B.x0 - pad, x1: B.x1 + pad, y0: B.y0 - pad, y1: B.y1 + pad };
    }
    heroScale() { const B = this.meta.body || this.box; return Math.max(0.6, Math.min(1.2, (B.y1 - B.y0) / 1150)); }
    hitstop(sec) { this.freeze = Math.max(this.freeze, sec); }
    shake(amp, dur) { if (dur >= this.shakeT) { this.shakeT = dur; this.shakeD = Math.max(0.05, dur); } this.shakeAmp = Math.max(this.shakeT > 0 ? this.shakeAmp : 0, amp); }
    dashTo(dx, dy, dur, hold, back) { this.dash = { x0: this.offX, x1: dx, h: dy || 0, dur: Math.max(0.001, dur), hold: hold || 0, back: Math.max(0, back || 0), t: 0 }; }
    _dashStep(dt) {
      const D = this.dash; D.t += dt;
      if (D.t < D.dur) { const f = D.t / D.dur; this.offX = D.x0 + (D.x1 - D.x0) * (1 - (1 - f) * (1 - f)); this.offY = D.h * Math.sin(Math.PI * f); }
      else if (D.t < D.dur + D.hold) { this.offX = D.x1; this.offY = 0; }
      else if (D.t < D.dur + D.hold + D.back) { const f = (D.t - D.dur - D.hold) / D.back; this.offX = D.x1 * (1 - f * f * (3 - 2 * f)); this.offY = 0; }
      else { this.offX = 0; this.offY = 0; this.dash = null; }
    }
    _skillBg(W, H, gy, day) {                     // top-down forest floor in the spirit of the game's maps: dark ground, outlined plants and rocks, glowing flowers
      const k = 's' + W + 'x' + H + 'x' + Math.round(gy) + (day ? 'd' : 'n'); if (this._bg[k]) return this._bg[k];
      for (const key in this._bg) if (key[0] === 's') delete this._bg[key];
      const c = this.makeCanvas(W, H), g = c.getContext('2d');
      const C = day ? { ground: '#1f3529', dark: 'rgba(12,24,18,0.45)', lite: 'rgba(48,80,58,0.35)', line: '#0f1a14', blade: ['#3f8a46', '#7cc76a'], blade2: ['#2f6e58', '#5fae8c'], petal: ['#ffffff', '#ffd75a'], glow: '#9dffb0', rock: ['#7f8c96', '#b7c2c9'] }
        : { ground: '#222a40', dark: 'rgba(12,14,28,0.5)', lite: 'rgba(52,62,96,0.35)', line: '#111626', blade: ['#3c7488', '#79b6c6'], blade2: ['#4a5a9a', '#8a9ad8'], petal: ['#c9b4f2', '#fff4c0'], glow: '#7fd0ff', rock: ['#5e6a86', '#9aa6c2'] };
      g.fillStyle = C.ground; g.fillRect(0, 0, W, H);
      let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, u = Math.max(W, H) / 1000;
      for (let i = 0; i < 26; i++) { const x = rnd() * W, y = rnd() * H, r = (60 + rnd() * 140) * u; g.fillStyle = rnd() < 0.55 ? C.dark : C.lite; g.beginPath(); g.ellipse(x, y, r, r * 0.5, 0, 0, 7); g.fill(); }
      const ol = (w) => { g.lineWidth = w; g.strokeStyle = C.line; g.lineJoin = 'round'; g.stroke(); };
      const tuft = (x, y, sz, col) => {                           // fan of pointed blades, dark outline, light tips
        const n = 5 + Math.floor(rnd() * 3);
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.32 + (rnd() - 0.5) * 0.12, L = sz * (0.7 + rnd() * 0.5), w = sz * 0.16;
          const tx = x + Math.cos(a) * L, ty = y + Math.sin(a) * L, nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
          g.beginPath(); g.moveTo(x - nx, y - ny); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5 - nx * 1.2, y + Math.sin(a) * L * 0.5 - ny * 1.2, tx, ty); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + nx * 1.2, y + Math.sin(a) * L * 0.5 + ny * 1.2, x + nx, y + ny); g.closePath();
          g.fillStyle = col[0]; g.fill(); ol(2.4 * u);
          g.beginPath(); g.moveTo(x + Math.cos(a) * L * 0.55, y + Math.sin(a) * L * 0.55); g.lineTo(tx, ty); g.lineWidth = w * 0.7; g.strokeStyle = col[1]; g.lineCap = 'round'; g.stroke();
        }
      };
      const flower = (x, y, sz, glow) => {
        if (glow) { const gr = g.createRadialGradient(x, y, 0, x, y, sz * 2.4); gr.addColorStop(0, 'rgba(127,208,255,0.55)'); gr.addColorStop(1, 'rgba(127,208,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, sz * 2.4, 0, 7); g.fill(); }
        for (let p = 0; p < 5; p++) { const a = p * 1.2566 + 0.3; g.beginPath(); g.ellipse(x + Math.cos(a) * sz * 0.55, y + Math.sin(a) * sz * 0.5, sz * 0.42, sz * 0.32, a, 0, 7); g.fillStyle = glow ? C.glow : C.petal[0]; g.fill(); ol(1.8 * u); }
        g.beginPath(); g.arc(x, y, sz * 0.22, 0, 7); g.fillStyle = C.petal[1]; g.fill(); ol(1.4 * u);
      };
      const rock = (x, y, sz) => { g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = sz * (0.8 + rnd() * 0.3); i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.62) : g.moveTo(x + r, y); } g.closePath(); g.fillStyle = C.rock[0]; g.fill(); ol(2.6 * u); g.beginPath(); g.ellipse(x - sz * 0.2, y - sz * 0.22, sz * 0.38, sz * 0.18, -0.3, 0, 7); g.fillStyle = C.rock[1]; g.fill(); };
      const band = (y) => Math.abs(y - gy) < 0.16 * H;                // keep the stage row (hero and dummies) clearer
      for (let i = 0; i < 70; i++) {
        const x = rnd() * W, y = rnd() * H; if (band(y) && rnd() < 0.75) continue;
        const r = rnd();
        if (r < 0.55) tuft(x, y, (24 + rnd() * 26) * u, rnd() < 0.7 ? C.blade : C.blade2);
        else if (r < 0.8) flower(x, y, (9 + rnd() * 7) * u, rnd() < 0.35);
        else rock(x, y, (14 + rnd() * 20) * u);
      }
      for (let i = 0; i < 9; i++) { const x = rnd() * W, y = rnd() * H, r = (2.5 + rnd() * 2.5) * u; const gr = g.createRadialGradient(x, y, 0, x, y, r * 3.2); gr.addColorStop(0, day ? 'rgba(230,255,170,0.95)' : 'rgba(210,245,255,0.95)'); gr.addColorStop(0.3, day ? 'rgba(200,255,140,0.45)' : 'rgba(160,220,255,0.45)'); gr.addColorStop(1, 'rgba(160,220,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 3.2, 0, 7); g.fill(); }
      const vig = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.4, W / 2, H / 2, Math.max(W, H) * 0.75); vig.addColorStop(0, 'rgba(5,6,14,0)'); vig.addColorStop(1, 'rgba(5,6,14,0.55)'); g.fillStyle = vig; g.fillRect(0, 0, W, H);
      return (this._bg[k] = c);
    }
    // ---------------- drawing ----------------
    _closeBg(W, H) {
      const k = 'c' + W + 'x' + H; if (this._bg[k]) return this._bg[k];
      const c = this.makeCanvas(W, H), g = c.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#191431'); gr.addColorStop(1, '#2a2048');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const glow = g.createRadialGradient(W * 0.5, H * 0.92, 0, W * 0.5, H * 0.92, W * 0.6);
      glow.addColorStop(0, 'rgba(255,150,80,0.16)'); glow.addColorStop(1, 'rgba(255,150,80,0)'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < Math.round(W * H / 9000); i++) {
        g.fillStyle = 'rgba(255,255,255,' + (0.15 + rnd() * 0.5).toFixed(2) + ')';
        const r = rnd() < 0.9 ? 1 : 1.8; g.beginPath(); g.arc(rnd() * W, rnd() * H * 0.8, r * (W / 700 + 0.6), 0, 7); g.fill();
      }
      return (this._bg[k] = c);
    }
    _grassTile(T) {
      const k = 'g' + T; if (this._bg[k]) return this._bg[k];
      const c = this.makeCanvas(T, T), g = c.getContext('2d');
      g.fillStyle = '#6aa35a'; g.fillRect(0, 0, T, T);
      let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const blob = (x, y, r, col) => { for (const dx of [-T, 0, T]) { g.fillStyle = col; g.beginPath(); g.ellipse(x + dx, y, r, r * 0.6, 0, 0, 7); g.fill(); } };
      for (let i = 0; i < 26; i++) blob(rnd() * T, rnd() * T, T * (0.03 + rnd() * 0.06), rnd() < 0.5 ? 'rgba(80,140,70,0.55)' : 'rgba(120,180,100,0.45)');
      // dirt path band with two worn tracks
      const y0 = T * 0.42, y1 = T * 0.78;
      g.fillStyle = '#c9b48a'; g.fillRect(0, y0, T, y1 - y0);
      g.fillStyle = 'rgba(160,130,90,0.55)'; g.fillRect(0, y0 + (y1 - y0) * 0.3, T, T * 0.012); g.fillRect(0, y0 + (y1 - y0) * 0.68, T, T * 0.012);
      g.fillStyle = 'rgba(106,163,90,0.9)';
      for (let x = 0; x < T; x += T / 32) { g.beginPath(); g.ellipse(x + rnd() * 6, y0, T / 40, T / 90 + rnd() * T / 80, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + rnd() * 6, y1, T / 40, T / 90 + rnd() * T / 80, 0, 0, 7); g.fill(); }
      for (let i = 0; i < 14; i++) {                                   // tiny white flowers / petals on the grass
        const x = rnd() * T, y = rnd() < 0.5 ? rnd() * y0 * 0.9 : y1 + rnd() * (T - y1);
        for (const dx of [-T, 0, T]) { g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.ellipse(x + dx, y, T / 140, T / 260, rnd() * 3, 0, 7); g.fill(); }
      }
      return (this._bg[k] = c);
    }
    render(ctx, W, H, dpr, layers) {
      dpr = dpr || 1; layers = layers || {};
      const glr = layers.glr || null, fx = layers.fx || ctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (fx !== ctx) { fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, W, H); }
      const game = this.view === 'game';
      let s, ox, oy, off = 0, T = 0;
      const B = this.box, padX = (B.x1 - B.x0) * 0.04, box = { x0: B.x0 - padX, x1: B.x1 + padX, y0: B.y0, y1: B.y1 + (B.y1 - B.y0) * 0.03 };
      const skill = this.view === 'skill';
      if (skill) {                                   // hero on the left, three straw dummies on the right (vfx.js targets)
        const F = { x0: -1100, x1: 1950, y0: -470, y1: 1650 };
        s = Math.min(W / (F.x1 - F.x0), H / (F.y1 - F.y0));
        ox = W / 2 - (F.x0 + F.x1) / 2 * s; oy = H / 2 + (F.y0 + F.y1) / 2 * s;
      } else if (!game) {
        // fit the body (not the sword) to the width so the character stays large on phones; the height keeps room for raised weapons
        const Bd = this.meta.body || B, bw = (Bd.x1 - Bd.x0) * 1.22, cx = (Bd.x0 + Bd.x1) / 2;
        s = Math.min((W - 16 * dpr) / bw, (H - 40 * dpr) / (box.y1 - box.y0));
        ox = W / 2 - cx * s; oy = H - 26 * dpr + box.y0 * s;
      } else {
        const charPx = Math.min(H * 0.3, 132 * dpr); s = charPx / (this.box.y1 - 60);
        T = Math.round(Math.max(W, H) * 0.9); off = ((this.scroll * s) % T + T) % T;
        ox = W * 0.44; oy = H * 0.66;
      }
      if (this.shakeT > 0) { const a = this.shakeAmp * dpr * Math.min(1.5, this.shakeT / (this.shakeD || 0.28)); ox += (Math.random() * 2 - 1) * a; oy += (Math.random() * 2 - 1) * a * 0.6; }
      const step = 120 * s, dash = ((this.scroll * s) % step + step) % step;
      const bgKey = [W, H, game, Math.round(off), Math.round(dash), Math.round(ox * 2), Math.round(oy * 2)].join();
      if (fx === ctx || bgKey !== this._bgKey || skill) {            // the background layer only changes when something moves it (the skill view redraws: ground effects live there)
        this._bgKey = bgKey;
        if (skill) ctx.drawImage(this._skillBg(W, H, Math.round(oy), this.skillDay), 0, 0);
        else if (!game) ctx.drawImage(this._closeBg(W, H), 0, 0);
        else {
          const tile = this._grassTile(T), ty = Math.round(H * 0.66 - T * 0.6);
          for (let x = -off; x < W; x += T) for (let y = ty - T * 2; y < H; y += T) ctx.drawImage(tile, Math.round(x), Math.round(y));
        }
        ctx.save(); ctx.translate(ox + this.offX * s, oy); ctx.scale(1, 0.2);              // ground shadow
        const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 330 * s); gr.addColorStop(0, game ? 'rgba(30,50,20,0.45)' : 'rgba(5,2,15,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 330 * s, 0, 7); ctx.fill(); ctx.restore();
        if (skill && this.vfx && this.show.fx) this.vfx.drawGround(ctx, [s, 0, 0, -s, ox, oy], W, H);
        if (skill && this.vfx) this.vfx.drawTargets(ctx, [s, 0, 0, -s, ox, oy], false);
        if (!game && !skill) {                                                       // ground dashes that scroll while walking
          ctx.save(); ctx.strokeStyle = 'rgba(200,190,255,0.22)'; ctx.lineWidth = 3 * dpr;
          for (let x = -dash; x < W; x += step) { ctx.beginPath(); ctx.moveTo(x, oy + 2 * dpr); ctx.lineTo(x + step * 0.55, oy + 2 * dpr); ctx.stroke(); }
          ctx.restore();
        }
      }
      const gk = this.hv.grow, world = [s, 0, 0, -s, ox, oy], view = [s * gk, 0, 0, -s * gk, ox + this.offX * s, oy - this.offY * s];
      this._poseNow();
      const ov = { showBones: this.show.bones, showMesh: this.show.mesh, boneWidth: Math.max(1.5, 2.2 * dpr * (game ? 0.6 : 1)), meshWidth: Math.max(1, 0.8 * dpr) };
      const ha = this.hv.alpha;
      if (glr) { glr.begin(W, H); glr.alpha = ha; glr.drawRig(this.rig, view); glr.alpha = 1; this.rig.drawOverlays(fx, view, ov); }
      else { fx.save(); fx.globalAlpha = ha; this.rig.draw(fx, view, ov); fx.restore(); }
      ctx = fx;                                                          // effects and HUD go on the top layer
      const P = (p) => [view[0] * p[0] + view[2] * p[1] + view[4], view[1] * p[0] + view[3] * p[1] + view[5]];
      if (this.show.fx) {
        if (this.trail.length > 1) {                                      // slash ribbon: arcs swept around the moving hand
          const pts = [];
          for (let i = 1; i < this.trail.length; i++) {
            const p0 = this.trail[i - 1], p1 = this.trail[i];
            let da = p1.ang - p0.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
            const n = Math.max(1, Math.min(8, Math.ceil(Math.abs(da) / 0.12)));
            for (let k = (i === 1 ? 0 : 1); k <= n; k++) {
              const f = k / n, hx = p0.h[0] + (p1.h[0] - p0.h[0]) * f, hy = p0.h[1] + (p1.h[1] - p0.h[1]) * f;
              const an = p0.ang + da * f, ln = p0.len + (p1.len - p0.len) * f, age = p0.age + (p1.age - p0.age) * f;
              pts.push({ a: P([hx + Math.cos(an) * ln * 0.46, hy + Math.sin(an) * ln * 0.46]), b: P([hx + Math.cos(an) * ln, hy + Math.sin(an) * ln]), age });
            }
          }
          for (let i = 1; i < pts.length; i++) {
            const q0 = pts[i - 1], q1 = pts[i];
            const al = Math.max(0, 1 - q1.age / 0.09) * 0.62 * (i / pts.length);
            ctx.fillStyle = 'rgba(255,247,222,' + al.toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(q0.a[0], q0.a[1]); ctx.lineTo(q0.b[0], q0.b[1]); ctx.lineTo(q1.b[0], q1.b[1]); ctx.lineTo(q1.a[0], q1.a[1]); ctx.closePath(); ctx.fill();
          }
        }
        for (const sp of this.sparks) {
          const q = P([sp.x, sp.y]), k = sp.age / sp.life, R = (sp.big ? 120 : 80) * s * (0.4 + k);
          ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = sp.big ? '#ffd36b' : '#fff6d8'; ctx.lineWidth = (sp.big ? 7 : 5) * s * 4 * (1 - k * 0.6);
          for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4 + 0.3;
            ctx.beginPath(); ctx.moveTo(q[0] + Math.cos(a) * R * 0.35, q[1] + Math.sin(a) * R * 0.35); ctx.lineTo(q[0] + Math.cos(a) * R, q[1] + Math.sin(a) * R); ctx.stroke();
          }
          ctx.restore();
        }
        for (const r of this.rings) {
          const q = P([r.x, r.y]), k = r.age / r.life;
          ctx.save(); ctx.globalAlpha = (1 - k) * 0.8; ctx.strokeStyle = '#ffe2a8'; ctx.lineWidth = 6 * s * 4;
          ctx.beginPath(); ctx.ellipse(q[0], q[1], 360 * s * (0.3 + k), 60 * s * (0.3 + k), 0, 0, 7); ctx.stroke(); ctx.restore();
        }
      }
      if (skill && this.vfx) this.vfx.drawTargets(ctx, world, true);
      if (this.vfx && this.show.fx) { if (!skill) this.vfx.drawGround(ctx, world, W, H); this.vfx.drawTop(ctx, world, W, H); }
      if (game || skill) {                                                // HP / MP bars and name tag under the feet
        const hx = ox + this.offX * s, bw = Math.max(46 * dpr, 0.62 * (this.box.y1 - 60) * s), bh = (skill ? 6 : 7) * dpr, x = hx - bw / 2;
        let y = oy + 12 * dpr;
        const bar = (frac, col, y) => {
          ctx.fillStyle = 'rgba(20,24,30,0.85)'; this._rr(ctx, x - 2 * dpr, y - 2 * dpr, bw + 4 * dpr, bh + 4 * dpr, (bh + 4 * dpr) / 2); ctx.fill();
          ctx.fillStyle = col; this._rr(ctx, x, y, bw * frac, bh, bh / 2); ctx.fill();
        };
        bar(this.hp, '#7ed46a', y); bar(this.mp, '#69a8f0', y + bh + 6 * dpr);
        ctx.font = '600 ' + Math.round(15 * dpr) + 'px Mitr, "Noto Sans Thai", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.lineWidth = 4 * dpr; ctx.strokeStyle = 'rgba(25,25,35,0.9)'; ctx.fillStyle = '#ffffff';
        const ny = y + 2 * (bh + 6 * dpr) + 2 * dpr; ctx.strokeText(this.name, hx, ny); ctx.fillText(this.name, hx, ny);
      }
    }
    _rr(ctx, x, y, w, h, r) { r = Math.min(r, h / 2, w / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { Studio }; else root.Studio = Studio;
})(typeof self !== 'undefined' ? self : this);
