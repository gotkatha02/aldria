// pen.js — ปากกาของไอคอน: เส้นหมึกหนาเท่ากันทุกชิ้น เทสีแบน 3 ระดับ แสงเข้าจากซ้ายบนเสมอ (ภาษาเดียวกับแมพและตัวเอก)
// กล่องวาดกว้าง 100 หน่วย จุดกลาง (0, 0)  y ลงล่าง   ชิ้นส่วนใน parts*.js เรียกผ่าน p.ชื่อ(x, y, หมุน, ขนาด, ตัวเลือก)
(function (root) {
  'use strict';
  const K = (root.AldriaIconKit = root.AldriaIconKit || {}), TAU = Math.PI * 2, INK = '#2a1624', BIG = 'M-400 -400H400V400H-400Z';
  const hex = c => { const n = parseInt(c.length === 4 ? c.slice(1).replace(/./g, '$&$&') : c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const MIX = new Map(), mix = (a, b, t) => { const k = a + b + t; let v = MIX.get(k); if (!v) { const p = hex(a), q = hex(b); v = '#' + p.map((x, i) => Math.round(x + (q[i] - x) * t).toString(16).padStart(2, '0')).join(''); MIX.set(k, v); } return v; };
  const rgba = (c, a) => { const p = hex(c); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };
  const dark = (c, t) => mix(c, '#3a1244', t === undefined ? 0.34 : t), light = (c, t) => mix(c, '#fffdf0', t === undefined ? 0.5 : t);
  const F = v => Math.round(v * 100) / 100;
  // ---------------- เส้นทางสำเร็จรูป
  const C = (x, y, r) => `M${F(x - r)} ${F(y)}a${r} ${r} 0 1 1 ${F(2 * r)} 0a${r} ${r} 0 1 1 ${F(-2 * r)} 0Z`;
  const E = (x, y, a, b) => `M${F(x - a)} ${F(y)}a${a} ${b} 0 1 1 ${F(2 * a)} 0a${a} ${b} 0 1 1 ${F(-2 * a)} 0Z`;
  const R = (x, y, w, h, r) => { r = Math.min(r || 0, w / 2, h / 2); return `M${F(x + r)} ${F(y)}h${F(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${F(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${F(2 * r - w)}a${r} ${r} 0 0 1 ${-r} ${-r}v${F(2 * r - h)}a${r} ${r} 0 0 1 ${r} ${-r}Z`; };
  const poly = L => { let d = ''; for (let i = 0; i < L.length; i += 2) d += (i ? 'L' : 'M') + F(L[i]) + ' ' + F(L[i + 1]); return d + 'Z'; };
  const star = (x, y, a, b, n, turn) => { const L = []; for (let i = 0; i < n * 2; i++) { const q = -Math.PI / 2 + (turn || 0) * Math.PI / 180 + i * Math.PI / n, r = i % 2 ? b : a; L.push(x + Math.cos(q) * r, y + Math.sin(q) * r); } return poly(L); };
  const cap = (x0, y0, x1, y1, r, r1) => { r1 = r1 === undefined ? r : r1; const a = Math.atan2(y1 - y0, x1 - x0), s = Math.sin(a), c = Math.cos(a); return `M${F(x0 + s * r)} ${F(y0 - c * r)}L${F(x1 + s * r1)} ${F(y1 - c * r1)}A${r1} ${r1} 0 0 1 ${F(x1 - s * r1)} ${F(y1 + c * r1)}L${F(x0 - s * r)} ${F(y0 + c * r)}A${r} ${r} 0 0 1 ${F(x0 + s * r)} ${F(y0 - c * r)}Z`; };
  // มุมมน: จุดเหลี่ยม -> ปาดมุมด้วยรัศมี r
  const soft = (L, r) => { const n = L.length / 2; let d = ''; for (let i = 0; i < n; i++) { const p = [L[i * 2], L[i * 2 + 1]], a = [L[(i + n - 1) % n * 2], L[(i + n - 1) % n * 2 + 1]], b = [L[(i + 1) % n * 2], L[(i + 1) % n * 2 + 1]], u = Math.hypot(a[0] - p[0], a[1] - p[1]), v = Math.hypot(b[0] - p[0], b[1] - p[1]), q = Math.min(r, u * 0.48, v * 0.48); d += `${i ? 'L' : 'M'}${F(p[0] + (a[0] - p[0]) / u * q)} ${F(p[1] + (a[1] - p[1]) / u * q)}Q${F(p[0])} ${F(p[1])} ${F(p[0] + (b[0] - p[0]) / v * q)} ${F(p[1] + (b[1] - p[1]) / v * q)}`; } return d + 'Z'; };
  // เสี้ยว: จากมุม a0 ถึง a1 (องศา 0 = ขวา 90 = ล่าง) รัศมี r หนาสุด w ที่ตำแหน่ง mid
  const crescent = (x, y, r, a0, a1, w, mid, sq) => { const n = 18, L = [], M = []; for (let i = 0; i <= n; i++) { const t = i / n, a = (a0 + (a1 - a0) * t) * Math.PI / 180, m = mid || 0.5, u = t < m ? t / m : (1 - t) / (1 - m), q = Math.sin(u * Math.PI / 2) ** 0.9 * w; L.push([x + Math.cos(a) * r, y + Math.sin(a) * r * (sq || 1)]); M.push([x + Math.cos(a) * (r - q), y + Math.sin(a) * (r - q) * (sq || 1)]); } return poly(L.concat(M.reverse()).flat()); };
  const cache = new Map(), P2 = d => { let q = cache.get(d); if (!q) { if (cache.size > 6000) cache.clear(); q = new Path2D(d); cache.set(d, q); } return q; };

  class Pen {
    constructor(c) { this.c = c; this.m = [1, 0, 0, 1]; this.k = 1; this.bold = 1; this.tiny = false; }
    // ย้าย หมุน (องศา) ย่อขยาย (s = [x, y] พลิกได้) แล้ววาดใน f
    at(x, y, r, s, f) {
      const c = this.c, m = this.m, k = this.k, a = (r || 0) * Math.PI / 180, sx = Array.isArray(s) ? s[0] : s === undefined ? 1 : s, sy = Array.isArray(s) ? s[1] : sx, u = Math.cos(a), v = Math.sin(a);
      c.save(); c.translate(x, y); if (r) c.rotate(a); if (sx !== 1 || sy !== 1) c.scale(sx, sy);
      this.m = [(m[0] * u + m[2] * v) * sx, (m[1] * u + m[3] * v) * sx, (m[2] * u - m[0] * v) * sy, (m[3] * u - m[1] * v) * sy]; this.k = k * Math.sqrt(Math.abs(sx * sy)); f(this); this.m = m; this.k = k; c.restore(); return this;
    }
    // ระยะบนจอ -> ระยะในแกนที่หมุนอยู่ (แสงจึงมาจากซ้ายบนของจอเสมอ)
    lit(x, y) { const m = this.m, d = m[0] * m[3] - m[1] * m[2]; return [(x * m[3] - y * m[2]) / d, (y * m[0] - x * m[1]) / d]; }
    // ชิ้นมีเส้นหมึกและเงา   o: w หนาเส้น (0 = ไม่มี)  sh hi ความกว้างเงาและแสง  r 'evenodd'  a ความทึบ  ink สีเส้น
    s(d, col, o) {
      const c = this.c, L = (Array.isArray(d) ? d : [d]).map(P2), q = o || {}, w = (q.w === undefined ? 4 : q.w) * this.bold / this.k, rule = q.r || 'nonzero', sh = q.sh === undefined ? 3.2 : q.sh, hi = q.hi === undefined ? 1.7 : q.hi; if (q.a !== undefined) { c.save(); c.globalAlpha *= q.a; }
      if (w > 0) { c.strokeStyle = q.ink || INK; c.lineWidth = w * 2; c.lineJoin = c.lineCap = 'round'; for (const p of L) c.stroke(p); }
      for (const p of L) {
        if (typeof col !== 'string' || !sh && !hi) { c.fillStyle = col; c.fill(p, rule); continue; }
        const a = this.lit(-sh * 0.8, -sh), b = this.lit(hi * 0.8, hi); c.save(); c.clip(p, rule); c.fillStyle = q.dk || dark(col); c.fill(P2(BIG)); c.translate(a[0], a[1]); c.clip(p, rule); c.fillStyle = q.lt || light(col); c.fill(P2(BIG)); c.translate(b[0], b[1]); c.fillStyle = col; c.fill(p, rule); c.restore();
      }
      if (q.a !== undefined) c.restore(); return this;
    }
    // สีแบนไม่มีเส้น
    f(d, col, a) { const c = this.c; if (a !== undefined) { c.save(); c.globalAlpha *= a; } c.fillStyle = col; for (const q of Array.isArray(d) ? d : [d]) c.fill(P2(q)); if (a !== undefined) c.restore(); return this; }
    // เส้นมีหมึกหุ้ม   w = ความกว้างของสี (หน่วยของชิ้น)  o.hi เส้นแสงกลาง
    l(d, col, w, o) {
      const c = this.c, L = (Array.isArray(d) ? d : [d]).map(P2), q = o || {}, ink = (q.w === undefined ? 3.6 : q.w) * this.bold / this.k; c.save(); if (q.a !== undefined) c.globalAlpha *= q.a; c.lineJoin = 'round'; c.lineCap = q.cap || 'round';
      if (ink) { c.strokeStyle = q.ink || INK; c.lineWidth = w + ink * 2; for (const p of L) c.stroke(p); } c.strokeStyle = q.dk || dark(col, 0.26); c.lineWidth = w; for (const p of L) c.stroke(p); const a = this.lit(-w * 0.1 * this.k, -w * 0.14 * this.k); c.translate(a[0], a[1]); c.strokeStyle = col; c.lineWidth = w * 0.72; for (const p of L) c.stroke(p); if (q.hi) { const b = this.lit(-w * 0.14 * this.k, -w * 0.16 * this.k); c.translate(b[0], b[1]); c.strokeStyle = light(col, 0.7); c.lineWidth = w * 0.22; for (const p of L) c.stroke(p); } c.restore(); return this;
    }
    // เส้นหมึกหรือเส้นสีบาง
    i(d, w, col, a) { const c = this.c; c.save(); if (a !== undefined) c.globalAlpha *= a; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = col || INK; c.lineWidth = (w === undefined ? 2.4 : w) / this.k * (col ? 1 : this.bold); for (const q of Array.isArray(d) ? d : [d]) c.stroke(P2(q)); c.restore(); return this; }
    glow(x, y, r, col, a) { const c = this.c, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a === undefined ? 0.8 : a)); g.addColorStop(0.45, rgba(col, (a === undefined ? 0.8 : a) * 0.42)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); return this; }
    // วาดเฉพาะในกรอบ
    in(f) { const c = this.c; c.save(); if (this.inner) c.clip(P2(this.inner)); f(this); c.restore(); return this; }
    clip(d, f) { const c = this.c; c.save(); c.clip(P2(d)); f(this); c.restore(); return this; }
    fade(a, f) { const c = this.c; c.save(); c.globalAlpha *= a; f(this); c.restore(); return this; }
  }
  const rng = s => { let a = s * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  // เพิ่มชิ้นส่วน: ฟังก์ชัน (p, o) ในกล่อง ±45 -> ใช้เป็น p.ชื่อ(x, y, หมุน, ขนาด, o)
  const PARTS = {}, part = (name, f) => { PARTS[name] = f; Pen.prototype[name] = function (x, y, r, s, o) { return this.at(x || 0, y || 0, r, s, () => f(this, o || {})); }; };
  Object.assign(K, { Pen, INK, TAU, mix, rgba, dark, light, rng, C, E, R, poly, star, cap, soft, crescent, P2, PARTS, part });
  if (typeof module !== 'undefined') module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
