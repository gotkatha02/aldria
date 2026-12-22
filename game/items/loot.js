/* ของตกพื้นบนแมพเฉียง: ของกระเด็นจากมอน ป้ายชื่อที่ไม่ทับกัน เสาแสง ตัวกรองป้าย และการเก็บ
 * ส่วนกติกา (drop update layout hit) ไม่แตะ DOM และรันใน node ได้   ส่วนวาดรับ ctx จากเกม ใช้ภาพจาก icons.js
 *   const L = new AldriaLoot.Ground({ seed, min: S.lootMin, ok: (x, y) => เดินได้ไหม });
 *   L.drop(x, y, sys.rollDrop(S, mon), { d: เลขดัน });
 *   const got = L.update(dt, x, y);  if (got) sys.collect(S, got);            // got = { items, gold, tokens } แบบเดียวกับ rollDrop
 *   วาด (จอ = x*s + ox, y*0.5*s + oy):  L.floor(g, ox, oy, s)  L.actors()  L.over(g, ox, oy, s, dpr)     วิธีต่อกับ MapRenderer อยู่ใน README
 */
(function (root) {
  'use strict';
  const TILT = 0.5, POP = 0.42, TAU = Math.PI * 2;
  const COL = ['#e9e3d6', '#7fc0ff', '#d79bff', '#ffae52', '#62ec9a'];          // ตัวหนังสือบนป้ายเข้ม
  const CFG = {
    REACH: 64,             // เดินเข้าใกล้เท่านี้แล้วเก็บ
    MAGNET: 150,           // ทองกับตราลอยเข้าหาตัวจากระยะนี้
    WAIT: 0.5,             // ตกถึงพื้นก่อนถึงเก็บได้
    SPREAD: 46,            // ของกระจายห่างจากมอน
    COINS: 5,              // ทองกองใหญ่แบ่งได้มากสุดกี่กอง
    LABEL_UP: 34,          // ป้ายลอยเหนือของ
    FILTER: ['ทุกชิ้น', 'หายากขึ้นไป', 'อีพิคขึ้นไป', 'ตำนานกับเซ็ตบอส'],
  };
  const rngOf = seed => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const hit = (a, b, gap) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + gap && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + gap;

  // วางป้าย: ป้าย = { x, y, w, h, rank } จุดกลางที่อยากอยู่   คืน [{ x, y }] ลำดับเดิม ไม่มีคู่ไหนทับกันแน่นอน
  // อันสำคัญได้ที่ก่อน ที่เหลือหาที่ว่างใกล้สุด ชอบขยับขึ้นมากกว่าออกข้าง   ผลขึ้นกับรายการเท่านั้น ป้ายจึงไม่กระโดดตอนกล้องเลื่อน
  function place(list, gap) {
    gap = gap === undefined ? 2 : gap;
    const done = [], out = new Array(list.length), order = list.map((_, i) => i).sort((a, b) => (list[b].rank || 0) - (list[a].rank || 0) || a - b);
    for (const i of order) {
      const q = list[i], me = { x: q.x, y: q.y, w: q.w, h: q.h }; let best = null;
      const clash = () => done.find(o => hit(me, o, gap - 1e-6));
      if (!clash()) best = [q.x, q.y];
      else {
        // จุดที่เป็นไปได้คือชิดขอบป้ายที่วางไปแล้วพอดี
        const near = [], add = (x, y) => near.push([Math.abs(x - q.x) * 1.15 + Math.abs(y - q.y) * (y > q.y ? 1.7 : 1), x, y]);
        const xs = [q.x], ys = [q.y];
        for (const o of done) { const dx = (o.w + q.w) / 2 + gap, dy = (o.h + q.h) / 2 + gap; xs.push(o.x - dx, o.x + dx); ys.push(o.y - dy, o.y + dy); }
        const cut = (L, c, n) => [...new Set(L)].sort((a, b) => Math.abs(a - c) - Math.abs(b - c)).slice(0, n), Y = cut(ys, q.y, 60), X = cut(xs, q.x, 24);
        for (const y of Y) for (const x of X) add(x, y);
        near.sort((a, b) => a[0] - b[0]);
        for (const [, x, y] of near) { me.x = x; me.y = y; if (!clash()) { best = [x, y]; break; } }
        if (!best) best = [q.x, Math.min(...done.map(o => o.y - o.h / 2)) - q.h / 2 - gap];        // เหนือทุกป้าย
      }
      const r = { x: best[0], y: best[1], w: q.w, h: q.h }; done.push(r); out[i] = r;
    }
    return out;
  }

  class Ground {
    constructor(o) { o = o || {}; this.r = rngOf(o.seed === undefined ? 1 : o.seed); this.ok = o.ok || (() => true); this.min = o.min || 0; this.all = false; this.list = []; this.next = 1; this.t = 0; this.rev = 0; this.box = null; this.cfg = Object.assign({}, CFG, o.cfg); }
    // ตัวกรองป้าย 0–3 ตาม CFG.FILTER   all = true โชว์ทุกป้ายชั่วคราว (ค้างปุ่ม Alt)
    filter(min, all) { min = Math.max(0, Math.min(3, min | 0)); if (min !== this.min || Boolean(all) !== this.all) { this.min = min; this.all = Boolean(all); this.rev++; } }
    shows(q) { return Boolean(q.item) && (this.all || q.item.rar >= this.min); }

    drop(x, y, loot, o) {
      o = o || {}; const { r, cfg } = this, made = [], n = loot.items.length + Object.keys(loot.tokens || {}).length; let turn = r() * TAU, k = 0;
      const put = e => {
        // เรียงเป็นวงก้นหอยรอบมอน ของหลายชิ้นจะได้ไม่กองทับกัน   จุดที่เดินไม่ถึงหดเข้ามา
        const R = cfg.SPREAD * Math.sqrt(k + (n > 1 ? 0.7 : 0.25)) * (0.85 + 0.3 * r()), a = turn; turn += 2.4; k++; let f = 1, X = x + Math.cos(a) * R, Y = y + Math.sin(a) * R;
        while (f > 0 && !this.ok(X, Y)) { f -= 0.25; X = x + Math.cos(a) * R * f; Y = y + Math.sin(a) * R * f; }
        const q = Object.assign(e, { id: this.next++, x: X, y: Y, x0: x, y0: y, t: -0.05 * made.length, ph: r() * TAU }); this.list.push(q); made.push(q); return q;
      };
      for (const it of loot.items) { if (o.d && !it.d) it.d = o.d; put({ item: it }); }
      for (const s in loot.tokens || {}) if (loot.tokens[s]) put({ token: s, n: loot.tokens[s] });
      if (loot.gold > 0) { const piles = Math.min(cfg.COINS, 1 + Math.floor(loot.gold / 40)); let left = loot.gold; for (let i = 0; i < piles; i++) { const g = i === piles - 1 ? left : Math.floor(loot.gold / piles); left -= g; put({ gold: g }); } }
      if (made.length) this.rev++;
      return made;
    }
    // เดินหนึ่งก้าว: คืนของที่เก็บได้ในเฟรมนี้ หรือ null
    update(dt, px, py) {
      const { cfg } = this; this.t += dt; let got = null, gone = false;
      for (const q of this.list) {
        q.t += dt; if (q.t < cfg.WAIT) continue;
        let dx = px - q.x, dy = py - q.y, d = Math.hypot(dx, dy);
        if (!q.item && d < cfg.MAGNET && d > 1) { const v = Math.min(d, (260 + 900 * (1 - d / cfg.MAGNET)) * dt); q.x += dx / d * v; q.y += dy / d * v; d -= v; }
        if (d > (q.item ? cfg.REACH : 26) && !q.want) continue;
        got = got || { items: [], gold: 0, tokens: {} }; q.gone = true; gone = true;
        if (q.item) got.items.push(q.item); else if (q.token) got.tokens[q.token] = (got.tokens[q.token] || 0) + q.n; else got.gold += q.gold;
      }
      if (gone) { this.list = this.list.filter(q => !q.gone); this.rev++; }
      return got;
    }
    clear() { this.list = []; this.rev++; }
    // จุดในอากาศตอนกระเด็น
    at(q) { const k = Math.max(0, Math.min(1, q.t / POP)), e = 1 - (1 - k) * (1 - k), b = q.t > POP && q.t < POP + 0.2 ? Math.sin((q.t - POP) / 0.2 * Math.PI) * 9 : 0; return { x: q.x0 + (q.x - q.x0) * e, y: q.y0 + (q.y - q.y0) * e, z: Math.sin(k * Math.PI) * 74 + b, k }; }

    // ตำแหน่งป้ายทุกใบ หน่วยแมพ (y เป็นหน่วยจอแล้ว)   measure(ข้อความ) = { w, h } หน่วยแมพ   คิดใหม่เฉพาะเมื่อของหรือขนาดตัวหนังสือเปลี่ยน
    layout(measure, key) {
      const k = this.rev + '|' + key; if (this.box && this.box.key === k) return this.box.list;
      const L = this.list.filter(q => this.shows(q)), P = place(L.map(q => { const m = measure(label(q.item), q.item); return { x: q.x, y: q.y * TILT - this.cfg.LABEL_UP - m.h / 2, w: m.w, h: m.h, rank: q.item.rar * 1e6 - q.id }; }), 3 * (measure.unit || 1));
      this.box = { key: k, list: L.map((q, i) => Object.assign(P[i], { q })) }; return this.box.list;
    }
    // แตะป้ายหรือตัวของ (พิกัดโลก) คืนของชิ้นนั้น ให้เกมเดินไปหา q.x q.y
    find(wx, wy, pad) {
      const y = wy * TILT; pad = pad || 0;
      if (this.box) for (const b of this.box.list) if (!b.q.gone && Math.abs(wx - b.x) < b.w / 2 + pad && Math.abs(y - b.y) < b.h / 2 + pad) return b.q;
      let best = null, bd = 30 + pad; for (const q of this.list) { const d = Math.hypot(wx - q.x, y - (q.y * TILT - 14)); if (q.item && d < bd) { bd = d; best = q; } } return best;
    }

    // ---------------- วาด
    floor(g, ox, oy, s) {
      for (const q of this.list) if (q.item && q.t > POP * 0.8 && q.item.rar) {
        const c = COL[q.item.rar], w = q.item.rar >= 3 ? 40 : 26, p = 0.5 + 0.5 * Math.sin(this.t * 3 + q.ph), x = q.x * s + ox, y = q.y * TILT * s + oy;
        g.fillStyle = rgba(c, 0.2 + 0.12 * p); g.beginPath(); g.ellipse(x, y, w * s, w * 0.5 * s, 0, 0, TAU); g.fill(); g.strokeStyle = rgba(c, 0.75); g.lineWidth = 2.4 * s; g.stroke();
      }
    }
    // รายการแบบ actors ของ MapRenderer: เรียงหน้าหลังกับกำแพงและตัวละครให้เอง
    actors() { return this.list.filter(q => q.t >= 0).map(q => { const p = this.at(q), tall = q.item && q.item.rar >= 3; return { x: p.x, y: p.y, w: tall ? 90 : 60, h: tall ? 330 : 130, q, draw: (g, x, y, s) => this.one(g, x, y, s, q, p) }; }); }
    one(g, x, y, s, q, p) {
      const I = root.AldriaItemIcons, up = p.z + (q.t > POP + 0.2 && !q.item ? 3 + 3 * Math.sin(this.t * 4 + q.ph) : 0), rar = q.item ? q.item.rar : 0;
      g.save(); g.translate(x, y); g.scale(s, s);
      if (rar >= 3 && p.k >= 1) beam(g, COL[rar], Math.min(1, (q.t - POP) / 0.35), this.t + q.ph, rar === 4);
      g.fillStyle = 'rgba(25,12,30,.3)'; g.beginPath(); g.ellipse(0, 0, 17 - p.z * 0.06, 7.5 - p.z * 0.03, 0, 0, TAU); g.fill();
      g.translate(0, -up);
      if (q.item) {
        const n = rar >= 3 ? 50 : 42, c = I && I.piece(q.item, Math.min(128, Math.round(n * s / 8) * 8 + 16)); g.translate(0, -n * 0.36); g.rotate((1 - p.k) * 5 + (q.item.slot === 'อาวุธ' ? 0.32 : -0.1)); if (p.k >= 1) g.scale(1, 0.9);
        if (c) g.drawImage(c, -n / 2, -n / 2, n, n); else if (I) { g.translate(-n / 2, -n / 2); I.bundle(g, rar, n); }
      } else if (I) { const n = q.token ? 32 : q.gold > 60 ? 32 : 25, c = I.small(q.token || 'gold', Math.max(24, Math.round(n * s / 8) * 8 + 8)); g.drawImage(c, -n / 2, -n * 0.88, n, n); }
      g.restore();
    }
    // ป้ายชื่อ วาดทับทุกอย่าง   dpr = พิกเซลจอต่อพิกเซล css ให้ตัวหนังสืออ่านออกเท่ากันทุกจอ
    over(g, ox, oy, s, dpr) {
      const px = Math.max(14 * (dpr || 1), Math.min(17 * (dpr || 1), 15 * s)), font = `600 ${px.toFixed(1)}px Mitr,"Noto Sans Thai",sans-serif`; g.save(); g.font = font;
      const m = t => ({ w: (g.measureText(t).width + px * 1.1) / s, h: px * 1.62 / s }); m.unit = 1 / s;
      const W = g.canvas.width, H = g.canvas.height; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      const L = []; for (const b of this.layout(m, font + s)) { const x = b.x * s + ox, y = b.y * s + oy, w = b.w * s, h = b.h * s; if (b.q.t >= POP && x + w / 2 > 0 && x - w / 2 < W && y + h / 2 > 0 && y - h / 2 < H) L.push([b.q, x, y, w, h, b.q.item.rar, Math.min(1, (b.q.t - POP) / 0.15)]); }
      // เส้นโยงของป้ายที่ต้องขยับไกล วาดก่อนป้ายทุกใบ
      for (const [q, x, y, , h, rar, a] of L) { const gx = q.x * s + ox, gy = (q.y * TILT - 26) * s + oy; if (Math.hypot(gx - x, gy - y) < h * 1.6) continue; g.globalAlpha = a; g.strokeStyle = rgba(COL[rar], 0.6); g.lineWidth = 1.6 * (dpr || 1); g.beginPath(); g.moveTo(x, y + (gy > y ? h / 2 : -h / 2)); g.lineTo(gx, gy); g.stroke(); }
      for (const [q, x, y, w, h, rar, a] of L) {
        const c = COL[rar]; g.globalAlpha = a; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h * 0.3); g.fillStyle = rar === 3 ? 'rgba(92,38,8,.94)' : rar === 4 ? 'rgba(8,66,40,.94)' : 'rgba(35,20,32,.86)'; g.fill(); if (rar) { g.strokeStyle = c; g.lineWidth = (rar >= 3 ? 2.4 : 1.4) * (dpr || 1); g.stroke(); }
        g.fillStyle = rar >= 3 ? '#fff6dc' : c; g.fillText(label(q.item), x, y + px * 0.06);
      }
      g.restore();
    }
  }
  const label = it => (it.rar >= 3 ? '★ ' : '') + it.name + (it.plus ? ' +' + it.plus : '');
  const rgba = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  // เสาแสงลายเส้น: แกนขาว ขอบสี ริ้วลอยขึ้น   เซ็ตบอสมีวงแหวนดาวเพิ่ม
  function beam(g, c, k, t, set) {
    const H = 300 * k, w = 13 + 1.6 * Math.sin(t * 5), side = (a, b, col) => { const q = g.createLinearGradient(0, -H, 0, 0); q.addColorStop(0, rgba(c, 0)); q.addColorStop(0.35, rgba(col, b * 0.55)); q.addColorStop(1, rgba(col, b)); g.fillStyle = q; g.beginPath(); g.moveTo(-a * 0.45, -H); g.lineTo(a * 0.45, -H); g.lineTo(a, 0); g.quadraticCurveTo(0, a * 0.75, -a, 0); g.closePath(); g.fill(); };
    side(w * 1.7, 0.34, c); side(w, 0.7, c); side(w * 0.42, 0.9, '#fffbe6');
    for (let i = 0; i < 5; i++) { const p = (t * 0.42 + i / 5) % 1, x = Math.sin(i * 2.7 + t * 1.3) * w * 1.6, r = 4.6 * Math.sin(p * Math.PI) * k; if (r < 0.5) continue; g.fillStyle = i % 2 ? '#fffbe6' : c; const y = -p * H * 0.86; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * TAU / 8, q = j % 2 ? r * 0.36 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }
    if (set) { g.strokeStyle = rgba('#fffbe6', 0.85); g.lineWidth = 2.2; for (const h of [0.18, 0.4]) { const p = (h + t * 0.1) % 0.6; g.globalAlpha = 1 - p / 0.6; g.beginPath(); g.ellipse(0, -p * H, w * 1.9, w * 0.8, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
  }

  const api = { Ground, place, CFG, COL, label };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AldriaLoot = api;
})(typeof window !== 'undefined' ? window : globalThis);
