// hero.js — AldriaHeroLine.Hero ใช้แทน AldriaHeroes.Hero ได้ทันที: เวลา ท่า เหตุการณ์ จังหวะโดน ชุดคำสั่ง สืบทอดจากตัวเดิมทั้งหมด เปลี่ยนแค่ภาพ
// โหลดหลัง AldriaHeroes (data model weapons moves render hero) แล้วตามด้วย pen sins pose gear body head hero
(function (root) {
  const L = root.AldriaHeroLine, H = root.AldriaHeroes, { PI, TAU, clamp, lerp } = L.M, SIZE = 1.05, BLEND = 0.1, ROOM = 100e6; L.register(H);
  const COUNT = { idle: 16, ready: 10, walk: 8, run: 8, channel: 14, sit: 10 }, FPS = 24, SHOW = 0.13;
  // ในเกมจริง (30_views.js ตั้ง hero.thrift) งานวาดภาพใหม่ใช้เวลาไม่เกินราวหนึ่งในสาม ภาพที่ยังไม่มีใช้ภาพข้างเคียงแทนไปก่อนจนกว่าจะถึงคิว
  //   0 = วาดตรงทุกภาพ (หน้าเมนูและหน้าทดลอง)  1 = เครื่องปกติ  2 = เครื่องช้า: เฟรมน้อยลงครึ่งหนึ่ง ไม่มีภาพต่อท่า
  const FEW = { idle: 6, ready: 6, walk: 8, run: 8, channel: 8, sit: 6 }, NEAR = [[1, 0], [-1, 0], [2, 0], [-2, 0], [0, 1], [0, -1], [3, 0], [-3, 0], [1, 1], [-1, -1]]; let free = 0, LIT = '';
  // ภาพที่วาดแล้ว ใช้ร่วมกันทุกตัว  เก่าสุดที่ไม่ได้ใช้ถูกทิ้งก่อน
  const kept = new Map(); let bytes = 0; const stats = L.stats = { made: 0, hit: 0, get bytes() { return bytes; }, get size() { return kept.size; }, clear() { kept.clear(); bytes = 0; } };
  const near = a => ((a % TAU) + TAU * 1.5) % TAU - PI, fighting = n => /combo|cast|channel|hurt|dodge|ready/.test(n);
  let uid = 0; const ids = new WeakMap(), tag = o => { if (!o) return 0; let i = ids.get(o); if (!i) ids.set(o, i = ++uid); return i; };

  const names = new Map(), short = s => { let i = names.get(s); if (!i) { if (names.size > 4000) names.clear(); names.set(s, i = ++uid); } return i; };

  class Hero extends H.Hero {
    constructor(o) { super(Object.assign({}, o, { design: 'line' })); this.cloth = null; this.lite = true; this.tr = []; this.n8 = 0; this.fresh = true; }
    set(o) {
      o = Object.assign({}, o); delete o.design; const want = 'line', k = this.look; if (!k) o.design = want; else if ((k.design || null) !== want) o = Object.assign({ sin: k.sin, sex: k.sex, hair: k.hair, hairColor: k.hairColor, color: k.color }, o, { design: want }); super.set(o); this.w = L.refit(H, this.w); this.lk = L.lookOf(this.look, H.SINS); this.pup = new L.Body(this.lk); const still = P => P.src || (P.src = H.idle(0, { weapon: this.w, sex: this.look.sex }));
      const kit = this.kit = { weapon: (g, w, ca, sa, x, y, S, P) => L.weapon(H, this, g, w, ca, sa, x, y, S, P), reach: w => L.reach(H, this, w), over: (P, w, yaw) => L.over(this.w.kit, P, w, yaw) }; L.suitKit(H, this, kit, still); L.capKit(H, this, kit, still);
      this.key = JSON.stringify([this.lk, this.look.sex, this.w.id, tag(this.w.kit), this.look.gear]) + Object.values(this.layers).map(tag).join(); this.crowns = null; this.suitOf = null; this.fresh = true; return this;
    }
    // ท่าดิบของคลิป แล้วผ่าน pose() ในคีย์ของอาวุธ (ถ้ามี)  ตัว ชุด อาวุธ วงดาบ และจุดโดนจึงใช้ท่าเดียวกันเสมอ
    tune(p, name, u) { const K = this.w.kit; return K && K.pose ? K.pose(p, { name, u, armed: this.armed, H, h: this, V: H.V3 }) || p : p; }
    raw(c, t) { if (c.act) { const u = clamp(t / c.T, 0, 1); return L.actRig(this.tune(c.track.at(u * c.track.T), c.name, u)); } return this.tune(super.raw(c, t), c.name, c.loop ? (t / c.T) % 1 : clamp(t / c.T, 0, 1)); }
    // ท่าตามสกิล (acts.js)   dur = เวลาทั้งท่า  hit = วินาทีที่โดน (ไม่ใส่ = ตามสัดส่วนของท่า)  ult = ง้างค้าง   ท่าที่ไม่มีหรือตอนขี่สัตว์ใช้ท่าร่ายเดิม
    act(id, o) {
      o = o || {}; const A = this.mount || !L.act ? null : L.act(H, this.w, id), T = this.play('cast', Object.assign({ dur: o.dur }, o.next && { next: o.next })); if (!A) return T; const c = this.clip; c.name = 'cast:' + id + (o.ult ? '!' : ''); c.act = id; c.track = A.track; c.calm = A.calm; c.N = Math.max(A.T, 0.46); c.T = o.dur || A.T; c.ev = []; c.h0 = A.hit / A.T; c.h1 = clamp((o.hit === undefined ? c.h0 * c.T : o.hit) / c.T, 0.05, 0.95); c.ult = !!o.ult; return c.T;
    }
    // การต่อท่า: ตัวเดิมเล่นท่าดิบ ส่วนความนุ่ม 0.1 วินาทีแรกผสมเองจากท่าที่เห็นล่าสุด
    join() { if (this.sw) this.sw.k = 0; super.join(); } over(P) { return P; }
    from() { if (this.mount || !this.pup || !this.clip || this.fresh || this.time - (this.seen || -9) > 0.3) return null; return this.aim(); }
    // ท่าทับที่ไม่ล็อกตัว (บัฟ โล่ ฮีล เรียก)   ยืนอยู่ = เล่นทั้งตัว   เดินวิ่ง = ขาวิ่งต่อ แขนกับอาวุธทำท่าค้าง   เริ่มฟันหรือร่ายเมื่อไรเลิกเอง
    wave(id, o) { const A = this.mount || !L.act || !this.clip || !this.clip.loop ? null : L.act(H, this.w, id); if (!A) return false; const was = this.from(), T = (o && o.dur) || 0.56; this.gest = { id, A, at: this.time, T, c: { name: 'cast:' + id, act: id, track: A.track, calm: A.calm, N: Math.max(A.T, 0.46), T, t: 0, h0: A.hit / A.T, h1: 0.3, loop: false } }; if (was) this.mixing = { P: was, t: this.time, T: BLEND }; return true; }
    // คลิปที่ต้องวาดจริงตอนนี้
    eff() { const G = this.gest, c = this.clip; if (!G || !c.loop) return c; if (c.name !== 'walk' && c.name !== 'run') { G.c.t = Math.min(G.T, this.time - G.at); return G.c; } return Object.assign({}, c, { from: 'w:' + G.id, wave: G.A }); }
    play(name, o) { if (this.gest && !/^(idle|ready|walk|run)$/.test(name)) this.drop = 1; if (name.startsWith('act:')) return this.act(name.slice(4), o); const c = this.clip, was = this.pup && !this.busyPlay && c && c.name !== name || /combo|cast|hurt|dodge/.test(name) ? this.from() : null; const T = super.play(name, o);
      // คอมโบต่อเนื่อง: เกมเล่นท่ายาว 95% ของจังหวะตี แล้วกลับการ์ดแวบเดียวก่อนตีครั้งถัดไป ถ้าคอมโบก่อนหน้าเพิ่งจบไม่ถึง 0.22 วิ ท่าใหม่เริ่มจากท่าจบเดิม อาวุธจึงไม่สะบัดกลับไปกลับมา
      const m = /^combo([23])$/.exec(name), e = this.ended; if (m && this.clip !== c && this.clip.from === undefined && e && e.n === m[1] - 1 && this.time - e.at < 0.22) this.clip.from = m[1] - 2;
      if (this.drop) { this.drop = 0; this.gest = null; } if (this.clip !== c && was) this.mixing = { P: was, t: this.time, T: /combo/.test(name) ? 0.07 : BLEND }; return T; }
    tick(h, now) { const a = this.armed; let was = null; if (this.clip && this.holds(this.clip.name) !== a && !this.fresh) was = this.mixing ? null : this.from(); super.tick(h, now); { const c = this.clip; if (c.act) { const u = this.phase(c); this.out = this.raw(c, u * c.T); if (this.trail && c.t < c.T) { const sl = c.track.slash(u * c.track.T); if (sl.s || sl.ls) { const s = this.solve(this.out); this.mark(sl, s, this.rot(this.out), now); } } } } if (was && !this.mixing) this.mixing = { P: was, t: now, T: 0.16 }; if (this.gest && now - this.gest.at > this.gest.T) { const w = this.from(); this.gest = null; if (w) this.mixing = { P: w, t: now, T: 0.12 }; } }
    update(dt, vx, vy) { { const c = this.clip; if (c && /^combo/.test(c.name) && c.t > c.T * 0.6) this.ended = { n: +c.name[5], at: this.time }; } super.update(dt, vx, vy); while (this.tr.length && this.time - this.tr[0].at > SHOW) this.tr.shift(); if (this.mixing && this.time - this.mixing.t >= this.mixing.T) this.mixing = null; }
    phase(c) { return c.act ? L.actTime(c, c.t) : c.loop ? (c.t / c.T) % 1 : clamp(c.t / c.T, 0, 1); }
    // ท่าเต็มความละเอียดตอนนี้ (รวมช่วงต่อท่า)
    aim() { const c = this.eff(), P = L.poseOf(H, this, c, this.phase(c), this.armed), m = this.mixing; if (!m) return P; const u = clamp((this.time - m.t) / m.T, 0, 1); return L.blend(H, m.P, P, u * u * (3 - 2 * u)); }

    rot(P) { if (!this.view3) return super.rot(P); const M = this.M.reset(0); M.R = this.view3 === 'flat' ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : L.cam(H, ...this.view3); return M; }
    // ---- ทิศ: 8 ทิศ ซ้ายเป็นภาพกลับด้านของขวา   ค้างทิศเดิมไว้เล็กน้อยไม่ให้กะพริบตรงรอยต่อ
    dir8() { const a = (PI / 2 - this.dir) / (PI / 4), d = near((a - this.n8) * PI / 4) / (PI / 4); if (Math.abs(d) > 0.6) this.n8 = ((Math.round(a) % 8) + 8) % 8; return this.n8; }
    view(name, n) { let k = n > 4 ? 8 - n : n, y = k * PI / 4; if (name === 'down') y = [0.6, 0.9, PI / 2, 1.9, 2.4][k]; else if (name === 'dodge') y = [0.75, 0.9, PI / 2, 2, 2.4][k]; else if (fighting(name) && k === 4) y = PI - 0.42; else if (/cast|channel/.test(name) && k === 0) y = 0.48; return { k, y, flip: n > 4 }; }

    draw(ctx, x, y, scale) {
      scale = scale || 1; const c = this.eff(), n = this.dir8(), v = this.view(c.name, n), m = ctx.getTransform(), z = Math.hypot(m.a, m.b) || 1, s = scale * SIZE; let k = Math.min(s * z, 4); this.seen = this.time; this.fresh = false; if (this.k0 && Math.abs(k / this.k0 - 1) < 0.18 && k !== this.k0) { this.kn = k === this.k1 ? (this.kn || 0) + 1 : 0; this.k1 = k; if (this.kn < 12) k = this.k0; } this.k0 = k;
      const u = this.phase(c), low = c.name === 'dodge' ? 0.85 : 1; if (!this.noShadow) { ctx.fillStyle = 'rgba(38,24,50,.26)'; ctx.beginPath(); if (c.name === 'down' && u > 0.3) ctx.ellipse(x + (v.flip ? -4 : 4) * s, y - 1 * s, 52 * s, 13 * s, 0, 0, 7); else { ctx.ellipse(x + 5 * s, y + 1.4 * s, 25 * s * low, 10.6 * s * low, 0, 0, 7); } ctx.fill(); }
      const up = v.y > 1.7, trail = () => this.trail && this.ribbon(ctx, x, y, s, v); if (up) trail();
      const e = this.thrift ? this.thin(c, u, v, k) : this.mixing ? this.bridge(c, u, v, k) : this.keep(c, ...this.cell(c, u), v, k), q = s / k; if (!this.mixing) this.last = v; ctx.save(); ctx.translate(x, y); ctx.scale(v.flip ? -q : q, q); ctx.drawImage(e.cv, e.x, e.y); ctx.restore();
      if (!up) trail(); return this;
    }
    cell(c, u) { const N = this.thrift > 1 ? FEW[c.name] || clamp(Math.round(c.N * FPS / 2), 3, 14) : COUNT[c.name] || Math.max(4, Math.ceil(c.N * FPS)); return [Math.min(N - 1, Math.floor(u * N)), N]; }
    shutEye(c) { return this.blink < 0 && !(this.thrift > 1) && /idle|ready|walk|run|sit/.test(c.name) ? 1 : 0; }
    // ภาพของเฟรมหนึ่ง: มีแล้วใช้เลย ไม่มีก็วาดเก็บไว้
    name(c, i, N, d, k, shut) { return this.key + '|' + [c.name, c.from, i, N, d, this.armed ? 1 : 0, shut, k.toFixed(3)].join(); }
    keep(c, i, N, v, k) { const shut = this.shutEye(c), id = this.name(c, i, N, v.k, k, shut); this.lastId = id; return this.fetch(id, () => L.poseOf(H, this, c, (i + 0.5) / N, this.armed), v.y, k, shut); }
    // แบบประหยัด: มีภาพแล้วหรือถึงคิววาด = ภาพตรง  ไม่ถึงคิว = เฟรมหรือทิศข้างเคียงของท่าเดียวกันแทน   ท่าที่ยังไม่มีสักภาพวาดทันที
    thin(c, u, v, k) {
      const [i, N] = this.cell(c, u), t = this.tint(), have = (j, d, shut) => kept.get(this.name(c, j, N, d, k, shut) + t), shut = this.shutEye(c); if (this.mixing && this.thrift < 2 && performance.now() >= free) return this.bridge(c, u, v, k);
      if (performance.now() >= free || have(i, v.k, shut)) return this.keep(c, i, N, v, k); let e = shut && have(i, v.k, 0); for (const [a, b] of NEAR) { if (e) break; const j = c.loop ? (i + a + N) % N : i + a, d = v.k + b; if (j >= 0 && j < N && d >= 0 && d < 5) e = have(j, d, 0); } this.lastId = this.name(c, i, N, v.k, k, 0); return e || this.keep(c, i, N, v, k);
    }
    tint() { const l = this.light; return l && l.color ? '|' + l.color + (l.amount || '') : ''; }
    // ภาพช่วงต่อท่า: แบ่งเป็น 3 ขั้น เก็บไว้ใช้ซ้ำเหมือนกัน เพราะคอมโบต่อกันแบบเดิมทุกครั้ง
    bridge(c, u, v, k) {
      const m = this.mixing; if (m.id === undefined) { m.id = short(this.lastId || ''); m.last = this.last || v; } const j = Math.min(2, Math.floor((this.time - m.t) / m.T * 3)), t = (j + 0.5) / 3, [i, N] = this.cell(c, u), a = m.last, y = a.flip === v.flip ? lerp(a.y, v.y, t * t * (3 - 2 * t)) : v.y, id = this.key + '|>' + [m.id, c.name, c.from, i, N, j, v.k, a.flip === v.flip ? a.k : -1, this.armed ? 1 : 0, k.toFixed(3)].join(); this.lastId = id;
      return this.fetch(id, () => L.blend(H, m.P, L.poseOf(H, this, c, (i + 0.5) / N, this.armed), t * t * (3 - 2 * t)), y, k, 0);
    }
    fetch(id, pose, yaw, k, shut) {
      const t0 = performance.now(), bare = id, l = this.light, lit = this.tint(); id += lit; let e = kept.get(id); if (e) { stats.hit++; kept.delete(id); kept.set(id, e); return e; }
      const twin = lit && l.amount > 0.3 ? kept.get(bare) || kept.get(bare + LIT) : null; if (lit && !twin && !(l.amount > 0.3)) LIT = lit;      // เงาร่าง: ถ้าตัวจริงมีภาพนี้แล้ว แค่ย้อมสี ไม่ต้องวาดใหม่
      let x, y, cv; if (twin) { cv = Object.assign(document.createElement('canvas'), { width: twin.cv.width, height: twin.cv.height }); cv.getContext('2d').drawImage(twin.cv, 0, 0); x = twin.x; y = twin.y; }
      else { const P = pose(), b = this.span(P, yaw); cv = Object.assign(document.createElement('canvas'), { width: Math.ceil((b[2] - b[0]) * k), height: Math.ceil((b[3] - b[1]) * k) }); const g = cv.getContext('2d'); x = b[0] * k; y = b[1] * k; g.translate(-x, -y); g.scale(k, k); this.pup.shut = shut; this.pup.paint(g, P, yaw, k, this.kit); }
      if (lit) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = l.amount === undefined ? 0.09 : l.amount; g.fillStyle = l.color; g.fillRect(0, 0, cv.width, cv.height); }      // แสงของดันย้อมตัว
      e = { cv, x, y, n: cv.width * cv.height * 4 }; kept.set(id, e); bytes += e.n; stats.made++; { const t1 = performance.now(); free = t1 + Math.min(260, (t1 - t0) * 2); } while (bytes > ROOM && kept.size > 40) { const [q, o] = kept.entries().next().value; kept.delete(q); bytes -= o.n; } return e;
    }
    // ภาพที่คนอื่นวาดให้ (ride.js) เก็บในคลังเดียวกัน   near = ภาพที่ใช้แทนได้ระหว่างรอคิว
    kept(id, make, slow, near) {
      const lit = this.tint(), l = this.light; id += lit; let e = kept.get(id); if (e) { stats.hit++; kept.delete(id); kept.set(id, e); return e; } if (slow && performance.now() < free) for (const q of near) { e = kept.get(q + lit); if (e) return e; }
      const t0 = performance.now(), r = make(), cv = r.cv; if (lit) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = l.amount === undefined ? 0.09 : l.amount; g.fillStyle = l.color; g.fillRect(0, 0, cv.width, cv.height); }
      e = { cv, x: r.x, y: r.y, n: cv.width * cv.height * 4 }; kept.set(id, e); bytes += e.n; stats.made++; const t1 = performance.now(); free = t1 + Math.min(260, (t1 - t0) * 2); while (bytes > ROOM && kept.size > 40) { const [q, o] = kept.entries().next().value; kept.delete(q); bytes -= o.n; } return e;
    }
    // กรอบที่ภาพใช้ (หน่วยของตัว)
    span(P, yaw) { const K = this.kit, b = P.lay || P.spin ? K.suit || K.top ? [-140, -170, 140, 60] : [-112, -128, 112, 40] : K.suit || K.top ? this.dressed(P, yaw) : P.act || P.sit || P.shut || P.R.drop > 6 ? [-84, -138 + Math.min(0, P.R.drop), 84, 28] : [-58, -136, 58, 18], a = yaw + P.turn, p = this.pup; p.R = Object.assign({ a, ca: Math.cos(a), sa: Math.sin(a) }, P.R); for (const w of P.W || []) { const r = this.kit.reach(w), pts = [r.tip, r.end, w.o]; if (w.st && w.st.whip) for (const q of w.st.whip) { const c = L.cv(q); pts.push([w.o[0] + c[0], w.o[1] + c[1], w.o[2] + c[2]]); } const wide = this.w.id === 'scythe' ? 56 : /gaxe|hammer|bow|halberd|puppet|star/.test(this.w.id) ? 44 : 24; for (const q of pts) { const s = p.pr(q); b[0] = Math.min(b[0], s[0] - wide); b[1] = Math.min(b[1], s[1] - wide); b[2] = Math.max(b[2], s[0] + wide); b[3] = Math.max(b[3], s[1] + wide); } } return b.map(Math.round); }

    // กรอบพอดีของตัวที่ใส่ชุดหรือหมวก: ภาพเล็กลงครึ่งหนึ่ง เก็บได้มากขึ้น ไม่ต้องวาดซ้ำบ่อย
    dressed(P, yaw) {
      const K = this.kit, p = this.pup, a = yaw + P.turn, ca = Math.cos(a), sa = Math.sin(a), own = !(K.worn.top && K.worn.bottom), low = P.act || P.sit || P.shut || P.R.drop > 6, b = own ? low ? [-84, -138 + Math.min(0, P.R.drop), 84, 28] : [-58, -136, 58, 18] : [-36, -128 + Math.min(0, P.R.drop), 36, 14]; if (K.suit || K.extra) K.room(P, ca, sa, b);
      p.R = Object.assign({ a, ca, sa }, P.R); p.turnTo(0); const n = p.neckAt(P.tw || 0); p.turnTo(P.look === undefined ? P.tw || 0 : P.look); const x = n[0] + p.sa * 1.5, y = n[1] + 84.3 + P.head; p.face34(); b[0] = Math.min(b[0], x - 34); b[2] = Math.max(b[2], x + 34); b[1] = Math.min(b[1], y - 134); if (K.top) { const r = P.roll ? 7 : 1, c = K.capRoom(P, p.ca, p.sa, x, y, [1e3, 1e3, -1e3, -1e3]); if (c[0] < 999) { b[0] = Math.min(b[0], c[0] - r); b[1] = Math.min(b[1], c[1] - r); b[2] = Math.max(b[2], c[2] + r); b[3] = Math.max(b[3], c[3] + r); } } return b.map((v, i) => v + (i < 2 ? -5 : 5));
    }

    // ---- วงดาบ: ร้อยปลายอาวุธ 0.13 วินาทีล่าสุด
    mark(sl, s, M, at) { const p = this.out, F = this.frames(p, s, L.FLAT), h = { at, c: this.clip, turn: p.v[15] * PI / 180 }; for (const [n, on, f] of [['a', sl.s, F[0]], ['b', sl.ls, F[1]]]) if (on && f) { const r = L.reach(H, this, { o: L.cv(f.o), ax: f.ax, st: f.st }); h[n] = [r.tip, r.mid]; } this.tr.push(h); }
    ribbon(g, x, y, s, v) {
      const T = this.tr; if (T.length < 2 || this.w.group === 'range') return; const p = this.pup, xy = (q, tn) => { const a = v.y + tn, ca = Math.cos(a), sa = Math.sin(a), d = q[2] * ca - q[0] * sa; return [q[0] * ca + q[2] * sa, q[1] + d * L.M.TILT]; }; g.save(); g.translate(x, y); g.scale(v.flip ? -s : s, s); g.lineJoin = g.lineCap = 'round';
      for (const n of ['a', 'b']) { let run = []; const flush = () => { const N = run.length; if (N > 3) { const A = [], B = []; for (let i = 0; i < N; i++) { const at = j => run[clamp(j, 0, N - 1)], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let j = 0; j < (i < N - 1 ? 3 : 1); j++) { const t = j / 3, q = b.map((w, k) => 0.5 * (2 * w + (c[k] - a[k]) * t + (2 * a[k] - 5 * w + 4 * c[k] - d[k]) * t * t + (3 * w - a[k] - 3 * c[k] + d[k]) * t * t * t)), f = (i + t) / (N - 1), age = clamp(q[4], 0, 1) * f; A.push([q[0], q[1]]); B.push([lerp(q[0], q[2], age), lerp(q[1], q[3], age)]); } } const h = new Path2D(); A.forEach((q, i) => h[i ? 'lineTo' : 'moveTo'](q[0], q[1])); for (let i = B.length - 1; i >= 0; i--) h.lineTo(B[i][0], B[i][1]); h.closePath(); let ar = 0, len = 0; for (let i = 1; i < A.length; i++) { len += Math.hypot(A[i][0] - A[i - 1][0], A[i][1] - A[i - 1][1]); ar += Math.hypot(A[i][0] - B[i][0], A[i][1] - B[i][1]) * Math.abs((A[i][0] - A[i - 1][0]) * (A[i][1] - B[i][1]) - (A[i][1] - A[i - 1][1]) * (A[i][0] - B[i][0])) / (Math.hypot(A[i][0] - B[i][0], A[i][1] - B[i][1]) || 1); } if (ar < len * 2.4) { run = []; return; } g.lineWidth = 3.4; g.strokeStyle = p.lc || '#5a2030'; g.stroke(h); g.fillStyle = '#fff7dc'; g.fill(h); g.lineWidth = 1.8; g.strokeStyle = this.lk.star; g.beginPath(); A.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.stroke(); } run = []; };
        let c = null, o = null; for (const q of T) { const slow = q[n] && o && o[n] && Math.hypot(q[n][0][0] - o[n][0][0], q[n][0][1] - o[n][0][1], q[n][0][2] - o[n][0][2]) < 420 * (q.at - o.at); if (!q[n] || q.c !== c || slow) flush(); c = q.c; o = q; if (q[n]) { const a = xy(q[n][0], q.turn), b = xy(q[n][1], q.turn); run.push([a[0], a[1], b[0], b[1], 1 - (this.time - q.at) / SHOW]); } } flush(); } g.restore();
    }
    // ปลายอาวุธเทียบเท้า หน่วยโลก ตรงกับภาพที่เห็น (จอ: sx + x, sy + y*0.5 - z)
    tip(side) { const v = this.view(this.clip.name, this.dir8()), P = this.aim(), w = (P.W || [])[side ? 1 : 0] || (P.W || [])[0], q = w && w.at === 'hand' ? this.kit.reach(w).tip : P.ra[side ? 0 : 1][2], a = v.y + P.turn, ca = Math.cos(a), sa = Math.sin(a), d = q[2] * ca - q[0] * sa, sx = (q[0] * ca + q[2] * sa) * SIZE * (v.flip ? -1 : 1); return { x: sx, y: d * SIZE, z: -q[1] * SIZE + d * SIZE * (0.5 - L.M.TILT) }; }
  }
  // วาดท่าที่ใช้บ่อยเก็บไว้ก่อน (เรียกตอนหน้าโหลด)  ms = เวลาที่ยอมให้ใช้ แบ่งเป็นช่วงสั้นๆ จอไม่ค้าง
  L.warm = async (hero, scale, ms, clips, progress) => {
    const t0 = performance.now(), r = new Hero({ sin: hero.look.sin, weapon: hero.w.id }); r.look = hero.look; r.layers = hero.layers; r.set({}); r.blink = 9; r.thrift = hero.thrift; let slice = t0; const k = Math.min(scale * SIZE, 4);
    const list = clips || ['idle', 'run', 'walk', 'ready', 'combo1', 'combo2', 'combo3', 'cast']; r.light = hero.light; let nth = 0; for (const n of list) { nth++; r.play(n); if (r.clip.act) r.clip.t = 0; r.mixing = null; r.armed = r.holds(n); const N = r.cell(r.clip, 0)[1]; for (const d of [0, 1, 2, 3, 4]) for (let i = 0; i < N; i++) { if (performance.now() - t0 > ms || bytes > ROOM * 0.9) return; r.keep(r.clip, i, N, r.view(n, d), k); if (performance.now() - slice > 14) { if (progress) progress(Math.max((performance.now() - t0) / ms, (nth - 1) / list.length)); await new Promise(f => setTimeout(f, 0)); slice = performance.now(); } } }
  };
  Object.assign(L, { Hero, create: o => new Hero(o), load: async o => new Hero(o), SIZE, COUNT, FPS });
  for (const k of ['HAIRS', 'CLIPS', 'SLOTS', 'REALMS', 'LIGHT', 'weaponId', 'scene']) L[k] = H[k]; L.WHO = H.SINS;
})(typeof self !== 'undefined' ? self : globalThis);
