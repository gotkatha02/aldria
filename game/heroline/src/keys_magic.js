// keys_magic.js — ร่ายเวท: scepter orb tome lantern bell lute torch   วิธีเขียนอยู่ที่หัวไฟล์ keys.js   ตรวจ: node game/heroline/tools/holds.js check scepter,orb,tome,lantern,bell,lute,torch
(function (root) {
  const L = root.AldriaHeroLine, K = L.KEYS, { sin, cos, PI, TAU, lerp, clamp, mix } = L.M;

  // ---- ปากกาแสง (หน่วยของตัว)  สีอ่านจากอาวุธชิ้นที่ถืออยู่จริง จึงเข้ากับทุกชื่อไอเท็ม
  const GEM = 11, INK = '#2c1018', CREAM = '#fffbe2', step = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const tint = (i, m, tone) => { const t = i.h.maps && i.h.maps.weapon, n = (t ? t[m || GEM] : m || GEM) * 16 + (tone === undefined ? 1 : tone) * 4, p = i.h.pal; return '#' + [0, 1, 2].map(k => p[n + k].toString(16).padStart(2, '0')).join(''); };
  const fade = (c, a) => c + Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0'), pale = (c, k) => mix(c, CREAM, k === undefined ? 0.6 : k);
  const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
  // แสงเรืองแบบการ์ตูน: วงคมซ้อนกันสามชั้น ข้างในสว่างกว่า
  const bloomL = (g, p, r, c, a) => { const q = pale(c, 0.62); return [() => { const s = g.createRadialGradient(p[0], p[1], r * 0.5, p[0], p[1], r * 1.12); s.addColorStop(0, fade(q, a * 0.62)); s.addColorStop(1, fade(q, 0)); disc(g, p[0], p[1], r * 1.12, s); }, () => disc(g, p[0], p[1], r * 0.78, fade(q, a * 0.42)), () => disc(g, p[0], p[1], r * 0.58, fade(pale(c, 0.86), a * 0.8))]; }, bloom = (...a) => { for (const f of bloomL(...a)) f(); };
  // วาดชั้นแสง A (หลังไปหน้า) แทรกไว้หลังตัวละครที่วาดไปแล้ว หน้ากับผมจึงไม่ซีด  แล้วทาบด้านหน้าอีกบางๆ แรง k ให้เห็นว่าแสงต้องตัว
  const halo = (g, k, A) => { g.save(); g.globalCompositeOperation = 'destination-over'; for (let j = A.length - 1; j >= 0; j--) A[j](); g.restore(); if (k) { g.save(); g.globalAlpha = k; for (const f of A) f(); g.restore(); } };
  // แสงไฟนุ่มไม่มีขอบ ใช้กับไฟดวงใหญ่ที่อยู่ใกล้หน้า
  const aura = (g, p, r, c, a) => { const s = g.createRadialGradient(p[0], p[1], r * 0.12, p[0], p[1], r); s.addColorStop(0, fade(pale(c, 0.45), a)); s.addColorStop(0.45, fade(pale(c, 0.2), a * 0.55)); s.addColorStop(1, fade(c, 0)); disc(g, p[0], p[1], r, s); };
  // แสงแตกแฉกหลังดวงไฟ
  const burst = (g, p, r0, r1, n, rot, c, w) => { g.fillStyle = c; g.beginPath(); for (let j = 0; j < n; j++) { const a = rot + j * TAU / n, r = lerp(r0, r1, j % 2 ? 0.62 : 1), b = (w || 0.9) * PI / n * 0.5; g.moveTo(p[0] + cos(a - b) * r0, p[1] + sin(a - b) * r0); g.lineTo(p[0] + cos(a) * r, p[1] + sin(a) * r); g.lineTo(p[0] + cos(a + b) * r0, p[1] + sin(a + b) * r0); } g.fill(); };
  const ring = (g, p, rx, ry, w, c, rot, a0, a1) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.ellipse(p[0], p[1], Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, a0 || 0, a1 === undefined ? TAU : a1); g.stroke(); };
  // ประกายสี่แฉกมีเส้นขอบ
  const spark = (g, x, y, r, c, line, rot) => { g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * PI / 4 + (rot || 0) - PI / 2, k = j % 2 ? r * 0.28 : r; g[j ? 'lineTo' : 'moveTo'](x + cos(a) * k, y + sin(a) * k); } g.closePath(); if (line) { g.lineJoin = 'round'; g.lineWidth = 2.1; g.strokeStyle = line; g.stroke(); } g.fillStyle = c; g.fill(); };
  // มือว่าง (ข้างที่ไม่ได้ถืออาวุธ) อยู่ตรงไหนบนจอ
  const palm = i => i.h.pup.pr(i.P.ra[i.h.w.main === 'l' ? 1 : 0][2]);
  const mid = i => { const R = i.h.pup.R; return (R.hz + R.lz * 0.6) * R.ca - (R.hx + R.lx * 0.6) * R.sa; };      // ความลึกของกลางลำตัว มือที่อยู่หลังตัวไม่ต้องวาดแสง
  const headAt = i => { const R = i.h.pup.R, q = i.h.pup.pr([R.hx + R.lx, -96.6 + R.drop + R.dip, R.hz + R.lz]); return [q[0], q[1] + (i.P.head || 0)]; };
  // แสงขนาด r ที่ลอยเหนือมือว่าง up หน่วย โผล่ให้เห็นแค่ไหน 0-1: อยู่หลังตัวหรือใกล้หน้าแล้วค่อยๆ จาง ไม่ดับวูบ ไม่ทับหน้า
  const seen = (i, p, up, r) => { const h = headAt(i), a = i.h.pup.R.a, x = p[0] - h[0], y = p[1] - (up || 0) - h[1], q = r || 6, d = Math.min(Math.hypot(x, y) - 14 - q * 0.5, cos(a) > -0.15 ? Math.hypot(x - 8 * sin(a), y - 6) - 12 - q : 99); return Math.max(step(-6, 1, p[2] - mid(i)), Math.min(Math.max(step(17, 26, Math.abs(p[0])), step(-70, -80, p[1] - (up || 0))), step(-3, 4, d))); };
  // วาดโดยเว้นหัวไว้ เหมือนเส้นอ้อมไปหลังหัว
  const offHead = (g, i, fn) => { const q = headAt(i); g.save(); g.beginPath(); g.rect(-300, -400, 600, 600); g.ellipse(q[0], q[1], 17.5, 18, 0, 0, TAU); g.clip('evenodd'); fn(); g.restore(); };
  // ดาวเวทเล็กเหนือฝ่ามือว่าง  k = ขนาด
  const mote = (g, i, c, k, up) => { const p = palm(i), v = seen(i, p, up || 9, 3.2 * k); if (v < 0.03) return; g.globalAlpha = v; const w = i.P.u * TAU, q = [p[0], p[1] - (up || 9) - sin(w) * 0.9]; bloom(g, q, 7.6 * k, c, 0.8); spark(g, q[0], q[1], (4.2 + 0.5 * sin(w * 2)) * k, CREAM, mix(c, INK, 0.55), 0.3 * sin(w)); g.globalAlpha = 1; };
  // หางแสงตามมือว่างที่วนเป็นวง  r = รัศมีวง  ปลายหางจางและเรียวลง
  const swirl = (g, i, c, r, span) => { const p = palm(i), v = seen(i, p, 9 + r * 0.3, r + 2); if (v < 0.03) return; g.globalAlpha = v; const w = i.P.u * TAU, o = [p[0] - cos(w) * 2, p[1] - 9 - r * 0.3 + sin(w) * 2], n = 12; g.lineCap = 'round'; for (const [k, e] of [[1.7, mix(c, INK, 0.5)], [0, pale(c, 0.78)]]) for (let j = 0; j < n; j++) { const a = -w - (span || 4.2) * (1 - j / n), b = a + (span || 4.2) / n, t = (j + 1) / n; g.lineWidth = 0.6 + 2.2 * t + k; g.strokeStyle = fade(e, 0.25 + 0.75 * t); g.beginPath(); g.ellipse(o[0], o[1], r, r * 0.72, -0.35, -a, -b, true); g.stroke(); } spark(g, o[0] + cos(-w) * r, o[1] - sin(-w) * r * 0.72, 3.6, CREAM, mix(c, INK, 0.55), w); g.globalAlpha = 1; };
  // อักขระสมมุติ 5 ตัว (เพชร จันทร์เสี้ยว ก้นหอย ตะวัน สามเหลี่ยม)   วงเวท: สองวงกับดาวเจ็ดแฉกหมุนสวนกัน
  const curve = (n, f) => { const o = []; for (let j = 0; j <= n; j++) o.push(...f(j / n)); return o; }, RUNES = [
    [[0, -1, 0.72, 0, 0, 1, -0.72, 0, 0, -1], [0, -0.12, 0, 0.12]], [curve(9, t => { const a = 0.9 + t * 4.5; return [cos(a), sin(a)]; }).concat(curve(7, t => { const a = 5.1 - t * 3.9; return [0.38 + 0.62 * cos(a), 0.62 * sin(a)]; }))],
    [curve(14, t => { const a = t * 9.6; return [t * cos(a), t * sin(a)]; })], [curve(10, t => [0.46 * cos(t * TAU), 0.46 * sin(t * TAU)]), [0, -1, 0, -0.8], [0, 0.8, 0, 1], [-1, 0, -0.8, 0], [0.8, 0, 1, 0]], [[0, -0.95, 0.9, 0.7, -0.9, 0.7, 0, -0.95], [0, 0.02, 0, 0.26]]];
  const rune = (g, x, y, s, n, c, line, a) => { g.lineCap = g.lineJoin = 'round'; const A = g.globalAlpha; g.globalAlpha = A * a; g.beginPath(); for (const q of RUNES[n % 5]) for (let j = 0; j < q.length; j += 2) g[j ? 'lineTo' : 'moveTo'](x + q[j] * s, y + q[j + 1] * s); g.lineWidth = s * 0.3 + 2.4; g.strokeStyle = line; g.stroke(); g.lineWidth = s * 0.3 + 0.5; g.strokeStyle = c; g.stroke(); g.globalAlpha = A; };
  const sigil = (g, p, r, rot, c, a) => { const ln = mix(c, INK, 0.5), hi = pale(c, 0.75); g.lineJoin = 'round'; const A = g.globalAlpha; g.globalAlpha = A * a; disc(g, p[0], p[1], r, fade(pale(c, 0.5), 0.34)); const d = () => { g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.moveTo(p[0] + r * 0.76, p[1]); g.arc(p[0], p[1], r * 0.76, 0, 7); for (let j = 0; j < 8; j++) { const q = -rot + j * 2 * TAU / 7; g[j ? 'lineTo' : 'moveTo'](p[0] + cos(q) * r * 0.76, p[1] + sin(q) * r * 0.76); } for (let j = 0; j < 8; j++) { const q = rot + j * TAU / 8; g.moveTo(p[0] + cos(q) * r * 0.8, p[1] + sin(q) * r * 0.8); g.lineTo(p[0] + cos(q) * r * 0.96, p[1] + sin(q) * r * 0.96); } }; d(); g.lineWidth = 2.7; g.strokeStyle = ln; g.stroke(); d(); g.lineWidth = 1.15; g.strokeStyle = hi; g.stroke(); g.globalAlpha = A; };
  // เปลวไฟสามชั้น: ขอบ ตัว ไส้   p = โคน  h สูง  w กว้างครึ่ง  lean = เอียง (เรเดียน)  bend = ปลายลู่ (-1 ถึง 1)  t = จังหวะไหว (วนครบเมื่อเพิ่ม TAU)  C = [เส้น ขอบ ตัว ไส้ ไส้ใน]
  const fire = (g, p, h, w, lean, bend, t, C) => {
    const ca = cos(lean), sa = sin(lean), at = (a, b) => { b += bend * h * 0.62 * Math.pow(Math.max(0, a / h), 1.7); return [p[0] + b * ca + a * sa, p[1] + b * sa - a * ca]; };
    const shape = (k, dy, tg) => { const H = h * k, W = w * k, q = (a, b) => at(a * H + dy * h, b * W), r = 0.62 + 0.07 * sin(t * 2 + 1), l = 0.76 + 0.08 * sin(t * 2 + 3.4), s = 0.22 * sin(t), P = new Path2D(), to = (a, b, c) => P.quadraticCurveTo(...a, ...b, ...(c || [])); P.moveTo(...q(-0.17, 0)); P.bezierCurveTo(...q(-0.17, 0.62), ...q(0.02, 1.06), ...q(0.24, 0.98)); if (tg) { to(q(0.42, 0.98), q(r, 0.78 + s * 0.6)); to(q(0.47, 0.72), q(0.46, 0.42)); } P.bezierCurveTo(...q(0.62, tg ? 0.3 : 0.86), ...q(0.78, 0.34 + s), ...q(1 + 0.05 * sin(t * 3), s * 1.5)); P.bezierCurveTo(...q(0.8, -0.16 + s), ...q(0.62, tg ? -0.14 : -0.86), ...q(tg ? 0.48 : 0.3, tg ? -0.42 : -0.98)); if (tg) { to(q(0.56, -0.62), q(l, -0.72 + s * 0.8)); to(q(0.46, -1.02), q(0.24, -1)); } P.bezierCurveTo(...q(0.02, -1.06), ...q(-0.17, -0.62), ...q(-0.17, 0)); P.closePath(); return P; };
    g.lineJoin = 'round'; const A = shape(1, 0, 1); g.lineWidth = 3; g.strokeStyle = C[0]; g.stroke(A); g.fillStyle = C[1]; g.fill(A); g.fillStyle = C[2]; g.fill(shape(0.76, 0.02, 1)); g.fillStyle = C[3]; g.fill(shape(0.5, 0.03, 0)); g.fillStyle = C[4]; g.fill(shape(0.27, 0.05, 0));
  };
  // คลื่นเสียงบางๆ สองวงแผ่จากปากกระดิ่ง  t = 0-1 ตั้งแต่ดังจนจาง
  const wave = (g, p, r0, r1, t, c) => { for (const d of [0, 0.24]) { const k = (t - d) / 0.76; if (k <= 0 || k >= 1) continue; const r = lerp(r0, r1, 1 - (1 - k) * (1 - k)), a = Math.min(1, k * 5) * (1 - k * k); ring(g, p, r, r, 1.5 + 1.6 * (1 - k), fade(mix(c, INK, 0.5), a * 0.6)); ring(g, p, r, r, 0.7 + 1.3 * (1 - k), fade(pale(c, 0.85), a)); } };
  // กี่วินาทีแล้วตั้งแต่จังหวะโดนล่าสุดของท่านี้ (-1 = ยังไม่โดน)
  const since = i => { const n = i.P.clip, h = i.h; if (!/combo|cast/.test(n)) return -1; const t = i.P.u * h.natural(n); let o = -1; for (const e of h.hitTimes(n)) if (t >= e.t - 0.004) o = t - e.t + 0.004; return o; };
  // ยันต์กระดาษในมือว่าง
  const charm = (g, x, y, s, rot, c, n, k) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineJoin = 'round'; const P = new Path2D(); P.moveTo(-2.7, -6.4); P.lineTo(2.7, -6.4); P.lineTo(2.7, 5.2); P.lineTo(1.3, 6.6); P.lineTo(0, 5.4); P.lineTo(-1.3, 6.6); P.lineTo(-2.7, 5.2); P.closePath(); g.lineWidth = 2; g.strokeStyle = '#5a2c2c'; g.stroke(P); g.fillStyle = mix('#f7ecd2', '#ffffff', k); g.fill(P); g.fillStyle = mix(c, '#b8302c', 0.35); g.fillRect(-2.7, -5.2, 5.4, 1.3); g.restore(); rune(g, x + sin(rot) * -0.6 * s, y + 0.7 * s, 1.7 * s, n, mix(c, '#8a1c28', 0.45), fade('#f7ecd2', 0), 1); };
  // ตัวโน้ต: เดี่ยวหรือคู่ มีเส้นขอบ
  const note = (g, x, y, s, rot, c, line, two, a) => { if (a <= 0.02) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineCap = g.lineJoin = 'round'; const d = () => { g.beginPath(); for (const e of two ? [-2.6, 2.6] : [0]) { g.moveTo(e + 1.7, 0); g.lineTo(e + 1.7, -7.4 - (e > 0 ? 0.8 : 0)); } if (two) { g.moveTo(-0.9, -7.4); g.lineTo(4.3, -8.2); } else g.quadraticCurveTo(4.4, -6.4, 3.9, -3.6); }; const b = k => { for (const e of two ? [-2.6, 2.6] : [0]) { g.beginPath(); g.ellipse(e, 0.2, 2.1 + k, 1.6 + k, -0.35, 0, 7); g.fill(); } }; d(); g.lineWidth = 3.4; g.strokeStyle = g.fillStyle = line; g.stroke(); b(1.1); d(); g.lineWidth = 1.5; g.strokeStyle = g.fillStyle = c; g.stroke(); b(0); g.restore(); };
  // เส้นทางมือว่าง (main = มือที่ถือ) ช่วง back ที่ผ่านมา (0-1 ของท่า) เป็นจุดบนจอ เก่าไปใหม่   ribbon = วาดเป็นริบบิ้นแสงเรียวปลาย
  const trace = (i, back, n, main) => { const h = i.h, c = h.clip, o = [], f = h.w.main === 'l' ? main ? 0 : 1 : main ? 1 : 0; for (let j = n; j >= 0; j--) { const u = i.P.u - back * j / n; if (u < 0 && !c.loop) continue; const P = j ? L.poseOf(i.H, h, c, (u + 1) % 1, true) : i.P; o.push(h.pup.pr(P.ra[f][2])); } return o; };
  const ribbon = (g, q, w, c, dy) => { const m = q.length - 1; if (m < 2) return; const S = [], at = j => q[clamp(j, 0, m)]; for (let j = 0; j < m; j++) { const [A, B, C, D] = [at(j - 1), at(j), at(j + 1), at(j + 2)]; for (let k = 0; k < 3; k++) { const t = k / 3; S.push([0, 1].map(e => 0.5 * (2 * B[e] + (C[e] - A[e]) * t + (2 * A[e] - 5 * B[e] + 4 * C[e] - D[e]) * t * t + (3 * B[e] - A[e] - 3 * C[e] + D[e]) * t * t * t))); } } S.push(q[m]); const n = S.length - 1; g.lineCap = 'round'; for (const [k, e] of [[2.2, mix(c, INK, 0.5)], [0, pale(c, 0.8)]]) for (let j = 0; j < n; j++) { const t = (j + 1) / n; g.lineWidth = 0.4 + w * t + k; g.strokeStyle = fade(e, 0.35 + 0.65 * t); g.beginPath(); g.moveTo(S[j][0], S[j][1] + (dy || 0)); g.lineTo(S[j + 1][0], S[j + 1][1] + (dy || 0)); g.stroke(); } };
  // หมุนอาวุธรอบด้ามให้ด้านสวยหันหาคนดูทุกทิศ (ทิศที่ชี้ไม่เปลี่ยน)   n = แกนที่เป็นหน้า 0 = f 1 = e   a = มุมที่ตัวหันอยู่
  const toward = (w, a, n) => { const V = V3, d = V.col(w.ax, 2), eye = [sin(a), cos(a), 0.36], q = V.sub(eye, V.mul(d, V.dot(eye, d))); if (V.len(q) < 0.12) return; const u = V.unit(q); w.ax = n ? V.cols(V.cross(u, d), u, d) : V.cols(u, V.cross(d, u), d); };
  // ล็อกแขน j (0 ซ้าย 1 ขวา) ให้อยู่หน้าหรือหลังตัวคงที่ ไม่สลับชั้นไปมาระหว่างก้าวจนกระพริบ   เลื่อนหัวไหล่ตามแนวสายตา ภาพบนจอจึงอยู่ที่เดิม และมือยังอยู่บนด้าม
  const layer = (P, a, j, front) => { const s = sin(a), c = cos(a), R = P.R, q = P.ra[j], z = v => v[2] * c - v[0] * s, d = (z(q[0]) + z(q[2])) * 0.6 - (R.hz * c - R.hx * s + (R.lz * c - R.lx * s) * 0.6) * 1.2, m = (front ? Math.max(0, 1 - d) : Math.min(0, -3 - d)) / 0.6; if (m) P.ra[j] = [[q[0][0] - s * m, q[0][1] - m * L.M.TILT, q[0][2] + c * m], q[1], q[2]]; };
  // เดินวิ่งมองจากหน้าตรงหรือหลังตรง: แขนขวาที่ถืออาวุธข้างตัวอยู่หน้าตัวเสมอ   คืน 1 = ให้อาวุธอยู่หน้าตัวด้วย
  const beside = (P, w, a) => { if (w.at !== 'hand' || !/idle|walk|run/.test(P.clip) || Math.abs(sin(a)) > 0.3) return 0; layer(P, a, 1, 1); return 1; };
  // บิดอาวุธในมือเพิ่ม a องศา รอบแกน n (ในตัว: x ขวา y หน้า z บน)
  const spinQ = (p, n, a) => { const V = V3; p.q = V.qmul(V.qexp(V.mul(V.unit(n), a * PI / 180)), p.q); };
  // ทิศอาวุธแบบ [az, el] เป็นท่าหมุนของอาวุธ ใช้ตอนแก้ท่ายืนใน pose()
  const aimQ = (az, el) => { const V = V3, a = az * PI / 180, b = el * PI / 180, d = [cos(b) * sin(a), cos(b) * cos(a), sin(b)], s = [cos(a), -sin(a), 0]; return V.qm(V.cols(s, V.mul(V.cross(s, d), -1), d)); };
  // กลางโคมของตะเกียงบนจอ (ห้อยจากปลายก้าน l 15 ตาม hang)
  const lamp = i => { const V = V3, h = i.w.st.hang || [0, 0]; return i.at(V.add(V.mul(V.col(i.w.ax, 2), 15), V.mul(V.unit([h[0], h[1], -1]), 11))); };
  // แสงแรงแค่ไหน: ปกติ 0  ร่ายหรือฟาด 1
  const lit = i => clamp((i.w.st.lit || 0) / 2, 0, 1.4);
  // ภาพหนึ่งเฟรมเผื่อที่รอบปลายอาวุธไว้ 24 หน่วย  อาวุธหัวใหญ่หรือแสงใหญ่กว่านั้นขอที่เป็น r หน่วย (ปลายอาวุธยังเป็นจุดเดิม)   d = ทิศอาวุธ len = ปลาย
  const V3 = root.AldriaHeroes.V3, pad = (st, d, len, size, r) => { const V = V3, t = V.mul(d, len), k = Math.max(0, r - 24) / 1.3, e = V.mul(t, size * L.BIG), o = [[0, 0, k], [0, 0, -k]]; for (let j = 0; j < 8; j++) o.push([k * cos(j * PI / 4), k * sin(j * PI / 4), 0]); return Object.assign({}, st, { whip: o.map(q => V.add(e, q)).concat([t]) }); };
  const room = (p, i, len, r) => { if (i.armed || /combo|cast|channel|ready/.test(i.name)) p.st = Object.assign(pad(p.st, V3.col(V3.mq(p.q), 2), len, i.h.w.kit.size, r), { own: i.h.own ? 1 : 0 }); };      // own = ถือชิ้นที่มีทรงของตัวเอง

  // ==== คทา: จอมเวทสง่า คทาเฉียงข้างตัว ลูกแก้วเหนือไหล่ มืออีกข้างร่ายนำ
  K.scepter = { size: 1.04,
    ready: [
      { t: 0.2, R: [58, -36, 17.6], D: [138, 54], L: [-56, 2, 25], feet: 'close', lean: 2, z: -4.6, tw: -8 },
      { t: 0.2, R: [58, -34, 17.6], D: [138, 56], L: [-56, 8, 25], feet: 'close', lean: 1, z: -3.8, tw: -7 },
      { t: 0.2, R: [58, -38, 17.6], D: [138, 52], L: [-56, -3, 25], feet: 'close', lean: 3, z: -5.6, tw: -9 }],
    moves: [
      [ // ชี้ยิง: มือซ้ายเล็ง คทาง้างหลังไหล่ แล้วแทงออกสุดแขน
        { t: 0.12, R: [116, 6, 21], D: [152, 42], L: [-14, 4, 22], lean: -5, z: -7, y: -2.4, tw: -34, cape: 14 },
        { t: 0.06, R: [6, -4, 21.6], D: [2, 6], L: [-112, -10, 25], feet: 'lungeR', lean: 20, z: -9.6, y: 4.4, tw: 26, s: 1, fx: 'bolt1', st: { lit: 1.8 }, cape: 40 },
        { t: 0.16, R: [6, -5, 21.6], D: [2, 5], L: [-114, -14, 25], feet: 'lungeR', lean: 19, z: -9.6, y: 4.4, tw: 28, st: { lit: 1.3 }, cape: 34 },
        { t: 0.1, R: [58, -26, 19], D: [72, 12], L: [-50, -8, 23], lean: 8, tw: -8, st: { lit: 0 } }],
      [ // กวาดเฉียงจากล่างนอกขึ้นบนใน
        { t: 0.0855, R: [98, -24, 22], D: [140, 2], e: -90, L: [-34, -4, 22], lean: 6, z: -9, tw: -32 },
        { t: 0.1045, R: [114, -28, 23], D: [162, -8], e: -90, L: [-20, 4, 23], lean: 4, z: -11, y: -2, tw: -40 },
        { t: 0.05, R: [24, -8, 21.6], D: [28, 4], e: -90, L: [-80, -6, 25], feet: 'lungeL', lean: 14, z: -9, y: 4, tw: 6, s: 1, fx: 'bolts', st: { lit: 1.6 }, cape: 36 },
        { t: 0.06, R: [-40, 26, 21], D: [-52, 38], e: -90, L: [-124, -14, 24], feet: 'lungeL', lean: 6, z: -7, y: 5, tw: 32, s: 1, st: { lit: 1.2 }, cape: 44 },
        { t: 0.133, R: [-52, 34, 20], D: [-84, 46], e: -90, L: [-128, -18, 24], feet: 'lungeL', lean: 3, z: -6.6, y: 5, tw: 38, s: 1, st: { lit: 0.6 }, cape: 30 }],
      [ // ชูสองมือแล้วปักพื้น ลำแสงผุด
        { t: 0.1, R: [72, 34, 20], D: [118, 80], L: -7, feet: 'close', lean: -6, z: -2, y: 1, tw: -30, st: { lit: 0.6 }, cape: 20 },
        { t: 0.138, R: [76, 54, 22], D: [128, 80], L: -7, feet: 'air', lean: -11, z: -1, y: 2, tw: -36, air: 7, st: { lit: 1.4 }, cape: 46 },
        { t: 0.061, R: [68, -26, 25], D: [92, 66], L: [-44, 10, 24], feet: 'wide', lean: 16, z: -13.8, y: 5, tw: 8, s: 1, fx: 'pillar', st: { lit: 2.4 }, cape: 50 },
        { t: 0.087, R: [80, -27, 26], D: [136, 65], L: [-40, 44, 25.6], feet: 'wide', lean: 11, z: -12.4, y: 5, tw: 4, st: { lit: 2.2 }, cape: 44 },
        { t: 0.284, R: [80, -27, 26], D: [137, 67], L: [-44, 54, 26], feet: 'wide', lean: 7, z: -11.4, y: 5, tw: 0, st: { lit: 1.8 }, cape: 34 }]],
    cast: [
      { t: 0.14, R: [62, -40, 14], D: [96, 34], L: [20, -28, 16], feet: 'close', lean: 22, z: -14, y: -1, tw: -6, st: { lit: 0.8 } },
      { t: 0.1, R: [92, 24, 26], D: [120, 60], L: [-46, -10, 24], feet: 'wide', lean: -2, z: -5, tw: -14, s: 1, st: { lit: 1.8 }, cape: 34 },
      { t: 0.18, R: [98, 46, 28], D: [136, 58], L: [-56, -4, 26.6], feet: 'wide', lean: -11, z: -3.4, tw: -18, fx: 'cast', st: { lit: 2.6 }, cape: 56 },
      { t: 0.16, R: [98, 41, 27.6], D: [138, 56], L: [-54, 4, 26], feet: 'wide', lean: -8, z: -4.8, tw: -16, st: { lit: 2.2 }, cape: 42 }],
    channel: [
      { t: 0.6, R: [94, 22, 26], D: [138, 62], L: [-50, 4, 25], feet: 'wide', lean: 0, z: -8.6, tw: -12, st: { lit: 1.8 }, cape: 34 },
      { t: 0.6, R: [94, 28, 26], D: [138, 67], L: [-50, 14, 25], feet: 'wide', lean: -2, z: -7, tw: -12, st: { lit: 2.4 }, cape: 50 }],
    hold: { a: [-2, 34], f: [44, 18], D: [150, 54, 0], s: 0.14, b: 4 },
    // มือว่างวนร่ายช้าๆ ตอนตั้งท่าและค้างร่าย
    pose(p, i) { if (/ready|channel/.test(i.name)) { const w = i.u * TAU, k = i.name === 'channel' ? 3.2 : 1.6; p.v[34] += k * sin(w); p.v[36] += k * cos(w); } room(p, i, 33, /cast|channel|combo3/.test(i.name) ? 48 : 38); },
    rest(w, i) { w.st = Object.assign(pad(w.st, V3.col(w.ax, 2), 33, 1.04, 38), { own: i.h.own ? 1 : 0 }); },
    over(P, w, a) { toward(w, a, w.st.own ? 1 : 0); if (P.clip === 'channel' && cos(a) > 0 && sin(a) > 0.3) layer(P, a, 0, 0); return beside(P, w, a); },      // หัวคทาหันหน้าหาคนดู: ทรงตามชื่อหน้าอยู่แกน e ทรงพื้นอยู่แกน f
    under(g, i) {
      const n = i.P.clip, u = i.P.u, k = lit(i), c = tint(i), p = i.on(34), A = bloomL(g, p, 14 + 6 * k + 0.8 * sin(u * TAU), c, 0.55 + 0.35 * k), q = /cast|combo3/.test(n) ? step(0.38, 0.54, u) * (1 - 0.35 * step(0.6, 1, u)) : 0.62;
      if (k > 0.3) A.push(() => burst(g, p, 8, 13 + 20 * k * Math.max(0.25, q), 10, u * 1.4, fade(pale(c, 0.82), 0.92), 1.15)); if (n === 'cast' && u > 0.42) A.push(() => { const r = lerp(12, 34, step(0.42, 0.9, u)); ring(g, p, r, r, 2.4 * (1 - step(0.55, 0.95, u)) + 0.2, fade(CREAM, 0.95 * (1 - step(0.6, 0.98, u)))); }); halo(g, 0.22, A);
    },
    draw(g, i) {
      const k = lit(i), c = tint(i), p = i.on(34), w = i.P.u * TAU, ln = mix(c, INK, 0.6); for (let j = 0; j < 3; j++) { const a = w + j * TAU / 3, r = 11.5 + 5 * k; spark(g, p[0] + cos(a) * r, p[1] + sin(a) * r * 0.62, 2.6 + 1.4 * k + 0.7 * sin(w * 2 + j * 2), CREAM, ln); }
      if (/ready|channel|cast/.test(i.P.clip)) mote(g, i, c, i.P.clip === 'ready' ? 0.9 : i.P.clip === 'cast' ? lerp(0.6, 1.5, step(0.4, 0.55, i.P.u)) : 1.2);
    } };

  // ==== ออร์บ: ผู้หยั่งรู้ ลูกแก้วลอยเองข้างไหล่ มืออีกข้างวนบังคับ  ร่ายแล้วตัวลอยจากพื้น
  K.orb = { size: 1.12,
    ready: [
      { t: 0.2, R: [122, -14, 25], D: [122, 64], L: [-38, -2, 22.4], feet: 'close', lean: 1, z: -4.4, tw: -16, yaw: 4, st: { up: 2 } },
      { t: 0.2, R: [122, -11, 25], D: [122, 66], L: [-38, 2, 22.4], feet: 'close', lean: 0, z: -3.6, tw: -15, yaw: 4, st: { up: 3 } },
      { t: 0.2, R: [122, -17, 25], D: [122, 62], L: [-38, -6, 22.4], feet: 'close', lean: 2, z: -5.4, tw: -17, yaw: 4, st: { up: 1 } }],
    moves: [
      [ // ผลักลูกแก้ว: รวบไว้ข้างสะโพกนอก แล้วดันสองมือสุดแขน
        { t: 0.12, R: [104, -22, 20], D: [96, 24], L: [44, -16, 16], lean: -4, z: -10, y: -3, tw: -40, st: { lit: 0.5, up: -1 } },
        { t: 0.06, R: [14, 0, 21.4], D: [0, 2], L: [-16, 2, 21.4], feet: 'lungeR', lean: 20, z: -9.4, y: 5, yaw: 0, tw: 0, s: 2, fx: 'orbs', st: { up: 7, lit: 1.6 }, cape: 44 },
        { t: 0.16, R: [16, 1, 21], D: [0, 3], L: [-18, 3, 21], feet: 'lungeR', lean: 18, z: -9.2, y: 5, yaw: 0, tw: 0, st: { up: 5, lit: 1 }, cape: 34 },
        { t: 0.09, R: [96, -10, 24], D: [100, 40], L: [-34, -6, 21], lean: 6, tw: -16, st: { up: 1, lit: 0 } }],
      [ // วงโคจร: เหวี่ยงลูกแก้วรอบตัว จากหลังขวาอ้อมหน้าไปซ้ายบน
        { t: 0.1, R: [126, -16, 26], D: [144, 6], L: [-20, 2, 22], lean: -2, z: -8, y: -1.4, tw: -38, st: { up: 2 } },
        { t: 0.07, R: [44, 0, 24], D: [40, 12], L: [-80, -6, 25], lean: 8, z: -7, tw: 0, s: 1, fx: 'orbit', st: { up: 5, ph: 120, lit: 1.4 }, cape: 34 },
        { t: 0.07, R: [-34, 30, 21], D: [-50, 40], L: [-112, -12, 25], lean: 2, z: -4, tw: 30, s: 1, st: { up: 6, ph: 220, lit: 1 }, cape: 44 },
        { t: 0.2, R: [-46, 40, 20], D: [-90, 56], L: [-120, -18, 25], lean: -2, z: -3.4, tw: 34, st: { up: 5, ph: 320, lit: 0.6 }, cape: 30 }],
      [ // ระเบิดดวงดาว: บีบลูกแก้วไว้ที่ท้อง กระโดดกางแขนขาเป็นรูปดาว
        { t: 0.168, R: [26, -44, 13], D: [-20, 60], L: [-26, -44, 13], feet: 'close', lean: 24, z: -15, tw: 0, yaw: 0, st: { lit: 0.6, up: -2 } },
        { t: 0.07, R: [60, 30, 22], D: [-80, 74], L: [-60, 30, 22], feet: 'air', lean: 0, z: -2, tw: 0, yaw: 0, air: 8, s: 2, st: { lit: 1.4, up: 12 }, cape: 40 },
        { t: 0.144, R: [84, 30, 28], D: [-50, 78], L: [-84, 30, 28], feet: 'wide', lean: -7, z: -1, tw: 0, yaw: 0, air: 12, fx: 'nova', st: { lit: 2.6, up: 20 }, cape: 60 },
        { t: 0.288, R: [86, 20, 28], D: [-46, 76], L: [-86, 20, 28], feet: 'wide', lean: -3, z: -5, tw: 0, yaw: 0, air: 0, st: { lit: 1.6, up: 18 }, cape: 44 }]],
    cast: [
      { t: 0.14, R: [58, -46, 14], D: [40, 66], L: [2, -44, 15], feet: 'close', lean: 20, z: -13, tw: -14, st: { lit: 0.6, up: 1 } },
      { t: 0.1, R: [102, 24, 25], D: [138, 62], L: [-60, 14, 25], feet: 'close', lean: 0, z: -2, air: 2, tw: -12, s: 2, st: { lit: 1.6, up: 4 }, cape: 36 },
      { t: 0.18, R: [104, 44, 27], D: [150, 60], L: [-66, 40, 27], feet: 'air', lean: -10, z: -1, air: 7, tw: -12, fx: 'cast', st: { lit: 2.4, up: 9 }, cape: 60 },
      { t: 0.16, R: [106, 37, 27], D: [150, 58], L: [-68, 30, 27], feet: 'air', lean: -7, z: -1.6, air: 5.6, tw: -12, st: { lit: 2, up: 8 }, cape: 46 }],
    channel: [
      { t: 0.6, R: [112, 2, 26], D: [126, 68], L: [-60, 0, 25.6], feet: 'air', lean: 0, z: -2.4, air: 4, tw: -14, st: { lit: 1.6, up: 5 }, cape: 36 },
      { t: 0.6, R: [112, 10, 26], D: [126, 72], L: [-60, 10, 25.6], feet: 'air', lean: -2, z: -1.4, air: 6.4, tw: -14, st: { lit: 2.2, up: 7 }, cape: 50 }],
    hold: { p: [22, -7, -7], D: [128, 62, 0], b: 3 },
    pose(p, i) {
      const w = i.u * TAU, n = i.name; if (/ready|channel/.test(n)) { const k = n === 'channel' ? 4.4 : 3.2; p.v[34] += k * sin(w); p.v[36] += k * cos(w); }
      if (/ready|walk|run|channel/.test(n)) p.st = Object.assign({}, p.st, { ph: 20 + i.u * 360, up: (p.st && p.st.up || 1) + (/walk|run/.test(n) ? 1.2 + 1.2 * sin(w * 2) : 0) }); room(p, i, 9.5 + (p.st && p.st.up || 0), /cast|channel|combo3/.test(n) ? 50 : 38);
    },
    // ลูกแก้วตั้งตรงและหันหน้าหาคนดูเสมอไม่ว่ามือจะอยู่ท่าไหน   ยืนเล่น: โคจรช้าๆ เยื้องหลังไหล่ ไม่ผ่านหน้า
    over(P, w, a) {
      const up = P.clip === 'channel' && cos(a) > 0.8 ? 1 : 0; if (w.far) return up; w.far = 1; beside(P, w, a); if (w.st.float) { const t = P.u * TAU; w.o = [w.o[0] - 6 - 2 * sin(t), w.o[1] + 5, w.o[2] - 13 + 3 * cos(t)]; }
      const V = V3, l = (9.5 + (w.st.up || 0)) * L.BIG * K.orb.size, d = V.col(w.ax, 2), u = V.unit([d[0] * 0.2 + sin(a + 1.5) * 0.12, d[1] * 0.2 + cos(a + 1.5) * 0.12, 1]), p = L.cv(V.sub(d, u)); if (!w.st.float) w.o = w.o.map((v, k) => v + p[k] * l + (/walk|run/.test(P.clip) ? [-3, -7, -6][k] : 0)); if (cos(a) < -0.05 && !w.st.float) w.o = [w.o[0] - 10 * sin(a), w.o[1] - 10 * L.M.TILT, w.o[2] + 10 * cos(a)];      // มองจากหลัง: ดันเข้าหาคนดู ภาพอยู่ที่เดิม กำปั้นจึงไม่ถูกวาดทับลูกแก้ว
      w.ax = V.cols([1, 0, 0], [0, 1, 0], u); toward(w, a + 0.2, 1); return up;
    },
    under(g, i) { const k = lit(i), c = tint(i), p = i.w.st.float ? i.at([0, 0, 9]) : i.on(9.5 + (i.w.st.up || 0)), A = bloomL(g, p, 17 + 6 * k + 0.8 * sin(i.P.u * TAU), c, 0.55 + 0.35 * k); if (k > 0.3) A.push(() => burst(g, p, 10, 16 + 18 * k, 10, i.P.u * 1.4, fade(pale(c, 0.82), 0.92), 1.1)); halo(g, 0.22, A); },
    draw(g, i) { const c = tint(i), n = i.P.clip; if (/ready|channel/.test(n)) swirl(g, i, c, n === 'ready' ? 7 : 9); else if (n === 'cast') mote(g, i, c, lerp(0.7, 1.5, step(0.4, 0.55, i.P.u))); } };

  // ==== คัมภีร์: ปราชญ์ หนังสือเปิดลอยเหนือมือซ้ายระดับเอว หน้ากระดาษหันหาคนดู มือขวาเขียนอักขระกลางอากาศ
  K.tome = { size: 1.04,
    ready: [
      { t: 0.2, L: [-52, -26, 25], R: [100, 0, 26], D: [-20, 14], feet: 'close', lean: 3, z: -4.6, yaw: -4, tw: -4 },
      { t: 0.2, L: [-52, -23, 25], R: [100, 4, 26], D: [-20, 14], feet: 'close', lean: 2, z: -3.8, yaw: -4, tw: -4 },
      { t: 0.2, L: [-52, -29, 25], R: [100, -4, 26], D: [-20, 14], feet: 'close', lean: 4, z: -5.6, yaw: -4, tw: -4 }],
    moves: [
      [ // เขียนแล้วผลักฝ่ามือ อักขระพุ่งจากหน้ากระดาษ
        { t: 0.12, L: [-30, -30, 19], R: [106, 14, 23], D: [-20, 14], feet: 'close', lean: -4, z: -6, y: -2, yaw: -4, tw: -26, st: { glow: 0.6 } },
        { t: 0.06, L: [-34, -14, 25], R: [8, 6, 21.4], D: [-20, 14], feet: 'lungeR', lean: 16, z: -8.6, y: 3.6, yaw: -4, tw: 14, fx: 'page', st: { glow: 1.6, aim: 0.4 }, cape: 40 },
        { t: 0.17, L: [-36, -14, 25], R: [6, 8, 21.4], D: [-20, 14], feet: 'lungeR', lean: 14, z: -8.4, y: 3.6, yaw: -4, tw: 16, st: { glow: 1.2, aim: 0.4 }, cape: 30 },
        { t: 0.09, L: [-48, -20, 25], R: [48, -14, 22], D: [-20, 14], feet: 'close', lean: 6, z: -5, yaw: -4, tw: 4 }],
      [ // วาดวงรูนใหญ่ข้างตัวด้วยมือขวา ครบวงแล้วดันฝ่ามือเข้ากลางวง
        { t: 0.1, L: [-56, -22, 25], R: [54, -42, 23], D: [-20, 14], feet: 'close', lean: 9, z: -9, yaw: -4, tw: -10 },
        { t: 0.07, L: [-58, -18, 25.4], R: [118, -12, 27], D: [-20, 14], feet: 'close', lean: 1, z: -5, yaw: -4, tw: -26, st: { glow: 1 } },
        { t: 0.07, L: [-54, -14, 25.6], R: [90, 46, 27], D: [-20, 14], feet: 'close', lean: -3, z: -3, yaw: -4, tw: -12, fx: 'runes', st: { glow: 2 }, cape: 34 },
        { t: 0.07, L: [-58, -14, 25.6], R: [60, 4, 24], D: [-20, 14], feet: 'close', lean: 5, z: -5, yaw: -4, tw: 0, st: { glow: 2 }, cape: 40 },
        { t: 0.18, L: [-60, -16, 25.4], R: [88, 2, 28], D: [-20, 14], feet: 'close', lean: 6, z: -6.4, yaw: -4, tw: -4, st: { glow: 1.2 }, cape: 28 }],
      [ // กอดเล่มที่ปิดผนึกไว้ แล้วกางออกสองมือ ลำแสงพุ่งจากหน้ากระดาษ
        { t: 0.14, L: [-14, -36, 14], R: [26, -32, 15], D: [-10, 60], feet: 'close', lean: 22, z: -14, y: -2, yaw: 0, tw: 0, st: { shut: 1 } },
        { t: 0.08, L: [-22, -14, 20], R: [30, -8, 20], D: [-10, 40], feet: 'close', lean: 2, z: -6, y: 1, yaw: 0, tw: 0, cape: 36, st: { glow: 2, aim: 1 } },
        { t: 0.14, L: [-28, -12, 23.4], R: [70, 26, 26], D: [-10, 40], feet: 'wide', lean: 6, z: -8, y: 3, yaw: 0, tw: -6, fx: 'beam', cape: 58, st: { glow: 3, aim: 0.8 } },
        { t: 0.26, L: [-28, -14, 23.4], R: [76, 36, 27], D: [-10, 40], feet: 'wide', lean: 2, z: -7.4, y: 3, yaw: 0, tw: -8, cape: 44, st: { glow: 2.4, aim: 0.7 } }]],
    cast: [
      { t: 0.14, L: [-20, -34, 14], R: [22, -36, 15], D: [-10, 60], feet: 'close', lean: 21, z: -14, y: -1, yaw: 0, tw: 0, st: { shut: 1 } },
      { t: 0.1, L: [-62, 20, 25], R: [84, 0, 25], D: [-20, 14], feet: 'wide', lean: -2, z: -5, yaw: 0, tw: 8, cape: 36, st: { glow: 2 } },
      { t: 0.18, L: [-68, 40, 27.4], R: [94, 18, 28], D: [-20, 14], feet: 'wide', lean: -10, z: -3.6, yaw: 0, tw: 8, fx: 'cast', cape: 58, st: { glow: 3 } },
      { t: 0.16, L: [-68, 33, 27.2], R: [94, 11, 28], D: [-20, 14], feet: 'wide', lean: -7, z: -4.8, yaw: 0, tw: 8, cape: 44, st: { glow: 2.4 } }],
    channel: [
      { t: 0.6, L: [-62, 0, 26.4], R: [82, 2, 26], D: [-20, 14], feet: 'wide', lean: 2, z: -8.6, yaw: 0, tw: 4, cape: 34, st: { glow: 1.8 } },
      { t: 0.6, L: [-62, 8, 26.4], R: [82, 10, 26], D: [-20, 14], feet: 'wide', lean: 0, z: -7, yaw: 0, tw: 4, cape: 50, st: { glow: 2.6 } }],
    hold: { p: [19, 10, -11], D: [-20, 14, 0], b: 3 },
    pose(p, i) { if (/ready|channel/.test(i.name)) { const w = i.u * TAU, k = i.name === 'channel' ? 5 : 3.4; p.v[28] += k * sin(w); p.v[30] += k * cos(w); } room(p, i, 6, 52); },
    // เล่มเปิด: หน้ากระดาษหงายหาคนดูทุกทิศ (aim = 1 หันออกหน้าตัว) ลอยเหนือฝ่ามือ   มองจากหลังเลื่อนออกข้างให้พ้นตัว   เล่มปิด: หันปกหาคนดู
    over(P, w, a) {
      if (w.far || w.at !== 'hand') return w.far === 2 ? 1 : 0; w.far = P.clip === 'combo2' && cos(a) > -0.2 ? 2 : 1; if (w.st.shut) { toward(w, a, 0); return 0; } const V = V3, k = w.st.aim || 0, N = V.unit([sin(a) * 0.74 * (1 - k), cos(a) * 0.74 * (1 - k) + k, 0.7 - 0.45 * k]), T = V.unit(V.sub([0, 0, 1], V.mul(N, N[2]))), e = V.mul(N, -1), b = Math.max(0, -cos(a)), s = (8 + 5 * Math.max(0, cos(a))) * (1 - k);
      w.ax = V.cols(V.cross(e, T), e, T); const out = b * (/combo/.test(P.clip) ? 1 : /walk|run/.test(P.clip) ? 0.45 : 0); w.o = [w.o[0] + s * (1 - b) + 12 * b + 19 * out, w.o[1] - 4 - 5 * b - 5 * out, w.o[2] - 19 * out + 5 * (1 - k) * (1 - b) + (/cast|channel/.test(P.clip) ? 13 * Math.max(0, sin(a)) * (1 - b) : 0)]; return w.far - 1;
    },
    // ยืนเล่น: เล่มปิดห้อยหน้าสะโพกซ้าย เห็นปกจากด้านหน้า
    rest(w, i) { const V = V3, x = V.unit([-0.42, 0.9, 0.1]), d = V.unit(V.sub([-0.1, 0, 1], V.mul(x, 0.142))); w.o = [15.5, w.o[1] + 1, 11]; w.ax = V.cols(x, V.cross(d, x), d); },
    under(g, i) { if (i.w.st.shut || i.w.at !== 'hand') return; const k = clamp((i.w.st.glow || 0) / 2, 0, 1.4), c = tint(i), p = i.on(1.5, -5, 0), A = bloomL(g, p, 18 + 8 * k, c, 0.5 + 0.4 * k); if (k > 0.3) A.push(() => burst(g, p, 12, 20 + 14 * k, 14, i.P.u * 0.9, fade(pale(c, 0.8), 0.75), 0.9)); halo(g, 0.22, A); },
    draw(g, i) {
      const n = i.P.clip, u = i.P.u, k = clamp((i.w.st.glow || 0) / 2, 0, 1.4), c = tint(i), ln = mix(c, INK, 0.6); if (i.w.at !== 'hand') return;
      if (!i.w.st.shut) {
        // หน้ากระดาษพลิก
        const paper = tint(i, 9), flips = /channel|run/.test(n) ? 3 : /cast|combo/.test(n) ? 2 : 1; for (let j = 0; j < (k > 0.4 || n === 'run' ? 2 : 1); j++) { const t = (u * flips + j * 0.5) % 1, f = t * PI, q = (l, r, b) => i.on(1.5 + l, -2.6 - sin(f) * r - b, cos(f) * r), A = q(6.4, 0, 0), C = q(-6.2, 9.8, 0), m1 = q(6.4, 5.4, 2.2 * sin(f)), m2 = q(-6.2, 5.4, 2.2 * sin(f)); g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(...m1, ...q(6.4, 9.8, 0)); g.lineTo(...C); g.quadraticCurveTo(...m2, ...q(-6.2, 0, 0)); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 1.7; g.strokeStyle = '#4a2a2c'; g.stroke(); g.fillStyle = mix(paper, CREAM, 0.25 + 0.6 * k); g.fill(); }
        // ตัวอักษรลอยขึ้นจากหน้ากระดาษ
        const m = k > 0.4 ? 4 : 2; for (let j = 0; j < m; j++) { const t = (u * (/channel|cast/.test(n) ? 2 : 1) + j / m) % 1, p = i.on(1.5, -5 - (13 + 7 * k) * t, ((j * 2 + 1) / m - 1) * 8 + 1.6 * sin(t * 5 + j * 2)); rune(g, p[0], p[1], 2.8 + 0.9 * k, j, pale(c, 0.5), ln, clamp(sin(t * PI) * 1.6, 0, 1)); }
      }
      const h = palm(i), v = seen(i, h, 9, 11); if (v < 0.03) return; const o = [h[0], h[1] - 9]; g.globalAlpha = v;
      // มือขวา: ตั้งท่า = เขียนวงทีละนิด   ร่าย = วงเวทเต็มวง   คอมโบ 2 = ริบบิ้นตามมือแล้วเป็นวง
      if (n === 'ready') { const t = step(0, 0.7, u), f = 1 - step(0.82, 1, u), w = -PI / 2 + t * TAU; o[1] -= 3; for (const [q, e] of [[3.4, ln], [1.5, pale(c, 0.75)]]) ring(g, o, 6.4, 6.4, q, fade(e, f), 0, -PI / 2, w); if (t > 0.6) rune(g, o[0], o[1], 2.6, 0, pale(c, 0.7), ln, f * step(0.6, 1, t)); if (t < 0.99) spark(g, o[0] + cos(w) * 6.4, o[1] + sin(w) * 6.4, 3.6, CREAM, ln, u * 6); }
      else if (/channel|cast/.test(n)) { const r = n === 'cast' ? lerp(2, 15, step(0.36, 0.52, u)) : 12.5; if (r > 3) { bloom(g, o, r * 1.3, c, 0.5); sigil(g, o, r, u * TAU / (n === 'cast' ? 3 : 1), c, 1); } }
      else if (n === 'combo2') { const R = i.P.R; if (u > 0.18 && u < 0.66) ribbon(g, trace(i, 0.34, 16), 3.6, c, -3); if (u > 0.36) { const t = step(0.36, 0.5, u); sigil(g, i.h.pup.pr([-37 + R.hx, -67 + R.drop + R.dip, 3 + R.hz + R.lz]), lerp(6, 16, t), u * 3, c, 1 - step(0.82, 0.98, u)); } }
      else if (n === 'combo1' && u < 0.86) { const t = step(0.3, 0.42, u); sigil(g, [o[0], o[1] + (t ? 7 : 0)], lerp(5, 11, t), u * 5, c, 1 - step(0.7, 0.85, u)); }
      g.globalAlpha = 1;
    } };

  // ==== ตะเกียง: ผู้นำทางดวงวิญญาณ ชูตะเกียงสูงข้างหัวส่องทาง ตัวโคมแกว่งตามหลังมือเหมือนลูกตุ้มจริง
  // st: fw = โคมแกว่งไปหน้า(+)หลัง(-)   sd = แกว่งออกขวา(+)
  K.lantern = { size: 1.2,
    ready: [
      { t: 0.2, R: [116, 24, 26], D: [130, 44], L: [-44, -8, 23], feet: 'close', lean: 1, z: -4.6, yaw: -18, tw: -14, st: { fw: -0.05, sd: 0.1 } },
      { t: 0.2, R: [116, 27, 26], D: [130, 47], L: [-44, -4, 23], feet: 'close', lean: 0, z: -3.8, yaw: -18, tw: -13, st: { fw: 0.05, sd: 0.02 } },
      { t: 0.2, R: [116, 21, 26], D: [130, 41], L: [-44, -12, 23], feet: 'close', lean: 2, z: -5.6, yaw: -18, tw: -15, st: { fw: -0.15, sd: 0.18 } }],
    moves: [
      [ // เหวี่ยงใต้มือจากหลังไปหน้าเป็นลูกตุ้ม
        { t: 0.11, R: [142, -26, 25], D: [160, -6], L: [-20, 0, 22], lean: -2, z: -8, y: -2, tw: -36, st: { fw: 0.6, sd: 0.2, lit: 0.6 } },
        { t: 0.06, R: [12, -2, 21.6], D: [6, 14], L: [-108, -12, 25], feet: 'lungeR', lean: 18, z: -9, y: 4, tw: 24, s: 1, fx: 'wisp', st: { fw: -0.5, sd: 0.1, lit: 1.6 }, cape: 40 },
        { t: 0.1, R: [6, 12, 21.2], D: [0, 30], L: [-112, -14, 25], feet: 'lungeR', lean: 15, z: -8.6, y: 4, tw: 26, st: { fw: 1.1, sd: -0.1, lit: 1.4 }, cape: 34 },
        { t: 0.12, R: [40, 4, 22], D: [60, 24], L: [-60, -10, 23], lean: 7, tw: 0, st: { fw: -0.4, sd: 0.2, lit: 0.4 } }],
      [ // หมุนตัว โคมกางออกด้วยแรงเหวี่ยง
        { t: 0.108, R: [126, -2, 25], D: [140, 8], L: [-20, -6, 22], lean: 5, z: -10, y: -1, tw: -34, st: { fw: 0.3, sd: -0.5, lit: 0.6 } },
        { t: 0.055, R: [92, 0, 28], D: [92, 2], L: [-96, -4, 26], feet: 'wide', lean: 6, z: -9, tw: 0, turn: 90, s: 1, fx: 'wisps', cape: 46, st: { fw: -0.7, sd: 0.9, lit: 1.6 } },
        { t: 0.055, R: [92, 4, 28], D: [92, 6], L: [-96, -2, 26], feet: 'close', lean: 4, z: -7, tw: 0, turn: 180, s: 1, cape: 50, st: { fw: -0.8, sd: 1.8, lit: 1.6 } },
        { t: 0.055, R: [92, 6, 28], D: [92, 8], L: [-96, 0, 26], feet: 'wide', lean: 4, z: -7, tw: 0, turn: 270, s: 1, cape: 50, st: { fw: -0.8, sd: 2, lit: 1.6 } },
        { t: 0.055, R: [88, 4, 28], D: [88, 6], L: [-96, 2, 26], feet: 'close', lean: 6, z: -8, tw: 0, turn: 360, s: 1, cape: 50, st: { fw: -0.6, sd: 1.6, lit: 1.4 } },
        { t: 0.15300000000000002, R: [30, -8, 22], D: [20, 8], L: [-104, -8, 26], feet: 'lungeL', lean: 13, z: -10, tw: 6, turn: 360, s: 1, cape: 36, st: { fw: 0.5, sd: -0.8, lit: 0.8 } }],
      [ // กอดโคมไว้ต่ำ แล้วเหวี่ยงขึ้นชูสุดแขน ตัวเหยียดขึ้นทั้งตัว
        { t: 0.17500000000000002, R: [44, -44, 16], D: [60, 10], L: [6, -40, 16], feet: 'close', lean: 22, z: -15, y: -1, tw: -10, st: { fw: 0.2, sd: -0.1, lit: 0 } },
        { t: 0.07, R: [50, 0, 22], D: [46, 24], L: [-60, -20, 22], feet: 'close', lean: 6, z: -7, y: 2, tw: 0, s: 1, st: { fw: -0.7, sd: 0, lit: 1 }, cape: 30 },
        { t: 0.05, R: [44, 18, 23], D: [38, 30], L: [-84, -24, 25], feet: 'close', lean: 3, z: -4, y: 3, tw: 4, s: 1, fx: 'ghosts', st: { fw: -0.35, sd: 0.1, lit: 2 }, cape: 44 },
        { t: 0.1, R: [116, 54, 28.4], D: [146, 46], L: [-96, -30, 26], feet: 'air', lean: -8, z: -1, air: 6, tw: -12, st: { fw: -0.4, sd: 0.7, lit: 2.4 }, cape: 56 },
        { t: 0.3, R: [118, 51, 28.4], D: [148, 45], L: [-94, -26, 26], feet: 'close', lean: -5, z: -1.6, tw: -12, st: { fw: 0.1, sd: -0.15, lit: 1.8 }, cape: 38 }]],
    cast: [
      { t: 0.14, R: [56, -34, 15], D: [70, 30], L: [10, -30, 16], feet: 'close', lean: 20, z: -14, y: -1, tw: -10, st: { fw: 0.15, sd: 0, lit: 0 } },
      { t: 0.1, R: [104, 14, 26], D: [116, 30], L: [-60, -8, 24], feet: 'wide', lean: 0, z: -6, yaw: -20, tw: -16, s: 1, st: { fw: -0.2, sd: -0.7, lit: 1.6 }, cape: 34 },
      { t: 0.18, R: [112, 34, 28], D: [122, 40], L: [-62, 14, 27], feet: 'wide', lean: -9, z: -4, yaw: -20, tw: -20, fx: 'cast', st: { fw: -0.3, sd: 0.8, lit: 2.6 }, cape: 56 },
      { t: 0.16, R: [112, 30, 28], D: [124, 38], L: [-64, 8, 27], feet: 'wide', lean: -7, z: -5, yaw: -20, tw: -18, st: { fw: 0.1, sd: -0.3, lit: 2.2 }, cape: 42 }],
    channel: [
      { t: 0.6, R: [112, 26, 27], D: [126, 40], L: [-58, 2, 26], feet: 'wide', lean: 0, z: -8.6, yaw: -18, tw: -16, st: { fw: -0.2, sd: 0.3, lit: 1.8 }, cape: 34 },
      { t: 0.6, R: [112, 32, 27], D: [126, 46], L: [-58, 12, 26], feet: 'wide', lean: -2, z: -7, yaw: -18, tw: -16, st: { fw: 0.2, sd: -0.3, lit: 2.4 }, cape: 50 }],
    hold: { p: [18, -9, 9], D: [130, 38, 0], b: 4 },
    pose(p, i) {
      const w = i.u * TAU, n = i.name; if (/ready|channel/.test(n)) { const k = n === 'channel' ? 3 : 1.8; p.v[34] += k * sin(w); p.v[36] += k * cos(w); }
      if (/walk|run|idle|ready/.test(n)) { const k = n === 'run' ? 1 : 0; p.st = Object.assign({}, p.st, n === 'idle' ? { fw: 0.1 * sin(w), sd: 0.06 * cos(w) } : n === 'ready' ? { fw: 0.12 * sin(w), sd: 0.16 * sin(w + 1) } : { fw: -0.15 - 0.5 * k + (0.32 - 0.1 * k) * sin(w * 2 + 0.6), sd: 0.2 * sin(w) }); } if (n === 'idle') { p.v[28] = 15.5; p.v[29] = -1 + 0.4 * sin(w); p.v[30] = -11 + 0.5 * cos(w); p.q = aimQ(104, 52 + 2 * sin(w)); } room(p, i, 16, n === 'combo2' ? 62 : /cast|channel|combo/.test(n) ? 52 : 40); const V = V3, W = p.st.whip, c = V.unit([p.st.sd || 0, p.st.fw || 0, -1]); if (W) W[W.length - 1] = V.add(V.mul(V.col(V.mq(p.q), 2), 15), V.mul(c, 11));      // เวทออกจากตัวโคม ไม่ใช่ปลายก้าน
   
    },
    over(P, w, a) { beside(P, w, a); if (!w.far && w.at !== 'ground') { w.far = 1; w.st = Object.assign({}, w.st, { hang: [w.st.sd || 0, w.st.fw || 0] }); } return 0; },
    // ดวงไฟวิญญาณโคจรรอบใต้โคม ครึ่งหลังวาดก่อนโคม ครึ่งหน้าวาดทับ   ตอนรวมพลังแสงหรี่ลงก่อนจ้า
    under(g, i) { const n = i.P.clip, u = i.P.u, k = lit(i), c = mix(tint(i), '#ffcf6a', 0.4), p = lamp(i), d = /cast|combo3/.test(n) ? 0.3 + 0.7 * step(0.2, 0.44, u) : 1, A = [() => aura(g, p, (31 + 10 * k + sin(u * TAU * 2)) * (0.6 + 0.4 * d), c, (0.62 + 0.24 * k) * d), () => disc(g, p[0], p[1], (12.5 + 3.5 * k) * (0.6 + 0.4 * d), fade(pale(c, 0.85), (0.42 + 0.3 * k) * d))]; if (k > 0.3) A.push(() => burst(g, p, 11, 22 + 16 * k, 12, u * 1.2, fade(pale(c, 0.8), 0.85), 1)); halo(g, 0.28, A); K.lantern.souls(g, i, p, k, -1); },
    souls(g, i, p, k, side) { const c = tint(i), w = i.P.u * TAU, n = i.P.clip, C = [mix(c, INK, 0.6), mix(c, '#ffffff', 0.1), pale(c, 0.55), CREAM, '#ffffff'], m = k > 0.5 ? 3 : /ready|channel|cast|combo/.test(n) ? 2 : 0; for (let j = 0; j < m; j++) { const a = w + j * TAU / m, r = 18 + 4 * k, s = 0.8 + 0.22 * sin(a); if (sin(a) * side >= 0) fire(g, [p[0] + cos(a) * r, p[1] + 9 + sin(a) * r * 0.4], 8.4 * s, 2.8 * s, 0, sin(a) * 0.7, w * 2 + j * 2, C); } return C; },
    draw(g, i) {
      const k = lit(i), c = tint(i), p = lamp(i), w = i.P.u * TAU, n = i.P.clip, C = K.lantern.souls(g, i, p, k, 1);
      const h = palm(i), v = seen(i, h, 11, 4); if (/ready|channel|cast/.test(n) && v > 0.03) { g.globalAlpha = v; const s = n === 'cast' ? lerp(0.5, 1.5, step(0.4, 0.55, i.P.u)) : n === 'ready' ? 0.95 : 1.3; bloom(g, [h[0], h[1] - 11 * s], 9 * s, c, 0.6); fire(g, [h[0], h[1] - 6], 12 * s, 3.9 * s, 0, 0.3 * sin(w), w * 2, C); g.globalAlpha = 1; }
    } };

  // ==== กระดิ่งวิญญาณ: หมอผี ถือกระดิ่งต่ำข้างตัวปากเอียงออก มืออีกข้างคีบยันต์หน้าอก  ดังทีไรมีวงคลื่นสองวง
  K.bell = { size: 1.2,
    ready: [
      { t: 0.2, R: [94, -30, 25], D: [104, -34], L: [-62, 3, 25], feet: 'close', lean: 3, z: -4.8, yaw: -16, tw: -4 },
      { t: 0.2, R: [94, -28, 25], D: [104, -30], L: [-62, 7, 25], feet: 'close', lean: 2, z: -4, yaw: -16, tw: -3 },
      { t: 0.2, R: [94, -32, 25], D: [104, -38], L: [-62, -1, 25], feet: 'close', lean: 4, z: -5.8, yaw: -16, tw: -5 }],
    moves: [
      [ // สั่นสองที: สะบัดข้อมือไปหน้า ดึงกลับ แล้วสะบัดซ้ำ
        { t: 0.081, R: [112, 18, 26], D: [150, -2], L: [-26, -8, 20], lean: -4, z: -4, y: -1, tw: -24 },
        { t: 0.06, R: [32, -4, 23], D: [24, -24], L: [-50, -14, 22], lean: 14, z: -8.4, tw: 12, fx: 'wave', st: { ring: 1 } },
        { t: 0.07, R: [98, 12, 25], D: [140, 2], L: [-34, -8, 21], lean: 3, z: -5, tw: -10 },
        { t: 0.07, R: [20, 6, 22.6], D: [12, -10], L: [-84, -16, 24], lean: 17, z: -9, tw: 20, fx: 'wave', st: { ring: 1 } },
        { t: 0.108, R: [82, -16, 24], D: [98, -20], L: [-34, -4, 21], lean: 6, z: -5.6, tw: 0 }],
      [ // กวาดเรียก: ลากกระดิ่งต่ำจากหลังไปหน้าแล้วเลยขึ้นซ้าย
        { t: 0.1, R: [130, -30, 25], D: [150, -30], L: [-16, 4, 21], lean: 3, z: -10, y: -2, tw: -38 },
        { t: 0.06, R: [14, -14, 22], D: [8, -14], L: [-104, -10, 25], feet: 'lungeR', lean: 19, z: -10, y: 3.4, tw: 20, s: 1, fx: 'souls', st: { ring: 1 }, cape: 38 },
        { t: 0.16, R: [-26, 16, 20.6], D: [-40, 14], L: [-116, -14, 25], feet: 'lungeR', lean: 10, z: -8, y: 3.4, tw: 34, s: 1, st: { ring: 0.6 }, cape: 44 },
        { t: 0.09, R: [80, -6, 23], D: [100, -12], L: [-50, -8, 21], lean: 3, tw: 0 }],
      [ // ระฆังใหญ่: ยกสองมือเหนือหัว กระโดดนิดแล้วทิ้งน้ำหนักลงทั้งตัว
        { t: 0.18200000000000002, R: [112, 52, 26], D: [168, 46], L: [24, 50, 19], feet: 'close', lean: -11, z: -2, y: -1.4, tw: -26, cape: 30 },
        { t: 0.07, R: [58, 56, 24], D: [100, 84], L: [0, 52, 21], feet: 'air', lean: 4, z: -3, y: 1, air: 5, tw: -8, s: 1, cape: 46 },
        { t: 0.156, R: [24, -16, 22], D: [12, -34], L: [-14, -14, 20.4], feet: 'wide', lean: 22, z: -15, y: 3, tw: 6, s: 1, fx: 'toll', st: { ring: 2 }, cape: 58 },
        { t: 0.312, R: [28, -20, 22], D: [18, -40], L: [-40, -22, 22], feet: 'wide', lean: 17, z: -13, y: 3, tw: 6, st: { ring: 1.4 }, cape: 40 }]],
    cast: [
      { t: 0.14, R: [34, -34, 14], D: [40, -50], L: [2, -36, 15], feet: 'close', lean: 20, z: -14, y: -1, yaw: -10, tw: -6 },
      { t: 0.1, R: [102, 20, 26.6], D: [126, -20], L: [-54, -6, 24], feet: 'wide', lean: -1, z: -5.6, yaw: -14, tw: -10, s: 1, st: { ring: 1 }, cape: 34 },
      { t: 0.18, R: [110, 38, 28.4], D: [138, -32], L: [-58, 10, 26.6], feet: 'wide', lean: -9, z: -4, yaw: -14, tw: -14, fx: 'cast', st: { ring: 2 }, cape: 56 },
      { t: 0.16, R: [110, 36, 28.4], D: [138, -34], L: [-60, 4, 26.6], feet: 'wide', lean: -7, z: -5, yaw: -14, tw: -14, st: { ring: 2 }, cape: 42 }],
    channel: [
      { t: 0.6, R: [108, 28, 27.6], D: [136, -34], L: [-54, 2, 25.4], feet: 'wide', lean: 0, z: -8.6, yaw: -14, tw: -12, st: { ring: 1.4 }, cape: 34 },
      { t: 0.6, R: [108, 34, 27.6], D: [136, -30], L: [-54, 12, 25.4], feet: 'wide', lean: -2, z: -7, yaw: -14, tw: -12, st: { ring: 1.8 }, cape: 50 }],
    hold: { p: [19, 0, -12], D: [108, -34, 0], b: 7 },
    pose(p, i) {
      const u = i.u, w = u * TAU, n = i.name; if (n === 'channel') { p.v[34] += 3 * sin(w); p.v[36] += 3 * cos(w); }
      // ข้อมือสั่น: ค้างร่ายสั่นถี่ ตั้งท่าแกว่งเบาๆ หนึ่งทีต่อรอบ
      const q = n === 'channel' ? 20 * sin(w * 4) : n === 'cast' ? 26 * sin((u - 0.5) * 38) * step(0.46, 0.54, u) * (1 - 0.6 * step(0.7, 1, u)) : n === 'ready' ? 9 * sin(w * 2) * (1 - step(0.4, 0.7, u)) : /walk|run/.test(n) ? 10 * sin(w * 2) : 0; if (q) { spinQ(p, [0, 1, 0], q); p.v[30] += q * 0.02; }
      room(p, i, 16, /cast|channel|combo/.test(n) ? 52 : 38);
    },
    // ยืนเล่น: ห้อยเข็มขัดหน้าสะโพกขวา ปากคว่ำ
    rest(w) { const V = V3; w.o = [-15, w.o[1] - 13, 11]; const d = V.unit([0.24, 0.1, -1]), x = V.unit(V.cross([0, 1, 0], d)); w.ax = V.cols(x, V.cross(d, x), d); w.st = pad(Object.assign({}, w.st, { coil: 0 }), d, 16, 1.2, 34); },
    over(P, w, a) { if (!w.far) { w.far = 1; if (w.st.own && w.at === 'hand') toward(w, a, 1); } return P.clip === 'channel' && cos(a) > 0.8 ? 1 : beside(P, w, a); },
    under(g, i) { const k = clamp((i.w.st.ring || 0) / 2, 0, 1), c = tint(i), p = i.on(12), w = i.P.u * TAU; halo(g, 0.25, bloomL(g, p, 17 + 9 * k + sin(w), c, 0.55 + 0.4 * k)); },
    draw(g, i) {
      const n = i.P.clip, u = i.P.u, c = tint(i), p = i.on(15), s = since(i), T = s < 0 ? -1 : s / (n === 'combo3' || n === 'cast' ? 0.34 : 0.2); offHead(g, i, () => {
        if (T >= 0 && T < 1) wave(g, p, 13, n === 'combo3' || n === 'cast' ? 38 : 30, T, c); if (n === 'channel') for (const d of [0, 0.5]) wave(g, p, 13, 34, (u * 2 + d) % 1, c); if (n === 'cast' && u > 0.72) wave(g, p, 13, 34, (u - 0.72) / 0.3, c); if (n === 'ready' && u < 0.5) { g.globalAlpha = 0.65; wave(g, p, 17, 28, u / 0.5, c); }
      });
      const h = palm(i), v = seen(i, h, 9, 5); if (!/ready|channel|cast/.test(n) || v < 0.03) return; g.globalAlpha = v; const k = n === 'ready' ? 0 : n === 'channel' ? 1 : step(0.4, 0.54, u); if (k) bloom(g, [h[0], h[1] - 11], 13 * k, c, 0.75); charm(g, h[0], h[1] - 8 - 4 * k, 1 + 0.35 * k, 0.12 * sin(u * TAU) + 0.1, c, 3, k); g.globalAlpha = 1;
    } };

  // ==== เครื่องดนตรี: ร็อกสตาร์ สะพายเฉียงหน้าท้อง คอชี้เฉียงขึ้นออกนอกตัว มือดีดขยับข้ามสายจริงทุกท่า ตัวเครื่องไม่ขยับตามมือ
  // st: sm = มือดีดอยู่บน(-1)ล่าง(1)ของสาย   su = ยกมือดีดขึ้นฟ้า 0-1   lh = มือซ้ายจับคอที่ระยะเท่าไร   gk = 1 จับที่คอแล้วใช้ตัวเครื่องฟาด
  K.lute = { size: 1.06,
    ready: [
      { t: 0.2, R: [24, -40, 14], D: [-60, 30], L: 19, lean: 1, z: -5, yaw: 10, tw: 0 },
      { t: 0.2, R: [24, -38, 14], D: [-60, 33], L: 19, lean: -1, z: -4, yaw: 10, tw: 0 },
      { t: 0.2, R: [24, -42, 14], D: [-60, 27], L: 19, lean: 3, z: -6.2, yaw: 10, tw: 0 }],
    moves: [
      [ // ริฟฟ์สองที: โยกตัวกดคอลงตามจังหวะดีด
        { t: 0.08, R: [26, -36, 14], D: [-60, 44], L: 19, lean: -5, z: -3.4, yaw: 12, tw: -6, st: { sm: -1.3, su: 0.12, lh: 17 } },
        { t: 0.05, R: [22, -42, 14.6], D: [-58, 18], L: 19, lean: 13, z: -9, yaw: 6, tw: 6, fx: 'note', st: { sm: 1.2, su: 0, lh: 19, lit: 1.4 }, cape: 30 },
        { t: 0.08, R: [26, -36, 14], D: [-62, 42], L: 19, lean: -3, z: -4, yaw: 12, tw: -6, st: { sm: -1.3, su: 0.12, lh: 21, lit: 0.8 } },
        { t: 0.05, R: [22, -43, 14.8], D: [-56, 14], L: 19, lean: 16, z: -10, yaw: 4, tw: 8, fx: 'note', st: { sm: 1.2, su: 0, lh: 22, lit: 1.6 }, cape: 34 },
        { t: 0.12, R: [24, -40, 14], D: [-60, 28], L: 19, lean: 3, z: -5.6, yaw: 10, tw: 0, st: { sm: 0.4, su: 0, lh: 20, lit: 0.4 } }],
      [ // กังหันลม: ชูแขนดีดขึ้นสุด แล้วหวดลงข้ามสาย
        { t: 0.1, R: [28, -34, 14], D: [-62, 46], L: 19, lean: -13, z: -4, yaw: 14, tw: -10, st: { sm: -1, su: 1, lh: 16 }, cape: 26 },
        { t: 0.05, R: [20, -44, 15], D: [-56, 16], L: 19, feet: 'wide', lean: 17, z: -12, yaw: 4, tw: 8, fx: 'wave', st: { sm: 1.6, su: 0, lh: 19, lit: 2 }, cape: 48 },
        { t: 0.09, R: [20, -44, 15], D: [-56, 14], L: 19, feet: 'wide', lean: 18, z: -12.6, yaw: 4, tw: 8, st: { sm: 2.2, su: 0, lh: 19, lit: 1.6 }, cape: 44 },
        { t: 0.12, R: [24, -40, 14], D: [-60, 28], L: 19, lean: 3, z: -6, yaw: 10, tw: 0, st: { sm: 0, su: 0, lh: 19, lit: 0.6 } }],
      [ // จับคอ เหวี่ยงตัวเครื่องข้ามหัวแล้วฟาดลงพื้น
        { t: 0.14, R: [40, 26, 18], D: [10, -44], L: 7, lean: -8, z: -4, y: -1, yaw: -10, tw: -20, st: { gk: 1, sm: 0, su: 0 }, cape: 24 },
        { t: 0.12, R: [22, 64, 20], D: [0, -78], L: 7, feet: 'air', lean: -14, z: -2, air: 13, yaw: -6, tw: -14, st: { gk: 1 }, cape: 54 },
        { t: 0.05, R: [10, 24, 20], D: [0, -160], L: 7, feet: 'air', lean: 14, z: -5, air: 7, yaw: -4, tw: 4, s: 1, st: { gk: 1, lit: 1 } },
        { t: 0.07, R: [4, -26, 20.4], D: [0, -204], L: 7, feet: 'lungeR', lean: 28, z: -13, y: 4, yaw: -4, tw: 10, s: 1, fx: 'chord', st: { gk: 1, lit: 2.4 }, cape: 60 },
        { t: 0.2, R: [4, -30, 20], D: [0, -202], L: 7, feet: 'lungeR', lean: 24, z: -12, y: 4, yaw: -4, tw: 10, st: { gk: 1, lit: 1.6 }, cape: 40 }]],
    cast: [
      { t: 0.14, R: [22, -46, 14.6], D: [-56, 6], L: 19, feet: 'close', lean: 26, z: -14, yaw: 4, tw: 0, st: { sm: -1.4, su: 0.3, lh: 17, lit: 0.4 } },
      { t: 0.1, R: [26, -34, 14], D: [-72, 36], L: 19, feet: 'wide', lean: -6, z: -8, yaw: 12, tw: 0, s: 2, st: { sm: -0.6, su: 0.3, lh: 19, lit: 1.2, arch: 0.4 }, cape: 36 },
      { t: 0.14, R: [28, -30, 14], D: [-77, 43], L: 19, feet: 'wide', lean: -20, z: -10, y: 3, yaw: 14, tw: 0, fx: 'cast', st: { sm: 1.8, su: 0, lh: 21, lit: 2.4, arch: 1 }, cape: 60 },
      { t: 0.2, R: [28, -30, 14], D: [-77, 41], L: 19, feet: 'wide', lean: -18, z: -8.6, y: 3, yaw: 14, tw: -4, st: { sm: 0, su: 1.1, lh: 21, lit: 2.2, arch: 1 }, cape: 46 }],
    channel: [
      { t: 0.6, R: [26, -36, 14], D: [-70, 34], L: 19, feet: 'wide', lean: -6, z: -9.4, y: 1, yaw: 12, tw: 0, st: { lh: 17, lit: 1.6, arch: 0.3 }, cape: 34 },
      { t: 0.6, R: [26, -32, 14], D: [-75, 40], L: 19, feet: 'wide', lean: -15, z: -7, y: 1, yaw: 12, tw: 0, st: { lh: 22, lit: 2.2, arch: 0.9 }, cape: 50 }],
    hold: { p: [5.6, 9.6, -9], D: [-60, 30, 0], b: 3 },
    pose(p, i) {
      const n = i.name; if (i.h.mount || !i.armed && !/combo|cast|channel|ready/.test(n)) return; const V = V3, s = p.st = Object.assign({}, p.st), w = i.u * TAU, M = V.mq(p.q), d = V.col(M, 2), e = V.col(M, 1), f = V.col(M, 0), A = [p.v[28], p.v[29], p.v[30]], k = L.BIG * K.lute.size, gk = s.gk || 0;
      if (s.arch) { p.v[7] -= 12 * s.arch; p.v[10] -= 9 * s.arch; }      // แอ่นหลังหงายหน้า
      const go = /walk|run/.test(n), loop = go ? 0.75 * sin(w * 2) : n === 'ready' ? 1.1 * sin(w * 2) : n === 'channel' ? 1.5 * sin(w * 4) : 0, sm = (s.sm || 0) + loop, su = s.su || 0, lh = s.lh === undefined ? 19 + (n === 'ready' ? 2 * sin(w) : 0) : s.lh;
      const H = V.add(V.add(A, V.mul(e, sm * 3.6)), V.mul(f, go ? 1.2 : 2)), U = [21, -1, 19.5], bow = 4 * clamp(su, 0, 1) * (1 - clamp(su, 0, 1)), Q = H.map((v, j) => lerp(v, U[j], su) + [12, -4, 1][j] * bow), B = V.add(A, V.mul(d, lh * k)), G = V.add(A, V.mul(d, p.v[41])), t = step(0, 0.9, gk);
      for (let j = 0; j < 3; j++) p.v[28 + j] = lerp(Q[j], A[j], gk); s.mv = Q.map((v, j) => (v - A[j]) * (1 - gk));
      // มือซ้ายอยู่บนคอที่ระยะ lh เสมอ ไม่ขยับตามมือดีด   เดินวิ่งต้องบอกว่าจับด้าม (ช่อง 40 เกิน 0.5) แขนซ้ายจึงไม่ไปแกว่งเอง แล้วหักส่วนที่มือดีดเลื่อนออก
      if (gk < 0.9) { p.v[40] = 0; for (let j = 0; j < 3; j++) p.v[34 + j] = lerp(B[j], G[j], t); } if (go) { p.v[40] = 0.51; p.v[41] = lh * k; for (let j = 0; j < 3; j++) p.v[34 + j] = B[j] - (0.51 / 0.49) * (p.v[28 + j] - A[j]); }
      p.st = pad(s, gk > 0.5 ? V.mul(d, -1) : d, 34, K.lute.size, /cast|channel|combo/.test(n) ? 46 : 38); p.st.own = i.h.own ? 1 : 0;
    },
    // ตัวเครื่องอยู่ที่เดิมแม้มือดีดขยับ   หน้าเครื่องหันออกและเอียงหาคนดู (ทรงตามชื่อหน้าอยู่ +f ทรงพื้นอยู่ -f)  มองจากหลังคอกางออกข้างให้เห็น
    over(P, w, a) {
      if (w.far || w.at !== 'hand') return 0; w.far = 1; if (!(w.st.gk > 0.2)) { layer(P, a, 0, Math.abs(sin(a)) < 0.3 && cos(a) > 0); layer(P, a, 1, cos(a) > -0.85); } const V = V3, back = cos(a) < -0.1 && !(w.st.gk > 0.1); if (back) w.ax = V.mm(V.rz(42), w.ax); const d = V.col(w.ax, 2), m = w.st.mv, gk = w.st.gk || 0, c = L.cv(d), b = L.BIG * K.lute.size * 24 * gk; if (m) { const q = L.cv(m); w.o = w.o.map((v, j) => v - q[j]); } if (gk) w.o = w.o.map((v, j) => v - c[j] * b);
      let N = gk > 0.5 ? [sin(a), cos(a), 0.4] : [0.5 * sin(a), 0.9 + 0.5 * cos(a), 0.3]; N = V.sub(N, V.mul(d, V.dot(N, d))); if (V.len(N) < 0.1) return 0; N = V.unit(N); const x = w.st.own ? N : V.mul(N, -1); w.ax = V.cols(x, V.cross(d, x), d); return 0;
    },
    under(g, i) {
      if (i.w.at !== 'hand') return; if (!(i.w.st.gk > 0.1)) { const a = i.on(6), q = i.h.pup.pr(i.P.ra[0][0]); g.lineCap = 'round'; for (const [x, e] of [[4.4, '#43222c'], [2.4, '#9a6040']]) { g.lineWidth = x; g.strokeStyle = e; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + q[0]) / 2 + 2, (a[1] + q[1]) / 2 - 2, q[0] - 1, q[1] + 1); g.stroke(); } }      // สายสะพายพาดไหล่ซ้าย
      const k = lit(i), c = tint(i), p = i.on((i.w.st.gk || 0) > 0.5 ? -8 : 30), q = /cast|combo3/.test(i.P.clip) ? step(0.4, 0.5, i.P.u) * (1 - 0.35 * step(0.6, 1, i.P.u)) : 0.7, A = bloomL(g, p, 10 + 7 * k, c, 0.4 + 0.5 * k); if (k > 0.5) A.push(() => burst(g, p, 7, 12 + 18 * k * Math.max(0.3, q), 12, i.P.u * 1.4, fade(pale(c, 0.8), 0.9), 1.1)); halo(g, 0.25, A);
    },
    draw(g, i) {
      if (i.w.at !== 'hand') return; const n = i.P.clip, u = i.P.u, k = lit(i), c = tint(i), ln = mix(c, INK, 0.62), gk = i.w.st.gk || 0, P2 = i.h.pup;
      // แขนซ้ายอยู่หลังคอเครื่องดนตรี วาดกำปั้นทับให้เห็นว่าจับคออยู่
      if (gk < 0.2 && P2.R.sa > 0.3 && P2.R.ca > -0.1 && P2.fist && !(i.h.kit.worn && i.h.kit.worn.top)) P2.fist(0, i.P);
      // กังหันลม: ริบบิ้นตามมือที่หวดลง
      if (n === 'combo2' && u > 0.28 && u < 0.62) { const t0 = Math.max(0.28, u - 0.26); const j = P2.pr(i.P.ra[1][0]); ribbon(g, trace(i, u - t0, 16, 1).map(q => [j[0] + (q[0] - j[0]) * 1.5, j[1] + (q[1] - j[1]) * 1.25]), 6 * (1 - step(0.46, 0.62, u)) + 0.3, c, 0); }
      // ตัวโน้ตลอยออกจากปลายคอ ห่างหน้าเสมอ
      const o = i.on(gk > 0.5 ? -6 : 26), hd = P2.pr([i.P.R.hx + i.P.R.lx, 0, i.P.R.hz + i.P.R.lz])[0], sd = o[0] > hd - 6 ? 1 : -1, x0 = sd * Math.max(sd * o[0], sd * hd + 24), s = since(i), T = s >= 0 ? s / 0.42 : -1, m = /channel|cast/.test(n) && k > 0.5 ? 4 : /ready|channel|cast|walk|run/.test(n) ? 2 : 0;
      for (let j = 0; j < m; j++) { const t = (u * (n === 'channel' ? 2 : 1) + j / m) % 1; note(g, x0 + sd * (3 + 9 * t + 3.5 * sin(t * 6 + j * 2)), o[1] - 2 - 24 * t, 0.85 + 0.25 * k, 0.25 * sin(t * 7 + j), pale(c, 0.5), ln, j % 2, sin(PI * t) * 1.4); }
      if (T >= 0 && T < 1 && /combo/.test(n)) for (let j = 0; j < 4; j++) { const a = (j - 2.3) * 0.62, r = 11 + 20 * (1 - (1 - T) * (1 - T)); note(g, x0 + sd * cos(a) * r, o[1] + sin(a) * r, 1.05, 0.25 * (j - 1.5), pale(c, 0.5), ln, j % 2, 1.7 * (1 - T)); }
    } };

  // ==== คบเพลิง: นักรบไฟ ถือห่างตัวเฉียงออก  เปลวไฟวาดใหม่สามชั้น ลู่ตามลมตอนวิ่งและตามแรงเหวี่ยงตอนฟัน
  // st: heat = ไฟแรงแค่ไหน (1 ปกติ)   blow = พ่นไฟไปข้างหน้า 0-1
  const NAT = ['#5c1a16', '#dc3b26', '#ff8b2b', '#ffd44c', '#fffbe0'], KIND = new WeakMap();
  // คบเพลิงตามชื่อ: ลองปั้นตอนติดไฟกับตอนดับแล้วเทียบกัน จะรู้ว่าไฟอยู่ตรงไหน สูงเท่าไร สีอะไร   ไฟทรงพิเศษ (น้ำแข็ง ควัน ดาว) ใช้ของเดิม
  const blaze = h => {
    const o = h.own; if (!o) return { at: 18.6, len: 14, r: 4.4, own: 0 }; let k = KIND.get(o); if (k) return k; k = { at: 18.6, len: 0, r: 4, own: 1 };
    try {
      const H = root.AldriaHeroes, run = st => { const M = new H.Model(); M.reset(0); M.map = h.maps && h.maps.weapon || null; M.tag = 'weapon'; o.draw(H.gripAt(M, [0, 0, 0], [1, 0, 0, 0, 1, 0, 0, 0, 1]), Object.assign({ time: 0 }, st), 0, h); return Array.from({ length: M.n }, (_, j) => Array.from(M.b.slice(j * 32, j * 32 + 20))); }, A = run({ flame: 1, ph: 0, wind: 0 }), B = run({ flame: 1, out: 1 });
      const n = A.length - B.length; let s = 0; while (s < B.length && A[s][0] === B[s][0] && A[s][1] === B[s][1]) s++; let F = A.slice(s, s + n); for (let j = Math.max(0, s - 2); j <= s; j++) if (A[j] && A[j][0] === 1 && A[j + 1] && A[j + 1][0] === 0 && A[j + n - 1] && A[j + n - 1][0] === 1) { F = A.slice(j, j + n); break; } const cones = F.filter(q => q[0] === 0).length;
      if ((n === 4 && cones === 2) || (n === 5 && cones === 3)) { const e = F.find(q => q[0] === 1), top = Math.max(...F.filter(q => q[0] === 0).map(q => q[9])); k.r = e[16]; k.at = e[6] - k.r * 0.8; k.len = Math.max(top - k.at, k.r * 2.2); k.d = e[1]; k.i = F[F.length - 1][1]; }
    } catch (e) { /* ทรงที่ปั้นลองไม่ได้ ใช้ไฟเดิมของมัน */ } KIND.set(o, k); return k;
  };
  const palTone = (i, m) => { const p = i.h.pal, n = m * 16 + 4; return '#' + [0, 1, 2].map(k => p[n + k].toString(16).padStart(2, '0')).join(''); };
  const fuel = i => { const k = blaze(i.h); if (!k.own) return NAT; const d = k.d === undefined ? tint(i) : palTone(i, k.d), e = k.i === undefined ? tint(i) : palTone(i, k.i); return [mix(d, INK, 0.72), mix(d, '#3a0c1c', 0.2), mix(d, e, 0.3), mix(e, d, 0.12), pale(e, 0.65)]; };
  // ลมที่เปลวไฟเจอ (หน่วยจอ): เดินวิ่ง = สวนทางที่ไป   ท่าโจมตี = สวนทางหัวคบเพลิงที่กำลังเหวี่ยง   พ่นไฟ = ลมปากพัดไปข้างหน้า
  const draft = i => { const P = i.P, R = i.h.pup.R, n = P.clip; if (/walk|run/.test(n)) { const s = 0.36 * (i.w.st.wind || 0.8); return [-s * R.sa, s * R.ca * L.M.TILT]; } if (!/combo|cast/.test(n)) return [0, 0]; const h = i.h, T = h.natural(n), d = 0.03 / T, Q = L.poseOf(i.H, h, h.clip, Math.max(0, P.u - d), true), at = q => h.pup.pr(L.reach(i.H, h, q.W[0]).tip), a = at(P), b = at(Q), v = [(b[0] - a[0]) / 0.03, (b[1] - a[1]) / 0.03], m = Math.hypot(...v), k = m ? Math.min(1.7, m * 0.0022) / m * (n === 'cast' ? 0.35 : 1) : 0, f = since(i) >= 0 ? 1.4 * (i.w.st.blow || 0) : 0; return [v[0] * k + f * R.sa, v[1] * k + f * R.ca * L.M.TILT]; };
  K.torch = { size: 1.14,
    ready: [
      { t: 0.2, R: [100, -10, 26], D: [116, 50], L: [-42, 4, 22], lean: 4, z: -5.6, yaw: -16, tw: -10, st: { heat: 1 } },
      { t: 0.2, R: [100, -7, 26], D: [116, 53], L: [-42, 8, 22], lean: 3, z: -4.6, yaw: -16, tw: -9, st: { heat: 1 } },
      { t: 0.2, R: [100, -13, 26], D: [116, 47], L: [-42, 0, 22], lean: 5, z: -6.8, yaw: -16, tw: -11, st: { heat: 1 } }],
    moves: [
      [ // ฟาดเฉียงจากบนนอกลงล่างใน
        { t: 0.08549999999999999, R: [106, 34, 26], D: [134, 66], L: [-22, 6, 22], lean: -2, z: -5, y: -1, tw: -30, st: { heat: 1.1 } },
        { t: 0.1045, R: [116, 46, 27], D: [152, 68], L: [-12, 12, 22], lean: -8, z: -6, y: -2.4, tw: -38, st: { heat: 1.25 } },
        { t: 0.05, R: [16, 4, 21], D: [20, 12], L: [-84, -8, 25], feet: 'lungeL', lean: 16, z: -9, y: 4, tw: 4, s: 1, fx: 'flames', st: { heat: 1.5 }, cape: 38 },
        { t: 0.06, R: [-44, -24, 20], D: [-60, -26], L: [-118, -14, 25], feet: 'lungeL', lean: 22, z: -11, y: 5, tw: 32, s: 1, st: { heat: 1.35 }, cape: 46 },
        { t: 0.133, R: [-52, -32, 19], D: [-86, -34], L: [-122, -18, 25], feet: 'lungeL', lean: 20, z: -11, y: 5, tw: 36, s: 1, st: { heat: 1.1 }, cape: 32 }],
      [ // พ่นไฟ: สูดลมเข้าเต็มปอด แล้วก้มเป่าผ่านคบเพลิง
        { t: 0.13, R: [104, 2, 25], D: [124, 58], L: [-84, 4, 26], lean: -15, z: -4, y: -1, tw: -18, st: { heat: 0.75, blow: 0 }, cape: 20 },
        { t: 0.07, R: [6, -20, 21.8], D: [4, 28], L: [-108, -14, 26], feet: 'lungeR', lean: 15, z: -8, y: 3, tw: 14, fx: 'breath', st: { heat: 1.1, blow: 1 }, cape: 40 },
        { t: 0.1, R: [6, -22, 21.8], D: [4, 24], L: [-110, -18, 26], feet: 'lungeR', lean: 18, z: -8.8, y: 3, tw: 15, st: { heat: 1.2, blow: 1.15 }, cape: 46 },
        { t: 0.16, R: [16, -20, 21.4], D: [20, 34], L: [-98, -18, 25], feet: 'lungeR', lean: 13, z: -8, y: 3, tw: 10, st: { heat: 1, blow: 0.1 }, cape: 30 }],
      [ // กระโดดชูสุดแขน แล้วทิ้งเข่าปักไฟลงพื้น
        { t: 0.108, R: [104, 0, 25.6], D: [118, 40], L: [-40, 4, 22], feet: 'lungeL', lean: 2, z: -4, tw: -20, st: { heat: 1.1 } },
        { t: 0.156, R: [66, 66, 27], D: [120, 82], L: [-70, 20, 26], feet: 'pass_', lean: -13, z: -1, air: 12, tw: -22, st: { heat: 1.4 }, cape: 54 },
        { t: 0.05, R: [16, 14, 21], D: [10, 30], L: [-92, 0, 26], feet: 'lungeR', lean: 12, z: -6, air: 5, tw: 0, s: 1, st: { heat: 1.5 } },
        { t: 0.06, R: [8, -32, 21.4], D: [6, -34], L: [-112, 10, 26], feet: 'kneel', lean: 26, z: -18, y: 4, tw: 14, s: 1, fx: 'firewall', st: { heat: 1.9 }, cape: 60 },
        { t: 0.216, R: [8, -34, 21], D: [8, -32], L: [-114, 16, 26], feet: 'kneel', lean: 23, z: -17.4, y: 4, tw: 14, st: { heat: 1.6 }, cape: 40 }]],
    cast: [
      { t: 0.14, R: [54, -40, 15], D: [70, 40], L: [16, -30, 16], feet: 'close', lean: 21, z: -14, y: -1, tw: -8, st: { heat: 0.55 } },
      { t: 0.1, R: [96, 18, 26], D: [112, 58], L: [-66, -16, 25], feet: 'side', lean: 0, z: -6, tw: -14, s: 1, st: { heat: 1.3 }, cape: 36 },
      { t: 0.18, R: [100, 46, 28.4], D: [114, 62], L: [-74, -14, 27.4], feet: 'side', lean: -9, z: -5, tw: -18, fx: 'cast', st: { heat: 2, palm: 1 }, cape: 58 },
      { t: 0.16, R: [100, 42, 28.2], D: [116, 60], L: [-74, -8, 27.2], feet: 'side', lean: -7, z: -6.2, tw: -17, st: { heat: 1.75, palm: 1 }, cape: 44 }],
    channel: [
      { t: 0.6, R: [100, 26, 27], D: [116, 58], L: [-60, 0, 26], feet: 'wide', lean: 0, z: -8.6, tw: -14, st: { heat: 1.5, palm: 0.9 }, cape: 34 },
      { t: 0.6, R: [100, 33, 27], D: [116, 62], L: [-60, 10, 26], feet: 'wide', lean: -2, z: -7, tw: -14, st: { heat: 1.8, palm: 1 }, cape: 50 }],
    hold: { p: [20, -4, 1], D: [118, 50, 0], b: 4 },
    // ไฟของตัวปั้นเดิมปิดไว้เพราะวาดใหม่เองใน draw()  ตอนขี่สัตว์ใช้ตัววาดเดิม จึงปล่อยไฟเดิมไว้
    pose(p, i) { const w = i.u * TAU, n = i.name; if (n === 'channel') { p.v[34] += 3.4 * sin(w); p.v[36] += 3.4 * cos(w); } if (i.h.mount) return; const k = blaze(i.h); p.st = Object.assign({}, p.st, !k.own ? { out: 1 } : k.len ? { flame: 0.02 } : null); room(p, i, 26, /cast|channel|combo/.test(n) ? 62 : 46); },
    // ยืนเล่น: หรี่ไฟแล้วสะพายเฉียงหลัง หัวโผล่ข้างหัวฝั่งขวา
    rest(w, i) { const V = V3, d = V.unit([0.78, -0.06, 0.66]), x = V.unit(V.cross([0, 1, 0], d)); w.at = 'back'; w.o = [-3, w.o[1] - 26, -18]; w.ax = V.cols(x, V.cross(d, x), d); const k = blaze(i.h); w.st = Object.assign(pad(Object.assign({}, w.st, { coil: 0, out: k.own ? 0 : 1, flame: k.len ? 0.02 : 0.5 }), d, 26, 1.14, 36), { own: i.h.own ? 1 : 0, heat: 0.5 }); },
    over(P, w, a) { if (!w.far) { w.far = 1; if (w.st.own) toward(w, a, 1); } return beside(P, w, a); },
    under(g, i) { if (i.w.at === 'ground') return; const f = i.w.st.heat === undefined ? 1 : i.w.st.heat, C = fuel(i), k = blaze(i.h), p = i.on(k.len ? k.at + 4 : 16), w = i.P.u * TAU, W = draft(i), q = k.len ? [p[0] + W[0] * 9, p[1] - 8 * f + W[1] * 6] : p, A = [() => aura(g, q, 28 + 9 * f + sin(w * 3), mix(C[2], '#ffc65c', 0.35), 0.52 + 0.14 * f)]; if (f > 1.6 && /cast|channel/.test(i.P.clip)) A.push(() => burst(g, q, 14, 22 + 9 * f, 12, i.P.u * 1.2, fade(pale(C[3], 0.6), 0.75), 0.9)); halo(g, 0.4, A); },
    draw(g, i) {
      if (i.w.at === 'ground') return; const s = i.w.st, n = i.P.clip, u = i.P.u, w = u * TAU, f = s.heat === undefined ? 1 : s.heat, C = fuel(i), k = blaze(i.h), z = 1.3 * L.BIG * K.torch.size, W = draft(i), v = Math.hypot(...W), p = i.on(k.at + 0.6), R = i.h.pup.R, loop = /ready|walk|run|channel/.test(n), t = w * (loop ? 3 : 5);
      if (k.len) {
        const lean = Math.atan2(W[0], 1 - W[1]), len = k.len * z * 1.16 * f * clamp(Math.hypot(W[0], 1 - W[1]), 0.45, 1.4), r = k.r * z * (0.62 + 0.5 * f) * (1 - 0.12 * Math.min(1, v)); fire(g, p, len, r, clamp(lean, -2.6, 2.6), 0.22 * sin(t + 1) + clamp(W[0], -1, 1) * 0.3, t, C);
      }
      // พ่นไฟไปข้างหน้า
      const b = since(i) >= 0 ? s.blow || 0 : 0; if (b > 0.05) { const fx = R.sa, fy = R.ca * L.M.TILT, m = Math.hypot(fx, fy); fire(g, [p[0] + fx * 5, p[1] - 9 + fy * 6], (14 + 34 * m) * b, (6 + 4.5 * b) * (1 + 0.7 * (1 - m)), Math.atan2(fx, -fy), 0.12 * sin(t), t * 1.4, C); }
      // สะเก็ดไฟปลิวจากปลายเปลว
      const m = f > 1.2 ? 6 : 4, L1 = k.len ? k.len * z * f * 0.8 : 14; for (let j = 0; j < m; j++) { const q = (u * (loop ? 1 : 2) + j / m) % 1, x = p[0] + sin(j * 2.4) * 5 + 3 * sin(q * 7 + j) + W[0] * (L1 + 26 * q), y = p[1] - L1 * (1 - 0.6 * Math.min(1, v)) - (18 + 6 * f) * q + W[1] * 16 * q, e = (2 - 1.3 * q) * (0.8 + 0.25 * f); g.globalAlpha = sin(PI * Math.min(1, q * 1.1)); g.fillStyle = q < 0.45 ? C[3] : C[2]; g.beginPath(); g.moveTo(x, y - e * 1.3); g.lineTo(x + e * 0.8, y); g.lineTo(x, y + e * 1.3); g.lineTo(x - e * 0.8, y); g.fill(); } g.globalAlpha = 1;
      // ไฟบนฝ่ามือว่าง
      const h = palm(i), a = n === 'ready' ? 0.5 : (s.palm || 0) * (n === 'cast' ? step(0.36, 0.52, u) : 1); const o = seen(i, h, 12 * a, 5 * a); if (a > 0.05 && o > 0.03) { g.globalAlpha = o; aura(g, [h[0], h[1] - 12 * a], 24 * a, C[2], 0.7); fire(g, [h[0], h[1] - 4], 19 * a, 5.6 * a, 0, 0.3 * sin(w + 2), t, C); g.globalAlpha = 1; }
    } };
})(typeof self !== 'undefined' ? self : globalThis);
