// dsp.js — เครื่องมือปั้นคลื่นเสียงล้วนๆ ไม่แตะ DOM ทุกตัวรับ sr (ตัวอย่างต่อวินาที) และทำงานบน Float32Array
(function mod(root) {
  const { sin, cos, tan, exp, pow, abs, min, max, floor, ceil, round, sqrt, atan2, log10, PI } = Math, TAU = PI * 2;
  const db = d => pow(10, d / 20), mtof = m => 440 * pow(2, (m - 69) / 12), clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // สุ่มแบบมีเมล็ด (mulberry32 ตัวเดียวกับเกม) เสียงเดิมจึงออกมาเหมือนเดิมทุกเครื่อง
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const buf = (sec, sr) => new Float32Array(max(1, ceil(sec * sr)));

  // เส้นค่าตามเวลา pts = [วินาที, ค่า, วินาที, ค่า, ...]  k > 0 = โค้งแบบธรรมชาติ (เร็วตอนต้น ช้าตอนปลาย)
  function line(n, sr, pts, k = 0) {
    const o = new Float32Array(n), d = k ? 1 / (1 - exp(-k)) : 0; let i = 0;
    for (let p = 0; p + 3 < pts.length; p += 2) { const a = pts[p + 1], b = pts[p + 3], s = i, e = min(n, round(pts[p + 2] * sr)), L = max(1, e - s); for (; i < e; i++) { const u = (i - s) / L; o[i] = a + (b - a) * (k ? (1 - exp(-k * u)) * d : u); } }
    const v = pts[pts.length - 1]; while (i < n) o[i++] = v; return o;
  }
  const mul = (x, e) => { if (typeof e === 'number') for (let i = 0; i < x.length; i++) x[i] *= e; else for (let i = 0; i < x.length; i++) x[i] *= e[i]; return x; };
  function add(o, x, at, g, sr) { const s = round(at * sr), n = min(x.length, o.length - s); for (let i = 0; i < n; i++) o[s + i] += x[i] * g; return o; }
  function noise(n, r) { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = r() * 2 - 1; return o; }
  function drive(x, g) { const k = 1 / Math.tanh(g); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * g) * k; return x; }
  function peak(x) { let p = 0; for (let i = 0; i < x.length; i++) { const a = abs(x[i]); if (a > p) p = a; } return p; }
  // ปิดหัวท้ายให้เป็นศูนย์ กันเสียงคลิก
  function edges(x, sr, a = .001, b = .02) { const n = x.length, p = min(n, ceil(a * sr)), q = min(n, ceil(b * sr)); for (let i = 0; i < p; i++) x[i] *= i / p; for (let i = 0; i < q; i++) x[n - 1 - i] *= i / q; return x; }

  // ฟิลเตอร์คงที่ (สูตร RBJ) type: lp hp bp peak hs ls
  function bq(x, type, f, q, sr, gain = 0) {
    const w = TAU * min(f, sr * .49) / sr, c = cos(w), s = sin(w), al = s / (2 * q), A = pow(10, gain / 40); let b0, b1, b2, a0, a1, a2;
    if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'hp') { b1 = -(1 + c); b0 = b2 = -b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'peak') { b0 = 1 + al * A; b1 = a1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
    else { const t = 2 * sqrt(A) * al, z = type === 'hs' ? 1 : -1; b0 = A * (A + 1 + z * (A - 1) * c + t); b1 = -2 * z * A * (A - 1 + z * (A + 1) * c); b2 = A * (A + 1 + z * (A - 1) * c - t); a0 = A + 1 - z * (A - 1) * c + t; a1 = 2 * z * (A - 1 - z * (A + 1) * c); a2 = A + 1 - z * (A - 1) * c - t; }
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0; let z1 = 0, z2 = 0;
    for (let i = 0; i < x.length; i++) { const v = x[i], y = b0 * v + z1; z1 = b1 * v - a1 * y + z2; z2 = b2 * v - a2 * y; x[i] = y; } return x;
  }
  // ฟิลเตอร์ที่ความถี่เลื่อนตามเวลา f = ตัวเลขหรือเส้นค่า mode: lp bp hp
  function sweep(x, mode, f, q, sr) {
    const arr = typeof f !== 'number', k = 1 / q; let s1 = 0, s2 = 0, a1 = 0, a2 = 0, a3 = 0;
    for (let i = 0; i < x.length; i++) {
      if (!(i & 15)) { const g = tan(PI * clamp(arr ? f[i] : f, 10, sr * .45) / sr); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; }
      const v = x[i], v3 = v - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; x[i] = mode === 'lp' ? v2 : mode === 'bp' ? k * v1 : v - k * v1 - v2;
    } return x;
  }

  // ตัวกำเนิดคลื่น f = ตัวเลขหรือเส้นค่า (Hz)  shape: sin saw sq tri  w = ความกว้างพัลส์
  function osc(n, sr, shape, f, ph = 0, w = .5) {
    const o = new Float32Array(n), arr = typeof f !== 'number'; let p = ph - floor(ph);
    const blep = (t, d) => t < d ? (t /= d, t + t - t * t - 1) : t > 1 - d ? (t = (t - 1) / d, t * t + t + t + 1) : 0;
    for (let i = 0; i < n; i++) {
      const d = (arr ? f[i] : f) / sr;
      if (shape === 'sin') o[i] = sin(TAU * p); else if (shape === 'tri') o[i] = 4 * abs(p - .5) - 1; else if (shape === 'saw') o[i] = 2 * p - 1 - blep(p, d); else { let q = p + 1 - w; q -= floor(q); o[i] = (p < w ? 1 : -1) + blep(p, d) - blep(q, d); }
      p += d; p -= floor(p);
    } return o;
  }

  // ของแข็งที่ถูกเคาะ (ระฆัง ไม้ แก้ว โลหะ) list = [[อัตราส่วนความถี่, ความดัง, เวลาจาง], ...]
  function modes(o, sr, f, list, g = 1, at = 0) {
    const s = round(at * sr);
    for (const [r, a, t60] of list) {
      const w = TAU * f * r / sr; if (w > 2.8) continue; const d = pow(10, -3 / (t60 * sr)), c = cos(w) * d, q = sin(w) * d, e = min(o.length, s + ceil(t60 * 1.25 * sr)); let x = 0, y = a * g;
      for (let i = s; i < e; i++) { o[i] += x; const t = x * c + y * q; y = y * c - x * q; x = t; }
    } return o;
  }

  // สายดีด (Karplus-Strong) ตรงคีย์ที่ความถี่หลัก: bright ความแข็งของการดีด, t60 เวลาจาง, damp แหลมหายเร็วแค่ไหน, pick ตำแหน่งดีด
  function pluck(n, sr, f, { bright = .6, t60 = 2, damp = .3, pick = .18, r }) {
    const P = sr / f, w = TAU / P, S = damp * .5, hr = 1 - S + S * cos(w), hi = S * sin(w), D = P - atan2(hi, hr) / w, N = max(2, floor(D - .12)), d = D - N, C = sin((1 - d) * w / 2) / sin((1 + d) * w / 2), g = min(.99995, pow(10, -3 / (f * t60)) / sqrt(hr * hr + hi * hi));
    const z = new Float64Array(N), k = 1 - pow(1 - clamp(bright, .02, 1), 1.4) * .96; let lp = 0, m = 0;
    for (let i = 0; i < N; i++) { lp += k * (r() * 2 - 1 - lp); z[i] = lp + (i / N - .5) * .5; }
    const c = max(1, round(pick * N)), t = Float64Array.from(z); for (let i = 0; i < N; i++) { z[i] = t[i] - t[(i - c + N) % N]; m += z[i]; } m /= N; for (let i = 0; i < N; i++) z[i] -= m;
    const o = new Float32Array(n); let j = 0, x1 = 0, a1 = 0, b1 = 0;
    for (let i = 0; i < n; i++) { const y = z[j]; o[i] = y; const v = (1 - S) * y + S * x1; x1 = y; const u = C * v + a1 - C * b1; a1 = v; b1 = u; z[j] = g * u; if (++j === N) j = 0; } return o;
  }

  // เลื่อนระดับเสียงตามเวลา cents(t วินาที) ใช้กับสายที่ดันขึ้นลงหรือสั่น
  function bend(x, sr, cents) { const o = new Float32Array(x.length); let p = 0, k = 1; for (let i = 0; i < o.length; i++) { const a = floor(p), u = p - a; o[i] = a + 1 < x.length ? x[a] * (1 - u) + x[a + 1] * u : 0; if (!(i & 31)) k = pow(2, cents(i / sr) / 1200); p += k; } return o; }

  function fft(re, im) {
    const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    const C = new Float64Array(n >> 1), S = new Float64Array(n >> 1); for (let i = 0; i < n >> 1; i++) { C[i] = cos(TAU * i / n); S[i] = sin(TAU * i / n); }
    for (let L = 2; L <= n; L <<= 1) { const h = L >> 1, q = n / L; for (let k = 0; k < h; k++) { const c = C[k * q], s = S[k * q]; for (let i = k; i < n; i += L) { const j = i + h, a = re[j] * c - im[j] * s, b = re[j] * s + im[j] * c; re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b; } } }
  }
  // เสียงลากที่วนได้สนิท (PADsynth) parts = [[Hz, ความดัง, ความกว้าง Hz], ...] n ต้องเป็นเลขยกกำลังสอง
  function pad(sr, n, parts, r) {
    const re = new Float64Array(n), im = new Float64Array(n), h = sr / n;
    for (const [f, a, bw] of parts) { const c = f / h, w = max(.7, bw / h), e = min(n / 2 - 1, c + 3 * w); for (let k = max(1, ceil(c - 3 * w)); k <= e; k++) { const x = (k - c) / w; re[k] += a * a * exp(-2 * x * x) / w; } }
    for (let k = 1; k < n / 2; k++) if (re[k]) { const a = sqrt(re[k]), p = r() * TAU; re[k] = a * cos(p); im[k] = a * sin(p); }
    fft(re, im); return Float32Array.from(re);
  }
  // ทำให้เสียงบรรยากาศวนได้: เอาหางมาซ้อนกับหัว
  function loopable(x, sr, sec) { const f = round(sec * sr), n = x.length - f, o = x.slice(0, n); for (let i = 0; i < f; i++) { const u = i / f * PI / 2; o[i] = x[i] * sin(u) + x[n + i] * cos(u); } return o; }

  // ความดังแบบที่หูได้ยิน (ถ่วงน้ำหนัก K, ช่วง win วินาทีที่ดังที่สุด) หน่วย dB ใกล้เคียง LUFS
  function loud(x, sr, win = .1) {
    const y = bq(bq(Float32Array.from(x), 'hs', 1681, .707, sr, 4), 'hp', 60, .5, sr), w = min(y.length, max(1, round(win * sr))); let s = 0, m = 0;
    for (let i = 0; i < y.length; i++) { s += y[i] * y[i]; if (i >= w) s -= y[i - w] * y[i - w]; if (s > m) m = s; } return -.691 + 10 * log10(m / max(w, .4 * win * sr) + 1e-12);
  }
  // ปรับให้ดังเท่าเป้า แล้วกดยอดแหลมไม่ให้เกิน top
  function norm(x, sr, target, top = .97, win) {
    const g = db(target - loud(x, sr, win)); let p = 0; for (let i = 0; i < x.length; i++) { x[i] *= g; const a = abs(x[i]); if (a > p) p = a; }
    if (p > top) { const k = top * .7; for (let i = 0; i < x.length; i++) { const a = abs(x[i]); if (a > k) x[i] = (x[i] < 0 ? -1 : 1) * (k + (top - k) * Math.tanh((a - k) / (top - k))); } } return x;
  }

  // เสียงก้องของสถานที่ คืน [ซ้าย, ขวา]: len วินาที, damp 0-1 ปลายทึบแค่ไหน, pre เวลาก่อนเสียงสะท้อนแรก
  // ตัดหางที่เบากว่า −42 dB ทิ้ง เพราะเสียงก้องกิน CPU มากสุดในกราฟ และคิดตามความยาว
  function space(sr, { len = 1.6, damp = .5, pre = .012, seed = 7 } = {}) {
    return [0, 1].map(ch => {
      const n = ceil((len * .7 + pre) * sr), o = new Float32Array(n), r = rng(seed + ch * 101), s = round(pre * sr), kl = 1 - exp(-TAU * 420 / sr), kh = 1 - exp(-TAU * 3200 / sr), dl = pow(10, -3 / (len * 1.05 * sr)), dm = pow(10, -3 / (len * .9 * sr)), dh = pow(10, -3 / (len * (.75 - .55 * damp) * sr)); let a = 0, b = 0, gl = 1, gm = 1, gh = 1;
      for (let i = s; i < n; i++) { const v = r() * 2 - 1; a += kl * (v - a); b += kh * (v - b); const u = min(1, (i - s) / (.02 * sr)); o[i] = (a * 1.6 * gl + (b - a) * gm + (v - b) * .8 * gh) * (.35 + .65 * u); gl *= dl; gm *= dm; gh *= dh; }
      for (let k = 0; k < 9; k++) { const i = s + round((.004 + .055 * pow(r(), 1.3)) * sr); if (i < n) o[i] += (r() < .5 ? -1 : 1) * (2.6 - k * .2); }
      bq(o, 'hp', 140, .7, sr); edges(o, sr, .0005, .2); let e = 0; for (let i = 0; i < n; i++) e += o[i] * o[i]; return mul(o, 1 / sqrt(e));
    });
  }

  const X = { TAU, db, mtof, clamp, rng, buf, line, mul, add, noise, drive, peak, edges, bq, sweep, osc, modes, pluck, bend, fft, pad, loopable, loud, norm, space };
  X.mod = mod; (root.AldriaAudioKit = root.AldriaAudioKit || {}).dsp = X; if (typeof module !== 'undefined' && module.exports) module.exports = X;
})(typeof window !== 'undefined' ? window : globalThis);
