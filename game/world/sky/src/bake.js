// bake.js — แผ่นพิเศษของแต่ละแผ่นพื้น 512 พิกเซล: หน้าต่างกับโคมที่ส่องสว่างตอนกลางคืน แอ่งน้ำตอนฝน หิมะบนพื้นและบนยอดของ
//   รันได้ทั้งในเธรดหลังบ้าน (game/world/play/src/baker.js) และบนหน้าเกม   ไม่แก้โค้ดศิลป์ของโซนไหนเลย
//   แสง: วาดของชิ้นเดิมด้วยโค้ดเดิมซ้ำอีกรอบ แต่สีที่ "เปิดไฟ" เท่านั้นที่ลงสี สีอื่นลบแสงที่อยู่ข้างหลังทิ้ง หน้าต่างจึงสว่างพอดีกรอบและถูกหลังคาหรือต้นไม้บังถูกต้อง
//   AldriaSky.bake(R, cx, cy, { lum, pools, snow }) -> { lum: canvas, pools: [[x, y, w, แบบ, สีไฟ]], snow: canvas }
(function (root) {
  'use strict'; const S = root.AldriaSky = root.AldriaSky || {}, A = root.AldriaMaps, W = root.AldriaWorld; if (!A || !W) return; const CH = 512, Q = 0.25, N = 0.5;      // แสงวาดที่ 1/4 หิมะที่ 1/2
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }, h2 = W.h2, LIT = '#ffdf8e';

  // ------------------------------------------------------------ สีไหนคือไฟ
  const rgb = c => { if (typeof c !== 'string') return null; if (c[0] === '#') { const n = parseInt(c.length === 4 ? c.slice(1).replace(/./g, '$&$&') : c.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255, 1]; } const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null; const q = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [q[0], q[1], q[2], q.length > 3 ? q[3] : 1]; };
  const hsv = ([r, g, b]) => { const a = Math.max(r, g, b), d = a - Math.min(r, g, b); let h = 0; if (d) h = a === r ? ((g - b) / d + 6) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, a ? d / a : 0, a / 255]; };
  const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
  // สีเดียวกับแสงของชิ้นนั้น (light) และสว่างจัด = ไฟ   ขาวจัดนับเมื่อชิ้นนั้นเป็นโคม
  function judge(light, extra) { const L = light ? hsv(rgb(light)) : null, set = new Set(extra), memo = new Map(); return c => { if (set.has(c)) return 1; let v = memo.get(c); if (v === undefined) { v = 0; const q = rgb(c); if (q && L) { const a = hsv(q); if (a[2] > 0.9 && a[1] > 0.16 && hueGap(a[0], L[0]) < 17 && q[3] > 0.55) v = 1; } memo.set(c, v); } return v; }; }

  // ผ้าใบที่ลงสีเฉพาะไฟ   สีอื่นใช้ลบ
  const P0 = {}; for (const k of ['fill', 'stroke', 'fillRect', 'strokeRect']) P0[k] = null;
  function filter(g, lit) {
    const C = Object.getPrototypeOf(g), set = k => Object.getOwnPropertyDescriptor(C, k).set, get = k => Object.getOwnPropertyDescriptor(C, k).get, F = set('fillStyle'), K = set('strokeStyle'), O = set('globalCompositeOperation'), OG = get('globalCompositeOperation'), st = { f: '#000', s: '#000', op: 'source-over', stack: [], any: 0 };
    Object.defineProperty(g, 'fillStyle', { configurable: true, get: () => st.f, set: v => { st.f = v; } }); Object.defineProperty(g, 'strokeStyle', { configurable: true, get: () => st.s, set: v => { st.s = v; } }); Object.defineProperty(g, 'globalCompositeOperation', { configurable: true, get: () => st.op, set: v => { st.op = v; } }); void OG;
    const run = (name, col, setter) => { const f = C[name]; g[name] = (...a) => { if (typeof col() !== 'string' || (st.op !== 'source-over' && st.op !== 'source-atop')) return; const y = lit(col()); O.call(g, y ? 'source-over' : 'destination-out'); setter.call(g, y ? col() : solid(col())); if (y) st.any++; f.apply(g, a); }; };
    const solid = c => { const q = rgb(c); return q && q[3] < 1 ? `rgba(0,0,0,${q[3]})` : '#000'; }; run('fill', () => st.f, F); run('fillRect', () => st.f, F); run('stroke', () => st.s, K); run('strokeRect', () => st.s, K); g.drawImage = () => {};
    const sv = g.save, rs = g.restore; g.save = () => { st.stack.push([st.f, st.s, st.op]); sv.call(g); }; g.restore = () => { const q = st.stack.pop(); if (q) [st.f, st.s, st.op] = q; rs.call(g); }; return st;
  }
  // ชิ้นที่เปิดไฟได้ของโซนนี้: วาดซ้ำแบบกรองสี   คืน null ถ้าไม่มีไฟเลย
  const GLOW = new Map(); let wins = null; const seen = c => { if (wins && c) wins.add(c); };
  for (const k of ['win', 'lamp']) if (W.PART && W.PART[k]) { const f = W.PART[k]; W.PART[k] = (p, F, s, z, o) => { if (wins) seen(k === 'win' ? (o && 'lit' in o ? o.lit : LIT) : (o && o.c) || '#ffcf6a'); return f(p, F, s, z, o); }; }
  if (W.WALL && W.WALL.paper) { const f = W.WALL.paper; W.WALL.paper = (p, F, H, o, c) => { if (wins && o.lit !== false) seen(W.mix(c, '#ffdf9a', 0.42)); return f(p, F, H, o, c); }; }
  S.glowOf = (set, d, scale, key, n, m) => {
    const id = d + '|' + scale + '|' + key + '|' + n + '|' + (m || 0); if (GLOW.has(id)) return GLOW.get(id); const def = set.sprites[key] || (A.COMMON && A.COMMON[key]); let out = null; n = def && def.n ? n % def.n : 0;
    if (def && def.box && def.draw) {
      const k = scale * Q, b = def.box, w = Math.ceil((b[2] - b[0]) * k) + 2, h = Math.ceil((b[3] - b[1]) * k) + 2, X = Math.round(-b[0] * k) + 1, Y = Math.round(-b[1] * k) + 1, make = lit => { const cv = mk(w, h), g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, X, Y); const st = filter(g, lit), p = new A.Pen(g, A.mulberry32(A.hash(key, n, d))); p.solid = true; try { def.draw(p, m || 0, n); } catch (e) { st.any = 0; } return st.any ? cv : null; };
      wins = new Set(); try { const g = mk(1, 1).getContext('2d'); def.draw(new A.Pen(g, A.mulberry32(A.hash(key, n, d))), m || 0, n); } catch (e) { /* วาดไม่ได้ก็ไม่มีไฟ */ } const list = wins; wins = null;
      if (list.size || def.light) { const cv = make(judge(def.light, list)); if (cv) out = { img: cv, X, Y, w, h }; }
    }
    GLOW.set(id, out); if (GLOW.size > 900) GLOW.delete(GLOW.keys().next().value); return out;
  };

  // ------------------------------------------------------------ แผ่นแสง: หน้าต่าง โคม คริสตัลทุกชิ้นในแผ่นนี้ เรียงหน้าหลังแล้ว   พื้นหลังใส ใช้บวกลงแผนที่แสง
  const order = (p, q) => (p.floor ? p.key - 1e6 : p.key) - (q.floor ? q.key - 1e6 : q.key);
  const nameOf = e => (e.o ? [e.o.broken ? 'rubble' : e.o.type, e.o.n === undefined ? e.i : e.o.n, e.o.size] : e.name ? [e.name, e.n, 0] : null);
  // วางชิ้นภาพลงผ้าใบที่ย่อ k เท่า   img ใหญ่เท่าจอคูณ z
  const lay = (g, e, img, X, Y, z, ox, oy, k, w, h) => { const x = ox, y = oy; if (e.flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(img, -X * z * k, y - Y * z * k, w * z * k, h * z * k); g.restore(); } else g.drawImage(img, x - X * z * k, y - Y * z * k, w * z * k, h * z * k); };
  function lum(R, cx, cy, L) {
    const s = R.s, P = Math.round(CH * s), w = Math.ceil(P * Q), cv = mk(w, w), g = cv.getContext('2d'), B = []; let any = 0;
    for (const e of L) {
      const sp = e.sp, x = (Math.round(e.x * s) - cx * P) * Q, y = (Math.round(e.y * s) - cy * P) * Q, b = [e.x - e.l, e.y - e.up, e.x + e.r, e.y + e.dn];
      if (B.some(q => q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1])) { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; lay(g, e, sp.img, sp.X, sp.Y, 1, x, y, Q, sp.img.width, sp.img.height); }
      const q = nameOf(e), em = q && S.glowOf(R.set, R.map.dungeon, s, q[0], q[1], q[2]); if (!em) continue; const r = h2(Math.round(e.u * 7), Math.round(e.v * 7), 31); if (q[0][0] === 'h' && r < 0.1) continue;      // บางบ้านนอนแล้ว
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.86 + r * 0.14; lay(g, e, em.img, em.X, em.Y, 1, x, y, 1, em.w, em.h); B.push(b); any++;
    }
    g.globalAlpha = 1; if (!any) return null; const m = Math.max(4, Math.round(w / 7)), t = mk(m, m), h = t.getContext('2d'); h.drawImage(cv, 0, 0, m, m); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.globalAlpha = 0.55; g.drawImage(t, 0, 0, w, w); g.globalAlpha = 0.4; h.globalCompositeOperation = 'copy'; h.drawImage(cv, 0, 0, m >> 1, m >> 1); g.drawImage(t, 0, 0, m >> 1, m >> 1, 0, 0, w, w); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; return cv;      // แสงล้ำออกมาที่ผนังรอบหน้าต่าง
  }

  // ------------------------------------------------------------ แอ่งน้ำ: จุดที่น้ำขังตอนฝนตก บนพื้นเดินได้ที่กว้างพอ
  function pools(R, cx, cy, lights) {
    const { map } = R, T = A.T, X = cx * CH, Y = cy * CH, out = [], gx = 170, gy = 104, cell = (x, y) => { const q = A.toGrid(x, y * 2), u = Math.floor(q.u), v = Math.floor(q.v); return u < 1 || v < 1 || u >= map.w - 1 || v >= map.h - 1 ? -1 : map.cells[v * map.w + u]; }, ok = (x, y) => cell(x, y) === T.FLOOR;
    for (let j = Math.floor(Y / gy); j <= (Y + CH) / gy; j++) for (let i = Math.floor(X / gx); i <= (X + CH) / gx; i++) { const r = h2(i, j, 41); if (r > 0.6) continue; const x = (i + h2(i, j, 42)) * gx, y = (j + h2(i, j, 43)) * gy, w = 26 + h2(i, j, 44) ** 2 * 54; if (r > 0.26 && W.bare && W.bare(map, x, y)) continue; if (x < X || x >= X + CH || y < Y || y >= Y + CH || !ok(x, y) || !ok(x - w, y) || !ok(x + w, y) || !ok(x, y - w * 0.4) || !ok(x, y + w * 0.4)) continue; let c = null, d = 210; for (const l of lights) { const q = Math.hypot(l[0] - x, (l[1] + 40 - y) * 1.6); if (q < d) { d = q; c = l[4]; } } out.push([Math.round(x), Math.round(y), Math.round(w), Math.floor(r * 100) % 4, c]); } return out;
  }

  // ------------------------------------------------------------ หิมะ: พรมบนพื้น (ไม่ลงน้ำ) กับหมวกหิมะบนยอดของทุกอย่าง
  const CAPS = new Map(), smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, noise = W.noise;
  function capOf(sp, id, s) {
    if (CAPS.has(id)) return CAPS.get(id); const w = Math.max(1, Math.round(sp.img.width * N)), h = Math.max(1, Math.round(sp.img.height * N)), cv = mk(w, h), g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(sp.img, 0, 0, w, h); const I = g.getImageData(0, 0, w, h), D = I.data, k = s * N, top = new Int16Array(w).fill(-1), seed = (id.length * 37 + id.charCodeAt(0)) % 97; let any = 0; const big = h > 60 * k;
    for (let x = 0; x < w; x++) { let y = 0; while (y < h && D[(y * w + x) * 4 + 3] < 170) y++; top[x] = y < h ? y : -1; }
    const O = new Uint8ClampedArray(w * h * 4), put = (i, r, gg, b, a) => { O[i] = r; O[i + 1] = gg; O[i + 2] = b; O[i + 3] = a; }, R2 = Math.max(2, Math.round(7 * k));
    for (let x = 0; x < w; x++) {
      if (top[x] < 0) continue; const a = top[Math.max(0, x - R2)], b = top[Math.min(w - 1, x + R2)], slope = a < 0 || b < 0 ? 1.4 : Math.abs(b - a) / (R2 * 2), f = Math.max(0, Math.min(1, 1.5 - slope * 0.62)), t = (big ? 8 + 9 * noise(x / k / 26, 3.3, seed) : 4 + 4 * noise(x / k / 16, 3.3, seed)) * k * f, y0 = top[x], deep = (big ? 74 : 16) * k * f;
      for (let y = y0; y < h && y < y0 + deep; y++) { const i = (y * w + x) * 4; if (D[i + 3] < 170) { if (y > y0 + t) break; continue; } const d = y - y0; let on = d < t ? 1 : 0; if (!on && big) { const n = noise(x / k / 30, y / k / 17, seed + 5); if (n > 0.56 + d / deep * 0.3) on = 1; } if (!on) continue; const low = d < t ? d / t : 0.55; put(i, 248 - low * 22, 251 - low * 15, 255, 244); any++; }
    }
    if (!any) { CAPS.set(id, null); return null; }      // ขอบล่างของก้อนหิมะเป็นเส้นฟ้าหม่น ให้เข้ากับลายเส้น
    for (let x = 0; x < w; x++) for (let y = h - 2; y >= 0; y--) { const i = (y * w + x) * 4, j = i + w * 4; if (O[i + 3] === 244 && O[j + 3] === 0 && D[j + 3] >= 170) put(j, 122, 142, 196, 170); }
    I.data.set(O); g.putImageData(I, 0, 0); const out = { img: cv, w, h }; CAPS.set(id, out); if (CAPS.size > 500) CAPS.delete(CAPS.keys().next().value); return out;
  }
  function snow(R, cx, cy, L) {
    const s = R.s, { map } = R, P = Math.round(CH * s), w = Math.ceil(P * N), cv = mk(w, w), g = cv.getContext('2d'), id = cx + ',' + cy, F = R.have('floors', id) || R.make('floors', id, cx, cy), M = 256, small = mk(M, M), m = small.getContext('2d', { willReadFrequently: true }); m.drawImage(F.cv, 0, 0, M, M); const I = m.getImageData(0, 0, M, M), D = I.data, X = cx * CH, Y = cy * CH, z = CH / M, wet = new Uint8Array(M * M), W0 = [];
    // น้ำ: ช่องน้ำบอกว่าอยู่แถวไหน สีจริงบนพื้นบอกว่าขอบอยู่ตรงไหน
    const cellAt = (x, y) => { const q = A.toGrid(x, y * 2), u = Math.floor(q.u), v = Math.floor(q.v); return u < 0 || v < 0 || u >= map.w || v >= map.h ? (map.land && map.land.sea ? A.T.LIQUID : 0) : map.cells[v * map.w + u]; };
    for (let j = 4; j < M; j += 12) for (let i = 4; i < M; i += 12) if (cellAt(X + i * z, Y + j * z) === A.T.LIQUID) { const o = (j * M + i) * 4, c = [D[o], D[o + 1], D[o + 2]]; if (!W0.some(q => Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) + Math.abs(q[2] - c[2]) < 26) && W0.length < 24 && c[2] >= c[0]) W0.push(c); }
    if (W0.length) for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const o = (j * M + i) * 4; for (const q of W0) if (Math.abs(q[0] - D[o]) + Math.abs(q[1] - D[o + 1]) + Math.abs(q[2] - D[o + 2]) < 40) { wet[j * M + i] = 1; break; } }
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const o = (j * M + i) * 4; if (wet[j * M + i]) { D[o + 3] = 0; continue; } const x = X + i * z, y = Y + j * z, n = noise(x / 190, y / 96, 61) * 0.65 + noise(x / 58, y / 30, 62) * 0.35, e = smooth(0.395, 0.425, n), rim = e * (1 - smooth(0.425, 0.46, n)), a = 0.44 + 0.54 * e, l = smooth(0.42, 0.5, noise(x / 120, y / 44, 63)); D[o] = 230 + l * 20 - rim * 34; D[o + 1] = 238 + l * 14 - rim * 26; D[o + 2] = 252 + l * 3 - rim * 6; D[o + 3] = 255 * a * 0.96; }
    m.putImageData(I, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(small, 0, 0, w, w);
    for (const e of L) { const sp = e.sp; if (e.floor) continue; const x = (Math.round(e.x * s) - cx * P) * N, y = (Math.round(e.y * s) - cy * P) * N; g.globalCompositeOperation = 'destination-out'; lay(g, e, sp.img, sp.X, sp.Y, 1, x, y, N, sp.img.width, sp.img.height); const q = nameOf(e), k = q ? q.join('|') : e.t === 'cell' ? 'c' + e.c : null, cap = k && capOf(sp, R.map.dungeon + '|' + s + '|' + k, s); if (!cap) continue; g.globalCompositeOperation = 'source-over'; lay(g, e, cap.img, sp.X * N, sp.Y * N, 1, x, y, 1, cap.w, cap.h); }
    g.globalCompositeOperation = 'source-over'; return cv;
  }
  // want = { lum, pools, snow }   R ต้องสร้างแผ่นนี้ได้ (มีชิ้นภาพของโซน)
  S.bake = (R, cx, cy, want) => {
    const V = { x0: cx * CH, y0: cy * CH, x1: (cx + 1) * CH, y1: (cy + 1) * CH }, out = {}, L = want.lum || want.snow ? R.statics(V, true, true).sort(order) : null; if (want.lum) out.lum = lum(R, cx, cy, L); if (want.pools) { const F = R.chunks.get(cx + ',' + cy) || R.floors.get(cx + ',' + cy), lamps = F ? F.lamps || [] : R.binned({ x0: V.x0 - 200, y0: V.y0 - 160, x1: V.x1 + 200, y1: V.y1 + 160 }, [], true).filter(e => e.sp.light).map(e => [e.x, e.y - 40, 0, 0, e.sp.light]); out.pools = pools(R, cx, cy, lamps); } if (want.snow) out.snow = snow(R, cx, cy, L); return out;
  };
  S.rgb = rgb; S.hsv = hsv; S.judge = judge; S.filter = filter;
})(typeof self !== 'undefined' ? self : this);
