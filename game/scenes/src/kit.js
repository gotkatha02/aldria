// kit.js — ตัวช่วยเวลา ตัวหนังสือ และเอฟเฟกต์ลายเส้นที่ทุกฉากใช้  ทุกอย่างคิดจากเวลา t อย่างเดียว ไม่เก็บสถานะ
(function (root) {
  const A = root.AldriaScenes = root.AldriaScenes || {}, LINE = '#21161f', PAPER = '#fff1d2', TAU = Math.PI * 2, FONT = 'Mitr, "Noto Sans Thai", sans-serif';
  const cl = (x, a, b) => Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x)), lerp = (a, b, k) => a + (b - a) * k, span = (t, a, b) => cl((t - a) / (b - a));
  const ease = u => u * u * (3 - 2 * u), out = u => 1 - (1 - u) ** 3, pop = u => u >= 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2, wave = Math.sin, rnd = (i, s) => { const x = Math.sin(i * 127.1 + (s || 0) * 311.7) * 43758.5453; return x - Math.floor(x); };
  const SIN = [null, '#6cc3dd', '#f09a4a', '#f2cf4a', '#f07aa6', '#6ad08a', '#f2604f', '#b39bf2'];      // สีบาปของดัน 1-7 สว่างกว่าสีชุดเล็กน้อยให้อ่านบนพื้นมืด

  // ---------- ตัวหนังสือไทย: ตัดบรรทัดตามคำ และแยกทีละตัวโดยสระไม่หลุดจากพยัญชนะ
  const seg = k => typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('th', { granularity: k }) : null, W = seg('word'), G = seg('grapheme');
  const words = s => W ? [...W.segment(s)].map(x => x.segment) : s.split(/(?<= )/), letters = s => G ? [...G.segment(s)].map(x => x.segment) : s.match(/[^\u0e31\u0e34-\u0e3a\u0e47-\u0e4e][\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]*/g) || [];
  const cache = new Map();
  // '|' ในข้อความ = จุดที่อยากให้ตัดถ้าไม่พอหนึ่งบรรทัด
  function wrap(g, s, max) {
    const id = g.font + '|' + Math.round(max) + '|' + s; let L = cache.get(id); if (L) return L; const cut = s.indexOf('|'); if (cut > 0) { const j = s.replace('|', ''); L = g.measureText(j).width <= max ? [j] : [s.slice(0, cut), s.slice(cut + 1)]; } else if (g.measureText(s).width <= max) L = [s];
    else {                                                         // เว้นวรรคคือจุดตัดที่อ่านง่ายที่สุด ถ้าได้สองบรรทัดพอดีให้ใช้จุดนั้นก่อน
      let best = null; for (let i = s.indexOf(' '); i > 0; i = s.indexOf(' ', i + 1)) { const m = Math.max(g.measureText(s.slice(0, i)).width, g.measureText(s.slice(i + 1)).width); if (m <= max && (!best || m < best[0])) best = [m, i]; }
      if (best) L = [s.slice(0, best[1]), s.slice(best[1] + 1)]; else { const V = words(s); let two = null; for (let i = 1; i < V.length; i++) { const a = V.slice(0, i).join('').trim(), b = V.slice(i).join('').trim(), m = Math.max(g.measureText(a).width, g.measureText(b).width); if (m <= max && (!two || m < two[0])) two = [m, a, b]; } L = two ? two.slice(1) : ['']; if (!two) for (const w of V) { const q = L[L.length - 1] + w; if (g.measureText(q.trimEnd()).width > max && L[L.length - 1]) L.push(w.trimStart()); else L[L.length - 1] = q; } L = L.map(x => x.trim()).filter(Boolean); }
    } if (cache.size > 300) cache.clear(); cache.set(id, L); return L;
  }
  function text(g, s, x, y, px, o) { o = o || {}; g.font = `${o.w || 600} ${px}px ${FONT}`; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; if (o.edge !== 0) { g.lineWidth = o.edge || px * 0.24; g.strokeStyle = o.line || LINE; g.strokeText(s, x, y); } g.fillStyle = o.c || PAPER; g.fillText(s, x, y); return g.measureText(s).width; }
  // ชื่อบอส: วาดทีละตัว  each(i, n, u) คืน { x, y, s, r, a } เลื่อน ย่อ หมุน จาง ของตัวนั้น (หน่วย = ขนาดตัวอักษร)
  function title(g, s, x, y, px, max, o) {
    g.font = `600 ${px}px ${FONT}`; const L = wrap(g, s, max), lh = px * 1.28; let i = 0; const n = letters(s.replace(/[ |]/g, '')).length, runs = []; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    L.forEach((l, j) => { const cs = letters(l); let q = 0, w = g.measureText(l).width, x0 = o.align === 'center' ? x - w / 2 : x; for (const c of cs) { const a = g.measureText(l.slice(0, q)).width; q += c.length; if (c === ' ') continue; const cw = g.measureText(c).width, e = o.each ? o.each(i, n) : {}; i++; runs.push([c, x0 + a + cw / 2, y + (j - L.length + 1) * lh, cw, e]); } });
    for (const pass of [0, 1, 2]) for (const [c, X, Y, w, e] of runs) { const a = e.a === undefined ? 1 : e.a; if (a <= 0.01) continue; g.save(); g.globalAlpha *= a; g.translate(X + (e.x || 0) * px, Y + (e.y || 0) * px); if (e.r || e.s) { g.translate(0, -px * 0.35); g.rotate(e.r || 0); g.scale(e.s || 1, e.s || 1); g.translate(0, px * 0.35); }
      if (pass === 0) { g.lineWidth = px * 0.34; g.strokeStyle = LINE; g.strokeText(c, -w / 2, px * 0.09); } else if (pass === 1) { g.lineWidth = px * 0.24; g.strokeStyle = LINE; g.strokeText(c, -w / 2, 0); } else { g.fillStyle = o.c; g.fillText(c, -w / 2, 0); if (o.mark) o.mark(g, e, w, px); } g.restore(); }
    return { lines: L.length, top: y - (L.length - 1) * lh - px, width: Math.max(...L.map(l => { g.font = `600 ${px}px ${FONT}`; return g.measureText(l).width; })) };
  }

  // ---------- เอฟเฟกต์  p = ปากกาของมอน (AldriaMobs.Pen)
  const star = (p, x, y, r, c, lw, rot, k) => p.poly(Array.from({ length: 10 }, (_, i) => { const a = i * TAU / 10 - TAU / 4 + (rot || 0), q = i % 2 ? r * (k || 0.46) : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), c, lw);
  const spark = (p, x, y, r, c, lw) => p.path(`M${x} ${y - r}Q${x + r * 0.14} ${y - r * 0.14} ${x + r} ${y}Q${x + r * 0.14} ${y + r * 0.14} ${x} ${y + r}Q${x - r * 0.14} ${y + r * 0.14} ${x - r} ${y}Q${x - r * 0.14} ${y - r * 0.14} ${x} ${y - r}Z`, c, lw || 0);
  const alpha = (g, a, f) => { if (a <= 0.01) return; const b = g.globalAlpha; g.globalAlpha = b * Math.min(1, a); f(); g.globalAlpha = b; };
  // เสี้ยวดาว: รูปเดียวกับที่ฝังในตัวบอส
  const shard = (p, x, y, s, rot, c) => p.at(x, y, s, q => q.path('M-2 13L-13 1L-8 -1L-9 -16L-2 -5L4 -28L8 -4L16 -11L13 5L6 13Z', c || '#a98bea', 2.8).path('M0 9L-4 0L-5 -7L0 0L4 -17L4 0Z', '#f4eeff', 0), rot || 0);
  const soft = {}, glow = (g, x, y, r, c, a) => {                  // แสงนุ่ม อบครั้งเดียวต่อสี
    let q = soft[c]; if (!q) { q = soft[c] = document.createElement('canvas'); q.width = q.height = 128; const h = q.getContext('2d'), e = h.createRadialGradient(64, 64, 0, 64, 64, 64), n = parseInt(c.slice(1), 16), f = k => `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${k})`; e.addColorStop(0, f(1)); e.addColorStop(0.3, f(0.55)); e.addColorStop(1, f(0)); h.fillStyle = e; h.fillRect(0, 0, 128, 128); }
    const m = g.globalCompositeOperation, b = g.globalAlpha; g.globalCompositeOperation = 'lighter'; g.globalAlpha = b * cl(a === undefined ? 0.6 : a); g.drawImage(q, x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = m; g.globalAlpha = b;
  };
  const ring = (p, x, y, r, k, c, lw) => { if (k <= 0 || k >= 1) return; const q = out(k); alpha(p.g, 1 - k * k, () => { p.ell(x, y, r * q, r * q * 0.5, null, (lw || 11) * (1 - k * 0.6) + 5, LINE); p.ell(x, y, r * q, r * q * 0.5, null, (lw || 11) * (1 - k * 0.6), c); }); };
  const dust = (p, x, y, r, k, c, n) => { if (k <= 0 || k >= 1) return; n = n || 12; alpha(p.g, 1.4 - 1.4 * k, () => { for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(i, 3), q = r * (0.35 + 0.75 * out(k)) * (0.8 + 0.4 * rnd(i, 1)), s = r * 0.17 * (0.5 + rnd(i, 2)) * wave(Math.PI * Math.min(1, 0.25 + k * 0.75)); p.ball(x + Math.cos(a) * q, y + wave(a) * q * 0.5 - s * 0.6 - k * r * 0.12, s, s * 0.85, c || '#e8cf92', 3.4); } }); };
  // เศษที่ตกหรือปลิวในกรอบกว้าง w สูง h รอบจุด (x, y)  f(p, i, x, y, หมุน)
  const drift = (p, x, y, w, h, n, t, o, f) => { for (let i = 0; i < n; i++) { const v = (0.6 + 0.8 * rnd(i, 1)) * (o.v || 0.3), u = (rnd(i, 2) + t * v) % 1, X = x + ((rnd(i, 3) + t * (o.wind || 0) + 9) % 1 - 0.5) * w + wave(t * 2 + i) * (o.sway || 18), Y = y + ((o.up ? 1 - u : u) - 0.5) * h; alpha(p.g, Math.min(1, u * 8, (1 - u) * 8), () => f(p, i, X, Y, t * (2 + 2 * rnd(i, 4)) + i)); } };
  const leaf = (p, x, y, s, r, c) => p.at(x, y, s, q => q.path('M-13 0Q0 -9 13 0Q0 9 -13 0Z', c, 3), r), petal = (p, x, y, s, r, c) => p.at(x, y, [s, s * Math.max(0.25, Math.abs(wave(r)))], q => q.path('M0 9Q-11 0 -5 -9L0 -5L5 -9Q11 0 0 9Z', c, 3), r * 0.6);
  const coin = (p, x, y, s, r) => p.at(x, y, [s * Math.max(0.16, Math.abs(Math.cos(r))), s], q => q.dot(0, 0, 11, '#f2c14e', 3.4).dot(0, 0, 6.5, null, 2.6, '#a8742a'));
  // เส้นความเร็วรอบจอ (พิกัดจอ)
  const speed = (g, w, h, t, a, c) => { if (a <= 0) return; g.save(); g.translate(w / 2, h / 2); g.fillStyle = c || PAPER; g.globalAlpha *= a; const R = Math.hypot(w, h) / 2, k = Math.floor(t * 14); for (let i = 0; i < 34; i++) { const b = (i + rnd(i, k)) / 34 * TAU, q = R * (0.72 + 0.2 * rnd(i, k + 1)), d = 0.008 + 0.014 * rnd(i, k + 2); g.beginPath(); g.moveTo(Math.cos(b) * q, wave(b) * q); g.lineTo(Math.cos(b - d) * R * 1.1, wave(b - d) * R * 1.1); g.lineTo(Math.cos(b + d) * R * 1.1, wave(b + d) * R * 1.1); g.fill(); } g.restore(); };
  Object.assign(A, { U: { LINE, PAPER, TAU, FONT, SIN, cl, lerp, span, ease, out, pop, rnd, words, letters, wrap, text, title, star, spark, alpha, shard, glow, ring, dust, drift, leaf, petal, coin, speed } });
})(typeof self !== 'undefined' ? self : globalThis);
