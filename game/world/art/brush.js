// art/brush.js — พู่กันของโลกเปิด ต่อเติมจาก AldriaMaps.Pen: ลงสี 4 ระดับ แสงจากซ้ายบน เงาอมม่วง เส้นขอบเป็นสีเข้มของของชิ้นนั้น (ไม่ใช่ดำล้วน)
(function (root) {
  const A = root.AldriaMaps, W = root.AldriaWorld, P = A.Pen.prototype, { iso } = A;
  const rgb = c => { const n = parseInt(c.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, hex = v => '#' + v.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v + (q[i] - v) * t)); }, fade = (c, a) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; };
  // น้ำหนักสี: บวก = โดนแดด (อมเหลือง) ลบ = ในเงา (อมม่วง)   ใช้แทนการผสมขาวดำ ภาพจึงไม่หม่น
  const tone = (c, k) => k >= 0 ? mix(c, '#fff4c4', k) : mix(c, '#2b1b4d', -k), ink = (c, k) => mix(c, '#1d1226', k === undefined ? 0.66 : k), ramp = c => [tone(c, -0.42), tone(c, -0.2), c, tone(c, 0.24), tone(c, 0.5)];
  Object.assign(W, { mix, fade, tone, ink, ramp });

  // ---------------- เส้นทางสำเร็จรูป (คืนข้อความ path)
  const f1 = v => v.toFixed(1);
  // ก้อนใบไม้ขอบหยักมน
  W.puff = (x, y, rx, ry, r, o) => { o = o || {}; const n = o.n || Math.max(6, Math.min(16, Math.round((rx + ry) / 9))), a0 = r() * 6.28, V = [], C = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283, b = a0 + (i + 0.5) / n * 6.283, k = 0.9 + r() * 0.1, m = 1.1 + r() * 0.16; V.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); C.push([x + Math.cos(b) * rx * m, y + Math.sin(b) * ry * m]); } let d = `M${f1(V[0][0])} ${f1(V[0][1])}`; for (let i = 0; i < n; i++) { const q = V[(i + 1) % n]; d += `Q${f1(C[i][0])} ${f1(C[i][1])} ${f1(q[0])} ${f1(q[1])}`; } return d + 'Z'; };
  // เส้นเรียบผ่านจุด
  W.smooth = (P, close) => { const n = P.length, at = i => close ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]; let d = `M${f1(P[0][0])} ${f1(P[0][1])}`; for (let i = 0; i < (close ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2); d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`; } return close ? d + 'Z' : d; };

  // เปลือกนอกของกลุ่มจุด ใช้ทำเงาของทรงกลม
  W.hull = P => { const S = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = L => { const H = []; for (const q of L) { while (H.length > 1 && x(H[H.length - 2], H[H.length - 1], q) <= 0) H.pop(); H.push(q); } H.pop(); return H; }; return half(S).concat(half(S.reverse())); };

  const p2 = (p, Q, M) => { p.path(W.smooth(Q, 1), M[2], 0); p.path(W.smooth(Q.slice(1, 4).concat([[Q[3][0] - 6, Q[3][1] + 7], [Q[1][0] + 10, Q[1][1] + 8]]), 1), M[4], 0); };
  Object.assign(P, {
    // พุ่มใบ: B = [[x, y, rx, ry], ...] ก้อนหลังไปหน้า   T = 5 น้ำหนักจาก ramp(สี)   o.line สีขอบ o.leaf = จุดใบไม้
    crown(B, T, o) {
      o = o || {}; const g = this.g, line = o.line || ink(T[0], 0.55), lw = o.lw === undefined ? 4 : o.lw, L = B.map(b => W.puff(b[0], b[1], b[2], b[3] || b[2] * 0.86, this.r, o)), Q = L.map(d => new Path2D(d)); g.lineJoin = 'round';
      if (lw) { g.strokeStyle = line; g.lineWidth = lw * 2; for (const q of Q) g.stroke(q); } B.forEach((b, i) => { const [x, y, rx] = b, ry = b[3] || rx * 0.86, c = b[4] || T; g.save(); g.fillStyle = fade(c[0], 0.55); g.translate(2, 7); g.fill(Q[i]); g.restore(); g.fillStyle = c[1]; g.fill(Q[i]); g.save(); g.clip(Q[i]);
        g.fillStyle = c[0]; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(x + rx * 0.22, y + ry * 0.86, rx * 1.15, ry * 0.62, 0.12, 0, 7); g.fill(); g.globalAlpha = 1; for (const [k, dx, dy, t] of [[0.88, -0.12, -0.17, 2], [0.62, -0.23, -0.34, 3], [0.33, -0.33, -0.5, 4]]) { if (t === 4 && o.flat) continue; g.fillStyle = c[t]; g.fill(new Path2D(W.puff(x + rx * dx, y + ry * dy, rx * k, ry * k * 0.92, this.r, o))); }
        const n = Math.round(rx * ry / (o.leaf || 170)); for (let j = 0; j < n; j++) { const a = this.r() * 6.28, q = Math.sqrt(this.r()), px = x + Math.cos(a) * rx * q, py = y + Math.sin(a) * ry * q, up = (px - x) / rx + (py - y) / ry * 1.3; this.seg([[px - 4, py + 1], [px, py - 2.5], [px + 4, py + 1]], 2, up < -0.35 ? c[4] : up < 0.35 ? c[3] : c[1]); } g.restore(); }); return this;
    },
    // ลำต้น: จากโคน (x0, y0) ถึงยอด (x1, y1) กว้าง a -> b
    trunk(x0, y0, x1, y1, a, b, T, bend) {
      const mx = (x0 + x1) / 2 + (bend || 0), my = (y0 + y1) / 2, line = ink(T[1], 0.6), d = `M${x0 - a * 1.5} ${y0 + 3}Q${x0 - a * 0.9} ${y0 - 4} ${x0 - a * 0.8} ${y0 - 14}Q${mx - (a + b) / 2} ${my} ${x1 - b} ${y1}L${x1 + b} ${y1}Q${mx + (a + b) / 2} ${my} ${x0 + a * 0.8} ${y0 - 14}Q${x0 + a} ${y0 - 4} ${x0 + a * 1.6} ${y0 + 4}Q${x0} ${y0 + a * 0.7} ${x0 - a * 1.5} ${y0 + 3}Z`;
      this.path(d, T[1], 7, line); const g = this.g; g.save(); g.clip(new Path2D(d)); this.path(`M${x0 - a * 1.6} ${y0 + 8}Q${mx - (a + b) / 2 - 2} ${my} ${x1 - b - 2} ${y1}L${x1 - b * 0.1} ${y1}Q${mx - (a + b) * 0.12} ${my} ${x0 - a * 0.1} ${y0 + 8}Z`, T[2], 0).path(`M${x0 - a * 1.6} ${y0 + 8}Q${mx - (a + b) / 2 - 2} ${my} ${x1 - b - 2} ${y1}L${x1 - b * 0.62} ${y1}Q${mx - (a + b) * 0.34} ${my} ${x0 - a * 0.75} ${y0 + 8}Z`, T[3], 0); for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5, x = x0 + (mx - x0) * t * 2 * (1 - t) + (x1 - x0) * t * t, y = y0 + (y1 - y0) * t; this.seg([[x + this.rr(-a, a) * 0.5, y], [x + this.rr(-a, a) * 0.4, y - this.rr(8, 16)]], 2.2, T[0]); } g.restore(); return this;
    },
    // หินเหลี่ยม 3 ด้าน   c = สีหิน moss = สีตะไคร่
    rock(x, y, w, h, c, moss) {
      const T = ramp(c), r = this.r, j = () => (r() - 0.5) * w * 0.16, a = [x - w * 0.5, y], b = [x - w * 0.42 + j(), y - h * 0.58 + j() * 0.5], t = [x - w * 0.12 + j(), y - h], t2 = [x + w * 0.26 + j(), y - h * 0.86], e = [x + w * 0.48, y - h * 0.4 + j() * 0.5], f = [x + w * 0.5, y + h * 0.06], q = [x + w * 0.08, y + h * 0.2], m = [x + w * 0.02 + j(), y - h * 0.48];
      this.poly([a, b, t, t2, e, f, q], T[1], 7, ink(c, 0.62)); this.poly([a, b, m, q], T[2], 0).poly([m, e, f, q], T[1], 0).poly([m, e, f, q], fade(T[0], 0.4), 0).poly([b, t, t2, e, m], T[3], 0).poly([b, t, [t[0] + w * 0.1, t[1] + h * 0.1], [b[0] + w * 0.12, b[1] + h * 0.06]], T[4], 0); this.seg([b, m, e], 2.2, fade(ink(c, 0.5), 0.55)).seg([m, q], 2.2, fade(ink(c, 0.5), 0.55)); this.seg([[m[0] - w * 0.2, m[1] + h * 0.2], [m[0] - w * 0.14, m[1] + h * 0.36]], 2, fade(ink(c, 0.5), 0.5));
      if (moss) { const M = ramp(moss), k = w * 0.07; p2(this, [[b[0] + k * 0.4, b[1] + h * 0.05], [b[0] + k, b[1] - h * 0.05], [t[0] + k * 0.3, t[1] + 1], [t2[0] - k * 0.2, t2[1] + 1], [e[0] - k * 0.6, e[1] - h * 0.02], [e[0] - k * 2.4, e[1] + h * 0.02], [m[0] + k * 2.2, m[1] - h * 0.13], [m[0] + k * 0.3, m[1] + h * 0.05], [m[0] - k * 1.6, m[1] - h * 0.12], [b[0] + k * 2.6, b[1] + h * 0.13]], M); } return this;
    },
    // เงาทอดไปทางขวาล่าง (วาดบนพื้น)
    cast(x, y, rx, h, a) { const g = this.g; g.fillStyle = `rgba(38,24,74,${a || 0.22})`; g.beginPath(); g.ellipse(x + rx * 0.18, y + rx * 0.06, rx * 1.02, rx * 0.46, 0, 0, 7); g.fill(); if (h) { g.beginPath(); g.ellipse(x + h * 0.36, y + h * 0.12, h * 0.42 + rx * 0.5, rx * 0.5, 0.3, 0, 7); g.fill(); } return this; },
    glowdot(x, y, r, c) { const g = this.g, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, fade(c, 0.9)); q.addColorStop(0.35, fade(c, 0.35)); q.addColorStop(1, fade(c, 0)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); return this; },
    // ไล่สีแนวตั้ง
    grad(y0, y1, a, b) { const q = this.g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; },
    tuft(x, y, s, c, line) { const g = this.g, r = this.r; for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.34 + (r() - 0.5) * 0.2, h = (15 - Math.abs(i - 2) * 3.4) * s; g.beginPath(); g.moveTo(x + (i - 2) * 2.6 * s - 1.6 * s, y); g.quadraticCurveTo(x + (i - 2) * 3 * s + a * h * 0.3, y - h * 0.6, x + (i - 2) * 3 * s + a * h, y - h); g.quadraticCurveTo(x + (i - 2) * 3 * s + a * h * 0.3 + 3 * s, y - h * 0.4, x + (i - 2) * 2.6 * s + 2.2 * s, y); g.closePath(); if (line) { g.lineWidth = 2; g.strokeStyle = line; g.stroke(); } g.fillStyle = i % 2 ? tone(c, 0.14) : c; g.fill(); } return this; },
    flower(x, y, s, c, mid, stem) { const g = this.g; if (stem) { this.seg([[x, y], [x + 1, y - 9 * s]], 2.2, stem); y -= 10 * s; } for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 0.4; this.ell(x + Math.cos(a) * 3.8 * s, y + Math.sin(a) * 2.9 * s, 3.3 * s, 2.7 * s, i < 3 ? tone(c, -0.12) : c, 0); } return this.ell(x, y, 2.1 * s, 1.7 * s, mid || '#ffe27a', 0); },
  });
})(typeof self !== 'undefined' ? self : this);
