// mobs.js — AldriaMobs.load(ดัน) แล้ว set.make(ชื่อ)   ดูวิธีใช้ใน README.md
// มอนทั่วไปอบเป็นแผ่นภาพตอนโหลด อีลิทอบต่อเบื้องหลังทีละแผ่น  มินิบอสและบอสมีทีละตัวและตัวใหญ่ จึงวาดสดทุกเฟรม
(function (root) {
  const A = root.AldriaMobs, { ATOMS, STYLES, DEFS } = A;
  const LINE_PX = 3.6, SIZE = { normal: 1.2, elite: 1.2, miniboss: 1.5, boss: 2.5 }, ELITE = '#ffcf4a', BAKED = { normal: 1, elite: 1 }, LOOP = { idle: 1.6, walk: 0.62 }, HURT = 0.22;
  // มอนโลกเปิดลงทะเบียนเพิ่มทีหลังได้ (game/world/src/mobs.js) จึงดูจาก A.DATA สดเมื่อยังไม่รู้จักชื่อ
  const seen = new Map(A.DATA.map(d => [d.name, d])), byName = { get(n) { let d = seen.get(n); if (!d && (d = A.DATA.find(q => q.name === n))) seen.set(n, d); return d; } };
  // กรอบภาพของแต่ละช่วงท่า วัดไว้ล่วงหน้าโดย tools/build_boxes.py (ไม่มี = ใช้กรอบกว้างเผื่อไว้)
  const box = (D, atom, style) => (A.BOXES && A.BOXES[D.name] && A.BOXES[D.name][atom + '|' + style]) || [-D.w - 100, -D.h - 100, D.w + 100, 60];

  // ------------------------------------------------------------ แผ่นภาพของมอนทั่วไป
  const OFF = typeof OffscreenCanvas !== 'undefined', FXN = 10;
  const canvas = (w, h) => OFF ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  // ภาพที่ไม่เปลี่ยนแล้ว เบราว์เซอร์วาดซ้ำได้เร็วกว่าแคนวาส
  const freeze = cv => OFF ? cv.transferToImageBitmap() : cv;
  class Sheets {
    constructor(D, scale) { this.D = D; this.scale = scale; this.c = new Map(); }
    // แบบ (variant): '' ปกติ, 'elite' มีขอบเรือง  ต่อท้าย '+white' โดนตี หรือ '+ชื่อสถานะ' ย้อมสี
    get(atom, style, view, variant) {
      const id = atom + '|' + style + '|' + view + '|' + variant; let s = this.c.get(id); if (s) return s;
      const { scale, D } = this, b = box(D, atom, style), fw = Math.ceil((b[2] - b[0]) * scale), fh = Math.ceil((b[3] - b[1]) * scale), n = ATOMS[atom], cv = canvas(fw * n, fh); const g = cv.getContext('2d'), marks = [];
      const [base, tn] = variant.split('+'), tint = tn === 'white' ? ['#ffffff', 0.72] : A.FX.TINT[tn];
      if (tint) { const o = this.get(atom, style, view, base); g.drawImage(o.cv, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = tint[1]; g.fillStyle = tint[0]; g.fillRect(0, 0, cv.width, fh); marks.push(...o.marks); }
      else {
        const p = new A.Pen(g); p.lw = 4.2; p.k = LINE_PX / 4.2 / SIZE[byName.get(D.name).kind];
        for (let i = 0; i < n; i++) {
          g.setTransform(scale, 0, 0, scale, i * fw - b[0] * scale, -b[1] * scale); p.begin(); const P = A.pose(D, atom, (atom === 'idle' || atom === 'walk' || atom === 'hold') ? i / n : i / (n - 1), style); if (atom === 'walk') g.rotate(P.rot);
          if (variant === 'elite') { p.halo = ELITE; D.draw(p, P, view); p.halo = null; } D.draw(p, P, view); marks.push(Object.assign({}, p.marks));
        }
      }
      this.c.set(id, s = { cv: freeze(cv), n, marks, b, fw, fh }); return s;
    }
    // ของติดตัวตามสถานะ และวงอีลิท: วน 10 เฟรมใน 1 วินาที
    fx(kind) {
      const id = 'fx|' + kind; let s = this.c.get(id); if (s) return s; const { D, scale } = this, b = [-D.w * 1.5 - 14, -D.h - 44, D.w * 1.5 + 14, D.w * 0.75 + 14], fw = Math.ceil((b[2] - b[0]) * scale), fh = Math.ceil((b[3] - b[1]) * scale), cv = canvas(fw * FXN, fh), g = cv.getContext('2d'), p = new A.Pen(g);
      for (let i = 0; i < FXN; i++) { g.setTransform(scale, 0, 0, scale, i * fw - b[0] * scale, -b[1] * scale); g.save(); g.beginPath(); g.rect(b[0], b[1], b[2] - b[0], b[3] - b[1]); g.clip(); if (kind === 'ring') A.FX.eliteRing(p, i / FXN, D, ELITE); else A.FX.STATUS[kind](p, i / FXN, D); g.restore(); }
      this.c.set(id, s = { cv: freeze(cv), b, fw, fh }); return s;
    }
    drawFx(g, kind, t) { const s = this.fx(kind), i = Math.floor((t % 1) * FXN); g.drawImage(s.cv, i * s.fw, 0, s.fw, s.fh, s.b[0], s.b[1], s.fw / this.scale, s.fh / this.scale); }
    atoms(data) { const styles = new Set([A.move(this.D, data).style]), out = [['idle', ''], ['walk', ''], ['hurt', ''], ['die', '']]; for (const k of data.skills) styles.add(A.move(this.D, data, k.key).style); for (const s of styles) { out.push(['wind', s], ['strike', s], ['recover', s]); if (STYLES[s].loop) out.push(['hold', s]); } return out; }
  }

  // ------------------------------------------------------------ มอน 1 ตัว
  class Mob {
    constructor(set, data, o) {
      const D = DEFS[data.name]; this.set = set; this.data = data; this.D = D; this.name = data.name; this.kind = data.kind; this.elite = o.elite === undefined ? data.kind === 'elite' : !!o.elite;
      this.size = (o.size || 1) * SIZE[data.kind] * (this.elite && data.kind === 'normal' ? 1.25 : 1); this.r = D.w * 0.62 * this.size; this.h = D.h * this.size; this.glow = D.glow || null;
      this.base = 'idle'; this.view = 1; this.flip = 1; this.time = Math.random() * 10; this.st = null; this.fl = 0; this.ls = {}; this.fx = []; this.ph = this.hpv = 1; this.dead = false; this._loop(); this.st.t = Math.random() * this.st.dur;
    }
    _loop() { const w = this.base === 'walk'; this.st = { clip: this.base, t: 0, dur: (w ? this.D.walk : this.D.idle) || LOOP[this.base], time: 0 }; }
    get clip() { return this.st.clip; }
    get busy() { return this.st.clip !== 'idle' && this.st.clip !== 'walk'; }
    on(ev, fn) { (this.ls[ev] = this.ls[ev] || []).push(fn); return this; }
    _emit(ev, x) { for (const f of this.ls[ev] || []) f(x || {}, this); }

    // clip: idle walk windup attack hurt die หรือชื่อสกิล (= ง้างสกิลนั้น)
    // o: { dur วินาที, skill 'slam' หรือชื่อไทย, chain: false = ง้างค้างไว้ ไม่ตีต่อเอง }
    play(clip, o) {
      o = o || {}; if (this.dead && !o.force) return this;
      if (clip === 'idle' || clip === 'walk') { if (o.dur) this.D = Object.assign({}, this.D, { [clip]: o.dur }); if (this.base !== clip || o.dur) { this.base = clip; if (!this.busy) this._loop(); } if (o.force) { this.dead = false; this._loop(); } return this; }
      if (clip === 'hurt') { this.fl = 0.12; if (!this.busy || this.clip === 'hurt') this.st = { clip: 'hurt', t: 0, dur: o.dur || HURT }; return this; }
      if (clip === 'die') { this.dead = true; this.st = { clip: 'die', t: 0, dur: o.dur || (this.kind === 'boss' ? 1.8 : this.kind === 'miniboss' ? 1.4 : 0.75) }; return this; }
      let skill = o.skill, atk = clip === 'attack'; if (clip !== 'windup' && !atk) skill = clip;
      const mv = A.move(this.D, this.data, skill); if (!mv) throw new Error(this.name + ' ไม่มีท่า ' + skill);
      if (atk) this._attack(mv, o.dur, true); else { const dur = o.dur || mv.tele || 0; if (dur <= 0) this._attack(mv, o.atkDur, true); else { this.st = { clip: 'windup', t: 0, dur, mv, chain: o.chain !== false, atkDur: o.atkDur }; this._emit('windup', { skill: mv.key, dur }); } }
      return this;
    }
    _attack(mv, dur, solo) { this.st = { clip: 'attack', t: 0, dur: Math.max(dur || mv.atk, solo ? A.STRIKE + 0.1 : 0.1), mv, solo, n: 0 }; if (!solo) this._hits(); }
    _hits() { const s = this.st, [n, gap] = s.mv.hits, t0 = s.solo ? A.STRIKE : 0; while (s.n < n && s.t >= t0 + s.n * gap) { const i = s.n++; this._emit('hit', { skill: s.mv.key, name: s.mv.name || 'ตีปกติ', i, n }); if (this.st !== s) return; } }
    // หยุดท่าที่กำลังทำ เช่น โดนมึน
    stop() { if (!this.dead && this.busy) this._loop(); return this; }
    // เฟสบอส 1 2 3 และ HP 0..1 ให้ภาพเปลี่ยนตาม (P.phase, P.hp ใน draw)  มีผลกับมินิบอสและบอสที่วาดสด
    phase(n) { this.ph = n; return this; }
    hp(x) { this.hpv = Math.max(0, Math.min(1, x)); return this; }
    // มุมบนพื้นโลก เรเดียน 0 = ขวา, +90° = ลงล่างจอ  มี 4 ทิศ กันสั่นตอนมุมคาบเส้น
    face(a) { const c = Math.cos(a), s = Math.sin(a); if (Math.abs(c) > 0.09) this.flip = c < 0 ? -1 : 1; if (s > 0.05) this.view = 1; else if (s < -0.12) this.view = -1; return this; }
    status(list) { this.fx = [...new Set((list || []).map(x => A.FX.ALIAS[x] || (A.FX.STATUS[x] ? x : null)).filter(Boolean))]; return this; }

    update(dt) {
      this.time += dt; if (this.fl > 0) this.fl -= dt; const s = this.st;
      if (s.clip === 'idle' || s.clip === 'walk') { if (!this.fx.includes('freeze') && !(s.clip === 'idle' && this.fx.includes('stun'))) s.t = (s.t + dt * (this.fx.includes('slow') ? 0.6 : 1)) % s.dur; return this; }
      s.t += dt; if (s.clip === 'attack') { this._hits(); if (this.st !== s) return this; }
      if (s.t < s.dur) return this; const left = s.t - s.dur;
      if (s.clip === 'windup') { s.t = s.dur; if (s.chain) { this._attack(s.mv, s.atkDur, false); if (this.st.mv === s.mv && this.st.clip === 'attack') { this.st.t = Math.min(left, this.st.dur * 0.5); } } }
      else if (s.clip === 'die') { s.t = s.dur; if (!s.done) { s.done = true; this._emit('dead'); } }
      else if (s.clip === 'attack' && s.mv.style === 'bomb') { this.dead = true; this.st = { clip: 'die', t: 1, dur: 1, done: true }; this._emit('end', { skill: s.mv.key }); this._emit('dead'); }   // ระเบิดแล้วตายไปด้วย
      else { this._loop(); if (s.clip === 'attack') this._emit('end', { skill: s.mv.key }); }
      return this;
    }

    // (sx, sy) = จุดบนจอของพื้นใต้เท้า  scale = พิกเซลจอต่อหน่วยโลก
    draw(ctx, sx, sy, scale) {
      const D = this.D, s = this.st, q = A.sample(D, s), P = q.P, k = this.size * scale; if (P.alpha <= 0.01 && s.clip === 'die') return;
      let view = this.view, flip = this.flip; if (P.spin) { flip = Math.cos(P.spin) < 0 ? -1 : 1; view = Math.sin(P.spin) < 0 ? -1 : 1; }
      const g = ctx, a0 = g.globalAlpha, F = A.FX, act = s.clip === 'windup' || s.clip === 'attack', z = Math.max(0, (D.fly || 0) + P.z), tintKey = ['freeze', 'burn', 'poison', 'curse', 'slow'].find(x => this.fx.includes(x));
      g.save(); g.translate(sx, sy); g.scale(k, k); const pen = this.set.pen(g);
      // เงา
      if (P.sink < 0.9) { g.globalAlpha = a0 * (1 - P.sink) * Math.min(1, P.alpha + 0.2); const w = D.w * (D.shade || 0.85) / (1 + z / 160) * (s.clip === 'die' ? 1.1 : 1); g.drawImage(this.set.shadow, P.dx * 0.6 * flip - w, -w * 0.45, w * 2, w * 0.9); }
      g.globalAlpha = a0; if (this.elite && !this.dead && P.alpha > 0.5) { if (BAKED[this.kind]) this.set.sheets(D).drawFx(g, 'ring', this.time); else F.eliteRing(pen, this.time, D, ELITE); }
      g.scale(flip, 1); const f = s.dur ? Math.min(1, s.t / s.dur) : 0, mv = s.mv, st = mv && STYLES[mv.style], wind = s.clip === 'windup';
      const under = act && (st.fw === 'dig' && wind || st.fa === 'erupt' && !wind); if (under) (wind ? F.WIND.dig : F.HIT.erupt)(pen, f, this.time, {}, mv.color, D, view, mv);
      g.save(); if (P.shake) g.translate(Math.sin(this.time * 71) * P.shake, Math.cos(this.time * 57) * P.shake * 0.5);
      g.translate(P.dx, P.dx * 0.32 * view - z);
      if (P.sink) { g.beginPath(); g.rect(-400, -600, 800, 604); g.clip(); g.translate(0, P.sink * (D.h + 20)); }
      // ท่าเดินเอียงไว้ในแผ่นภาพแล้ว หมุนภาพสดช้ามากบนเครื่องที่ไม่มีการ์ดจอ
      if (P.rot && !(q.atom === 'walk' && BAKED[this.kind])) g.rotate(P.rot); g.scale(P.sx, P.sy); g.globalAlpha = a0 * P.alpha * (D.alpha || 1);
      let marks; const danger = wind && mv.style === 'bomb' && Math.sin(this.time * (8 + 26 * f)) > 0, variant = this.fl > 0 || danger ? 'white' : tintKey || '';
      if (BAKED[this.kind]) {
        const sh = this.set.sheets(D), n = ATOMS[q.atom], i = Math.min(n - 1, (q.atom === 'idle' || q.atom === 'walk' || q.atom === 'hold') ? Math.floor(q.v * n) : Math.round(q.v * (n - 1))), t = sh.get(q.atom, q.atom === 'idle' || q.atom === 'walk' || q.atom === 'hurt' || q.atom === 'die' ? '' : q.style, view, (this.elite ? 'elite' : '') + (variant ? '+' + variant : ''));
        g.drawImage(t.cv, i * t.fw, 0, t.fw, t.fh, t.b[0], t.b[1], t.fw / sh.scale, t.fh / sh.scale); marks = t.marks[i];
      } else {
        pen.lw = 4.2; pen.k = LINE_PX / 4.2 / this.size; pen.begin(); pen.tint = variant === 'white' ? ['#ffffff', danger ? 0.45 : 0.6] : F.TINT[variant] || null; P.phase = this.ph; P.hp = this.hpv; D.draw(pen, P, view); pen.tint = null; marks = Object.assign({}, pen.marks); pen.k = 1;
      }
      g.globalAlpha = a0;
      const hidden = P.sink > 0.5;
      if (act && !hidden && q.atom !== 'x') {
        const T = this.time, last = wind ? (s.dur - s.t) : 9;
        if (wind) { if (mv.lethal) { g.save(); F.lethal(pen, f, T, D); g.restore(); } if (st.fw && F.WIND[st.fw] && st.fw !== 'dig') { if (['ground', 'fuse', 'vanish', 'dust', 'coil'].includes(st.fw)) { g.restore(); g.save(); } F.WIND[st.fw](pen, f, T, marks, mv.color, D, view, mv); } if (last < 0.24 && st.fw !== 'vanish') F.glint(pen, 1 - last / 0.24, marks, D, this.kind === 'normal' ? 0.6 : 1); }
        else if (!s.solo || s.t > A.STRIKE) { const t0 = s.solo ? A.STRIKE : 0, ff = (s.t - t0) / (s.dur - t0); if (F.HIT[st.fa] && st.fa !== 'erupt') { if (!['spit', 'bite', 'stab', 'hex', 'muzzle', 'breath', 'threads', 'toss', 'song'].includes(st.fa)) { g.restore(); g.save(); } F.HIT[st.fa](pen, ff, st.fa === 'muzzle' ? s.t - t0 : T, marks, mv.color, D, view, mv); } }
      }
      g.restore();
      if (s.clip === 'die' && (D.die === 'burst' || D.die === 'splat' || D.die === 'crumble')) this._bits(pen, f, D);
      if (this.fx.length && !this.dead && !hidden) { g.scale(flip, 1); g.translate(0, -(D.fly || 0)); for (const x of this.fx) if (BAKED[this.kind]) this.set.sheets(D).drawFx(g, x, this.time); else F.STATUS[x](pen, this.time, D); }
      g.restore(); g.globalAlpha = a0;
    }
    _bits(p, f, D) { const n = 9, g = p.g, a = g.globalAlpha; g.globalAlpha = a * (1 - f * f); for (let i = 0; i < n; i++) { const b = i * 2.4, r = D.w * (0.3 + 1.1 * f) * (0.7 + (i % 3) * 0.2), y = -D.h * 0.35 * (1 - f) - Math.sin(Math.min(1, f * 1.3) * Math.PI) * 34 * (1 + (i % 2) * 0.5) + Math.sin(b) * r * 0.4; p.dot(Math.cos(b) * r, y, 3.5 + (i % 3) * 2, D.bits || '#cccccc', 2.6); } g.globalAlpha = a; }
  }

  // ------------------------------------------------------------ ชุดมอนของดัน
  class MobSet {
    constructor(no, scale) { this.dungeon = no; this.scale = scale; this.names = A.DATA.filter(d => d.dungeon === no).map(d => d.name); this.sh = new Map(); this.pens = new WeakMap(); }
    pen(g) { let p = this.pens.get(g); if (!p) this.pens.set(g, p = new A.Pen(g)); g.lineJoin = g.lineCap = 'round'; p.halo = p.tint = null; p.base = null; p.marks = {}; return p; }
    get shadow() { if (!this._sh) { const cv = canvas(128, 58), g = cv.getContext('2d'); g.fillStyle = 'rgba(25,12,30,.32)'; g.beginPath(); g.ellipse(64, 29, 63, 28, 0, 0, 7); g.fill(); this._sh = freeze(cv); } return this._sh; }
    sheets(D) { D = DEFS[D.name] || D; let s = this.sh.get(D); if (!s) this.sh.set(D, s = new Sheets(D, this.scale * SIZE[byName.get(D.name).kind] / SIZE.normal)); return s; }
    make(name, o) { const d = byName.get(name); if (!d) throw new Error('ไม่รู้จักมอน ' + name); if (!DEFS[name]) throw new Error('ยังไม่มีภาพ ' + name); return new Mob(this, d, o || {}); }
    // จำนวนพิกเซลของแผ่นภาพที่อบไว้ (4 ไบต์ต่อพิกเซล)
    get pixels() { let n = 0; for (const s of this.sh.values()) for (const x of s.c.values()) n += x.cv.width * x.cv.height; return n; }
  }
  // o.scale = พิกเซลจริงต่อหน่วยภาพ ค่าเริ่ม 1.5 (คมพอที่ซูม 1 จอ 2 เท่า)  o.progress(0..1)
  async function load(no, o) {
    o = o || {}; const set = new MobSet(no, o.scale || 1.5); if (!set.names.length) throw new Error('ไม่มีดัน ' + no);
    if (typeof document === 'undefined') return set;
    const jobs = [], later = []; for (const n of set.names) { const d = byName.get(n), D = DEFS[n]; if (!D || !BAKED[d.kind]) continue; const sh = set.sheets(D), e = d.kind === 'elite'; for (const [a, s] of sh.atoms(d)) for (const v of [1, -1]) (e || a === 'die' || a === 'recover' ? later : jobs).push(() => sh.get(a, s, v, e ? 'elite' : '')); }
    let t = performance.now(); for (let i = 0; i < jobs.length; i++) { jobs[i](); if (performance.now() - t > 24) { if (o.progress) o.progress((i + 1) / jobs.length); await new Promise(r => setTimeout(r)); t = performance.now(); } }
    // ท่าตาย ท่าเก็บมือ และอีลิท (เริ่มเจอที่ชั้น 2) ไม่ต้องรอ อบต่อทีละแผ่นระหว่างเล่น ถ้าต้องใช้ก่อน แผ่นนั้นถูกอบตอนใช้
    const next = () => { const f = later.shift(); if (f) { f(); setTimeout(next, 60); } }; setTimeout(next, 200);
    return set;
  }
  for (const n in DEFS) DEFS[n].name = n;
  Object.assign(A, { SIZE, LINE_PX, Mob, MobSet, load });
  if (typeof module !== 'undefined' && module.exports) module.exports = A;
})(typeof self !== 'undefined' ? self : globalThis);
