// mount.js: ตัวสัตว์ขี่ที่เกมเรียกใช้   const m = AldriaMounts.make('starhorse', { tack: 'red' });
//   m.ride(hero)  ขึ้นขี่ แล้วสั่งอัศวินตัวเดิมต่อได้เลย (play face update draw)   m.off()  ลง
//   m.face(มุม) m.update(dt, vx, vy) m.draw(g, sx, sy, s)  ตอนไม่มีคนขี่ เช่นจูงเดินหรือยืนในคอก   พิกัดเดียวกับอัศวิน
// ตอนมีคนขี่ สัตว์ถูกปั้นลงในเฟรมเดียวกับอัศวิน จึงบังกันถูกทุกมุมและนั่งติดอานเสมอ   มีแค่ draw ที่ต้องมี canvas
(function (root) {
  const H = root.AldriaHeroes, X = root.AldriaMounts, { Kit, U } = X, { TAU, sin, cos, cl, fract, smooth, turn } = U, { add, sub, mul, mix, mix3, rx, ry, rz, mv, mm, unit } = H.V3, UNIT = H.UNIT, ART = X.ART = X.ART || {}, HP = (H.Base || H.Hero).prototype;
  X.art = (id, o) => { ART[id] = o; }; X.kitOf = {};
  const near = a => ((a % TAU) + TAU * 1.5) % TAU - Math.PI, ease = (h, t) => 1 - Math.exp(-h / t), SIT = 4.4, UP = 0.52, RUNV = 115, CHEST = [0, 0, 21.5], back = u => { const c = 1.4, q = u - 1; return 1 + (c + 1) * q * q * q + c * q * q; };
  const PAINT = new Map();
  // สีของตัวนี้กับสีอานที่เลือก
  function paintOf(id, tack) { const k = id + '|' + tack; let p = PAINT.get(k); if (p) return p; const A = ART[id], t = X.TACK.find(q => q.id === tack) || X.TACK[0], c = Object.assign({ W: '#f4ecdd', K: '#4b3b49', N: '#e3a08f', Q: '#6b4534', G: '#d9a944', I: '#b3b6c4', V: '#d6dbe4', E: '#33232d', H: '#fffaf0', L: '#e99a8c', X1: '#ffe08a', X2: '#8fe4ff', X3: '#ff9a5c' }, A.paint); for (const n of ['S', 'T', 'Q']) if (t[n]) c[n] = t[n]; p = {}; for (const n in c) p[X.NAME[n]] = c[n]; PAINT.set(k, p); return p; }

  class Mount {
    constructor(id, o) {
      const d = X.byId.get(id) || X.byName.get(id), A = d && ART[d.id]; if (!A) throw new Error('ไม่รู้จักสัตว์ขี่ ' + id); o = o || {}; this.d = d; this.id = d.id; this.A = A; this.name = o.name || d.nick; this.tack = o.tack || 'own'; this.dir = this.want = o.dir === undefined ? Math.PI / 2 : o.dir; this.seed = o.seed === undefined ? Math.random() * 9 : o.seed;
      Object.assign(this, { t: this.seed, ph: 0, go: 0, run: 0, v: 0, spin: 0, bank: 0, surge: 0, look: 0, lookTo: 0, lookT: 1, blink: 2, up: 1, happy: 0, h: null, light: null, puffs: [], vel: [0, 0], grow: 1, dist: 0 }); this.M = new H.Model();
    }
    get height() { return this.A.tall * UNIT; }
    paint(t) { this.tack = t; this.pal = null; this.cache = null; if (this.h && !this.h.rides) this.dress(this.h); return this; }
    face(a, now) { this.want = a; if (now) { this.dir = a; this.spin = 0; } return this; }
    cheer() { this.happy = 1.1; return this; }
    // vx vy = ความเร็วจริงบนพื้นโลก (พิกเซลโลกต่อวินาที)
    update(dt, vx, vy) { if (this.h) return this; const x = -near(this.want - this.dir), y = 1.386 / 0.07, j = this.spin + x * y, e = Math.exp(-y * dt), was = this.dir; this.dir = this.want + (x + j * dt) * e; this.spin = (this.spin - j * y * dt) * e; this.tick(dt, vx || 0, vy || 0, near(this.dir - was) / (dt || 1)); return this; }
    tick(dt, vx, vy, spin) {
      const A = this.A, v = Math.hypot(vx, vy) / UNIT, sp = Math.min(v, 420), dv = (sp - this.v) / (dt || 1); this.vel = [vx, vy]; this.t += dt; this.v = sp; this.go += ((v > 6 ? cl(0.4 + v / 70, 0, 1) : 0) - this.go) * ease(dt, 0.09); this.run += (smooth((v - RUNV) / 95) - this.run) * ease(dt, 0.12);
      this.surge += (cl(dv * 0.006, -5, 5) - this.surge) * ease(dt, 0.1); this.bank += (cl(spin * Math.min(1, v / 120) * 2.6, -13, 13) - this.bank) * ease(dt, 0.09); this.dist += sp * dt; const c = A.cycle ? A.cycle(this.run) : U.cycle(A.gait, this.run); this.ph = fract(this.ph + (this.go > 0.02 ? Math.max(sp, this.go * 22) / c * dt : 0));
      if ((this.lookT -= dt) < 0) { this.lookT = 1.6 + fract(sin(this.t * 91.7) * 437.5) * 3.4; this.lookTo = this.go > 0.3 ? 0 : (fract(sin(this.t * 47.3) * 913.1) - 0.5) * 56; } this.look += (cl(this.lookTo * (1 - this.go) - spin * 5, -38, 38) - this.look) * ease(dt, 0.22); if ((this.blink -= dt) < -0.13) this.blink = 1.8 + fract(sin(this.t * 13.7) * 71.3) * 3.6; this.happy = Math.max(0, this.happy - dt); if (this.up < 1) { this.up = Math.min(1, this.up + dt / UP); if (this.up === 1 && this.landed) this.landed(this); }
      this.drift(dt);
    }
    // ค่าท่าที่ภาพใช้   ph ใส่มาเองตอนทำภาพนิ่ง (still)
    pose(still) { const P = { t: this.t, ph: this.ph, go: this.go, run: this.run, v: this.v, bank: this.bank, surge: this.surge, look: this.look, blink: this.blink < 0, happy: this.happy > 0 ? sin(Math.min(1, this.happy) * Math.PI) : 0, dist: this.dist, rider: !!this.h, m: this }; if (still !== undefined) { P.ph = still; P.dist = still * (this.A.cycle ? this.A.cycle(P.run) : U.cycle(this.A.gait, P.run)); P.bank = P.surge = P.look = 0; P.blink = false; } P.breath = sin(P.t * 2.1); if (this.A.pose) this.A.pose(P); return P; }
    // กรอบของลำตัวในเฟรมนี้ { o, m } และจุดในกรอบนั้น
    frame(P) { const b = this.A.body(P), g = this.grow, o = mul(b.o, g), m = turn(b.r); return { o, m, r: b.r, pt: p => add(o, mv(m, mul(p, g))) }; }
    model(M, P, s, still) { const k = new Kit(M, P), F = this.frame(P); k.k = this.grow; k.F = { o: this.A.body(P).o, m: F.m }; k.body = fn => k.at(k.F.o, F.m, fn); k.bp = p => add(k.F.o, mv(F.m, p)); k.s = s && s.hands ? s : null; k.still = still; this.A.make(k, P, k.s); this.bit = this.A.bit ? this.A.bit[1] : null; }      // k.bp = จุดบนลำตัวในกรอบพื้น
    dress(h) { h.overlay('mount', { paint: { mount: paintOf(this.id, this.tack) }, adds: [{ slot: 'mount', fn: (M, s) => { const F = M.F; M.F = null; this.model(M, this.P || this.pose(), s); M.F = F; } }] }); }

    // ---------------------------------------------------------------- ขึ้นขี่: คุมอัศวินตัวเดิม เฉพาะตัวนี้ตัวเดียว ลงแล้วคืนทุกอย่าง
    ride(h, o) {
      if (this.h) this.off(true); if (h.mount) h.mount.off(true); o = o || {}; this.h = h; h.mount = this; this.dir = h.dir; this.up = o.now ? 1 : 0; this.grow = o.now ? 1 : 0.05; if (h.rides) { h.rides(this, o); if (!o.now) this.burst(14); return this; }      // ตัวเอกลายเส้น: game/heroline/src/ride.js วาดเป็นชั้น
      const RIDE = /^(idle|ready|walk|run|sit)$/;
      h.raw = (c, t) => { const base = HP.raw.call(h, RIDE.test(c.name) ? { name: 'idle', t, T: H.sit ? 3.2 : 1 } : c, RIDE.test(c.name) ? h.time % 3.2 : t); return this.seat(h, base, RIDE.test(c.name), h.still_ ? fract(t / c.T) : undefined); };
      h.holds = () => h.w.carry === 'hand' || h.w.carry === 'worn';
      h.over = P => { const Q = HP.over.call(h, P); for (const i of [0, 1, 2, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27]) Q.v[i] = P.v[i]; return Q; };
      h.solve = (P, still) => { const s = HP.solve.call(h, P, still); s.P.sit = 1; if (h.cloth && !h.cloth.pad) { const own = h.cloth.shapes; h.cloth.pad = own; h.cloth.shapes = (q, M) => { const L = own.call(h.cloth, q, M); if (this.h !== h) return L; const F = this.frame(this.P || this.pose()); for (const [a, b, r0, r1] of this.A.caps || []) { const p = M.pt(F.pt(a)), e = M.pt(F.pt(b)); L.push([p[0], p[1], p[2], e[0], e[1], e[2], r0 * this.grow, r1 * this.grow, undefined]); } return L; }; } return s; };
      h.build = (P, still) => { h.still_ = false; if (still) { const c = h.clip; this.P = this.pose(fract(c.t / c.T)); } else this.P = this.pose(); try { return HP.build.call(h, P, still); } finally { this.P = null; } };
      h.softDraw = (R, k) => { h.still_ = true; try { return HP.softDraw.call(h, R, k); } finally { h.still_ = false; } };
      h.update = (dt, vx, vy) => { const was = h.dir, c = h.clip; if (vx === undefined) { const v = /^(walk|run)$/.test(c.name) ? c.speed || 380 : 0; vx = cos(h.dir) * v; vy = sin(h.dir) * v; } this.tick(dt, vx, vy, this.turned || 0); if (this.grow !== 1) this.grow = this.up >= 1 ? 1 : cl(back(Math.min(1, this.up / 0.62)), 0.05, 1.2); HP.update.call(h, dt, vx, vy); this.dir = h.dir; this.turned = near(h.dir - was) / (dt || 1); };      // ตัวสัตว์ขยับก่อน คนนั่งจึงตามทันในเฟรมเดียวกัน
      h.draw = (g, sx, sy, s) => { s = s || 1; this.under(g, sx, sy, s); X.quick && !h.force ? X.quick(() => HP.draw.call(h, g, sx, sy, s)) : HP.draw.call(h, g, sx, sy, s); this.above(g, sx, sy, s); };
      this.dress(h); h.sw = o.now ? null : { k: 0.6 }; if (o.now) { h.off_ = 0; h.off = null; h.P = h.raw(h.clip, h.clip.t); h.V = new Float64Array(H.NV); h.out = h.over(h.P); } else this.burst(14); return this;
    }
    // ท่านั่ง: สะโพกติดอาน เท้าอยู่ในโกลน มือจับสายบังเหียน   base = ท่ายืนที่ให้มือกับอาวุธมา
    seat(h, base, reins, still) {
      const A = this.A, P = this.P || this.pose(still), F = this.frame(P), v = base.v.slice(), f = h.look.sex, S = F.pt(A.seat), w = h.w, r = F.r, run = P.run * P.go, L = A.lean || [2, 13], ln = mix(L[0], L[1], run) - r[0] * 0.45 + P.surge * 0.8, bob = sin(TAU * P.ph * (A.beat || 1) + 0.6) * P.go, hy = cl(P.look * 0.35, -20, 20), u = this.up < 1 ? smooth(this.up / 0.86) : 1, arc = this.up < 1 ? sin(Math.PI * cl(this.up / 0.86, 0, 1)) : 0;
      const R = v.slice(); R[0] = S[0]; R[1] = S[1]; R[2] = S[2] + SIT - H.HIPZ[f] + Math.max(0, bob) * run * 1.1; R[3] = r[2] * 0.6; R[4] = r[1] * 0.8; R[6] = ln + P.breath * 0.5; R[7] = -r[1] * 0.35; R[8] = 2.5 * sin(TAU * P.ph) * P.go; R[5] = hy - R[3]; R[9] = -ln * 0.62 + P.breath * 0.6 - bob * 1.6; R[10] = -r[1] * 0.3; R[11] = 12 + 40 * run; R[12] = 9 * sin(TAU * P.ph); R[13] = R[14] = R[15] = 0; R[16] = 0; R[17] = 0;
      for (const s of [1, -1]) { const i = s > 0 ? 18 : 23, q = A.foot, p = F.pt([q[0] * s, q[1], q[2] + (q[5] || 0)]); R[i] = p[0] * s; R[i + 1] = p[1]; R[i + 2] = p[2] - 3.4; R[i + 3] = (q[3] || 0) + r[0] * 0.6; R[i + 4] = -s * (q[4] === undefined ? 24 : q[4]); }
      const Q = Object.assign({}, base, { v: R });
      if (reins) { const hip = [R[0], R[1], H.HIPZ[f] + R[2]], O = add(hip, mv(rx(-R[6]), CHEST)), m = w.main === 'l' ? -1 : 1, free = w.carry === 'hand'; for (const s of [1, -1]) { const i = s > 0 ? 28 : 34; let p; if (free && s === m) p = add(hip, mv(mm(rz(R[3]), rx(-R[6] * 0.6)), [s * 11.5, 10.5, 11 + bob * 0.6])); else { const g = A.rein || [2.8, A.seat[1] + 12.5, A.seat[2] + 13]; p = F.pt([g[0] * s, g[1] + bob * 0.8, g[2] + bob * 0.5]); } const q = sub(p, O), e = unit([s * 0.85, -0.35, -0.62]); for (let j = 0; j < 3; j++) { R[i + j] = q[j]; R[i + 3 + j] = e[j]; } } R[40] = 0; }
      if (u < 1) for (let i = 0; i < 40; i++) R[i] = mix(v[i], R[i], i < 3 ? smooth(this.up / 0.8) : u); if (arc) { R[2] += 24 * arc; R[20] += 26 * arc; R[25] += 26 * arc; } return Q;
    }
    // ลงจากหลัง: อัศวินกลับไปใช้ท่าเดิมทุกท่า   คืนตัวสัตว์ที่ว่างแล้ว จะให้วิ่งหนีหรือจูงต่อก็ได้
    off(now) { const h = this.h; if (!h) return this; const z = this.grow; if (h.unride) { h.unride(now); this.h = null; h.mount = null; this.up = 1; this.grow = z; this.pal = null; return this; } for (const k of ['raw', 'holds', 'over', 'solve', 'build', 'softDraw', 'update', 'draw']) delete h[k]; if (h.cloth && h.cloth.pad) { delete h.cloth.shapes; h.cloth.pad = null; } this.h = null; h.mount = null; this.up = 1; this.grow = z; h.overlay('mount', null); h.sw = { k: now ? 0.5 : 1.1 }; this.pal = null; return this; }

    // ---------------------------------------------------------------- วาด
    build(still) { const M = this.M, d8 = this.dir * 180 / Math.PI + 90; M.reset(still === undefined ? d8 : Math.round(d8 / 45) * 45); if (!this.pal) this.pal = H.paints('#cf4540', '#a98763', { mount: paintOf(this.id, this.tack) }); M.map = this.pal.maps.mount; this.P = this.pose(still); this.model(M, this.P, null, still !== undefined); this.P = null; M.map = null; return M; }
    draw(g, sx, sy, s) {
      if (this.h) return this.h.draw(g, sx, sy, s); s = s || 1; this.under(g, sx, sy, s); const m = g.getTransform(), z = Math.hypot(m.a, m.b) || 1, N = root.AldriaHeroLine;
      if (N && N.beast && !this.force) { const S = s * N.SIZE; let k = Math.min(S * z, 4); if (this.k0 && Math.abs(k / this.k0 - 1) < 0.18) k = this.k0; else this.k0 = k; const r = N.beast(this, k); if (r) { const e = r.e, q = S; g.save(); g.translate(sx, sy); if (r.flip) g.scale(-1, 1); g.drawImage(e.cv, e.x * q, e.y * q, e.w * q, e.h * q); g.restore(); } this.above(g, sx, sy, s); return; }      // ลายเส้นแบบเดียวกับตัวเอก (game/heroline/src/ride.js)
      const R = H.renderer(this.force); let k = Math.min(UNIT * s * z, 6), r; const amb = HP.amb.call(this);
      if (R.soft || this.thrift) { k = Math.min(k, R.soft ? 2 : 3); const n = this.go > 0.3 ? 8 : 6, i = this.go > 0.3 ? Math.floor(this.ph * n) : Math.floor(this.t * 3) % n, id = [this.go > 0.3 ? (this.run > 0.5 ? 'r' : 'w') : 'i', i, Math.round(this.dir / TAU * 8) & 7, k.toFixed(2), this.grow.toFixed(1), amb[3] ? amb.join() : ''].join(), K = this.cache || (this.cache = new Map()); r = K.get(id); if (!r) { const t = this.t, go = this.go; if (go <= 0.3) this.t = i / n * TAU / 2.1; const q = R.render(this.build(i / n), this.pal.pal, k, amb); this.t = t; r = q; if (!R.soft) { const cv = document.createElement('canvas'); cv.width = q.w; cv.height = q.h; cv.getContext('2d').drawImage(q.cv, q.sx, q.sy, q.w, q.h, 0, 0, q.w, q.h); r = { cv, sx: 0, sy: 0, w: q.w, h: q.h, x: q.x, y: q.y }; } if (K.size > 160) K.delete(K.keys().next().value); K.set(id, r); } }
      else r = (X.render || ((R, ...a) => R.render(...a)))(R, this.build(), this.pal.pal, k, amb); const q = UNIT * s / k; g.drawImage(r.cv, r.sx, r.sy, r.w, r.h, sx + r.x * q, sy + r.y * q, r.w * q, r.h * q); this.above(g, sx, sy, s);
    }
    // จุดในกรอบของตัวสัตว์ -> พิกเซลโลกเทียบเท้า { x, y บนพื้น, z }
    at(p) { const c = cos(this.dir), s = sin(this.dir), g = this.grow * UNIT; return { x: (c * p[1] - s * p[0]) * g, y: (s * p[1] + c * p[0]) * g, z: p[2] * g * H.PROJ.CP }; }
    // จุดบนลำตัว (รวมการโยกของเฟรมนี้)
    on(p) { const P = this.P || this.pose(), b = this.A.body(P), q = add(b.o, mv(turn(b.r), p)); return this.at(q); }
    // จุดผูกเชือกจูง
    halter() { return this.bit ? this.at(this.bit) : this.on([0, 20, 6]); }
    under(g, sx, sy, s) { const w = this.A.shadow, z = (this.A.air || 0) + 0, k = this.grow * UNIT; g.save(); g.translate(sx, sy); g.scale(s, s * 0.5); g.rotate(this.dir); g.fillStyle = `rgba(38,18,46,${0.27 - Math.min(0.1, z * 0.008)})`; g.beginPath(); g.ellipse((w[2] || 0) * k, 0, w[1] * k, w[0] * k, 0, 0, 7); g.fill(); g.restore(); g.save(); g.translate(sx, sy); g.scale(s, s); if (this.A.back) this.A.back(g, this, this.pose()); this.drawPuffs(g, -1); g.restore(); }
    above(g, sx, sy, s) { g.save(); g.translate(sx, sy); g.scale(s, s); if (this.A.front) this.A.front(g, this, this.pose()); this.drawPuffs(g, 1); g.restore(); }
    // ---- ฝุ่น ไอน้ำ ดาว ใบไม้: พิกเซลโลกเทียบเท้า ลอยไปข้างหลังตามที่ตัวเคลื่อน
    puff(kind, p, o) { if (this.puffs.length > 36 || this.calm) return; this.puffs.push(Object.assign({ kind, x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 18, t: 0, life: 0.6, r: 7, a: Math.random() * 6, w: (Math.random() - 0.5) * 6, c: '#efe3cc' }, o)); }
    burst(n) { for (let i = 0; i < n; i++) { const a = i / n * TAU; this.puff('cloud', { x: cos(a) * 16, y: sin(a) * 16, z: 6 }, { vx: cos(a) * 120, vy: sin(a) * 120, vz: 26 + (i % 3) * 18, r: 13 + (i % 3) * 4, life: 0.5, c: '#fff8ea' }); } for (let i = 0; i < 6; i++) this.puff('star', { x: 0, y: 6, z: 30 }, { vx: cos(i * 1.05) * 150, vy: sin(i * 1.05) * 90, vz: 70, r: 6, life: 0.6, c: '#ffd95c' }); }
    drift(dt) {
      const A = this.A, L = this.puffs; for (const p of L) { p.t += dt; p.x += (p.vx - this.vel[0]) * dt; p.y += (p.vy - this.vel[1]) * dt; p.z += p.vz * dt; p.a += p.w * dt; const k = Math.exp(-dt * 3); p.vx *= k; p.vy *= k; if (p.g) p.vz -= p.g * dt; else p.vz *= Math.exp(-dt * 1.4); if (p.z < 0) p.z = 0; } this.puffs = L.filter(p => p.t < p.life);
      this.emit = (this.emit || 0) + dt; const rate = A.emit ? A.emit[0] : 0.09; if (this.emit > rate) { this.emit = 0; const P = { go: this.go, run: this.run, t: this.t, ph: this.ph }; if (A.emit) A.emit[1](this, P); else if (P.run * P.go > 0.5) this.dust(); }
    }
    dust(c, x, y) { const s = Math.random() < 0.5 ? 1 : -1; this.puff('cloud', this.at([s * (x || 6), y === undefined ? -14 : y, 1]), { vx: this.vel[0] * 0.25, vy: this.vel[1] * 0.25, r: 6 + Math.random() * 6, life: 0.45, c: c || '#eadcc0', vz: 14 }); }
    drawPuffs(g, side) { for (const p of this.puffs) if ((p.y > 0 ? 1 : -1) === side || (side > 0 && p.top)) { if (side < 0 && p.top) continue; const u = p.t / p.life, D = DRAW[p.kind] || DRAW.cloud; g.save(); g.translate(p.x, p.y * 0.5 - p.z); g.globalAlpha *= p.fade === undefined ? 1 - u * u : Math.min(1, u * 5) * (1 - u); D(g, p, u); g.restore(); } }
  }
  const INK = '#33232d', blob = (g, r) => { g.beginPath(); g.arc(-r * 0.45, r * 0.1, r * 0.62, 0, 7); g.arc(r * 0.4, r * 0.16, r * 0.56, 0, 7); g.arc(0, -r * 0.24, r * 0.66, 0, 7); }, starPath = (g, r, k) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * (k || 0.45) : r; g.lineTo(cos(a) * q, sin(a) * q); } g.closePath(); };
  // ก้อนควันมีเส้นขอบเหมือนลายเส้นของเกม
  const DRAW = {
    cloud(g, p, u) { const r = p.r * (0.6 + u * 0.7); g.fillStyle = INK; blob(g, r + 1.7); g.fill(); g.fillStyle = p.c; blob(g, r); g.fill(); },
    star(g, p, u) { g.rotate(p.a * 0.4); starPath(g, p.r * (1 - u * 0.4)); g.lineWidth = 2.6; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.fillStyle = p.c; g.fill(); },
    leaf(g, p) { g.rotate(p.a); g.scale(1, 0.55 + 0.4 * sin(p.a * 2)); g.beginPath(); g.moveTo(-p.r, 0); g.quadraticCurveTo(0, -p.r, p.r, 0); g.quadraticCurveTo(0, p.r, -p.r, 0); g.lineWidth = 2.2; g.strokeStyle = INK; g.stroke(); g.fillStyle = p.c; g.fill(); },
    bubble(g, p, u) { const r = p.r * (0.7 + 0.4 * u); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = 'rgba(214,244,255,.42)'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = 'rgba(44,72,110,.8)'; g.stroke(); g.beginPath(); g.arc(-r * 0.35, -r * 0.38, r * 0.24, 0, 7); g.fillStyle = '#fff'; g.fill(); },
    glow(g, p, u) { const r = p.r * (1 - u * 0.5), q = g.createRadialGradient(0, 0, 0, 0, 0, r * 2.4); q.addColorStop(0, p.c); q.addColorStop(1, 'rgba(255,255,255,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(-r * 2.4, -r * 2.4, r * 4.8, r * 4.8); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fffbe4'; g.beginPath(); g.arc(0, 0, r * 0.42, 0, 7); g.fill(); },
    paper(g, p) { g.rotate(p.a); g.scale(1, 0.35 + 0.6 * Math.abs(sin(p.a * 1.7))); g.fillStyle = p.c; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.rect(-p.r * 0.7, -p.r, p.r * 1.4, p.r * 2); g.stroke(); g.fill(); },
    note(g, p) { g.rotate(sin(p.a) * 0.3); g.strokeStyle = INK; g.fillStyle = p.c; g.lineWidth = 2.4; g.beginPath(); g.ellipse(-2, 4, 4.4, 3.3, -0.4, 0, 7); g.stroke(); g.fill(); g.beginPath(); g.moveTo(2, 3); g.lineTo(2, -9); g.quadraticCurveTo(8, -7, 7, -2); g.stroke(); },
    flame(g, p, u) { const r = p.r * (1 - u * 0.7); g.rotate(sin(p.a * 3) * 0.2); for (const [k, c] of [[1.24, INK], [1, p.c], [0.55, '#fff0a8']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, -r * 1.7 * k); g.quadraticCurveTo(r * 1.2 * k, 0, 0, r * k); g.quadraticCurveTo(-r * 1.2 * k, 0, 0, -r * 1.7 * k); g.fill(); } }
  };
  const glow = (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.save(); g.globalCompositeOperation = 'lighter'; if (a !== undefined) g.globalAlpha *= a; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
  // เชือกจูงจากมืออัศวินถึงตัวสัตว์: จุดเป็นพิกเซลจอ
  const rope = (g, a, b, s) => { const mx = (a[0] + b[0]) / 2, my = Math.max(a[1], b[1]) + 14 * s; g.save(); g.lineCap = 'round'; for (const [c, w] of [[INK, 5.4], ['#c99a5b', 2.8]]) { g.strokeStyle = c; g.lineWidth = w * s; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(mx, my, b[0], b[1]); g.stroke(); } g.restore(); };
  Object.assign(X, { Mount, make: (id, o) => new Mount(id, o), paintOf, glow, rope, INK, near });
})(typeof self !== 'undefined' ? self : globalThis);
