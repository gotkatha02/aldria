// view/render.js — วาดแมพลง canvas 2D: พื้น (อบเป็นแผ่น) → กำแพง ของ มอน ตัวละคร เรียงหน้าหลัง → แสง หมอก
(function (root) {
  const A = root.AldriaMaps, { CONFIG: C, T, K, isWalk, toGrid } = A, HK = K / 2, CHUNK = 512;
  const h2 = (u, v, s) => { let h = Math.imul(u * 374761393 + v * 668265263 + s * 982451653, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
  const hex = (s, a) => { const n = parseInt(s.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  class MapRenderer {
    constructor(canvas) { this.cv = canvas; this.g = canvas.getContext('2d', { alpha: false }); this.dark = mk(1, 1); this.dg = this.dark.getContext('2d'); this.time = 0; this.cam = { x: 0, y: 0 }; this.glows = {}; this.dpr = 1; this.zoom = 1; }
    resize(w, h, dpr) {
      this.w = w; this.h = h; this.pr = dpr; const zoom = Math.max(0.42, Math.min(1.5, Math.max(Math.min(w, h) / C.VIEW_MIN, Math.max(w, h) / C.VIEW_MAX) * (this.map && this.map.floor === 'boss' ? C.BOSS_ZOOM : 1))), d = Math.min(dpr || 1, w * h > 1.2e6 ? 1.5 : 2); this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); this.dark.width = Math.ceil(this.cv.width / 4); this.dark.height = Math.ceil(this.cv.height / 4);
      const s = zoom * d; if (s !== this.s) { this.s = s; this.zoom = zoom; this.dpr = d; this.chunks = new Map(); if (this.map) this.sprites = new A.Sprites(this.map.dungeon, s); this.mobs = new A.Mobs(s); }
    }
    setMap(map, fog) {
      this.map = map; this.fog = fog; this.set = A.ART[map.dungeon]; if (this.w) this.resize(this.w, this.h, this.pr); this.sprites = new A.Sprites(map.dungeon, this.s); this.chunks = new Map(); this.fade = new Float32Array(map.w * map.h).fill(1); this.objFade = map.objects.map(() => 1);
      this.fogCv = mk(map.w, map.h); this.fogG = this.fogCv.getContext('2d'); this.fogImg = this.fogG.createImageData(map.w, map.h); this.fogA = new Float32Array(map.w * map.h).fill(255); this.fogV = -1; this.fogBusy = true; const c = parseInt(this.set.fog.slice(1), 16); for (let i = 0; i < this.fogA.length; i++) { const d = this.fogImg.data; d[i * 4] = c >> 16; d[i * 4 + 1] = c >> 8 & 255; d[i * 4 + 2] = c & 255; d[i * 4 + 3] = 255; }
      // ช่องกำแพงที่อยู่ในฐานของสิ่งก่อสร้างไม่ต้องวาดทีละช่อง และจัดของลงถังตามช่องเพื่อค้นเร็ว
      this.bin = new Map(); const put = (u, v, e) => { const k = (v >> 3) * 1000 + (u >> 3); if (!this.bin.has(k)) this.bin.set(k, []); this.bin.get(k).push(e); };
      map.objects.forEach((o, i) => { const cu = o.u + o.size / 2, cv = o.v + o.size / 2; put(Math.floor(cu), Math.floor(cv), { t: 'obj', o, i, u: cu, v: cv, key: cu + cv, cell: Math.min(map.h - 1, Math.floor(cv)) * map.w + Math.min(map.w - 1, Math.floor(cu)) }); });
      const pt = (p, e) => put(Math.floor(p.u), Math.floor(p.v), Object.assign(e, { u: p.u, v: p.v, key: p.u + p.v, cell: Math.floor(p.v) * map.w + Math.floor(p.u) }));
      for (const p of map.props) pt(p, { t: 'spr', name: 'prop_' + p.k, n: p.n, flip: p.n % 2 }); for (const p of map.spots) pt(p, { t: 'spr', name: { chest: 'chest', shrine: 'shrine_spot', event: 'event_spot' }[p.type], n: p.id }); for (const e of map.exits) pt(e, { t: 'spr', name: 'exit', n: 0 });
      pt(map.spawn, { t: 'spr', name: 'spawn', n: 0, floor: true }); for (const b of (map.mechanics.bells || [])) pt(b, { t: 'spr', name: 'bell', n: 0, tall: true });
      for (const m of map.monsters) { const g = toGrid(m.x, m.y); pt(g, { t: 'mob', m, ph: (m.id * 0.37) % 6.28, face: h2(m.group, m.id, 5) < 0.5 ? -1 : 1 }); }
      this.cam.set = false;
    }
    // ---------- พื้น ----------
    chunk(cx, cy) {
      const id = cx + ',' + cy; let c = this.chunks.get(id); if (c) { this.chunks.delete(id); this.chunks.set(id, c); return c; } if (this.budget-- <= 0) return null; if (this.chunks.size > 36) this.chunks.delete(this.chunks.keys().next().value);
      const { map, set, s } = this, { w, h, cells, kind } = map, S = Math.round(CHUNK * s), cv = mk(S, S), g = cv.getContext('2d', { alpha: false }), X = cx * CHUNK, Y = cy * CHUNK, p = new A.Pen(g); g.fillStyle = set.fog; g.fillRect(0, 0, S, S); g.scale(S / CHUNK, S / CHUNK); g.translate(-X, -Y);
      const L = [], lo = Math.floor((Y - 70) / HK), hi = Math.ceil((Y + CHUNK + 60) / HK), l2 = Math.floor((X - 80) / K), h3 = Math.ceil((X + CHUNK + 80) / K);
      for (let a = lo; a <= hi; a++) for (let d = l2; d <= h3; d++) { if ((a + d) & 1) continue; const u = (a + d) / 2, v = (a - d) / 2; if (u >= 0 && v >= 0 && u < w && v < h) L.push([u, v, v * w + u, (u - v) * K, (u + v + 1) * HK]); }
      const dia = (x, y, e) => { g.beginPath(); g.moveTo(x, y - HK - e); g.lineTo(x + K + e * 2, y); g.lineTo(x, y + HK + e); g.lineTo(x - K - e * 2, y); g.closePath(); }, ok = t => isWalk(t), liq = set.liquid, inb = (u, v) => u >= 0 && v >= 0 && u < w && v < h;
      const isF = (u, v) => inb(u, v) && ok(cells[v * w + u]), under = set.under;
      // ใต้กำแพง
      for (const [u, v, c, x, y] of L) { const t = cells[c]; if (t !== T.VOID && !ok(t) && t !== T.LIQUID && t !== T.FENCE) { dia(x, y, 1); g.fillStyle = under; g.fill(); } }
      // ของเหลว
      for (const [u, v, c, x, y] of L) if (cells[c] === T.LIQUID || (cells[c] === T.BRIDGE) || (cells[c] === T.SECRET && this.set.sprites.secret.low)) { dia(x, y, 1); g.fillStyle = liq.fill; g.fill(); } for (const [u, v, c, x, y] of L) if (cells[c] === T.LIQUID && h2(u >> 1, v >> 1, 9) < 0.35) p.ell(x + (h2(u, v, 3) - 0.5) * 30, y, 22, 7, hex(liq.light, 0.22), 0);
      // ขอบฝั่งยกสูงกว่าน้ำ
      const lipAt = (u, v, x, y) => { const c = v * w + u, near = (a, b) => inb(a, b) && cells[b * w + a] === T.LIQUID, e = liq.lip, col = cells[c] === T.BRIDGE && liq.bridgeC || liq.lipC; if (near(u, v + 1)) { p.poly([[x - K, y], [x, y + HK], [x, y + HK + e], [x - K, y + e]], col, 0); p.seg([[x - K, y + e], [x, y + HK + e]], 4); } if (near(u + 1, v)) { p.poly([[x + K, y], [x, y + HK], [x, y + HK + e], [x + K, y + e]], col, 0).poly([[x + K, y], [x, y + HK], [x, y + HK + e], [x + K, y + e]], 'rgba(0,0,0,.18)', 0); p.seg([[x + K, y + e], [x, y + HK + e]], 4); } if (near(u + 1, v + 1)) p.seg([[x, y + HK], [x, y + HK + e]], 4); };
      // พื้นแต่ละชนิด: ชนิดแรกปูทั้งแผ่น ชนิดต่อๆ ไปทับเป็นปื้นขอบมน (organic) หรือกระเบื้อง (tile)
      const F = set.floors, kd = c => { const k = kind[c]; return F[k] ? k : 0; };
      const round = L.filter(q => ok(cells[q[2]]) && F[kd(q[2])].organic && [q[2] + 1, q[2] - 1, q[2] + w, q[2] - w].some(e => cells[e] === T.LIQUID)); for (const q of round) p.ell(q[3], q[4] + liq.lip, 56, 28, A.LINE, 0); for (const q of round) p.ell(q[3], q[4] + liq.lip, 52, 26, liq.lipC, 0);      // เกาะขอบมน
      for (const [u, v, c, x, y] of L) { const t = cells[c]; if (!ok(t) && t !== T.FENCE || F[kd(c)].organic) continue; lipAt(u, v, x, y); }
      for (const [u, v, c, x, y] of L) { const t = cells[c]; if (!ok(t) && t !== T.FENCE) continue; const k = kd(c), f = F[k].organic ? F[0] : F[k]; dia(x, y, 0.8); g.fillStyle = f.alt && (f.check ? (u + v) & 1 : h2(u, v, 1) < 0.4) ? f.alt : f.fill; g.fill(); }
      if (F[0].blotch) for (const [u, v, c, x, y] of L) if (ok(cells[c]) || cells[c] === T.FENCE) { const r = h2(u, v, 2); if (r < 0.13 && isF(u - 1, v) && isF(u + 1, v) && isF(u, v - 1) && isF(u, v + 1)) p.ell(x, y, 26 + r * 160, 11 + r * 60, F[0].blotch[r < 0.065 ? 0 : 1], 0); }
      const skin = (f, Q) => { for (const [u, v, c, x, y] of Q) { if (f.under) { g.save(); g.translate(x, y); dia(0, 0, 0.6); g.clip(); f.under(p); g.restore(); } if (f.tile) { dia(x, y, 0); g.lineWidth = 2; g.strokeStyle = f.line; g.stroke(); } } };
      F.forEach((f, k) => { const Q = L.filter(q => ok(cells[q[2]]) && kd(q[2]) === k); if (!Q.length) return; if (f.organic) { for (const q of Q) p.ell(q[3], q[4], 53, 26.5, f.line, 0); for (const q of Q) p.ell(q[3], q[4], 48.5, 24, f.fill, 0); } skin(f, Q); });
      // เส้นขอบระหว่างกระเบื้องต่างชนิด และขอบพื้นกับน้ำหรือความว่าง
      for (const [u, v, c, x, y] of L) { if (!ok(cells[c])) continue; const f = F[kd(c)]; for (const [a, b, p0, p1] of [[u + 1, v, [x + K, y], [x, y + HK]], [u, v + 1, [x - K, y], [x, y + HK]], [u - 1, v, [x - K, y], [x, y - HK]], [u, v - 1, [x + K, y], [x, y - HK]]]) { if (!inb(a, b)) continue; const e = b * w + a, t = cells[e]; if (t === T.LIQUID) { if (!f.organic) p.seg([p0, p1], 4); } else if (f.tile && ok(t) && kind[e] !== kind[c] && F[kd(e)].tile && kind[c] > kind[e]) p.seg([p0, p1], 3.5, f.edge || A.LINE); } }
      // เงากำแพง
      const block = (u, v) => { const t = inb(u, v) ? cells[v * w + u] : 0; return t === T.WALL || t === T.BUILDING || t === T.THICK || t === T.SECRET; }; g.fillStyle = set.shade; for (const [u, v, c, x, y] of L) { if (!isF(u, v) || cells[c] === T.SECRET) continue; g.beginPath(); if (block(u, v - 1)) { g.moveTo(x, y - HK); g.lineTo(x + K, y); g.lineTo(x + K * 0.45, y + HK * 0.55); g.lineTo(x - K * 0.55, y - HK * 0.45); g.closePath(); } if (block(u - 1, v)) { g.moveTo(x, y - HK); g.lineTo(x - K, y); g.lineTo(x - K * 0.7, y + HK * 0.3); g.lineTo(x + K * 0.3, y - HK * 0.7); g.closePath(); } g.fill(); }
      for (const [u, v, c, x, y] of L) { if (!ok(cells[c]) || cells[c] === T.SECRET) continue; const f = F[kd(c)], r = h2(u, v, 4); if (f.detail) f.detail(p, r, x + (h2(u, v, 6) - 0.5) * 34, y + (h2(u, v, 7) - 0.5) * 16); }
      for (const l of map.lines) if (l.type === 'rail') this.rail(p, l, X, Y);
      this.chunks.set(id, cv); return cv;
    }
    rail(p, l, X, Y) {
      const { iso } = A; for (let i = 0; i + 1 < l.pts.length; i++) { const a = l.pts[i], b = l.pts[i + 1], du = Math.sign(b[0] - a[0]), dv = Math.sign(b[1] - a[1]), n = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (!n) continue;
        for (let s = 0; s <= n * 2; s++) { const u = a[0] + 0.5 + du * s / 2, v = a[1] + 0.5 + dv * s / 2, q = iso(u, v); if (q[0] < X - 80 || q[0] > X + CHUNK + 80 || q[1] < Y - 60 || q[1] > Y + CHUNK + 60 || !A.isWalk(this.map.cells[Math.floor(v) * this.map.w + Math.floor(u)])) continue; const e = [iso(u - dv * 0.62, v - du * 0.62), iso(u + dv * 0.62, v + du * 0.62)]; p.seg(e, 12).seg(e, 7, '#8a5f3c'); }
        for (const o of [-0.38, 0.38]) { const e = [iso(a[0] + 0.5 + dv * o - du * 0.38, a[1] + 0.5 + du * o - dv * 0.38), iso(b[0] + 0.5 + dv * o + du * 0.38, b[1] + 0.5 + du * o + dv * 0.38)]; p.seg(e, 9).seg(e, 4.5, '#b9c0d2'); } }
    }
    glow(color) { let c = this.glows[color]; if (!c) { c = this.glows[color] = mk(128, 128); const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, hex(color, 0.5)); r.addColorStop(0.45, hex(color, 0.16)); r.addColorStop(1, hex(color, 0)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); } return c; }
    seenAt(c) { return this.fog.seen[c] === 1; }
    toWorld(px, py) { return { x: px / this.zoom + this.cam.x - this.w / 2 / this.zoom, y: (py / this.zoom + this.cam.y - this.h / 2 / this.zoom) / C.Y_SCALE }; }

    // o = { x, y, player: (ctx, sx, sy, scale) => ..., dt, target: {x,y} จุดที่แตะ }
    draw(o) {
      const { map, fog, g, s, set } = this, { w, h, cells } = map, dt = o.dt; this.time += dt; const W = this.cv.width, H = this.cv.height, psx = o.x, psy = o.y * C.Y_SCALE, f = this.cam.set ? 1 - Math.exp(-dt * 9) : 1; this.cam.x += (psx - this.cam.x) * f; this.cam.y += (psy - 30 - this.cam.y) * f; this.cam.set = true;
      const ox = Math.round(W / 2 - this.cam.x * s), oy = Math.round(H / 2 - this.cam.y * s), x0 = -ox / s, y0 = -oy / s, x1 = x0 + W / s, y1 = y0 + H / s; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = set.fog; g.fillRect(0, 0, W, H);
      this.budget = this.chunks.size ? 2 : 99; const CS = Math.round(CHUNK * s); for (let cy = Math.floor(y0 / CHUNK); cy <= Math.floor(y1 / CHUNK); cy++) for (let cx = Math.floor(x0 / CHUNK); cx <= Math.floor(x1 / CHUNK); cx++) { const c = this.chunk(cx, cy); if (c) g.drawImage(c, Math.round(cx * CHUNK * s) + ox, Math.round(cy * CHUNK * s) + oy, CS + 1, CS + 1); }
      // คลื่นและฟองลาวา
      const lo = Math.floor(y0 / HK) - 2, hi = Math.ceil((y1 + 190) / HK), l2 = Math.floor(x0 / K) - 2, h3 = Math.ceil(x1 / K) + 2, list = [], pg = toGrid(o.x, o.y), pk = pg.u + pg.v;
      const same = (u, v, t) => { if (u < 0 || v < 0 || u >= w || v >= h) return true; const e = cells[v * w + u]; return e === t || e === T.WALL || e === T.THICK || (e === T.SECRET && this.fog.shut[v * w + u] === 1); };
      g.setTransform(s, 0, 0, s, ox, oy); const lights = []; const waves = set.liquid;
      for (let a = lo; a <= hi; a++) for (let d = l2; d <= h3; d++) {
        if ((a + d) & 1) continue; const u = (a + d) / 2, v = (a - d) / 2; if (u < 1 || v < 1 || u >= w - 1 || v >= h - 1) continue; const c = v * w + u, t = cells[c]; if (t === T.VOID || isWalk(t) && t !== T.SECRET || !fog.seen[c]) continue; const x = (u - v) * K, y = (a + 1) * HK;
        if (t === T.LIQUID) { const r = h2(u, v, 8); if (r < 0.2) { const q = (this.time * 0.35 + r * 40) % 1, al = Math.sin(q * Math.PI); g.globalAlpha = al * 0.75; g.strokeStyle = waves.light; g.lineWidth = 3; g.beginPath(); if (waves.lava) { g.ellipse(x, y, 5 + q * 13, 2.5 + q * 6.5, 0, 0, 7); } else { g.moveTo(x - 18 + q * 8, y); g.quadraticCurveTo(x - 6 + q * 8, y - 6, x + 6 + q * 8, y); g.quadraticCurveTo(x + 14 + q * 8, y + 4, x + 24 + q * 8, y); } g.stroke(); g.globalAlpha = 1; } if (waves.lava && r < 0.06) lights.push([x, y, 190, 0.55]); continue; }
        if (t === T.BUILDING || t === T.PILLAR) continue; if (t === T.SECRET && !fog.shut[c]) { if (this.fade[c] <= 0.02) continue; }
        list.push({ t: 'cell', c, u, v, x, y, key: a + 1, k: t });
      }
      const seenBins = new Set(); for (let a = lo - 14; a <= hi + 14; a += 4) for (let d = l2 - 14; d <= h3 + 14; d += 4) { const u = (a + d) / 2 >> 3, v = (a - d) / 2 >> 3; if (u < 0 || v < 0) continue; const id = v * 1000 + u; if (seenBins.has(id)) continue; seenBins.add(id); const b = this.bin.get(id); if (!b) continue; for (const e of b) { const m = e.m; if (m && m.dead) continue; if (m) { const q = toGrid(m.x, m.y); e.u = q.u; e.v = q.v; e.key = q.u + q.v; e.cell = Math.floor(q.v) * w + Math.floor(q.u); } if (!e.o && !fog.seen[e.cell]) continue; e.x = (e.u - e.v) * K; e.y = (e.u + e.v) * HK; if (e.x < x0 - 380 || e.x > x1 + 380 || e.y < y0 - 200 || e.y > y1 + 420) continue; if (e.o && !fog.seen[e.cell]) continue; list.push(e); } }
      list.push({ t: 'player', key: pk, x: psx, y: psy }); list.sort((p, q) => (p.floor ? -1e6 : p.key) - (q.floor ? -1e6 : q.key));
      const put = (sp, x, y, a, flip, sx, sy) => { if (a < 0.999) g.globalAlpha = a; if (flip || sx) { g.save(); g.translate(x, y); g.scale((flip ? -1 : 1) * (sx || 1), sy || 1); g.drawImage(sp.img, -sp.ax, -sp.ay, sp.w, sp.h); g.restore(); } else g.drawImage(sp.img, x - sp.ax, y - sp.ay, sp.w, sp.h); if (a < 0.999) g.globalAlpha = 1; };
      const fk = 1 - Math.exp(-dt * 10); this.labels = [];
      for (const e of list) {
        if (e.t === 'player') { if (o.target) { const q = (this.time * 1.6) % 1; g.strokeStyle = `rgba(255,244,200,${1 - q})`; g.lineWidth = 4; g.beginPath(); g.ellipse(o.target.x, o.target.y * 0.5, 12 + q * 22, 6 + q * 11, 0, 0, 7); g.stroke(); } g.fillStyle = 'rgba(25,12,30,.36)'; g.beginPath(); g.ellipse(psx, psy, 27, 12, 0, 0, 7); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); o.player(g, psx * s + ox, psy * s + oy, s); g.setTransform(s, 0, 0, s, ox, oy); continue; }
        if (e.t === 'cell') {
          const { c, u, v, k } = e, shut = k === T.SECRET, tall = k !== T.FENCE, dx = Math.abs(e.x - psx), dy = e.y - psy; const far = Math.max(dx / 150, Math.abs(dy - 48) / (k === T.THICK ? 118 : 96)); let want = tall && e.key > pk + 0.2 && far < 1 ? Math.min(1, C.WALL_FADE + Math.max(0, far - 0.55) * 1.7) : 1; if (shut && !fog.shut[c]) want = 0; const a = this.fade[c] += (want - this.fade[c]) * fk; let name = 'wall', m = 0, n = Math.floor(h2(u, v, 11) * 97);
          if (k === T.FENCE) { name = 'fence'; const fe = (p, q) => { const t = cells[q * w + p]; return t === T.FENCE || t === T.THICK || t === T.BUILDING || t === T.WALL; }; m = (fe(u + 1, v) ? 1 : 0) | (fe(u, v + 1) ? 2 : 0) | (fe(u - 1, v) ? 4 : 0) | (fe(u, v - 1) ? 8 : 0); } else if (k === T.THICK) name = 'thick'; else { if (shut) name = 'secret'; m = (same(u + 1, v, k) ? 1 : 0) | (same(u, v + 1, k) ? 2 : 0) | (same(u - 1, v, k) ? 4 : 0) | (same(u, v - 1, k) ? 8 : 0); }
          const sp = this.sprites.get(name, n, m); if (!sp) continue; if (sp.sway) { g.save(); g.translate(e.x, e.y); g.transform(1, 0, Math.sin(this.time * 1.3 + u * 0.5 + v * 0.3) * 0.022, 1, 0, 0); if (a < 0.999) g.globalAlpha = a; g.drawImage(sp.img, -sp.ax, -sp.ay, sp.w, sp.h); g.restore(); } else put(sp, e.x, e.y, a); if (sp.light) lights.push([e.x, e.y - 60, 170, 0.5, sp.light]); continue;
        }
        if (e.t === 'obj') { const ob = e.o, sp = this.sprites.get(ob.broken ? 'rubble' : ob.type, e.i, ob.size); if (!sp) continue; const inside = Math.abs(psx - e.x) < Math.min(sp.w / 2, ob.size * K + 20) && e.y - psy > 0 && psy > e.y - sp.ay * 0.92; const want = ob.size > 0 && !ob.broken && e.key > pk && inside && sp.ay > 90 ? 0.3 : 1; const a = this.objFade[e.i] += (want - this.objFade[e.i]) * fk; put(sp, e.x, e.y, a); if (sp.light) lights.push([e.x, e.y - sp.ay * 0.5, 260, 0.8, sp.light]); continue; }
        if (e.t === 'spr') { const sp = this.sprites.get(e.name, e.n, 0); if (!sp) continue; const cover = e.tall && e.key > pk && Math.abs(psx - e.x) < 90 && e.y - psy < 200; put(sp, e.x, e.y, cover ? 0.35 : 1, e.flip); if (sp.light) lights.push([e.x, e.y - 40, e.name === 'prop_lamp' ? 300 : 220, 0.9, sp.light, e.n]); continue; }
        const m = e.m, sp = this.mobs.get(m.name, m.kind); if (!sp) continue; const t = this.time, bob = Math.sin(t * 2.6 + e.ph), fly = sp.fly ? sp.fly + Math.sin(t * 2 + e.ph) * 6 : 0, near = Math.abs(o.x - m.x) + Math.abs(o.y - m.y) < 600, face = near ? (o.x > m.x ? 1 : -1) : e.face, big = m.kind !== 'normal';
        if (big) { const c = { elite: '#7dc4ff', miniboss: '#ffb03c', boss: '#ff5a5a' }[m.kind]; g.strokeStyle = hex(c, 0.9); g.lineWidth = 4; g.fillStyle = hex(c, 0.2); g.beginPath(); g.ellipse(e.x, e.y, sp.r * 1.25, sp.r * 0.62, 0, 0, 7); g.fill(); g.stroke(); const vr = map.mechanics.visionRadius; if (!vr || (m.x - o.x) ** 2 + (m.y - o.y) ** 2 < vr * vr) this.labels.push([e.x, e.y - sp.top - fly - 16, m.name, c]); }
        g.fillStyle = 'rgba(25,12,30,.32)'; g.beginPath(); g.ellipse(e.x, e.y, sp.r, sp.r * 0.42, 0, 0, 7); g.fill(); put(sp, e.x, e.y - fly, sp.alpha, face < 0, 1 - bob * 0.022, 1 + bob * 0.03); if (sp.glow) lights.push([e.x, e.y - 24, big ? 190 : 90, 0.45, sp.glow, 0, big ? 0.5 : 0.22]);
      }
      // แสงโคม
      g.globalCompositeOperation = 'lighter'; for (const l of lights) if (l[4]) { const fl = 1 + Math.sin(this.time * 7 + (l[5] || l[0])) * 0.05, r = l[2] * 0.62 * fl; g.globalAlpha = l[6] || (set.dark ? 0.75 : 0.32); g.drawImage(this.glow(l[4]), l[0] - r, l[1] - r * 0.8, r * 2, r * 1.6); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      if (set.tint) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = set.tint; g.fillRect(0, 0, W, H); }
      this.shade(o, lights, ox, oy); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(this.dark, 0, 0, W, H);
      g.textAlign = 'center'; g.font = `600 ${Math.round(17 * s)}px Mitr, "Noto Sans Thai", sans-serif`; g.lineJoin = 'round'; for (const [x, y, t, c] of this.labels) { const X = x * s + ox, Y = y * s + oy; g.lineWidth = 5 * s; g.strokeStyle = 'rgba(24,12,26,.92)'; g.strokeText(t, X, Y); g.fillStyle = c; g.fillText(t, X, Y); }
    }
    // แผ่นมืด: แสงรอบตัว + หมอกดัน 4 + ส่วนที่ยังไม่สำรวจ วาดที่ความละเอียด 1/4 แล้วขยาย
    shade(o, lights, ox, oy) {
      const { map, fog, set, s } = this, g = this.dg, w = this.dark.width, h = this.dark.height, q = s / 4, px = (o.x * s + ox) / 4, py = (o.y * 0.5 * s + oy) / 4 - 30 * q; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
      const R = C.LIGHT_RADIUS * q; if (set.dark) { g.fillStyle = `rgba(${set.darkC},${set.dark})`; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; const hole = (x, y, r, a) => { g.save(); g.translate(x, y); g.scale(1, 0.62); const e = g.createRadialGradient(0, 0, 0, 0, 0, r); e.addColorStop(0, `rgba(0,0,0,${a})`); e.addColorStop(0.42, `rgba(0,0,0,${a * 0.86})`); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }; hole(px, py, R, 1); for (const l of lights) hole((l[0] * s + ox) / 4, (l[1] * s + oy) / 4, l[2] * q, l[3]); g.globalCompositeOperation = 'source-over'; }
      else { const e = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.max(w, h) * 0.72); e.addColorStop(0, 'rgba(30,18,20,0)'); e.addColorStop(1, 'rgba(30,18,20,.38)'); g.fillStyle = e; g.fillRect(0, 0, w, h); }
      const V = map.mechanics.visionRadius || (set.mist && set.mist.radius); if (V) { const col = set.mist ? set.mist.color : '214,220,235', a = map.mechanics.visionRadius ? 0.97 : set.mist.alpha, r = V * q; g.save(); g.translate(px, py + 30 * q); g.scale(1, 0.5); const e = g.createRadialGradient(0, 0, r * 0.6, 0, 0, r); e.addColorStop(0, `rgba(${col},0)`); e.addColorStop(1, `rgba(${col},${a})`); g.fillStyle = e; g.fillRect(-w * 3, -h * 6, w * 6, h * 12); g.restore(); }
      // หมอก: ช่องละพิกเซล ยืดด้วยเมทริกซ์ไอโซ ขอบจึงนุ่มเอง
      const { fogA, fogImg } = this, mw = map.w, n = fogA.length; if (this.fogV !== fog.version) { this.fogV = fog.version; this.fogBusy = true; const S = fog.seen, B = this.fogT || (this.fogT = new Uint8Array(n)); if (B.length !== n) this.fogT = new Uint8Array(n); const t = this.fogT; for (let c = 0; c < n; c++) { let on = S[c]; if (!on) for (const d of [mw + 1, 2 * mw + 2]) { const e = c + d; if (e < n && S[e] && !isWalk(map.cells[e]) && map.cells[e] !== T.LIQUID && map.cells[e] !== T.FENCE) on = 1; } const u = c % mw, v = (c / mw) | 0, rim = Math.min(u, v, mw - 1 - u, map.h - 1 - v); t[c] = on ? (rim < 4 ? 255 * (1 - rim / 4) : 0) : 255; } }
      if (this.fogBusy) { let busy = false; const k = o.dt * 700; for (let c = 0; c < n; c++) { const t = this.fogT[c]; if (fogA[c] > t) { fogA[c] = Math.max(t, fogA[c] - k); fogImg.data[c * 4 + 3] = fogA[c]; busy = true; } } this.fogBusy = busy; this.fogG.putImageData(fogImg, 0, 0); }
      g.imageSmoothingEnabled = true; g.setTransform(K * q, HK * q, -K * q, HK * q, ox / 4, oy / 4); g.drawImage(this.fogCv, 0, 0); g.beginPath(); g.rect(-400, -400, mw + 800, map.h + 800); g.rect(0.5, 0.5, mw - 1, map.h - 1); g.fillStyle = set.fog; g.fill('evenodd'); g.setTransform(1, 0, 0, 1, 0, 0);
    }
  }
  A.MapRenderer = MapRenderer;
})(typeof self !== 'undefined' ? self : this);
