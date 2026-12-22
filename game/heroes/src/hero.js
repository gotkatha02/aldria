// hero.js: คำสั่งที่เกมเรียก  AldriaHeroes.load({ sin, weapon }) -> Hero   ดูวิธีใช้ใน ../README.md
// ส่วนที่คิดเวลา ท่า และเหตุการณ์ไม่แตะ DOM ใช้ใน node ได้ มีแค่ draw() ที่ต้องมี canvas
(function () {
  const H = globalThis.AldriaHeroes, { add, mul, mix, mix3, unit, mv, mm, col, qm, qmul, qinv, qlog, qexp } = H.V3, { CP } = H.PROJ, cl = H.clamp, TAU = Math.PI * 2;
  const SINS = {
    'เกียจคร้าน': { id: 'sloth', color: '#4aa3bf', sex: 'm', hair: 'part', hairColor: '#a98763', weapon: 'lantern' }, 'ตะกละ': { id: 'gluttony', color: '#df8338', sex: 'm', hair: 'spiky', hairColor: '#7a4d33', weapon: 'scythe' }, 'โลภ': { id: 'greed', color: '#d6b233', sex: 'f', hair: 'pony', hairColor: '#ecc66a', weapon: 'pistol' },
    'ราคะ': { id: 'lust', color: '#d9608f', sex: 'f', hair: 'long', hairColor: '#8e4160', weapon: 'bow' }, 'ริษยา': { id: 'envy', color: '#4aa364', sex: 'f', hair: 'bob', hairColor: '#3f6d66', weapon: 'dagger' }, 'โทสะ': { id: 'wrath', color: '#cf4540', sex: 'm', hair: 'knot', hairColor: '#b9472f', weapon: 'gsword' }, 'หยิ่งผยอง': { id: 'pride', color: '#8b72cf', sex: 'm', hair: 'long', hairColor: '#d9dbe8', weapon: 'sword' }
  };
  const HAIRS = ['spiky', 'part', 'knot', 'long', 'pony', 'bob'], ALIAS = { 'คาทาร์': 'claw', 'คาตานะ': 'sword', 'โนดาจิ': 'gsword' };
  const weaponId = n => { const w = H.DATA.weapons.find(q => q.id === n || q.th === n); return w ? w.id : ALIAS[n]; };
  // ชุดของ 3 ดินแดน ใส่แยกชิ้นได้  ไม่ใส่ = ชุดเริ่มต้น
  const REALMS = { 'คาวบอย': 'cowboy', 'ซามูไร': 'samurai', 'อัศวิน': 'knight' }, SLOTS = ['helmet', 'top', 'bottom', 'shield'], SHIELD = { free: { l: [-24, -14, 15], r: [26, -34, 13] } };
  const LIGHT = [null, '#b98d55', '#6f8a63', '#a8834f', '#7d6a6a', '#6f6a92', '#8a5a5e', '#4c559c'];       // สีบรรยากาศของดัน 1-7
  let UNIT = 1.42;                                                 // พิกเซลโลกต่อหน่วยตัวละคร: ยืนสูง 120 เท่ากับ PLAYER_HEIGHT ของแมพ
  const LOOPS = { idle: 3.2, ready: 1.15, walk: H.gait(H.WALK, 0).T, run: H.gait(H.RUN, 1).T, channel: 1.4, sit: 3 }, ONCE = { dodge: 0.45, hurt: 0.4, down: 0.9 }, DASH = 300;
  const COMBAT = 4, clipDefaults = ['idle', 'ready', 'walk', 'run', 'dodge', 'combo1', 'combo2', 'combo3', 'cast', 'channel', 'hurt', 'down', 'sit'], moving = n => n === 'walk' || n === 'run', near = a => ((a % TAU) + TAU * 1.5) % TAU - Math.PI, ease = (h, t) => 1 - Math.exp(-h / t);
  // ความนุ่มตอนต่อท่า: ช่องไหนตามเร็วแค่ไหน (วินาทีที่ส่วนต่างหายไปราวครึ่ง) คูณด้วยความนุ่มของท่าใหม่
  const HALF = Array.from({ length: H.NV }, (_, i) => i < 18 ? 0.072 : i < 28 ? 0.056 : i < 40 ? 0.06 : 0.05), SOFT = { dodge: 0.6, hurt: 0.5, down: 0.8, combo1: 0.75, combo2: 0.75, combo3: 0.75, cast: 0.9, channel: 1.2, ready: 1.15, idle: 1.9, walk: 1.15, run: 1, sit: 2.2 }, CAP = Array.from({ length: H.NV }, (_, i) => i === 14 || i === 15 ? 2600 : i > 2 && i < 18 || [21, 22, 26, 27].includes(i) ? 1400 : i === 42 ? 700 : 420);

  // ---- แบบตัวละคร: หน้า ผม สี เส้น สัดส่วน และชุดประจำตัว เปลี่ยนทั้งตัวได้โดยท่า อาวุธ ชุด หมวกเดิมยังใช้ได้  วิธีใช้: designs/README.md
  const DESIGNS = {}, LINE0 = H.LINE; let on = null;                 // on = แบบที่ตั้งค่าอยู่ตอนนี้ (หลายแบบอยู่จอเดียวกันได้)
  const design = (id, d) => { if (d) { DESIGNS[id] = Object.assign({ id, th: id }, d); for (const k in d.frames || {}) H.FRAMES[k] = d.frames[k]; on = undefined; } return DESIGNS[id]; };
  const fitTo = id => { if (id === on) return; on = id; const d = DESIGNS[id] || {}; H.fitBody(d.body); UNIT = H.UNIT = d.unit || 1.42; H.LINE = d.line || LINE0; H.SOFT = d.soft || 0; };

  class Hero {
    constructor(o) {
      this.M = new H.Model(); this.ev = {}; this.layers = {}; this.time = 0; this.dir = this.want = Math.PI / 2; this.spin = 0; this.combat = 0; this.blink = 2; this.hist = []; this.light = null; this.trail = true; this.grab = this.fall = this.lw = this.drive = this.tp = this.lead = 0; this.pull = this.soak = 1; this.lift = [0, 0]; this.arc = {}; this.gv = H.RUN; this.vel = [0, 0]; this.acc = [0, 0, 0]; this.hang = [0, 0, 0, 0]; this.cloth = H.Cloth ? new H.Cloth() : null;
      this.clip = { name: 'idle', t: 0, T: LOOPS.idle, N: LOOPS.idle, loop: true }; this.sw = { k: 0 }; this.set(o || {}); this.armed = this.holds('idle'); this.grab = this.armed ? 1 : 0;
    }
    // เปลี่ยนบาป อาวุธ ผม สี ได้ทุกเมื่อ เห็นผลเฟรมถัดไป
    set(o) {
      const dn = 'design' in o ? o.design || null : this.look ? this.look.design : H.DESIGN || null, D = this.D = DESIGNS[dn] || null; if (dn && !D) throw new Error('ไม่รู้จักแบบตัวละคร ' + dn); if ('design' in o && this.look && !o.sin) o = Object.assign({ sin: this.look.sin }, o); fitTo(dn);
      const S = o.sin ? SINS[o.sin] || Object.values(SINS).find(s => s.id === o.sin) : this.look ? null : SINS['โทสะ']; if (o.sin && !S) throw new Error('ไม่รู้จักบาป ' + o.sin); const L = Object.assign({}, this.look, S, S && D && D.sins && D.sins[S.id], S && { id: S.id, sin: Object.keys(SINS).find(k => SINS[k] === S) }, { design: dn });
      for (const k of ['sex', 'hair', 'hairColor', 'color']) if (o[k]) L[k] = o[k]; const was = this.w && this.w.id; let id = was; if (o.weapon) { id = weaponId(o.weapon); if (!id) throw new Error('ไม่รู้จักอาวุธ ' + o.weapon); } else if (!id) id = L.weapon;
      if (o.gear) { const g = Object.assign({}, L.gear); for (const k of SLOTS) if (k in o.gear) { const v = o.gear[k]; g[k] = !v ? null : REALMS[v] || (Object.values(REALMS).includes(v) ? v : null); if (v && !g[k]) throw new Error('ไม่รู้จักชุด ' + v); } L.gear = g; }
      this.look = L; { const w = D && (typeof D.wear === 'function' ? D.wear(L) : D.wear), g = this.worn = Object.assign({}, L.gear); if (w) for (const k of ['helmet', 'top', 'bottom']) if (!g[k] && w[k]) g[k] = w[k]; if (D && (D.adds || D.sews)) this.layers.design = { adds: D.adds, sews: D.sews }; else delete this.layers.design; } this.shielded = !!(L.gear && L.gear.shield && H.weapon(id).group === 'one'); this.w = H.weapon(id, this.shielded && SHIELD.free); { const V = Object.values(this.layers), p = V.length && H.paints(L.color, L.hairColor, Object.assign({}, ...V.map(v => v.paint)), D, L); this.pal = p ? p.pal : H.palette(L.color, L.hairColor, D, L); this.maps = p ? p.maps : null; this.sews = [].concat(...V.map(v => v.sews || [])); this.sewn = this.sews.length > 0 || ['helmet', 'top', 'bottom'].some(k => (H.FRAMES[this.worn[k]] || {}).sew); } this.cache = null; this.swing = this.w.group === 'magic' ? L.color : '#bfc3cf';
      if (was && was !== id) { this.hist.length = 0; if (!this.clip.loop && /combo|cast/.test(this.clip.name)) this.play('ready'); this.sw = this.sw || { k: 1 }; this.sw.w = 1; } return this;
    }
    // ชุดจากไอเท็ม (AldriaGear ใน game/gear เป็นคนประกอบ)  o = { gear: { helmet, top, bottom, shield } โครงของแต่ละช่อง, paint: { ช่อง: { วัสดุ: '#สี' } }, adds: [{ slot, as, fn }], sews: [{ id, slot, fn(w) }] ผ้าที่พลิ้วจริงของชุดนั้น }  null = กลับชุดเดิม
    // fn(M, s, hero, grips) ปั้นรูปทรงเพิ่มด้วยสีของช่อง as (ไม่ใส่ = slot)   slot weapon ได้ grips = [{ g: Grip, st }] ของอาวุธแต่ละมือ
    dress(o) { this.look = Object.assign({}, this.look, { gear: o && o.gear ? Object.assign({}, o.gear) : {} }); return this.overlay('gear', o); }
    // ของที่งอกหรือลอยทับบนชุด เช่น ร่างตื่น  ใส่ได้หลายชั้นตามชื่อ  null = เอาออก  ชื่อช่องสีของแต่ละชั้นต้องไม่ซ้ำกัน
    overlay(name, o) { if (o) this.layers[name] = o; else delete this.layers[name]; return this.set({}); }
    keys(name) { const m = /^combo([123])$/.exec(name); return m ? this.w.moves[m[1] - 1] : name === 'cast' ? this.w.cast : null; }
    // ความยาวตามธรรมชาติของท่า (วินาที)
    natural(name) { const k = this.keys(name); return k ? H.seconds(k) : LOOPS[name] || ONCE[name] || 1; }
    // จังหวะที่อาวุธโดนของท่า [{ t, kind }] เมื่อเล่นจบใน dur วินาที  ให้ระบบต่อสู้คำนวณล่วงหน้าได้
    hitTimes(name, dur) { const K = this.keys(name), N = this.natural(name), r = (dur || N) / N, o = []; let t = 0; for (const k of K || []) { if (k.fx) o.push({ t: (t + Math.min(0.05, k.t)) * r, kind: k.fx }); t += k.t; } return o; }
    play(name, o) {
      o = o || {}; if (!clipDefaults.includes(name)) throw new Error('ไม่มีท่า ' + name); const c = this.clip, loop = !!LOOPS[name]; if (/combo|cast|channel|ready/.test(name)) this.combat = COMBAT; if (loop && c.name === name) { if (o.speed !== undefined) c.speed = o.speed; if (o.dur) c.T = o.dur; return c.T; }
      const N = this.natural(name), T = o.dur || N, m = /^combo([23])$/.exec(name), w = this.sw && this.sw.w; let t = 0; if (moving(name)) { if (moving(c.name)) t = c.t / c.T * T; else { this.way = undefined; this.lw = name === 'run' ? 1 : 0; this.gv = this.pace({ name, speed: o.speed }); t = this.foot(this.lw) * T; } }      // เดินสลับวิ่งไม่เสียจังหวะก้าว
      this.sw = { k: o.blend === undefined ? SOFT[name] : o.blend > 0 ? cl(o.blend / 0.11, 0.2, 4) : 0, w }; this.clip = { name, t, T, N, loop, speed: o.speed, next: o.next, from: m && c.name === 'combo' + (m[1] - 1) ? m[1] - 2 : undefined, ev: this.hitTimes(name, T), i: 0 }; if (!this.time) { this.sw.k = 0; this.armed = this.holds(name); this.grab = this.armed ? 1 : 0; } return T;      // ตัวที่เพิ่งสร้าง เริ่มท่าแรกได้เลย ไม่ต้องรอชักอาวุธ
    }
    on(n, f) { (this.ev[n] = this.ev[n] || []).push(f); return this; }
    off(n, f) { this.ev[n] = (this.ev[n] || []).filter(q => q !== f); return this; }
    emit(n, d) { for (const f of this.ev[n] || []) f(d, this); }
    // มุมบนพื้นโลกเป็นเรเดียน: 0 = ขวา, π/2 = ลงล่างจอ (เท่ากับ Math.atan2(dy, dx) ในพิกัดโลก)
    face(a, now) { this.want = a; if (now) { if (this.cloth) this.cloth.turn((a - this.dir) * 180 / Math.PI); if (this.f0 !== undefined) this.f0 += (a - this.dir) * 180 / Math.PI; this.dir = a; this.spin = 0; } return this; }
    get busy() { return !this.clip.loop && this.clip.t < this.clip.T; }
    pace(c) { return this.real && this.clip === c ? Math.hypot(this.real[0], this.real[1]) / H.LEG : c.speed === undefined ? (c.name === 'walk' ? H.WALK : H.RUN) : c.speed / UNIT / H.LEG; }      // ความเร็วในสัดส่วนเดิม ขาสั้นจึงก้าวถี่ขึ้น เท้าไม่ไถล
    foot(w) { const p = this.P, g = H.gait(this.gv, w); let best = 0, low = 1e9; if (p) for (let i = 0; i < 20; i++) { const a = H.foot(i / 20, g, w), b = H.foot(i / 20 + 0.5, g, w), k = (a[0] - p.v[19]) ** 2 + (b[0] - p.v[24]) ** 2 + 0.6 * ((a[1] - p.v[20]) ** 2 + (b[1] - p.v[25]) ** 2); if (k < low) { low = k; best = i / 20; } } return best; }      // ออกตัวจากจังหวะที่ใกล้เท้าตอนนี้ที่สุด

    // vx, vy (ไม่ใส่ก็ได้) = ความเร็วจริงบนพื้นโลก ถ้าใส่ เท้า ผ้า และการเอนตัวจะตรงแม้ตอนชนกำแพงหรือโดนผลัก
    update(dt, vx, vy) { fitTo(this.look.design); this.time += dt; if ((this.blink -= dt) < -0.12) this.blink = 1.6 + Math.random() * 3; this.real = vx === undefined ? null : [vx / UNIT, vy / UNIT]; const n = Math.max(1, Math.min(14, Math.ceil(dt / 0.0092 - 0.01))); for (let i = 0; i < n; i++) this.tick(dt / n, this.time - dt * (n - 1 - i) / n); const h = this.hist; let k = 0; while (k < h.length && this.time - h[k].at >= 0.13) k++; if (k) h.splice(0, k); }
    holds(name) { const w = this.w; return w.carry === 'hand' || w.carry === 'worn' || /combo|cast|channel|ready/.test(name) || (moving(name) ? this.combat > 0 : /dodge|hurt|down/.test(name) && !!this.armed); }
    tick(h, now) {
      this.combat = Math.max(0, this.combat - h); if (this.sw) this.join(); let y = 1.386 / 0.048, x = -near(this.want - this.dir), j = this.spin + x * y, e = Math.exp(-y * h); this.dir = this.want + (x + j * h) * e; this.spin = (this.spin - j * y * h) * e;
      const c = this.clip, go = moving(c.name), v = go ? this.pace(c) : 0, u = c.t / c.T, way = this.course(), sp = go ? v * H.LEG : this.real ? Math.hypot(...this.real) : c.name === 'dodge' ? DASH * (1 - 0.6 * u) : this.drive / UNIT, wx = this.real ? this.real[0] : sp * Math.cos(way), wy = this.real ? -this.real[1] : -sp * Math.sin(way);
      { const k = ease(h, 0.07), q = ease(h, 0.045), ax = (wx - this.vel[0]) * k, ay = (wy - this.vel[1]) * k; this.vel[0] += ax; this.vel[1] += ay; this.acc[0] += (cl(ax / h, -1600, 1600) - this.acc[0]) * q; this.acc[1] += (cl(ay / h, -1600, 1600) - this.acc[1]) * q; }
      if (go && this.way !== undefined) this.way += near(way - this.way) * ease(h, 0.045); const on = this.holds(c.name); if (on !== this.armed) { this.armed = on; if (go) { this.sw = { k: 1.3 }; this.join(); } } const fast = /combo|cast/.test(c.name), still = /down|sit|dodge/.test(c.name); this.grab = cl(this.grab + (on ? h / (fast ? 0.12 : 0.3) : -h / 0.42), 0, 1); this.pull += ((fast ? 0.45 : 1) - this.pull) * ease(h, 0.05); this.soak += ((still ? 0 : fast || c.name === 'hurt' ? 0.35 : 1) - this.soak) * ease(h, 0.05); this.lead += (cl(near(this.want - this.dir) * 32, -42, 42) * (still ? 0 : 1) - this.lead) * ease(h, 0.05); const lie = c.name === 'sit' || c.name === 'down' && u > 0.34; if (lie && this.fall === 0) this.seat = c.name === 'sit'; this.fall = cl(this.fall + (lie ? h / 0.36 : -h / 0.2), 0, 1);
      const t0 = c.t; if (go) { this.lw += ((c.name === 'run' ? 1 : 0) - this.lw) * ease(h, 0.09); this.gv += (v - this.gv) * ease(h, 0.08); const g = H.gait(this.gv, this.lw); c.t += h * Math.max(0.4, v * g.D / g.L) * c.T; } else c.t += h;
      this.relax(h, this.raw(c, c.t)); const K = this.keys(c.name), sl = K && c.t < c.T && H.track(this.w, c.name === 'cast' ? 'cast' : c.name[5] - 1, c.from).slash(c.t * c.N / c.T), live = this.cloth && !this.soft && (!this.lite || this.sewn), s = live || sl && (sl.s || sl.ls) ? this.solve(this.out) : null, M = s && this.rot(this.out); if (s && sl && this.trail && c.name !== 'cast') this.mark(sl, s, M, now); if (s && live) { const f = this.dir * 180 / Math.PI - this.out.v[15], w = this.f0 === undefined || this.dirs8 ? 0 : near((f - this.f0) / 180 * Math.PI) * 180 / Math.PI; this.f0 = f; if (Math.abs(w) > 0.01) this.cloth.turn(w * 0.55); this.cloth.gust += ((c.name === 'channel' ? 170 : c.name === 'cast' && u > 0.28 ? 230 : 0) - this.cloth.gust) * ease(h, 0.09); this.cloth.step(s, M, h, this.vel, this.acc, this.lite ? 1 : 4); this.swingBy(s, M, h); }
      while (c.ev && c.i < c.ev.length && c.t >= c.ev[c.i].t) { const e = c.ev[c.i++]; this.emit(e.kind === 'cast' ? 'cast' : 'hit', { clip: c.name, kind: e.kind, n: c.i, of: c.ev.length, tip: this.tip() }); if (this.clip !== c) return; }
      if (go) { const a = Math.floor(t0 / c.T * 2), b = Math.floor(c.t / c.T * 2); if (a !== b) this.emit('step', { clip: c.name, foot: b % 2 ? 'l' : 'r' }); } else if (!c.loop && c.t >= c.T && !c.done) { c.done = true; this.emit('end', { clip: c.name }); if (this.clip === c && c.name !== 'down') this.play(c.next || (this.combat > 0 || c.name === 'hurt' ? 'ready' : 'idle')); }
    }
    course() { return this.real && Math.hypot(this.real[0], this.real[1]) > 4 ? Math.atan2(this.real[1], this.real[0]) : this.want; }      // ทิศที่ตัวเคลื่อนที่จริง
    raw(c, t) { const w = this.w, u = t / c.T, o = { weapon: w, sex: this.look.sex }; if (this.keys(c.name)) return H.track(w, c.name === 'cast' ? 'cast' : c.name[5] - 1, c.from).at(cl(t, 0, c.T) * c.N / c.T); if (c.name === 'ready') return H.guard(w, u); if (c.name === 'channel') return H.channel(w, u); if (moving(c.name)) { if (this.way === undefined) this.way = this.course(); return H.travel(Object.assign(o, { u, w: this.lw, v: this.gv, d: near(this.way - this.dir), armed: this.armed, shield: this.shielded && this.armed })); } return H[c.name](u, o); }
    // เริ่มท่าใหม่: จำส่วนต่างของท่าและความเร็วเดิมไว้ แล้วค่อยๆ คลายใน relax  จึงไม่มีการกระตุกแม้เปลี่ยนท่ากลางคัน
    join() {
      const j = this.sw, c = this.clip, T = this.raw(c, c.t), P = this.P; this.sw = null; if (!P || !(j.k > 0)) { this.P = T; this.V = new Float64Array(H.NV); this.off = null; this.out = this.over(T); return; }
      const e = 0.004, N = this.raw(c, c.t + e * (moving(c.name) ? c.T / H.gait(this.gv, this.lw).T : 1)), X = new Float64Array(H.NV), V = new Float64Array(H.NV); for (let i = 0; i < H.NV; i++) { X[i] = P.v[i] - T.v[i]; V[i] = cl(this.V[i], -CAP[i], CAP[i]) - cl((N.v[i] - T.v[i]) / e, -CAP[i], CAP[i]); if (i === 14 || i === 15) X[i] -= 360 * Math.round((X[i] + V[i] * 0.08) / 360); }      // หมุนค้างอยู่ให้หมุนต่อทางเดิม
      const o = this.off = { X, V, k: j.k }; for (const n of ['q', 'q2']) if (P[n] && T[n] && !j.w) { const w = qlog(qmul(N[n], qinv(T[n]))), a = this['w' + n] || [0, 0, 0]; o[n] = [qlog(qmul(P[n], qinv(T[n]))), a.map((x, i) => cl(x, -30, 30) - cl(w[i] / e, -30, 30))]; } if (P.ex && T.ex && P.ex.length === T.ex.length && !j.w) o.ex = [P.ex.map((x, i) => x - T.ex[i]), T.ex.map(() => 0)]; this.P = this.sum(T);
    }
    sum(T) { const o = this.off; if (!o) return T; const P = Object.assign({}, T, { v: T.v.map((x, i) => x + o.X[i]) }); for (const n of ['q', 'q2']) if (o[n] && T[n]) P[n] = qmul(qexp(o[n][0]), T[n]); if (o.ex && T.ex) P.ex = T.ex.map((x, i) => x + o.ex[0][i]); return P; }
    relax(h, T) {
      const o = this.off, was = this.P, V = this.V; if (o) { let big = 0; const go = (X, W, n, hl) => { const y = 1.386 / (hl * o.k), e = Math.exp(-y * h); for (let i = n[0]; i < n[1]; i++) { const j = W[i] + X[i] * y; X[i] = (X[i] + j * h) * e; W[i] = (W[i] - j * y * h) * e; big = Math.max(big, Math.abs(X[i])); } }; go(o.X, o.V, [0, 18], HALF[0]); go(o.X, o.V, [18, 28], HALF[18]); go(o.X, o.V, [28, 40], HALF[28]); go(o.X, o.V, [40, 42], HALF[40]); go(o.X, o.V, [42, 43], HALF[0]); for (const n of ['q', 'q2']) if (o[n]) go(o[n][0], o[n][1], [0, 3], 0.055); if (o.ex) o.ex[0].forEach((_, i) => go(o.ex[0], o.ex[1], [i, i + 1], 0.05 + 0.004 * i)); if (big < 0.002) this.off = null; }
      const P = this.P = this.sum(T); for (let i = 0; i < H.NV; i++) V[i] = (P.v[i] - was.v[i]) / h; for (const n of ['q', 'q2']) this['w' + n] = P[n] && was[n] ? mul(qlog(qmul(P[n], qinv(was[n]))), 1 / h) : null;
      // แรงก้าวไปข้างหน้าของท่าโจมตี (หน่วยโลกต่อวินาที): เท้าที่รับน้ำหนักอยู่กับพื้น ตัวจึงเคลื่อนไปเท่าที่เท้าถอยเทียบตัว  เกมจะใช้หรือไม่ก็ได้
      if (this.keys(this.clip.name)) { let d = 0, k = 0; for (const n of [18, 23]) { const a = H.contact(P.v, n), b = H.contact(was.v, n), w = Math.exp(-3 * Math.max(0, a[1], b[1])); d += (b[0] - a[0]) / h * w; k += w; } this.drive += ((k > 0.02 ? cl(d / k * UNIT * H.LEG, 0, 260) : this.drive) - this.drive) * ease(h, 0.025); } else this.drive = 0;
      [18, 23].forEach((n, i) => { const q = this.off ? Math.min(4.5, Math.hypot(this.off.V[n], this.off.V[n + 1]) * 0.026 * (this.off.V[n + 1] < 0 ? 0.45 : 1)) : 0; this.lift[i] += (q - this.lift[i]) * ease(h, 0.022); }); this.tp += Math.abs(this.spin) * h; this.out = this.over(P);
    }
    // สิ่งที่ซ้อนบนทุกท่า: เอนตามแรงออกตัว เบรก และเลี้ยว  หัวหันนำ  ยกเท้าตอนขยับจุดยืน
    over(P) {
      const v = P.v.slice(), k = this.soak, a = this.dir, A = this.acc, f = A[0] * Math.cos(a) - A[1] * Math.sin(a), s = -A[0] * Math.sin(a) - A[1] * Math.cos(a), bank = cl(s * 0.0065, -11, 11) * k; v[6] += cl(f * 0.0085, -11, 10) * k; v[2] -= Math.abs(cl(f * 0.002, -2.4, 2.4)) * k; v[4] += bank * 0.45; v[7] += bank * 0.6; v[0] += bank * 0.14; v[5] -= this.lead; v[20] += this.lift[0]; v[25] += this.lift[1];
      const w = Math.min(1, Math.abs(this.spin) / 5) * k; if (w > 0.02 && !moving(this.clip.name)) { const q = Math.sin(this.tp * 2.6); v[20] += 3 * w * Math.max(0, q); v[25] += 3 * w * Math.max(0, -q); } return Object.assign({}, P, { v });
    }
    pose() { if (this.sw) { this.join(); this.out = this.over(this.P); } return this.out; }
    // มือเอื้อมไปที่เก็บอาวุธตอนชักและเก็บ
    solve(P, still) {
      fitTo(this.look.design); const g = still ? (this.armed ? 1 : 0) : this.grab, w = this.w; let S = null; const k = g > 0 && g < 1 && w.carry !== 'worn' && w.carry !== 'hand' ? H.smooth(g / 0.42) * (1 - H.smooth((g - 0.58) / 0.42)) * this.pull * Math.max(0, 1 - this.fall * 4) : 0; P.main = w.main; P.off = w.off;
      const far = this.layers.gear && this.layers.gear.back || 0, r = H.solve(P, this.look.sex, k > 0.001 ? (s, n) => { s.back = far; S = S || H.socket(w, s, this.time); const q = S[n === w.main ? 0 : 1], o = n === 'r' ? 1 : -1; return q && [q.o, k, H.V3.mv(s.U, q.o[2] > s.hip[2] + 18 ? [o * 0.8, 0.1, 0.5] : [o * 0.7, -0.7, 0.1])]; } : null); r.gear = this.worn; r.time = this.time; r.sews = this.sews; r.back = far; return r;
    }
    // หมุนอาวุธจากกรอบ a ไป b  จำทางที่หมุนไว้ จะได้ไม่พลิกกลับทางกลางคัน
    twist(id, a, b, t, still) { if (t <= 0) return a; if (t >= 1) return b; const p = qm(a), was = this.arc[id]; let w = qlog(qmul(qm(b), qinv(p))); const l = Math.hypot(...w); if (was && l > 0.2) { const u = mul(w, 1 - TAU / l), d = q => Math.hypot(q[0] - was[0], q[1] - was[1], q[2] - was[2]); if (d(u) < d(w)) w = u; } if (!still) this.arc[id] = w; return H.V3.mq(qmul(qexp(mul(w, t)), p)); }
    // กรอบอาวุธตอนนี้ (มือหลัก, มือรอง) ในแกนที่ยืนบนพื้นแล้ว: ในมือ ที่เก็บ หรือบนพื้น ไหลต่อกันตาม grab และ fall
    frames(P, s, M, still) {
      const w = this.w, F = M.F, up = o => F ? add(mv(F, o), M.up) : o, tw = a => F ? mm(F, a) : a, m = w.main, o = m === 'r' ? 'l' : 'r', st = Object.assign({ time: this.time }, w.st, P.st, P.ex && H.unextra(w, P.ex)), g = still ? (this.armed ? 1 : 0) : this.grab, z = still ? (this.clip.name === 'sit' || this.clip.name === 'down' && this.clip.t > this.clip.T * 0.7 ? 1 : 0) : this.fall;
      if (w.carry === 'worn') return ['r', 'l'].map(n => ({ o: up(s.hands[n][0]), ax: tw(H.gripTo(null, s.hands[n][0], s.hands[n][1], mv(s.U, [1, 0, 0])).ax), st })); let L = [{ o: s.hands[m][0], ax: H.V3.mq(P.q), st }]; if (w.ready[0].ld) L.push({ o: s.hands[o][0], ax: H.V3.mq(P.q2), st: Object.assign({}, st, st.l) });
      if (!(g > 0 && g < 1)) this.arc.g0 = this.arc.g1 = null; if (!(z > 0 && z < 1)) this.arc.z0 = this.arc.z1 = null;
      if (g < 1) { const K = H.socket(w, s, this.time), a = H.smooth((g - 0.4) / 0.24), b = H.smooth((g - 0.4) / 0.58); L = L.map((f, i) => ({ o: mix3(K[i].o, f.o, a), ax: this.twist('g' + i, K[i].ax, f.ax, b, still), st: a < 0.5 ? K[i].st : f.st })); } L = L.map(f => ({ o: up(f.o), ax: tw(f.ax), st: f.st }));
      if (z > 0) { const G = H.ground(w, s, still ? this.clip.name === 'sit' : this.seat), a = H.smooth(z), b = Math.min(1, z * 1.35); L = L.map((f, i) => ({ o: [mix(f.o[0], G[i].o[0], a), mix(f.o[1], G[i].o[1], a), mix(f.o[2], G[i].o[2], b * b) + 3 * Math.max(0, Math.sin((b === 1 ? (z - 0.74) / 0.26 : 0) * Math.PI))], ax: this.twist('z' + i, f.ax, G[i].ax, a, still), st: a < 0.5 ? f.st : G[i].st })); }
      if (w.id === 'lantern' || w.id === 'puppet') { const q = this.hang, r = M.R, x = [r[0] * q[0] + r[3] * q[1], r[1] * q[0] + r[4] * q[1]]; L[0].st = Object.assign({}, L[0].st, w.id === 'lantern' ? { hang: x } : L[0].st.doll && !L[0].st.face ? { doll: add(L[0].st.doll, [x[0] * 14, x[1] * 14, 0]) } : null); } return L;
    }
    swingBy(s, M, h) { if (this.w.id !== 'lantern' && this.w.id !== 'puppet') return; const p = M.pt(s.hands[this.w.main][0]), q = this.hang, l = this.hp || p, lv = this.hv || [0, 0], v = [(p[0] - l[0]) / h, (p[1] - l[1]) / h]; for (let i = 0; i < 2; i++) { const a = cl((v[i] - lv[i]) / h + this.acc[i], -5000, 5000); q[i + 2] += (-95 * q[i] - 5.5 * q[i + 2] - a * 0.045 - this.vel[i] * 0.09) * h; q[i] = cl(q[i] + q[i + 2] * h, -1.1, 1.1); } this.hp = p; this.hv = v; }
    // ปลายอาวุธจากกรอบ
    end(f) { const w = this.w, st = f.st, d = col(f.ax, 2); if (st.whip) return add(f.o, st.whip[st.whip.length - 1]); if (st.doll) return add(add(f.o, st.doll), [0, 0, 8]); if (w.id === 'orb') return add(f.o, mul(d, 9.5 + (st.up || 0))); if (w.id === 'lantern') return add(add(f.o, mul(d, 15)), [0, 0, -11]); return add(f.o, mul(d, w.tip)); }
    mark(k, s, M, at) { const L = this.frames(this.out, s, M), h = { at, c: this.clip }; for (const [n, on, f] of [['a', k.s, L[0]], ['b', k.ls, L[1]]]) if (on && f) { const e = this.end(f); h[n] = [this.world(e, M), this.world(mix3(f.o, e, 0.45), M)]; } this.hist.push(h); }
    faceDeg() { const a = this.dir * 180 / Math.PI + 90, r = this.dirs8 ? Math.round(a / 45) * 45 : a; if (this.dirs8 && this.cloth && this.was8 !== undefined && this.was8 !== r) this.cloth.turn(r - this.was8); this.was8 = this.dirs8 ? r : undefined; return r; }
    rot(P) { fitTo(this.look.design); const v = P.v, M = this.M.reset(this.faceDeg() - v[15], v[13], v[14]); if (M.F) M.up[2] = Math.max(v[42], -1.5 - H.lowest(H.solve(P, this.look.sex), M.F)); return M; }
    world(p, M) { const q = mv(M.R, p); return { x: q[0] * UNIT, y: -q[1] * UNIT, z: q[2] * CP * UNIT }; }
    // กระดูกตอนนี้ และตำแหน่งบนจอของจุดบนตัว [x, y] เทียบเท้า หน่วยโลก (คูณ scale แล้วบวก sx sy)  ใช้กับ before / after ของแบบตัวละคร
    bones() { return this.solve(this.pose()); }
    screen(p) { const M = this.rot(this.pose()), q = this.world(M.F ? add(mv(M.F, p), M.up) : p, M); return [q.x, q.y * 0.5 - q.z]; }
    // ปลายอาวุธเทียบเท้า หน่วยโลกเดียวกับแมพ (จอ: sx + x, sy + y*0.5 - z)  side 'l' = มืออีกข้าง
    tip(side) { const P = this.pose(), M = this.rot(P), s = this.solve(P), L = this.frames(P, s, M), f = L[side ? 1 : 0], h = s.hands[side ? (this.w.main === 'r' ? 'l' : 'r') : this.w.main][0]; return this.world(f && this.grab > 0.4 ? this.end(f) : M.F ? add(mv(M.F, h), M.up) : h, M); }

    // ทรงอาวุธ: ของตัวเองตามชื่อไอเท็ม (game/weapons ส่งมาทาง dress) หรือทรงพื้นของชนิดนั้น  i = มือที่ 0 หรือ 1
    get own() { const o = this.layers.gear && this.layers.gear.shape; return o && o.id === this.w.id ? o : null; }
    shape(g, st, i) { const o = this.own; if (o) o.draw(g, st, i, this); else H.SHAPE[this.w.id](g, st); }
    // still = ภาพนิ่ง ไม่ใช้ผ้าจำลอง (ตัววาดสำรอง)
    build(P, still) {
      const L = this.look, w = this.w, M = this.rot(P), s = this.solve(P, still), c = this.clip, G = s.gear, v = q => mv(s.U, q); if (!still && this.cloth && (!this.lite || this.sewn)) { this.cloth.fit(s, M); s.cloth = this.cloth; s.sway = this.cloth.sway(M); }
      else if (this.sewn && H.Cloth) { const K = s.cloth = this.calm || (this.calm = new H.Cloth()), u = moving(c.name) ? this.pace(c) : 0; K.key = ''; K.fit(s, M, [Math.cos(this.dir) * u, -Math.sin(this.dir) * u]); }      // ภาพนิ่งและไอคอน: ปล่อยผ้าให้ทิ้งตัวแล้วค่อยวาด
      const map = n => { M.map = n && this.maps && this.maps[n] || null; M.tag = n || ''; }; s.maps = this.maps; H.body(M, s); const strike = this.keys(c.name) && c.t > c.T * 0.25 && c.t < c.T * 0.8, look = c.name === 'down' || c.name === 'hurt' || this.blink < 0 ? 'shut' : strike || c.name === 'dodge' ? 'shout' : ''; const D = this.D; (D && D.head || H.head)(M, s, look, this); M.head = false; (D && D.hair || H.hair)(M, s, L.hair, G.helmet, this); M.head = false; if (G.helmet) { map('helmet'); H.helmet(M, s, G.helmet); map(); }
      const g = still ? (this.armed ? 1 : 0) : this.grab; if (this.shielded && !(g < 0.5 && (c.name === 'sit' || c.name === 'down'))) { const k = H.smooth((g - 0.3) / 0.55), n1 = unit(v([-0.45, 1, 0.1])), n = unit(add(mix3(v([0, -1, 0.05]), n1, k), v([-0.9 * Math.sin(Math.PI * k), 0, 0]))), a = add(s.hip, v([0, w.carry === 'back' ? -12.5 : -9, 15.5])), b = add(s.hands.l[0], mul(n1, 3.2)); map('shield'); H.shield(M, add(mix3(a, b, k), v([-11 * Math.sin(Math.PI * k), 0, 0])), n, G.shield, mix3(v([0, 0, 1]), [0, 0, 1], k)); map(); }
      map('weapon'); if (!this.own || this.own.sheath) H.sheath(M, w, s); const F = M.F, fr = this.frames(P, s, M, still); M.F = null; fr.forEach((f, i) => this.shape(H.gripAt(M, f.o, f.ax), f.st, i)); M.F = F;
      for (const n in this.layers) for (const a of this.layers[n].adds || []) { map(a.as || a.slot); M.tag = a.tag || a.slot; const on = a.slot === 'weapon'; if (on) M.F = null; a.fn(M, s, this, on ? fr.map(f => ({ g: H.gripAt(M, f.o, f.ax), st: f.st })) : null); M.F = F; } map(); return M;
    }
    amb() { const l = this.light; if (!l) return [0, 0, 0, 0]; const n = parseInt(l.color.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255, l.amount === undefined ? 0.09 : l.amount]; }
    // วาดที่ (sx, sy) = เท้า  scale = พิกเซลของ ctx ต่อหน่วยโลก (ตัวเดียวกับที่ MapRenderer ส่งให้ player)
    draw(ctx, sx, sy, scale) {
      scale = scale || 1; fitTo(this.look.design); const D = this.D; if (D && D.before) D.before(ctx, this, sx, sy, scale); const m = ctx.getTransform(), z = Math.hypot(m.a, m.b) || 1; let k = UNIT * scale * z, R = H.renderer(this.force), r; const u = UNIT * scale, up = Math.sin(this.dir) < -0.2; if (up) this.drawTrail(ctx, sx, sy, scale);
      if (!R.soft) try { r = R.render(this.build(this.pose()), this.pal, Math.min(k, 6), this.amb()); if (k > 6) k = 6; } catch (e) { R = H.renderer('soft'); }
      if (R.soft) { this.lite = this.soft = true; r = this.softDraw(R, k = Math.min(k, 2)); } const q = u / k; ctx.drawImage(r.cv, r.sx, r.sy, r.w, r.h, sx + r.x * q, sy + r.y * q, r.w * q, r.h * q); if (!up) this.drawTrail(ctx, sx, sy, scale); if (D && D.after) D.after(ctx, this, sx, sy, scale);
    }
    softDraw(R, k) {                                                 // เครื่องที่ไม่มี WebGL2: 12 ภาพต่อวินาที 8 ทิศ เก็บภาพที่วาดแล้วไว้ใช้ซ้ำ
      const c = this.clip, n = Math.max(1, Math.round(c.T * 12)), i = c.loop ? Math.floor(c.t / c.T * n) % (c.name === 'idle' ? n * 4 : c.name === 'ready' || c.name === 'sit' ? n * 2 : n) : Math.min(n - 1, Math.floor(c.t / c.T * n)), a = ((Math.round(this.dir / TAU * 8) % 8) + 8) % 8, id = [c.name, i, a, k.toFixed(2), this.armed, (this.light || {}).color].join(); const C = this.cache || (this.cache = new Map()); let r = C.get(id); if (r) return r;
      const d = this.dir, t = c.t; this.dir = a / 8 * TAU; c.t = (i + 0.5) / n * c.T; r = R.render(this.build(this.raw(c, c.t), true), this.pal, k, this.amb()); this.dir = d; c.t = t; if (C.size > 260) C.delete(C.keys().next().value); C.set(id, r); return r;
    }
    drawTrail(g, sx, sy, scale) {                                    // วงดาบ: ร้อยจุดปลายอาวุธเป็นโค้งเนียน
      const h = this.hist; if (!this.trail || h.length < 2) return; g.save(); g.lineJoin = g.lineCap = 'round'; const X = p => sx + p.x * scale, Y = p => sy + (p.y * 0.5 - p.z) * scale;
      for (const n of ['a', 'b']) {
        let run = []; const flush = () => {
          const N = run.length, R = []; if (N > 2) {
            for (let i = 0; i < N; i++) { const [a, b, c, d] = [run[Math.max(0, i - 1)], run[i], run[Math.min(N - 1, i + 1)], run[Math.min(N - 1, i + 2)]]; for (let s = 0; s < (i < N - 1 ? 3 : 1); s++) { const t = s / 3; R.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t * t * t))); } }
            const Q = R.length; g.beginPath(); for (const q of R) g.lineTo(q[0], q[1]); for (let i = Q - 1; i >= 0; i--) { const q = R[i], w = cl(q[4], 0, 1) * (i / Q) * 0.95; g.lineTo(mix(q[0], q[2], w), mix(q[1], q[3], w)); } g.closePath(); g.lineWidth = 4 * scale; g.strokeStyle = this.D && this.D.ink || '#33232d'; g.stroke(); g.fillStyle = this.swing; g.fill(); g.beginPath(); for (const q of R) g.lineTo(q[0], q[1]); g.lineWidth = 2 * scale; g.strokeStyle = '#ece4d8'; g.stroke();
          } run = [];
        }; let c = null; for (const q of h) { if (!q[n] || q.c !== c) flush(); c = q.c; if (q[n]) run.push([X(q[n][0]), Y(q[n][0]), X(q[n][1]), Y(q[n][1]), 1 - (this.time - q.at) / 0.13]); } flush();
      } g.restore();
    }
  }
  H.Hero = Hero; H.SINS = SINS; H.HAIRS = HAIRS; H.LIGHT = LIGHT; H.REALMS = REALMS; H.SLOTS = SLOTS; H.UNIT = UNIT; H.DESIGNS = DESIGNS; H.DESIGN = null; H.design = design; H.CLIPS = clipDefaults; H.weaponId = weaponId; H.create = o => new Hero(o); H.load = async o => new Hero(o);
  // ตั้งแสงตามดัน 1-7: hero.light = AldriaHeroes.scene(5)
  H.scene = (d, amount) => LIGHT[d] ? { color: LIGHT[d], amount: amount === undefined ? 0.09 : amount } : null;
})();
