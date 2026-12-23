// nav.js — ชนกำแพง หาเส้นทาง หมอก และกลไกในห้องบอส ไม่แตะ DOM   พิกัดเข้าออกเป็นพิกเซลโลก
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const C = node ? require('./config.js') : root.AldriaMaps;
  const { CONFIG, T, isWalk, isLow, toWorld, toGrid } = C, S = CONFIG.TILE;
  const cellAt = (map, x, y) => { const g = toGrid(x, y), u = Math.floor(g.u), v = Math.floor(g.v); return u < 0 || v < 0 || u >= map.w || v >= map.h ? -1 : v * map.w + u; };
  const walkable = (map, x, y) => { const c = cellAt(map, x, y); return c >= 0 && isWalk(map.cells[c]); };

  // เลื่อนวงกลมรัศมี r ไป (dx, dy) แล้วไถลตามกำแพง คืนตำแหน่งใหม่ {x, y, hit}
  function move(map, x, y, dx, dy, r) {
    const p = toGrid(x, y), d = toGrid(dx, dy), R = r / S, len = Math.sqrt(d.u * d.u + d.v * d.v), n = Math.max(1, Math.ceil(len / (R * 0.8))); let hit = false;
    for (let i = 0; i < n; i++) {
      p.u += d.u / n; p.v += d.v / n;
      for (let k = 0; k < 3; k++) {      // ดันออกจากช่องที่ทับลึกสุดก่อน
        let best = R, bu = 0, bv = 0;
        for (let b = Math.floor(p.v - R); b <= Math.floor(p.v + R); b++) for (let a = Math.floor(p.u - R); a <= Math.floor(p.u + R); a++) {
          if (a >= 0 && b >= 0 && a < map.w && b < map.h && isWalk(map.cells[b * map.w + a])) continue;
          const qu = Math.max(a, Math.min(a + 1, p.u)), qv = Math.max(b, Math.min(b + 1, p.v)); let eu = p.u - qu, ev = p.v - qv, e = Math.sqrt(eu * eu + ev * ev);
          if (e === 0) { const s = [[p.u - a, -1, 0], [a + 1 - p.u, 1, 0], [p.v - b, 0, -1], [b + 1 - p.v, 0, 1]].sort((m, o) => m[0] - o[0])[0]; best = -s[0]; bu = s[1]; bv = s[2]; } else if (e < best) { best = e; bu = eu / e; bv = ev / e; }
        }
        if (best >= R - 1e-9) break; hit = true; p.u += bu * (R - best); p.v += bv * (R - best);
      }
    }
    const o = toWorld(p.u, p.v); o.hit = hit; return o;
  }
  // กวาดวงกลมเป็นเส้นตรง คืนระยะที่ไปได้ก่อนชน (หมูป่าพุ่งชน กระสุน)   low = true ให้ข้ามรั้วกับน้ำได้
  function sweep(map, ax, ay, bx, by, r, low) {
    const A = toGrid(ax, ay), B = toGrid(bx, by), R = (r || 0) / S, du = B.u - A.u, dv = B.v - A.v, L = Math.sqrt(du * du + dv * dv), n = Math.max(1, Math.ceil(L / 0.2)), okc = t => isWalk(t) || (low && isLow(t));
    for (let i = 0; i <= n; i++) { const u = A.u + du * i / n, v = A.v + dv * i / n; for (let b = Math.floor(v - R); b <= Math.floor(v + R); b++) for (let a = Math.floor(u - R); a <= Math.floor(u + R); a++) {
      if (a >= 0 && b >= 0 && a < map.w && b < map.h && okc(map.cells[b * map.w + a])) continue; const eu = u - Math.max(a, Math.min(a + 1, u)), ev = v - Math.max(b, Math.min(b + 1, v)); if (eu * eu + ev * ev < R * R || (R === 0 && eu === 0 && ev === 0)) return L * S * Math.max(0, i - 1) / n; } }
    return L * S;
  }
  const lineClear = (map, ax, ay, bx, by, r, low) => { const dx = bx - ax, dy = by - ay; return sweep(map, ax, ay, bx, by, r, low) >= Math.sqrt(dx * dx + dy * dy) - 1e-6; };

  // แผนที่ระยะเดินจากจุดหนึ่ง (Dial's algorithm ก้าวตรง 5 ก้าวทแยง 7) ใช้ครั้งเดียวได้ทั้งฝูง
  // opt: { stop(c) -> true เพื่อหยุดที่ช่องนั้น, allow(c), max (พิกเซล) }  คืน { dist (หน่วย 1/5 ช่อง), prev, found }
  function distField(map, x, y, opt) {
    opt = opt || {}; const w = map.w, n = w * map.h, D = new Int32Array(n).fill(1e9), P = new Int32Array(n).fill(-1), B = Array.from({ length: 8 }, () => []), cells = map.cells, max = opt.max ? opt.max / S * 5 : 1e9, ok = c => isWalk(cells[c]) && (!opt.allow || opt.allow(c));
    const s = cellAt(map, x, y), out = { dist: D, prev: P, found: -1 }; if (s < 0) return out; D[s] = 0; B[0].push(s); let left = 1;
    for (let d = 0; left && d <= max; d++) { const q = B[d & 7]; while (q.length) { const c = q.pop(); left--; if (D[c] !== d) continue; if (opt.stop && opt.stop(c)) { out.found = c; return out; }
      const l = ok(c - 1), r = ok(c + 1), u = ok(c - w), b = ok(c + w), go = (e, k) => { if (d + k < D[e]) { D[e] = d + k; P[e] = c; B[(d + k) & 7].push(e); left++; } };
      if (l) go(c - 1, 5); if (r) go(c + 1, 5); if (u) go(c - w, 5); if (b) go(c + w, 5); if (l && u && ok(c - w - 1)) go(c - w - 1, 7); if (r && u && ok(c - w + 1)) go(c - w + 1, 7); if (l && b && ok(c + w - 1)) go(c + w - 1, 7); if (r && b && ok(c + w + 1)) go(c + w + 1, 7); } }
    return out;
  }
  // ทิศที่มอนควรเดินเข้าหาผู้เล่น จาก distField ที่คำนวณจากตำแหน่งผู้เล่น คืนเวกเตอร์หน่วย หรือ null
  function flowDir(map, field, x, y) { const c = cellAt(map, x, y); if (c < 0) return null; const p = field.prev[c]; if (p < 0) return null; const q = toWorld((p % map.w) + 0.5, Math.floor(p / map.w) + 0.5), dx = q.x - x, dy = q.y - y, l = Math.sqrt(dx * dx + dy * dy) || 1; return { x: dx / l, y: dy / l }; }

  // หาเส้นทาง A* แล้วดึงให้ตรง คืน [{x,y}, ...] ไม่รวมจุดเริ่ม ([] ถ้าไปไม่ได้)
  // ปลายทางอยู่ในกำแพง: ไปช่องเดินได้ที่ใกล้ที่สุดแทน   opt.allow(c) จำกัดช่อง เช่นเฉพาะที่สำรวจแล้ว
  function findPath(map, ax, ay, bx, by, opt) {
    opt = opt || {}; const r = opt.radius || CONFIG.PLAYER_RADIUS, w = map.w, cells = map.cells, ok = c => isWalk(cells[c]) && (!opt.allow || opt.allow(c)), s = cellAt(map, ax, ay); if (s < 0) return [];
    let g = cellAt(map, bx, by), exact = g >= 0 && ok(g);
    if (!exact) { const q = toGrid(bx, by); let bd = 1e9; g = -1; for (let v = Math.max(0, Math.floor(q.v) - 7); v <= Math.min(map.h - 1, Math.floor(q.v) + 7); v++) for (let u = Math.max(0, Math.floor(q.u) - 7); u <= Math.min(w - 1, Math.floor(q.u) + 7); u++) { const d = (u + 0.5 - q.u) * (u + 0.5 - q.u) + (v + 0.5 - q.v) * (v + 0.5 - q.v); if (d < bd && ok(v * w + u)) { bd = d; g = v * w + u; } } if (g < 0) return []; }
    if (exact && lineClear(map, ax, ay, bx, by, r - 1) && !opt.allow) return [{ x: bx, y: by }];
    const n = w * map.h, D = new Float64Array(n).fill(Infinity), P = new Int32Array(n).fill(-1), H = [], gu = g % w, gv = (g / w) | 0, h = c => { const a = Math.abs((c % w) - gu), b = Math.abs(((c / w) | 0) - gv); return a > b ? a + 0.414 * b : b + 0.414 * a; };
    const push = (f, c) => { let i = H.length; H.push([f, c]); while (i) { const p = (i - 1) >> 1; if (H[p][0] <= f) break; H[i] = H[p]; H[p] = [f, c]; i = p; } }, pop = () => { const t = H[0], e = H.pop(); if (H.length) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= H.length) break; if (k + 1 < H.length && H[k + 1][0] < H[k][0]) k++; if (H[k][0] >= e[0]) break; H[i] = H[k]; i = k; } H[i] = e; } return t; };
    D[s] = 0; push(h(s), s); let done = false; const seen = new Uint8Array(n);
    while (H.length) { const c = pop()[1]; if (seen[c]) continue; seen[c] = 1; if (c === g) { done = true; break; }
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const e = c + b * w + a; if (seen[e] || !ok(e) || (a && b && (!ok(c + a) || !ok(c + b * w)))) continue; const k = D[c] + (a && b ? 1.414 : 1); if (k < D[e]) { D[e] = k; P[e] = c; push(k + h(e), e); } } }
    // ดึงเส้นให้ตรงต้องไม่ลัดผ่านช่องที่ห้าม
    const allowed = (x0, y0, x1, y1) => { if (!opt.allow) return true; for (let k = 1, m = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 30); k < m; k++) { const c = cellAt(map, x0 + (x1 - x0) * k / m, y0 + (y1 - y0) * k / m); if (c < 0 || !opt.allow(c)) return false; } return true; };
    if (!done) return []; const pts = []; for (let c = g; c !== s && c >= 0; c = P[c]) pts.push(toWorld((c % w) + 0.5, Math.floor(c / w) + 0.5)); pts.reverse(); if (exact) pts[Math.max(0, pts.length - 1)] = { x: bx, y: by };
    const out = []; let x = ax, y = ay, i = 0; while (i < pts.length) { let j = i; for (let k = Math.min(pts.length - 1, i + 40); k > i; k--) if (lineClear(map, x, y, pts[k].x, pts[k].y, r - 1) && allowed(x, y, pts[k].x, pts[k].y)) { j = k; break; } out.push(pts[j]); x = pts[j].x; y = pts[j].y; i = j + 1; } return out;
  }

  // หมอก: 0 ยังไม่เห็น 1 เห็นแล้ว  แสงไหลตามพื้น (ผ่านรั้วกับน้ำได้) ไม่ทะลุกำแพง
  class Fog {
    constructor(map) { this.map = map; this.seen = new Uint8Array(map.w * map.h); this.last = -1; this.version = 0; this.mark = new Int32Array(map.w * map.h); this.tok = 0; this.shut = new Uint8Array(map.w * map.h); for (const r of map.secrets) if (!r.open) for (const c of r.door) this.shut[c] = 1; if (map.safe || map.open) this.all(); }
    open(r) { for (const c of r.door) this.shut[c] = 0; this.last = -1; }
    all() { this.seen.fill(1); this.version++; }
    update(x, y, radius) {      // คืน true ถ้ามีช่องใหม่
      const { map, seen, mark } = this, w = map.w, s = cellAt(map, x, y); if (s < 0 || s === this.last) return false; this.last = s; const R = radius || CONFIG.FOG_RADIUS, su = s % w, sv = (s / w) | 0, R2 = R * R, t = ++this.tok, q = [s]; mark[s] = t; let add = 0;
      const see = c => { if (!seen[c]) { seen[c] = 1; add++; } };
      for (let i = 0; i < q.length; i++) { const c = q[i]; see(c); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const e = c + b * w + a, u = (c % w) + a, v = ((c / w) | 0) + b; if (u < 0 || v < 0 || u >= w || v >= map.h || mark[e] === t || (u - su) * (u - su) + (v - sv) * (v - sv) > R2) continue; mark[e] = t; const k = map.cells[e];
        if ((isWalk(k) || isLow(k)) && !this.shut[e]) q.push(e); else { see(e); for (let d = 1; d < CONFIG.FOG_WALL; d++) { const f = e + (b * w + a) * d; if (f >= 0 && f < seen.length && !(isWalk(map.cells[f]) && !this.shut[f])) see(f); } } } }
      for (const o of map.objects) if (o.size > 1) { let hit = false; for (let v = o.v; v < o.v + o.size && !hit; v++) for (let u = o.u; u < o.u + o.size; u++) if (mark[v * w + u] === t) { hit = true; break; } if (hit) for (let v = o.v; v < o.v + o.size; v++) for (let u = o.u; u < o.u + o.size; u++) see(v * w + u); }
      if (add) this.version++; return add > 0;
    }
    sees(x, y) { const c = cellAt(this.map, x, y); return c >= 0 && this.seen[c] === 1; }
  }

  // จุดที่ผู้เล่นยืนอยู่และยังใช้ได้ (ในเมือง: ร้านหรือประตู ในดัน: หีบ ศาล เหตุการณ์) หรือ null
  function spotAt(map, x, y) { let best = null, bd = 1e18; for (const s of map.spots) { const d = (s.x - x) * (s.x - x) + (s.y - y) * (s.y - y), r = s.r || CONFIG.SPOT_REACH; if (d <= r * r && d < bd && !s.state) { bd = d; best = s; } } return best; }
  // เปิดห้องลับเมื่อเข้าใกล้ คืนห้องที่เพิ่งเปิด หรือ null
  function openSecrets(map, fog, x, y) { const g = toGrid(x, y), R = CONFIG.SECRET_OPEN / S; for (const r of map.secrets) if (!r.open) for (const c of r.door) { const du = (c % map.w) + 0.5 - g.u, dv = Math.floor(c / map.w) + 0.5 - g.v; if (du * du + dv * dv < R * R) { r.open = true; if (fog) fog.open(r); return r; } } return null; }
  // ดัน 6: เสาโดนลมหายใจลาวา คืนจำนวนครั้งที่เหลือ (0 = พังแล้ว เดินผ่านได้)
  function hitPillar(map, i) { const p = map.mechanics.pillars[i]; if (!p.hits) return 0; if (--p.hits === 0) { const o = map.objects[p.object]; o.broken = true; for (let v = o.v; v < o.v + o.size; v++) for (let u = o.u; u < o.u + o.size; u++) { map.cells[v * map.w + u] = T.FLOOR; map.walk[v * map.w + u] = 1; } } return p.hits; }
  // หลบหลังเสาหรือก้อนหินจากจุด (fx, fy) ได้ไหม
  const behindCover = (map, fx, fy, x, y) => !lineClear(map, fx, fy, x, y, 0, true);
  // ดัน 7: อยู่ใต้ระฆังใบไหน (-1 = ไม่ได้อยู่)
  const underBell = (map, x, y) => (map.mechanics.bells || []).findIndex(b => (b.x - x) * (b.x - x) + (b.y - y) * (b.y - y) <= b.radius * b.radius);

  const api = { spotAt, cellAt, walkable, move, sweep, lineClear, distField, flowDir, findPath, Fog, openSecrets, hitPillar, behindCover, underBell };
  if (node) module.exports = api; else root.AldriaMaps = Object.assign(root.AldriaMaps || {}, api);
})(typeof self !== 'undefined' ? self : this);
