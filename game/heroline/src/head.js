// head.js — หัว หน้า และผมของเจ็ดคน   sph(องศา, เงย, ระยะ) = จุดบนหัวทรงกลม  0 = กลางหน้า + = ขวาจอ
(function (root) {
  const L = root.AldriaHeroLine, { sin, cos, rad, clamp, lerp, tone, shade } = L.M, B = L.Body.prototype, CY = -96.6, RAD = 14.9, DARK = '#33202a';
  B.sph = function (f, e, r) { const q = f * rad, el = e * rad, R = RAD * (r || 1), Z = cos(el) * cos(q), X = cos(el) * sin(q), y = sin(el), d = Z * this.ca - X * this.sa, x = X * this.ca + Z * this.sa, tl = 0.26; return [x * R, CY - (y * cos(tl) - d * sin(tl)) * R * 0.95, d * cos(tl) + y * sin(tl)]; };
  B.head = function (P) {
    const g = this.g, o = this.o, { K, lk, H, lh } = this, cy = CY, R = RAD, hide = this.hide || 0; this.sh = P.sway || 0; this.blow = (P.cape[1] || 0);
    if (hide < 3) this.locks(this.hair(P), true); this.ell(0, cy, R * 1.03, R * 0.99, H[1], 6, lh); this.ell(-3, cy - 3, R * 0.9, R * 0.86, H[2], 0);
    // หน้า: ขอบหน้าบนทรงกลม ส่วนที่หันหลบไปหลังให้เกาะขอบหัว
    const lim = q => { if (q[2] > 0.02) return q; const dx = q[0], dy = q[1] - cy, n = Math.hypot(dx / R, dy / (R * 0.95)) || 1; return [dx / n, cy + dy / n]; }, V = []; for (let f = -74; f <= 74; f += 12.33) V.push([f, 34]); for (const e of [16, -4, -24, -44, -62]) V.push([74 - Math.max(0, -e - 24) * 0.3, e]); for (const f of [30, 0, -30]) V.push([f, -72]); for (const e of [-62, -44, -24, -4, 16]) V.push([-74 + Math.max(0, -e - 24) * 0.3, e]);
    const Q = V.map(([f, e]) => this.sph(f, e, o.look === 'merry' ? 1.02 : 1)); if (Q.some(q => q[2] > 0.05) && this.ca > -0.5) {
      for (const e of [-1, 1]) { const q = this.sph(e * 84, -10, 1.02); if (q[2] > -0.25) this.ell(q[0], q[1], 2.1, 3.2, K[2], 3.6, lk).ell(q[0] + 0.3, q[1] + 0.3, 0.9, 1.6, K[1], 0); }
      const d = new Path2D(); Q.map(lim).forEach((q, i) => d[i ? 'lineTo' : 'moveTo'](q[0], q[1])); d.closePath(); this.fill(d, K[2], 5, lk); g.save(); g.clip(d); g.fillStyle = K[1]; g.globalAlpha *= 0.62; g.beginPath(); g.rect(-60, -150, 120, 120); g.ellipse(-5, cy + 1, R * 0.99, R * 0.98, 0, 0, 7, true); g.fill(); g.globalAlpha *= 0.8; const s0 = this.sph(0, 25, 1); g.fillRect(-40, s0[1] - 12, 80, 13); g.restore(); this.face(P);
    }
    if (this.ca < -0.05 || this.under !== P) this.mane(P, true); this.under = null; if (hide < 3) this.locks(this.hair(P), false); this.trinket(P);      // ตัวหันหลังแล้วแต่หัวยังไม่หัน (ระหว่างเปลี่ยนทิศ): ผมยาวยังไม่ถูกวาดใต้หัว จึงวาดตรงนี้แทน ไม่งั้นหายไปแวบหนึ่ง
  };

  // ---------------- หน้า: ตา คิ้ว ปาก คนละนิสัย
  const EYE = {
    fierce: { y: -15, x: 23, brow: [1.6, -1.1, 1.7], mouth: 'M-2 0.6L-0.2 0L2.2 0.5' }, proud: { y: -14.5, x: 23, lid: 0.32, brow: [0.2, -0.9, 1.1], by: 7.6, mouth: 'M-1.8 -0.2Q0.4 0.9 2 -0.9' }, sweet: { y: -15, x: 23, big: 1.14, lash: 1, brow: [-0.6, 0.3, 1], by: 8, mouth: 'M-2 -0.4Q0 1.8 2 -0.4', lip: 1, blush: 1 },
    sleepy: { y: -15.5, x: 23, lid: 0.58, brow: [-0.8, 0.9, 1.3], by: 7.4, mouth: 'M-1.4 0.2Q0 -0.5 1.4 0.2' }, merry: { y: -14, x: 25, big: 1.12, round: 1, brow: [-0.7, -0.5, 1.9], by: 7.6, mouth: 'grin', blush: 1 }, sly: { y: -15, x: 23, lid: 0.18, tilt: 0.2, lash: 1, brow: [0.9, -1.2, 1.1], by: 7.6, mouth: 'M-2.4 0.7Q0.8 1.2 2.8 -1.2', lip: 1 }, side: { y: -15, x: 23, lid: 0.26, tilt: 0.12, lash: 1, gaze: 0.62, brow: [0.5, 0.1, 1], by: 7, mouth: '' }
  };
  B.face = function (P) {
    const o = this.o, g = this.g, { lk, lh, K } = this, E = EYE[o.look] || EYE.fierce, act = P.act, put = (f, e, fn) => { const q = this.sph(f, e, 1); if (q[2] < 0.16) return; g.save(); g.translate(q[0], q[1]); const k = Math.cos(f * rad) * this.ca - Math.sin(f * rad) * this.sa; g.scale(clamp(0.34 + 0.72 * k, 0.35, 1) * 0.95, 0.95); fn(k); g.restore(); }, shut = this.shut || P.shut;
    if (E.blush) for (const e of [-1, 1]) put(e * 40, -30, () => { g.globalAlpha *= 0.5; this.ell(0, 0, 3, 1.7, '#f08a7a', 0); });
    for (const e of [-1, 1]) {
      put(e * E.x, E.y, () => {
        const z = E.big || 1; g.scale(z * 1.06, z * 1.06); if (E.tilt) g.rotate(-e * E.tilt); if (shut) { this.line(P.shut ? 'M-2.2 -1.4L2 0.2L-2.2 1.6'.replace(/-?2\.2|2 /g, v => v) : 'M-2.4 0.4Q0 2 2.4 0.4', 1.5, DARK); return; }
        const w = E.round ? 2.2 : 1.95, top = -3.5 + (act ? E.lid * 0.4 || 0 : E.lid || 0) * 6.4, x = E.gaze || 0; this.fill(`M${-w - 0.35} ${top}L${w + 0.35} ${top}L${w} 2.8Q0 4 ${-w} 2.8Z`, '#fff8ee', 0); this.fill(`M${-w + x} ${top}L${w + x * 0.4} ${top}L${w - 0.2 + x * 0.4} 2.8Q0 3.7 ${-w + 0.2 + x} 2.8Z`, DARK, 0).fill(`M${-w + 0.6 + x} ${Math.max(top, -0.6)}L${w - 0.6 + x * 0.4} ${Math.max(top, -0.6)}L${w - 0.8 + x * 0.4} 2.4Q0 3 ${-w + 0.8 + x} 2.4Z`, o.eye, 0).fill(`M${-w + 1 + x} 1.2L${w - 0.9 + x * 0.4} 1.2L${w - 1 + x * 0.4} 2.3Q0 2.8 ${-w + 1.1 + x} 2.3Z`, tone(o.eye, 0.45), 0);
        if (top < -1.4) this.ell(-0.7 + x * 0.5, Math.max(-1.9, top + 1.2), 0.85, 1, '#ffffff', 0); this.line(`M${-w - 0.7} ${top}L${w + 0.7} ${top}`, E.lid ? 1.6 : 1.3, DARK); if (E.lash) this.line(`M${e * w} ${top}L${e * (w + 1.7)} ${top - 1.1}`, 1.1, DARK); if (E.lid > 0.3) this.line(`M${-w} ${top - 1.5}Q0 ${top - 2.3} ${w} ${top - 1.5}`, 0.8, tone(o.skin, -0.34));
      });
      const b = act ? [1.9, -1.2, Math.max(1.3, E.brow[2])] : E.brow; put(e * (E.x + 1), E.y + (E.by || 6.6) * 2.9, () => this.line(`M${-e * 3} ${b[0]}Q0 ${(b[0] + b[1]) / 2 - 0.7} ${e * 3.1} ${b[1]}`, b[2], lh));
    }
    if (o.ex && o.ex.includes('scar')) put(37, -33, () => this.line('M-2.4 -2.2L2.2 2.4', 1.5, tone(o.skin, -0.4)).line('M-1.4 1.2L1 -1.2', 1.1, tone(o.skin, -0.4)));
    put(2, -29, () => this.line('M-0.4 0L0.6 0.3', 1, tone(o.skin, -0.3))); if (o.neck === 'mask' && !P.shout) return;
    put(0, o.look === 'merry' ? -42 : -43, () => { if (P.shout) this.ell(0, 0, 2.5, 2.3, '#7a2a34', 1.4, lk).ell(0, 1.1, 1.4, 0.9, '#e07a72', 0); else if (E.mouth === 'grin') this.fill('M-3.4 -1.2Q0 0.2 3.4 -1.2Q2.8 2.8 0 2.8Q-2.8 2.8 -3.4 -1.2Z', '#7a2a34', 1.6, lk).fill('M-2 -0.8L-0.6 -0.5L-1.3 1Z', '#fff', 0).ell(0.5, 1.8, 1.4, 0.7, '#e07a72', 0); else { this.line(E.mouth, E.lip ? 1.5 : 1.2, E.lip ? '#b8485a' : tone(o.skin, -0.45)); } }); void K; void lerp;
  };

  // ---------------- ปอยผม: โคน [องศา, เงย] ปลาย [องศา, เงย, ระยะ] กว้าง โค้ง [สีปลาย]   เรียงตามความลึก ขอบรวมชุดเดียว
  B.locks = function (A0, rear) {
    const { H, lh } = this, A = []; for (const [f, e, f2, e2, r2, w0, bend] of A0) {
      const a = this.sph(f, e, 1), b = this.sph(f2, e2, r2), d = (a[2] + b[2]) / 2; if ((d < 0) !== rear) continue; const w = w0 * 0.59, dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, nx = -dy / n * w, ny = dx / n * w, mx = lerp(a[0], b[0], 0.5) + (bend || 0) * nx * 0.4 + a[0] * 0.08, my = lerp(a[1], b[1], 0.5) + (bend || 0) * ny * 0.4 - 2;
      A.push({ h: new Path2D(`M${a[0] + nx} ${a[1] + ny}Q${mx + nx * 0.9} ${my + ny * 0.9} ${b[0]} ${b[1]}Q${mx - nx * 0.9} ${my - ny * 0.9} ${a[0] - nx} ${a[1] - ny}Q${a[0] - dx / n * w * 0.9} ${a[1] - dy / n * w * 0.9} ${a[0] + nx} ${a[1] + ny}Z`), d, a, b, mx, my, nx, ny, lit: (a[0] + b[0]) * -0.02 + 1.6 * (CY - (a[1] + b[1]) / 2) * 0.022 });
    }
    A.sort((p, q) => p.d - q.d); const all = new Path2D(); for (const q of A) all.addPath(q.h); if (A.length) this.fill(all, H[2], 5, lh); if (!rear && this.ca < -0.2) this.ell(0, CY - 5, RAD * 0.74, RAD * 0.62, H[1], 0);      // ด้านหลังหัว: อุดช่องระหว่างปอยที่เห็นเป็นรูดำ
    for (const q of A) { this.fill(q.h, shade(H, 0.6 + q.lit * 0.5), 0.7, H[1]); if (q.lit > -0.2) this.line(`M${lerp(q.a[0], q.mx, 0.25) - 0.8} ${lerp(q.a[1], q.my, 0.25) - 0.6}Q${q.mx - 0.8} ${q.my - 0.8} ${lerp(q.mx, q.b[0], 0.45)} ${lerp(q.my, q.b[1], 0.45)}`, 1.5, q.lit > 0.1 ? H[4] : H[3]).line(`M${lerp(q.a[0], q.mx, 0.4) + q.nx * 0.5} ${lerp(q.a[1], q.my, 0.4) + q.ny * 0.5}L${lerp(q.mx, q.b[0], 0.6) + q.nx * 0.15} ${lerp(q.my, q.b[1], 0.6) + q.ny * 0.15}`, 1.1, q.lit > 0.1 ? H[3] : H[1]); }
  };
  const both = (L, A) => { for (const q of A) { L.push(q); L.push([-q[0], q[1], -q[2], ...q.slice(3)]); } };
  B.hair = function (P) {
    const st = this.o.style, b = 0.012 * (P.sway || 0) * 0.6, R = [], hide = this.hide || 0; void P;
    const crown = (r, w) => { for (const f of [150, 90, 30, -30, -90, -150]) R.push([f, 80, f + 6, 26, r, w]); };
    if (st === 'spiky') {
      R.push([180, 0, 183, -40, 1.16 + b, 7]); both(R, [[140, 0, 143, -40, 1.16 + b, 7], [104, 0, 106, -40, 1.16 + b, 7], [136, 26, 136, -10, 1.44 + b, 7.6], [96, 26, 96, -12, 1.3 + b, 7.6]]); R.push([180, 26, 180, -8, 1.42 + b, 7.6]);
      for (const [f, f2, e2, r] of [[158, 164, 26, 1.62], [-158, -164, 24, 1.6], [112, 116, 28, 1.6], [-112, -116, 28, 1.6], [72, 82, 36, 1.5], [-72, -82, 36, 1.5]]) R.push([f, 44, f2, e2, r + b + 0.06, 7.6]);
      for (const [f, f2, e2, r] of [[180, 180, 58, 1.66], [120, 124, 62, 1.6], [-120, -124, 62, 1.62], [58, 70, 62, 1.52], [-50, -66, 60, 1.56], [6, -6, 74, 1.5]]) R.push([f, 70, f2, e2, r + b, 7.8]);
      for (const [f, f2, e2, w] of [[-66, -72, -4, 5.4], [68, 73, -6, 5.4], [-46, -58, 18, 6], [-24, -40, 20, 6.6], [2, -14, 21, 7], [24, 12, 27, 6.4], [42, 38, 22, 6], [57, 60, 12, 5.6]]) R.push([f, 56, f2, e2, 1.09 + b * 0.5, w, 0.4]);
    } else if (st === 'fluff') {               // ผมฟูเป็นก้อน ตั้งขึ้นเป็นพุ่ม
      R.push([180, 10, 180, -36, 1.18, 8]); both(R, [[146, 10, 150, -34, 1.2 + b, 8], [110, 14, 112, -30, 1.18 + b, 7.4], [150, 40, 160, 6, 1.42 + b, 8.4, 0.6], [104, 40, 108, 8, 1.4 + b, 8, 0.6], [78, 30, 82, -16, 1.2, 5.4], [140, 62, 146, 44, 1.62 + b, 9, 0.7], [92, 60, 98, 42, 1.56 + b, 9, 0.7]]);
      for (const [f, f2, e2, r] of [[180, 176, 66, 1.72], [130, 126, 74, 1.76], [-124, -130, 72, 1.74], [64, 60, 66, 1.68], [-60, -66, 64, 1.7], [30, 40, 60, 1.6], [-28, -36, 60, 1.62], [0, 6, 78, 1.8]]) R.push([f, 66, f2, e2, r + b, 9.4, 0.8]);
      for (const [f, f2, e2, w] of [[-52, -62, 30, 7], [-20, -30, 34, 7.4], [12, 2, 36, 7.4], [40, 46, 32, 7]]) R.push([f, 58, f2, e2, 1.16 + b, w, 0.6]);
    } else if (st === 'part') {                // ผมยุ่งปรกตา แสกข้าง ปลายงอนออก
      R.push([180, 10, 178, -46, 1.2, 9]); both(R, [[148, 14, 156, -44, 1.26 + b, 8.4, 0.4], [116, 14, 124, -38, 1.28 + b, 7.6, 0.4], [92, 24, 101, -28, 1.24 + b, 6.6, 0.5], [76, 30, 82, -22, 1.15, 5]]); crown(1.12, 11);
      R.push([170, 74, 196, 62, 1.5 + b, 5, 0.8], [150, 70, 120, 58, 1.42 + b, 5.4, -0.8]); for (const [f, f2, e2, w, q] of [[-20, -66, 6, 7, -0.5], [-14, -50, -3, 7.4, -0.5], [-8, -30, -12, 8, -0.4], [-2, -10, -4, 7, -0.3], [8, 18, 4, 7.2, 0.4], [16, 40, 6, 7.2, 0.5], [22, 60, 2, 6.4, 0.5]]) R.push([f, 60, f2, e2, 1.1 + b * 0.5, w, q]);
    } else if (st === 'pony') {                // รวบหางม้าสูง หน้าม้าปัดข้าง
      R.push([180, 6, 180, -28, 1.06, 9]); both(R, [[146, 12, 150, -26, 1.06, 9], [112, 20, 120, -14, 1.05, 8]]); for (const f of [180, 140, -140, 100, -100, 60, -60]) R.push([f, 6, 180, 48, 1.12, 9.6]); both(R, [[80, 36, 84, -46, 1.16 + b, 4.6, 0.4]]);
      for (const [f, f2, e2, w, q] of [[34, -58, 8, 6.4, -0.6], [36, -36, 7, 7, -0.6], [38, -12, 9, 7.4, -0.5], [40, 14, 14, 7, -0.3], [44, 52, 10, 6.4, 0.4], [46, 66, -4, 5, 0.4]]) R.push([f, 62, f2, e2, 1.09 + b * 0.5, w, q]);
    } else if (st === 'bob') {                 // บ๊อบสั้นเท่าคาง ปลายงุ้มเข้า หน้าม้าตัดตรง
      for (const f of [180, 152, -152, 124, -124]) R.push([f, 40, f, -48, 1.2 + b, 10.4, 0.2]); both(R, [[98, 40, 96, -52, 1.24 + b, 8, 0.4], [84, 44, 74, -58, 1.2 + b, 6, 0.6]]); crown(1.12, 11.4); for (const [f, f2, e2, w] of [[-58, -56, 2, 6.4], [-40, -39, 1, 7], [-20, -20, 0, 7.4], [0, 0, 0, 7.4], [20, 20, 0, 7.4], [40, 39, 1, 7], [58, 56, 2, 6.4]]) R.push([f, 56, f2, e2, 1.09, w, 0.1]);
    } else if (st === 'wave') {                // ลอนใหญ่ แสกข้างมีวอลลุ่ม
      R.push([180, 40, 180, -30, 1.14, 10]); both(R, [[150, 40, 152, -30, 1.16, 10], [118, 40, 124, -34, 1.22 + b, 9, 0.5], [92, 44, 102, -42, 1.32 + b, 7, 0.9], [78, 40, 88, -56, 1.3 + b, 4.8, -0.9]]); crown(1.16, 12);
      for (const [f, f2, e2, w, q] of [[-26, -70, 0, 7, -0.8], [-24, -52, 8, 7.4, -0.7], [-20, -30, 13, 7.4, -0.5], [-16, -4, 15, 7.4, 0.5], [-12, 22, 12, 7.8, 0.7], [-8, 46, 9, 7.6, 0.8], [0, 68, 0, 7, 0.9]]) R.push([f, 64, f2, e2, 1.12 + b * 0.5, w, q]);
    } else {                                   // long: ยาวตรงเรียบ แสกกลาง
      for (const f of [180, 150, -150, 120, -120]) R.push([f, 40, f, -30, 1.1, 10]); both(R, [[98, 44, 98, -44, 1.13 + b, 5.6, 0.2], [80, 46, 80, -62, 1.13 + b, 4.4, 0.3]]); crown(1.07, 11);
      for (const [f, f2, e2, w, q] of [[-4, -66, -2, 6, -0.5], [-3, -48, 7, 6.6, -0.5], [-3, -28, 16, 6.8, -0.3], [3, 28, 16, 6.8, 0.3], [3, 48, 7, 6.6, 0.5], [4, 66, -2, 6, 0.5]]) R.push([f, 62, f2, e2, 1.07 + b * 0.5, w, q]); R.push([0, 74, 9, 22, 1.12, 3.6, 0.5]);
    }
    if (!hide) return R; if (hide < 1) return R.map(q => q[4] > 1.24 ? [...q.slice(0, 4), 1.24 + (q[4] - 1.24) * 0.45, ...q.slice(5)] : q);
    // ใส่หมวก: ปอยที่จะทะลุหมวกหายไป หน้าม้าถูกหมวกกดลงมาให้โผล่ใต้ขอบ จึงยังจำทรงผมของแต่ละคนได้   ฮู้ด (2) เหลือเฉพาะหน้าม้า
    const fringe = q => q[1] >= 54 && q[1] < 66 && Math.abs(q[2]) < 76 && q[3] < 40 && q[4] < 1.24; return R.filter(q => fringe(q) || hide < 2 && q[4] < 1.3 && q[3] < 45).map(q => fringe(q) && q[3] > 8 ? [q[0], q[1], q[2], 8 + (q[3] - 8) * 0.35, ...q.slice(4)] : q);
  };
  // ---------------- ผมหลังส่วนที่ยาว (อยู่ใต้หัว ทับผ้าคลุม)   on = เรียกจากหัวตอนหันหลัง
  B.mane = function (P, on) {
    if (!on) this.under = P; const st = this.o.style, { H, lh } = this, sy = P.sway, cz = P.cape[1], sit = P.sit ? 0.72 : 1; if (this.hide > 2) return; const R0 = this.R, n = on ? null : this.neckAt(P.tw), a0 = n ? [n[0], n[1] + 84.3] : [0, 0]; if (on) this.R = Object.assign({}, R0, { hx: 0, hz: 0, lx: 0, lz: 0, drop: 0, dip: 0 }); try {
    if (st === 'pony') { // หางม้า 3 เส้นจากท้ายทอยบน
      const a = this.sph(180, 42, 1.12); a[0] += a0[0]; a[1] += a0[1]; for (const [x, y, z, w, i] of [[-5, -58, -28, 7, 1], [5.5, -62, -27, 7, 1], [0, -53, -31, 8.4, 2]]) { const c = this.pt(x + sy * 1.8, y - cz * -0.0 + (cz < 0 ? cz * 0.7 : 0), z + cz * 1.3), m = this.pt(x * 1.5 + sy * 0.5, -84, -32 + cz * 0.6), nx = w * 0.9, d = `M${a[0] - 2} ${a[1]}C${a[0] - 3} ${a[1] - 6} ${m[0] - nx} ${m[1] - 9} ${m[0] - nx * 0.9} ${m[1]}Q${m[0] - nx * 0.8} ${lerp(m[1], c[1], 0.6)} ${c[0]} ${c[1]}Q${m[0] + nx * 1.1} ${lerp(m[1], c[1], 0.6)} ${m[0] + nx * 0.9} ${m[1]}C${m[0] + nx} ${m[1] - 9} ${a[0] + 3} ${a[1] - 6} ${a[0] + 2} ${a[1]}Z`; this.fill(d, H[i], 5, lh).line(`M${m[0] - nx * 0.4} ${m[1] - 6}Q${m[0] - nx * 0.5} ${lerp(m[1], c[1], 0.4)} ${lerp(m[0], c[0], 0.7)} ${lerp(m[1], c[1], 0.7)}`, 1.7, H[i + 1]).line(`M${m[0] + nx * 0.4} ${m[1] - 4}Q${m[0] + nx * 0.4} ${lerp(m[1], c[1], 0.4)} ${lerp(m[0], c[0], 0.76)} ${lerp(m[1], c[1], 0.76)}`, 1.3, H[i - 1]); }
      this.ell(a[0], a[1], 4.4, 3.8, this.D[2], 4, this.ld).ell(a[0] - 1, a[1] - 1, 2, 1.6, this.D[4], 0); return;
    }
    if (st !== 'long' && st !== 'wave') return; const wv = st === 'wave', w = (f, j) => [1 + (wv ? 0.05 : 0.03) * j * cos(f * (wv ? 6 : 8) + (wv ? j * 1.7 : 0)), j === 3 ? (wv ? 4.6 : 3.4) * cos(f * (wv ? 6 : 8) + 0.6) : 0], mv = j => { const k = j / 3; return [sy * 0.7 * k * k, cz * 0.8 * k * k - 1.5 * k]; };
    this.lathe(wv ? [[-103, 15.6, 14.6, -1], [-86, 20, 17.6, -2], [-70, 22.6, 18, -5], [-54, 19, 17, -8]] : [[-103, 15.5, 14.6, -1], [-86, 18, 16.6, -2], [-68, 18.6, 16.6, -5], [-46 * sit - 45 * (1 - sit), 16, 16, -8]], H, lh, { from: on ? 94 : 100, to: on ? 266 : 260, n: 30, wave: w, move: mv, fold: wv ? 6 : 8, inner: H[0], lw: 3 }); const Q = this.P, N = this.N;
    for (const i of [4, 8, 12, 16, 20, 24]) if (N[i][1] > 0.12) { const q = Q[i]; this.line(`M${q[0][0]} ${q[0][1]}Q${q[1][0]} ${q[1][1]} ${q[2][0]} ${q[2][1]}L${lerp(q[2][0], q[3][0], 0.7)} ${lerp(q[2][1], q[3][1], 0.7)}`, 1.9, i % 8 ? H[1] : H[0]); } for (const i of [6, 10, 14]) if (N[i][1] > 0.3) { const q = Q[i]; this.line(`M${q[1][0]} ${lerp(q[0][1], q[1][1], 0.6)}L${q[1][0]} ${lerp(q[1][1], q[2][1], 0.35)}`, 3, H[3]); }
    } finally { this.R = R0; }
  };

  // ---------------- ของบนหัวประจำตัว
  B.trinket = function () {
    if (this.hide) return; const g = this.g, { G, C, W, T, lg, lc, lw, lt } = this, s = this.star0, at = (f, e, r, fn, min) => { const q = this.sph(f, e, r); if (q[2] < (min === undefined ? 0.05 : min)) return; g.save(); g.translate(q[0], q[1]); g.scale(clamp(0.45 + 0.6 * q[2], 0.45, 1), 1); fn(q); g.restore(); };
    // เส้นคาดรอบหัว เห็นเฉพาะด้านหน้า
    const ring = (e0, r, w, A, l, from, to, bend) => { const p = []; for (let f = from; f <= to; f += 8) { const q = this.sph(f, e0 + (bend || 0) * cos(f * rad), r); p.push(q); } let d = '', on = 0; for (const q of p) { if (q[2] > -0.08) { d += (on ? 'L' : 'M') + q[0] + ' ' + q[1]; on = 1; } else on = 0; } if (d) this.line(d, w + 2.8, l).line(d, w, A[2]).line(d.replace(/([ML])(-?[\d.e-]+) (-?[\d.e-]+)/g, (m, c, x, y) => c + x + ' ' + (y - w * 0.22)), w * 0.3, A[4]); };
    for (const e of this.o.ex || []) {
      if (e === 'circlet') { ring(24, 1.14, 2.2, G, lg, -100, 100, -4); at(0, 22, 1.17, () => { this.fill('M0 -8L3.4 -1L0 4L-3.4 -1Z', G[3], 3, lg).fill('M0 -4.4L1.8 -0.6L0 2.4L-1.8 -0.6Z', s, 0); }); for (const a of [-26, 26]) at(a, 25, 1.17, () => this.fill('M0 -5L2 0L0 2L-2 0Z', G[3], 2.4, lg)); }
      if (e === 'flower') at(58, 30, 1.24, () => { for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; this.ell(Math.cos(a) * 3.8, Math.sin(a) * 3.8, 3.2, 3.2, W[3], 2.8, lw); } for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; this.ell(Math.cos(a) * 3.6, Math.sin(a) * 3.6, 2.9, 2.9, '#ffe6ee', 0).line(`M${Math.cos(a) * 1.6} ${Math.sin(a) * 1.6}L${Math.cos(a) * 4} ${Math.sin(a) * 4}`, 1.2, C[3]); } this.ell(0, 0, 2.1, 2.1, G[3], 1.8, lg); });
      if (e === 'mask') { ring(44, 1.16, 3.4, C, lc, -180, 180, 4); for (const a of [-20, 20]) at(a, 44, 1.2, () => this.fill('M-6 -3Q0 -5.4 6 -3Q6.4 3 1.4 4.4Q-5.6 4.4 -6 -3Z', this.D[2], 3, this.ld).line('M-3 0.4Q0 2.6 3 0.4', 1.4, W[3])); }
      if (e === 'band') { ring(26, 1.15, 5, C, lc, -180, 180, 2); at(0, 27, 1.18, () => this.line('M-3 -2L3 2M3 -2L-3 2', 1.6, W[3])); const q = this.sph(180, 24, 1.16); if (this.ca < 0.2) for (const k of [-1, 1]) this.line(`M${q[0]} ${q[1]}Q${q[0] + k * 6} ${q[1] + 2} ${q[0] + k * 8 + this.sh} ${q[1] + 11}`, 6, lc).line(`M${q[0]} ${q[1]}Q${q[0] + k * 6} ${q[1] + 2} ${q[0] + k * 8 + this.sh} ${q[1] + 11}`, 3.4, C[k > 0 ? 1 : 3]); }
      if (e === 'coins') for (const a of [-86, 86]) { const q = this.sph(a, -34, 1.1); if (q[2] > -0.2) this.line(`M${q[0]} ${q[1] - 4}L${q[0]} ${q[1]}`, 1.4, lg).ell(q[0], q[1] + 2.6, 2.9, 3.1, G[3], 2.6, lg).ell(q[0], q[1] + 2.6, 1.3, 1.5, null, 1.2, G[1]); }
      if (e === 'pin') at(-46, 16, 1.18, () => this.line('M-3.4 -1.6L3.4 1.6M-3.2 1.8L3.6 -1.4', 3.6, lg).line('M-3.4 -1.6L3.4 1.6M-3.2 1.8L3.6 -1.4', 1.8, G[3]));
    }
    void T; void lt;
  };
})(typeof self !== 'undefined' ? self : globalThis);
