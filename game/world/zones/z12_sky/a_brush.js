// z12 เกาะลอยฟ้า: สีหลัก และพู่กันที่ใช้ร่วมกันในโซน (ภาพที่ลอยหรือขยับวาดครั้งเดียวเก็บไว้ แล้วเลื่อนทั้งแผ่น จึงเบาเครื่อง)
(function (root) {
  const A = root.AldriaMaps, W = root.AldriaWorld, { tone, ink, fade } = W;
  const C = { sky: '#7fc0ee', cloud: '#f4faff', grass: '#a9dc7a', stone: '#d8c8a4', cloth: '#ee7a4a', cream: '#fff3de', wood: '#d8a86a', gold: '#ffd766', blue: '#5a9fd8' };
  const Z = W.Z12 = { C, T0: ['#a3c0e6', '#cbdff5', '#e9f3fd', '#f8fcff', '#ffffff'], CL: '#86a9d2' };
  // คลังภาพของโซนนี้ ส่งให้ W.zone ใน art.js ที่เดียว ไม่ลงคลังกลาง ชื่อจึงไม่ทับโซนอื่น
  // ชุดกลางตัดกรอบภาพตามส่วนนิ่ง ถ้ามี live ต้องแต้มจุดจางที่มุมกรอบไว้ ไม่งั้นส่วนที่ขยับหายเมื่อฐานอยู่นอกจอ
  Z.S = {}; Z.add = o => { for (const k in o) { const d = o[k]; Z.S[k] = !d.live ? d : Object.assign({}, d, { draw(p, m, n) { const g = p.g, [a, b, c, e] = d.box; g.fillStyle = 'rgba(255,255,255,.012)'; g.fillRect(a + 1, b + 1, 3, 3); g.fillRect(c - 4, e - 4, 3, 3); d.draw(p, m, n); } }); } };
  // เมฆปุย: B = ก้อน [x, y, rx, ry]
  Z.cloud = (p, B, lw) => p.crown(B, Z.T0, { leaf: 1e9, lw: lw === undefined ? 3.6 : lw, line: Z.CL });
  // รูปปิดลงแสง: ทาสี ตัดขอบ เรียก fn วาดเงากับไฮไลต์ข้างใน แล้วตีเส้น
  Z.form = (p, d, c, lw, fn, line) => { const g = p.g, l = line || ink(c, 0.6); p.path(d, c, lw * 1.5, l); g.save(); g.clip(new Path2D(d)); fn(p); g.restore(); return p.path(d, null, lw * 0.75, l); };
  // ภาพนิ่งที่ใช้ซ้ำใน live: วาดลงแผ่นครั้งเดียวต่อขนาดจอ
  const KEEP = new Map();
  Z.blit = (p, key, box, draw, k) => { const g = p.g, m = g.getTransform(), s = Math.max(0.25, Math.min(3, Math.round(Math.hypot(m.a, m.b) * (k || 1) * 16) / 16)), id = key + '@' + s; let c = KEEP.get(id); if (!c) { if (KEEP.size > 70) KEEP.clear(); c = document.createElement('canvas'); c.width = Math.ceil((box[2] - box[0]) * s); c.height = Math.ceil((box[3] - box[1]) * s); const q = c.getContext('2d'); q.scale(s, s); q.translate(-box[0], -box[1]); draw(new A.Pen(q, A.mulberry32(A.hash(key, 12)))); KEEP.set(id, c); } g.drawImage(c, box[0], box[1], c.width / s, c.height / s); return p; };
  // ขนนกหนึ่งเส้น จากโคน (0,0) ชี้ลง ยาว l
  Z.feather = (p, x, y, l, w, a, c, tip) => p.at(x, y, 1, q => { const k = ink(c, 0.5); q.path(`M0 0C${-w} ${l * 0.18} ${-w} ${l * 0.72} 0 ${l}C${w} ${l * 0.72} ${w} ${l * 0.18} 0 0Z`, c, 3.4, k); if (tip) q.path(`M${-w * 0.62} ${l * 0.7}Q0 ${l * 0.62} ${w * 0.62} ${l * 0.7}Q${w * 0.34} ${l * 0.9} 0 ${l}Q${-w * 0.34} ${l * 0.9} ${-w * 0.62} ${l * 0.7}Z`, tip, 0); q.path(`M${-w * 0.42} ${l * 0.2}Q${-w * 0.5} ${l * 0.5} ${-w * 0.2} ${l * 0.78}`, null, 2.6, tone(c, 0.6)).seg([[0, l * 0.08], [0, l * 0.92]], 1.8, fade(k, 0.6)); }, a);
  // เชือกหย่อน
  Z.rope = (p, a, b, sag, w, c) => { const d = `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + sag * 2} ${b[0]} ${b[1]}`; c = c || '#e8d2a0'; return p.path(d, null, (w || 3) + 3.4, ink(c, 0.62)).path(d, null, w || 3, c); };
  // เสาไม้
  Z.pole = (p, x0, y0, x1, y1, w, c) => { const l = ink(c, 0.62); return p.seg([[x0, y0], [x1, y1]], w + 6, l).seg([[x0, y0], [x1, y1]], w, c).seg([[x0 - w * 0.24, y0], [x1 - w * 0.24, y1]], w * 0.3, tone(c, 0.42)); };
  // บอลลูนแบบมีริ้ว ยอดอยู่บน คอบอลลูนที่ (0, 0)
  Z.balloon = (p, r, Q, o) => { o = o || {}; const h = r * 2.25, cy = -r * 1.32, d = `M${-r * 0.2} 0C${-r * 0.42} ${-r * 0.42} ${-r} ${-r * 0.72} ${-r} ${cy}C${-r} ${cy - r * 0.62} ${-r * 0.55} ${-h} 0 ${-h}C${r * 0.55} ${-h} ${r} ${cy - r * 0.62} ${r} ${cy}C${r} ${-r * 0.72} ${r * 0.42} ${-r * 0.42} ${r * 0.2} 0Z`, l = ink(Q[0], 0.6);
    Z.form(p, d, Q[0], 5.4, q => { const K = [1, 0.74, 0.44, 0.15]; K.forEach((k, i) => q.path(`M${-r * 0.2 * k} 4C${-r * 0.42 * k} ${-r * 0.42} ${-r * k} ${-r * 0.72} ${-r * k} ${cy}C${-r * k} ${cy - r * 0.62} ${-r * 0.55 * k} ${-h} 0 ${-h}C${r * 0.55 * k} ${-h} ${r * k} ${cy - r * 0.62} ${r * k} ${cy}C${r * k} ${-r * 0.72} ${r * 0.42 * k} ${-r * 0.42} ${r * 0.2 * k} 4Z`, Q[i % Q.length], 2.4, fade(l, 0.7))); q.ell(r * 0.62, cy + r * 0.1, r * 0.66, r * 1.25, 'rgba(46,24,90,.17)', 0, null, 0.12).ell(r * 0.2, -r * 0.2, r * 1.1, r * 0.5, 'rgba(46,24,90,.16)', 0).ell(-r * 0.46, cy - r * 0.42, r * 0.3, r * 0.44, 'rgba(255,250,225,.42)', 0, null, 0.4); if (o.band) q.path(`M${-r * 1.1} ${cy + r * 0.12}Q0 ${cy + r * 0.52} ${r * 1.1} ${cy + r * 0.12}L${r * 1.1} ${cy + r * 0.34}Q0 ${cy + r * 0.76} ${-r * 1.1} ${cy + r * 0.34}Z`, o.band, 3, ink(o.band, 0.5)); if (o.mark) q.at(-r * 0.05, cy - r * 0.16, r / 60, o.mark); }, l);
    p.path(`M${-r * 0.2} -3L${r * 0.2} -3L${r * 0.16} ${r * 0.13}L${-r * 0.16} ${r * 0.13}Z`, tone(Q[0], -0.2), 3.6, l).dot(0, -h - 3, 5, C.gold, 3, ink(C.gold, 0.55)); return p; };
  // ปีกคู่ (หลังคน)   c = สีขน
  Z.wings = (c, s, up) => p => { s = s || 1; for (const k of [-1, 1]) p.at(k * 12, -56, [k * s, s], q => { for (let i = 5; i >= 0; i--) Z.feather(q, 6 + i * 6.5, -8 + (up ? -i * 2 : i * 0.5), 40 - i * 2.4, 8.4, -0.35 - i * (up ? 0.3 : 0.17), i % 2 ? c : tone(c, 0.3), tone(c, -0.24)); q.path('M0 -8Q18 -24 44 -10Q48 0 38 4Q16 0 2 10Z', tone(c, 0.24), 3.6, ink(c, 0.55)).path('M6 -8Q20 -18 38 -9', null, 3, tone(c, 0.6)); }); };
  // จะงอยปากบนหน้าคน
  Z.beak = (c, s) => p => { s = s || 1; p.path(`M${10 - 9 * s} -82Q10 ${-88 - 2 * s} ${10 + 9 * s} -82Q${12 + 4 * s} ${-74 + 3 * s} ${11} ${-70 + 5 * s}Q${10 - 5 * s} ${-75 + 3 * s} ${10 - 9 * s} -82Z`, c, 3.4, ink(c, 0.6)).path(`M${10 - 5 * s} -82Q10 -86 ${10 + 3 * s} -82`, null, 2.4, tone(c, 0.6)); };
})(typeof self !== 'undefined' ? self : this);
