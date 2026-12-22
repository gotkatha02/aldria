// z15 ชายขอบดาวตก — พื้น อวกาศ สะพานแสง และตัวช่วยวางแมพ (โหลดก่อนไฟล์ภาพอื่นของโซน)
//   Z.S = ชิ้นภาพของโซน รวมเข้า W.zone ใน art.js   Z.beam / Z.steps / Z.walk = ตัวช่วยวางสะพานแสงกับบันไดลอยในไฟล์แมพ
(function (root) {
  const W = root.AldriaWorld || require('../../src/build.js'), A = root.AldriaMaps || require('../../../maps/src'), Z = W.z15 = W.z15 || { S: {} };

  // ---------------- ตัวช่วยวางแมพ (ไม่แตะ DOM)
  // เปิดทางเดินตามเส้นโดยไม่วาดอะไร ใช้เชื่อมช่องว่างระหว่างแผ่นหินลอย
  Z.walk = (M, P, w) => { M.along(P, w / 2, c => { M.t[c] = A.T.BRIDGE; M.keep[c] = 2; }); return M; };
  // สะพานแสงโค้งตามจุด   ปลายต้องล้ำเข้าเกาะราว 2 ก้าว
  Z.beam = (M, P, w, o) => { const C = W.curve(P, false, 1.2); M.deck({ poly: W.ribbon(C, w || 4.4) }, Object.assign({ kind: 'light', posts: false, ripple: false, thick: 11 }, o)); Z.walk(M, C, (w || 4.4) - 0.6); for (let i = 3; i < C.length - 2; i += 6) M.light(C[i][0], C[i][1], '#9ad0ff', 230); return M; };
  // บันไดลอยขาดเป็นช่วง: แผ่นหินทีละแผ่น เอียงไม่เท่ากัน เดินต่อกันได้
  Z.steps = (M, P, w, o) => { const C = W.curve(P, false, 0.5), len = (o && o.len) || 2.3, gap = (o && o.gap) || 0.62; let d = 0, i = 0, k = 0; while (i < C.length - 1) { let j = i; d = 0; while (j < C.length - 1 && d < len) { d += Math.hypot(C[j + 1][0] - C[j][0], C[j + 1][1] - C[j][1]); j++; } if (d < len * 0.5) break; const a = C[i], b = C[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, r = n => W.h2(k, n, 15) - 0.5, h = w / 2, at = (t, s) => [a[0] + ux * t - uy * s, a[1] + uy * t + ux * s];
      M.deck({ poly: [at(r(1) * 0.3, -h - r(2) * 0.6), at(l + r(3) * 0.3, -h - r(4) * 0.6), at(l + r(5) * 0.3, h + r(6) * 0.6), at(r(7) * 0.3, h + r(8) * 0.6)] }, { kind: 'slabs', posts: false, ripple: false, thick: 24 }); let e = 0; while (j < C.length - 1 && e < gap) { e += Math.hypot(C[j + 1][0] - C[j][0], C[j + 1][1] - C[j][1]); j++; } i = j; k++; } return Z.walk(M, C, w - 0.4); };
  if (typeof module !== 'undefined' && module.exports) module.exports = Z;
  if (!W.TEX) return;      // ใน node ใช้แค่ตัวช่วยวางแมพ

  const { mix, fade, tone, ink, noise, h2, sprinkle, dab } = W, mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const fbm = (x, y, s) => noise(x, y, s) * 0.54 + noise(x * 2.1, y * 2.1, s + 3) * 0.28 + noise(x * 4.3, y * 4.3, s + 7) * 0.18, rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  // กรอบของแผ่นพื้นที่กำลังวาด อ่านจาก transform
  const frame = p => { const m = p.g.getTransform(), X = Math.round(-m.e / m.a), Y = Math.round(-m.f / m.d); return [X, Y, X + 512, Y + 512]; };
  // ฟังก์ชันลายถูกเรียกทีละจุด   อันนี้ทำให้ได้วาดทั้งแผ่นครั้งเดียวต่อหนึ่งพื้น (จุดแรกของรอบ)
  const once = (key, fn) => (p, x, y, r, q, L) => { const k = x + ',' + y; if (p[key] === undefined) p[key] = k; if (p[key] === k) fn(p, frame(p), L); };

  // ประกาย 4 แฉก ดาว 5 แฉก
  Z.spark = (p, x, y, z, c) => p.path(`M${x} ${y - z}Q${x + z * 0.1} ${y - z * 0.1} ${x + z} ${y}Q${x + z * 0.1} ${y + z * 0.1} ${x} ${y + z}Q${x - z * 0.1} ${y + z * 0.1} ${x - z} ${y}Q${x - z * 0.1} ${y - z * 0.1} ${x} ${y - z}Z`, c, 0);
  Z.starD = (x, y, r, rot, k) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 + (rot || 0), q = i % 2 ? r * (k || 0.46) : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return d + 'Z'; };
  Z.star = (p, x, y, r, c, rot, lw) => { p.path(Z.starD(x, y, r, rot), c, lw === undefined ? Math.max(2, r * 0.22) : lw, ink(c, 0.55)); p.path(Z.starD(x - r * 0.1, y - r * 0.12, r * 0.56, rot), tone(c, 0.55), 0); return p; };

  // ---------------- อวกาศ: เนบิวลาจากนอยส์ต่อเนื่องทั้งแมพ ดาวสามขนาด กาแล็กซี เศษหินไกลๆ
  const DEEP = rgb('#130d38'), IND = rgb('#2b1f6e'), VIO = rgb('#5a37a6'), PINK = rgb('#d86fd0'), BLUE = rgb('#4a86d8'), CREAM = rgb('#ffe3d8');
  function space(p, V) {
    const { g } = p, N = 66, st = 8, X0 = V[0] - st, Y0 = V[1] - st, cv = mk(N, N), q = cv.getContext('2d'), I = q.createImageData(N, N), D = I.data;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (X0 + (i + 0.5) * st) / 1000, y = (Y0 + (j + 0.5) * st) / 560, wx = fbm(x * 0.9, y * 0.9, 11) - 0.5, wy = fbm(x * 0.9, y * 0.9, 23) - 0.5, a = fbm(x + wx * 1.6, y + wy * 1.6, 31), b = fbm(x * 0.7 + wy * 1.3 + 9, y * 0.7 - wx * 1.3, 47), ridge = 1 - Math.abs(2 * a - 1), c1 = ss(0.3, 0.72, a), v = ss(0.46, 0.8, b) * ss(0.55, 0.95, ridge), pk = ss(0.82, 0.985, ridge) * ss(0.44, 0.68, b), bl = ss(0.58, 0.82, 1 - b) * ss(0.7, 0.96, ridge), dark = 1 - ss(0.5, 0.74, fbm(x * 1.7, y * 2.1, 61)) * 0.45, o = (j * N + i) * 4;
      for (let k = 0; k < 3; k++) { let z = DEEP[k] + (IND[k] - DEEP[k]) * c1; z += (VIO[k] - z) * v * 0.72; z += (BLUE[k] - z) * bl * 0.42; z += (PINK[k] - z) * pk * 0.5; z += (CREAM[k] - z) * pk * pk * 0.16; D[o + k] = z * dark + DEEP[k] * (1 - dark); } D[o + 3] = 255; }
    q.putImageData(I, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(cv, X0, Y0, N * st, N * st);
    const E = m => [V[0] - m, V[1] - m, V[2] + m, V[3] + m];
    // กาแล็กซีกับเศษหินไกลๆ
    sprinkle(E(260), 860, 620, 171, (x, y, r, z) => { if (r > 0.5) return; const c = r < 0.25 ? '#ffb8ec' : '#a8d4ff', s = 0.7 + z * 0.8; p.at(x, y, s, k => { const h = k.g; h.save(); h.rotate(-0.4 + z); h.scale(1, 0.42); W.dab(h, c, 0, 0, 78, 78, 0.5); for (let a = 0; a < 2; a++) for (let i = 0; i < 26; i++) { const t = i / 26, u = t * 5 + a * Math.PI, d = 8 + t * 74; h.globalAlpha = (1 - t) * 0.9; k.dot(Math.cos(u) * d, Math.sin(u) * d, 3.4 - t * 2, i % 3 ? c : '#ffffff', 0); } h.globalAlpha = 1; W.dab(h, '#fff6e0', 0, 0, 26, 26, 1); h.restore(); }); });
    sprinkle(E(80), 260, 170, 181, (x, y, r, z) => { if (r > 0.26) return; const s = 7 + z * 15, c = '#40317e'; p.r = A.mulberry32((r * 1e9) | 0); p.poly([[x - s, y - s * 0.1], [x - s * 0.5, y - s * 0.62], [x + s * 0.4, y - s * 0.55], [x + s, y], [x + s * 0.4, y + s * 0.62], [x - s * 0.5, y + s * 0.5]], c, 2, '#211850').poly([[x - s, y - s * 0.1], [x - s * 0.5, y - s * 0.62], [x + s * 0.4, y - s * 0.55], [x - s * 0.1, y - s * 0.06]], '#6552a8', 0); });
    // ดาว
    sprinkle(V, 21, 17, 191, (x, y, r, z) => { if (r < 0.62) { g.globalAlpha = 0.3 + z * 0.6; p.dot(x, y, 0.7 + z * 0.8, r < 0.14 ? '#ffd9f4' : r < 0.26 ? '#bfe0ff' : '#ffffff', 0); } }); g.globalAlpha = 1;
    sprinkle(E(30), 104, 74, 201, (x, y, r, z) => { if (r > 0.6) return; const c = r < 0.16 ? '#ffe6a8' : r < 0.3 ? '#ffc4ee' : '#dff0ff', s = 3.4 + z * z * 7; dab(g, c, x, y, s * 2.6, s * 2.6, 0.34); Z.spark(p, x, y, s, c); });
    // กลุ่มดาวจางๆ ในความว่าง
    sprinkle(E(240), 700, 460, 211, (x, y, r, z) => { if (r > 0.42) return; const n = 4 + Math.floor(z * 3), P = Array.from({ length: n }, (_, i) => [x - 110 + i * 220 / n + h2(i, 1, r * 1e6 | 0) * 34, y + (h2(i, 2, r * 1e6 | 0) - 0.5) * 120]); p.seg(P, 1.6, 'rgba(170,200,255,.34)'); for (const k of P) { dab(g, '#bfe0ff', k[0], k[1], 13, 13, 0.6); Z.spark(p, k[0], k[1], 6, '#ffffff'); } });
  }
  Z.space = { sea: 'star', fill: '#2b1f6e', deep: '#130d38', light: '#5a37a6', glow: '#e07ad8', detail: once('z15sea', space) };

  // ---------------- แผ่นหินตาหมากรุกเบี้ยว ร่องแสงทอง   L.lit = ร่องสว่างมากน้อย 0-1   L.gx L.gy = ขนาดแผ่น
  const corner = (i, j, gx, gy) => [i * gx + j * gx * 0.31 + (h2(i, j, 301) - 0.5) * gx * 0.46, j * gy + (h2(i, j, 302) - 0.5) * gy * 0.5 + i * gy * 0.12];
  function plates(p, V, L) {
    const { g } = p, gx = L.gx || 290, gy = L.gy || 132, lit = L.lit === undefined ? 0.5 : L.lit, gold = L.crack || '#ffd97a', edge = (a, b, s) => { const m = [(a[0] + b[0]) / 2 + (h2(s, 1, 303) - 0.5) * 34, (a[1] + b[1]) / 2 + (h2(s, 2, 303) - 0.5) * 18]; return [a, [(a[0] + m[0]) / 2 + (h2(s, 3, 303) - 0.5) * 16, (a[1] + m[1]) / 2 + (h2(s, 4, 303) - 0.5) * 9], m, [(b[0] + m[0]) / 2 + (h2(s, 5, 303) - 0.5) * 16, (b[1] + m[1]) / 2 + (h2(s, 6, 303) - 0.5) * 9], b]; };
    const E = []; const j0 = Math.floor(V[1] / gy) - 14, j1 = Math.ceil(V[3] / gy) + 14; for (let j = j0; j <= j1; j++) for (let i = Math.floor((V[0] - j * gx * 0.31) / gx) - 2; i <= Math.ceil((V[2] - j * gx * 0.31) / gx) + 1; i++) { const a = corner(i, j, gx, gy), b = corner(i + 1, j, gx, gy), c = corner(i + 1, j + 1, gx, gy), d = corner(i, j + 1, gx, gy), x0 = Math.min(a[0], d[0]) - 40, x1 = Math.max(b[0], c[0]) + 40, y0 = Math.min(a[1], b[1]) - 30, y1 = Math.max(c[1], d[1]) + 30; if (x1 < V[0] || x0 > V[2] || y1 < V[1] || y0 > V[3]) continue;
      const e1 = edge(a, b, i * 7919 + j * 31), e2 = edge(b, c, (i + 1) * 104729 + j * 57 + 3), e3 = edge(d, c, i * 7919 + (j + 1) * 31), e4 = edge(a, d, i * 104729 + j * 57 + 3), P = e1.concat(e2.slice(1), e3.slice(0, -1).reverse(), e4.slice(1, -1).reverse()), k = h2(i, j, 304), f = tone(L.fill, ((i + j) & 1 ? 0.13 : -0.12) + k * 0.14 - 0.07);
      p.poly(P, fade(f, 0.62), 0); g.save(); g.beginPath(); P.forEach((z, n) => n ? g.lineTo(z[0], z[1]) : g.moveTo(z[0], z[1])); g.closePath(); g.clip(); p.seg(e4.slice().reverse().concat(e1), 15, fade(tone(L.fill, 0.42), 0.34)); p.seg(e2.concat(e3.slice().reverse()), 17, fade(tone(L.fill, -0.42), 0.3));
      const cx = (a[0] + c[0]) / 2, cy = (a[1] + c[1]) / 2; if (k < 0.55) p.seg([[cx - 46, cy - 8 + k * 20], [cx - 10, cy + 4], [cx + 8, cy - 7], [cx + 50, cy + 6 - k * 16]], 2.6, fade(tone(L.fill, -0.4), 0.55)); if (k > 0.35) p.ell(cx + 40 - k * 70, cy - 16, 34, 9, fade(tone(L.fill, 0.36), 0.4), 0); g.restore(); E.push(e1, e4); }
    for (const e of E) { const m = e[2], n = noise(m[0] / 520, m[1] / 260, 305), on = n > 1 - lit ? ss(1 - lit, 1.18 - lit, n) : 0; p.seg(e, 8, fade(ink(L.fill, 0.5), 0.85)); if (on > 0.02) { for (const [w, al] of [[34, 0.12], [20, 0.2]]) p.seg(e, w, fade(gold, al * on)); p.seg(e, 5.4, mix(tone(L.fill, -0.4), gold, 0.35 + on * 0.65)); if (on > 0.45) p.seg(e, 2, '#fff6d6'); } else p.seg(e.map(z => [z[0], z[1] + 3]), 2, fade(tone(L.fill, 0.4), 0.45)); }
    sprinkle(V, 58, 34, 306, (x, y, r, q) => { if (r < 0.1) p.ell(x + 1, y + 2.4, 6 + q * 5, 3.6 + q * 2.6, tone(L.fill, -0.4), 0).ell(x, y, 5.6 + q * 5, 3.2 + q * 2.4, tone(L.fill, 0.3), 0); else if (r < 0.2) { p.r = A.mulberry32((r * 1e9) | 0); p.tuft(x, y, 0.5 + q * 0.4, L.blade || tone(L.fill, 0.3)); } else if (r < 0.26) Z.spark(p, x, y, 3 + q * 4, q < 0.5 ? '#ffffff' : gold); });
  }
  W.TEX.z15_plates = once('z15plate', plates);
  // หญ้าดาว: พรมมอสเรืองแสงนุ่ม มีประกาย
  W.TEX.z15_moss = (p, x, y, r, q, L) => { if (r < 0.34) p.tuft(x, y, 0.55 + q * 0.5, L.blade || tone(L.fill, 0.26), fade(ink(L.fill, 0.5), 0.3)); else if (r < 0.5) p.ell(x, y, 7 + q * 7, 3.4 + q * 3, q < 0.5 ? tone(L.fill, 0.15) : tone(L.fill, -0.12), 0); else if (r < 0.56) Z.spark(p, x, y, 3 + q * 4, '#fff8e0'); };
  // ทางเดินฝุ่นดาว: สว่าง นุ่ม มีเกล็ดระยิบ
  W.TEX.z15_dust = (p, x, y, r, q, L) => { if (r < 0.16) p.ell(x, y, 6 + q * 9, 3 + q * 3.6, tone(L.fill, q < 0.5 ? -0.12 : 0.22), 0); else if (r < 0.24) p.ell(x, y + 1.6, 4.6 + q * 4, 3 + q * 2, tone(L.fill, -0.34), 0).ell(x, y, 4.4 + q * 4, 2.7 + q * 2, tone(L.fill, 0.36), 0); else if (r < 0.31) Z.spark(p, x, y, 3.4 + q * 4.4, q < 0.5 ? '#ffffff' : '#ffe08a'); };

  // ---------------- ปูพื้น
  // สะพานแสง: กระจกข้าวหลามตัด
  W.PAVE.z15_light = (p, L) => { p.g.fillStyle = tone(L.fill, 0.1); p.g.fillRect(-8, -8, 272, 144); for (let b = -1; b < 9; b++) for (let a = -1; a < 9; a++) { const x = a * 32 + (b & 1) * 16, y = b * 16, k = h2(((a * 2 + (b & 1)) % 16 + 16) % 16, (b % 8 + 8) % 8, 311), c = k < 0.2 ? '#ffffff' : k < 0.42 ? '#d9c8ff' : k < 0.7 ? L.fill : '#a9d6ff'; p.poly([[x, y - 14], [x + 14.5, y], [x, y + 14], [x - 14.5, y]], c, 1.6, '#7fb4ea').seg([[x - 9, y - 1], [x, y - 10]], 1.8, '#ffffff'); } };
  const rimLine = (p, d, V, c1, c2) => { const { g } = p; g.lineWidth = 34; g.strokeStyle = 'rgba(255,255,255,.34)'; g.stroke(d.path); g.lineWidth = 17; g.strokeStyle = c1; g.stroke(d.path); g.lineWidth = 7; g.strokeStyle = c2; g.stroke(d.path); };
  Z.light = { fill: '#c4e4ff', pave: 'z15_light', over: (p, d, V) => rimLine(p, d, V, '#7f9fe8', '#ffe9a8') };
  // แผ่นหินบันไดลอย
  W.PAVE.z15_slab = (p, L) => { for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) { const x = i * 85.33 + (j & 1) * 42, y = j * 32, k = h2((i + 3) % 3, j, 312); p.poly([[x + 1, y + 1], [x + 84, y + 1], [x + 84, y + 31], [x + 1, y + 31]], tone(L.fill, k * 0.2 - 0.06), 2, tone(L.fill, -0.26)); p.seg([[x + 5, y + 5], [x + 78, y + 5]], 2, tone(L.fill, 0.4)); } };
  Z.slabs = { fill: '#b7a6e2', pave: 'z15_slab', over: (p, d) => { p.g.lineWidth = 8; p.g.strokeStyle = 'rgba(255,240,200,.75)'; p.g.stroke(d.path); } };
  // ลานแผนที่ดาว: แผ่นหินครามขัดเงา เกล็ดดาวในเนื้อหิน
  W.PAVE.z15_sky = (p, L) => { const { g } = p; g.fillStyle = L.fill; g.fillRect(-8, -8, 272, 144); for (let b = -1; b < 5; b++) for (let a = -1; a < 5; a++) { const x = a * 64 + (b & 1) * 32, y = b * 32, k = h2(((a * 2 + (b & 1)) % 8 + 8) % 8, (b % 4 + 4) % 4, 313); p.poly([[x, y - 31], [x + 63, y], [x, y + 31], [x - 63, y]], tone(L.fill, k * 0.2 - 0.09), 2, tone(L.fill, -0.3)); p.seg([[x - 54, y], [x, y - 27], [x + 54, y]], 1.8, tone(L.fill, 0.22)); } for (let i = 0; i < 46; i++) { g.globalAlpha = 0.4 + h2(i, 3, 314) * 0.5; p.dot(h2(i, 1, 314) * 252 + 2, h2(i, 2, 314) * 124 + 2, 0.7 + h2(i, 4, 314), '#ffffff', 0); } g.globalAlpha = 1; };
  // ผ้าฟ้ายามค่ำที่ทอเสร็จแล้ว (ทุ่ง 2)
  W.TEX.z15_cloth = once('z15cloth', (p, V) => { const { g } = p; g.save(); g.fillStyle = '#2a2470'; g.fillRect(V[0] - 70, V[1] - 70, 652, 652); sprinkle([V[0] - 300, V[1] - 200, V[2] + 300, V[3] + 200], 260, 150, 321, (x, y, r, q) => dab(g, r < 0.4 ? '#6a3fb0' : r < 0.7 ? '#3f5fc0' : '#c060c0', x, y, 180, 90, 0.4)); for (let y = Math.floor(V[1] / 9) * 9; y < V[3]; y += 9) p.seg([[V[0], y], [V[2], y]], 1.4, 'rgba(200,190,255,.12)'); sprinkle(V, 40, 26, 322, (x, y, r, q) => { if (r < 0.5) Z.spark(p, x, y, 2.4 + q * 6, r < 0.2 ? '#ffe08a' : '#ffffff'); }); g.restore(); });

  // ---------------- เส้นบนพื้น
  // เส้นกลุ่มดาวเรืองแสง ดาวอยู่ที่จุดเลี้ยวทุกจุด (o.pts)
  W.LINES.z15_const = (p, l, V) => { const c = l.c || '#ffe9a8', { g } = p, N = [l.C[0]]; let s = 0; for (let i = 1; i < l.C.length - 1; i++) { const a = l.C[i - 1], b = l.C[i], d = l.C[i + 1], t = Math.abs(Math.atan2(d[1] - b[1], d[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0])); s += Math.hypot(b[0] - a[0], b[1] - a[1]); if (s > (l.gap || 110)) { N.push(b); s = 0; } void t; } N.push(l.C[l.C.length - 1]); p.seg(N, 15, fade(c, 0.16)).seg(N, 7, fade(c, 0.3)).seg(N, 2.8, '#fffbe6'); N.forEach((q, i) => { const z = 9 + h2(i, l.C.length, 331) * 7; dab(g, c, q[0], q[1], z * 2.6, z * 1.8, 0.7); Z.spark(p, q[0], q[1], z, '#ffffff'); }); void V; };
  // วงแหวนทองฝังพื้น มีขีดบอกองศา   จุด = [ศูนย์กลาง, จุดบนวง]   o.ticks
  W.LINES.z15_ring = (p, l) => { const a = l.C[0], b = l.C[l.C.length - 1], R = Math.abs(b[0] - a[0]), c = l.c || '#ffd97a', n = l.ticks || 0; p.ell(a[0], a[1], R, R / 2, null, (l.w || 5) + 5, fade(ink(c, 0.5), 0.8)).ell(a[0], a[1], R, R / 2, null, l.w || 5, c).ell(a[0], a[1] - 1.4, R, R / 2, null, 1.6, '#fff8dc'); for (let i = 0; i < n; i++) { const t = i / n * 6.2832, k = i % 6 ? 0.965 : 0.92, C = Math.cos(t), S = Math.sin(t); p.seg([[a[0] + C * R, a[1] + S * R / 2], [a[0] + C * R * k, a[1] + S * R * k / 2]], i % 6 ? 2.4 : 4.4, c); } };
  // รอยแตกทองเส้นใหญ่พาดพื้น
  W.LINES.z15_rift = (p, l) => { const c = '#ffd97a', C = l.C.map((q, i) => [q[0] + (h2(i, 1, 341) - 0.5) * 20, q[1] + (h2(i, 2, 341) - 0.5) * 11]).filter((_, i, a) => i % 2 === 0 || i === a.length - 1), n = C.length, w = i => (l.w || 13) * Math.pow(Math.sin(Math.PI * (i + 0.4) / n), 0.7); p.seg(C, 46, fade(c, 0.1)).seg(C, 26, fade(c, 0.18)); const up = C.map((q, i) => [q[0], q[1] - w(i) * 0.6]), dn = C.map((q, i) => [q[0], q[1] + w(i) * 0.6]).reverse(); p.poly(up.concat(dn), '#ffb84a', 6, '#3a2468').poly(C.map((q, i) => [q[0], q[1] - w(i) * 0.1]).concat(C.map((q, i) => [q[0], q[1] + w(i) * 0.5]).reverse()), '#fff3b8', 0); };

  // ---------------- ของแบนบนพื้น
  const SF = ['#ffffff', '#9ad0ff', '#ffb8ec', '#ffe08a'];
  // ดอกดาว: กลีบห้าแฉกบนก้านแก้ว
  W.DECAL.z15_starflower = (p, x, y, r, q, d) => { const C = d.colors || SF, n = 2 + Math.floor(q * 4), k = C[Math.floor(r * C.length * 0.999)]; for (let i = 0; i < n; i++) { const a = x + p.rr(-22, 22), b = y + p.rr(-9, 9), s = p.rr(0.8, 1.3), c = p.r() < 0.8 ? k : C[Math.floor(p.r() * C.length)], h = 13 * s; p.seg([[a, b], [a + 1.4, b - h]], 2.2, '#6fd0d8'); p.path(Z.starD(a + 1.4, b - h - 2, 7.4 * s, p.rr(-0.4, 0.4), 0.42), c, 1.8, ink(c, 0.42)).dot(a + 1.4, b - h - 2, 1.8 * s, '#fff3b0', 0); } };
  // กอหญ้าแก้ว
  W.DECAL.z15_glass = (p, x, y, r, q, d) => { const c = (d.colors || ['#8fd8ff', '#c9a4ff', '#8ff0e0'])[Math.floor(r * 2.99)], n = 4 + Math.floor(q * 3); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.34 + p.rr(-0.1, 0.1), h = p.rr(15, 28) * (1 - Math.abs(a) * 0.3), X = x + (i - (n - 1) / 2) * 4, ex = X + Math.sin(a) * h, ey = y - Math.cos(a) * h; p.path(`M${X - 2.6} ${y}Q${(X + ex) / 2 - 4} ${(y + ey) / 2} ${ex} ${ey}Q${(X + ex) / 2 + 4} ${(y + ey) / 2} ${X + 2.6} ${y}Z`, i % 2 ? c : tone(c, 0.3), 2, ink(c, 0.5)); } };
  // ผงดาวตก: ดาวดวงเล็กฝังพื้น
  W.DECAL.z15_fallen = (p, x, y, r, q) => { const c = r < 0.5 ? '#ffe08a' : r < 0.78 ? '#ffc4ee' : '#bfe4ff', s = 5 + q * 7; dab(p.g, c, x, y, s * 3, s * 2, 0.5); p.at(x, y, [1, 0.72], z => z.path(Z.starD(0, 0, s, r * 9), c, 2, ink(c, 0.45)).path(Z.starD(-s * 0.1, -s * 0.12, s * 0.5, r * 9), '#fffbe8', 0)); };
  Object.assign(Z, { clamp, ss, fbm, dab, SF });
})(typeof self !== 'undefined' ? self : globalThis);
