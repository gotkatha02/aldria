// pets.js: ตัวสัตว์เลี้ยงที่ขยับได้   const p = AldriaPets.load(ชื่อ, { color: 0 });  p.update(dt, { hero, map, event });  p.draw(g, sx, sy, s)
// ภาพแต่ละท่าวาดครั้งแรกแล้วเก็บไว้ใช้ซ้ำ (12 ภาพต่อวินาที) เฟรมหนึ่งจึงเหลือแค่วางภาพ  ใน node เดินได้แต่ไม่วาด
(function (root) {
  const X = root.AldriaPets, TAU = Math.PI * 2, S = Math.sin, SIZE = 0.8, RIM = '#fff8dc', RATE = { idle: 6, nap: 4, sad: 4, stuck: 2 }, FPS = 12, up = k => S(Math.PI * Math.max(0, Math.min(1, k)));
  const FIT = {17: 0.92, 3: 0.82, 4: 0.98, 6: 0.92, 7: 0.92, 11: 0.89, 13: 0.89, 14: 0.88, 18: 0.87, 19: 0.86, 20: 0.95, 21: 0.95, 22: 0.95, 23: 0.93, 28: 0.94};      // ย่อตัวที่วาดไว้สูงเกิน ให้ทุกตัวสูงไม่เกินครึ่งผู้เล่น (60)  วัดโดย tools/browser.py
  const BOX = [-62, -104, 78, 18], FLY = { fly: 16, float: 8 };
  // ท่า: ความยาววินาที และวนไหม  habit ใช้ความยาวของแต่ละตัว
  const CLIP = { idle: [2, 1], walk: [0.5, 1], habit: [1.6, 0], cheer: [1.5, 0], worry: [0.6, 1], sad: [2.4, 1], wave: [1.4, 0], nap: [3, 1], stuck: [1, 1] };
  const STEP = { waddle: 0.5, roll: 0.8, hop: 0.46, drag: 0.62, crawl: 0.6, heavy: 0.62, leap: 0.52, trot: 0.42, dig: 0.5, stomp: 0.52, fly: 0.36, float: 0.9, march: 0.5, windup: 0.44, slither: 0.6, proud: 0.62 };
  const lenOf = (d, clip) => (clip === 'habit' ? d.habit[1] : clip === 'walk' ? STEP[d.gait] : CLIP[clip][0]);

  // ค่าท่าของเฟรมหนึ่ง  f = 0–1 ในรอบ   คืนค่าที่ภาพใช้ และการขยับทั้งตัว (z ลอย sx sy ยืด rot เอียง sink จม)
  function pose(d, clip, f) {
    const P = { t: f, step: 0, go: 0, act: 0, eye: 1, angry: 0, mouth: 0, flap: S(f * TAU * (FLY[d.gait] ? 4 : 0)), cheer: 0, z: FLY[d.gait] || 0, sx: 1, sy: 1, rot: 0, sink: 0 }, g = d.gait, b = S(f * TAU);
    if (clip === 'idle' || clip === 'stuck' || clip === 'worry') { P.sy = 1 + b * 0.02; P.sx = 1 - b * 0.014; if (clip === 'idle' && f > 0.46 && f < 0.54) P.eye = 0; if (P.z) P.z += b * 2.5; }
    if (clip === 'walk') {
      P.step = f; P.go = 1; P.flap = S(f * TAU); const h = Math.abs(S(f * TAU));
      if (g === 'waddle') { P.rot = b * 0.13; P.z = h * 2; } else if (g === 'hop') { P.z = up(f) * 17; P.sy = f < 0.12 || f > 0.9 ? 0.86 : 1.05; P.sx = 2 - P.sy; } else if (g === 'leap') { P.z = up(f) * 19; P.sy = f < 0.14 || f > 0.88 ? 0.82 : 1.06; P.sx = 2 - P.sy; P.rot = (0.5 - f) * -0.22; }
      else if (g === 'trot') { P.z = h * 4.5; P.rot = b * 0.05; } else if (g === 'heavy') { P.rot = b * 0.07; P.z = h * 1.5; } else if (g === 'drag') { P.rot = 0.06 + b * 0.05; P.z = h * 1.5; } else if (g === 'stomp') { P.z = h * 5; P.sy = 1 - (1 - h) * 0.07; P.rot = b * 0.07; } else if (g === 'march') { P.z = h * 3; P.rot = b * 0.04; }
      else if (g === 'windup') { P.rot = b * 0.06; P.z = h * 2; P.wind = f * TAU; } else if (g === 'dig') { P.rot = b * 0.09; P.z = h * 2; } else if (g === 'proud') { P.rot = -0.05 + b * 0.03; P.z = h * 3; } else if (g === 'roll') P.z = h * 1.2; else if (g === 'fly') P.z = 16 + b * 4; else if (g === 'float') { P.z = 8 + b * 3; P.rot = 0.09; } else if (g === 'slither') P.sx = 1 + b * 0.05;
    }
    if (clip === 'habit') { P.act = Math.max(0.001, Math.min(0.999, f)); if (g === 'windup') P.wind = f * TAU * 3; const n = d.id;
      if (n === 1) { const k = f < 0.3 ? f / 0.3 : f < 0.66 ? 1 : 1 - (f - 0.66) / 0.34; P.rot = k * k * 1.45; P.z = k * 9; P.eye = f > 0.25 && f < 0.7 ? 0 : 1; P.flap = S(f * 40); }
      if (n === 9) { P.sink = f < 0.3 ? f / 0.3 : f < 0.62 ? 1 : Math.max(0, 1 - (f - 0.62) / 0.16); P.cheer = f > 0.8 ? 1 : 0; } if (n === 24 && f > 0.4 && f < 0.7) P.z = up((f - 0.4) / 0.3) * 5; if (n === 16) P.rot = S(f * TAU * 2) * 0.12; if (n === 13) P.z = up(f) * 8; if (n === 25) P.z = 8 + up(f) * 14; if (n === 3) P.flap = S(f * 50); }
    if (clip === 'cheer') { const h = Math.abs(S(f * TAU * 1.5)); P.z += h * 20; P.sy = 1 + (h - 0.4) * 0.12; P.sx = 2 - P.sy; P.mouth = 0.8; P.cheer = 1; P.flap = S(f * 44); P.eye = f > 0.3 && f < 0.7 ? 0 : 1; }
    if (clip === 'worry') { P.rot = S(f * TAU * 2) * 0.05; P.mouth = 0.5; P.sx = 1 + S(f * TAU * 4) * 0.02; }
    if (clip === 'sad') { P.eye = 0; P.sy = 0.88 + b * 0.015; P.sx = 1.07; P.rot = 0.09; P.z = Math.max(0, P.z - 8); }
    if (clip === 'wave') { P.rot = S(f * TAU * 2) * 0.12; P.cheer = 0.8; P.mouth = 0.6; P.z += Math.abs(S(f * TAU)) * 7; P.flap = S(f * 30); }
    if (clip === 'nap') { P.eye = 0; P.sy = 0.86 + b * 0.03; P.sx = 1.08 - b * 0.02; P.z = Math.max(0, P.z - 12); }
    if (clip === 'stuck') { P.low = 1; P.rot = 0.13; P.sy = 1; P.sx = 1; } return P;
  }

  // ------------------------------------------------------------ คลังภาพ: ใช้ร่วมกันทุกตัวที่ชื่อและสีเดียวกัน
  const OFF = typeof OffscreenCanvas !== 'undefined', canvas = (w, h) => (OFF ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h })), KEPT = new Map(); let pens = null;
  function paint(g, d, color, P, v, rim) {
    const A = root.AldriaMobs, f = A.PetKit.ART[d.name], p = pens && pens.g === g ? pens : (pens = new A.Pen(g)), c = d.colors[color].slice(1); p.lw = 4.2; p.k = 0.94 / (FIT[d.id] || 1); p.tint = null;
    g.save(); g.lineJoin = g.lineCap = 'round'; g.translate(0, -P.z / SIZE); g.rotate(P.rot); { const f = FIT[d.id] || 1; g.scale(P.sx * f, P.sy * f); } if (P.sink) { g.restore(); g.save(); g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.rect(-90, -140, 180, 142); g.clip(); g.translate(0, P.sink * 72); g.scale(FIT[d.id] || 1, FIT[d.id] || 1); }
    p.begin(); if (rim !== false) { p.halo = RIM; f(p, P, v, c); p.halo = null; } f(p, P, v, c); g.restore();
  }
  function frame(d, color, clip, i, n, v, scale) {
    const id = d.id + '|' + color + '|' + clip + '|' + i + '|' + v + '|' + scale; let e = KEPT.get(id); if (e) return e;
    const k = SIZE * scale, w = Math.ceil((BOX[2] - BOX[0]) * k), h = Math.ceil((BOX[3] - BOX[1]) * k), cv = canvas(w, h), g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, -BOX[0] * k, -BOX[1] * k); paint(g, d, color, pose(d, clip, (i + (CLIP[clip][1] ? 0 : 0.5)) / n), v);
    if (KEPT.size > 420) KEPT.delete(KEPT.keys().next().value); KEPT.set(id, e = OFF ? cv.transferToImageBitmap() : cv); return e;
  }

  // ------------------------------------------------------------ ฟองอารมณ์เหนือหัว
  const MOOD = {
    star: g => { g.fillStyle = '#ffc62e'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.6 : 8; g.lineTo(Math.cos(a) * r, S(a) * r); } g.closePath(); g.fill(); g.stroke(); },
    heart: g => { g.fillStyle = '#f0567a'; g.beginPath(); g.moveTo(0, 7); g.bezierCurveTo(-13, -2, -7, -11, 0, -4); g.bezierCurveTo(7, -11, 13, -2, 0, 7); g.fill(); g.stroke(); },
    alarm: g => { g.fillStyle = '#e8433f'; g.beginPath(); g.roundRect(-2.4, -9, 4.8, 11, 2); g.roundRect(-2.4, 4.4, 4.8, 4.8, 2.4); g.fill(); },
    tear: g => { g.fillStyle = '#63b7f0'; g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(10, 6, 0, 7.5); g.quadraticCurveTo(-10, 6, 0, -9); g.fill(); g.stroke(); },
    zzz: g => { g.lineWidth = 2.6; g.beginPath(); g.moveTo(-6, -6); g.lineTo(2, -6); g.lineTo(-6, 4); g.lineTo(2, 4); g.moveTo(3, 0); g.lineTo(8, 0); g.lineTo(3, 6.5); g.lineTo(8, 6.5); g.stroke(); },
    home: g => { g.fillStyle = '#f0a04a'; g.beginPath(); g.moveTo(-9, 0); g.lineTo(0, -9); g.lineTo(9, 0); g.lineTo(6, 0); g.lineTo(6, 8); g.lineTo(-6, 8); g.lineTo(-6, 0); g.closePath(); g.fill(); g.stroke(); },
    key: g => { g.fillStyle = '#e8b83c'; g.beginPath(); g.arc(-4, 0, 4.6, 0, 7); g.moveTo(1, -1.6); g.rect(1, -1.8, 8, 3.6); g.rect(6, 1, 2.6, 4.4); g.fill(); g.stroke(); },
  };
  function bubble(g, kind, k) { const s = Math.min(1, k * 6); g.save(); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#21161f'; g.lineWidth = 2.8; g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(0, -16, 15, 14, 0, 0, 7); g.moveTo(-5, -4); g.lineTo(0, 4); g.lineTo(5, -4); g.stroke(); g.fill(); g.translate(0, -16); g.lineWidth = 1.8; MOOD[kind](g); g.restore(); }

  const count = (d, clip) => Math.max(2, Math.round(lenOf(d, clip) * (RATE[clip] || FPS))), res = s => Math.round(Math.min(3, Math.max(0.75, s)) * 4) / 4;      // ความคมทีละ 1/4 ซูมนิดหน่อยไม่ต้องวาดใหม่
  // วาดเก็บไว้ก่อนระหว่างหน้าโหลด  ท่าเดินกับพักทันที ที่เหลือทยอยวาดตอนว่าง (เดินกับพักมี 2 มุม ท่าอื่นหันหน้าเข้าจอเสมอ)
  function warm(p, s) { const jobs = [], q = res(s * p.size); for (const c in CLIP) { if (c === 'stuck' && p.d.gait !== 'windup') continue; const n = count(p.d, c); for (const v of c === 'walk' || c === 'idle' ? [1, -1] : [1]) for (let i = 0; i < n; i++) jobs.push(() => frame(p.d, p.color, c, i, n, v, q)); } const now = 2 * (count(p.d, 'walk') + count(p.d, 'idle')); jobs.splice(0, now).forEach(f => f()); const go = () => { const t = performance.now(); while (jobs.length && performance.now() - t < 3) jobs.shift()(); if (jobs.length) setTimeout(go, 30); }; setTimeout(go, 30); }

  class Pet {
    constructor(d, o) { o = o || {}; this.d = d; this.name = d.name; this.color = Math.max(0, Math.min(2, o.color | 0)); this.size = 1; this.x = this.y = 0; this.dir = 0.6; this.view = 1; this.flip = 1; this.clip = 'idle'; this.t = Math.random() * 2; this.mood = null; this.moodT = 0; this.held = []; this.time = 0; if (X.Brain) this.brain = new X.Brain(this, o); }
    get h() { return 60 * this.size; }
    play(clip, o) { if (this.clip === clip && CLIP[clip][1]) return this; if (this.d.gait !== 'windup' && clip === 'stuck') clip = 'idle'; this.clip = clip; this.t = 0; if (o && o.mood) this.feel(o.mood, o.for); return this; }
    feel(kind, secs) { this.mood = kind; this.moodT = 0; this.moodFor = secs || 1.8; return this; }
    get busy() { return !CLIP[this.clip][1]; }
    face(a) { const c = Math.cos(a), s = S(a); if (Math.abs(c) > 0.12) this.flip = c < 0 ? -1 : 1; if (s > 0.1) this.view = 1; else if (s < -0.35) this.view = -1; this.dir = a; return this; }
    // o = { hero: { x, y, vx, vy, hp 0–1 }, map, event, loot, boss, give(ของ) }  ดู brain.js
    update(dt, o) {
      this.time += dt; if (this.mood && (this.moodT += dt) > this.moodFor) this.mood = null; if (this.brain && o) this.brain.update(dt, o);
      const L = lenOf(this.d, this.clip); this.t += dt * (this.clip === 'walk' ? this.pace || 1 : 1); if (this.t >= L) { if (CLIP[this.clip][1]) this.t %= L; else { this.clip = 'idle'; this.t = 0; } } return this;
    }
    draw(g, sx, sy, s) {
      const L = lenOf(this.d, this.clip), n = count(this.d, this.clip), i = Math.min(n - 1, Math.floor(this.t / L * n)), q = res(s * this.size), im = frame(this.d, this.color, this.clip, i, n, this.clip === 'walk' || this.clip === 'idle' ? this.view : 1, q), a = s * this.size / q, k = SIZE * q * a;
      g.save(); g.translate(sx, sy); g.fillStyle = 'rgba(25,12,30,.3)'; g.beginPath(); g.ellipse(0, 0, 22 * s * this.size, 9.5 * s * this.size, 0, 0, 7); g.fill();
      g.scale(this.flip, 1); g.drawImage(im, BOX[0] * k, BOX[1] * k, im.width * a, im.height * a); g.scale(this.flip, 1);
      if (this.held.length) { const m = Math.min(5, this.held.length); g.lineWidth = 2.4 * s; g.strokeStyle = '#21161f'; for (let j = 0; j < m; j++) { g.fillStyle = '#ffcf3a'; g.beginPath(); g.ellipse((this.flip * (19 - j * 2) + (j % 2) * 3) * s, (-16 - j * 5 - (FLY[this.d.gait] || 0)) * s, 6 * s, 4.6 * s, 0, 0, 7); g.fill(); g.stroke(); } }
      if (this.mood) { g.translate(0, (-66 * this.size - (FLY[this.d.gait] || 0) - S(this.time * 4) * 1.5) * s); g.scale(s, s); bubble(g, this.mood, Math.min(this.moodT, this.moodFor - this.moodT)); } g.restore();
    }
  }
  const find = n => (typeof n === 'number' ? X.DATA[n - 1] : X.byName.get(n)), load = (name, o) => { const d = find(name); if (!d) throw new Error('ไม่รู้จักสัตว์เลี้ยง ' + name); return new Pet(d, o); };
  // ภาพนิ่งสำหรับหน้าเลือกและภาพรวม  black = เงาดำ
  function portrait(g, name, color, x, y, s, o) { o = o || {}; const d = find(name); g.save(); g.translate(x, y); g.scale(SIZE * s, SIZE * s); paint(g, d, color || 0, pose(d, o.clip || 'idle', o.f || 0.1), o.view || 1, o.rim); g.restore(); }
  Object.assign(X, { Pet, warm, load, find, pose, portrait, CLIP, lenOf, SIZE, RIM, KEPT, FLY });
})(typeof self !== 'undefined' ? self : globalThis);
