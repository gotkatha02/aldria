// grid.js — เครื่องมือตารางที่ตัวสร้างแมพใช้ร่วมกัน ไม่แตะ DOM
// ใช้แค่ + - * / และ sqrt (ผลตรงกันทุกเบราว์เซอร์) จึงเขียน sin เอง เพื่อให้ seed เดิมได้แมพเดิมทุกเครื่อง
(function (root) {
  const C = typeof module !== 'undefined' && module.exports ? require('./config.js') : root.AldriaMaps;
  const { T, isWalk } = C;
  function mix(h, n) { h = Math.imul(h ^ (n | 0), 0x9E3779B1); return (h ^ (h >>> 15)) >>> 0; }
  function hash(...a) {
    let h = 0x811C9DC5;
    for (const x of a) { if (typeof x === 'number') h = mix(mix(h, x), Math.floor(x / 4294967296)); else for (const ch of String(x)) h = mix(h, ch.codePointAt(0)); }
    return h >>> 0;
  }
  function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // sin ของ "รอบ" (1 = 360 องศา)
  function sinT(t) { t -= Math.floor(t); let s = 1; if (t >= 0.5) { t -= 0.5; s = -1; } if (t > 0.25) t = 0.5 - t; const x = t * 6.283185307179586, q = x * x; return s * x * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110))))); }
  const cosT = t => sinT(t + 0.25);

  class Ctx {
    constructor(w, h, rng, base) {
      this.w = w; this.h = h; this.n = w * h; this.rng = rng; this.base = base;
      this.t = new Uint8Array(this.n).fill(base);      // ชนิดช่อง (T)
      this.kind = new Uint8Array(this.n);              // ชนิดพื้น (ดูรายชื่อ kinds ของแต่ละดัน)
      this.rooms = []; this.objects = []; this.lines = []; this.hint = {}; this.edges = [];
      this.m = C.CONFIG.MARGIN; this.pathKind = 0; this.q = new Int32Array(this.n);
    }
    ri(a, b) { return a + Math.floor(this.rng() * (b - a + 1)); }
    rf(a, b) { return a + this.rng() * (b - a); }
    pick(a) { return a[Math.floor(this.rng() * a.length)]; }
    chance(p) { return this.rng() < p; }
    shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    in(u, v, m) { m = m === undefined ? this.m : m; return u >= m && v >= m && u < this.w - m && v < this.h - m; }
    set(u, v, t, k) { if (!this.in(u, v)) return; const c = v * this.w + u; if (this.t[c] === T.BUILDING || this.t[c] === T.PILLAR) return; this.t[c] = t; if (k !== undefined) this.kind[c] = k; }
    rect(u0, v0, u1, v1, t, k) { for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) this.set(u, v, t, k); }
    disc(cu, cv, r, t, k) { const r2 = r * r; for (let v = Math.ceil(cv - r); v <= cv + r; v++) for (let u = Math.ceil(cu - r); u <= cu + r; u++) if ((u - cu) * (u - cu) + (v - cv) * (v - cv) <= r2) this.set(u, v, t, k); }
    // ก้อนกลมขอบไม่เรียบ
    blob(cu, cv, r, t, k, amp) {
      const a = [this.rng(), this.rng(), this.rng()], A = amp === undefined ? 0.16 : amp, R = r * (1 + A * 1.8);
      for (let v = Math.ceil(cv - R); v <= cv + R; v++) for (let u = Math.ceil(cu - R); u <= cu + R; u++) {
        const du = u - cu, dv = v - cv, d = Math.sqrt(du * du + dv * dv); if (d > R) continue;
        const n = d ? (sinT(a[0] + du / d * 0.35) + sinT(a[1] + dv / d * 0.45) + sinT(a[2] + du * dv / (d * d) * 0.6)) * 0.6 : 0;
        if (d <= r * (1 + A * n)) this.set(u, v, t, k);
      }
    }
    stamp(u, v, r, t, k) { for (let b = v - r; b <= v + r; b++) for (let a = u - r; a <= u + r; a++) this.set(a, b, t, k); }
    // เส้นหนา: วางตราสี่เหลี่ยมต่อกันทีละช่อง กว้าง 2r+1 เสมอ
    line(u0, v0, u1, v1, r, t, k, onto) {
      u0 = Math.round(u0); v0 = Math.round(v0); u1 = Math.round(u1); v1 = Math.round(v1);
      const du = Math.abs(u1 - u0), dv = Math.abs(v1 - v0), su = Math.sign(u1 - u0), sv = Math.sign(v1 - v0); let e = du - dv, u = u0, v = v0;
      for (;;) { if (onto) onto(u, v); else this.stamp(u, v, r, t, k); if (u === u1 && v === v1) break; if (e > 0 || (e === 0 && du)) { if (u !== u1) { u += su; e -= 2 * dv; } else { v += sv; e += 2 * du; } } else if (v !== v1) { v += sv; e += 2 * du; } else { u += su; e -= 2 * dv; } }
    }
    room(kind, u, v, r) { const o = { id: this.rooms.length, kind, u: Math.round(u), v: Math.round(v), r: r || 5 }; this.rooms.push(o); return o; }
    // สิ่งก่อสร้างฐานสี่เหลี่ยมจัตุรัส (ฐานจัตุรัสทำให้เรียงหน้าหลังในภาพเฉียงถูกเสมอ)
    object(type, u, v, size, t, extra) {
      if (!this.in(u, v) || !this.in(u + size - 1, v + size - 1)) return null;
      this.rect(u, v, u + size - 1, v + size - 1, t || T.BUILDING); const o = Object.assign({ type, u, v, size }, extra); this.objects.push(o); return o;
    }
    // สลับ/กลับด้านทั้งแมพ ให้ทิศของผังไม่ซ้ำเดิม
    transform(fu, fv, sw) {
      const w = this.w, map = (u, v) => { if (fu) u = w - 1 - u; if (fv) v = w - 1 - v; return sw ? [v, u] : [u, v]; };
      const nt = new Uint8Array(this.n), nk = new Uint8Array(this.n);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) { const [a, b] = map(u, v); nt[b * w + a] = this.t[v * w + u]; nk[b * w + a] = this.kind[v * w + u]; }
      this.t = nt; this.kind = nk;
      const pt = o => { [o.u, o.v] = map(o.u, o.v); };
      this.rooms.forEach(pt); for (const k in this.hint) pt(this.hint[k]);
      for (const l of this.lines) l.pts = l.pts.map(p => map(p[0], p[1]));
      for (const o of this.objects) { const a = map(o.u, o.v), b = map(o.u + o.size - 1, o.v + o.size - 1); o.u = Math.min(a[0], b[0]); o.v = Math.min(a[1], b[1]); }
    }
    // ช่องที่เป็นศูนย์กลางของพื้นที่ว่าง 5x5: เดินต่อกันบนช่องพวกนี้ = มีทางกว้างอย่างน้อย 5 ช่อง
    erode(out) {
      const { w, h, t } = this, r = (C.CONFIG.CORRIDOR - 1) / 2, a = new Uint8Array(this.n); out = out || new Uint8Array(this.n);
      for (let v = 0; v < h; v++) { let run = 0; for (let u = 0; u < w; u++) { run = isWalk(t[v * w + u]) ? run + 1 : 0; if (run > 2 * r) a[v * w + u - r] = 1; } }
      out.fill(0);
      for (let u = 0; u < w; u++) { let run = 0; for (let v = 0; v < h; v++) { run = a[v * w + u] ? run + 1 : 0; if (run > 2 * r) out[(v - r) * w + u] = 1; } }
      return out;
    }
    dilate(E) {
      const { w, h } = this, r = (C.CONFIG.CORRIDOR - 1) / 2, a = new Uint8Array(this.n), o = new Uint8Array(this.n);
      for (let v = 0; v < h; v++) { let left = 0; for (let u = 0; u < w + r; u++) { if (u < w && E[v * w + u]) left = 2 * r + 1; if (left > 0) { left--; if (u - r >= 0 && u - r < w) a[v * w + u - r] = 1; } } }
      for (let u = 0; u < w; u++) { let left = 0; for (let v = 0; v < h + r; v++) { if (v < h && a[v * w + u]) left = 2 * r + 1; if (left > 0) { left--; if (v - r >= 0 && v - r < h) o[(v - r) * w + u] = 1; } } }
      return o;
    }
    // แยกกลุ่มช่องที่ติดกัน (4 ทิศ)
    label(E) {
      const { w, n, q } = this, L = new Int16Array(n).fill(-1), sizes = [];
      for (let s = 0; s < n; s++) {
        if (!E[s] || L[s] >= 0) continue; const id = sizes.length; let a = 0, b = 0; q[b++] = s; L[s] = id;
        while (a < b) { const c = q[a++]; for (const d of [c - 1, c + 1, c - w, c + w]) if (E[d] && L[d] < 0) { L[d] = id; q[b++] = d; } }
        sizes.push(b);
      }
      return { L, sizes };
    }
    // ระยะเดินจากหลายจุดบนช่องที่ mask เป็นจริง (4 ทิศ) คืน Int32 (-1 = ไม่ถึง)
    bfs(mask, starts, max) {
      const { w, n, q } = this, D = new Int32Array(n).fill(-1); let a = 0, b = 0;
      for (const s of starts) if (D[s] < 0) { D[s] = 0; q[b++] = s; }
      while (a < b) { const c = q[a++], d = D[c] + 1; if (max !== undefined && d > max) break;
        if (mask[c - 1] && D[c - 1] < 0) { D[c - 1] = d; q[b++] = c - 1; } if (mask[c + 1] && D[c + 1] < 0) { D[c + 1] = d; q[b++] = c + 1; }
        if (mask[c - w] && D[c - w] < 0) { D[c - w] = d; q[b++] = c - w; } if (mask[c + w] && D[c + w] < 0) { D[c + w] = d; q[b++] = c + w; } }
      this.last = q[b - 1]; return D;
    }
    // เชื่อมทุกเกาะที่ใหญ่พอเข้ากับพื้นที่หลักด้วยทางกว้าง 5 ช่อง แล้วเก็บเฉพาะส่วนที่กว้างพอ
    settle(minKeep) {
      const { w, h, n, t, q } = this, r = 2;
      for (let round = 0; round < 3; round++) {
        const E = this.erode(), { L, sizes } = this.label(E); if (!sizes.length) return null;
        let main = 0; sizes.forEach((s, i) => { if (s > sizes[main]) main = i; });
        const need = sizes.map((s, i) => i).filter(i => i !== main && sizes[i] >= (minKeep || 20));
        if (!need.length) {
          for (let c = 0; c < n; c++) if (L[c] !== main) E[c] = 0;
          const D = this.dilate(E); for (let c = 0; c < n; c++) if (isWalk(t[c]) && !D[c]) t[c] = this.back === undefined ? this.base : this.back;
          return E;
        }
        // ขุดผ่านได้ทุกที่ ยกเว้นขอบแมพกับรอบสิ่งก่อสร้าง
        const ok = new Uint8Array(n); const lo = this.m + r;
        for (let v = lo; v < h - lo; v++) for (let u = lo; u < w - lo; u++) ok[v * w + u] = 1;
        for (const o of this.objects) if (!o.soft) for (let v = o.v - r; v < o.v + o.size + r; v++) for (let u = o.u - r; u < o.u + o.size + r; u++) if (u >= 0 && v >= 0 && u < w && v < h) ok[v * w + u] = 0;
        const P = new Int32Array(n).fill(-1); let a = 0, b = 0; for (let c = 0; c < n; c++) if (L[c] === main) { P[c] = c; q[b++] = c; }
        const hit = {}; let left = need.length; const want = new Set(need);
        while (a < b && left) { const c = q[a++]; if (want.has(L[c]) && hit[L[c]] === undefined) { hit[L[c]] = c; left--; } for (const d of [c + 1, c - 1, c + w, c - w]) if ((ok[d] || E[d]) && P[d] < 0) { P[d] = c; q[b++] = d; } }
        for (const i in hit) { let c = hit[i]; while (P[c] !== c) { c = P[c]; const u = c % w, v = (c / w) | 0; for (let y = v - r; y <= v + r; y++) for (let x = u - r; x <= u + r; x++) { const e = y * w + x; if (!isWalk(t[e])) { this.kind[e] = this.pathKind; t[e] = t[e] === T.LIQUID ? T.BRIDGE : T.FLOOR; } } } }
        if (left && round === 2) return null;
      }
      return null;
    }
  }
  // ต้นไม้เชื่อมสั้นสุด + ทางวน  pts: [{u,v}]  allow(i,j) บอกคู่ที่เชื่อมได้
  function connect(ctx, pts, loops, allow, jitter) {
    const n = pts.length, d = (i, j) => { const a = pts[i].u - pts[j].u, b = pts[i].v - pts[j].v; return Math.sqrt(a * a + b * b); };
    const W = new Float64Array(n * n).fill(Infinity);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (!allow || allow(i, j)) W[i * n + j] = W[j * n + i] = d(i, j) * (1 + (jitter || 0) * ctx.rng());
    const inT = [0], has = new Uint8Array(n); has[0] = 1; const E = [];
    while (inT.length < n) { let best = null, bd = Infinity; for (const a of inT) for (let b = 0; b < n; b++) if (!has[b] && W[a * n + b] < bd) { bd = W[a * n + b]; best = [a, b]; } if (!best) break; has[best[1]] = 1; inT.push(best[1]); E.push(best); }
    const used = new Set(E.map(e => Math.min(...e) * n + Math.max(...e))), extra = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (W[i * n + j] < Infinity && !used.has(i * n + j)) extra.push([i, j, W[i * n + j] * ctx.rf(0.7, 1.3)]);
    extra.sort((a, b) => a[2] - b[2]); for (const e of extra.slice(0, loops)) E.push([e[0], e[1]]);
    return { edges: E, joined: inT };
  }
  const api = { mix, hash, mulberry32, sinT, cosT, Ctx, connect };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AldriaMaps = Object.assign(root.AldriaMaps || {}, api);
})(typeof self !== 'undefined' ? self : this);
