// warn.js — วงเตือนบนพื้น: ขอบแดงส้มมีฟัน ถมลายขีดทแยง เต็มเมื่อไรโดนเมื่อนั้น   ท่าตายใช้แถบอันตรายกับกะโหลก
// วาดเป็นชุด: พื้นของทุกวงถมรวมครั้งเดียว ซ้อนกันกี่วงสีก็ไม่ทึบ แล้วค่อยลากขอบทีละวง วงที่ใกล้โดนอยู่บนสุด
// q = { shape, x, y, r, r0, angle, len, wid, half, n, spread, safe: [{x,y,r}], element, status, lethal, k: 0..1, left: วินาทีที่เหลือ, t, seed, poly }
(function (root) {
  const A = root.AldriaFoeFx, { TAU, TILT, PI, INK, HOT, DEEP, EMBER, CREAM, COOL, el, cl, rnd, rgba, mix, sprite, icon, onFloor, skull, canvas, span, at, path } = A.K, { sin, cos, max, min, floor, round, abs, hypot } = Math, SHINE = '#ffdcae';      // เส้นสว่างกลางขอบแดง: หมึกเข้มติดกับเส้นสว่างเสมอ พื้นสีไหนหรือเป็นขาวดำก็ยังเห็น

  // เส้นทางของรูป บนพื้นจริง (ก่อนกดแบน) ขยายตามความคืบหน้า k   ทุกรูปวนทางเดียวกัน จึงถมรวมกันได้ในครั้งเดียว
  function shape(g, q, k) {
    if (k <= 0) return; const { x, y } = q;
    if (q.shape === 'circle' || q.shape === 'song') { g.moveTo(x + q.r * k, y); g.arc(x, y, q.r * k, 0, TAU); }
    else if (q.shape === 'ring') { g.moveTo(x + q.r, y); g.arc(x, y, q.r, 0, TAU); const r = q.r - (q.r - q.r0) * k; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU, true); }
    else if (q.shape === 'line') strip(g, x, y, q.angle, 0, q.len * k, q.wid / 2);
    else if (q.shape === 'cross') for (const a of [q.angle + PI / 4, q.angle - PI / 4]) strip(g, x, y, a, -q.len * k, q.len * k, q.wid / 2);
    else if (q.shape === 'fan') for (let i = 0; i < q.n; i++) { const a = q.angle + (i - (q.n - 1) / 2) * q.spread, c = cos(a), s = sin(a), L = q.len * k, w0 = q.wid * 0.22, w1 = w0 + (q.wid / 2 - w0) * k; g.moveTo(x + s * w0, y - c * w0); g.lineTo(x + c * L + s * w1, y + s * L - c * w1); g.lineTo(x + c * L - s * w1, y + s * L + c * w1); g.lineTo(x - s * w0, y + c * w0); g.closePath(); }
    else if (q.shape === 'cone') {
      if (q.poly) { const P = q.poly; g.moveTo(x, y); for (const p of P) { const L = min(p[2], q.len * k); g.lineTo(x + p[0] * L, y + p[1] * L); } g.closePath(); return; }
      const r0 = min(q.r0 || 0, q.len * k); g.moveTo(x + cos(q.angle - q.half) * r0, y + sin(q.angle - q.half) * r0); g.arc(x, y, q.len * k, q.angle - q.half, q.angle + q.half); if (r0) g.arc(x, y, r0, q.angle + q.half, q.angle - q.half, true); g.closePath();
    }
  }
  function strip(g, x, y, a, l0, l1, w) { const c = cos(a), s = sin(a); g.moveTo(x + c * l0 + s * w, y + s * l0 - c * w); g.lineTo(x + c * l1 + s * w, y + s * l1 - c * w); g.lineTo(x + c * l1 - s * w, y + s * l1 + c * w); g.lineTo(x + c * l0 - s * w, y + s * l0 + c * w); g.closePath(); }

  // ---------- ฟันตามขอบ ชี้เข้าข้างใน
  function arcTeeth(g, x, y, r, a0, a1, h, ph) { const n = max(3, round((a1 - a0) * r / 31)), st = (a1 - a0) / n, d = st * 0.3; for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5 + (ph || 0)) * st, b = a + d * 0.7; g.moveTo(x + cos(a - d) * r, y + sin(a - d) * r); g.lineTo(x + cos(a + d) * r, y + sin(a + d) * r); g.lineTo(x + cos(b) * (r - h), y + sin(b) * (r - h)); g.closePath(); } }
  function sideTeeth(g, x, y, a, l0, l1, w, h, ph) { const c = cos(a), s = sin(a), n = floor((l1 - l0) / 34), P = (l, d) => [x + c * l - s * d, y + s * l + c * d]; for (let i = 0; i < n; i++) { const l = l0 + 14 + ((i + ph) % n) * 34; for (const m of [-1, 1]) { const p = [P(l - 9, w * m), P(l + 9, w * m), P(l + 13, (w - h) * m)]; g.moveTo(p[0][0], p[0][1]); g.lineTo(p[m < 0 ? 1 : 2][0], p[m < 0 ? 1 : 2][1]); g.lineTo(p[m < 0 ? 2 : 1][0], p[m < 0 ? 2 : 1][1]); g.closePath(); } } }
  const toothH = r => cl(r * 0.115, 7, 17);
  function teeth(g, q, ph) {
    if (q.shape === 'circle' || q.shape === 'ring') arcTeeth(g, q.x, q.y, q.r, 0, TAU, toothH(q.r), ph * 0.2);
    else if (q.shape === 'line') sideTeeth(g, q.x, q.y, q.angle, 0, q.len, q.wid / 2, cl(q.wid * 0.17, 6, 16), ph);
    else if (q.shape === 'cross') for (const a of [q.angle + PI / 4, q.angle - PI / 4]) sideTeeth(g, q.x, q.y, a, -q.len, q.len, q.wid / 2, cl(q.wid * 0.17, 6, 16), 0.5);
    else if (q.shape === 'cone' && !q.poly) arcTeeth(g, q.x, q.y, q.len, q.angle - q.half, q.angle + q.half, toothH(q.len * 0.5), 0);
  }

  // ---------- ลายถม (อยู่กับพื้น ไม่เลื่อนตามกล้อง)
  let HATCH = null, BAND = null;
  const tile = (n, fn) => { const c = canvas(n, n), g = c.getContext('2d'); fn(g, n); return c; };
  const hatch = g => g.createPattern(HATCH || (HATCH = tile(22, (c, n) => { c.fillStyle = rgba('#ff5a1e', 0.36); c.fillRect(0, 0, n, n); c.strokeStyle = rgba('#7a0a10', 0.42); c.lineWidth = 4.6; c.beginPath(); for (const d of [-n, 0, n]) { c.moveTo(d - 2, n + 2); c.lineTo(d + n + 2, -2); } c.stroke(); })), 'repeat');
  const band = g => g.createPattern(BAND || (BAND = tile(72, (c, n) => { c.fillStyle = rgba('#3a0410', 0.62); c.fillRect(0, 0, n, n); c.fillStyle = rgba('#ff2a1c', 0.62); c.beginPath(); for (const d of [-n, 0, n]) { c.moveTo(d, n); c.lineTo(d + n / 2, n); c.lineTo(d + n * 1.5, 0); c.lineTo(d + n, 0); c.closePath(); } c.fill(); })), 'repeat');

  // ---------- ขอบวงกลม: อบเก็บไว้ต่อรัศมี  hot = ใกล้โดนแล้ว ขอบเป็นสีครีม
  const rim = (r, hot) => { r = round(r); return sprite('rim' + r + (hot ? 'h' : ''), -r - 8, -r * TILT - 6, r + 8, r * TILT + 6, g => {
    g.scale(1, TILT); g.lineJoin = 'round'; g.beginPath(); arcTeeth(g, 0, 0, r, 0, TAU, toothH(r), 0); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.lineWidth = 11; g.stroke();
    g.beginPath(); arcTeeth(g, 0, 0, r, 0, TAU, toothH(r), 0); g.fillStyle = hot ? CREAM : HOT; g.fill(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.lineWidth = 5; g.strokeStyle = hot ? CREAM : HOT; g.stroke(); if (!hot) { g.beginPath(); g.arc(0, 0, r + 0.6, 0, TAU); g.lineWidth = 1.9; g.strokeStyle = SHINE; g.stroke(); }
  }); };

  const big = q => (q.shape === 'circle' || q.shape === 'ring' ? q.r : q.shape === 'line' ? q.wid * 0.75 : q.len * 0.3);
  // จุดที่วางเครื่องหมาย
  function spots(q) {
    if (q.shape === 'circle') return [[q.x, q.y]]; if (q.shape === 'cross') return [[q.x, q.y]]; const c = cos(q.angle), s = sin(q.angle);
    if (q.shape === 'line') return [[q.x + c * q.len * 0.5, q.y + s * q.len * 0.5]]; if (q.shape === 'cone') return [[q.x + c * min(q.len * 0.62, 380), q.y + s * min(q.len * 0.62, 380)]]; return [];
  }
  // ลูกศรวิ่งไปตามเส้น บอกว่ามาทางไหน
  function chevrons(g, x, y, a, len, w, t, k) { const n = max(1, floor(len / 92)); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < n; i++) { const l = ((i + (t * 1.5) % 1) / n) * len; if (l < 18 || l > len - 10) continue; const q = min(w * 0.52, 38); g.moveTo(l - q * 0.55, -q); g.lineTo(l + q * 0.2, 0); g.lineTo(l - q * 0.55, q); } g.lineWidth = 10; g.strokeStyle = rgba(INK, 0.5); g.stroke(); g.lineWidth = 5; g.strokeStyle = rgba(CREAM, 0.55 + 0.35 * k); g.stroke(); g.restore(); }

  // ---------- ทั้งชุด   g ตั้งให้ 1 หน่วย = 1 พิกเซลโลกแล้ว   o = { t, detail: 0–2, calm, view: {x0,y0,x1,y1} ในหน่วยจอ }
  function warns(g, L, o) {
    if (!L.length) return; const t = o.t, soft = L.filter(q => !q.lethal && !q.harmless && q.shape !== 'room' && q.shape !== 'song' && q.k < 1), hard = L.filter(q => q.lethal || q.shape === 'room'); g.save(); g.lineJoin = g.lineCap = 'round';
    for (const q of hard) if (q.shape === 'room') room(g, q, o);
    g.save(); g.scale(1, TILT);
    if (soft.length) {
      const go = (k, st) => { g.beginPath(); for (const q of soft) shape(g, q, k ? q.k : 1); g.fillStyle = st; g.fill(); };
      go(0, rgba('#d4200f', 0.17)); go(1, hatch(g));
      soft.sort((a, b) => b.left - a.left); const many = soft.length > 14;
      for (const q of soft) {
        const hot = q.left < 0.2, ph = q.t * 0.6;
        if (q.shape === 'circle') { const e = rim(q.r, hot); g.save(); g.scale(1, 1 / TILT); g.drawImage(e.cv, q.x + e.x, q.y * TILT + e.y, e.w, e.h); g.restore(); }
        else if (q.shape === 'fan') {      // แนวกระสุน: เส้นประวิ่งตามทางที่ลูกจะไป
          g.beginPath(); for (let i = 0; i < q.n; i++) { const a = q.angle + (i - (q.n - 1) / 2) * q.spread, c = cos(a), s = sin(a), f = q.r0 || 0; g.moveTo(q.x + c * f, q.y + s * f); g.lineTo(q.x + c * q.len, q.y + s * q.len); }
          g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.setLineDash([26, 14]); g.lineDashOffset = -t * 150; g.lineWidth = 4.6; g.strokeStyle = hot ? CREAM : HOT; g.stroke(); g.setLineDash([]);
          g.beginPath(); for (let i = 0; i < q.n; i++) { const a = q.angle + (i - (q.n - 1) / 2) * q.spread, c = cos(a), s = sin(a), L2 = q.len + 8, w = 15; g.moveTo(q.x + c * L2, q.y + s * L2); g.lineTo(q.x + c * (L2 - 26) - s * w, q.y + s * (L2 - 26) + c * w); g.lineTo(q.x + c * (L2 - 18), q.y + s * (L2 - 18)); g.lineTo(q.x + c * (L2 - 26) + s * w, q.y + s * (L2 - 26) - c * w); g.closePath(); } g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.fillStyle = hot ? CREAM : HOT; g.fill();
        } else {
          const e = () => { g.beginPath(); shape(g, q, 1); }; if (!many || hot) { g.beginPath(); teeth(g, q, ph); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); } e(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke();
          if (!many || hot) { g.beginPath(); teeth(g, q, ph); g.fillStyle = hot ? CREAM : HOT; g.fill(); } e(); g.lineWidth = 5; g.strokeStyle = hot ? CREAM : HOT; g.stroke(); if (!hot) { g.lineWidth = 1.7; g.strokeStyle = SHINE; g.stroke(); }
          if (q.shape === 'line') chevrons(g, q.x, q.y, q.angle, q.len, q.wid * 0.62, o.calm ? 0 : t, q.k);
        }
        if (q.mark) { g.save(); g.translate(q.x, q.y); g.rotate(o.calm ? 0.4 : t * 1.3); g.beginPath(); for (let i = 0; i < 4; i++) { g.rotate(PI / 2); g.moveTo(q.r + 30, -15); g.lineTo(q.r + 9, 0); g.lineTo(q.r + 30, 15); } g.lineWidth = 13; g.strokeStyle = INK; g.stroke(); g.lineWidth = 6.4; g.strokeStyle = hot ? CREAM : HOT; g.stroke(); g.restore(); }
        // ขอบหน้าของส่วนที่เต็มแล้ว
        if (q.k > 0.03 && q.shape !== 'fan') { g.beginPath(); shape(g, q, q.k); g.lineWidth = many ? 2.4 : 3.4; g.strokeStyle = rgba(CREAM, 0.5 + 0.5 * q.k); g.stroke(); }
      }
      g.save(); g.scale(1, 1 / TILT); for (const q of soft) if (q.status && o.detail > 0 && !many && big(q) > 48) for (const [x, y] of spots(q)) onFloor(g, icon(q.status), x, y, cl(big(q) / 78, 0.8, 1.9) * (1 + 0.06 * sin(t * 7)), 0.9); g.restore();
    }
    for (const q of hard) if (q.shape !== 'room') lethal(g, q, o);
    g.restore(); g.restore();
  }

  // ท่าตายที่มีรูป (กรวยลมหายใจลาวา เส้น วง): แถบอันตรายวิ่ง ขอบสามชั้น กะโหลกเรียงตามแนว
  function lethal(g, q, o) {
    if (q.k >= 1) return; const t = o.t, bl = o.calm ? 0.5 : 0.5 + 0.5 * sin(t * (7 + 11 * q.k)); g.save(); g.beginPath(); shape(g, q, 1); g.fillStyle = rgba('#3a0410', 0.34); g.fill();
    g.save(); g.beginPath(); shape(g, q, q.k); g.clip(); const d = o.calm ? 0 : (t * 60) % 72; g.translate(d, 0); g.fillStyle = band(g); g.beginPath(); g.translate(-d, 0); shape(g, q, q.k); g.translate(d, 0); g.fill(); g.restore();
    const e = k => { g.beginPath(); shape(g, q, k); }; e(1); g.lineWidth = 20; g.strokeStyle = INK; g.stroke(); g.lineWidth = 12; g.strokeStyle = '#ff1f1f'; g.stroke(); g.setLineDash([30, 22]); g.lineDashOffset = o.calm ? 0 : -t * 110; g.lineWidth = 5; g.strokeStyle = '#ffffff'; g.stroke(); g.setLineDash([]);
    e(q.k); g.lineWidth = 7; g.strokeStyle = rgba('#ffffff', 0.65 + 0.35 * bl); g.stroke(); g.restore();
    g.save(); g.scale(1, 1 / TILT); const S = []; if (q.shape === 'circle') S.push([q.x, q.y, 2.2]); else for (const [m, f] of q.shape === 'cone' ? [[0, 0.24], [-0.5, 0.46], [0.5, 0.46], [0, 0.62], [-0.62, 0.86], [0.62, 0.86]] : [[0, 0.26], [0, 0.5], [0, 0.78]]) { const L = min(q.len, 900) * f + 50, w = q.angle + m * (q.half || 0), P = q.poly && q.poly[round((m + 1) / 2 * (q.poly.length - 1))]; if (!P || P[2] > L + 40) S.push([q.x + cos(w) * L, q.y + sin(w) * L, 1 + f * 1.2]); }
    for (const [x, y, k] of S) onFloor(g, skull(), x, y, k * (1 + 0.1 * bl), 0.88); g.restore();
  }

  // ทั้งห้อง: มืดลง แถบอันตรายวิ่ง ยกเว้นที่ปลอดภัย
  function room(g, q, o) {
    if (q.k >= 1) return; const V = o.view, t = o.t; g.save(); g.scale(1, TILT); g.beginPath(); g.rect(V.x0, V.y0 / TILT, V.x1 - V.x0, (V.y1 - V.y0) / TILT); for (const s of q.safe || []) { g.moveTo(s.x + s.r, s.y); g.arc(s.x, s.y, s.r, 0, TAU, true); }
    g.fillStyle = rgba('#2a0208', 0.26 + 0.2 * q.k); g.fill('evenodd'); g.save(); g.clip('evenodd'); const d = o.calm ? 0 : (t * 70) % 72; g.translate(d, 0); g.globalAlpha *= 0.28 + 0.6 * q.k; g.fillStyle = band(g); g.fillRect(V.x0 - 80, V.y0 / TILT, V.x1 - V.x0 + 160, (V.y1 - V.y0) / TILT); g.restore();
    // ตารางกะโหลกห่างๆ ให้รู้ว่าทั้งพื้นตายหมด
    g.scale(1, 1 / TILT); const N = 330; for (let gy = floor(V.y0 / TILT / N); gy <= V.y1 / TILT / N; gy++) for (let gx = floor(V.x0 / N); gx <= V.x1 / N; gx++) { const x = gx * N + (gy & 1 ? N / 2 : 0) + 40, y = gy * N + 60; if ((q.safe || []).some(s => hypot(s.x - x, s.y - y) < s.r + 70)) continue; onFloor(g, skull(), x, y, 1.05 + 0.5 * q.k, 0.35 + 0.5 * q.k); }
    g.restore();
  }

  // ที่ปลอดภัย: วงเรียบสีเย็น ลูกศรชี้เข้า   ตรงข้ามกับวงเตือนทุกอย่าง จึงไม่มีวันสับสน
  function safe(g, s, o) {
    const t = o.t, b = o.calm ? 0.5 : 0.5 + 0.5 * sin(t * 6), r = s.r; g.save(); g.scale(1, TILT); g.beginPath(); g.arc(s.x, s.y, r, 0, TAU); g.fillStyle = s.bell ? rgba('#12264a', 0.5) : rgba('#0f3a44', 0.34); g.fill(); g.fillStyle = rgba('#8ff4ff', 0.14 + 0.12 * b); g.fill();
    g.lineWidth = 14; g.strokeStyle = '#0c2430'; g.stroke(); g.lineWidth = 7; g.strokeStyle = COOL; g.stroke(); g.beginPath(); g.arc(s.x, s.y, r - 13, 0, TAU); g.lineWidth = 3; g.strokeStyle = rgba('#ffffff', 0.8); g.stroke();
    g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, c = cos(a), n = sin(a), L = r + 34 - 12 * b, P = (l, d) => [s.x + c * l - n * d, s.y + n * l + c * d]; for (const [l, d] of [[L, -16], [L - 24, 0], [L, 16]]) { const p = P(l, d); d === -16 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]); } } g.lineWidth = 14; g.strokeStyle = '#0c2430'; g.stroke(); g.lineWidth = 7; g.strokeStyle = COOL; g.stroke(); g.restore();
    onFloor(g, icon('โล่'), s.x, s.y, cl(r / 80, 0.9, 1.6), 0.85);
  }
  // ลูกศรเด้งเหนือที่ปลอดภัย (ชั้นบน)
  function safeTop(g, s, o) { const y = s.y * TILT - (s.bell ? 40 : 78) - (o.calm ? 0 : 12 * abs(sin(o.t * 4.4))); at(g, s.x, y, 0, 1, 1, () => { path(g, 'M-11 -34L11 -34L11 -8L25 -8L0 18L-25 -8L-11 -8Z', COOL, 5.5, '#0c2430'); path(g, 'M-6 -29L-6 -4', null, 4, '#ffffff'); }); }

  A.W = { shape, warns, safe, safeTop, rim, arcTeeth, spots, hatch, band };
})(typeof self !== 'undefined' ? self : globalThis);
