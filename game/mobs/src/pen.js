// pen.js — ปากกาการ์ตูน เส้นขอบหนา สีแบนมีเงา 1 ชั้น แบบเดียวกับแมพ  และโครงคนที่มอนหลายตัวใช้ร่วมกัน
(function (root) {
  const A = root.AldriaMobs = root.AldriaMobs || {}, LINE = '#21161f';
  const paths = new Map(), P2 = d => { let p = paths.get(d); if (!p) { if (paths.size > 6000) paths.clear(); paths.set(d, p = new Path2D(d)); } return p; };
  const rgb = h => { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const mixes = new Map();
  function mixHex(a, b, k) { const id = a + b + k; let c = mixes.get(id); if (!c) { const x = rgb(a), y = rgb(b); if (mixes.size > 4000) mixes.clear(); mixes.set(id, c = '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')); } return c; }
  const dark = (c, k) => mixHex(c, '#2a1238', k === undefined ? 0.28 : k), lite = (c, k) => mixHex(c, '#fff6dc', k === undefined ? 0.35 : k);

  class Pen {
    constructor(g) { this.g = g; this.k = 1; this.lw = 4; this.tint = null; this.halo = null; this.marks = {}; g.lineJoin = g.lineCap = 'round'; }
    begin() { this.marks = {}; this.base = this.g.getTransform().inverse(); }
    col(c) { return this.halo ? this.halo : this.tint && c[0] === '#' ? mixHex(c, this.tint[0], this.tint[1]) : c; }
    // จุดอ้างอิงให้เอฟเฟกต์เกาะ: tip = ปลายอาวุธหรือมือ, mouth = ปาก, top = เหนือหัว
    mark(n, x, y) { const m = this.base.multiply(this.g.getTransform()); this.marks[n] = [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; return this; }
    ink(p, fill, lw, line) {
      const g = this.g; if (fill) { g.fillStyle = this.col(fill); p ? g.fill(p) : g.fill(); }
      let w = lw === undefined ? this.lw : lw; if (w && line === undefined) w = w > 4.6 && !fill ? w - 4.5 * (1 - this.k) : w * this.k; if (this.halo) w = (w || 0) + 9;      // k = ให้เส้นหนาเท่ากันบนจอทุกขนาดตัว เส้นรองใต้ด้าม (w > 4.6) หักเฉพาะขอบ
      if (w) { g.lineWidth = w; g.strokeStyle = this.col(line || LINE); p ? g.stroke(p) : g.stroke(); } return this;
    }
    path(d, fill, lw, line) { return this.ink(P2(d), fill, lw, line); }
    // พื้นสีมีเงาด้านขวาล่าง (แสงมาจากซ้ายบน)
    cel(d, fill, o) {
      const p = P2(d), g = this.g; o = o || {}; if (this.halo) return this.ink(p, fill);
      this.ink(p, o.dark || dark(fill), 0); g.save(); g.clip(p); g.translate(o.x === undefined ? -6 : o.x, o.y === undefined ? -5 : o.y); this.ink(p, fill, 0); g.restore();
      if (o.in) { g.save(); g.clip(p); o.in(this); g.restore(); } return this.ink(p, null, o.lw);
    }
    ell(x, y, rx, ry, fill, lw, line, rot) { const g = this.g; g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, 7); return this.ink(null, fill, lw, line); }
    dot(x, y, r, fill, lw, line) { return this.ell(x, y, r, r, fill, lw, line); }
    ball(x, y, rx, ry, fill, lw) { if (this.halo) return this.ell(x, y, rx, ry, fill, lw); this.ell(x, y, rx, ry, dark(fill), 0); const g = this.g; g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.clip(); this.ell(x - rx * 0.2, y - ry * 0.18, rx, ry, fill, 0); g.restore(); return this.ell(x, y, rx, ry, null, lw); }
    seg(pts, lw, line) { const g = this.g; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); return this.ink(null, null, lw, line); }
    poly(pts, fill, lw, line) { const g = this.g; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); return this.ink(null, fill, lw, line); }
    // แขนขาโค้ง: เส้นหนามีขอบ
    limb(x0, y0, cx, cy, x1, y1, w, c, c2) {
      const g = this.g, go = () => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); };
      go(); this.ink(null, null, w + (this.halo ? 6 : 7 * this.k), LINE); if (this.halo) return this; go(); this.ink(null, null, w, c);
      if (c2) { g.save(); g.setLineDash([w * 0.55, w * 1.1]); g.lineCap = 'butt'; go(); this.ink(null, null, w, c2); g.restore(); } return this;
    }
    at(x, y, s, fn, rot) { const g = this.g; g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (s) Array.isArray(s) ? g.scale(s[0], s[1]) : g.scale(s, s); fn(this); g.restore(); return this; }
  }

  // ------------------------------------------------------------ หน้า
  // ตา 2 ข้าง: P.eye 0 หลับ 1 ลืม, P.angry คิ้วโกรธ, P.dead ตากากบาท   o = { c: สีตาขาว, pupil, glow, lid, cool }
  // lid = สีหนัง: ตอนพักหรี่ตาจ้องเขม็ง ตอนง้างหนังตาหายไป ตาเบิกโพลง  cool = หนังตาเกือบตรง ดูนิ่งแบบมือปืน
  function eyes(p, x, y, d, s, P, o) {
    o = o || {}; if (p.halo) return;
    for (const e of [-1, 1]) {
      const ex = x + e * d;
      if (P.dead || P.hurt) p.path(`M${ex - 4 * s} ${y - 4 * s}l${8 * s} ${8 * s}M${ex + 4 * s} ${y - 4 * s}l${-8 * s} ${8 * s}`, null, 3 * s, o.glow);
      else if (o.glow) p.ell(ex, y, 4.2 * s, (P.eye < 0.5 ? 1.8 : 5.2 + P.angry) * s, o.glow, 0);
      else if (P.eye < 0.5) p.path(`M${ex - 5 * s} ${y}q${5 * s} ${4 * s} ${10 * s} 0`, null, 3 * s);
      else p.ell(ex, y, 5.4 * s, 6.4 * s, o.c || '#fff', 2.5 * s).dot(ex + 1.6 * s, y + 0.8 * s, 2.5 * s, o.pupil || LINE, 0);
      if (o.lid && P.eye >= 0.5 && P.angry <= 0.4 && !P.dead && !P.hurt) {
        const hi = o.cool ? 2.2 : 5, lo = o.cool ? 0.8 : -0.4, yl = y - (e < 0 ? hi : lo) * s, yr = y - (e < 0 ? lo : hi) * s, g = p.g;
        g.save(); g.beginPath(); g.ellipse(ex, y, 5.4 * s + 1.3, 6.4 * s + 1.3, 0, 0, 7); g.clip(); p.path(`M${ex - 9 * s} ${y - 10 * s}L${ex + 9 * s} ${y - 10 * s}L${ex + 9 * s} ${yr}L${ex - 9 * s} ${yl}Z`, o.lid, 0); g.restore();
        p.path(`M${ex - 7.4 * s} ${yl}L${ex + 7.4 * s} ${yr}`, null, 5 * s);
      }
      if (P.angry > 0.4 && !P.dead) p.path(`M${ex - 7 * s} ${y - (e < 0 ? 10 : 6) * s}L${ex + 7 * s} ${y - (e < 0 ? 6 : 10) * s}`, null, (o.lid ? 5 : 3.6) * s, o.glow);
    }
  }
  // ปาก: m 0 ปิด 1 อ้ากว้าง
  function mouth(p, x, y, w, m, o) {
    o = o || {}; if (p.halo) return; if (m < 0.12) { p.path(`M${x - w} ${y}q${w} ${w * 0.6} ${2 * w} 0`, null, 3); return; }
    const h = w * (0.35 + m * 0.95); p.ell(x, y + h * 0.25, w, h, o.c || '#5a1f33', 3);
    if (o.teeth) p.path(`M${x - w * 0.75} ${y - h * 0.4}l${w * 0.32} ${h * 0.5}l${w * 0.4} ${-h * 0.62}l${w * 0.4} ${h * 0.62}l${w * 0.34} ${-h * 0.5}z`, '#fff6dc', 2);
  }

  // ------------------------------------------------------------ โครงคน
  // o: hip neck(x,y) sh(x,y) ขนาดตัว / body arm legs hand boot สี / aw lw ความหนาแขนขา
  //    torso(p,v,P) head(p,v,P) back(p,v,P) wpn(p,P,v) off(p,P,v) = วาดชิ้นนั้น (มือเป็นจุดศูนย์กลางของ wpn/off)  v = 1 หันหน้า, -1 หันหลัง
  const HIDE = new Set(['throwbig', 'place']);             // ท่าที่ถือของอื่นอยู่ในมือ ซ่อนอาวุธก่อน
  function human(o) {
    const hip = o.hip || 22, nk = o.neck || [0, -46], sh = o.sh || [14, -41], aw = o.aw || 7, lw = o.lw || 8, gap = o.gap || 8;
    const hand = (p, side, P, v) => {
      const h = side > 0 ? P.hF : P.hB, fwd = h[0], k = o.reach || 1, x0 = sh[0] * side, y0 = sh[1], x1 = x0 + fwd * k, y1 = y0 + h[1] * k + fwd * 0.22 * v;
      const bend = (o.bend || 7) * k, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, cx = (x0 + x1) / 2 - dy / L * bend * -side, cy = (y0 + y1) / 2 + dx / L * bend * -side;
      const item = side > 0 ? o.wpn : o.off;
      const draw = () => { if (!item || (side > 0 && HIDE.has(P.style))) return; const tip = p.marks.tip; p.at(x1, y1, 1, q => item(q, P, v), side > 0 ? P.wr : (o.offRot ? P.wr * o.offRot : 0)); if (side < 0) { p.marks.tipB = p.marks.tip; p.marks.tip = tip; } };
      if (o.itemUnder) draw();
      p.limb(x0, y0, cx, cy, x1, y1, aw, side > 0 ? o.arm || o.body : o.armB || dark(o.arm || o.body, 0.18), o.band); if (!o.itemUnder) draw();
      (o.fist || ((q, r) => q.ball(0, 0, r, r, o.hand || o.skin || o.arm || o.body, 3))) && p.at(x1, y1, 1, q => (o.fist ? o.fist(q, P, v) : q.ball(0, 0, aw * 0.72 + 1.6, aw * 0.72 + 1.6, o.hand || o.arm || o.body, 3)));
      if (side > 0 && (!o.wpn || HIDE.has(P.style))) p.mark('tip', x1, y1); if (side > 0) p.mark('hand', x1, y1); else p.mark('handB', x1, y1);
    };
    const legs = (p, P, v) => {
      if (o.robe) return; const a = P.step * 6.283, s = P.stride;
      for (const side of v > 0 ? [-1, 1] : [1, -1]) { const ph = a + (side > 0 ? 0 : 3.1416), fx = side * gap + Math.sin(ph) * 9 * s, fy = -Math.max(0, Math.cos(ph)) * 7 * s - 3, bx = o.boot || dark(o.legs, 0.3); p.limb(side * gap * 0.8, -hip - 2, side * gap + (fx - side * gap) * 0.3 + 2, -hip * 0.5, fx, fy - (o.foot ? 11 : 2), lw, o.legs); if (o.foot) p.at(fx, fy, 1, q => o.foot(q, P, v)); else p.ell(fx + 3, fy + 0.5, lw * 0.95, lw * 0.6, bx, 3.4); }
    };
    return (p, P, v) => {
      if (o.under) o.under(p, v, P);
      legs(p, P, v);
      p.at(0, -hip, 1, q => {
        q.g.translate(0, hip); if (v > 0) { if (o.back) o.back(q, v, P); hand(q, -1, P, v); } else { hand(q, 1, P, v); if (o.offFront) hand(q, -1, P, v); }
        o.torso(q, v, P); if (v < 0 && o.back && !o.backUnderHead) o.back(q, v, P);
        if (v < 0 && !o.offFront) hand(q, -1, P, v);
        q.at(nk[0], nk[1], 1, h => { o.head(h, v, P); h.mark('top', 0, -(o.headH || 44)); h.mark('mouth', (o.mx === undefined ? 10 : o.mx), (o.my === undefined ? -6 : o.my)); }, P.head);
        if (v > 0) hand(q, 1, P, v);
      }, P.lean);
    };
  }
  // เสื้อและชุดยาวแบบพื้นฐาน
  const tunic = (c, belt, extra) => (p, v, P) => { p.cel('M-16 -46Q0 -50 16 -46L20 -17Q0 -9 -20 -17Z', c); if (belt) p.path('M-18.5 -25Q0 -18 18.5 -25', null, 5, belt); if (extra) extra(p, v, P); };
  const robe = (c, trim, extra) => (p, v, P) => { const s = Math.sin(P.step * 6.283) * 3 * P.stride; p.cel(`M-16 -46Q0 -50 16 -46Q23 -22 ${28 + s} -2Q${14 + s} 5 0 3Q${-14 + s} 5 ${-28 + s} -2Q-23 -22 -16 -46Z`, c); if (trim) p.path(`M${-26 + s} -8Q0 4 ${26 + s} -8`, null, 4.5, trim); if (extra) extra(p, v, P); };
  const skull = (c, more) => (p, v, P) => { p.ball(0, -17, 20, 19.5, c); if (more) more(p, v, P); };
  const blade = (L, c, o) => (p, P) => { o = o || {}; const w = o.w || 5; p.path(`M0 2L0 ${12}`, null, 8).path('M0 2L0 12', null, 3.5, o.grip || '#8a5630').cel(`M${-w} -2L${-w} ${-L}L${w * 0.4} ${-L - w * 2.2}L${w} ${-L}L${w} -2Z`, c || '#dfe3ee', { x: -w * 0.7, y: 0, lw: 3.5 }).path(`M${-w * 2.1} -1L${w * 2.1} -1`, null, 7).path(`M${-w * 2} -1L${w * 2} -1`, null, 3, o.guard || '#c9a042').mark('tip', 0, -L); };
  const pole = (L, c, topFn) => (p, P) => { p.path(`M0 26L0 ${-L}`, null, 8.5).path(`M0 26L0 ${-L}`, null, 4, c || '#8a5630'); if (topFn) p.at(0, -L, 1, topFn); p.mark('tip', 0, -L - 8); };

  // เสี้ยวดาวที่ฝังในตัวบอสทุกตัว: โตและสว่างขึ้นเมื่อ HP ลด  (x, y) = จุดที่เสียบ s = ขนาด rot = มุม 0 ชี้ขึ้น
  const shard = (p, x, y, s, P, rot) => { if (p.halo) return; const lost = 1 - (P.hp === undefined ? 1 : P.hp); p.at(x, y, s * (1 + 0.8 * lost), q => q.path('M-2 5L-13 -7L-8 -9L-9 -24L-2 -13L4 -36L8 -12L16 -19L13 -3L6 5Z', mixHex('#a98bea', '#d9c8ff', lost), 3).path('M0 1L-4 -8L-5 -15L0 -8L4 -25L4 -8Z', '#f4eeff', 0), rot || 0); };
  // รอยแตกสีดาวบางๆ ของอีลิทและมินิบอส  d = เส้นทาง SVG สั้นๆ ใกล้จุดที่ใช้โจมตี
  const crack = (p, d, w) => { if (!p.halo) p.path(d, null, w || 2.6, '#c9b2ff'); };

  const DEFS = {}, def = (name, o) => { DEFS[name] = o; };
  Object.assign(A, { Pen, LINE, mixHex, dark, lite, eyes, mouth, human, tunic, robe, skull, blade, pole, shard, crack, DEFS, def });
})(typeof self !== 'undefined' ? self : globalThis);
