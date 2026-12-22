// minions.js — AldriaMinions.load(ชื่อเจม) แล้ว set.make()   คำสั่งของตัวเหมือน AldriaMobs ทุกคำสั่ง เพิ่ม play('born')   ดู README.md
// ทุกตัวอบเป็นแผ่นภาพเมื่อใช้ครั้งแรก: ตัวโปร่ง 88% ขอบขาวในขอบสีบาปนอก มองแวบเดียวรู้ว่าอยู่ฝั่งเรา
(function (root) {
  const A = root.AldriaMobs, M = root.AldriaMinions, { DEFS } = M, { ATOMS, STRIKE } = A, TAU = Math.PI * 2, UNIT = A.SIZE.normal;
  const SINS = { 'เกียจคร้าน': '#4aa3bf', 'ตะกละ': '#df8338', 'โลภ': '#d6b233', 'ราคะ': '#d9608f', 'ริษยา': '#4aa364', 'โทสะ': '#cf4540', 'หยิ่งผยอง': '#8b72cf' };      // สีเดียวกับ AldriaHeroes.SINS
  const colorOf = s => SINS[s] || (/^#/.test(s || '') ? s : '#8b72cf'), GLOW = c => A.mixHex(c, '#ffffff', 0.18);
  const make = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) }), VEIL = 0.88, BLADE = '|ดาบ';
  // ท่าเพิ่ม: ค่าท่าของกับดักกับดาบคุมเอง
  const poseOf = (D, atom, v, style) => { const P = A.pose(D, atom, v, style); if (atom === 'die') { P.dead = 0; P.eye = 0; P.mouth = 0.1; } if (D.trap) { P.open = atom === 'strike' ? v : atom === 'recover' ? 1 - v * 0.4 : atom === 'wind' ? 0.08 * v : atom === 'die' ? 0.6 : 0; P.sx = P.sy = 1; } return P; };

  // ------------------------------------------------------------ แผ่นภาพ 1 แบบ 1 สี
  let S1 = null, S2 = null; const scratch = (i, w, h) => { let c = i ? S2 : S1; if (!c) { c = make(w, h); if (i) S2 = c; else S1 = c; } if (c.width < w || c.height < h) { c.width = Math.max(c.width, Math.ceil(w)); c.height = Math.max(c.height, Math.ceil(h)); } const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); return g; };
  class Sheets {
    constructor(D, color, scale) { this.D = D; this.color = color; this.k = D.sizeK || 1; this.scale = scale * Math.max(0.8, this.k); this.c = new Map(); }
    poses(atom, style) { const n = ATOMS[atom], L = []; for (let i = 0; i < n; i++) { const P = poseOf(this.D, atom, (atom === 'idle' || atom === 'walk' || atom === 'hold') ? i / n : i / (n - 1), style); P.sin = this.color; L.push(P); } return L; }
    one(p, g, P, atom, view) { p.begin(); if (atom === 'walk' && P.rot) g.rotate(P.rot); this.D.draw(p, P, view); }
    // กรอบพอดีภาพ: วาดเล็กๆ ทุกเฟรมทับกันแล้วดูว่าใช้ที่ตรงไหน
    box(L, atom, view) {
      const k = 0.25, R = 170, n = R * 2 * k, g = scratch(0, n, n), p = new A.Pen(g); p.lw = 4.2; for (const P of L) { g.setTransform(k, 0, 0, k, R * k, R * 1.35 * k); this.one(p, g, P, atom, view); }
      const d = g.getImageData(0, 0, n, n).data; let x0 = n, y0 = n, x1 = 0, y1 = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const m = 10 / this.k + 3; return [x0 / k - R - m, y0 / k - R * 1.35 - m, (x1 + 1) / k - R + m, (y1 + 1) / k - R * 1.35 + m];
    }
    get(atom, style, view, variant) {
      const id = atom + '|' + style + '|' + view + '|' + variant; let s = this.c.get(id); if (s) return s;
      const tn = (variant || '').split('+').pop(), tint = tn === 'white' ? ['#ffffff', 0.75] : A.FX.TINT[tn]; if (tint) { const o = this.get(atom, style, view, ''), cv = make(o.cv.width, o.cv.height), g = cv.getContext('2d'); g.drawImage(o.cv, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = tint[1]; g.fillStyle = tint[0]; g.fillRect(0, 0, cv.width, cv.height); this.c.set(id, s = Object.assign({}, o, { cv })); return s; }
      const { scale } = this, L = this.poses(atom, style), b = this.box(L, atom, view), fw = Math.ceil((b[2] - b[0]) * scale), fh = Math.ceil((b[3] - b[1]) * scale), cv = make(fw * L.length, fh), out = cv.getContext('2d'), marks = [], glow = GLOW(this.color);
      L.forEach((P, i) => {
        const g = scratch(0, fw, fh), p = new A.Pen(g); p.lw = 4.2; p.k = A.LINE_PX / 4.2 / UNIT / this.k; g.setTransform(scale, 0, 0, scale, -b[0] * scale, -b[1] * scale); this.one(p, g, P, atom, view); marks.push(Object.assign({}, p.marks)); const art = g.canvas;
        // เงาทึบของตัวในสีเดียว ปั๊มเป็นวงรอบ = ขอบเรือง แล้วเจาะข้างในออกให้ตัวโปร่ง
        const sil = c => { const q = scratch(1, fw, fh); q.drawImage(art, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, q.canvas.width, q.canvas.height); return q.canvas; }, stamp = (c, r, a) => { out.globalAlpha = a; for (let j = 0; j < 14; j++) out.drawImage(c, 0, 0, fw, fh, i * fw + Math.cos(j / 14 * TAU) * r * scale / this.k, Math.sin(j / 14 * TAU) * r * scale / this.k, fw, fh); out.globalAlpha = 1; };
        out.save(); out.beginPath(); out.rect(i * fw, 0, fw, fh); out.clip(); let c = sil(glow); stamp(c, 6.6, 0.05); stamp(c, 4.2, 1); c = sil('#ffffff'); stamp(c, 2, 1); out.globalCompositeOperation = 'destination-out'; out.drawImage(c, 0, 0, fw, fh, i * fw, 0, fw, fh); out.globalCompositeOperation = 'source-over'; out.globalAlpha = VEIL; out.drawImage(art, 0, 0, fw, fh, i * fw, 0, fw, fh); out.restore();
      });
      this.c.set(id, s = { cv, n: L.length, marks, b, fw, fh }); return s;
    }
    drawFx() {}
    atoms() { const st = this.D.melee, L = [['idle', ''], ['walk', ''], ['wind', st], ['strike', st], ['recover', st], ['hurt', ''], ['die', '']]; return this.D.trap ? L.filter(a => a[0] !== 'walk' && a[0] !== 'hurt') : this.D.blade ? [['idle', '']] : L; }
  }

  // ------------------------------------------------------------ มินเนียน 1 ตัว
  class Minion extends A.Mob {
    constructor(set, D, o) {
      super(set, { name: D.name, kind: 'normal', skills: [], role: 'มินเนียน' }, { elite: false, size: (o.size || 1) * (D.sizeK || 1) }); this.gem = D.gem; this.color = set.color; this.born = 9; this.aim = null; if (o.born !== false) this.play('born');
    }
    get busy() { return super.busy || this.born < 0.4; }
    // เพิ่มจากมอน: born = โผล่ขึ้นมา 0.4 วิ  die = หายไป (ส่ง dead เหมือนมอน)
    play(clip, o) { if (clip === 'born') { this.dead = false; this.born = 0; this._loop(); return this; } if (clip === 'die') o = Object.assign({ dur: 0.5 }, o); return super.play(clip, o); }
    update(dt) { if (this.born < 9) { this.born += dt; if (this.born > 0.4) this.born = 9; } return super.update(dt); }
    ring(g, sx, sy, s) { const D = this.D, w = D.w * 1.05 * this.size * s; g.save(); g.globalAlpha *= 0.55 * (this.dead ? 0 : 1); g.strokeStyle = GLOW(this.color); g.lineWidth = 2.4 * s; g.beginPath(); g.ellipse(sx, sy, w, w * 0.5, 0, 0, TAU); g.stroke(); g.fillStyle = this.color; g.globalAlpha *= 0.3; g.fill(); g.restore(); }
    draw(g, sx, sy, s) {
      if (!this.D.blade) this.ring(g, sx, sy, s); const k = this.born < 9 ? this.born / 0.4 : 1; if (k < 1) this.poof(g, sx, sy, s, k); else if (this.dead) this.poof(g, sx, sy, s, 1 - this.st.t / this.st.dur * 0.8);
      if (k >= 1) return this.body(g, sx, sy, s); const e = 1 - (1 - k) ** 3, b = 1 + 0.22 * Math.sin(k * Math.PI), y = sy; g.save(); g.translate(sx, y); g.scale(e * (2 - b), e * b); g.globalAlpha *= Math.min(1, k * 2.4); this.body(g, 0, 0, s); g.restore();
    }
    body(g, sx, sy, s) { super.draw(g, sx, sy, s); }
    // เสาแสงสั้นกับประกายตอนเกิดและตอนหาย
    poof(g, sx, sy, s, k) {
      const D = this.D, w = D.w * this.size * s, c = GLOW(this.color), a = Math.sin(Math.min(1, k) * Math.PI); g.save(); g.translate(sx, sy); g.globalAlpha *= a; g.strokeStyle = c; g.lineWidth = 4 * s; g.beginPath(); g.ellipse(0, 0, w * (0.5 + k), w * (0.25 + k * 0.5), 0, 0, TAU); g.stroke();
      for (let i = 0; i < 8; i++) { const b = i * 2.4, r = w * (0.45 + 0.6 * k), y = -(D.fly || 0) * s - D.h * this.size * s * ((i * 0.37 + k) % 1), q = (5 - 3 * k + (i % 3)) * s; g.fillStyle = i % 2 ? '#ffffff' : c; g.beginPath(); for (let j = 0; j < 8; j++) { const t = j * TAU / 8, u = j % 2 ? q * 0.38 : q; g.lineTo(Math.cos(b) * r + Math.cos(t) * u, y + Math.sin(b) * r * 0.3 + Math.sin(t) * u); } g.closePath(); g.fill(); } g.restore();
    }
  }
  // ดาบ: ภาพเดียวหมุนตามทิศบนจอ aim = มุมบนจอ (ไม่ตั้ง = ปลายชี้ขึ้นลอยตั้ง)
  class Blade extends Minion {
    body(g, sx, sy, s) {
      const sh = this.set.sheets(this.D), t = sh.get('idle', '', this.view, this.fl > 0 ? '+white' : ''), q = A.sample(this.D, this.st).P, k = this.size * s / sh.scale, f = this.dead ? this.st.t / this.st.dur : 0, z = (this.lift === undefined ? this.D.fly : this.lift) * s + Math.sin(this.time * 2.6) * 4 * s * (this.aim === null ? 1 : 0);
      g.save(); g.globalAlpha *= 0.5 * (1 - f); g.drawImage(this.set.shadow, sx - 15 * s, sy - 5 * s, 30 * s, 13 * s); g.globalAlpha *= 2; g.translate(sx, sy - z - f * 26 * s); const a = this.aim === null ? -Math.PI / 2 + Math.sin(this.time * 1.9) * 0.09 : this.aim; g.rotate(a); if (Math.cos(a) < -0.02) g.scale(1, -1); g.translate(q.dx * this.size * s, 0); g.drawImage(t.cv, 0, 0, t.fw, t.fh, t.b[0] * this.size * s, t.b[1] * this.size * s, t.fw * k, t.fh * k); g.restore();
    }
  }
  // แยกเงาร่าง: อัศวินของผู้เล่นเองย้อมสีเงา ใช้คำสั่งเดียวกัน
  class Shade {
    constructor(set, o) { const H = root.AldriaHeroes, q = Object.assign({ sin: 'หยิ่งผยอง', weapon: 'ดาบ' }, o.hero); this.set = set; this.gem = this.name = 'แยกเงาร่าง'; this.h0 = new H.Hero({ sin: q.sin, weapon: q.weapon }); if (q.worn && root.AldriaGear) root.AldriaGear.wear(this.h0, q.worn); this.h0.light = { color: '#5a1fd0', amount: 0.52 }; this.h0.lite = true; this.h0.trail = false; this.h = 124; this.r = 22; this.ls = {}; this.n = 0; this.gone = 0; this.dead = false; this.born = 0; this.base = 'idle'; this.D = { w: 26, h: 100, fly: 0 }; this.size = 1.2; this.color = set.color; this.h0.on('hit', e => this._emit('hit', { skill: 'melee', i: 0, n: 1, tip: e.tip })); this.h0.on('end', () => this._emit('end', { skill: 'melee' })); }
    on(e, f) { (this.ls[e] = this.ls[e] || []).push(f); return this; } _emit(e, x) { for (const f of this.ls[e] || []) f(x, this); } get busy() { return this.h0.busy; } face(a) { this.h0.face(a); return this; } status() { return this; } stop() { this.h0.play('ready'); return this; }
    play(c, o) { o = o || {}; const h = this.h0; if (c === 'born') { this.born = 0; this.dead = false; } else if (c === 'walk') { this.base = 'run'; h.play('run', { speed: 230 }); } else if (c === 'idle') { this.base = 'ready'; h.play('ready'); } else if (c === 'hurt') h.play('hurt'); else if (c === 'die') { this.dead = true; this.gone = 0; } else h.play('combo' + (1 + this.n++ % 3), { dur: (o.dur || 0.35) * 1.5 }); return this; }
    update(dt) { this.born += dt; this.h0.update(dt); if (this.dead && this.gone < 0.5 && (this.gone += dt) >= 0.5) this._emit('dead', {}); return this; }
    draw(g, sx, sy, s) { const k = Math.min(1, this.born / 0.4) * (this.dead ? Math.max(0, 1 - this.gone / 0.5) : 1), a = g.globalAlpha; if (this.dead || k < 1) Minion.prototype.poof.call(this, g, sx, sy, s, k); g.globalAlpha = a * 0.88 * k; this.h0.draw(g, sx, sy, s); g.globalAlpha = a; }
  }

  // ------------------------------------------------------------ ชุดของเจมหนึ่ง   o = { color: ชื่อบาปหรือ #สี, scale: พิกเซลจอต่อหน่วยโลก, hero }
  const SHEETS = new Map(), SHADOW = { cv: null };
  class Set1 {
    constructor(gem, o) { this.gem = gem; this.color = colorOf(o.color); this.scale = Math.max(0.6, Math.min(3, (o.scale || 1.5) * UNIT)); this.o = o; this.pens = new WeakMap(); this.D = DEFS[gem]; }
    pen(g) { let p = this.pens.get(g); if (!p) this.pens.set(g, p = new A.Pen(g)); g.lineJoin = g.lineCap = 'round'; p.halo = p.tint = null; p.base = null; p.marks = {}; return p; }
    get shadow() { if (!SHADOW.cv) { const c = make(128, 58), g = c.getContext('2d'); g.fillStyle = 'rgba(25,12,30,.32)'; g.beginPath(); g.ellipse(64, 29, 63, 28, 0, 0, 7); g.fill(); SHADOW.cv = c; } return SHADOW.cv; }
    sheets(D) { D = this.D || D; const id = D.name + this.color + this.scale.toFixed(2); let s = SHEETS.get(id); if (!s) { if (SHEETS.size > 40) SHEETS.delete(SHEETS.keys().next().value); SHEETS.set(id, s = new Sheets(D, this.color, this.scale)); } return s; }
    make(o) { o = o || {}; return this.gem === 'แยกเงาร่าง' ? new Shade(this, Object.assign({}, this.o, o)) : this.D.blade ? new Blade(this, this.D, o) : new Minion(this, this.D, o); }
    // อบล่วงหน้าทีละแผ่น จอไม่ค้าง
    async bake() { if (!this.D || typeof document === 'undefined') return this; const sh = this.sheets(); let t = performance.now(); for (const [a, s] of sh.atoms()) for (const v of [1, -1]) { sh.get(a, s, v, ''); if (performance.now() - t > 10) { await new Promise(r => setTimeout(r)); t = performance.now(); } } return this; }
    get pixels() { let n = 0; if (this.D) for (const x of this.sheets().c.values()) n += x.cv.width * x.cv.height; return n; }
  }
  const setOf = (gem, o) => { if (gem !== 'แยกเงาร่าง' && !DEFS[gem]) throw new Error('ไม่รู้จักมินเนียน ' + gem); return new Set1(gem, o || {}); };
  const load = (gem, o) => setOf(gem, o).bake();
  void STRIKE; void BLADE;
  M.GEMS = ['ไวเวิร์นคู่ใจ', 'เรียกวิญญาณ', 'ภูตตะเกียง', 'เรียกหมาป่า', 'เหยี่ยวโฉบล่า', 'แยกเงาร่าง', 'จันทร์พันดาบ', 'ดาบเวทลอย', 'สร้างหุ่นรบ', 'ปักคบเพลิง', 'หมาป่าเงา']; M.TRAPS = ['กับดักเถาวัลย์', 'กับดักระเบิด', 'กับดักน้ำแข็ง'];
  Object.assign(M, { load, set: setOf, Minion, SINS, colorOf });
})(typeof self !== 'undefined' ? self : globalThis);
