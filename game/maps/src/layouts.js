// layouts.js — ผังของแต่ละดันและห้องบอส ไม่แตะ DOM
// ทุกผังแค่ "วาด" ลงตาราง แล้ว gen.js เป็นคนรับประกันว่าเดินถึงกันหมดและกว้างพอ
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const C = node ? require('./config.js') : root.AldriaMaps, G = node ? require('./grid.js') : root.AldriaMaps;
  const { T } = C, { sinT, cosT, connect } = G;

  // ---------- 1 ไร่ร้างชายแดน: แปลงนาแบ่งด้วยรั้ว ไร่ข้าวโพด โรงนา ----------
  // kinds: 0 หญ้า 1 แปลงดิน 2 ทางดิน 3 ลานโรงนา
  function farm(x) {
    const w = x.w, plots = [], m = x.m;
    (function split(u0, v0, u1, v1) {
      const W = u1 - u0, H = v1 - v0, cu = W > 26 || (W > 32 && x.chance(0.5)), cv = H > 26;
      if (W >= H && cu) { const c = u0 + x.ri(14, W - 14); split(u0, v0, c, v1); split(c, v0, u1, v1); }
      else if (cv) { const c = v0 + x.ri(14, H - 14); split(u0, v0, u1, c); split(u0, c, u1, v1); }
      else if (cu) { const c = u0 + x.ri(14, W - 14); split(u0, v0, c, v1); split(c, v0, u1, v1); }
      else plots.push({ u0, v0, u1, v1, u: (u0 + u1) >> 1, v: (v0 + v1) >> 1, i: plots.length, W, H });
    })(m, m, w - m - 1, w - m - 1);
    const adj = (a, b) => {      // ขอบร่วมที่ยาวพอเปิดประตูรั้ว
      if (a.u1 === b.u0 || b.u1 === a.u0) { const lo = Math.max(a.v0, b.v0) + 1, hi = Math.min(a.v1, b.v1) - 1; if (hi - lo >= 8) return { u: a.u1 === b.u0 ? a.u1 : a.u0, lo, hi, vert: true }; }
      if (a.v1 === b.v0 || b.v1 === a.v0) { const lo = Math.max(a.u0, b.u0) + 1, hi = Math.min(a.u1, b.u1) - 1; if (hi - lo >= 8) return { v: a.v1 === b.v0 ? a.v1 : a.v0, lo, hi, vert: false }; }
      return null;
    };
    // เลือกแปลงที่ใช้: ต่อไปเรื่อยๆ แบบงอกกิ่ง จนได้พื้นที่พอ
    const use = [x.pick(plots)], inUse = new Set([use[0].i]), kinds = ['pasture', 'corn', 'patch', 'barn', 'pasture', 'corn', 'patch', 'corn']; let area = 0; const goal = x.n * 0.395; x.shuffle(kinds);
    const est = p => p.W * p.H * (p.type === 'corn' ? 0.5 : p.type === 'barn' ? 0.72 : 0.84);
    use[0].type = 'pasture'; area += est(use[0]);
    while (area < goal) {
      const c = []; for (const a of use) for (const b of plots) if (!inUse.has(b.i) && adj(a, b)) c.push([a, b]); if (!c.length) break;
      // ชอบแปลงที่ติดแปลงใช้แล้วน้อย ผังจะแผ่ ไม่เป็นก้อน
      let best = null, bs = 1e9; for (let k = 0; k < 5; k++) { const e = x.pick(c), s = use.filter(p => adj(p, e[1])).length + x.rng(); if (s < bs) { bs = s; best = e; } }
      const p = best[1]; inUse.add(p.i); p.type = kinds[use.length % kinds.length]; if (p.type === 'barn' && Math.min(p.W, p.H) < 19) p.type = 'pasture'; use.push(p); area += est(p);
    }
    const roomy = use.slice(1).filter(p => Math.min(p.W, p.H) >= 18).sort((a, b) => b.W * b.H - a.W * a.H)[0]; if (roomy && !use.some(p => p.type === 'barn')) roomy.type = 'barn';
    const { edges } = connect(x, use, Math.round(x.ri(3, 5) * (w / 120) * (w / 120)), (i, j) => !!adj(use[i], use[j]), 0.5);
    for (const p of use) {
      const k = p.type === 'patch' ? 1 : p.type === 'barn' ? 3 : 0;
      if (p.type === 'corn') x.rect(p.u0 + 1, p.v0 + 1, p.u1 - 1, p.v1 - 1, T.THICK, 1);
      else { x.rect(p.u0 + 1, p.v0 + 1, p.u1 - 1, p.v1 - 1, T.FLOOR, k); }
      p.gates = [];
    }
    // รั้วระหว่างแปลงที่ใช้
    for (let i = 0; i < use.length; i++) for (let j = i + 1; j < use.length; j++) { const e = adj(use[i], use[j]); if (!e) continue; for (let c = e.lo - 1; c <= e.hi + 1; c++) x.set(e.vert ? e.u : c, e.vert ? c : e.v, T.FENCE, 0); }
    for (const [i, j] of edges) {
      const a = use[i], b = use[j], e = adj(a, b), g = x.ri(e.lo + 3, e.hi - 3), gu = e.vert ? e.u : g, gv = e.vert ? g : e.v; x.edges.push([i, j]);
      if (e.vert) x.rect(gu - 2, gv - 3, gu + 2, gv + 3, T.FLOOR, 2); else x.rect(gu - 3, gv - 2, gu + 3, gv + 2, T.FLOOR, 2);
      for (const p of [a, b]) p.gates.push([gu + Math.sign(p.u - gu) * (e.vert ? 3 : 0), gv + Math.sign(p.v - gv) * (e.vert ? 0 : 3)]);
    }
    for (const p of use) {
      let cu = p.u + x.ri(-2, 2), cv = p.v + x.ri(-2, 2);
      if (p.type === 'corn') {      // ทางในไร่ข้าวโพด: คดผ่านจุดหักหนึ่งจุด แล้วรวมที่ลานกลาง
        x.disc(cu, cv, x.ri(3, 5), T.FLOOR, 1);
        for (const [gu, gv] of p.gates) { const a = x.chance(0.5); const mu = a ? cu : gu, mv = a ? gv : cv; x.line(gu, gv, mu, mv, 2, T.FLOOR, 1); x.line(mu, mv, cu, cv, 2, T.FLOOR, 1); }
        if (p.gates.length < 3) { const s = x.pick([[p.u0 + 4, p.v0 + 4], [p.u1 - 4, p.v0 + 4], [p.u0 + 4, p.v1 - 4], [p.u1 - 4, p.v1 - 4]]); x.line(cu, cv, s[0], cv, 2, T.FLOOR, 1); x.line(s[0], cv, s[0], s[1], 2, T.FLOOR, 1); }
      } else {
        for (const [gu, gv] of p.gates) x.line(gu, gv, cu, cv, 1, 0, 0, (u, v) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const c = (v + b) * w + u + a; if (x.t[c] === T.FLOOR) x.kind[c] = 2; } });
        if (p.type === 'barn') { const s = 7, bu = p.u0 + ((p.W - s) >> 1) + 1, bv = p.v0 + ((p.H - s) >> 1) + 1; x.object('barn', bu, bv, s); cu = bu + s + 2; cv = p.v; p.r = 5; }
        else if (p.type === 'pasture') {
          if (x.chance(0.35)) x.blob(p.u0 + 6, p.v0 + 6, 3.4, T.LIQUID, 0);
          for (let k = x.ri(0, 2); k--;) { const u = x.ri(p.u0 + 7, p.u1 - 8), v = x.ri(p.v0 + 7, p.v1 - 8); if (Math.abs(u - cu) + Math.abs(v - cv) > 5) x.object('hay', u, v, 2, T.PILLAR); }
        } else if (x.chance(0.5) && p.W > 17 && p.H > 17) x.object('scarecrow', p.u0 + 7, p.v0 + 7, 1, T.PILLAR);
        // มุมแปลงรกด้วยข้าวโพด ให้ขอบไม่เป็นสี่เหลี่ยมเป๊ะ
        for (const [a, b] of [[p.u0, p.v0], [p.u1, p.v0], [p.u0, p.v1], [p.u1, p.v1]]) if (x.chance(0.6)) x.disc(a, b, x.rf(2, 3.6), T.THICK, 0);
      }
      x.room(p.type, cu, cv, Math.min(p.W, p.H) >> 1);
    }
    x.pathKind = 2;
  }

  // ---------- 2 ป่าไผ่รากเน่า: ทางป่าคดแตกแขนง รากไม้เป็นกำแพง ลานศาลเจ้า ----------
  // kinds: 0 ดินใบไผ่ 1 ทางเดิน 2 ลานศาลเจ้า
  function bamboo(x) {
    const w = x.w, q = (w / 120) * (w / 120), N = Math.round(6 * w / 120), step = (w - 2 * x.m - 12) / (N - 1), pts = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (x.rng() > 0.2) pts.push({ u: x.m + 6 + (i * step) + x.rf(-5, 5), v: x.m + 6 + (j * step) + x.rf(-5, 5) });
    for (const p of pts) { p.u = Math.min(w - x.m - 6, Math.max(x.m + 6, p.u)); p.v = Math.min(w - x.m - 6, Math.max(x.m + 6, p.v)); }
    const { edges, joined } = connect(x, pts, Math.round(x.ri(4, 6) * q), (i, j) => { const a = pts[i].u - pts[j].u, b = pts[i].v - pts[j].v; return a * a + b * b < (step * 2.3) * (step * 2.3); }, 1.1);
    const deg = pts.map(() => 0); for (const [i, j] of edges) { deg[i]++; deg[j]++; }
    const curve = (a, b, bend) => {      // ทางโค้งรูปตัว S
      const du = b.u - a.u, dv = b.v - a.v, L = Math.sqrt(du * du + dv * dv) || 1, nu = -dv / L, nv = du / L, k1 = x.rf(-bend, bend), k2 = x.rf(-bend, bend), S = Math.ceil(L / 3), r = x.chance(0.35) ? 3 : 2; let pu = a.u, pv = a.v;
      for (let s = 1; s <= S; s++) { const f = s / S, o = k1 * sinT(f / 2) + k2 * sinT(f); const u = a.u + du * f + nu * o, v = a.v + dv * f + nv * o; x.line(pu, pv, u, v, r, T.FLOOR, 1); pu = u; pv = v; }
    };
    for (const [i, j] of edges) { curve(pts[i], pts[j], 6); x.edges.push([i, j]); }
    const glades = x.shuffle(joined.slice()).sort((a, b) => (deg[b] >= 3) - (deg[a] >= 3)); let shrines = 0;
    glades.forEach((i, n) => {
      const p = pts[i];
      if (n < 4 * q) { x.blob(p.u, p.v, x.rf(8, 9.5), T.FLOOR, 2, 0.08); const o = x.object(shrines++ % 2 ? 'torii' : 'shrine', Math.round(p.u) - 1, Math.round(p.v) - 1, 3); x.room('shrine', p.u + 4, p.v + 4, 8); return o; }
      if (n < 13 * q) { x.blob(p.u, p.v, x.rf(5.5, 7.5), T.FLOOR, 0, 0.2); x.room('glade', p.u, p.v, 6); } else x.room('path', p.u, p.v, 3);
    });
    for (let k = 0; k < 6 * q; k++) {      // กิ่งทางตัน
      const p = pts[x.pick(joined)], a = x.rng(), L = x.rf(11, 16), e = { u: p.u + cosT(a) * L, v: p.v + sinT(a) * L }; if (!x.in(Math.round(e.u), Math.round(e.v), x.m + 5)) continue;
      curve(p, e, 4); x.blob(e.u, e.v, 4.5, T.FLOOR, 0); x.room('hollow', e.u, e.v, 4);
    }
    x.pathKind = 1;
  }

  // ---------- 3 เมืองเหมืองทองร้าง: ถนนเมือง แล้วลงอุโมงค์ยาวตามรางรถแร่ ----------
  // kinds: 0 ถนนดิน 1 ลานไม้หน้าร้าน 2 พื้นอุโมงค์ 3 โพรงทอง
  function mine(x, floor) {
    const w = x.w, m = x.m, tw = m + Math.round([44, 34, 25][floor - 1] * w / 120), hi = w - m - 1;
    // เมือง
    const S = 6; x.rect(m, m, tw, hi, T.FLOOR, 0);
    const cols = Math.max(1, Math.round((tw - m - S) / 14)), pu = (tw - m + 1 - S) / cols, rows = Math.round((hi - m - S) / 15), pv = (hi - m + 1 - S) / rows, types = ['saloon', 'store', 'bank', 'house', 'ruin'];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const u0 = Math.round(m + S + i * pu), v0 = Math.round(m + S + j * pv), u1 = Math.round(m + (i + 1) * pu) - 1, v1 = Math.round(m + (j + 1) * pv) - 1;
      const roll = x.rng(), s = Math.min(u1 - u0 + 1, v1 - v0 + 1);
      x.rect(u0 - 1, v0 - 1, u1 + 1, v1 + 1, T.FLOOR, 1);
      if (roll < 0.14) { x.object('well', (u0 + u1) >> 1, (v0 + v1) >> 1, 2, T.PILLAR); x.room('plaza', ((u0 + u1) >> 1) + 4, (v0 + v1) >> 1, 6); }
      else { x.object(x.pick(types), u0, v0, s); if (v1 - v0 + 1 > s) x.rect(u0, v0 + s, u1, v1, T.WALL); if (u1 - u0 + 1 > s) x.rect(u0 + s, v0, u1, v1, T.WALL); x.room('street', u0 - 3, (v0 + v1) >> 1, 4); }
      // ไม้กั้นถนนบางช่วง เกิดทางตันกับทางอ้อม
      if (x.chance(0.3) && j > 0) { const a = u0 - S, y = v0 + 3; x.rect(a, y, u0 - 1, y, T.FENCE, 0); }
    }
    // เหมือง: อุโมงค์ฟันปลาไปทางขวา
    const L0 = tw + 5, lanes = Math.max(2, Math.floor((hi - L0 - 4) / 15)), gap = (hi - L0 - 6) / Math.max(1, lanes - 1); let up = x.chance(0.5), v = x.ri(m + 20, hi - 20); const start = { u: tw, v };
    const rail = [[tw - 5, v]], at = []; const go = (u1, v1) => { const p = rail[rail.length - 1]; x.line(p[0], p[1], u1, v1, 3, T.FLOOR, 2); rail.push([u1, v1]); };
    x.rect(tw, v - 3, tw + 6, v + 3, T.FLOOR, 2);
    for (let l = 0; l < lanes; l++) {
      const u = Math.round(L0 + 3 + l * gap); go(u, v); const end = up ? m + 5 + x.ri(0, 6) : hi - 5 - x.ri(0, 6), mid = Math.round((v + end) / 2), jog = Math.max(m + 4, Math.min(hi - 4, u + x.ri(-2, 2)));
      at.push({ u, v0: Math.min(v, end), v1: Math.max(v, end) }); go(u, mid); go(jog, mid); go(jog, end); v = end; up = !up;
      const q = x.ri(2, 3); for (let k = 0; k < q; k++) { const y = Math.round(at[l].v0 + (at[l].v1 - at[l].v0) * (k + x.rf(0.3, 0.7)) / q), side = x.chance(0.5) ? 1 : -1, r = x.rf(3.8, 5.4), cu = Math.max(m + 6, Math.min(hi - 6, u + side * 4)); if (cu < tw + 8) continue; x.blob(cu, y, r, T.FLOOR, x.chance(0.4) ? 3 : 2); x.room('chamber', cu, y, 4); }
    }
    for (let l = 0; l + 1 < lanes; l++) if (l === 0 || x.chance(0.7)) {      // ทางลัดข้ามเลน = ทางวน
      const lo = Math.max(at[l].v0, at[l + 1].v0) + 8, h2 = Math.min(at[l].v1, at[l + 1].v1) - 8; if (h2 > lo) { const y = x.ri(lo, h2); x.line(at[l].u, y, at[l + 1].u, y, 2, T.FLOOR, 2); }
    }
    const e = rail[rail.length - 1]; x.blob(e[0], e[1] + (up ? -2 : 2), 6, T.FLOOR, 3); x.room('vein', e[0], e[1], 6);
    x.lines.push({ type: 'rail', pts: rail }); x.objects.push({ type: 'portal', u: tw + 1, v: start.v - 1, size: 1, soft: true, deco: true });
    x.hint.start = { u: m + 3, v: v < w / 2 ? hi - 3 : m + 3 }; x.hint.exit = { u: e[0], v: e[1] };
    x.pathKind = 2; x.transform(x.chance(0.5), x.chance(0.5), x.chance(0.5));
  }

  // ---------- 4 หมู่บ้านลอยน้ำในหมอก: แพกับเกาะต่อด้วยสะพาน ----------
  // kinds: 0 แพไม้ 1 เกาะหญ้า 2 สะพาน
  function floating(x) {
    const w = x.w, q = (w / 120) * (w / 120), N = Math.round(5 * w / 120), step = (w - 2 * x.m) / N, pts = [], grid = {};
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { if (x.rng() < 0.12) continue; const p = { u: Math.round(x.m + (i + 0.5) * step + x.rf(-3.5, 3.5)), v: Math.round(x.m + (j + 0.5) * step + x.rf(-3.5, 3.5)), i, j }; grid[i + ',' + j] = p; pts.push(p); }
    const { edges, joined } = connect(x, pts, Math.max(2, Math.round(x.ri(4, 7) * q)), (a, b) => Math.abs(pts[a].i - pts[b].i) + Math.abs(pts[a].j - pts[b].j) === 1, 1.5);
    const on = new Set(joined);
    for (const [i, j] of edges) { const a = pts[i], b = pts[j], flip = Math.abs(a.i - b.i) === 1, mu = flip ? Math.round((a.u + b.u) / 2) : a.u, mv = flip ? a.v : Math.round((a.v + b.v) / 2); x.edges.push([i, j]);
      x.line(a.u, a.v, mu, mv, 2, T.BRIDGE, 2); x.line(mu, mv, flip ? mu : b.u, flip ? b.v : mv, 2, T.BRIDGE, 2); x.line(flip ? mu : b.u, flip ? b.v : mv, b.u, b.v, 2, T.BRIDGE, 2); }
    pts.forEach((p, i) => {
      if (!on.has(i)) return;
      if (x.chance(0.3)) { x.blob(p.u, p.v, x.rf(7.5, 9), T.FLOOR, 1, 0.12); if (x.chance(0.6)) x.object('willow', p.u - 1, p.v - 4, 2, T.PILLAR); x.room('island', p.u, p.v, 6); return; }
      const a = x.ri(6, 8), b = x.ri(6, 8); x.rect(p.u - a, p.v - b, p.u + a, p.v + b, T.FLOOR, 0);
      const s = x.ri(4, 5), corner = x.ri(0, 5); if (corner < 4) x.object(x.pick(['hut', 'hut', 'teahouse']), corner & 1 ? p.u - a : p.u + a - s + 1, corner & 2 ? p.v - b : p.v + b - s + 1, s);
      x.room('raft', p.u, p.v, 6);
    });
    x.back = T.LIQUID; x.pathKind = 2;
  }

  // ---------- 5 โรงหุ่นใต้วิหาร: ห้องกับทางเดินในอาคาร (ดัดแปลงจาก genBig ของเกมเก่า 5b8be5c) ----------
  // kinds: 0 ทางเดินหิน 1 โรงงานไม้ 2 พรมวิหาร 3 กระเบื้องตาราง 4 คลังหิน
  function factory(x) {
    const w = x.w, m = x.m, R = [], free = (u0, v0, u1, v1, p) => u0 >= m && v0 >= m && u1 < w - m && v1 < w - m && R.every(r => u0 - p > r.u1 || u1 + p < r.u0 || v0 - p > r.v1 || v1 + p < r.v0);
    let area = 0; const goal = x.n * 0.315, types = ['workshop', 'chapel', 'stage', 'storage'];
    for (let a = 0; a < 900 * (w / 120) * (w / 120) && area < goal; a++) { const big = area < goal * 0.3, rw = big ? x.ri(16, 21) : x.ri(10, 17), rh = big ? x.ri(16, 21) : x.ri(10, 16), u0 = x.ri(m, w - m - rw), v0 = x.ri(m, w - m - rh); if (!free(u0, v0, u0 + rw - 1, v0 + rh - 1, 4)) continue; R.push({ u0, v0, u1: u0 + rw - 1, v1: v0 + rh - 1, u: u0 + (rw >> 1), v: v0 + (rh >> 1), rw, rh, type: types[R.length % 4] }); area += rw * rh; }
    const { edges } = connect(x, R, Math.round(R.length * 0.22) + 1, null, 0.2);
    for (const [i, j] of edges) { const a = R[i], b = R[j], h = x.chance(0.5); x.edges.push([i, j]); x.line(a.u, a.v, h ? b.u : a.u, h ? a.v : b.v, 2, T.FLOOR, 0); x.line(h ? b.u : a.u, h ? a.v : b.v, b.u, b.v, 2, T.FLOOR, 0); }
    for (let k = 0; k < 4 * (w / 120) * (w / 120); k++) {      // ทางเดินตัน
      const a = x.pick(R), d = x.ri(0, 3), L = x.ri(7, 11), eu = d === 0 ? a.u1 + L : d === 1 ? a.u0 - L : a.u, ev = d === 2 ? a.v1 + L : d === 3 ? a.v0 - L : a.v; if (!x.in(eu, ev, m + 3)) continue; x.line(a.u, a.v, eu, ev, 2, T.FLOOR, 0);
    }
    for (const r of R) {
      x.rect(r.u0, r.v0, r.u1, r.v1, T.FLOOR, { workshop: 1, chapel: 3, stage: 2, storage: 4 }[r.type]);
      if (r.type === 'chapel') x.rect(r.u - 2, r.v0, r.u + 2, r.v1, T.FLOOR, 2);
      if (r.rw >= 16 && r.rh >= 16) for (const [a, b] of [[r.u0 + 5, r.v0 + 5], [r.u1 - 5, r.v0 + 5], [r.u0 + 5, r.v1 - 5], [r.u1 - 5, r.v1 - 5]]) x.object('column', a, b, 1, T.PILLAR);
      else if (r.rw >= 12 && r.rh >= 12 && r.type === 'workshop') x.object('puppetrack', r.u, r.v, 1, T.PILLAR);
      x.room(r.type, r.u + 2, r.v + 2, Math.min(r.rw, r.rh) >> 1);
    }
  }

  // ---------- 6 ภูเขาไฟปีศาจ: ถ้ำกว้างถูกแม่น้ำลาวาผ่า ข้ามด้วยสะพานหิน ----------
  // kinds: 0 หินดำ 1 หินเถ้า 2 สะพานหิน
  function volcano(x) {
    const w = x.w, m = x.m, q = (w / 120) * (w / 120), pts = [];
    for (let a = 0; a < 900 && pts.length < 17 * q; a++) { const p = { u: x.ri(m + 9, w - m - 10), v: x.ri(m + 9, w - m - 10), r: x.rf(8.5, 13.5) }; if (pts.every(q => (q.u - p.u) * (q.u - p.u) + (q.v - p.v) * (q.v - p.v) > 17 * 17)) pts.push(p); }
    const { edges } = connect(x, pts, Math.round(x.ri(4, 6) * q) + 1, null, 0.5); for (const [i, j] of edges) { const a = pts[i], b = pts[j], mu = (a.u + b.u) / 2 + x.rf(-5, 5), mv = (a.v + b.v) / 2 + x.rf(-5, 5); x.line(a.u, a.v, mu, mv, 3, T.FLOOR, 0); x.line(mu, mv, b.u, b.v, 3, T.FLOOR, 0); x.edges.push([i, j]); }
    for (const p of pts) { x.blob(p.u, p.v, p.r, T.FLOOR, x.chance(0.4) ? 1 : 0, 0.22); x.room('cave', p.u, p.v, 7); }
    // แม่น้ำลาวา ทแยงหรือขวาง 2 สาย
    const rivers = [], vert = x.chance(0.5);
    for (let k = 0; k < 2; k++) {
      const base = w * (k ? x.rf(0.62, 0.74) : x.rf(0.26, 0.38)), sl = x.rf(-0.22, 0.22), a1 = x.rf(4, 8), f1 = x.rf(1, 1.8), p1 = x.rng(), wd = x.rf(2.4, 3.3), pts2 = [];
      for (let s = 0; s < w; s++) { const o = base + sl * (s - w / 2) + a1 * sinT(p1 + s / w * f1) + 1.6 * sinT(p1 * 3 + s / 17), ww = wd + 0.8 * sinT(p1 + s / 23); pts2.push(o); for (let d = Math.ceil(o - ww); d <= o + ww; d++) { const u = vert ? d : s, v = vert ? s : d; if (u > 0 && v > 0 && u < w - 1 && v < w - 1) x.t[v * w + u] = T.LIQUID; } }
      rivers.push(pts2);
    }
    // สะพาน: ทุกที่ที่สองฝั่งเป็นพื้น เว้นระยะกัน
    for (const r of rivers) {
      const cand = []; for (let s = m + 6; s < w - m - 6; s++) { const o = Math.round(r[s]), g = d => { const u = vert ? o + d : s, v = vert ? s : o + d; return x.in(u, v, m + 3) && x.t[v * w + u] === T.FLOOR; }; if (g(-6) && g(6) && g(-7) && g(7)) cand.push(s); }
      x.shuffle(cand); const got = []; for (const s of cand) if (got.length < 3 && got.every(g => Math.abs(g - s) > 17)) got.push(s);
      for (const s of got) { const o = Math.round(r[s]); for (let d = -7; d <= 7; d++) for (let e = -2; e <= 2; e++) { const u = vert ? o + d : s + e, v = vert ? s + e : o + d, c = v * w + u; if (x.t[c] === T.LIQUID) { x.t[c] = T.BRIDGE; x.kind[c] = 2; } else if (x.t[c] !== T.FLOOR) x.set(u, v, T.FLOOR, 0); } }
    }
    for (const p of pts) if (p.r > 11 && x.chance(0.6)) { const u = p.u + x.ri(-2, 2), v = p.v + x.ri(-2, 2); if (x.t[v * w + u] === T.FLOOR) x.object('spire', u, v, 2, T.PILLAR); }
    x.pathKind = 2;
  }

  // ---------- 7 หอระฆังดาวตก: โถงวงซ้อน วนเข้าหาแกนกลาง ----------
  // kinds: 0 หินอ่อน 1 พรมทาง 2 โบสถ์ข้าง 3 แกนกลาง
  function belltower(x) {
    const w = x.w, c = (w - 1) / 2, k = w / 120, rings = [[46.5 * k, 55 * k], [30.5 * k, 39 * k], [15.5 * k, 23.5 * k]], core = 9.5 * k, at = (a, r) => [c + cosT(a) * r, c + sinT(a) * r];
    for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) { const d = Math.sqrt((u - c) * (u - c) + (v - c) * (v - c)); if (d <= core) x.set(u, v, T.FLOOR, 3); else for (const [a, b] of rings) if (d >= a && d <= b) x.set(u, v, T.FLOOR, Math.abs(d - (a + b) / 2) < 1.6 ? 1 : 0); }
    const spokes = (a, r0, r1, r, kind) => { const p = at(a, r0), q = at(a, r1); x.line(p[0], p[1], q[0], q[1], r, T.FLOOR, kind); };
    // ประตูระหว่างวง: วงละ 2-3 บาน บานแรกอยู่ไกลจากทางเข้า จึงต้องเดินวน
    const s0 = x.rng(), gates = []; let from = s0; const mids = rings.map(r => (r[0] + r[1]) / 2);
    for (let r = 0; r < 3; r++) {
      const list = [from + (x.chance(0.5) ? 1 : -1) * x.rf(0.36, 0.5)]; if (r < 2) list.push(list[0] + x.rf(0.2, 0.3) * (x.chance(0.5) ? 1 : -1)); if (r === 0) list.push(list[0] + x.rf(0.4, 0.55));
      for (const a of list) spokes(a, mids[r], r < 2 ? mids[r + 1] : 4, 2, 1); gates.push(list); from = list[0];
    }
    // กำแพงกั้นวง: อยู่ระหว่างทางเข้ากับประตูด้านสั้น ทำให้เกิดทางตันสองข้าง
    const far = (a, list, d) => list.every(g => { let q = Math.abs(a - g) % 1; if (q > 0.5) q = 1 - q; return q > d; });
    for (let r = 0; r < 3; r++) { const keep = gates[r].concat(r ? gates[r - 1] : [s0]); for (let n = 0, tr = 0; n < 1 && tr < 40; tr++) { const a = x.rng(); if (!far(a, keep, [0.05, 0.07, 0.12][r])) continue; const p = at(a, rings[r][0] - 2), q = at(a, rings[r][1] + 2); x.line(p[0], p[1], q[0], q[1], 1, T.WALL, 0); n++; } }
    // โบสถ์ข้างในกำแพงหนาระหว่างวง = ทางตัน
    const rm = [(rings[1][1] + rings[0][0]) / 2, (rings[2][1] + rings[1][0]) / 2];
    for (let r = 0; r < 2; r++) for (let n = 0, tr = 0; n < (r ? 2 : 4) && tr < 40; tr++) { const a = x.rng(), busy = gates[r]; if (!far(a, busy, r ? 0.09 : 0.055)) continue; busy.push(a); const p = at(a, rm[r]); x.disc(p[0], p[1], 2.9, T.FLOOR, 2); spokes(a, rm[r], x.chance(0.5) || r ? mids[r] : mids[r], 2, 2); x.room('chapel', p[0], p[1], 3); n++; }
    for (let r = 0; r < 3; r++) for (let n = 0; n < [8, 6, 3][r]; n++) { const p = at(s0 + n / [8, 6, 3][r], mids[r]); x.room('hall', p[0], p[1], 5); }
    x.room('core', c + 3, c + 3, 8); x.object('star', Math.round(c) - 1, Math.round(c) - 1, 2, T.PILLAR);
    const p = at(s0, mids[0]); x.hint.start = { u: Math.round(p[0]), v: Math.round(p[1]) }; x.hint.exit = { u: Math.round(c + 5), v: Math.round(c) };
  }

  // ---------- ห้องบอส: ทางเข้าสั้นๆ แล้วเป็นลานกว้าง ----------
  function arena(x, no, mech) {
    const w = x.w, c = w >> 1, S = 19, F = T.FLOOR, entry = (k, t) => x.rect(c - 3, c + S - 3, c + 3, w - x.m - 1, t || F, k), at = [c, c - 3];
    const square = k => x.rect(c - S, c - S, c + S, c + S, F, k), round = (r, k) => x.disc(c, c, r + 0.4, F, k), P = o => ({ u: o.u + o.size / 2, v: o.v + o.size / 2 });
    if (no === 1) { square(0); for (let i = -S - 1; i <= S + 1; i++) for (const [a, b] of [[i, -S - 1], [i, S + 1], [-S - 1, i], [S + 1, i]]) x.set(c + a, c + b, T.FENCE, 0); entry(2); x.disc(c, c, 8, F, 2); x.object('barn', c - S, c - S, 7); x.object('hay', c + S - 3, c - S + 2, 2, T.PILLAR); x.object('hay', c - S + 2, c + S - 4, 2, T.PILLAR); }
    if (no === 2) { square(0); entry(1); x.disc(c, c, 10, F, 2); mech.type = 'charge_walls'; mech.rocks = [[-11, -11], [9, -11], [-11, 9], [9, 9]].map(([a, b]) => P(x.object('boulder', c + a, c + b, 3))); mech.wallsSolid = true; }
    if (no === 3) { square(0); entry(0); x.disc(c, c, 9, F, 3); for (const [a, b] of [[-S, -S], [S - 6, -S], [-S, S - 6], [S - 6, S - 6]]) x.object(x.pick(['saloon', 'bank', 'store', 'ruin']), c + a, c + b, 7); }
    if (no === 4) { round(S + 1, 0); entry(2, T.BRIDGE); x.disc(c, c, 7, F, 2); mech.type = 'mist'; mech.visionRadius = C.CONFIG.MIST_RADIUS; x.back = T.LIQUID; }
    if (no === 5) { square(3); entry(0); x.rect(c - 3, c - S, c + 3, c + S, F, 2); mech.type = 'mirrors'; mech.mirrors = []; for (const a of [-13, 13]) for (const b of [-13, 0, 13]) { const o = x.object('mirror', c + a, c + b, 1, T.PILLAR); mech.mirrors.push(P(o)); } }
    if (no === 6) { round(S + 1, 0); entry(2, T.BRIDGE); x.disc(c, c, 8, F, 1); mech.type = 'pillars'; mech.pillars = [[-9, -9], [7, -9], [-9, 7], [7, 7]].map(([a, b]) => { const o = x.object('pillar', c + a, c + b, 2, T.PILLAR); return Object.assign(P(o), { r: 1, hits: C.CONFIG.PILLAR_HITS, object: o }); }); x.back = T.LIQUID; }
    if (no === 7) { round(S + 1, 0); entry(1); x.disc(c, c, 9, F, 3); mech.type = 'bells'; mech.bells = [[-10, -10], [10, -10], [-10, 10], [10, 10]].map(([a, b]) => ({ u: c + a + 0.5, v: c + b + 0.5, radius: C.CONFIG.BELL_RADIUS })); }
    x.room('arena', at[0], at[1], S); x.hint.start = { u: c, v: w - x.m - 4 }; x.hint.exit = { u: c, v: c - S + 4 }; x.hint.boss = { u: at[0], v: at[1] };
  }

  const LAYOUTS = {
    1: { make: farm, base: T.THICK, kinds: ['หญ้า', 'แปลงดิน', 'ทางดิน', 'ลานโรงนา'], indoor: false },
    2: { make: bamboo, base: T.THICK, kinds: ['ดินใบไผ่', 'ทางเดิน', 'ลานศาลเจ้า'], indoor: false },
    3: { make: mine, base: T.VOID, kinds: ['ถนนดิน', 'ลานไม้หน้าร้าน', 'พื้นอุโมงค์', 'โพรงทอง'], indoor: true },
    4: { make: floating, base: T.LIQUID, kinds: ['แพไม้', 'เกาะหญ้า', 'สะพาน'], indoor: false },
    5: { make: factory, base: T.VOID, kinds: ['ทางเดินหิน', 'โรงงานไม้', 'พรมวิหาร', 'กระเบื้องตาราง', 'คลังหิน'], indoor: true },
    6: { make: volcano, base: T.VOID, kinds: ['หินดำ', 'หินเถ้า', 'สะพานหิน'], indoor: true },
    7: { make: belltower, base: T.VOID, kinds: ['หินอ่อน', 'พรมทาง', 'โบสถ์ข้าง', 'แกนกลาง'], indoor: true },
  };
  const ARENA_BASE = { 1: T.THICK, 2: T.THICK, 3: T.VOID, 4: T.LIQUID, 5: T.VOID, 6: T.LIQUID, 7: T.VOID };
  const api = { LAYOUTS, ARENA_BASE, arena };
  if (node) module.exports = api; else root.AldriaMaps = Object.assign(root.AldriaMaps || {}, api);
})(typeof self !== 'undefined' ? self : this);
