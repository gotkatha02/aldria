// scenes.js — AldriaScenes.play(ชื่อฉาก, ตัวเลือก)   ดูวิธีใช้ใน ../README.md
// เวลา จังหวะ และเหตุการณ์อยู่ใน update() ไม่แตะ DOM   มีแค่ draw() ที่ต้องมี canvas
(function (root) {
  const A = root.AldriaScenes = root.AldriaScenes || {}, U = A.U, { LINE, PAPER, SIN, cl, lerp, span, ease, out, pop, alpha, text, wrap, title, shard, glow, ring, star, spark, speed } = U, PI = Math.PI;
  const calm = () => { try { return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  // ---------- ฉากพื้นฐาน: เดินเวลา จังหวะ ข้าม จบ
  class Scene {
    constructor(id, o) { this.id = id; this.o = o; this.t = 0; this.dt = 0; this.active = true; this.still = o.reduced === undefined ? calm() : !!o.reduced; this.cues = []; this.shut = 0; }
    cue(at, f) { this.cues.push([at, f]); return this; }
    ready() { this.cues.sort((a, b) => a[0] - b[0]); this.ci = 0; return this; }
    sound(name, x) { if (this.o.onSound) this.o.onSound(name, { x: x || 0 }); }
    update(dt) { if (!this.active) return this; this.dt = dt; this.t += dt; while (this.ci < this.cues.length && this.cues[this.ci][0] <= this.t) this.cues[this.ci++][1](this); this.step(dt); if (this.active && this.t >= this.dur) this.finish(false); return this; }
    step() {}
    // เรียกทุกเฟรมแทนการวาดเกมขณะ active
    frame(dt) { this.update(dt); if (this.active) this.draw(); return this.active; }
    skip() { if (this.active) this.finish(true); return this; }
    // แตะจอหรือกดปุ่ม (x, y หน่วย CSS เทียบมุมซ้ายบนของ canvas)
    tap() { if (this.t > 0.25) this.skip(); return this; }
    key(code) { if (code === 'Escape') this.skip(); else if (code === 'Enter' || code === 'Space') this.tap(-1, -1); return this; }
    finish(skipped) { if (!this.active) return; this.active = false; this.close(); if (this.o.onEnd) this.o.onEnd({ id: this.id, skipped }); }
    close() {}
    // หน่วยของตัวหนังสือ: จอมือถือแนวนอนสูง 390 = 1  ไม่เล็กกว่านั้น
    get u() { const s = this.stage; return (s.h > s.w ? cl(s.w / 420, 0.8, 2) : cl(Math.min(s.h / 390, s.w / 700), 0.72, 2)) * s.d; }
    ui(fn) { const g = this.o.ctx; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; fn(g, g.canvas.width, g.canvas.height, this.u); g.restore(); }
    skipHint(g, W, H, u, s) { const a = 0.85 * span(this.t, 0.35, 0.8); alpha(g, a, () => text(g, s, W - 16 * u, H - 11 * u, 14 * u, { w: 500, align: 'right', edge: 3.4 * u })); }
    bars(g, W, H, k) { if (k <= 0) return; const b = H * 0.075 * ease(k); g.fillStyle = '#150c18'; g.fillRect(0, 0, W, b); g.fillRect(0, H - b, W, b); }
  }

  // ---------- ฉากบอส: ใช้กล้องและตัวละครของเกม
  class Fight extends Scene {
    constructor(id, name, o) {
      super(id, o); this.name = name; this.hero = o.hero; this.mob = o.mob; this.no = A.BOSS_NO[name]; this.color = SIN[this.no]; this.text = A.TEXT.boss[name] || {};
      const m = o.map && o.map.monsters.find(q => q.name === name), h = o.map && o.map.spawn; this.M = o.mobAt || (m ? { x: m.x, y: m.y } : { x: 0, y: 0 }); this.H = o.heroAt || (h ? { x: h.x, y: h.y } : { x: this.M.x - 500, y: this.M.y + 400 });
      this.toHero = Math.atan2(this.H.y - this.M.y, this.H.x - this.M.x); this.off = { x: 0, y: 0, z: 0 }; if (o.ctx) { this.stage = new A.Stage(o); const f = this.stage.fog; if (f && f.update) { f.update(this.M.x, this.M.y, 32); } }
      if (this.stage && !this.stage.own) { const c = this.stage.R.cam; if (c.set) this.from = { x: c.x, y: c.y, z: 1 }; }
    }
    home() { return { x: this.H.x, y: this.H.y * 0.5 - 30, z: 1 }; }
    // กรอบภาพที่เห็นบอสทั้งตัว เว้นข้างซ้าย (จอตั้ง: ข้างล่าง) ให้ชื่อ
    framed() { const v = this.stage ? this.stage.view : { w: 1250, h: 577 }, tall = v.h > v.w, h = this.mob.h, z = cl(Math.min((tall ? 0.4 : 0.57) * v.h / (h * ((this.D && this.D.room) || 1)), (tall ? 0.8 : 0.42) * v.w / (this.mob.r * 2)), 1, 2.1), y = this.M.y * 0.5 - h * 0.58 * ((this.D && this.D.room) || 1); return tall ? { x: this.M.x, y: y + v.h / z * 0.12, z } : { x: this.M.x - v.w / z * ((this.D && this.D.side) || 0.19), y, z }; }
    marks() { const m = this.mob, q = m.set.pen ? this.mk || {} : {}, f = m.flip * m.size, z = this.off.z || 0, p = n => q[n] && [q[n][0] * f, q[n][1] * m.size - z]; return { h: m.h, r: m.r, mouth: p('mouth') || [m.flip * m.r * 0.4, -m.h * 0.7 - z], top: p('top') || [0, -m.h - z], off: [this.off.x, this.off.y * 0.5] }; }
    pen(g) { return new root.AldriaMobs.Pen(g); }
    actors() { const L = (this.o.actors || []).slice(); if (this.hero) L.push({ hero: this.hero, x: this.H.x, y: this.H.y }); L.push({ mob: { draw: (g, x, y, k) => this.paint(g, x, y, k) }, x: this.M.x + this.off.x, y: this.M.y + this.off.y, z: this.off.z, a: this.hidden ? 0 : 1 }); return L; }
    paint(g, x, y, k) {                                            // ตัวบอส และเงาดำที่จางออก (shade)
      const m = this.mob, n = this.dark || 0; const plain = () => { m.draw(g, x, y, k); this.mk = Object.assign({}, m.set.pens && m.set.pens.get(g) ? m.set.pens.get(g).marks : {}); };
      if (n <= 0.02) return plain(); const w = Math.ceil(m.r * 6.4 * k), h = Math.ceil(m.h * 1.6 * k), c = this.sil || (this.sil = document.createElement('canvas')); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, w, h); m.draw(q, w / 2, h * 0.88, k); const pn = m.set.pens && m.set.pens.get(q); this.mk = Object.assign({}, pn ? pn.marks : {}); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = n; q.fillStyle = (this.D && this.D.ink) || '#1b1026'; q.fillRect(0, 0, w, h); g.drawImage(c, x - w / 2, y - h * 0.88);
    }
    shake() { if (this.still) return [0, 0]; let a = 0; for (const [at, k] of this.hits || []) { const u = this.t - at; if (u > 0 && u < 0.45) a += k * (1 - u / 0.45) ** 2; } return [a * Math.sin(this.t * 83), a * Math.cos(this.t * 67) * 0.7]; }
    draw() {
      const s = this.stage, g = this.o.ctx; s.begin(); const c = this.cam(), [a, b] = this.shake(); s.ground({ x: c.x + a, y: c.y + b, z: c.z }, this.focus(), this.dt);
      const m = this.marks(), fx = f => f && s.at(this.M.x + this.off.x, this.M.y + this.off.y, q => f(this.pen(q), m));
      fx(this.back && ((p, m) => this.back(p, m))); s.actors(this.actors()); fx(this.front && ((p, m) => this.front(p, m))); this.over(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    }
    close() { const { mob: m, hero: h } = this; if (m && !m.dead) { m.stop(); m.face(this.toHero); } if (h && h.clip && h.clip.name !== 'ready') h.play('ready'); if (h) h.face(this.toHero + PI); if (this.stage && !this.stage.own) { const c = this.stage.R.cam, e = this.home(); c.x = e.x; c.y = e.y; } }
  }

  class Intro extends Fight {
    constructor(id, name, o) {
      super(id, name, o); const D = this.D = A.BOSS[name]; this.first = o.first !== false; this.dur = this.first ? D.dur : 1; this.hits = this.first ? D.hits : []; if (this.hero) { this.hero.face(this.toHero + PI); this.hero.play('ready'); } this.mob.face(this.toHero); this.mob.play('idle');
      if (this.first) { for (const [at, f] of D.cues) this.cue(at, f); for (const [at, n] of D.sound) this.cue(at, s => s.sound(n)); } else this.cue(0, s => s.sound('boss_d' + s.no)); this.pose(); this.ready();
    }
    pose() { const D = this.D, t = this.t; if (!this.first) return; const p = D.move && !(this.still && D.move && /หมูป่า|คางคก/.test(this.name)) ? D.move(t) : { x: 0, y: 0, z: 0 }; this.off = p; this.dark = D.shade ? D.shade(t) : 0; this.hidden = !!(D.hide && !this.still && D.hide(t)); }
    step(dt) { this.pose(); this.mob.face(this.away ? 0.6 : this.toHero); this.mob.update(dt); if (this.hero) this.hero.update(dt); }
    // ค่าความใกล้บอส 0 = ที่ผู้เล่น 1 = ที่บอส
    near() { const t = this.t, T = this.dur; if (!this.first) return this.still ? (t > 0.08 && t < T - 0.1 ? 1 : 0) : Math.min(ease(span(t, 0, 0.24)), ease(span(T - t, 0, 0.24))); return this.still ? (t > 0.25 && t < T - 0.35 ? 1 : 0) : Math.min(ease(span(t, 0.05, 0.85)), ease(span(T - t, 0.02, 0.68))); }
    cam() { const k = this.near(), a = this.t < 1 && this.from ? this.from : this.home(), b = this.framed(), push = this.still || !this.first ? 1 : 1 + 0.05 * span(this.t, 0.8, this.dur - 0.7) * k; return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(1, b.z, k) * push }; }
    focus() { return this.near() > 0.5 ? this.M : this.H; }
    back(p, m) { if (this.first && this.D.back) this.D.back(p, this, this.t, m); }
    front(p, m) { if (this.first && this.D.front) this.D.front(p, this, this.t, m); }
    extra(name, x, y, a, k) { const m = (this.ex = this.ex || {})[name] || (this.ex[name] = this.mob.set.make(name)); if (!m.up) { m.up = true; m.D = Object.assign({}, m.D, { shade: 0.001 }); } m.face(a); if (m.at !== this.t) { m.update(this.dt); m.at = this.t; } const g = this.stage.g; g.save(); m.draw(g, x, y + (m.D.fly || 0) * m.size * k, k); g.restore(); }
    over() {
      this.ui((g, W, H, u) => {
        const T = this.dur, t = this.t, at = this.first ? this.D.name : 0.05, gone = this.still ? (t > T - 0.35 ? 1 : 0) : span(t, T - (this.first ? 0.75 : 0.22), T - (this.first ? 0.45 : 0.05)), q = t - at, tall = H > W;
        if (this.first && !this.still && this.hits.length) { const b = this.hits.reduce((a, h) => h[1] > a[1] ? h : a), k = t - b[0]; if (b[1] > 6 && k > 0) { alpha(g, 0.55 * (1 - span(k, 0, 0.14)), () => { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); }); speed(g, W, H, t, 0.8 * (1 - span(k, 0.05, 0.5)), PAPER); } }
        this.bars(g, W, H, this.near());
        if (q > 0 && gone < 1) alpha(g, 1 - gone, () => {
          const px = (tall ? 34 : 42) * u, max = tall ? W * 0.86 : W * 0.47, x = tall ? W / 2 : W * 0.055, y = tall ? H * 0.8 : H * 0.6, al = tall ? 'center' : 'left', fast = !this.first || this.still, L = this.D.letter;
          const b = title(g, this.text.split || this.name, x, y, px, max, { c: this.color, align: al, each: (i, n) => fast ? { a: cl(q / 0.12) } : L(q, i, n), mark: this.D.mark }); const e = span(q, fast ? 0.05 : this.D.sub || 0.55, fast ? 0.2 : (this.D.sub || 0.55) + 0.3);
          // แถบหมึกใต้ชื่อ ลากจากซ้ายไปขวา แล้วฉายาขึ้น
          if (e <= 0.02) return; const ly = y + px * 0.42, lw = Math.min(b.width, max) * ease(e), x0 = tall ? W / 2 - lw / 2 : x; g.beginPath(); g.moveTo(x0, ly); g.quadraticCurveTo(x0 + lw * 0.5, ly - 5 * u, x0 + lw, ly + 1.5 * u); g.lineTo(x0 + lw * 0.96, ly + 5 * u); g.quadraticCurveTo(x0 + lw * 0.5, ly + 1 * u, x0, ly + 4 * u); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 5 * u; g.strokeStyle = LINE; g.stroke(); g.fillStyle = this.color; g.fill();
          if (this.text.epithet) alpha(g, span(e, 0.4, 1), () => { g.font = `500 ${20 * u}px ${U.FONT}`; wrap(g, this.text.epithet, max).forEach((l, i) => text(g, l, x, y + px * 0.42 + (30 + i * 27) * u, 20 * u, { w: 500, align: al })); });
        });
        if (this.first) alpha(g, 1 - span(t, T - 0.7, T - 0.4), () => this.skipHint(g, W, H, u, A.TEXT.ui.tap));
      });
    }
  }

  // ---------- บอสตาย: ช้าแวบหนึ่ง เสี้ยวดาวหลุดลอยเข้าหาอัศวิน
  class Death extends Fight {
    constructor(id, name, o) { super(id, name, o); this.dur = 4.6; this.hits = [[0.02, 12], [3.02, 6]]; this.cue(0, s => { s.mob.play('die', { dur: 1.5 }); s.sound('boss_die'); if (s.hero) s.hero.face(s.toHero + PI); }).cue(1.25, s => s.sound('drop_legend')).cue(3, s => { s.sound('awaken'); if (s.hero) s.hero.play('cast', { dur: 0.7 }); }); this.mob.face(this.toHero); this.ready(); }
    // เวลาของตัวละครช้าลงช่วงแรก
    get rate() { const t = this.t; return t < 0.1 ? 0 : t < 1 ? 0.3 : 1; }
    step(dt) { const d = dt * this.rate; if (d <= 0) return; this.mob.update(d); if (this.hero) this.hero.update(d); }
    path() { const t = this.t, h = this.mob.h, a = [this.M.x, this.M.y * 0.5 - h * 0.5], b = [a[0], a[1] - h * 0.62], c = [this.H.x, this.H.y * 0.5 - 62], r = out(span(t, 0.95, 1.6)), k = span(t, 1.95, 3), f = k * k * (2.2 - 1.2 * k); return { x: lerp(b[0], c[0], f), y: lerp(lerp(a[1], b[1], r), c[1], f) - Math.sin(f * PI) * 150, s: 0, k, r }; }
    cam() { const t = this.t, b = this.framed(), a = this.home(), near = { x: a.x, y: a.y, z: Math.min(1.45, b.z) }, far = { x: this.M.x, y: b.y, z: b.z }, st = this.from || a; if (this.still) return t < 0.05 ? st : t < 2.4 ? far : t < this.dur - 0.3 ? near : a; const i = ease(span(t, 0, 0.42)), k = ease(span(t, 2, 2.95)), e = ease(span(t, this.dur - 0.6, this.dur - 0.02)), mix = (p, q, u) => ({ x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u), z: lerp(p.z, q.z, u) }); return mix(mix(mix(st, far, i), near, k), a, e); }
    focus() { return this.t < (this.still ? 2.4 : 2.5) ? this.M : this.H; }
    over() {
      const s = this.stage, t = this.t, q = this.path(), X = q.x, Y = q.y; if (t > 0.95 && t < 3.02) s.at(X, Y * 2, g => { const p = this.pen(g), z = 1.5 * pop(q.r) * (1 - 0.45 * span(q.k, 0.75, 1)); glow(g, 0, 0, 170 * z, '#a98bea', 0.85); glow(g, 0, 0, 60 * z, '#f4eeff', 0.35); if (q.k <= 0) for (let i = 0; i < 8; i++) { const a = i / 8 * U.TAU + t * 0.7, r = 78 + 12 * Math.sin(t * 5 + i * 2); alpha(g, 0.8 * q.r, () => p.poly([[Math.cos(a - 0.07) * 50, Math.sin(a - 0.07) * 50], [Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35], [Math.cos(a + 0.07) * 50, Math.sin(a + 0.07) * 50]], '#e6dbff', 0)); } shard(p, 0, 4, 1.7 * z, 0.25 * Math.sin(t * 3) + q.k * 6.28); });
      if (q.k > 0 && t < 3.3) for (let i = 1; i < 11; i++) { const was = this.t; this.t = was - i * 0.045; const o = this.path(), ok = this.t > 1.95 && o.k < 1; this.t = was; if (ok) s.at(o.x, o.y * 2, g => alpha(g, 1 - i / 11, () => spark(this.pen(g), 6 * Math.sin(i * 5), 6 * Math.cos(i * 7), 17 - i, i % 2 ? '#cdb8ff' : '#fff6dc'))); }
      if (t > 3) s.at(this.H.x, this.H.y, g => { const p = this.pen(g); ring(p, 0, 0, 230, span(t, 3, 3.6), '#c9b2ff', 13); glow(g, 0, -60, 190, '#a98bea', 0.9 * (1 - span(t, 3, 4))); for (let i = 0; i < 10; i++) { const a = i / 10 * U.TAU, k = span(t, 3, 3.75), r = 50 + 130 * out(k); alpha(g, 1.4 * (1 - k), () => star(p, Math.cos(a) * r, -62 + Math.sin(a) * r * 0.8, 11, i % 2 ? '#ffe9a5' : '#c9b2ff', 3.4, k * 3)); } });
      this.ui((g, W, H, u) => { const T = this.dur; this.bars(g, W, H, Math.min(span(t, 0, 0.25), span(T - t, 0.05, 0.5))); if (!this.still) alpha(g, 0.8 * (1 - span(t, 0, 0.16)), () => { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); }); const a = Math.min(span(t, 3.15, 3.4), span(T - t, 0.1, 0.4)); if (a > 0) alpha(g, a, () => { g.font = `600 ${27 * u}px ${U.FONT}`; const y = H * 0.76, L = wrap(g, this.text.shard || '', W * 0.86); L.forEach((l, i) => text(g, l, W / 2, y + i * 34 * u, 27 * u, { c: '#dccbff', align: 'center' })); if (this.o.count) text(g, `${this.o.count} ${A.TEXT.ui.of}`, W / 2, y + (L.length * 34 - 6) * u, 18 * u, { w: 500, align: 'center' }); }); alpha(g, 1 - span(t, 2.9, 3.1), () => this.skipHint(g, W, H, u, A.TEXT.ui.tap)); });
    }
    close() { const m = this.mob; if (m && m.st && m.st.clip !== 'die') m.play('die', { dur: 0.01 }); if (m) m.update(9); super.close(); }
  }

  // ชื่อฉาก: boss:<ชื่อบอส>  dead:<ชื่อบอส>  gate:<1-7>  story:open  story:end
  function play(id, o) {
    o = Object.assign({}, o); const i = id.indexOf(':'), k = id.slice(0, i), n = id.slice(i + 1); let s; if ((k === 'boss' || k === 'dead') && !A.BOSS[n]) throw new Error('ไม่รู้จักบอส ' + n); if ((k === 'boss' || k === 'dead') && !o.mob) throw new Error('ฉาก ' + id + ' ต้องมี mob');
    if (k === 'boss') s = new Intro(id, n, o); else if (k === 'dead') s = new Death(id, n, o); else if (k === 'gate' && A.GATE[n]) s = new A.Gate(id, +n, o); else if (k === 'story' && A.STORY[n]) s = new A.Story(id, n, o); else throw new Error('ไม่รู้จักฉาก ' + id); return s;
  }
  const list = () => [...Object.keys(A.BOSS).flatMap(n => ['boss:' + n, 'dead:' + n]), ...Object.keys(A.GATE).map(n => 'gate:' + n), ...Object.keys(A.STORY).map(n => 'story:' + n)];
  Object.assign(A, { Scene, Fight, Intro, Death, play, list });
})(typeof self !== 'undefined' ? self : globalThis);
