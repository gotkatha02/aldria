// foefx.js — ตัวจัดการ: รับคำสั่งจากเกมหรือหน้าทดลอง เก็บเวลา แล้ววาดเป็น 3 ชั้น
//   const fx = AldriaFoeFx.create();
//   const w = fx.warn({ shape: 'cone', x, y, angle, len, half, dur: 1.2, element: 'ไฟ', lethal: false }); w.cancel();
//   fx.hit({ kind: 'quake', x, y, r, el }); const h = fx.hazard({ kind: 'poison', x, y, r, dur: 8 }); h.end();
//   fx.shot({ x, y, z, angle, v, el }); fx.mod(mob, 'ลาวา'); fx.play({ key: 'slam', ... });
//   fx.update(dt); fx.ground(g, ox, oy, s); fx.actors() ส่งเข้าตัวเรียงหน้าหลังของแมพ; fx.top(g, ox, oy, s);     จอ = x*s + ox, (y*0.5 − z)*s + oy
(function (root) {
  const A = root.AldriaFoeFx, { TAU, TILT, PI, INK, HOT, CREAM, cl, out, io, span, rnd, rgba, seg, two, dot, oval, path, at, put, fade, flame, icon, onFloor, scaleTo } = A.K, { flatly, smoke } = A.art, { cos, sin, min, max, abs, hypot, floor, atan2 } = Math;
  const AREA = { 'วงเล็ก': 1, 'วงกลาง': 1, 'วงใหญ่': 1, 'วง': 1, 'เส้น': 1, 'เส้นยาว': 1, 'กรวย': 1, 'พัด': 1, 'กากบาท': 1, 'ทั้งห้อง': 1, 'เป้าเดียว': 1 };
  let SEED = 1;

  // เติมค่าที่ขาดของวงเตือน  รับชื่อรูปเป็นไทยจากช่อง area ก็ได้
  function norm(q) {
    let o = q; if (!/^(circle|ring|line|cone|fan|cross|room|song|spot)$/.test(q.shape)) { const a = A.area(AREA[q.shape] || q.shape ? q.shape : q.area, q); o = Object.assign({}, a, q, { shape: a.shape || 'circle' }); } else o = Object.assign({}, q);
    if (o.angle === undefined) o.angle = o.ang || 0; if (o.shape === 'cone') { o.len = o.len || o.r || 460; if (o.half === undefined) o.half = 0.75; if (q.r && !q.len) o.len = q.r; } if (o.shape === 'line' || o.shape === 'cross' || o.shape === 'fan') { o.len = o.len || o.r || 480; o.wid = o.wid || 80; }
    if (o.shape === 'fan') { o.n = o.n || 5; o.spread = o.spread || 0.2; o.wid = min(o.wid, 40); } if (o.shape === 'ring') o.r0 = o.r0 || o.r * 0.5; o.r = o.r || 120; o.seed = o.seed || SEED++; o.t = o.t || 0; o.dur = o.dur || o.tele || 1; o.element = o.element || o.el; o.el = o.element; return o;
  }
  // กรวยที่เสาบังได้: เส้นทางตามรัศมี [cos, sin, ระยะ, ตำแหน่งในกรวย −1..1]
  function rays(q, reach, n) { const P = []; n = n || 56; for (let i = 0; i <= n; i++) { const m = i / n * 2 - 1, a = q.angle + q.half * m, c = cos(a), s = sin(a); P.push([c, s, reach ? reach(q.x, q.y, q.x + c * q.len, q.y + s * q.len) : q.len, m]); } return P; }
  // กล่องคร่าวๆ ไว้ข้ามของนอกจอ
  const wide = q => q.shape === 'room' ? 1e9 : q.shape === 'line' || q.shape === 'cone' || q.shape === 'fan' || q.shape === 'cross' ? q.len + 60 : (q.r || 80) + 60;

  class Fx {
    constructor(o) { o = o || {}; this.calm = !!o.calm; this.detail = o.detail === undefined ? 2 : o.detail; this.sound = o.sound || null; this.reach = o.reach || null; this.clear(); }
    clear() { this.t = 0; this.W = []; this.H = []; this.Z = []; this.S = []; this.B = []; this.G = []; this.N = []; this.F = []; this.Q = []; this.M = new Map(); this.feed = null; this.sorted = false; return this; }
    get busy() { return !!(this.W.length || this.H.length || this.Z.length || this.S.length || this.B.length || this.N.length || this.F.length || this.Q.length); }

    // ---------- คำสั่ง
    warn(spec) {
      const q = norm(spec), L = []; if (q.shape === 'line' && q.n > 1) for (let i = 0; i < q.n; i++) L.push(Object.assign({}, q, { n: 1, angle: q.angle + (i - (q.n - 1) / 2) * (q.spread || 0.34), seed: q.seed + i })); else L.push(q);
      for (const w of L) { if (w.breath && !w.poly) w.poly = rays(w, this.reach); w.k = 0; w.left = w.dur; this.W.push(w); } if (this.sound && !q.harmless) this.sound(q.lethal ? 'lethal_warn' : q.boss ? 'warn_boss' : 'warn', { x: q.x, y: q.y, dur: q.dur });
      return { q: L[0], cancel: () => { this.W = this.W.filter(w => !L.includes(w)); }, get done() { return L[0].k >= 1; } };
    }
    hit(h) { const D = A.HIT[h.kind]; if (!D) return null; const q = Object.assign({ seed: SEED++, angle: 0, half: 0.75, r: 90, len: 300, wid: 80, n: h.kind === 'claw' ? 3 : 1 }, h); q.el = q.el || q.element; q.t = 0; q.life = h.life || D.life; this.H.push(q); if (this.H.length > 90) this.H.shift(); return q; }
    hazard(z) { const q = Object.assign({ kind: 'poison', r: 120, dur: 5, seed: SEED++ }, z); q.t = z.t || 0; this.Z.push(q); return { q, end: () => { q.dur = min(q.dur, q.t + 0.4); }, cancel: () => { this.Z = this.Z.filter(a => a !== q); } }; }
    shot(q) { const s = Object.assign({ z: 40, r: 14, life: 1.6, v: 400, t: 0 }, q); s.el = s.el || s.element; if (s.vx === undefined) { s.vx = cos(s.angle || 0) * s.v; s.vy = sin(s.angle || 0) * s.v; } this.S.push(s); return { q: s, hit: () => this._pop(s), cancel: () => { this.S = this.S.filter(a => a !== s); } }; }
    mod(mob, name) { const k = A.mods.key(name); if (!k) return null; let L = this.M.get(mob); if (!L) this.M.set(mob, L = []); if (!L.includes(k)) L.push(k); return { off: () => { const i = L.indexOf(k); if (i >= 0) L.splice(i, 1); if (!L.length) this.M.delete(mob); } }; }
    breath(b) { const q = Object.assign({ half: 1.05, len: 1500, dur: 2, t: 0 }, b); q.poly = b.poly || rays(q, this.reach); this.B.push(q); return q; }
    safe(list, dur) { const q = { list, dur: dur || 3, t: 0 }; this.F.push(q); return { off: () => { this.F = this.F.filter(a => a !== q); } }; }
    song(q) { const s = Object.assign({ r: 90, h: 100, dur: 3, t: 0, seed: SEED++ }, q); this.N.push(s); return s; }
    strings(q) { const s = Object.assign({ t: 0, dur: 8, h: 120, str: 1 }, q); this.N.push(s); return s; }
    later(s, fn) { this.Q.push([this.t + s, fn]); }
    // เล่นทั้งท่าตามบทใน moves.js   คืนเวลารวมโดยประมาณ
    play(c) { const E = A.plan(c); let end = 0; for (const e of E) { end = max(end, e.t + (e.q.dur || e.q.life || 1)); const go = () => this._do(e); e.t > 0 ? this.later(e.t, go) : go(); } return end; }
    _do(e) { const q = Object.assign({}, e.q); if (e.do === 'warn') this.warn(q); else if (e.do === 'hit') this.hit(q); else if (e.do === 'hazard') this.hazard(q); else if (e.do === 'shot') this.shot(q); else if (e.do === 'breath') this.breath(q); else if (e.do === 'safe') this.safe(q.list, q.dur); else if (e.do === 'song') this.song(q); else if (e.do === 'strings') this.strings(q); }
    // วงเต็มแล้ว = โดน
    land(q) {
      if (!q.harmless && !/^(room|fan|spot)$/.test(q.shape) && (q.hit || q.leave)) this.hit({ kind: 'flash', q: Object.assign({}, q), x: q.x, y: q.y, r: q.r, len: q.len });
      const h = q.hit; if (h && h.kind) this.hit(Object.assign({ x: q.x, y: q.y, r: q.r, r0: q.r0, angle: q.angle, half: q.half, len: q.len, wid: q.wid, spread: q.spread, el: q.el, seed: q.seed, flashed: !q.harmless, pool: !!q.leave || q.pool, z: q.from && q.from.z }, h, h.kind === 'glass' && q.shape !== 'circle' ? { r: 0 } : null, h.kind === 'starfall' ? { safe: q.safe } : null, h.kind === 'muzzle' ? { x: q.x + cos(q.angle) * (q.r0 || 0), y: q.y + sin(q.angle) * (q.r0 || 0) } : null));
      if (q.leave) this.hazard({ kind: q.leave.kind, x: q.x, y: q.y, r: q.leave.r || q.r, dur: q.leave.dur }); if (q.then) q.then(q);
    }
    _pop(s) { this.S = this.S.filter(a => a !== s); const e = s.end; this.hit(e ? Object.assign({ x: s.x, y: s.y, el: s.el }, e) : { kind: s.kind === 'wave' ? 'splash' : 'pop', x: s.x, y: s.y, z: s.z, r: s.kind === 'wave' ? 60 : s.r * 1.5, el: s.kind === 'bullet' ? 'กายภาพ' : s.el }); }
    update(dt) {
      this.t += dt; if (this.Q.length) { const go = this.Q.filter(q => q[0] <= this.t); if (go.length) { this.Q = this.Q.filter(q => q[0] > this.t); for (const q of go) q[1](); } }
      for (const w of this.W) { w.t += dt; w.k = cl(w.t / w.dur, 0, 1); w.left = w.dur - w.t; } const full = this.W.filter(w => w.t >= w.dur); if (full.length) { this.W = this.W.filter(w => w.t < w.dur); for (const w of full) this.land(w); }
      for (const h of this.H) h.t += dt; this.H = this.H.filter(h => h.t < h.life); for (const z of this.Z) z.t += dt; this.Z = this.Z.filter(z => z.t < z.dur);
      for (const s of this.S) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; } for (const s of this.S.filter(s => s.t >= s.life)) this._pop(s);
      for (const L of ['B', 'N', 'F']) { for (const b of this[L]) b.t += dt; this[L] = this[L].filter(b => b.t < b.dur); }
      return this;
    }

    // ---------- วาด
    _o(ox, oy, s, g) { const c = g.canvas, w = (this.width || (c && c.width) || 1280) / s, h = (this.height || (c && c.height) || 720) / s, X = -ox / s, Y = -oy / s; return { t: this.t, calm: this.calm, detail: this.detail, view: { x0: X, y0: Y, x1: X + w, y1: Y + h } }; }
    _see(L, V, r) { return L.filter(q => { const R = r(q); return q.x + R > V.x0 && q.x - R < V.x1 && q.y * TILT + R * 0.6 > V.y0 - 40 && q.y * TILT - R * 0.6 - 260 < V.y1; }); }
    _lists(o) { const F = this.feed || {}, V = o.view, j = (a, b) => b && b.length ? a.concat(b) : a; return { W: this._see(j(this.W, F.warns), V, wide), H: this._see(this.H, V, q => max(q.r || 0, q.len || 0) + 80), Z: this._see(j(this.Z, F.haz), V, q => q.r + 60), S: this._see(j(this.S, F.shots), V, () => 60), B: j(this.B, F.breaths), N: j(this.N, F.songs), F: F.safe && F.safe.length ? this.F.concat([{ list: F.safe }]) : this.F }; }
    ground(g, ox, oy, s) {
      scaleTo(s); const o = this._o(ox, oy, s, g), L = this.now = this._lists(o); this.view = o; g.save(); g.setTransform(s, 0, 0, s, ox, oy); g.lineJoin = g.lineCap = 'round';
      for (const [m, K] of this.M) if (m.x !== undefined && !m.gone) { g.save(); g.translate(m.x, m.y * TILT); A.mods.draw(g, K, this.look(m), 'floor', o); g.restore(); }
      A.haz.ground(g, L.Z, o); for (const n of L.N) if (!n.str) songGround(g, n, o);
      A.W.warns(g, L.W, o); for (const f of L.F) for (const q of f.list) A.W.safe(g, q, o);
      for (const w of L.W) { const O = w.omen && w.k < 1 && A.OMEN[w.omen]; if (O && O.ground) O.ground(g, w, o); }
      for (const h of L.H) { const D = A.HIT[h.kind]; if (D.ground) D.ground(g, h, h.t / h.life, o); }
      for (const b of L.B) A.haz.breathGround(g, b, o); for (const q of L.S) if (q.kind !== 'wave') A.shotfx.shadow(g, q); g.restore();
    }
    // ของตั้งพื้นและลูกยิง ให้แมพเรียงหน้าหลังกับตัวละครและกำแพง   draw(g, sx, sy, s) จอของจุดบนพื้น
    actors() {
      const o = this.view || (this.view = { t: this.t, calm: this.calm, detail: this.detail, view: { x0: -1e5, y0: -1e5, x1: 1e5, y1: 1e5 } }); this.now = this._lists(o); const L = this._things(o), R = []; for (const t of L) R.push({ x: t.x, y: t.y, w: t.w, h: t.h, draw: (g, x, y, s) => { g.save(); g.setTransform(s, 0, 0, s, x, y); g.lineJoin = g.lineCap = 'round'; t.draw(g); g.restore(); } });
      for (const q of this.now.S) R.push({ x: q.x, y: q.y, w: 120, h: 70, z: q.z || 0, draw: (g, x, y, s) => { g.save(); g.setTransform(s, 0, 0, s, x, y); A.shotfx.one(g, q, 0, 0); g.restore(); } }); this.sorted = true; return R;
    }
    _things(o) { const L = [], N = this.now; A.haz.things(L, N.Z, o); for (const h of N.H) { const D = A.HIT[h.kind]; if (D.things) D.things(L, h, h.t / h.life, o); } for (const w of N.W) { const O = w.omen && w.k < 1 && A.OMEN[w.omen]; if (O && O.things) O.things(L, w, o); } return L; }
    top(g, ox, oy, s) {
      if (!this.now) return; const o = this.view = this._o(ox, oy, s, g), L = this.now; g.save(); g.setTransform(s, 0, 0, s, ox, oy); g.lineJoin = g.lineCap = 'round';
      if (!this.sorted) { for (const t of this._things(o).sort((a, b) => a.y - b.y)) { g.save(); g.translate(t.x, t.y * TILT); t.draw(g); g.restore(); } for (const q of L.S) A.shotfx.one(g, q, q.x, q.y * TILT); }
      A.haz.top(g, L.Z, o); for (const w of L.W) { const O = w.omen && w.k < 1 && A.OMEN[w.omen]; if (O && O.top) O.top(g, w, o); }
      for (const h of L.H) { const D = A.HIT[h.kind]; if (D.top) D.top(g, h, h.t / h.life, o); } for (const b of L.B) A.haz.breathTop(g, b, o);
      for (const n of L.N) n.str ? stringsTop(g, n, o) : songTop(g, n, o); for (const f of L.F) for (const q of f.list) A.W.safeTop(g, q, o);
      for (const [m, K] of this.M) if (m.x !== undefined && !m.gone) { g.save(); g.translate(m.x, m.y * TILT); A.mods.draw(g, K, this.look(m), 'top', o); g.restore(); } g.restore(); this.sorted = false;
    }
    // ม็อดบนตัวมอน: เกมเรียกก่อนและหลังวาดตัวมอน  (sx, sy) = จอของเท้า
    look(m) { return m.look && typeof m.look === 'object' ? m.look : { r: m.r || 34, h: m.h || 105, t: this.t, seed: m.seed || 1, face: m.face === -1 ? -1 : 1, up: m.up, hp: m.hp, stack: m.stack, sing: m.sing, guard: m.guard, pull: m.pull }; }
    modBack(g, m, sx, sy, s) { this._mod(g, m, sx, sy, s, 'back'); }
    modFront(g, m, sx, sy, s) { this._mod(g, m, sx, sy, s, 'front'); }
    _mod(g, m, sx, sy, s, layer) { const K = this.M.get(m); if (!K) return; g.save(); g.setTransform(s, 0, 0, s, sx, sy); g.lineJoin = g.lineCap = 'round'; A.mods.draw(g, K, this.look(m), layer, this.view || { t: this.t, calm: this.calm, detail: this.detail }); g.restore(); }
  }

  // เพลงเสน่ห์: คลื่นเสียงบีบเข้าหาตัวร้อง ลูกศรชี้ทางที่ถูกดึง และริบบิ้นโน้ตไปถึงเป้า
  function songGround(g, n, o) { A.W.warns(g, [{ shape: 'circle', x: n.x, y: n.y, r: n.r, k: 0.55 + 0.35 * sin(n.t * 7), left: 1, t: n.t, seed: 1, status: 'หัวใจ' }], o); const a = min(1, n.t * 3) * min(1, (n.dur - n.t) * 3), R = n.reach || 620; flatly(g, () => fade(g, a, () => { for (let i = 0; i < 5; i++) { const q = ((o.calm ? 0.1 : n.t * 0.6) + i / 5) % 1, r = R * (1 - q) + n.r * q; g.beginPath(); g.arc(n.x, n.y, r, 0, TAU); g.setLineDash([54, 26]); g.lineDashOffset = i * 30; g.lineWidth = 13; g.strokeStyle = rgba(INK, 0.75 * min(1, q * 4)); g.stroke(); g.lineWidth = 7; g.strokeStyle = rgba('#ff9ad0', min(1, q * 4)); g.stroke(); g.setLineDash([]); } g.beginPath(); for (let i = 0; i < 10; i++) { const b = i / 10 * TAU + 0.3, q = ((o.calm ? 0.3 : n.t * 0.6) + (i % 3) / 3) % 1, r = R * 0.94 * (1 - q) + n.r * q, c = cos(b), s = sin(b), P = (l, d) => [n.x + c * l - s * d, n.y + s * l + c * d]; g.moveTo(...P(r + 22, -17)); g.lineTo(...P(r, 0)); g.lineTo(...P(r + 22, 17)); } g.lineWidth = 13; g.strokeStyle = INK; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#ffd6ea'; g.stroke(); })); }
  function songTop(g, n, o) { const a = min(1, n.t * 3) * min(1, (n.dur - n.t) * 3), e = icon('หัวใจ'), m = icon('เพลง'); if (n.tx === undefined) return; const x0 = n.x, y0 = n.y * TILT - n.h * 0.62, x1 = n.tx, y1 = n.ty * TILT - 62, dx = x1 - x0, dy = y1 - y0, L = hypot(dx, dy) || 1, P = []; for (let i = 0; i <= 22; i++) { const k = i / 22, w = sin(k * 11 + n.t * (o.calm ? 0 : 9)) * 15 * sin(k * PI); P.push([x0 + dx * k - dy / L * w, y0 + dy * k + dx / L * w]); } fade(g, a, () => { seg(g, P, 13, INK); seg(g, P, 7, '#ff9ad0'); seg(g, P, 2.6, '#ffe3f0'); for (let i = 0; i < 4; i++) { const k = 1 - ((n.t * 0.8 + i / 4) % 1), p = P[floor(k * 22)], q = i % 2 ? e : m; at(g, p[0], p[1] - 16, 0.2 * sin(n.t * 5 + i), 0.85, 0.85, () => g.drawImage(q.cv, q.x, q.y, q.w, q.h)); } }); }
  // ด้ายเชิด: จากมือบอสขึ้นไปบนฟ้า แล้วหย่อนลงหุ่นแต่ละตัว  มีห่วงที่หัวหุ่น
  function stringsTop(g, n, o) { const a = min(1, n.t * 4) * min(1, (n.dur - n.t) * 2.5); fade(g, a, () => { n.P.forEach((p, i) => { const x = p.x === undefined ? p[0] : p.x, y = (p.y === undefined ? p[1] : p.y) * TILT, h = p.h || 96, hx = n.x + (i - 2) * 7, hy = n.y * TILT - n.h * 0.86, w = o.calm ? 0 : 5 * sin(n.t * 5 + i * 1.7), mx = (hx + x) / 2 + w, my = min(hy, y - h) - 70 - 0.1 * abs(x - hx); for (const [lw, c] of [[5.6, INK], [2.4, '#fff6dc']]) { g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(mx, my, x, y - h); g.moveTo(x, y - h); g.lineTo(x - 17, y - h * 0.56); g.moveTo(x, y - h); g.lineTo(x + 17, y - h * 0.56); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); } dot(g, x, y - h, 5.4, HOT, 3.4); }); }); }

  Object.assign(A, { Fx, create: o => new Fx(o), norm, rays });
  if (typeof module !== 'undefined' && module.exports) module.exports = A;
})(typeof self !== 'undefined' ? self : globalThis);
