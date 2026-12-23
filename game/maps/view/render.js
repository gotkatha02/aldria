// view/render.js — วาดแมพมุมเฉียงลง canvas 2D
//   แผ่นพื้น 512 px ที่อบไว้ → วงบนพื้น (ground) → กำแพง ตัวละคร กับของ เรียงหน้าหลัง → แสง → แผ่นมืดกับหมอก → ป้าย
//   เครื่องเร็ว (live): วาดกำแพงสดทุกเฟรม ใบไม้ไหวได้
//   เครื่องช้า: กำแพงกับของนิ่งอบรวมในแผ่น แล้ววาดซ้ำเฉพาะส่วนที่บังตัวละคร กับกรอบเล็กรอบกำแพงที่จาง   ตัววาดเลือกระดับเองจากเวลาต่อเฟรม
(function (root) {
  const A = root.AldriaMaps, { CONFIG: C, T, K, isWalk, isLow, toGrid } = A, HK = K / 2, CHUNK = 512, TALL = 230, REACH = 6;
  const h2 = (u, v, s) => { let h = Math.imul(u * 374761393 + v * 668265263 + s * 982451653, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
  const hex = (s, a) => { const n = parseInt(s.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const byKey = (p, q) => (p.floor ? p.key - 1e6 : p.key) - (q.floor ? q.key - 1e6 : q.key), hit = (e, V) => e.x - e.l < V.x1 && e.x + e.r > V.x0 && e.y - e.up < V.y1 && e.y + e.dn > V.y0;
  // กรอบของมอนที่เกมวาดเอง: [ข้าง, บน, ล่าง] พิกเซลโลก พอดีท่าโจมตีที่กว้างสุดของ 42 ตัวใน game/mobs   กำหนดเองรายตัวได้ที่ m.box
  const ROOM = A.ROOM = { normal: [205, 215, 100], elite: [205, 235, 80], miniboss: [290, 410, 110], boss: [520, 760, 240] };
  const SPOT_ART = { dungeon: 'gate' };      // จุดในเมืองที่มีภาพของตัวเอง ที่เหลือภาพคือสิ่งก่อสร้างกับคน

  class MapRenderer {
    constructor(canvas) { this.cv = canvas; this.g = canvas.getContext('2d', { alpha: false }); this.pen = new A.Pen(this.g); this.dark = mk(1, 1); this.dg = this.dark.getContext('2d'); this.time = 0; this.cam = { x: 0, y: 0 }; this.glows = {}; this.marks = new Map(); this.dpr = 1; this.zoom = 1; this.quality = 1; this.auto = true; this.win = { t: 0, n: 0 }; this.trial = null; this.good = this.miss = 0; this.deny = {}; this.ok = []; this.last = this.real = this.rest = 0; }

    // ---------- ขนาดจอและระดับภาพ ----------
    // ระดับ 0 = สดทั้งจอ, 1 = แผ่นอบ (เริ่มที่นี่), 2 ขึ้นไป = แผ่นอบและลดความละเอียด
    levels() { const b = Math.min(this.pr || 1, this.w * this.h > 1.2e6 ? 1.5 : 2), L = [[b, true], [b, false]]; for (const d of [b * 0.75, Math.min(1, b * 0.6), 0.8, 0.65]) if (d < L[L.length - 1][0] - 0.05) L.push([d, false]); return L; }
    resize(w, h, dpr) {
      this.w = w; this.h = h; this.pr = dpr; const L = this.levels(), q = Math.min(this.quality, L.length - 1), [d, live] = L[q], boss = this.map && this.map.floor === 'boss' ? C.BOSS_ZOOM : 1, zoom = Math.max(0.42, Math.min(1.5, Math.max(Math.min(w, h) / C.VIEW_MIN, Math.max(w, h) / C.VIEW_MAX) * boss));
      this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); this.dark.width = Math.ceil(this.cv.width / 4); this.dark.height = Math.ceil(this.cv.height / 4); this.dpr = d;
      const s = Math.max(1, Math.round(zoom * d * CHUNK)) / CHUNK, same = s === this.s && live === this.live; if (s !== this.s) { this.mobs = new A.Mobs(s, this.mobs); this.marks.clear(); } this.s = s; this.zoom = s / d; this.live = live; if (!same && this.map) this.reset(true);      // ปัดให้แผ่นพื้นลงพิกเซลพอดี ภาพจึงคมและไม่มีรอยต่อ
    }
    // เลือกระดับเอง ดูเวลาเฉลี่ยต่อเฟรมทุก 0.8 วิ (ไม่นับเฟรมที่อบแผ่น)
    //   ลด: ละเอียดเกินจอ (มากกว่า 1) แล้วช้ากว่า 45 fps ลดเลย   เหลือเท่าจอแล้วช้ากว่า 37 fps ภาพจะเริ่มเบลอ จึงแค่ลอง ถ้าเร็วขึ้นไม่ถึง 12% กลับที่เดิมและจำไว้ใน deny
    //   เพิ่ม: นิ่งมา 6 วิ (ช้าอยู่รอ 11 วิ) กลับไประดับที่เคยไหว (ok) หรือลองเพิ่มหนึ่งระดับ สะดุดชั่วคราวจึงไม่ทำให้เบลอค้าง   ไม่ไหวแล้วรอนานขึ้น 4 เท่า ไหวไม่ถึง 16 วิรอนานขึ้น 2 เท่า (miss) ภาพจึงไม่สลับไปมา
    pace(dt) {
      if (!this.auto || !this.w) return; if (this.baked) { this.baked = 0; return; } const W = this.win; W.t += Math.min(dt, 0.1); W.n++; if (W.t < 0.8 || W.n < 8) return;
      const ms = W.t / W.n, q = this.quality, L = this.levels(), T = this.trial, { deny, ok } = this, max = L[q][0] > 1 ? 0.022 : 0.027; this.win = { t: 0, n: 0 }; this.trial = null; ok[q] = ms <= max;
      if (T && T.from < q && !T.keep && ms > T.ms * 0.88) { deny[q] = T.ms; return this.setQuality(T.from); }
      if (T && T.from > q && ms > max * 0.86 && ms > T.ms * 1.12) { ok[q] = false; this.miss += 2; this.rose = false; return this.setQuality(T.from); } if (T && T.from > q && ms > max) deny[T.from] = ms;
      this.good += ms < 0.026 ? 2 : 1; let to = q; if (ms > max) { to = Math.min(L.length - 1, q + 1); if (ms > 0.055) while (to + 1 < L.length && L[to + 1][0] >= 1) to++; if (ms < deny[to] * 1.25) to = q; }
      if (to === q && q && this.good > 14 * 2 ** this.miss) { to = ok.indexOf(true); if (to < 0 || to >= q) to = q - 1; } if (to === q) return;
      if (to > q) { if (this.rose && this.good < 40) this.miss++; ok[q] = this.good > 4; } this.rose = to < q; this.trial = { from: q, ms, keep: to > q && L[to][0] >= 1 }; this.setQuality(to);
    }
    setQuality(q) { this.quality = Math.max(0, q); this.win = { t: 0, n: 0 }; this.good = 0; if (this.w) this.resize(this.w, this.h, this.pr); }
    // keep = แค่เปลี่ยนขนาดหรือระดับภาพ: เก็บของเดิมไว้ย่อขยายใช้ต่อ เปลี่ยนแล้วจึงไม่ค้าง
    reset(keep) {
      const S = keep && this.sprites && this.sprites.scale ? this.sprites : null, k = S ? this.s / S.scale : 0; this.fill = true; this.cellSp = []; this.cellSo = []; if (k === 1) return;
      this.old = k ? { k, chunks: this.chunks, floors: this.floors } : null; this.sprites = new A.Sprites(this.map.dungeon, this.s, S); this.chunks = new Map(); this.floors = new Map(); this.gone = new Set();
    }
    // ห้องลับเปิดหรือเสาพัง = ของนิ่งเปลี่ยน อบใหม่เฉพาะแผ่นรอบจุดนั้น
    changed() {
      const { map, gone } = this, far = (u, v) => { const x = (u - v) * K, y = (u + v) * HK; for (const M of [this.chunks, this.old ? this.old.chunks : this.chunks]) for (const [id, c] of M) if (c.x0 < x + 260 && c.x0 + CHUNK > x - 260 && c.y0 < y + 120 && c.y0 + CHUNK > y - 420) M.delete(id); this.cellSp = []; this.cellSo = []; this.fill = true; };
      for (const r of map.secrets) if (r.open && !gone.has(r)) { gone.add(r); for (const c of r.door) far(c % map.w + 0.5, Math.floor(c / map.w) + 0.5); } for (const o of map.objects) if (o.broken && !gone.has(o)) { gone.add(o); far(o.u + o.size / 2, o.v + o.size / 2); }
    }

    setMap(map, fog) {
      this.map = map; this.fog = fog; this.set = A.lookSet ? A.lookSet(A.ART[map.dungeon], map.look || []) : A.ART[map.dungeon]; if (map.mood) this.set = Object.assign({}, this.set, map.mood, map.mood.sky && root.AldriaWorld ? { weather: root.AldriaWorld.sky(map.mood.sky) } : null); if (this.w) this.resize(this.w, this.h, this.pr); this.reset(); const { w, h, cells } = map, n = w * h; this.fade = new Float32Array(n).fill(1); this.objFade = map.objects.map(() => 1); this.fading = new Set(); this.ents = new Map();
      this.fogCv = mk(w, h); this.fogG = this.fogCv.getContext('2d'); this.fogImg = this.fogG.createImageData(w, h); this.fogA = new Float32Array(n).fill(255); this.fogV = -1; this.fogBusy = true; const c = parseInt(this.set.fog.slice(1), 16); for (let i = 0; i < n; i++) { const d = this.fogImg.data; d[i * 4] = c >> 16; d[i * 4 + 1] = c >> 8 & 255; d[i * 4 + 2] = c & 255; d[i * 4 + 3] = 255; }
      // ของนิ่งลงถังตามช่องเพื่อค้นเร็ว   จุด คน และมอนเปลี่ยนได้ตลอด จึงวาดสด
      this.bin = new Map(); const put = e => { e.cell = Math.min(h - 1, Math.floor(e.v)) * w + Math.min(w - 1, Math.floor(e.u)); e.key = e.u + e.v; e.x = (e.u - e.v) * K; e.y = (e.u + e.v) * HK; const k = (Math.floor(e.v) >> 3) * 1000 + (Math.floor(e.u) >> 3); if (!this.bin.has(k)) this.bin.set(k, []); this.bin.get(k).push(e); };
      map.objects.forEach((o, i) => put({ t: 'obj', o, i, u: o.u + o.size / 2, v: o.v + o.size / 2 })); for (const p of map.props) put({ t: 'spr', name: map.world ? p.k : p.look ? 'look_' + p.look + (p.big ? '_big' : '') : 'prop_' + p.k, n: p.n, flip: p.flip === undefined ? !!(p.n % 2) : p.flip, u: p.u, v: p.v, lamp: p.k === 'lamp', tall: p.tall });
      // ของชิ้นใหญ่ในโลกเปิด (ต้นไม้ยักษ์ ปราสาท) ต้องค้นไกลขึ้น
      { let a = 0, b = 0; if (map.world) for (const k in this.set.sprites) { const q = this.set.sprites[k].box; if (q) { a = Math.max(a, -q[1] - 420); b = Math.max(b, Math.max(-q[0], q[2]) - 380); } } this.farUp = Math.max(0, a); this.farX = Math.max(0, b); } for (const e of map.exits) put({ t: 'spr', name: 'exit', n: 0, u: e.u, v: e.v });
      if (!map.world) put({ t: 'spr', name: 'spawn', n: 0, floor: true, u: map.spawn.u, v: map.spawn.v }); for (const b of (map.mechanics.bells || [])) put({ t: 'spr', name: 'bell', n: 0, tall: true, u: b.u, v: b.v });
      // ช่องที่มีกำแพงอยู่ด้านหน้าใกล้พอจะบังตัวละคร
      this.occ = new Uint8Array(n); for (let c = 0; c < n; c++) { const t = cells[c]; if (t !== T.WALL && t !== T.THICK && t !== T.FENCE && t !== T.SECRET) continue; const u = c % w, v = (c / w) | 0; for (let j = 0; j <= REACH; j++) for (let i = 0; i <= REACH; i++) if (Math.abs(i - j) <= 3 && u >= i && v >= j) this.occ[(v - j) * w + u - i] = 1; }
      this.cam.set = false; this.win = { t: 0, n: 0 }; this.trial = null; this.deny = {}; this.ok = []; this.miss >>= 1;
    }

    // ---------- ของนิ่ง ----------
    cellSprite(c, u, v, solid) {
      const memo = solid ? this.cellSo : this.cellSp; if (memo[c] !== undefined) return memo[c]; const { cells, w, h } = this.map, k = cells[c], n = Math.floor(h2(u, v, 11) * 97), at = (p, q) => p < 0 || q < 0 || p >= w || q >= h ? -1 : cells[q * w + p]; let name = 'wall', m = 0;
      const same = (p, q) => { const t = at(p, q); return t < 0 || t === k || t === T.WALL || t === T.THICK || (t === T.SECRET && this.fog.shut[q * w + p] === 1); }, fe = (p, q) => { const t = at(p, q); return t === T.FENCE || t === T.THICK || t === T.BUILDING || t === T.WALL; }, mask = f => (f(u + 1, v) ? 1 : 0) | (f(u, v + 1) ? 2 : 0) | (f(u - 1, v) ? 4 : 0) | (f(u, v - 1) ? 8 : 0);
      if (k === T.FENCE) { name = 'fence'; m = mask(fe); } else if (k === T.THICK) name = 'thick'; else { if (k === T.SECRET) name = 'secret'; m = mask(same); }
      return memo[c] = this.sprites.get(name, n, m, solid);
    }
    binSprite(e, solid) { const o = e.o; return o ? this.sprites.get(o.broken ? 'rubble' : o.type, o.n === undefined ? e.i : o.n, o.size, solid) : this.sprites.get(e.name, e.n, 0, solid); }
    fit(e, sp) { e.l = e.flip ? sp.r : sp.l; e.r = e.flip ? sp.l : sp.r; e.up = sp.up; e.dn = sp.dn; return e; }
    // ของนิ่งทุกชิ้นที่แตะกรอบ V   all = ไม่สนหมอก: แผ่นอบ (bake) กับกรอบที่วาดสดทับแผ่นต้องได้กำแพงชุดเดียวกัน ไม่อย่างนั้นเห็นรอยต่อ
    statics(V, all, bake) {
      const { w, h, cells } = this.map, { seen, shut } = this.fog, L = []; const lo = Math.floor(V.y0 / HK) - 2, hi = Math.ceil((V.y1 + TALL) / HK), l2 = Math.floor((V.x0 - 80) / K), h3 = Math.ceil((V.x1 + 80) / K);
      for (let a = lo; a <= hi; a++) for (let d = l2; d <= h3; d++) {
        if ((a + d) & 1) continue; const u = (a + d) / 2, v = (a - d) / 2; if (u < 1 || v < 1 || u >= w - 1 || v >= h - 1) continue; const c = v * w + u, t = cells[c]; if (t !== T.WALL && t !== T.THICK && t !== T.FENCE && t !== T.SECRET) continue; if (!all && !seen[c]) continue; if (t === T.SECRET && !shut[c] && (bake || this.fade[c] <= 0.02)) continue;
        const sp = this.cellSprite(c, u, v); if (!sp) continue; const e = this.fit({ t: 'cell', c, u, v, x: (u - v) * K, y: (a + 1) * HK, key: a + 1, sp }, sp); if (hit(e, V)) L.push(e);
      }
      return this.binned(V, L, all);
    }
    binned(V, L, all) {
      const up = this.farUp || 0, far = this.farX || 0, done = new Set(), lo = Math.floor(V.y0 / HK) - 14, hi = Math.ceil((V.y1 + 420 + up) / HK) + 4, l2 = Math.floor((V.x0 - 380 - far) / K) - 2, h3 = Math.ceil((V.x1 + 380 + far) / K) + 2;
      for (let a = lo; a <= hi; a += 4) for (let d = l2; d <= h3; d += 4) { const u = (a + d) / 2 >> 3, v = (a - d) / 2 >> 3, id = v * 1000 + u; if (u < 0 || v < 0 || done.has(id)) continue; done.add(id); for (const e of this.bin.get(id) || []) { if (!all && !this.fog.seen[e.cell]) continue; const sp = this.binSprite(e); if (!sp) continue; e.sp = sp; this.fit(e, sp); if (hit(e, V)) L.push(e); } }
      return L;
    }

    // ---------- แผ่นพื้น ----------
    // full = รวมของนิ่ง (พื้นเปล่า + ของนิ่ง)   คืน null ถ้าเฟรมนี้อบครบโควตาแล้ว
    have(name, id) { const c = this[name].get(id), o = !c && this.old && this.old[name].get(id); if (!o) return c; const S = Math.round(CHUNK * this.s), fit = im => { const cv = mk(S, S); cv.getContext('2d').drawImage(im, 0, 0, S, S); return cv; }; return this.store(name, id, Object.assign({}, o, { cv: fit(o.cv), top: o.top && fit(o.top), soft: this.old.k > 1 })); }
    // เกินจำนวนแล้วทิ้งแผ่นที่ไกลจอที่สุด
    store(name, id, c) { const M = this[name], cap = name === 'chunks' || this.live ? this.cap : 12, far = c => Math.max(Math.abs(c.x0 + CHUNK / 2 - this.cam.x), Math.abs(c.y0 + CHUNK / 2 - this.cam.y)); M.set(id, c); this.baked = 1; while (M.size > cap) { let w = null, d = -1; for (const [k, q] of M) if (k !== id && far(q) > d) { d = far(q); w = k; } M.delete(w); } return c; }
    plate(cx, cy, full) { const name = full ? 'chunks' : 'floors', id = cx + ',' + cy; return this.have(name, id) || (this.budget-- <= 0 ? null : this.make(name, id, cx, cy)); }
    make(name, id, cx, cy) { return this.store(name, id, name === 'floors' ? this.floor(cx, cy) : this.furnish(this.have('floors', id) || this.make('floors', id, cx, cy), cx, cy)); }
    // แผ่นรวมของนิ่ง   top = เฉพาะของนิ่ง สีเดียวกับในแผ่น ใช้ทับวงเตือนและของแบนบนพื้นกลับ
    furnish(f, cx, cy) {
      const { s } = this, S = f.cv.width, cv = mk(S, S), g = cv.getContext('2d', { alpha: false }), c = Object.assign({}, f, { cv, top: null }), V = { x0: cx * CHUNK, y0: cy * CHUNK, x1: (cx + 1) * CHUNK, y1: (cy + 1) * CHUNK }, ox = -cx * CHUNK * s, oy = -cy * CHUNK * s, L = this.statics(V, true, true).sort(byKey); let t = null; g.drawImage(f.cv, 0, 0);
      if (L.length) { c.top = mk(S, S); t = c.top.getContext('2d'); for (const e of L) this.stick(t, e.sp, e, ox, oy); g.drawImage(c.top, 0, 0); }
      g.setTransform(s, 0, 0, s, ox, oy); this.shine(g, c.lamps, 1); if (this.set.tint) { g.fillStyle = this.set.tint; g.fillRect(V.x0, V.y0, CHUNK, CHUNK); } if (t) { t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-atop'; t.drawImage(cv, 0, 0); }
      if (this.map.world) c.waves = c.waves.filter(q => !L.some(e => !e.floor && q[0] + 26 > e.x - e.l && q[0] - 20 < e.x + e.r && q[1] > e.y - e.up && q[1] - 8 < e.y + e.dn));      // คลื่นไม่ลอยทับต้นไม้และตึก
      c.waves = c.waves.filter(q => ![[1, 1], [2, 2], [1, 2], [2, 1]].some(([a, b]) => { const t = this.map.cells[(q[4] + b) * this.map.w + q[3] + a]; return t === T.WALL || t === T.THICK; })); return c;      // คลื่นใต้กำแพงไม่ต้องวาด
    }
    floor(cx, cy) {
      if (this.set.paint) return this.set.paint(this, cx, cy);      // โลกเปิด: พื้นวาดจากเส้นโค้ง (game/world/view/ground.js)
      const { map, set, s } = this, { w, h, cells, kind } = map, S = Math.round(CHUNK * s), cv = mk(S, S), g = cv.getContext('2d', { alpha: false }), X = cx * CHUNK, Y = cy * CHUNK, p = new A.Pen(g), out = { cv, x0: X, y0: Y, lights: [], waves: [] }; g.fillStyle = set.fog; g.fillRect(0, 0, S, S); g.scale(s, s); g.translate(-X, -Y);
      const L = [], lo = Math.floor((Y - 70) / HK), hi = Math.ceil((Y + CHUNK + 60) / HK), l2 = Math.floor((X - 80) / K), h3 = Math.ceil((X + CHUNK + 80) / K);
      for (let a = lo; a <= hi; a++) for (let d = l2; d <= h3; d++) { if ((a + d) & 1) continue; const u = (a + d) / 2, v = (a - d) / 2; if (u >= 0 && v >= 0 && u < w && v < h) L.push([u, v, v * w + u, (u - v) * K, (u + v + 1) * HK]); }
      const dia = (x, y, e) => { g.beginPath(); g.moveTo(x, y - HK - e); g.lineTo(x + K + e * 2, y); g.lineTo(x, y + HK + e); g.lineTo(x - K - e * 2, y); g.closePath(); }, ok = t => isWalk(t) || (map.safe && t === T.PILLAR), liq = set.liquid, inb = (u, v) => u >= 0 && v >= 0 && u < w && v < h;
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
      if (F[0].blotch) for (const [u, v, c, x, y] of L) if ((ok(cells[c]) || cells[c] === T.FENCE) && (F[kd(c)] === F[0] || F[kd(c)].organic)) { const r = h2(u, v, 2); if (r < 0.13 && isF(u - 1, v) && isF(u + 1, v) && isF(u, v - 1) && isF(u, v + 1)) p.ell(x, y, 26 + r * 160, 11 + r * 60, F[0].blotch[r < 0.065 ? 0 : 1], 0); }
      const skin = (f, Q) => { for (const [u, v, c, x, y] of Q) { if (f.under) { g.save(); g.translate(x, y); dia(0, 0, 0.6); g.clip(); f.under(p); g.restore(); } if (f.tile) { dia(x, y, 0); g.lineWidth = 2; g.strokeStyle = f.line; g.stroke(); } } };
      F.forEach((f, k) => { const Q = L.filter(q => ok(cells[q[2]]) && kd(q[2]) === k); if (!Q.length) return; if (f.organic) { for (const q of Q) p.ell(q[3], q[4], 53, 26.5, f.line, 0); for (const q of Q) p.ell(q[3], q[4], 48.5, 24, f.fill, 0); } skin(f, Q); });
      // เส้นขอบระหว่างกระเบื้องต่างชนิด และขอบพื้นกับน้ำหรือความว่าง
      for (const [u, v, c, x, y] of L) { if (!ok(cells[c])) continue; const f = F[kd(c)]; for (const [a, b, p0, p1] of [[u + 1, v, [x + K, y], [x, y + HK]], [u, v + 1, [x - K, y], [x, y + HK]], [u - 1, v, [x - K, y], [x, y - HK]], [u, v - 1, [x + K, y], [x, y - HK]]]) { if (!inb(a, b)) continue; const e = b * w + a, t = cells[e]; if (t === T.LIQUID) { if (!f.organic) p.seg([p0, p1], 4); } else if (f.tile && ok(t) && kind[e] !== kind[c] && F[kd(e)].tile && kind[c] > kind[e]) p.seg([p0, p1], 3.5, f.edge || A.LINE); } }
      // เงากำแพง
      const block = (u, v) => { const t = inb(u, v) ? cells[v * w + u] : 0; return t === T.WALL || t === T.BUILDING || t === T.THICK || t === T.SECRET; }; g.fillStyle = set.shade; for (const [u, v, c, x, y] of L) { if (!isF(u, v) || cells[c] === T.SECRET) continue; g.beginPath(); if (block(u, v - 1)) { g.moveTo(x, y - HK); g.lineTo(x + K, y); g.lineTo(x + K * 0.45, y + HK * 0.55); g.lineTo(x - K * 0.55, y - HK * 0.45); g.closePath(); } if (block(u - 1, v)) { g.moveTo(x, y - HK); g.lineTo(x - K, y); g.lineTo(x - K * 0.7, y + HK * 0.3); g.lineTo(x + K * 0.3, y - HK * 0.7); g.closePath(); } g.fill(); }
      for (const [u, v, c, x, y] of L) { if (!ok(cells[c]) || cells[c] === T.SECRET) continue; const f = F[kd(c)], r = h2(u, v, 4); if (f.detail) f.detail(p, r, x + (h2(u, v, 6) - 0.5) * 34, y + (h2(u, v, 7) - 0.5) * 16); }
      if (set.decal) for (const [u, v, c, x, y] of L) if (cells[c] === T.FLOOR) set.decal(p, A.hash(u, v, 12) / 4294967296, x + (A.hash(u, v, 13) / 4294967296 - 0.5) * 34, y + (A.hash(u, v, 14) / 4294967296 - 0.5) * 16);      // รอยบนพื้นตาม look
      for (const l of map.lines) if (l.type === 'rail') this.rail(p, l, X, Y);
      // จุดที่ขยับหรือมีแสง เก็บไว้ใช้ทุกเฟรม
      for (const [u, v, c, x, y] of L) if (cells[c] === T.LIQUID && x >= X && x < X + CHUNK && y >= Y && y < Y + CHUNK) { const r = h2(u, v, 8); if (r < 0.2) out.waves.push([x, y, r, u, v]); if (liq.lava && r < 0.06) out.lights.push([x, y, 190, 0.55]); }
      out.lamps = this.binned({ x0: X - 200, y0: Y - 160, x1: X + CHUNK + 200, y1: Y + CHUNK + 160 }, [], true).filter(e => e.sp.light).map(e => e.o ? [e.x, e.y - e.sp.ay * 0.5, 260, 0.8, e.sp.light, 0] : [e.x, e.y - 40, e.lamp ? 300 : 220, 0.9, e.sp.light, e.n]);      // รวมโคมนอกแผ่นที่แสงล้ำเข้ามา
      for (const l of out.lamps) if (l[0] >= X && l[0] < X + CHUNK && l[1] >= Y && l[1] < Y + CHUNK) out.lights.push(l); return out;
    }
    rail(p, l, X, Y) {
      const { iso } = A; for (let i = 0; i + 1 < l.pts.length; i++) { const a = l.pts[i], b = l.pts[i + 1], du = Math.sign(b[0] - a[0]), dv = Math.sign(b[1] - a[1]), n = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (!n) continue;
        for (let s = 0; s <= n * 2; s++) { const u = a[0] + 0.5 + du * s / 2, v = a[1] + 0.5 + dv * s / 2, q = iso(u, v); if (q[0] < X - 80 || q[0] > X + CHUNK + 80 || q[1] < Y - 60 || q[1] > Y + CHUNK + 60 || !A.isWalk(this.map.cells[Math.floor(v) * this.map.w + Math.floor(u)])) continue; const e = [iso(u - dv * 0.62, v - du * 0.62), iso(u + dv * 0.62, v + du * 0.62)]; p.seg(e, 12).seg(e, 7, '#8a5f3c'); }
        for (const o of [-0.38, 0.38]) { const e = [iso(a[0] + 0.5 + dv * o - du * 0.38, a[1] + 0.5 + du * o - dv * 0.38), iso(b[0] + 0.5 + dv * o + du * 0.38, b[1] + 0.5 + du * o + dv * 0.38)]; p.seg(e, 9).seg(e, 4.5, '#b9c0d2'); } }
    }

    // ---------- ชิ้นภาพ ----------
    // วางของนิ่งแบบพิกเซลต่อพิกเซล   ox oy = จุดศูนย์ของโลกบน canvas นั้น
    stick(g, sp, e, ox, oy, a) { const X = Math.round(e.x * this.s) + ox, Y = Math.round(e.y * this.s) + oy - sp.Y; if (a !== undefined && a < 0.999) g.globalAlpha = a; if (e.flip) { g.setTransform(-1, 0, 0, 1, X, 0); g.drawImage(sp.img, -sp.X, Y); g.setTransform(1, 0, 0, 1, 0, 0); } else g.drawImage(sp.img, X - sp.X, Y); if (g.globalAlpha !== 1) g.globalAlpha = 1; }
    once(id, make) { let c = this.marks.get(id); if (!c) this.marks.set(id, c = make()); return c; }
    glow(color) { return this.glows[color] || (this.glows[color] = (() => { const c = mk(128, 128), g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, hex(color, 0.5)); r.addColorStop(0.45, hex(color, 0.16)); r.addColorStop(1, hex(color, 0)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; })()); }
    shadow(r) { r = Math.max(4, Math.round(r / 3) * 3); return this.once('sh' + r, () => A.bake(this.s, [-r, -r * 0.42, r, r * 0.42], g => { g.fillStyle = 'rgba(25,12,30,.34)'; g.beginPath(); g.ellipse(0, 0, r, r * 0.42, 0, 0, 7); g.fill(); })); }
    label(text, color, size) { return this.once('t' + size + color + text, () => { const f = `600 ${size}px Mitr, "Noto Sans Thai", sans-serif`, m = this.dg; m.font = f; const w = m.measureText(text).width / 2 + 8; return A.bake(this.s, [-w, -size * 1.5, w, size * 0.7], g => { g.font = f; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = 'rgba(24,12,26,.92)'; g.strokeText(text, 0, 0); g.fillStyle = color; g.fillText(text, 0, 0); }); }); }
    toWorld(px, py) { return { x: px / this.zoom + this.cam.x - this.w / 2 / this.zoom, y: (py / this.zoom + this.cam.y - this.h / 2 / this.zoom) / C.Y_SCALE }; }
    // ใช้พิกัดโลกชั่วคราวเพื่อวาดเส้นหรือวง
    world(fn) { const { g, s } = this; g.setTransform(s, 0, 0, s, this.ox, this.oy); fn(g, this.pen); g.setTransform(1, 0, 0, 1, 0, 0); }

    // ---------- ตัวที่ขยับ: มอน คน จุด ของในเหตุการณ์ ผู้เล่น และของที่เกมส่งมา ----------
    entity(key, make) { let e = this.ents.get(key); if (!e) this.ents.set(key, e = make()); return e; }
    at(e, x, y) { const g = toGrid(x, y), w = this.map.w; e.u = g.u; e.v = g.v; e.key = g.u + g.v; e.x = x; e.y = y * C.Y_SCALE; e.cell = Math.floor(g.v) * w + Math.floor(g.u); return e; }
    collect(o) {
      const { map, view: V } = this, { seen } = this.fog, L = [], add = (e, see) => { if (hit(e, V) && (see || seen[e.cell])) L.push(e); };
      for (const m of map.monsters) { if (m.dead) { if (this.ents.has(m)) this.ents.delete(m); continue; } if (Math.abs(m.x - o.x) > 1500 || Math.abs(m.y - o.y) > 2400) continue; const sp = this.mobs.info(m.name, m.kind), e = this.entity(m, () => ({ t: 'mob', m, ph: (m.id * 0.37) % 6.28, face: h2(m.group, m.id, 5) < 0.5 ? -1 : 1 })); this.at(e, m.x, m.y); e.sp = sp;
        if (o.mob) { const b = m.box || ROOM[m.kind]; e.l = e.r = b[0]; e.up = b[1]; e.dn = b[2]; } else { const f = e.f = this.pose(e, o); e.l = Math.max(f.l, sp.r); e.r = Math.max(f.r, sp.r); e.up = f.up; e.dn = Math.max(f.dn, sp.r * 0.45); } add(e); }
      for (const q of map.spots) { const name = SPOT_ART[q.type] || (map.safe ? null : q.type + '_' + q.kind); if (!name) continue; const n = q.dungeon || 0, m = map.safe ? (q.locked ? 0 : 1) : q.state === 'done' ? 2 : q.state ? 1 : 0, sp = this.sprites.get(name, n, m) || this.sprites.get(q.type === 'chest' ? 'chest' : q.type + '_spot', n, m); if (!sp) continue; const e = this.entity(q, () => this.at({ t: 'spot', q, ph: q.id * 1.7 }, q.x, q.y)); e.sp = sp; this.fit(e, sp); add(e); }
      for (const q of map.warps || []) { const sp = this.sprites.get(q.sprite || 'warp', q.n || 0, 0); if (!sp) continue; const e = this.entity(q, () => this.at({ t: 'warp', q, ph: q.id * 1.3 }, q.x, q.y)); e.sp = sp; this.fit(e, sp); add(e); }
      for (const q of map.npcs || []) { const sp = this.sprites.get(q.art || 'npc_' + q.role, q.n || 0, 0); if (!sp) continue; const e = this.entity(q, () => this.at({ t: 'npc', q, ph: q.id * 2.1 }, q.x, q.y)); if (q.walk) this.stroll(e, q); e.sp = sp; this.fit(e, sp); add(e); }
      for (const q of map.objects) { const d = this.set.sprites[q.type], sp = !q.broken && !(d && !d.live) && this.sprites.get(q.type, q.n || 0, q.size); if (!sp || !sp.live) continue; const e = this.entity(q, () => { const e = this.at({ t: 'live', q }, ...Object.values(A.toWorld(q.u + q.size / 2, q.v + q.size / 2))); e.key += 0.01; return e; }); e.sp = sp; this.fit(e, sp); e.up += 130; add(e); }
      // ของประดับโลกเปิดที่ขยับได้ (ธง น้ำพุ กองไฟ)
      if (map.world) { if (!map.livers) map.livers = map.props.filter(q => { const d = this.set.sprites[q.k]; return d && d.live; }); for (const q of map.livers) { const sp = this.sprites.get(q.k, q.n || 0, 0); if (!sp) continue; const e = this.entity(q, () => { const e = this.at({ t: 'live', q }, q.x, q.y); e.key += 0.01; return e; }); e.sp = sp; this.fit(e, sp); add(e); } }
      for (const q of map.dummies || []) { const sp = this.sprites.get('dummy', 0, q.big ? 1 : 0); if (!sp) continue; const e = this.entity(q, () => this.at({ t: 'npc', still: true, q }, q.x, q.y)); e.sp = sp; this.fit(e, sp); add(e); }
      for (const r of map.runs || []) { for (const q of r.things) { const sp = this.sprites.get(q.sprite, q.n || 0, q.m || 0); if (!sp) continue; const e = this.at({ t: 'thing', q, sp }, q.x, q.y); this.fit(e, sp); e.up += q.z || 0; add(e, true); }
        for (const k of r.marks) if (k.kind === 'ring') for (let i = 0; i < 30; i++) { const a = i / 30 * 6.2832, x = k.x + Math.cos(a) * k.r, y = k.y + Math.sin(a) * k.r; if (!A.walkable(map, x, y)) continue; const sp = this.sprites.get('fire', (i + Math.floor(this.time * 9)) % 4, 0); if (sp) { const e = this.at({ t: 'thing', q: {}, sp }, x, y); this.fit(e, sp); add(e, true); } } }
      for (const q of o.actors || []) { const e = this.at({ t: 'call', q, floor: !!q.floor, l: (q.w || 120) / 2, r: (q.w || 120) / 2, up: (q.h || 160) + (q.z || 0), dn: (q.w || 120) / 4 }, q.x, q.y); add(e); }
      const z = o.size === undefined ? 1 : o.size, me = this.at({ t: 'player', l: 180 * z, r: 180 * z, up: 240 * z, dn: 85 * z }, o.x, o.y); this.me = me; L.push(me); return L.sort(byKey);
    }
    // คนหรือสัตว์ที่เดินเล่น: ไปตามจุดใน q.walk แล้ววนกลับ พักที่แต่ละจุด
    stroll(e, q) { const w = q.walk; if (!w.len) { w.len = []; let s = 0; for (let i = 0; i < w.length; i++) { const a = w[i], b = w[(i + 1) % w.length], l = Math.hypot(b.x - a.x, b.y - a.y); w.len.push(l / (q.speed || 70)); s += l / (q.speed || 70) + (q.rest === undefined ? 2.2 : q.rest); } w.sum = s; } let t = (this.time + q.id * 7.3) % w.sum, i = 0; for (;;) { const r = q.rest === undefined ? 2.2 : q.rest, l = w.len[i]; if (t < r) { this.at(e, w[i].x, w[i].y); e.go = 0; return; } t -= r; if (t < l) { const a = w[i], b = w[(i + 1) % w.length], f = t / l; this.at(e, a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f); e.go = 1; if (Math.abs(b.x - a.x) > 6) e.left = b.x < a.x; return; } t -= l; i = (i + 1) % w.length; } }
    // ภาพสำรองของมอนตัวนี้ในจังหวะนี้
    pose(e, o) { const m = e.m, near = Math.abs(o.x - m.x) + Math.abs(o.y - m.y) < 600; return this.mobs.frame(m.name, m.kind, m.face || (near ? (o.x > m.x ? 1 : -1) : e.face), Math.round(Math.sin(this.time * 2.6 + e.ph) * 2), m.gold); }
    // วาดหนึ่งตัว (ของนิ่งหรือตัวที่ขยับ)
    put(e, o) {
      const { g, s, ox, oy, time: t } = this;
      if (e.t === 'cell') { const a = this.fade[e.c]; if (e.sp.sway && this.live) { const X = Math.round(e.x * s) + ox, Y = Math.round(e.y * s) + oy; g.setTransform(1, 0, Math.sin(t * 1.3 + e.u * 0.5 + e.v * 0.3) * 0.022, 1, X, Y); if (a < 0.999) g.globalAlpha = a; g.drawImage(e.sp.img, -e.sp.X, -e.sp.Y); g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, 0, 0); } else this.stick(g, e.sp, e, ox, oy, a); return; }
      if (e.t === 'obj') return this.stick(g, e.sp, e, ox, oy, this.objFade[e.i]); if (e.t === 'spr') return this.stick(g, e.sp, e, ox, oy, e.a);
      const X = Math.round(e.x * s) + ox, Y = Math.round(e.y * s) + oy, blit = (sp, dy, a) => { if (a < 0.999) g.globalAlpha = a; g.drawImage(sp.img, X - sp.X, Y - sp.Y - Math.round((dy || 0) * s)); if (a < 0.999) g.globalAlpha = 1; };
      if (e.t === 'player') { if (o.target) this.world(() => { const q = (t * 1.6) % 1; g.strokeStyle = `rgba(255,244,200,${1 - q})`; g.lineWidth = 4; g.beginPath(); g.ellipse(o.target.x, o.target.y * 0.5, 12 + q * 22, 6 + q * 11, 0, 0, 7); g.stroke(); }); if (o.size !== 0) blit(this.shadow(27 * (o.size || 1))); o.player(g, X, Y, s * (o.size || 1)); return; }
      if (e.t === 'live') return this.world((g, p) => e.sp.live(p, e.x, e.y, t, e.q)); if (e.t === 'call') return e.q.draw(g, X, Y, s, e.q);
      if (e.t === 'thing') { const q = e.q; if (q.z) { blit(this.shadow(34 - q.z * 0.025)); } blit(e.sp, q.z); if (e.sp.live) this.world((g, p) => e.sp.live(p, e.x, e.y - (q.z || 0), t, q)); if (e.sp.light) this.lights.push([e.x, e.y - 34 - (q.z || 0), 210, 0.8, e.sp.light, 0]); if (q.label) this.labels.push([e.x, e.y - e.sp.ay - 8, q.label, '#fff1d2', 17]); return; }
      if (e.t === 'spot') { const q = e.q; blit(e.sp); if (e.sp.live) this.world((g, p) => e.sp.live(p, e.x, e.y, t + e.ph, q)); if (e.sp.light && q.state !== 'done') this.lights.push([e.x, e.y - 50, this.map.safe || q.type === 'event' ? 330 : 230, 0.9, q.color || e.sp.light, e.ph]); if (q.dungeon && Math.abs(q.x - o.x) + Math.abs(q.y - o.y) < 760) this.labels.push([e.x, e.y + 58, q.name, q.locked ? '#b9b2c4' : '#fff1d2', 18]); return; }
      if (e.t === 'warp') { blit(e.sp); if (e.sp.live) this.world((g, p) => e.sp.live(p, e.x, e.y, t + e.ph, e.q)); if (e.sp.light) this.lights.push([e.x, e.y - 50, 300, 0.9, e.sp.light, e.ph]); if (e.q.name && Math.abs(e.q.x - o.x) + Math.abs(e.q.y - o.y) < 700) this.labels.push([e.x, e.y + 52, e.q.name, '#fff1d2', 19]); return; }
      if (e.t === 'npc') { if (!e.still && Math.abs(e.q.x - o.x) + Math.abs(e.q.y - o.y) < 420) { const n = this.map.world ? e.q.name : this.map.spots[e.q.spot].name; if (n) this.labels.push([e.x, e.y - e.sp.up - 6, n, '#ffe9b0', 18]); } if (e.q.walk) { const h = e.go ? Math.abs(Math.sin(t * 8 + e.ph)) * 5 : 0, k = e.left ? -1 : 1; blit(this.shadow(24)); g.setTransform(k, 0, 0, 1 - h * 0.004, X, Y - Math.round(h * s)); g.rotate(e.go ? Math.sin(t * 8 + e.ph) * 0.05 : 0); g.drawImage(e.sp.img, -e.sp.X, -e.sp.Y); g.setTransform(1, 0, 0, 1, 0, 0); return; } const b = e.still ? 0 : Math.round(Math.sin(t * 2.1 + e.ph) * 2) / 2; if (b) { g.setTransform(1 - b * 0.012, 0, 0, 1 + b * 0.02, X, Y); g.drawImage(e.sp.img, -e.sp.X, -e.sp.Y); g.setTransform(1, 0, 0, 1, 0, 0); } else blit(e.sp); return; }
      this.mob(e, o, X, Y, blit);
    }
    mob(e, o, X, Y, blit) {
      const { g, s, map } = this, m = e.m, sp = e.sp, big = m.kind !== 'normal' || m.gold, born = m.wait > 0 ? 1 - m.wait / C.SPAWN.WAIT : 1;
      const c = m.gold ? '#ffd34e' : { elite: '#7dc4ff', miniboss: '#ffb03c', boss: '#ff5a5a' }[m.kind], vr = map.mechanics.visionRadius; if (big && (!vr || (m.x - o.x) ** 2 + (m.y - o.y) ** 2 < vr * vr)) this.labels.push([e.x, e.y - sp.top - 16, m.gold ? 'ตัวทอง' : m.name, c, 17]);
      if (born < 1) { const w = this.sprites.get('spawn_puff', Math.min(3, Math.floor(born * 4)), 0); if (w) blit(w); }
      if (!o.mob || o.mob(g, m, X, Y, s, born) === false) { if (big) blit(this.once('ring' + c + Math.round(sp.r), () => A.bake(s, [-sp.r * 1.25 - 4, -sp.r * 0.62 - 4, sp.r * 1.25 + 4, sp.r * 0.62 + 4], g => { g.strokeStyle = hex(c, 0.9); g.lineWidth = 4; g.fillStyle = hex(c, 0.2); g.beginPath(); g.ellipse(0, 0, sp.r * 1.25, sp.r * 0.62, 0, 0, 7); g.fill(); g.stroke(); }))); if (!sp.real) blit(this.shadow(sp.r)); blit(o.mob ? this.pose(e, o) : e.f, 0, born); }
      if (sp.glow || m.gold) this.lights.push([e.x, e.y - 24, big ? 190 : 90, 0.45, m.gold ? '#ffd34e' : sp.glow, 0, big ? 0.5 : 0.22, !big]);
    }
    // แผ่นอบ: ของนิ่งที่อยู่หน้าตัว e และซ้อนกัน
    front(e) {
      const { map } = this, { w, h, cells } = map, L = [], B = { x0: e.x - e.l, x1: e.x + e.r, y0: e.y - e.up, y1: e.y + e.dn };
      if (this.occ[e.cell]) { const cu = Math.floor(e.u), cv = Math.floor(e.v); for (let j = -1; j <= REACH; j++) for (let i = -1; i <= REACH; i++) { if (i - j > 3 || j - i > 3) continue; const u = cu + i, v = cv + j; if (u < 1 || v < 1 || u >= w - 1 || v >= h - 1 || u + v + 1 <= e.key) continue; const c = v * w + u, t = cells[c]; if (t !== T.WALL && t !== T.THICK && t !== T.FENCE && !(t === T.SECRET && this.fog.shut[c])) continue; const sp = this.cellSprite(c, u, v, true); if (!sp) continue; const q = this.fit({ x: (u - v) * K, y: (u + v + 1) * HK, sp, a: this.fade[c] }, sp); if (hit(q, B)) L.push(q); } }
      for (const q of this.near) { if (q.key <= e.key || q.floor || !hit(q, B)) continue; const sp = this.binSprite(q, true); if (!sp || (sp.cols && !q.flip && !this.behind(sp, q, B))) continue; L.push({ x: q.x, y: q.y, flip: q.flip, sp, a: q.o ? this.objFade[q.i] : q.a === undefined ? 1 : q.a }); } return L;
    }
    behind(sp, q, B) { const W = (sp.l + sp.r) / 24, x = q.x - sp.l, y = q.y - sp.up; for (let k = Math.max(0, Math.floor((B.x0 - x) / W)); k <= Math.min(23, Math.floor((B.x1 - x) / W)); k++) { const c = sp.cols[k]; if (c[1] > c[0] && y + c[0] < B.y1 && y + c[1] > B.y0) return true; } return false; }
    // ตัวที่มีกำแพงหรือตึกอยู่ข้างหน้า: วาดลงช่องพักก่อน (e.tile) แล้วลบส่วนที่ถูกบังออก กำแพงจางเหลือเท่าไรลบเท่านั้น   ทุกช่องอยู่ใน canvas ใบเดียว
    // ช่องของผู้เล่นกว้างเต็มจอ เพราะฟังก์ชัน player อาจวาดออร่าหรือบอสไปไกลกว่าตัว จึงห้ามตัดขอบ   วางไว้มุมซ้ายบนให้พิกัดตรงกับจอ
    tuck(E, o) {
      const { s, ox, oy, cv, g: main, pen } = this, sheet = this.sheet || (this.sheet = mk(1, 1)), g = sheet.getContext('2d'), P = [], W = Math.max(256, cv.width); let x = 0, y = 0, row = 0; if (!this.pen2) this.pen2 = new A.Pen(g);
      for (const e of [this.me].concat(E.filter(e => e !== this.me))) { e.tile = null; if (e.floor || e.t === 'live' || e.r === 0) continue; const L = this.front(e); if (!L.length) continue; const all = e.t === 'player', go = e.q && e.q.walk ? 8 : 0, [l, r] = go && e.left ? [e.r, e.l] : [e.l, e.r], X = all ? 0 : Math.max(0, Math.floor((e.x - l - go) * s) + ox), Y = all ? 0 : Math.max(0, Math.floor((e.y - e.up - go) * s) + oy), w = (all ? cv.width : Math.min(cv.width, Math.ceil((e.x + r + go) * s) + ox)) - X, h = (all ? cv.height : Math.min(cv.height, Math.ceil((e.y + e.dn) * s) + oy)) - Y; if (w <= 0 || h <= 0) continue; if (x + w > W) { x = 0; y += row; row = 0; } e.tile = { X, Y, w, h, x, y, L }; P.push(e); x += w; row = Math.max(row, h); }
      if (!P.length) return; const H = y + row; if (sheet.width < W || sheet.height < H || sheet.width > W * 1.4) { sheet.width = W; sheet.height = Math.max(H, 256); g.lineJoin = g.lineCap = 'round'; } else g.clearRect(0, 0, W, H);
      this.g = g; this.pen = this.pen2; for (const e of P) { const p = e.tile; g.save(); g.beginPath(); g.rect(p.x, p.y, p.w, p.h); g.clip(); this.ox = ox - p.X + p.x; this.oy = oy - p.Y + p.y; this.put(e, o); g.restore(); } this.g = main; this.pen = pen; this.ox = ox; this.oy = oy; g.globalCompositeOperation = 'destination-out';
      for (const { tile: p } of P) for (const q of p.L) { const sp = q.sp, cx = Math.round(q.x * s) + ox, pw = sp.img.width, ph = sp.img.height, l = q.flip ? cx - (pw - sp.X) : cx - sp.X, t = Math.round(q.y * s) + oy - sp.Y, a = Math.max(l, p.X), b = Math.min(l + pw, p.X + p.w), c = Math.max(t, p.Y), d = Math.min(t + ph, p.Y + p.h); if (b <= a || d <= c) continue; const dx = a - p.X + p.x, dy = c - p.Y + p.y; g.globalAlpha = q.a; if (q.flip) { g.setTransform(-1, 0, 0, 1, 0, 0); g.drawImage(sp.img, l + pw - b, c - t, b - a, d - c, -(dx + b - a), dy, b - a, d - c); g.setTransform(1, 0, 0, 1, 0, 0); } else g.drawImage(sp.img, a - l, c - t, b - a, d - c, dx, dy, b - a, d - c); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    // กำแพงและสิ่งก่อสร้างที่บังผู้เล่นค่อยๆ จาง   คืนกรอบที่ต้องวาดสด หรือ null
    veil(dt) {
      const { map, me, fade, fading, fog } = this, { w, h, cells } = map, fk = 1 - Math.exp(-dt * 10); let B = null; const grow = q => { if (!B) B = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; B.x0 = Math.min(B.x0, q.x - q.l); B.x1 = Math.max(B.x1, q.x + q.r); B.y0 = Math.min(B.y0, q.y - q.up); B.y1 = Math.max(B.y1, q.y + q.dn); };
      const cu = Math.floor(me.u), cv = Math.floor(me.v); for (let j = -3; j <= REACH; j++) for (let i = -3; i <= REACH; i++) { const u = cu + i, v = cv + j; if (u < 1 || v < 1 || u >= w - 1 || v >= h - 1) continue; const t = cells[v * w + u]; if (t === T.WALL || t === T.THICK || (t === T.SECRET && fog.shut[v * w + u])) fading.add(v * w + u); } if (this.live) for (const r of map.secrets) if (r.open) for (const c of r.door) fading.add(c);
      for (const c of fading) { const u = c % w, v = (c / w) | 0, x = (u - v) * K, y = (u + v + 1) * HK, k = cells[c], far = Math.max(Math.abs(x - me.x) / 150, Math.abs(y - me.y - 48) / (k === T.THICK ? 118 : 96)); let want = u + v + 1 > me.key + 0.2 && far < 1 ? Math.min(1, C.WALL_FADE + Math.max(0, far - 0.55) * 1.7) : 1; if (k === T.SECRET && !fog.shut[c]) want = 0; fade[c] += (want - fade[c]) * fk; if (want === 1 && fade[c] > 0.99) { fade[c] = 1; fading.delete(c); continue; } const sp = this.cellSprite(c, u, v); if (sp) grow(this.fit({ x, y }, sp)); }
      // ต้นไม้ ตึก พุ่มไม้ในโลกเปิด: ชิ้นที่บังตัวเอกจริงเท่านั้นที่จาง ไม่ว่าโคนต้นจะอยู่ไกลแค่ไหน   ซ้อนกันหลายต้นยิ่งจางมาก ตัวเอกจึงเห็นชัดเท่าเดิมเสมอ
      let n = 0; for (const q of this.near) if (!q.o) { q.hid = this.hides(q) > (q.tall || q.up > 90 ? 0.1 : 0.4); if (q.hid) n++; } const thin = Math.min(0.35, 1 - Math.pow(0.62, 1 / (n || 1)));
      for (const q of this.near) { if (q.o ? !(q.sp.ay > 90 && !q.o.broken) : !q.hid && (q.a === undefined || q.a === 1)) continue; const over = q.o ? q.key > me.key && Math.abs(me.x - q.x) < Math.min(q.sp.w / 2, q.o.size * K + 20) && q.y - me.y > 0 && me.y > q.y - q.sp.ay * 0.92 : q.hid, old = q.o ? this.objFade[q.i] : q.a === undefined ? 1 : q.a; let a = old + ((over ? q.o ? 0.3 : thin : 1) - old) * fk; if (a > 0.99) a = 1; if (q.o) this.objFade[q.i] = a; else q.a = a; if (a < 1) grow(q); }
      return B;
    }
    // ชิ้นนี้บังตัวเอกกี่ส่วน (0-1) วัดจากรูปทรงจริงของภาพ (24 แถบ แถบละขอบบนกับขอบล่าง)
    hides(q) {
      const { me } = this, z = me.up / 240, l = me.x - 26 * z, r = me.x + 26 * z, t = me.y - 122 * z, b = me.y - 6; if (!z || q.key <= me.key || q.floor || q.x - q.l > r || q.x + q.r < l || q.y - q.up > b || q.y + q.dn < t) return 0;
      const sp = this.binSprite(q, true); if (!sp) return 0; if (!sp.cols) return 1; const w = (q.l + q.r) / 24, top = q.y - q.up; let n = 0;
      for (let i = 0; i < 4; i++) { const k = Math.floor((l + (r - l) * (i + 0.5) / 4 - q.x + q.l) / w), c = sp.cols[q.flip ? 23 - k : k]; if (c && c[1] > c[0]) n += Math.max(0, Math.min(b, top + c[1]) - Math.max(t, top + c[0])); } return n / (4 * (b - t));
    }
    // แสงฟุ้งแบบบวกสี   still = แสงโคมนิ่ง (อบในแผ่น)
    shine(g, L, still) { g.globalCompositeOperation = 'lighter'; for (const l of L) if (l[4] && !(l[7] && !this.live)) { const r = l[2] * 0.62 * (still ? 1 : 1 + Math.sin(this.time * 7 + (l[5] || l[0])) * 0.05); g.globalAlpha = l[6] || (this.set.dark ? 0.75 : 0.32); g.drawImage(this.glow(l[4]), l[0] - r, l[1] - r * 0.8, r * 2, r * 1.6); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    plates(V, full) { const { g, s, ox, oy } = this, S = Math.round(CHUNK * s), out = []; for (let cy = Math.floor(V.y0 / CHUNK); cy <= Math.floor(V.y1 / CHUNK); cy++) for (let cx = Math.floor(V.x0 / CHUNK); cx <= Math.floor(V.x1 / CHUNK); cx++) { const c = this.plate(cx, cy, full); if (c) { g.drawImage(c.cv, cx * S + ox, cy * S + oy); out.push(c); } } return out; }
    // คลื่นและฟองลาวา ใช้ภาพ 8 จังหวะที่วาดไว้แล้ว
    ripples(L) { const { g, s, ox, oy, set, fog, map } = this, q = set.liquid, lava = q.lava; for (const c of L) for (const [x, y, r, u, v] of c.waves) { if (!fog.seen[v * map.w + u]) continue; const f = Math.floor((this.time * 0.35 + r * 40) % 1 * 8), sp = this.once('w' + f, () => { const z = (f + 0.5) / 8; return A.bake(s, [-20, -12, 34, 12], g => { g.globalAlpha = Math.sin(z * Math.PI) * 0.75; g.strokeStyle = q.light; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); if (lava) g.ellipse(0, 0, 5 + z * 13, 2.5 + z * 6.5, 0, 0, 7); else { g.moveTo(-18 + z * 8, 0); g.quadraticCurveTo(-6 + z * 8, -6, 6 + z * 8, 0); g.quadraticCurveTo(14 + z * 8, 4, 24 + z * 8, 0); } g.stroke(); }); }); g.drawImage(sp.img, Math.round(x * s) + ox - sp.X, Math.round(y * s) + oy - sp.Y); } }
    // วงบนพื้น: ระยะที่ต้องยืน และวงเตือน
    rings(p) { for (const r of this.map.runs || []) for (const k of r.marks) { if (k.kind !== 'reach' && k.kind !== 'warn') continue; const y = k.y * C.Y_SCALE, warn = k.kind === 'warn', c = warn ? '#ff4a3a' : k.color || '#fff1d2'; p.ell(k.x, y, k.r, k.r * 0.5, hex(c, warn ? 0.2 : 0.1), 4, hex(c, 0.85)); if (k.f > 0) p.ell(k.x, y, k.r * k.f, k.r * 0.5 * k.f, hex(c, 0.35), 0); } }

    // o = { x, y, dt, target: { x, y } จุดที่แตะ, size: ผู้เล่นใหญ่กี่เท่า (0 = ซ่อน ไม่มีเงา ใช้ตอนเล่นฉาก),
    //       player: (g, sx, sy, s) => {}             sx sy = เท้าบนจอ, s = พิกเซลจอต่อพิกเซลโลก
    //       ground: (g, ox, oy, s) => {}             หลังพื้น ก่อนกำแพงและตัวละคร: วงเตือน วงเวท   จอ = x*s + ox, y*0.5*s + oy   ไม่มีอะไรให้วาดไม่ต้องส่ง
    //       mob: (g, m, sx, sy, s, born) => {}       วาดมอน m ด้วยตัวจริงจาก game/mobs (ดู cast.js)   คืน false หรือไม่ส่ง = ภาพนิ่งสำรอง
    //       actors: [{ x, y, draw(g, sx, sy, s) }] } ของที่เกมวาดเอง เรียงหน้าหลังกับกำแพงให้   ใส่เพิ่มได้: z ลอยสูง, w h ขนาด, floor = แบนกับพื้น
    // ทุกฟังก์ชันถูกเรียกเฟรมละครั้ง   หลัง draw วาดทับได้ด้วย R.g R.ox R.oy R.s
    // กล้องกระโดด (วาร์ป จบฉาก) อบแผ่นให้ครบจอในเฟรมนั้นเลย ไม่อย่างนั้นเห็นช่องดำแวบหนึ่ง
    draw(o) {
      const now = performance.now(); if (this.last) this.pace(this.real = (now - this.last) / 1000); this.last = now; const { map, g, s, set } = this, dt = o.dt; this.time += dt; const W = this.cv.width, H = this.cv.height, py = o.y * C.Y_SCALE, f = this.cam.set ? 1 - Math.exp(-dt * 9) : 1; this.cam.x += (o.x - this.cam.x) * f; this.cam.y += (py - 30 - this.cam.y) * f; this.cam.set = true; this.changed();
      const ox = this.ox = Math.round(W / 2 - this.cam.x * s), oy = this.oy = Math.round(H / 2 - this.cam.y * s), V = this.view = { x0: -ox / s, y0: -oy / s, x1: (W - ox) / s, y1: (H - oy) / s }, was = this.was, fresh = this.fill || !was || Math.abs(this.cam.x - was.x) + Math.abs(this.cam.y - was.y) > 300; this.fill = false; this.was = { x: this.cam.x, y: this.cam.y }; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = set.fog; g.fillRect(0, 0, W, H);
      this.cap = Math.max(16, Math.ceil((V.x1 - V.x0) / CHUNK + 2) * Math.ceil((V.y1 - V.y0) / CHUNK + 2)); this.budget = fresh ? 99 : 1; const base = this.plates(V, !this.live), left = this.budget, S = Math.round(CHUNK * s);
      this.lights = []; for (const c of base) for (const l of c.lights) this.lights.push(l); const still = this.lights.length; this.labels = []; const E = this.collect(o); this.near = this.binned(V, []); const B = this.box(this.veil(dt)), low = E.filter(e => e.floor), marks = map.runs && map.runs.some(r => r.marks.some(k => k.kind !== 'ring' && k.kind !== 'glow'));
      if (B) this.within(B, () => { this.budget = 4; this.plates(B, false); });      // ในกรอบที่มีกำแพงจาง เริ่มใหม่จากพื้นเปล่า
      this.ripples(base); if (marks) this.world((g, p) => this.rings(p)); if (o.ground) { g.save(); o.ground(g, ox, oy, s); g.restore(); } if (!this.live) for (const e of low) this.put(e, o);
      if (this.live) for (const e of this.statics(V).concat(E).sort(byKey)) this.put(e, o);
      else {
        if (marks || o.ground || low.length) { const tops = () => { for (const c of base) if (c.top) g.drawImage(c.top, c.x0 / CHUNK * S + ox, c.y0 / CHUNK * S + oy); }; if (B) this.within(B, tops, true); else tops(); }
        if (B) this.within(B, () => { for (const e of this.statics(B, true).sort(byKey)) this.put(e, o); this.world(g => { this.shine(g, this.lights.slice(0, still), 1); if (set.tint) { g.fillStyle = set.tint; g.fillRect(B.x0 - 2, B.y0 - 2, B.x1 - B.x0 + 4, B.y1 - B.y0 + 4); } }); });
        this.tuck(E, o); for (const e of E) { const c = e.tile; if (c) g.drawImage(this.sheet, c.x, c.y, c.w, c.h, c.X, c.Y, c.w, c.h); else if (!e.floor) this.put(e, o); }
      }
      this.world(g => this.shine(g, this.live ? this.lights : this.lights.slice(still))); if (this.live && set.tint) { g.fillStyle = set.tint; g.fillRect(0, 0, W, H); }
      if (set.weather) this.world((g, p) => set.weather(p, V, this.time, this.live ? 1 : 0.5)); this.shade(o); if (this.live) g.drawImage(this.dark, 0, 0, W, H); else { const D = this.half || (this.half = mk(1, 1)), h = D.getContext('2d'), w2 = W >> 1, h2 = H >> 1; if (D.width !== w2 || D.height !== h2) { D.width = w2; D.height = h2; } h.globalCompositeOperation = 'copy'; h.drawImage(this.dark, 0, 0, w2, h2); g.imageSmoothingEnabled = false; g.drawImage(D, 0, 0, W, H); g.imageSmoothingEnabled = true; }
      for (const [x, y, t, c, z] of this.labels) { const l = this.label(t, c, z), X = Math.round(x * s) + ox - l.X, Y = Math.round(y * s) + oy - l.Y; if (!this.covered || !this.covered(X, Y, l.img.width, l.img.height)) g.drawImage(l.img, X, Y); }
      if (left > 0 && !fresh && !o.busy) this.ahead(V);
    }
    // กรอบโลก B ที่ตัดให้อยู่ในจอ พร้อมพิกเซล X Y w h   ไม่มีหรืออยู่นอกจอ = null
    box(B) { const { s, ox, oy, view: V } = this; if (!B || this.live) return null; B = { x0: Math.max(B.x0, V.x0), y0: Math.max(B.y0, V.y0), x1: Math.min(B.x1, V.x1), y1: Math.min(B.y1, V.y1) }; if (B.x1 <= B.x0 || B.y1 <= B.y0) return null; B.X = Math.floor(B.x0 * s) + ox; B.Y = Math.floor(B.y0 * s) + oy; B.w = Math.ceil(B.x1 * s) + ox - B.X; B.h = Math.ceil(B.y1 * s) + oy - B.Y; return B; }
    // วาดเฉพาะในกรอบ (out = เฉพาะนอกกรอบ)
    within(B, fn, out) { const { g, cv } = this; g.save(); g.beginPath(); g.rect(B.X, B.Y, B.w, B.h); if (out) g.rect(0, 0, cv.width, cv.height); g.clip('evenodd'); fn(); g.restore(); }
    // งานล่วงหน้า ครั้งละอย่าง: ภาพที่ขยายมาวาดใหม่ให้คม หรืออบแผ่นรอบจอ (พื้นก่อน ของนิ่งรอบหน้า) เดินไปถึงแล้วจะได้ไม่กระตุก
    //   ทำแล้วพักอย่างน้อย 60 ms   งานที่แค่ทำให้คมพัก 4 เท่าของเวลาที่ใช้ เครื่องช้าจึงไม่กระตุกติดกัน
    ahead(V) {
      const t = performance.now(), rest = k => { this.rest = performance.now() + Math.max(60, (performance.now() - t) * k); }; if (t < this.rest) return; if (this.sprites.sharpen() || this.mobs.sharpen()) { this.baked = 1; return rest(4); }
      const name = this.live ? 'floors' : 'chunks', x0 = Math.floor(V.x0 / CHUNK) - 1, x1 = Math.floor(V.x1 / CHUNK) + 1, y0 = Math.floor(V.y0 / CHUNK) - 1, y1 = Math.floor(V.y1 / CHUNK) + 1; this.cap = Math.max(this.cap, (x1 - x0 + 1) * (y1 - y0 + 1) + 2);
      const L = []; for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) L.push([cx, cy, cx + ',' + cy]); const M = this[name], q = L.find(q => !M.has(q[2])) || L.find(q => M.get(q[2]).soft); if (!q || (!M.has(q[2]) && this.have(name, q[2]))) return; const f = this.have('floors', q[2]), sharp = M.has(q[2]); this.make(!this.live && f && !f.soft ? name : 'floors', q[2], q[0], q[1]); rest(sharp ? 4 : 1);
    }

    // แผ่นมืด: แสงรอบตัว + หมอก + ส่วนที่ยังไม่สำรวจ วาดที่ความละเอียด 1/4 แล้วขยาย
    hole(g, x, y, r, a) { const c = this.holeCv || (this.holeCv = (() => { const c = mk(128, 128), g = c.getContext('2d'), e = g.createRadialGradient(64, 64, 0, 64, 64, 64); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(0.42, 'rgba(0,0,0,.86)'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(0, 0, 128, 128); return c; })()); g.globalAlpha = a; g.drawImage(c, x - r, y - r * 0.62, r * 2, r * 1.24); g.globalAlpha = 1; }
    shade(o) {
      const { map, fog, set, s, ox, oy } = this, g = this.dg, w = this.dark.width, h = this.dark.height, q = s / 4, px = (o.x * s + ox) / 4, py = (o.y * 0.5 * s + oy) / 4 - 30 * q; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); let dim = 1; for (const r of map.runs || []) if (r.dark) dim = Math.min(dim, r.dark); const dark = dim < 1 ? Math.max(0.78, set.dark) : set.dark;
      if (dark) { g.fillStyle = `rgba(${set.darkC || '20,14,34'},${dark})`; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; this.hole(g, px, py, C.LIGHT_RADIUS * q * dim * (set.sight || 1), 1); for (const l of this.lights) if (!l[7] || this.live) this.hole(g, (l[0] * s + ox) / 4, (l[1] * s + oy) / 4, l[2] * q, l[3]); g.globalCompositeOperation = 'source-over'; }
      else { const vk = map.world ? 1 : map.safe ? 2 : 3, e = this.vig && this.vig.w === w && this.vig.h === h && this.vig.k === vk ? this.vig.e : (this.vig = { w, h, k: vk, e: (() => { const e = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.max(w, h) * 0.72); e.addColorStop(0, 'rgba(30,18,20,0)'); e.addColorStop(1, `rgba(30,18,20,${map.world ? 0.16 : map.safe ? 0.2 : 0.38})`); return e; })() }).e; g.fillStyle = e; g.fillRect(0, 0, w, h); }
      const V = map.mechanics.visionRadius || (set.mist && set.mist.radius); if (V) { const col = set.mist ? set.mist.color : '214,220,235', a = map.mechanics.visionRadius ? 0.97 : set.mist.alpha, r = V * q; g.save(); g.translate(px, py + 30 * q); g.scale(1, 0.5); const e = g.createRadialGradient(0, 0, r * 0.6, 0, 0, r); e.addColorStop(0, `rgba(${col},0)`); e.addColorStop(1, `rgba(${col},${a})`); g.fillStyle = e; g.fillRect(-w * 3, -h * 6, w * 6, h * 12); g.restore(); }
      if (map.open) return;      // โลกเปิดไม่มีหมอกสำรวจ
      // หมอก: ช่องละพิกเซล ยืดด้วยเมทริกซ์ไอโซ ขอบจึงนุ่มเอง
      const { fogA, fogImg } = this, mw = map.w, n = fogA.length; if (this.fogV !== fog.version) { this.fogV = fog.version; this.fogBusy = true; const S = fog.seen; if (!this.fogT || this.fogT.length !== n) this.fogT = new Uint8Array(n); const t = this.fogT; for (let c = 0; c < n; c++) { let on = S[c]; if (!on) for (const d of [mw + 1, 2 * mw + 2]) { const e = c + d; if (e < n && S[e] && !isWalk(map.cells[e]) && !isLow(map.cells[e])) on = 1; } const u = c % mw, v = (c / mw) | 0, rim = Math.min(u, v, mw - 1 - u, map.h - 1 - v); t[c] = on ? (rim < 4 ? 255 * (1 - rim / 4) : 0) : 255; } }
      if (this.fogBusy) { let busy = false; const k = o.dt * 700; for (let c = 0; c < n; c++) { const t = this.fogT[c]; if (fogA[c] > t) { fogA[c] = Math.max(t, fogA[c] - k); fogImg.data[c * 4 + 3] = fogA[c]; busy = true; } } this.fogBusy = busy; this.fogG.putImageData(fogImg, 0, 0); }
      g.imageSmoothingEnabled = true; g.setTransform(K * q, HK * q, -K * q, HK * q, ox / 4, oy / 4); g.drawImage(this.fogCv, 0, 0); g.beginPath(); g.rect(-400, -400, mw + 800, map.h + 800); g.rect(0.5, 0.5, mw - 1, map.h - 1); g.fillStyle = set.fog; g.fill('evenodd'); g.setTransform(1, 0, 0, 1, 0, 0);
    }
  }
  A.MapRenderer = MapRenderer;
})(typeof self !== 'undefined' ? self : this);
