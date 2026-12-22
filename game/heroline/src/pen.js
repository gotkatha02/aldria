// pen.js — ปากกาของอัศวินลายเส้นชาวเมือง: จุด 3 มิติง่ายๆ ฉายลงจอ แล้ววาดเป็นแผ่นสีมีเส้นขอบ (ลายเดียวกับ game/world/art/folk.js)
// แกน: X = ขวามือคนดูตอนหันหน้าเข้าหาจอ  Y = ขึ้น (ติดลบ)  Z = เข้าหาคนดู   ca/sa = มุมหันของชิ้นที่กำลังวาด
(function (root) {
  const L = root.AldriaHeroLine = root.AldriaHeroLine || {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2, rad = PI / 180, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  const rgb = c => { const n = parseInt(c.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, hex = v => '#' + v.map(x => clamp(Math.round(x), 0, 255).toString(16).padStart(2, '0')).join(''), mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v + (q[i] - v) * t)); };
  const memo = new Map(), tone = (c, k) => { const id = c + k; let v = memo.get(id); if (!v) memo.set(id, v = k >= 0 ? mix(c, '#fff4c4', k) : mix(c, '#2b1b4d', -k)); return v; }, ink = (c, k) => { const id = 'i' + c + k; let v = memo.get(id); if (!v) memo.set(id, v = mix(c, '#2c1018', Math.min(0.86, (k === undefined ? 0.66 : k) + 0.16))); return v; }, ramp = c => [tone(c, -0.42), tone(c, -0.2), c, tone(c, 0.22), tone(c, 0.48)];
  const TILT = 0.33, LX = -0.62, LZ = 0.78;

  // ไล่ 9 ระดับแบบขั้น: เงาเข้ม → สว่าง
  const shade = (T, l) => { const q = Math.round(clamp((l + 0.15) / 1.35, 0, 1) * 8) / 8 * 3.6, i = Math.min(3, Math.floor(q)), id = T[2] + '~' + q; let v = memo.get(id); if (!v) memo.set(id, v = mix(T[i], T[i + 1], q - i)); return v; };

  const hy = Y => Y > -5 ? Y : Y > -45 ? -5 - (-5 - Y) * 1.23 : -54.2 + (Y + 45) * 0.97;      // ความสูงบนแบบ -> ความสูงจริง (ขายาวขึ้น)
  const raw = (X, Y, Z) => [X * 0.8, hy(Y), Z * 0.84];
  class Pen {
    constructor(o) { this.o = o; this.t = 0; this.ca = 1; this.sa = 0; this.R = { a: 0, ca: 1, sa: 0, hx: 0, hz: 0, lx: 0, lz: 0, drop: 0, dip: 0 }; }
    // จุดบนลำตัว: ตามการเอน ย่อ และบิดของท่า (R)
    pt(X, Y, Z) { const { ca, sa, R } = this; Y = hy(Y); X *= 0.8; Z *= 0.84; const t = clamp((-Y - 47) / 33, 0, 1.35), ox = R.hx + R.lx * t, oz = R.hz + R.lz * t, d = Z * ca - X * sa + oz * R.ca - ox * R.sa; return [X * ca + Z * sa + ox * R.ca + oz * R.sa, Y + d * TILT + R.drop + R.dip * t, d]; }
    // จุดของท่า (แขน ขา อาวุธ) คิดมาจบแล้ว แค่หันตามตัว
    pr(q) { const R = this.R, d = q[2] * R.ca - q[0] * R.sa; return [q[0] * R.ca + q[2] * R.sa, q[1] + d * TILT, d]; }
    turnTo(a) { const R = this.R; this.ca = cos(R.a + a); this.sa = sin(R.a + a); return this; }
    fill(d, c, lw, line) { const g = this.g, p = typeof d === 'string' ? new Path2D(d) : d; if (lw) { g.lineWidth = lw * 0.72; g.strokeStyle = line; g.stroke(p); } if (c) { g.fillStyle = c; g.fill(p); } return this; }
    line(d, w, c) { const g = this.g; g.lineWidth = w; g.strokeStyle = c; g.stroke(typeof d === 'string' ? new Path2D(d) : d); return this; }
    ell(x, y, rx, ry, c, lw, l, rot) { const g = this.g; g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, 7); if (lw) { g.lineWidth = lw * 0.72; g.strokeStyle = l; g.stroke(); } if (c) { g.fillStyle = c; g.fill(); } return this; }
    // ผิวหมุนรอบแกน: prof = [[Y, รัศมีข้าง, รัศมีหน้าหลัง, เลื่อนหน้า], ...]  from-to องศา (0 = หน้า)   แถบสีตามทิศแสง ขอบเดียวรอบชิ้น
    // pat(i, j, f) คืนชุดสีอื่นของช่องนั้น ใช้ทำลายผ้า   แผ่นสีเดียวกันรวมเป็นเส้นทางเดียว จึงเร็วกว่าต้นแบบราว 3 เท่า
    lathe(prof, T, l, o) {
      o = o || {}; const { ca, sa, g } = this, n = o.n || 24, a0 = (o.from === undefined ? -180 : o.from) * rad, a1 = (o.to === undefined ? 180 : o.to) * rad, P = [], N = [], q0 = prof[prof.length - 1];
      for (let i = 0; i <= n; i++) { const f = a0 + (a1 - a0) * i / n, s = sin(f), c = cos(f), row = []; for (let j = 0; j < prof.length; j++) { const q = prof[j]; let k = 1, dy = 0; if (o.wave) { const w = o.wave(f, j, i / n); k = w[0]; dy = w[1] || 0; } const m = o.move ? o.move(j, f) : [0, 0]; row.push(this.pt(q[1] * s * k + m[0], q[0] + dy, q[2] * c * k + (q[3] || 0) + m[1])); } P.push(row); const nx = s / q0[1], nz = c / q0[2], m = Math.hypot(nx, nz); N.push([(nx * ca + nz * sa) / m, (nz * ca - nx * sa) / m]); }
      const edge = new Path2D(), sets = [new Map(), new Map()];
      for (let i = 0; i < n; i++) { const m0 = (N[i][0] + N[i + 1][0]) / 2, m1 = (N[i][1] + N[i + 1][1]) / 2, front = m1 > 0; if (o.only === 'front' && !front) continue; const am = a0 + (a1 - a0) * (i + 0.5) / n; for (let j = 0; j < prof.length - 1; j++) { const a = P[i][j], b = P[i + 1][j], c = P[i + 1][j + 1], e = P[i][j + 1], S = o.pat && o.pat(i, j, am) || T, col = front ? shade(S, m0 * LX + m1 * LZ + (o.fold ? 0.3 * cos(am * o.fold + 0.5) * Math.min(1, 0.35 + j * 0.4) : 0) - 0.1 * j) : o.inner || S[0], M = sets[front ? 1 : 0]; let h = M.get(col); if (!h) M.set(col, h = new Path2D()); for (const p of [edge, h]) { p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]); p.lineTo(c[0], c[1]); p.lineTo(e[0], e[1]); p.closePath(); } } }
      g.lineJoin = 'round'; if (o.lw !== 0) { g.lineWidth = (o.lw || 3.2) * 1.45; g.strokeStyle = l; g.stroke(edge); } g.lineWidth = 0.9; for (const M of sets) for (const [c, h] of M) { g.fillStyle = g.strokeStyle = c; g.fill(h, 'nonzero'); g.stroke(h); }
      this.P = P; this.N = N; return this;
    }
    // เส้นคาดตามแถวที่ j ของผิวล่าสุด (เห็นเฉพาะด้านหน้า)   t = เลื่อนขึ้นไปหาแถวก่อน
    band(j, w, c, l, t, all) { const { P, N } = this, L = []; let cur = null; P.forEach((r, i) => { if (N[i][1] > -0.06 || all) { const a = r[j], b = r[Math.max(0, j - 1)], q = [lerp(a[0], b[0], t || 0), lerp(a[1], b[1], t || 0)]; if (!cur) L.push(cur = []); cur.push(q); } else cur = null; }); for (const s of L) if (s.length > 1) { const d = new Path2D(); s.forEach((q, i) => i ? d.lineTo(q[0], q[1]) : d.moveTo(q[0], q[1])); if (l) this.line(d, w + 2.4, l); this.line(d, w, c); } return this; }
    // ของแปะบนผิว: มุม f องศา ที่ความสูง Y  บีบตามการหัน   fn วาดรอบ 0,0
    stick(f, Y, rx, rz, fn, min) { const a = f * rad, q = this.pt(rx * sin(a), Y, rz * cos(a)), k = cos(a) * this.ca - sin(a) * this.sa; if (k < (min || 0.12)) return this; const g = this.g; g.save(); g.translate(q[0], q[1]); g.scale(clamp(k * 1.12, 0.2, 1) * 0.8, 0.84); fn(this); g.restore(); return this; }
    star(r, c, l, lw) { const d = new Path2D(); for (let i = 0; i < 8; i++) { const a = i * PI / 4 - PI / 2, k = i % 2 ? r * 0.34 : r * (i % 4 ? 0.82 : 1.15); d[i ? 'lineTo' : 'moveTo'](cos(a) * k, sin(a) * k); } d.closePath(); return this.fill(d, c, lw === undefined ? 3.4 : lw, l); }
    tube(a, b, c, w, col, l, hi) { const d = `M${a[0]} ${a[1]}Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`; this.line(d, w + 4.2, l).line(d, w, col); if (hi) { const o = w * 0.2; this.line(`M${a[0] - o} ${a[1] - o * 0.3}Q${b[0] - o} ${b[1] - o * 0.3} ${c[0] - o} ${c[1] - o * 0.3}`, w * 0.34, hi); } return this; }

  }
  Object.assign(L, { Pen, M: { sin, cos, PI, TAU, rad, clamp, lerp, mix, tone, ink, ramp, shade, TILT, raw, hy } });
})(typeof self !== 'undefined' ? self : globalThis);
