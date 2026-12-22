// body.js — ตัว ขา แขน และชุดของอัศวินเจ็ดบาป   ชิ้นไหนใส่แบบไหนอยู่ใน sins.js
(function (root) {
  const L = root.AldriaHeroLine, { sin, cos, PI, rad, clamp, lerp, tone, ink, ramp, mix } = L.M, CREAM = '#f6ead2';
  class Body extends L.Pen {
    // วาดทั้งตัวที่ 0,0 = เท้า   yaw 0 = หันหน้าเข้าหาจอ ถึง PI = หันหลัง   S = พิกเซลจริงต่อหน่วย (ใช้กับอาวุธ)
    paint(g, P, yaw, S, kit) {
      this.g = g; this.P0 = P; const o = this.o, a = yaw + P.turn; this.R = Object.assign({ a, ca: cos(a), sa: sin(a) }, P.R); this.turnTo(0); const { ca, sa } = this, tw = P.tw || 0, back = cos(a + tw) < -0.05, _ = 0; void _; g.lineJoin = g.lineCap = 'round';
      if (!this.C) { const R = (k, c, d) => { this[k] = ramp(c); this['l' + k.toLowerCase()] = ink(c, d); }; R('C', o.c, 0.62); R('D', o.c2, 0.62); R('S', o.steel, 0.6); R('G', o.trim, 0.62); R('U', o.under, 0.5); R('T', o.leather, 0.62); R('K', o.skin, 0.6); R('W', CREAM, 0.62); R('H', o.hair, 0.62); this.star0 = o.star; }
      const W = P.W || [], put = (w, x) => { const q = this.pr(w.o); if (kit) kit.weapon(g, w, ca, sa, q[0], q[1] + (x || 0), S, P); }, mid = P.R.hz * ca - P.R.hx * sa + (P.R.lz * ca - P.R.lx * sa) * 0.6, deep = w => this.depth(P, w, kit);
      for (const w of W) if (w.at === 'ground') put(w); g.save(); if (P.spin) { g.translate((P.slide || 0), -(P.lift || 0) - P.pivot); g.rotate(P.spin * rad); g.translate(0, P.pivot); }
      const sling = () => { for (const w of W) if (w.at === 'back') put(w); }, hips = f => { for (const w of W) if (w.at === 'hip' && (deep(w) + (w.o[0] * -sa + 0) * 0 >= 0) === f) put(w); }, held = W.filter(w => w.at === 'hand').map(w => ({ w, d: deep(w) }));
      // มองจากข้างหลัง: มือไหนกำอาวุธที่อยู่ชั้นบน วาดกำปั้นทับด้ามอีกครั้ง ไม่งั้นด้ามดูเหมือนแปะบนผ้าคลุม
      const grab = i => held.some(h => { if (h.d < 1) return false; const q = P.ra[i][2], e = kit.reach(h.w), d = e.tip.map((v, j) => v - e.end[j]), l = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1, t = clamp(((q[0] - e.end[0]) * d[0] + (q[1] - e.end[1]) * d[1] + (q[2] - e.end[2]) * d[2]) / l, 0, 1); return Math.hypot(e.end[0] + d[0] * t - q[0], e.end[1] + d[1] * t - q[1], e.end[2] + d[2] * t - q[2]) < 7; });
      const legs = () => { for (const i of [0, 1].sort((u, v) => this.pr(P.rl[u][2])[2] - this.pr(P.rl[v][2])[2] + (this.pr(P.rl[u][1])[2] - this.pr(P.rl[v][1])[2]) * 0.3)) this.leg(i, P); }, low = () => { for (const h of held) if (h.d < 1) put(h.w); }, high = () => { for (const h of held) if (h.d >= 1) put(h.w); };
      const arms = [0, 1].map(i => ({ i, d: (this.pr(P.ra[i][0])[2] + this.pr(P.ra[i][2])[2]) * 0.6 - mid * 1.2 })), rear = arms.filter(q => q.d < -1), front = arms.filter(q => q.d >= -1), on = kit && kit.worn || {}, more = kit && kit.extra, wear = (what, side) => kit.wear(g, P, ca, sa, S, what, side), hair = () => { this.turnTo(tw).mane(P); this.turnTo(0); };
      if (on.top) {                          // เสื้อของระบบเดิม (suit.js)  ไม่ได้ใส่กางเกง = ขาและชายเสื้อวาดเอง
        const all = on.bottom ? 'all' : 'top', grip = held.some(h => h.d >= 1) ? front.map(q => q.i).filter(i => i || !on.shield) : []; if (!back) { sling(); if (!on.bottom) wear(all, 1); hair(); } hips(false); if (!on.bottom) legs(); low(); if (!on.bottom) this.body(P, 'low'); wear(all, back || on.bottom ? 0 : 2); hips(true); if (back) sling(); this.top(P, tw, S, kit, true); high(); { const q = back ? grip.filter(grab) : grip; if (q.length) kit.hands(g, P, ca, sa, S, q); } g.restore(); return this;
      }
      if (!back) sling(); if (more) wear('more', 1); if (!back) { this.turnTo(tw).behind(P); hair(); }
      hips(false); if (on.bottom) wear('bottom', 0); else legs();
      for (const q of rear) this.arm(q.i, P); low(); this.body(P, on.bottom ? 'high' : ''); hips(true);
      if (back) { for (const q of front) this.arm(q.i, P); this.turnTo(tw).behind(P); this.turnTo(0); sling(); if (more) wear('more', 2); }
      this.top(P, tw, S, kit); high(); if (back) for (const q of front) if (grab(q.i)) this.fist(q.i, P); if (!back) { for (const q of front) this.arm(q.i, P); if (more) wear('more', 2); } g.restore(); return this;
    }

    // ความลึกของอาวุธเทียบกลางตัว: 1 ขึ้นไป = วาดทับตัวและหัว  ต่ำกว่านั้น = วาดก่อนตัว
    depth(P, w, kit) { if (!kit) return 0; const R = this.R, f = kit.over && kit.over(P, w, R.a); if (f) return f * 99; const e = kit.reach(w), mid = R.hz * R.ca - R.hx * R.sa + (R.lz * R.ca - R.lx * R.sa) * 0.6; return this.pr(w.o)[2] + 0.35 * (this.pr(e.tip)[2] - this.pr(w.o)[2]) - mid; }
    // หัว คอ และหมวก
    top(P, tw, S, kit, bare) {
      const g = this.g;
      g.save(); if (!bare) this.turnTo(tw).collar(P, false); const n = this.neckAt(tw), ly = P.look === undefined ? tw : P.look; this.turnTo(ly); const c1 = this.ca, s1 = this.sa; g.translate(n[0] + s1 * 1.5, n[1] + 84.3 + P.head); if (P.roll) { g.translate(0, -84); g.rotate(clamp((P.roll[0] * c1 + P.roll[1] * s1), -20, 20) * rad); g.translate(0, 84); }
      this.face34(); this.hide = kit && kit.hat ? kit.hides : 0; if (kit && kit.top) kit.cap(g, this, S, true); this.head(P); if (kit && kit.top) kit.cap(g, this, S, false); g.restore(); this.turnTo(0);
    }
    // หน้าด้านข้างหันมาหาจอนิดหนึ่ง ให้เห็นตาทั้งสองข้างเกือบเต็ม
    face34() { const s1 = this.sa, c1 = this.ca, q = Math.abs(s1); if (q > 0.9 && c1 > -0.5) { const y = Math.atan2(s1, c1) - Math.sign(s1) * 0.36 * (q - 0.9) / 0.1; this.ca = cos(y); this.sa = sin(y); } return this; }
    neckAt(tw) { this.turnTo(tw || 0); return this.pt(0, -76, 0); }
    // ---------------- ขา
    leg(i, P) {
      const { U, S, G, T, C, D, lu, ls, lg, lt, lc, ld } = this, [hip, kn, an, toe, heel] = P.rl[i].map(q => this.pr(q)), k = this.o.leg, fem = this.o.fem, L4 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
      const shoe = (A, l, sole, w) => { w = w || 1; const f = `M${heel[0]} ${heel[1]}L${toe[0]} ${toe[1]}`; this.line(`M${heel[0]} ${heel[1] + 1.8}L${toe[0]} ${toe[1] + 1.8}`, 14.4 * w, sole).line(f, 13.4 * w, l).line(f, 9.8 * w, A[1]).line(`M${heel[0] - 1.2} ${heel[1] - 1.4}L${toe[0] - 1.2} ${toe[1] - 1.4}`, 5.6 * w, A[3]); }, md = L4(heel, toe, 0.62), top = toe[2] > heel[2] - 4;
      const cuff = (p, w, y, A, l, d) => { this.line(`M${p[0] - w} ${p[1] + y}Q${p[0]} ${p[1] + y + d} ${p[0] + w} ${p[1] + y}`, 6, l).line(`M${p[0] - w + 0.4} ${p[1] + y}Q${p[0]} ${p[1] + y + d} ${p[0] + w - 0.4} ${p[1] + y}`, 2.9, A[2]); };
      if (k === 'puffy') { const m = L4(kn, an, 0.12), b = L4(hip, kn, 0.55); this.tube(hip, b, m, 14.5, D[1], ld, D[2]); this.ell(m[0], m[1] - 1.5, 8.6, 6.4, D[1], 5.4, ld).ell(m[0] - 1.5, m[1] - 2.8, 6, 4, D[2], 0).line(`M${m[0] - 5} ${m[1] + 1}Q${m[0] - 3} ${m[1] - 3} ${m[0] - 3.4} ${m[1] - 5}M${m[0] + 4} ${m[1] + 2}Q${m[0] + 2.4} ${m[1] - 2} ${m[0] + 3} ${m[1] - 5}`, 1.4, D[0]); }
      else { this.tube(hip, hip, kn, fem ? 9.4 : 10.4, U[1], lu, U[2]); const p = L4(hip, kn, 0.35); this.line(`M${p[0] - 3.4} ${p[1]}Q${p[0]} ${p[1] + 3} ${p[0] + 3.4} ${p[1]}`, 1.4, U[0]); }
      if (k === 'steel') {
        shoe(S, ls, lt); if (top) this.line(`M${md[0] - 4.6} ${md[1] - 1}Q${md[0]} ${md[1] + 3} ${md[0] + 4.6} ${md[1] - 1}`, 1.7, ls); const d = `M${kn[0]} ${kn[1] + 2}L${an[0]} ${an[1]}`; this.line(d, 13.8, ls).line(d, 10.2, S[1]).line(`M${kn[0] - 2} ${kn[1] + 2}L${an[0] - 1.6} ${an[1]}`, 5.4, S[2]).line(`M${kn[0] - 3.6} ${kn[1] + 3}L${an[0] - 2.8} ${an[1] - 1}`, 1.7, S[4]); cuff(an, 5.4, -1, G, lg, 3.4);
        if (kn[2] > -9) { const kx = kn[0] + this.sa * 2.4; this.ell(kx, kn[1], 5.6, 5.6, S[2], 4.6, ls).ell(kx - 1.2, kn[1] - 1.4, 2.8, 2.5, S[4], 0); if (this.ca > -0.2) this.ell(kx + this.sa * 1.5, kn[1] + 0.8, 1.9, 1.9, G[2], 2, lg); } else cuff(kn, 6, 1, G, lg, 3);
      } else {
        const A = k === 'heel' ? C : T, l = k === 'heel' ? lc : lt, t = k === 'puffy' ? 0.42 : k === 'heel' ? -0.12 : k === 'wrap' ? 0.3 : 0.16, a = L4(kn, an, t), w = k === 'heel' ? 9 : k === 'wrap' ? 9 : 11.4; shoe(A, l, k === 'heel' ? lt : l, k === 'heel' || k === 'wrap' ? 0.88 : 1); if (top) this.line(`M${md[0] - 4} ${md[1] - 2.4}Q${md[0]} ${md[1] + 1.4} ${md[0] + 4} ${md[1] - 2.4}`, 1.5, A[0]);
        const d = `M${a[0]} ${a[1]}L${an[0]} ${an[1]}`; this.line(d, w + 3.8, l).line(d, w, A[1]).line(`M${a[0] - 1.8} ${a[1]}L${an[0] - 1.4} ${an[1]}`, w * 0.5, A[2]).line(`M${a[0] - 3.2} ${a[1] + 2}L${an[0] - 2.4} ${an[1] - 2}`, 1.6, A[3]);
        if (k === 'wrap') { for (const q of [0.12, 0.4, 0.68]) { const p = L4(a, an, q); this.line(`M${p[0] - 5} ${p[1] - 1.6}L${p[0] + 5} ${p[1] + 1.6}`, 2.6, lt).line(`M${p[0] - 4.6} ${p[1] - 1.5}L${p[0] + 4.6} ${p[1] + 1.5}`, 1.3, G[1]); } cuff(a, 5, 0, A, l, 2.6); }
        else if (k === 'heel') { cuff(a, 5, 0, G, lg, 2.6); const p = L4(a, an, 0.5); if (this.ca > 0) this.ell(p[0] + this.sa * 2, p[1], 1.3, 1.3, G[3], 0); }
        else { const c = `M${a[0] - 6.6} ${a[1] - 2.6}Q${a[0]} ${a[1] + 0.4} ${a[0] + 6.6} ${a[1] - 2.6}L${a[0] + 6} ${a[1] + 3}Q${a[0]} ${a[1] + 6} ${a[0] - 6} ${a[1] + 3}Z`; this.fill(c, A[3], 5, l).fill(`M${a[0] + 0.5} ${a[1] - 1}L${a[0] + 6.6} ${a[1] - 2.6}L${a[0] + 6} ${a[1] + 3}Q${a[0] + 3} ${a[1] + 4.6} ${a[0] + 0.5} ${a[1] + 4.6}Z`, A[2], 0); const p = L4(a, an, 0.72); this.line(`M${p[0] - 5.2} ${p[1] - 0.5}Q${p[0]} ${p[1] + 2.4} ${p[0] + 5.2} ${p[1] - 0.5}`, 2.6, A[0]); this.ell(p[0] + this.sa * 4, p[1] + 1, 1.9, 1.9, G[3], 1.8, lg); }
      }
    }

    // ---------------- ลำตัว
    // part: 'low' = แค่ชายเสื้อ 'high' = แค่ตัวเสื้อกับเข็มขัด ไม่ใส่ = ทั้งหมด
    body(P, part) {
      const { C, D, S, G, U, T, W, lc, ls, lg, lu, lt, ld, lw } = this, o = this.o, f = o.fem, kick = P.kick, tw = P.tw || 0, sit = P.sit ? 0.55 : 1, up = y => -45 + (y + 45) * sit; this.turnTo(tw * 0.35);
      const tab = (A, l, y, w, orn, bs) => { for (const b of bs || [0, 180]) { const mv = (b ? -1 : 1) * 2.5 + P.sway * 0.5; this.lathe([[-45, 16, 13], [up(-35), 19, 16.6 + kick * 0.5], [up(y), 20, 18 + kick * 0.7, mv * 0.6]], A, l, { from: b - w, to: b + w, n: 8, only: 'front', lw: 2.9 }).band(2, 2.8, G[2], lg, 0.07); if (orn) this.stick(b, up((y - 35) / 2), 19.8, 18.5 + kick * 0.8, () => this.star(5.4, G[3], lg, 2.8)); } };
      if (part === 'high') {} else if (o.skirt === 'plate') {
        this.lathe([[-45, f ? 14 : 15, 11], [up(-39), 19, 14 + kick * 0.4], [up(-33), 21, 16 + kick * 0.7]], D, ld, { n: 44, wave: (a, j) => [1 + (j > 0 ? 0.05 * cos(a * 9) : 0), j > 0 ? 1.4 * cos(a * 9) : 0], fold: 9 }).band(2, 2.4, G[2], null, 0.14);
        for (const e of [-1, 1]) this.lathe([[-46, 15.6, 11.8], [up(-35.5), 20.6, 15 + kick * 0.5]], S, ls, { from: e > 0 ? 38 : -132, to: e > 0 ? 132 : -38, n: 10, only: 'front', lw: 2.7 }).band(1, 2.6, G[2], lg, 0.06); tab(C, lc, -24, 22, true);
      } else if (o.skirt === 'coat') {       // เสื้อโค้ตเปิดหน้า ชายหลังยาว
        const A = o.id === 'greed' ? D : W, l = o.id === 'greed' ? ld : lw, w = (a, j) => [1 + (j ? 0.03 * j * cos(a * 7) : 0), j > 1 ? -1.2 * cos(a * 7) + (j === 3 ? 3.5 * cos(a) : 0) : 0]; this.lathe([[-46, 14.6, 11.6], [-40, 17.5, 14 + kick * 0.3], [up(-31), 21, 17 + kick * 0.6], [up(-19), 24.5, 20 + kick, -1.5]], A, l, { from: 24, to: 336, n: 34, wave: w, move: j => [P.sway * 0.22 * j, P.cape[1] * 0.16 * j], fold: 7, inner: o.id === 'greed' ? C[1] : C[1], lw: 3 }).band(3, 2.8, G[2], lg, 0.08); if (o.id === 'pride') tab(C, lc, -24, 17, true, [0]);
      } else if (o.skirt === 'robe') {       // ชุดคลุมยาว ผ่าหน้า ลายคลื่นชายผ้า
        this.lathe([[-46, 15, 12], [-38, 19, 15.4 + kick * 0.4], [up(-27), 21.5, 18 + kick * 0.7], [up(-15), 23, 19.5 + kick]], C, lc, { from: 14, to: 346, n: 36, wave: (a, j) => [1 + (j ? 0.018 * j * cos(a * 8) : 0), j === 3 ? 1.2 * cos(a * 8) : 0], move: j => [P.sway * 0.24 * j, P.cape[1] * 0.1 * j], fold: 8, inner: D[1] }).band(3, 4.6, W[2], lw, 0.12).band(3, 1.5, C[1], null, 0.12); tab(W, lw, -20, 15, false, [0]); for (const a of [-60, 60, 120, -120, 180]) this.stick(a, up(-22), 22.5, 19 + kick, () => this.star(3.2, G[3], lg, 1.8));
      } else if (o.skirt === 'ruffle') {     // กระโปรงระบายสองชั้น หน้าสั้นหลังยาว
        const w = m => (a, j) => [1 + (j > 1 ? 0.05 * cos(a * m) : 0), j > 1 ? -2 * cos(a * m) * 0.6 - 3.4 * cos(a) : 0]; this.lathe([[-45, 14, 11], [up(-37), 20, 16 + kick * 0.4], [up(-27), 25, 20.5 + kick * 0.6, -0.6]], W, lw, { n: 48, wave: w(12), move: j => [P.sway * 0.25 * j, P.cape[1] * 0.12 * j], fold: 12, inner: D[1] }); this.lathe([[-46, 14, 11.2], [up(-39), 19.5, 15.6 + kick * 0.3], [up(-31), 24, 19.4 + kick * 0.45]], C, lc, { n: 48, wave: w(8), move: j => [P.sway * 0.2 * j, P.cape[1] * 0.1 * j], fold: 8, inner: D[1] }).band(2, 2.2, G[2], null, 0.12); for (const e of [-1, 1]) this.stick(e * 42, up(-38), 19, 15.5, () => this.fill('M0 -4Q4 -6 4.6 -2Q5 1.6 0 4.6Q-5 1.6 -4.6 -2Q-4 -6 0 -4Z', D[3], 2.4, ld));
      } else {                               // zig: เสื้อทูนิกชายแหลม
        const n = o.id === 'envy' ? 5 : 7, A = C, z = a => 1 - Math.abs(((a / rad + 720) / (360 / n / 1) % 1) - 0.5) * 2; this.lathe([[-46, f ? 13.6 : 15.2, 11.6], [up(-38), 18.4, 15 + kick * 0.4], [up(-31), 20.4, 17 + kick * 0.7]], A, lc, { n: n * 8, wave: (a, j) => [1, j === 2 ? (z(a) - 0.35) * 8.4 : 0], fold: n, move: j => [P.sway * 0.2 * j, 0], inner: D[1] }).band(2, 2.4, G[2], null, 0.1);
      }
      if (part === 'low') { this.turnTo(0); return; } this.turnTo(tw); const chest = (A, l, prof, q) => this.lathe(prof, A, l, Object.assign({ only: 'front' }, q)), N0 = [[-73, 12, 9], [-66, 17, 12], [-54, 15, 12], [-44, f ? 13 : 14.4, 11]];
      if (o.chest === 'plate') {
        chest(U, lu, N0); chest(S, ls, [[-73, 13, 10], [-67, 18.4, 13.4], [-58, f ? 17 : 17.6, f ? 15.4 : 14], [-51, f ? 14 : 15.6, 12.4]]).band(3, 3, G[2], lg, 0.1);
        this.stick(0, -62, 17, 14, () => this.line('M0 -7L0 8', 1.9, ls).line('M-12 -5Q-9 5 -1.5 7.5M12 -5Q9 5 1.5 7.5', 1.9, S[0]).line('M-10.5 -7Q-9 1 -4 4', 2.6, S[4])); this.stick(180, -60, 17, 13, () => this.line('M0 -9L0 8M-9 -6Q-4 0 -9 6M9 -6Q4 0 9 6', 1.9, S[0]));
      } else if (o.chest === 'corset') {     // เสื้อขาวคอเปิดไหล่ รัดอกสีบาปร้อยเชือก
        chest(W, lw, N0, { fold: 5 }); chest(C, lc, [[-64, 16.8, 14.4], [-57, 15.6, 14.4], [-50, 13.2, 12], [-45, 13.4, 11.4]]).band(0, 2.6, G[2], lg, 0); this.stick(0, -54, 14.6, 13.6, () => this.line('M-3.4 -6L3.4 -2.6M3.4 -6L-3.4 -2.6M-3.2 -1L3.2 2.4M3.2 -1L-3.2 2.4M-3 4L3 7M3 4L-3 7', 1.5, G[3])); for (const e of [-1, 1]) this.stick(e * 40, -55, 15, 13, () => this.line('M0 -8Q-1.5 0 0 9', 1.6, C[0]));
      } else if (o.chest === 'wrap') {       // เสื้อป้ายคอไขว้
        chest(W, lw, N0); chest(C, lc, [[-73, 13, 10], [-66, 18, 13], [-54, 16.4, 13], [-44, 15, 12]], { fold: 4 }); this.stick(0, -62, 17, 13.4, () => this.fill('M-9 -12L-1 3.4L4 13L-3 13L-14 -8Z', W[2], 2.8, lw).fill('M9 -12L1.6 1L-6 13L-0.4 13L14 -8Z', W[3], 2.8, lw).line('M7.8 -9L-3 11', 1.3, C[2]), 0.05);
      } else if (o.chest === 'vest') {       // เสื้อเชิ้ตครีม เสื้อกั๊กสีบาป กระดุมทอง
        chest(W, lw, N0, { fold: 6 }); for (const e of [1, -1]) this.lathe([[-73, 12.6, 9.8], [-66, 17.8, 13], [-55, 15.4, 13], [-43, 14.2, 12]], C, lc, { from: e > 0 ? 13 : -180, to: e > 0 ? 180 : -13, n: 14, only: 'front', lw: 2.8 }); for (const y of [-58, -52.5, -47]) for (const e of [-1, 1]) this.stick(e * 21, y, 15.6, 13.4, () => this.ell(0, 0, 1.5, 1.5, G[3], 1.8, lg)); this.stick(46, -60, 16, 13, () => this.line('M-3.6 0L3 -1', 2, C[0]));
      } else if (o.chest === 'apron') {      // เสื้อส้ม ผ้ากันเปื้อนหนัง สายคาดไหล่
        chest(C, lc, N0, { fold: 5 }); this.lathe([[-67, 15, 13.2], [-56, 16.4, 13.8], [-45, 16.6, 13.4], [up(-34), 20, 17 + kick * 0.5], [up(-25), 21, 18.6 + kick * 0.8, P.sway * 0.3]], T, lt, { from: -37, to: 37, n: 10, only: 'front', lw: 3 }).band(4, 2, T[4], null, 0.18).band(0, 2, T[4], null, -0.0); this.stick(0, up(-33), 19.4, 17 + kick * 0.5, () => this.fill('M-6.4 -4L6.4 -4L5.6 5Q0 7 -5.6 5Z', T[3], 2.6, lt).line('M-5.4 -1.6L5.4 -1.6', 1.2, T[0])); for (const e of [-1, 1]) this.stick(e * 30, -70, 15, 11.6, () => this.line('M0 -5L-0.4 7', 5, lt).line('M0 -5L-0.4 7', 2.8, T[3])); this.stick(180, -60, 16, 12.6, () => this.line('M-8 -10L8 10M8 -10L-8 10', 5.4, lt).line('M-8 -10L8 10M8 -10L-8 10', 3, T[2]));
      } else {                               // leather: เสื้อหนังรัดตัว สายคาดเฉียง
        chest(U, lu, N0); chest(D, ld, [[-71, 12.6, 9.8], [-66, 17, 13], [-56, 15.4, 14], [-49, 12.8, 11.6], [-44, 13.2, 11.4]]); this.stick(0, -59, 15.6, 13.6, () => this.line('M-12 -9L10 13', 6, lt).line('M-12 -9L10 13', 3.6, T[3]).line('M-7 -4L-4.4 -6.4M1 4L3.6 1.6', 1.4, T[0]), 0.05); this.stick(180, -59, 15.6, 12.8, () => this.line('M12 -9L-10 13', 6, lt).line('M12 -9L-10 13', 3.6, T[3])); this.stick(-26, -62, 15.8, 13.4, () => this.line('M-3 -5Q1 0 -2 7', 1.5, D[3]));
      }
      this.turnTo(tw * 0.45); // เข็มขัด
      this.lathe([[-48, f ? 14.6 : 15.6, 12.2], [-43.4, f ? 15.4 : 16.4, 12.8]], o.chest === 'wrap' ? D : T, o.chest === 'wrap' ? ld : lt, { lw: 2.8, only: 'front' }); this.stick(0, -45.4, 16, 12.8, () => this.fill('M-5 -4.4L5 -4.4L5 4.4L-5 4.4Z', G[2], 3.4, lg).fill('M-2.4 -2L2.4 -2L2.4 2L-2.4 2Z', T[1], 0));
      for (const e of o.ex || []) if (e === 'purse') { this.stick(-62, -38, 19.5, 16, () => this.fill('M-3 -6L3 -6Q8 0 6 6Q0 9 -6 6Q-8 0 -3 -6Z', T[3], 3.4, lt).ell(-1.6, 1.6, 2.4, 3, T[4], 0).line('M-3.6 -5L3.6 -5', 2.4, G[2]).ell(5, 6.6, 2.1, 2.1, G[3], 1.8, lg)); this.stick(118, -39, 19.5, 15, () => this.fill('M-5 -4L5 -4L4.6 5Q0 7 -4.6 5Z', T[2], 3.2, lt).fill('M-5 -4L5 -4L4 0.6Q0 2.4 -4 0.6Z', T[3], 0).ell(0, 0.6, 1.3, 1.3, G[3], 0)); } else if (e === 'spoon') this.stick(58, -38, 20, 16, () => this.line('M0 -9L0 5', 4.4, lt).line('M0 -9L0 5', 2.2, S[2]).ell(0, 8.4, 3.6, 4.6, S[2], 3, ls).ell(-0.6, 7.6, 1.8, 2.6, S[4], 0));
      this.turnTo(tw); this.shard(); this.turnTo(0);
    }
    // เศษดาวเรืองแสงสีบาป อยู่กลางอกเหมือนกันทั้งเจ็ดคน
    shard() { const { lg, G } = this, s = this.star0; this.stick(0, -60.5, 17, 14.8, () => { const g = this.g, r = g.createRadialGradient(0, 0, 0, 0, 0, 13); r.addColorStop(0, s + 'cc'); r.addColorStop(0.45, s + '55'); r.addColorStop(1, s + '00'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); this.star(6.6, G[2], lg, 3).fill('M0 -4.6L2.5 -0.4L0.4 4.6L-2.3 0.6Z', s, 1.6, lg).fill('M0 -4.6L2.5 -0.4L-0.2 0.2Z', '#ffffff', 0); }); }

    // ---------------- แขน
    fist(i, P) { const h = this.pr(P.ra[i][2]), k = this.o.arm, n = k === 'wide' ? 'K' : k === 'steel' ? 'S' : k === 'glove' ? 'C' : k === 'leather' ? 'T' : 'D', B = this[n], b = this['l' + n.toLowerCase()]; this.ell(h[0], h[1], 3.7, 3.9, B[1], 4.4, b).ell(h[0] - 0.9, h[1] - 1, 1.9, 1.7, B[3], 0); }
    arm(i, P) {
      const { U, S, G, T, C, D, W, K, ls, lg, lu, lt, lc, ld, lw, lk } = this, o = this.o, e = i ? -1 : 1, [sh, el, h] = P.ra[i].map(q => this.pr(q)), m = [lerp(el[0], h[0], 0.3), lerp(el[1], h[1], 0.3)], k = o.arm, g = this.g, w = Math.atan2(h[1] - m[1], h[0] - m[0]), Ln = Math.max(7, Math.hypot(h[0] - m[0], h[1] - m[1])), shirt = o.chest === 'vest' || o.chest === 'corset', Q = shirt ? W : o.chest === 'apron' || o.chest === 'wrap' ? C : U, lq = shirt ? lw : Q === C ? lc : lu;
      const fold = `M-2 -5.8Q${Ln * 0.5} -4.4 ${Ln} -3.6L${Ln} 3.6Q${Ln * 0.5} 4.4 -2 5.8Q-4 0 -2 -5.8Z`, lit = cos(w) > -0.2 && w > 0 ? `M-2 5.8Q${Ln * 0.5} 4.4 ${Ln} 3.6L${Ln} 1Q${Ln * 0.5} 1.6 -2 2.2Z` : `M-2 -5.8Q${Ln * 0.5} -4.4 ${Ln} -3.6L${Ln} -1Q${Ln * 0.5} -1.6 -2 -2.2Z`;
      if (k === 'wide') {                    // แขนเสื้อกว้างปลายบาน
        this.tube(sh, el, m, 9, C[1], lc, C[2]); this.ell(h[0], h[1], 3.4, 3.6, K[2], 4.2, lk); g.save(); g.translate(m[0], m[1]); g.rotate(w); const q = Ln * 0.86; this.fill(`M-4 -5.6Q${q * 0.5} -6 ${q} -9.6Q${q + 3.4} 0 ${q} 9.6Q${q * 0.5} 6 -4 5.6Q-6 0 -4 -5.6Z`, C[2], 5.6, lc).fill(cos(w) > 0 ? `M-4 0Q${q * 0.5} 1 ${q + 1.6} 1L${q} 9.6Q${q * 0.5} 6 -4 5.6Z` : `M-4 0Q${q * 0.5} -1 ${q + 1.6} -1L${q} -9.6Q${q * 0.5} -6 -4 -5.6Z`, C[1], 0).line(`M${q - 1.6} -8.6Q${q + 1.6} 0 ${q - 1.6} 8.6`, 5, lw).line(`M${q - 1.6} -8.4Q${q + 1.6} 0 ${q - 1.6} 8.4`, 3, W[2]); g.restore();
      } else {
        this.tube(sh, el, m, (o.fem ? 6.6 : 7.8) + (shirt ? 1.2 : 0), Q[1 + (shirt ? 1 : 0)], lq, Q[3]); const A = k === 'steel' ? S : k === 'glove' ? C : T, l = k === 'steel' ? ls : k === 'glove' ? lc : lt; g.save(); g.translate(m[0], m[1]); g.rotate(w); if (k === 'wrap' || k === 'glove') g.scale(1, 0.84);
        this.fill(fold, A[2], 6, l).fill(lit, A[k === 'steel' ? 4 : 3], 0); if (k === 'wrap') { for (const q of [0.05, 0.36, 0.66]) this.line(`M${Ln * q} -5L${Ln * q + 2.6} 5`, 1.9, G[1]); } else this.line('M-1.6 -5.4Q-3.2 0 -1.6 5.4', 4.4, lg).line('M-1.6 -5.4Q-3.2 0 -1.6 5.4', 2.2, G[2]).line(`M${Ln * 0.55} -5Q${Ln * 0.45} 0 ${Ln * 0.55} 5`, 1.6, l); g.restore();
        const B = k === 'steel' ? S : k === 'glove' ? C : k === 'leather' ? T : D, b = k === 'steel' ? ls : k === 'glove' ? lc : k === 'leather' ? lt : ld; this.ell(h[0], h[1], 3.7, 3.9, B[1], 4.4, b).ell(h[0] - 0.9, h[1] - 1, 1.9, 1.7, B[3], 0);
      }
      const s = o.sh[i ? 0 : 1]; if (s !== 'none') this.turnTo(P.tw || 0); if (s === 'puff') { const x = sh[0] + e * this.ca * 1.8, y = sh[1] + 2.6; this.ell(x, y, 7.2, 6.6, W[2], 5, lw).ell(x - 1.4, y - 1.6, 4.8, 4, W[3], 0).line(`M${x - 3} ${y + 4.6}Q${x - 2} ${y} ${x - 3.4} ${y - 3}M${x + 2.6} ${y + 4.8}Q${x + 1.4} ${y} ${x + 2.4} ${y - 3.6}`, 1.3, W[1]).line(`M${x - 5} ${y + 5}Q${x} ${y + 7.6} ${x + 5} ${y + 5}`, 4.6, lc).line(`M${x - 5} ${y + 5}Q${x} ${y + 7.6} ${x + 5} ${y + 5}`, 2.4, C[2]); } else if (s === 'plate') this.plate(e, sh); this.turnTo(0);
    }
    // เกราะไหล่ซ้อน 3 แผ่น
    plate(e, sh) {
      const { S, G, ls, lg } = this, g = this.g, k = this.o.fem ? 0.6 : 0.72, out = e * this.ca, wd = (10.6 + 1.4 * Math.abs(this.sa)) * k; g.save(); g.translate(sh[0] + out * 1.6, sh[1] + 1); g.rotate(out * 0.42); g.scale(1, 0.84);
      for (const [dy, r, hh] of [[7.4, 0.86, 6], [3.6, 0.96, 7]]) this.ell(out * dy * 0.24, dy * k, wd * r, hh * k, S[1], 5.4, ls).ell(out * dy * 0.24 - 1.6, dy * k - 0.8, wd * r * 0.8, hh * k * 0.8, S[2], 0).line(`M${out * dy * 0.24 - wd * r * 0.86} ${(dy + hh * 0.52) * k}Q${out * dy * 0.24} ${(dy + hh * 1.14) * k} ${out * dy * 0.24 + wd * r * 0.86} ${(dy + hh * 0.52) * k}`, 1.8, G[2]);
      const dome = `M${-wd * 1.08} ${2.6 * k}Q${-wd * 1.12} ${-10.6 * k} 0 ${-11 * k}Q${wd * 1.12} ${-10.6 * k} ${wd * 1.08} ${2.6 * k}Q0 ${8 * k} ${-wd * 1.08} ${2.6 * k}Z`; this.fill(dome, S[1], 5.8, ls); g.save(); g.clip(new Path2D(dome)); this.ell(-2.4, -3 * k, wd * 0.98, 9.6 * k, S[2], 0).ell(-4.2, -5.4 * k, wd * 0.56, 4.8 * k, S[4], 0); g.restore(); const r2 = `M${-wd * 1.02} ${1.8 * k}Q0 ${7 * k} ${wd * 1.02} ${1.8 * k}`; this.line(r2, 5.8, lg).line(r2, 3, G[2]); if (Math.abs(this.sa) > 0.35 || this.ca > 0) { g.save(); g.translate(out * 3.6, -3.4 * k); g.scale(0.62 + 0.38 * Math.abs(this.sa), 1); this.star(3, G[3], lg, 2); g.restore(); } g.restore();
    }

    // ---------------- ของข้างหลัง
    behind(P) {
      const { C, D, G, T, S, W, lc, ld, lg, lt, ls, lw } = this, k = this.o.back, [mx, mz] = P.cape, g = this.g, sit = P.sit ? 0.45 : 1, low = y => -45 + (y + 45) * (y > -45 ? sit : 1), run = -mz;
      const cloth = (prof, o) => { const n = prof.length - 1, m = o.m || 7, f1 = a => cos(a * m + 0.4), z = o.zig; this.lathe(prof.map(q => [low(q[0]), q[1], q[2], q[3]]), o.A || C, o.l || lc, Object.assign({ from: 96, to: 264, n: 24, wave: (a, j) => [1 + (j ? 0.022 * j * f1(a) : 0), (j > n - 1 ? 1.6 * f1(a) - run * 0.55 + (z ? z(a) : 0) : j === n - 1 ? -run * 0.2 : 0)], move: j => { const q = j / n; return [mx * q * q * 1.6 + P.sway * q * q, mz * q * q * 1.9]; }, fold: m, inner: tone(this.o.c2, -0.3), lw: 3.3 }, o.q)); };
      const folds = A => { const P0 = this.P1 = this.P; void P0; }; void folds;
      if (k === 'torn' || k === 'royal') {
        const N3 = k === 'royal' ? [[-71, 17, 11.5, -1], [-56, 23, 17, -2], [-37, 28.5, 20.5, -4], [-11, 36, 26, -7]] : [[-71, 17, 11.5, -1], [-56, 23, 17, -2], [-37, 28.5, 20.5, -4], [-16, 35, 25, -6]], keep = this.P; cloth(N3, { zig: k === 'torn' ? a => 2.4 * Math.sign(sin(a * 13)) * Math.abs(sin(a * 13)) : null }); if (k === 'royal') this.band(3, 7, W[2], lw, 0.1).band(3, 2, W[1], null, 0.05); else this.band(3, 3.2, G[2], lg, 0.09); this.emblem(k); this.P = keep;
      } else if (k === 'half') {             // ผ้าคลุมไหล่ข้างเดียว
        cloth([[-71, 17, 11.5, -1], [-57, 22, 16, -2], [-40, 26, 19, -3], [-24, 30, 21, -4]], { q: { from: 74, to: 196, n: 18 } }); this.band(3, 3.4, G[2], lg, 0.1); const q = this.P[9], n = this.N[9]; if (n[1] > 0.15) { g.save(); g.translate(lerp(q[1][0], q[2][0], 0.4), lerp(q[1][1], q[2][1], 0.4)); g.scale(clamp(n[1] * 1.1, 0.25, 1), 1); this.ell(0, 0, 6, 6, G[2], 3.4, lg).ell(0, 0, 3.8, 3.8, G[3], 1.4, G[1]).star(2.8, G[1], lg, 0); g.restore(); }
      } else if (k === 'quilt') {            // ผ้าห่มลายดาวคลุมไหล่
        cloth([[-74, 15, 11, -0.5], [-66, 24, 16, -1], [-52, 28, 20, -2], [-34, 31, 23, -4]], { m: 6, q: { from: 62, to: 298, n: 32, pat: (i, j) => ((i >> 2) + j) % 2 ? W : null } }); this.band(3, 3.4, D[2], ld, 0.06); const A = this.P, N = this.N; for (let i = 2; i < 32; i += 4) for (let j = 1; j < 3; j++) if (N[i][1] > 0.25 && ((i >> 2) + j) % 2 === 0) { const a = A[i][j], b = A[i][j + 1]; g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.scale(clamp(N[i][1] * 1.1, 0.3, 1), 1); this.star(3.6, G[3], lg, 1.6); g.restore(); }
      } else if (k === 'bow') {              // โบใหญ่ที่เอว ชายยาวพลิ้ว
        const q = this.pt(0, -47, -14), v = this.ca < 0, s = 0.45 + 0.55 * Math.abs(this.ca), sw = P.sway, bz = mz * 0.9; for (const e of [-1, 1]) { const a = this.pt(e * 3, -46, -14), b = this.pt(e * 9 + sw * 0.4, low(-32), -21 + bz * 0.5), c = this.pt(e * 12 + sw, low(-13) - run * 0.6, -24 + bz * 1.5); this.line(`M${a[0]} ${a[1]}Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`, 10.4, lc).line(`M${a[0]} ${a[1]}Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`, 7.4, C[e > 0 ? 1 : 2]).line(`M${a[0] - 1.6} ${a[1]}Q${b[0] - 1.6} ${b[1]} ${c[0] - 1.6} ${c[1]}`, 2, C[3]); } g.save(); g.translate(q[0], q[1]); for (const e of [-1, 1]) { g.save(); g.scale(e * s, 1); this.fill('M1 -1Q9 -13 18 -10Q21 -1 17 7Q9 8 1 2Z', C[2], 5, lc).fill('M4 1Q11 6 17 7Q20 1 19 -4Q12 3 4 1Z', C[1], 0).line('M4 -1.6Q9 -6 14 -7', 1.6, C[4]); g.restore(); } if (v || Math.abs(this.sa) > 0.8) this.ell(0, 0, 4 * s, 4.6, G[2], 3.6, lg).ell(-0.8, -1, 1.6, 2, G[4], 0); g.restore();
      } else if (k === 'hood') {             // ผ้าคลุมสั้นชายแหลม มีฮู้ดพับหลังคอ
        cloth([[-73, 15, 11, -0.5], [-62, 23, 16.4, -1.6], [-47, 27, 20, -3], [-30, 30, 22, -5]], { A: D, l: ld, zig: a => 5.4 * (1 - Math.abs(((a / rad + 720) / 28 % 1) - 0.5) * 4) * 0.8, q: { from: 80, to: 280, n: 36, inner: D[0] } }); this.band(3, 2.6, C[2], lc, 0.1); if (this.ca < 0.3) { const q = this.pt(0, -72, -14), s = 0.5 + 0.5 * Math.max(0, -this.ca); g.save(); g.translate(q[0], q[1]); g.scale(s, 1); this.fill('M-15 -5Q-12 10 0 15Q12 10 15 -5Q0 3 -15 -5Z', D[2], 5, ld).fill('M-11 -2Q-7 8 0 11.4Q7 8 11 -2Q0 4.4 -11 -2Z', D[1], 0).line('M-13 -4Q0 4 13 -4', 2, C[2]); g.restore(); }
      } else if (k === 'pot') {              // หม้อใบโปรดสะพายหลัง ผ้าพันคอสองชาย
        const q = this.pt(0, -58, -19), v = this.ca < 0.4; this.ell(q[0], q[1], 13.4 - 2.4 * Math.abs(this.sa), 13.6, S[0], 6, ls).ell(q[0] - 1.6, q[1] - 1.6, 10.6 - 2 * Math.abs(this.sa), 10.8, S[1], 0).ell(q[0] - 3.4, q[1] - 4, 5, 4.6, S[3], 0); if (v) this.ell(q[0], q[1], 7.6 * (1 - 0.4 * Math.abs(this.sa)), 7.8, null, 2, S[0]).ell(q[0], q[1], 2.4, 2.4, T[2], 3, lt); for (const e of [-1, 1]) { const h = this.pt(e * 17.5, -58, -19); if (Math.abs(this.ca) > 0.4) this.ell(h[0], h[1], 2.6, 4, T[2], 3.4, lt); }
        for (const e of [-1, 1]) { const a = this.pt(e * 4, -72, -9), b = this.pt(e * 8 + P.sway, -62, -22 + mz * 0.6), c = this.pt(e * 11 + P.sway * 2, -47 - run * 1.1, -26 + mz * 1.7), d = `M${a[0]} ${a[1]}Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`; this.line(d, 9.4, lc).line(d, 6.4, C[e > 0 ? 1 : 2]); this.line(`M${lerp(b[0], c[0], 0.62) - 3} ${lerp(b[1], c[1], 0.62)}L${lerp(b[0], c[0], 0.62) + 3} ${lerp(b[1], c[1], 0.62) + 0.6}`, 2, W[2]); }
      }
      if ((this.o.ex || []).includes('pillow')) { const q = this.pt(-7, -40, -25), g = this.g; if (this.ca < 0.55) { g.save(); g.translate(q[0], q[1]); g.rotate(-0.2 + P.sway * 0.02); g.scale(0.55 + 0.45 * Math.abs(this.ca), 1); this.fill('M-11 -8Q0 -5 11 -8Q8.4 0 11 8Q0 5 -11 8Q-8.4 0 -11 -8Z', W[2], 5, lw).fill('M-9 6Q0 3.4 10 6.6L9 1Q0 4 -9 2Z', W[1], 0).star(4, C[2], lc, 2); g.restore(); } }
    }
    // รอยจีบ และดาวตกปักกลางหลัง
    emblem(k) {
      const { C, G, lg } = this; void k;
      if (this.ca < 0.1) { // รอยจีบ และดาวตกปักกลางหลัง
        const P0 = this.P, N = this.N; for (const i of [3, 7, 17, 21]) if (N[i][1] > 0.15) { const q = P0[i]; this.line(`M${q[1][0]} ${q[1][1]}Q${q[2][0]} ${q[2][1]} ${lerp(q[2][0], q[3][0], 0.7)} ${lerp(q[2][1], q[3][1], 0.7)}`, 1.8, C[0]); }
        const m = P0[12], k = N[12][1]; if (k > 0.15) { const g = this.g, x = lerp(m[1][0], m[2][0], 0.35), y = lerp(m[1][1], m[2][1], 0.35); g.save(); g.translate(x, y); g.scale(clamp(k * 1.1, 0.25, 1) * 0.82, 0.86); this.fill('M-1.8 6L-5.4 24L-0.4 12L0 30L0.6 12L5.4 24L1.8 6Z', G[1], 3, lg).star(10.5, G[2], lg, 3.6).star(5, G[4], lg, 0); g.restore(); for (const i of [5, 12, 19]) if (N[i][1] > 0.2) { const q = P0[i]; g.save(); g.translate(lerp(q[3][0], q[2][0], 0.26), lerp(q[3][1], q[2][1], 0.26)); g.scale(clamp(N[i][1] * 1.1, 0.25, 1), 1); this.star(3.7, G[3], lg, 2.4); g.restore(); } } }

    }

    // ---------------- คอ   top = ส่วนที่ทับหัว (ผ้าปิดปาก ขนเฟอร์)
    collar(P, top) {
      const { C, D, G, W, lc, ld, lg, lw } = this, k = this.o.neck, pin = y => this.stick(0, y, 19, 15, () => this.ell(0, 0, 3.6, 3.6, G[2], 3.2, lg).ell(-0.8, -0.8, 1.4, 1.4, G[4], 0));
      if (k === 'collar' && !top) { this.lathe([[-76, 10.6, 9], [-71, 17.6, 13], [-66.4, 19.6, 15]], C, lc, { lw: 2.9 }).band(2, 2.4, G[2], null, 0.1); if (this.ca > 0) this.stick(0, -70, 19, 15, () => this.fill('M-3.4 -3L3.4 -3L0 3Z', G[2], 2.8, lg)); }
      else if (k === 'fur' && !top) { this.lathe([[-77.5, 11, 9.4], [-73.4, 18.6, 14], [-69.4, 21.6, 15.6]], W, lw, { lw: 3, n: 36, wave: (a, j) => [1 + (j ? 0.05 * cos(a * 12) : 0), j === 2 ? 1.5 * cos(a * 12) : 0], fold: 12 }); }
      else if (k === 'ribbon' && !top) { this.lathe([[-77, 8.6, 8], [-73.4, 9.4, 8.6]], C, lc, { lw: 2.8 }); this.stick(0, -74, 9.6, 8.8, () => this.fill('M0 0L-6 -3.4L-5.4 3.4ZM0 0L6 -3.4L5.4 3.4Z', C[3], 2.8, lc).ell(0, 0, 1.6, 1.8, G[3], 1.6, lg)); }
      else if (k === 'scarf' && !top) this.lathe([[-79, 11.6, 10], [-75.4, 16, 13.4], [-71, 16.6, 13.8], [-68, 13, 11]], C, lc, { lw: 3.2, wave: (a, j) => [1 + 0.03 * cos(a * 5 + j), 0], fold: 5 }).band(2, 1.8, W[2], null, 0.5);
      else if (k === 'jabot' && !top) { this.lathe([[-76, 9.6, 8.6], [-71, 14, 11]], W, lw, { lw: 2.8 }); this.stick(0, -71, 14, 12, () => this.fill('M-4 -2Q0 -4 4 -2Q6.4 2 3.4 5Q0 3 -3.4 5Q-6.4 2 -4 -2Z', W[3], 2.8, lw)); }
      else if (k === 'mask') { if (!top) this.lathe([[-81, 11.4, 10.6], [-75, 15.4, 13], [-69.6, 17.4, 13.6]], C, lc, { lw: 3, fold: 6 }).band(2, 1.8, G[1], null, 0.14); }
      else if (k === 'none' && !top) this.lathe([[-77, 7.6, 7], [-71, 9.6, 8.4]], this.K, this.lk, { lw: 2.6 }); void pin; void D; void ld;
    }
  }
  L.Body = Body; void PI; void mix;
})(typeof self !== 'undefined' ? self : globalThis);
