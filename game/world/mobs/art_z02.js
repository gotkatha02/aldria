// art_z02.js — มอนโซน 2 ป่าเห็ดยักษ์   ท่าเฉพาะตัวอยู่ใน STYLES ขึ้นต้น z2_   v = 1 เห็นหน้า, -1 เห็นหลัง  หันขวา เท้าอยู่ 0,0
(function (root) {
  const A = root.AldriaMobs, { def, eyes, mouth, dark, lite, mixHex, LINE, STYLES } = A, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const cl = (x, a, b) => Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x)), mix = (a, b, k) => a + (b - a) * k;
  const rope = (p, d, w, c) => p.path(d, null, w + 4.6).path(d, null, w, c);
  const hi = (p, d, w, c) => p.halo ? p : p.path(d, null, w, c);
  const fade = (p, a, fn) => { const g = p.g, o = g.globalAlpha; g.globalAlpha = o * Math.max(0, a); fn(p); g.globalAlpha = o; };
  const now = () => A.CLOCK !== undefined ? A.CLOCK : (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  // หมวกเห็ดโดม: จุดยึดกลางขอบล่าง  w ครึ่งกว้าง h สูง  spots [[x, y, rx, ry], …] เป็นสัดส่วน
  const cap = (p, w, h, c, o) => {
    o = o || {}; const b = o.b === undefined ? h * 0.2 : o.b; if (o.gill) { p.ell(0, 0, w * 0.97, b, o.gill, 4.2); if (!p.halo) for (let i = -4; i <= 4; i++) p.path(`M${i * w * 0.05} ${-b * 0.4}L${i * w * 0.2} ${b * (0.95 - Math.abs(i) * 0.09)}`, null, 2.2, o.rib || dark(o.gill, 0.2)); }
    const d = `M${-w} 0C${-w * 1.02} ${-h * 0.72} ${-w * 0.55} ${-h} 0 ${-h}C${w * 0.55} ${-h} ${w * 1.02} ${-h * 0.72} ${w} 0Q${w * 0.55} ${b * (o.lift ? 0.2 : 0.9)} 0 ${b * (o.lift ? 0.1 : 1)}Q${-w * 0.55} ${b * (o.lift ? 0.2 : 0.9)} ${-w} 0Z`;
    p.cel(d, c, { x: -w * 0.13, y: -h * 0.12, dark: o.dark, in: q => { for (const [x, y, rx, ry] of o.spots || []) q.ell(x * w, y * h, rx * w, (ry || rx * 0.7) * w, o.sc || '#fff1d8', 0); } }); hi(p, `M${-w * 0.74} ${-h * 0.42}Q${-w * 0.56} ${-h * 0.8} ${-w * 0.16} ${-h * 0.88}`, 4.4, o.hi || lite(c, 0.55)); return p;
  };
  // สัญญาณเสริมของโซนนี้
  const noteAt = (p, x, y, s, c, r) => p.at(x, y, s, q => q.path('M4 0L4 -20L15 -16', null, 7.5).path('M4 0L4 -20L15 -16', null, 3.4, c).ell(0, 1, 6, 4.6, c, 2.6), r || 0);
  A.FX.HIT.z2_toot = (p, f, t, m, c, D, v) => { const [x, y] = m.mouth || m.tip; for (let i = 0; i < 14; i++) { const k = cl(f * 1.5 - (i % 5) * 0.09), a = sin(i * 2.7) * 0.5; if (k > 0 && k < 1) fade(p, (1 - k) * 0.95, () => p.dot(x + 8 + cos(a) * 92 * k, y + sin(a) * 76 * k + v * 26 * k, 5 + 13 * k, i % 3 ? c : '#fff3b0', 2.6)); } for (let i = 0; i < 4; i++) { const k = cl(f * 1.35 - i * 0.1); if (k > 0 && k < 1) fade(p, 1.2 - k * 1.2, () => noteAt(p, x + 16 + k * 80, y + (i - 1.5) * 18 * k * 1.6 + v * 18 * k + 5 * sin(k * 9 + i), 0.75 + 0.4 * k, ['#ffe066', '#ff9ac0', '#8fe8ff', '#ffffff'][i], 0.3 * sin(k * 8 + i))); } };
  A.FX.HIT.z2_cloud = (p, f, t, m, c, D) => { for (let i = 0; i < 26; i++) { const a = i * 2.4, k = cl(f * 1.25 - (i % 4) * 0.05), r = D.w * (0.5 + 1.75 * Math.sqrt(k) * (0.55 + 0.45 * ((i * 7) % 5) / 4)), y = -D.h * 0.72 * (1 - k * k) - 22 * sin(k * 3.14); if (k > 0 && k < 1) fade(p, 1.1 * (1 - k * k), () => p.dot(cos(a) * r, sin(a) * r * 0.5 + y, 5 + 9 * k, i % 3 ? c : '#fff3b0', 2.6)); } if (f < 0.7) fade(p, 1 - f / 0.7, () => p.ell(0, 0, D.w * (0.8 + 2 * f), D.w * (0.4 + f), null, 4, c)); };
  A.FX.HIT.z2_yarn = (p, f, t, m, c, D, v) => { if (f > 0.75) return; const [x, y] = m.tip, L = 96 * cl(f * 6 + 0.3); fade(p, 1 - f / 0.75, () => { [['#ff7fa5', -0.36], ['#ffd34e', 0], ['#6fd6ff', 0.36]].forEach(([col, a], i) => { let d = `M${x} ${y}`; for (let k = 1; k <= 6; k++) { const u = k / 6, s = (k % 2 ? 1 : -1) * 9 * (1 - f); d += `Q${x + cos(a) * L * (u - 0.08) - sin(a) * s} ${y + (sin(a) * L * 0.6 + v * 12) * (u - 0.08) + s} ${x + cos(a) * L * u} ${y + (sin(a) * L * 0.6 + v * 12) * u}`; } p.path(d, null, 7.6).path(d, null, 3.6, col); p.dot(x + cos(a) * L, y + sin(a) * L * 0.6 + v * 12, 6, col, 3); }); }); };

  // ============================================================ เห็ดเป่าแตร
  STYLES.z2_toot = { w: { puff: 1, bend: -0.75, flare: -0.25, sy: 0.94, sx: 1.08, lean: -0.05 }, h: { puff: 0, bend: 0.85, flare: 0.35, dx: 7, sy: 1.02, lean: 0.12 }, fw: 'inhale', fa: 'z2_toot', atk: 0.9 };
  STYLES.z2_note = { w: { puff: 0.8, bend: -0.45, flare: -0.15 }, h: { puff: 0, bend: 0.9, flare: 0.2, dx: 5 }, fw: 'orb', fa: 'spit', atk: 0.5 };
  def('เห็ดเป่าแตร', { w: 30, h: 80, gait: 'hop', walk: 0.74, idle: 1.8, melee: 'z2_note', meleeColor: '#ffe066', die: 'fall', bits: '#f0913a', rest: { puff: 0, bend: 0, flare: 0 }, moves: { spores: 'z2_toot' }, colors: { spores: '#d9ec7a' },
    draw(p, P, v) {
      const O = '#f79a3c', O2 = '#c8601f', CR = '#fff0d2', a = P.step * TAU, s = P.stride, pf = P.puff, B = 0.32 + P.bend + 0.06 * P.flap, fl = 1 + P.flare + (P.style === '' && s < 0.5 ? 0.05 * P.flap : 0);
      for (const e of [-1, 1]) { const ph = a + (e > 0 ? 0 : 3.14), up = Math.max(0, cos(ph)) * 6 * s; p.at(e * 9 + 1 + sin(ph) * 6 * s, -2 - up, 1, q => q.cel('M-7 2Q-8 -9 0 -9Q12 -8 12 0Q11 4 3 4Q-6 4 -7 2Z', '#8a5a78', { x: -2, y: -2, lw: 3.6 })); }
      p.at(0, -6, 1, q => {
        const horn = () => q.at(0, -38, 1, h => {
          h.cel(`M-10 6C-9 -12 ${-14 * fl} -22 ${-29 * fl} -37L${29 * fl} -37C${14 * fl} -22 9 -12 10 6Z`, O, { x: -5, y: 0, dark: O2 }); if (!h.halo) for (const i of [-2, -1, 0, 1, 2]) h.path(`M${i * 3} 4C${i * 3.4} -14 ${i * 5 * fl} -24 ${i * 10 * fl} -34`, null, 2.6, i < 1 ? '#ffc27a' : O2);
          h.cel(`M${-30 * fl} -38C${-33 * fl} -46 ${-22 * fl} -45 ${-19 * fl} -48C${-12 * fl} -52 ${-6 * fl} -47 0 -50C${7 * fl} -53 ${13 * fl} -47 ${20 * fl} -48C${24 * fl} -46 ${34 * fl} -46 ${30 * fl} -37C${26 * fl} -31 ${17 * fl} -33 ${11 * fl} -29C${4 * fl} -26 ${-5 * fl} -30 ${-11 * fl} -28C${-18 * fl} -29 ${-27 * fl} -31 ${-30 * fl} -38Z`, '#ffb35c', { x: -2, y: -3, dark: O }); h.ell(0, -39, 20 * fl, 6.4, '#7a2f2a', 3.2); h.ell(1, -37.6, 10 * fl, 3, '#4a1a26', 0);
          h.mark('mouth', 0, -44).mark('tip', 0, -46);
        }, B);
        if (v < 0) horn();
        q.cel(`M-17 -2C${-22 - pf * 2} -16 -16 -36 -9 -44L10 -44C17 -36 ${23 + pf * 2} -16 18 -2Q0 6 -17 -2Z`, CR, { x: -5, y: -2, dark: '#dcb893' });
        if (v > 0) horn(); q.cel('M-13 -41Q0 -34 14 -41L12 -48Q0 -43 -11 -48Z', '#e8d06a', { x: -3, y: -1, lw: 3.4, dark: '#b08a34' });
        if (v > 0) {
          eyes(q, 5, -26, 7.4, 1.04, P); if (!q.halo) for (const e of [-1, 1]) { const x = 5 + e * 12.4; if (pf > 0.15) q.ball(x + e * pf * 3, -17, 4 + 7 * pf, 3.4 + 6 * pf, '#ff9f8a', 3); else q.ell(x, -18, 3.8, 2.6, '#ffab98', 0); } if (pf > 0.15) q.ell(5.5, -16, 2.6, 2.6, '#6a2438', 2.6); else mouth(q, 5.5, -17, 4.4, P.angry > 0.4 ? 0.7 : P.mouth);
          // นิ้วกดลูกสูบแตร
          q.at(-2, -8, 1, r => { for (const i of [0, 1, 2]) { const k = P.angry > 0.4 ? (i % 2) * 3 : 2 * Math.max(0, sin(a + i * 2.1)); r.path(`M${i * 7 - 1} ${-1 + k}L${i * 7 - 1} -7`, null, 6.2).path(`M${i * 7 - 1} ${-1 + k}L${i * 7 - 1} -7`, null, 2.8, '#e8d06a').ell(i * 7 - 1, -8 + k, 3.4, 2, '#fff3b0', 2.2); } });
          q.limb(-15, -20, -22, -10, -4, -9, 4.6, CR);
        } else if (!q.halo) q.path('M-8 -26q5 5 0 10M8 -30q-5 5 0 10', null, 3, '#dcb893');
        q.mark('top', 6, -92);
      }, P.lean);
    } });

  // ============================================================ หอยทากบ้านเห็ด
  STYLES.z2_home = { w: { hide: 1, sy: 0.95, sx: 1.05 }, h: { hide: 1, dx: 18, rot: 0.08, sy: 1.05, z: 5 }, fw: 'guard', fa: 'quake', atk: 0.7 };
  STYLES.z2_bonk = { w: { ext: -0.7, dx: -5, mouth: 0.3, head: -0.2 }, h: { ext: 1, dx: 9, mouth: 1, head: 0.3 }, fa: 'bite', atk: 0.5 };
  def('หอยทากบ้านเห็ด', { w: 40, h: 84, gait: 'crawl', walk: 1.3, idle: 2.2, melee: 'z2_bonk', die: 'crumble', bits: '#b57be0', rest: { hide: 0, ext: 0 }, moves: { shield: 'z2_home' },
    draw(p, P, v) {
      const SL = '#b4d3f2', SL2 = '#7f9fcf', CR = '#fbe8c8', H = cl(P.hide), k = 1 - H, a = P.step * TAU, w = sin(a) * P.stride, hx = mix(4, 32 + P.ext * 14 + w * 2, k), hy = mix(-14, -34 - P.ext * -6 + P.head * 10, k);
      const slug = () => { if (k < 0.12) return; p.g.save(); p.cel(`M${mix(-10, -50 - w * 3, k)} 1Q${-34 * k} ${-12 - w * 2} -18 -14L${mix(6, 20, k)} -16Q${hx - 14 * k} ${hy + 14} ${hx - 9 * k} ${hy + 2}L${hx + 12 * k} ${hy + 4}Q${hx + 10 * k} -8 ${mix(12, 42 + w * 3, k)} 0Q10 6 ${mix(-10, -50 - w * 3, k)} 1Z`, SL, { x: -4, y: -4, dark: SL2 }); if (!p.halo && k > 0.6) for (const x of [-30, -16, 24]) p.ell(x + w, -5, 3.4, 2, SL2, 0); p.g.restore(); };
      const face = () => { if (k < 0.25) return; p.at(hx, hy, k, q => {
        for (const e of v > 0 ? [-1, 1] : [1, -1]) { const ex = e * 8 + 3 + 2 * sin(a + e), ey = -25 - (P.angry > 0.4 ? 4 : 0) + 1.5 * cos(a + e * 2); q.limb(e * 5, -6, e * 9, -14, ex, ey + 5, 4.6, SL); if (v > 0) q.at(ex, ey, 1, r => { if (P.dead || P.hurt) r.dot(0, 0, 7.6, '#fff', 3).path('M-3.5 -3.5l7 7M3.5 -3.5l-7 7', null, 3); else { r.dot(0, 0, 7.8, '#ffffff', 3.2); if (P.eye < 0.5) r.cel('M-7.6 0a7.6 7.6 0 0 1 15.2 0Q0 3 -7.6 0Z', SL, { lw: 3 }); else r.dot(2.2, 1, 3, LINE, 0); if (P.angry > 0.4) r.path(`M${-8} ${e < 0 ? -9 : -5}L8 ${e < 0 ? -5 : -9}`, null, 4); else if (P.eye > 0.5 && !r.halo) r.path('M-7.4 -2.4A7.8 7.8 0 0 1 7.4 -2.4Z', SL, 2.8); } }); else q.ball(ex, ey, 7.6, 7.6, SL, 3.2); }
        q.ball(1, 0, 14, 12, SL); if (v > 0) { if (!q.halo) q.ell(-5, 3, 3.4, 2.3, '#f5a3c4', 0).ell(13, 3, 2.6, 2.1, '#f5a3c4', 0); mouth(q, 6, 3, 4.6, P.mouth, { teeth: P.angry > 0.4 }); } q.mark('mouth', 16, 3); }, P.head * 0.6); };
      p.mark('mouth', 30, -30); if (v < 0) face(); slug();
      p.at(-9, mix(-10, 0, H) - Math.abs(w) * 1.5, 1, q => {
        // ปล่องไฟกับควัน
        q.at(-19, -58, 1, r => { r.cel('M-6 6L-6 -17L7 -17L7 6Z', '#c98a6a', { x: -3, y: 0, dark: '#8f5648' }).path('M-9 -17L10 -17', null, 8.6).path('M-9 -17L10 -17', null, 4, '#e0a888'); if (!P.dead && !r.halo) for (const i of [0, 1]) { const t = (P.step + i / 2 + P.angry * 0.6) % 1; fade(r, 0.95 - t, () => r.dot(1 - t * 9, -24 - t * 17, 3.4 + 4.6 * t, '#fff8ec', 2.4)); } }, -0.12);
        q.cel('M-25 1C-27 -18 -23 -34 -19 -45L21 -45C24 -34 28 -18 26 1Q0 8 -25 1Z', CR, { x: -6, y: 0, dark: '#d3ad8a' });
        // ประตู หน้าต่าง และเจ้าของบ้านแอบมองตอนตั้งโล่
        const lit = '#ffd257'; if (v > 0) {
          q.path('M5 3L5 -17Q5 -27 14 -27Q23 -26 22.6 -16L22 2Z', H > 0.5 ? '#a5673a' : '#4a2a3c', 3.6); if (H > 0.5) q.path('M10.5 -24L10.5 2M16.6 -26L16.6 2', null, 2.2, '#7a4628').dot(19, -11, 1.9, lit, 2); else q.at(22, 0, [0.5, 1], r => r.cel('M0 2L0 -26L16 -22L16 5Z', '#a5673a', { x: -3, y: 0, lw: 3.4 }));
          q.dot(-9, -24, 9.6, H > 0.5 ? '#3a2036' : lit, 3.8); if (H > 0.5) { if (!q.halo) for (const x of [-12.4, -5.4]) q.dot(x, -24, 3.2, '#fff', 0).dot(x + 1, -23.4, 1.6, LINE, 0); q.path('M-15 -30L-10 -27M-2.6 -30L-7.6 -27', null, 2.8, '#fff'); } else q.path('M-9 -33L-9 -15M-18 -24L0 -24', null, 2.6); q.path('M-20 -12Q-9 -8 2 -12', null, 7).path('M-20 -12Q-9 -8 2 -12', null, 3, '#a5673a'); for (const x of [-15, -8, -2]) q.dot(x, -14.5, 3, ['#ff8fb0', '#ffd257', '#ff8fb0'][Math.round((x + 15) / 6.5)], 2.2);
        } else { q.dot(0, -24, 9.6, H > 0.5 ? '#3a2036' : lit, 3.8).path('M0 -33L0 -15M-9 -24L9 -24', null, 2.6); q.path('M-18 -7l8 0M8 -5l8 0M-16 -36l6 0', null, 2.6, '#d3ad8a'); }
        q.at(0, -42, 1, r => cap(r, 41, 37, '#b173e0', { dark: '#7a45aa', gill: '#f7d9e6', rib: '#d3a3c4', b: 8, spots: [[-0.52, -0.36, 0.15, 0.12], [-0.06, -0.62, 0.17, 0.13], [0.46, -0.42, 0.14, 0.12], [0.1, -0.16, 0.1, 0.07], [0.84, -0.12, 0.09, 0.09]] }), 0.04 * w + (H > 0.5 ? 0.02 * P.flap : 0));
        q.mark('top', 0, -88).mark('tip', 38, -30);
      }, P.lean * 0.2);
      if (v > 0) face(); if (k > 0.5) p.mark('tip', hx + 14, hy);
    } });

  // ============================================================ แมงมุมถักไหมพรม
  const SOCK = ['#ff6f61', '#ffd34e', '#5fc9b5', '#6fb7ff', '#ff9ac8', '#b6e05a', '#ff9a3c', '#f4f0ff'];
  const furry = (n, r, k) => { let d = ''; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, m = (a + b) / 2 + 0.12; d += (i ? 'L' : 'M') + `${(cos(a) * r).toFixed(1)} ${(sin(a) * r * 0.94).toFixed(1)}Q${(cos(m - 0.1) * r * 1.04).toFixed(1)} ${(sin(m - 0.1) * r).toFixed(1)} ${(cos(m) * r * k).toFixed(1)} ${(sin(m) * r * k * 0.94).toFixed(1)}`; } return d + 'Z'; }, FUZ = furry(17, 21, 1.2);
  STYLES.z2_yarn = { w: { hF: [4, -42], hB: [-20, -40], wr: -0.3, lean: -0.14, sy: 1.05, mouth: 0.6 }, h: { hF: [30, -4], hB: [22, 4], wr: 1.35, lean: 0.16, dx: 6, mouth: 1 }, fw: 'strings', fa: 'z2_yarn', atk: 0.75 };
  STYLES.z2_poke = { w: { hF: [-6, -24], hB: [-10, -18], wr: 1.0, lean: -0.12, dx: -8 }, h: { hF: [30, -2], hB: [24, 6], wr: 1.6, lean: 0.14, dx: 13, mouth: 1 }, fa: 'stab', atk: 0.45 };
  def('แมงมุมถักไหมพรม', { w: 46, h: 80, gait: 'spider', walk: 0.7, idle: 1.5, melee: 'z2_poke', die: 'splat', bits: '#ff7fa5', rest: { hF: [6, 6], hB: [-1, 7], wr: 0.95 }, moves: { thread: 'z2_yarn' }, colors: { thread: '#ff9ac8' },
    draw(p, P, v) {
      const C = '#9670cc', C2 = '#5f4296', a = P.step * TAU, s = P.stride, bob = s > 0.5 ? Math.abs(sin(a * 2)) * 2 : 0;
      const sock = (x, y, r, c, i) => p.at(x, y, 1, q => { q.cel('M-5 -12L5 -12L5.4 -4Q14 -4 14 2Q13 5 6 5L-3 5Q-6 3 -5 -12Z', c, { x: -2, y: -1, lw: 3.4 }); hi(q, i % 2 ? 'M-4 -4L5 -4' : 'M-3 -6.5L4.4 -6.5M-3 -2L6 -2', 2.4, i === 7 ? '#ff6f61' : '#fff6ea'); q.path('M-5.6 -12.4L5.6 -12.4', null, 7).path('M-5.6 -12.4L5.6 -12.4', null, 3, lite(c, 0.5)); if (i === 4) q.ell(12, 1.4, 3.4, 2.8, C, 2.4); }, r);
      const leg = (i, side) => { const j = i % 3, ph = a + j * 2.1 + (side > 0 ? 0 : 3.14), x0 = -8 + j * 9, dir = [-1.05, -0.2, 1][j], fx = x0 + dir * 32 + sin(ph) * 9 * s + side * 3, fy = (side > 0 ? 1 : -9) - Math.max(0, cos(ph)) * 9 * s, kx = x0 + dir * 30, ky = (side > 0 ? -40 : -56) - Math.abs(j - 1) * 6 - bob; p.limb(x0, -30 - bob, kx, ky, fx, fy - 11, 5.4, side > 0 ? C : C2); sock(fx, fy - 2, 0, SOCK[i + (side > 0 ? 0 : 3)], i + (side > 0 ? 0 : 3)); };
      for (const i of [0, 1, 2]) leg(i, -1);
      const ball = () => p.at(-19, -48 - bob, 1, q => { q.ball(0, 0, 22, 21, '#ff7fa5'); if (!q.halo) { q.path('M-19 -8Q-2 -22 17 -11M-21 1Q-2 -14 21 -2M-19 9Q0 -4 20 7', null, 2.8, '#c94a78'); q.path('M-8 19Q-16 4 -4 -19M3 20Q-5 4 8 -19', null, 2.8, '#c94a78'); } hi(q, 'M-14 -9Q-9 -15 -3 -17', 3.4, '#ffd3e0'); rope(q, `M-16 14Q-30 20 -27 ${32 + 2 * P.flap}Q-20 44 -34 46`, 3, '#ff7fa5'); }, 0.07 * P.flap);
      if (v > 0) ball();
      if (v > 0) for (const i of [0, 1, 2]) leg(i, 1);
      p.at(9, -43 - bob, 1.22, q => {
        const hand = (e) => { const h = e > 0 ? P.hF : P.hB, x0 = e > 0 ? 14 : -10, y0 = 11, x1 = x0 + (e > 0 ? 7 : 4) + h[0] * 0.86 + e * cl(-h[1] / 26) * 15, y1 = y0 + h[1] * 0.86, c = SOCK[e > 0 ? 6 : 7], r = e > 0 ? P.wr : P.angry > 0.4 ? P.wr * (P.wr > 0.7 ? 1 : -1) : -0.95; q.limb(x0, y0, x0 + 8 * e + 4, y1 - 12, x1, y1, 5, e > 0 ? C : C2); q.at(x1, y1, 1, n => { n.at(0, 0, 1, u => { u.path('M0 11L0 -28', null, 7.4).path('M0 11L0 -28', null, 3.4, '#f3d9a4').dot(0, 12, 4, '#ff6f61', 2.6); if (e > 0) u.mark('tip', 0, -30); }, r); n.ball(0, 0, 6.4, 6, c, 3.4); hi(n, 'M-4 -1.6L4 -1.6', 2.2, e > 0 ? '#fff6ea' : '#ff6f61'); }); if (e < 0) q.mark('handB', x1, y1 - 20); else q.mark('hand', x1, y1); return [x1, y1]; };
        const over = P.hF[1] < -8; if (v < 0 || over) { hand(1); hand(-1); }
        q.path(FUZ, C, 4.2); if (!q.halo) { q.g.save(); q.g.beginPath(); q.g.arc(0, 0, 21, 0, 7); q.g.clip(); q.ell(6, 7, 24, 23, C2, 0); q.ell(-4, -4, 23, 22, C, 0); q.g.restore(); } hi(q, 'M-13 -8Q-9 -16 -1 -17', 3.6, '#ad8ae0');
        if (v > 0) {
          eyes(q, 6, -3, 8.8, 1.3, P); if (!q.halo) for (const x of [-4, 16]) { q.dot(x, -14.6, 3.2, '#fff', 2.4); q.dot(x + 0.8, -14.2, 1.4, LINE, 0); } mouth(q, 6.5, 9.5, 4.6, P.mouth); q.path('M2 9.5l2.2 5l2 -4.6zM8.6 9.8l2 4.8l2.2 -5z', '#fff', 2);
          // ผ้าพันคอที่ถักไม่เสร็จสักที
          const L = P.angry > 0.4 ? 10 : 24 + 4 * sin(a), mx = 6 + (P.hF[0] + P.hB[0]) / 2, my = 10 + (P.hF[1] + P.hB[1]) / 2; if (!over) hand(-1); if (P.angry < 0.6) q.at(mx, my, 1, r => { r.cel(`M-10 0L10 0L${11 + P.flap} ${L}L${-9 + P.flap} ${L}Z`, '#5fc9b5', { x: -3, y: 0, lw: 3.4 }); if (!r.halo) r.path(`M-9.4 6L10 6M-9.4 16L10.4 16`, null, 4, '#ffd34e'); r.path(`M-7 ${L}l0 5M0 ${L}l0 5M7 ${L}l0 5`, null, 3); }); if (!over) hand(1);
        }
        q.mark('mouth', 16, 10).mark('top', 2, -34);
      }, P.lean);
      if (v < 0) { ball(); for (const i of [0, 1, 2]) leg(i, 1); }
    } });

  // ============================================================ กบพรางหมวกเห็ด
  STYLES.z2_tongue = { w: { dx: -8, sx: 1.06, sy: 0.92, mouth: 0.5, chk: 0.7 }, h: { dx: 6, mouth: 1, tng: 1, sx: 1.04, sy: 0.98 }, fa: 'stab', atk: 0.5 };
  STYLES.z2_puff = { w: { cap: -1, chk: 1, sy: 0.9, sx: 1.08 }, h: { cap: 1, chk: 0, sy: 1.07, sx: 0.97, mouth: 1 }, fw: 'inhale', fa: 'z2_cloud', atk: 0.9 };
  def('กบพรางหมวกเห็ด', { w: 56, h: 112, gait: 'hop', walk: 0.8, idle: 2.4, melee: 'z2_tongue', die: 'splat', bits: '#e0584f', rest: { cap: 0, chk: 0, tng: 0 }, moves: { spores: 'z2_puff' }, colors: { spores: '#d9ec7a', jump: '#d8e86a' },
    draw(p, P, v) {
      const G = '#c9da4c', G2 = '#8a9c2c', BE = '#fdf0c8', a = P.step * TAU, walk = P.stride > 0.5 && !P.angry, up = walk || P.dead || P.hurt ? 1 : cl(P.angry * 1.6), leap = P.style === 'jump' ? P.angry * cl((P.sy - 0.82) / 0.14) : walk ? Math.max(0, sin(a)) * 0.7 : 0, ph = 14 * P.flap * 0.08;
      const by = -mix(3, 13, up) - leap * 6;                                                      // ก้นกบ
      const hind = (e) => { const x = e * 33; if (leap > 0.3) { p.limb(x * 0.8, by - 12, x * 1.25, by + 2, x * 0.8 - 7, by + 13 + leap * 13, 11, e > 0 ? G : dark(G, 0.14)); p.at(x * 0.8 - 8, by + 17 + leap * 14, 1, q => q.cel('M-9 -3Q0 -9 9 -3L15 6L7 4L2 9L-3 4L-11 7Z', G, { x: -2, y: -2, lw: 3.8, dark: G2 }), 0.4); } else { p.cel(`M${x - 17} -4C${x - 22} -26 ${x + 16} -32 ${x + 18} -9Q${x + 17} 0 ${x} 1Z`, e > 0 ? G : dark(G, 0.12), { x: -4, y: -4, dark: G2 }); p.at(x + 5, 0, 1, q => q.cel('M-14 -4Q-2 -9 9 -6L18 -2L13 1L16 5L7 3L3 6L-2 3L-13 4Z', G, { x: -2, y: -2, lw: 3.8, dark: G2 })); } };
      const fore = (e) => { const x = e * 17 + 5, y = up > 0.4 ? 2 - leap * 14 : 2; p.limb(x - 1, by - 14, x + e * 7, by - 4, x + 3, y - 5, 8, G); p.at(x + 4, y, 1, q => { q.path('M-8 -2Q0 -7 9 -2', null, 10).path('M-8 -2Q0 -7 9 -2', null, 5, G); for (const d of [-8, 1, 10]) q.dot(d, 0, 3.6, G, 2.8); }); };
      if (up > 0.25) { if (v > 0) { hind(-1); } else { fore(-1); fore(1); hind(1); } }
      const bh = mix(27, 62, up), top = by - bh, bw = mix(27, 40, up), lick = () => { const L = 18 + 66 * P.tng, y = top + mix(17, 24, up); rope(p, `M12 ${y + 17}Q${16 + L * 0.4} ${y + 28} ${12 + L * 0.72} ${y + 13}Q${14 + L} ${y + 2} ${12 + L} ${y + 14}Q${8 + L} ${y + 22} ${4 + L} ${y + 15}`, 7.4, '#ff8296'); p.mark('tip', 14 + L, y + 12); };
      if (v < 0 && P.tng > 0.05) lick();
      p.cel(`M${-bw} ${by - 2}C${-bw - 7} ${by - bh * 0.6} ${-bw * 0.8} ${top} 0 ${top}C${bw * 0.85} ${top} ${bw + 7} ${by - bh * 0.6} ${bw} ${by - 2}Q0 ${by + 9} ${-bw} ${by - 2}Z`, up > 0.25 ? G : BE, { x: -6, y: -4, dark: up > 0.25 ? G2 : '#d6b98a' });
      if (v > 0) { if (up > 0.25) { p.path(`M${-bw * 0.55} ${by + 1}C${-bw * 0.7} ${by - bh * 0.5} ${bw * 0.95} ${by - bh * 0.5} ${bw * 0.8} ${by + 1}Q0 ${by + 6} ${-bw * 0.55} ${by + 1}Z`, BE, 0); } } else if (!p.halo && up > 0.25) for (const [x, y, r] of [[-20, 0.45, 6], [4, 0.3, 7], [22, 0.5, 5], [-4, 0.62, 4]]) p.ell(x, by - bh * y, r, r * 0.75, G2, 0);
      if (up > 0.25 && v > 0) hind(1); if (up > 0.25 && v < 0) hind(-1);
      const fy = top + mix(17, 24, up);
      if (v > 0) {
        if (up > 0.25) {
          const m = P.mouth, ck = P.chk; if (ck > 0.1) for (const e of [-1, 1]) p.ball(6 + e * 31, fy + 11, 5 + 11 * ck, 4 + 10 * ck, lite(G, 0.35), 3.6);
          if (m > 0.15) { p.path(`M-20 ${fy + 9}Q8 ${fy + 13} 35 ${fy + 8}Q34 ${fy + 14 + 16 * m} 8 ${fy + 15 + 16 * m}Q-17 ${fy + 14 + 15 * m} -20 ${fy + 9}Z`, '#8a2f45', 3.8); } else p.path(`M-21 ${fy + 9}Q8 ${fy + 19} 36 ${fy + 8}`, null, 4.2);
          // ลิ้นยาวม้วนปลาย
          if (P.tng > 0.05) lick(); else if (m > 0.4) rope(p, `M10 ${fy + 20 + 6 * m}q12 6 17 -1q3 -7 -3 -7`, 5.6, '#ff8296');
          if (!p.halo) p.ell(-19, fy + 4, 4.4, 2.8, '#ff9f8a', 0).ell(35, fy + 3, 3.6, 2.6, '#ff9f8a', 0); p.dot(4, fy + 2, 1.7, LINE, 0).dot(12, fy + 2, 1.7, LINE, 0);
        } else p.path(`M-22 ${top + 24}Q-24 ${top + 6} -20 ${top}L27 ${top}Q30 ${top + 8} 26 ${top + 20}Q4 ${top + 25} -22 ${top + 21}Z`, '#33203a', 0);
        fore(-1); if (up > 0.25) fore(1);
      }
      // หมวกเห็ด กับเต่าทองที่ปูผ้าปิกนิกเพราะนึกว่าเป็นเห็ดจริง
      const ct = top + mix(9, 13, up), sq = 1 + 0.2 * P.cap, wide = 1 - 0.09 * P.cap;
      p.at(2, ct, 1, q => {
        cap(q, 58 * wide, 50 * sq, '#e0584f', { dark: '#a3303f', gill: '#ffe3c0', rib: '#d9a98a', b: 11, spots: [[-0.58, -0.3, 0.15, 0.13], [-0.2, -0.7, 0.16, 0.11], [0.3, -0.5, 0.17, 0.14], [-0.12, -0.24, 0.1, 0.08], [0.72, -0.2, 0.11, 0.12], [0.24, -0.1, 0.07, 0.05]] });
        A.crack(q, 'M38 -8l-7 -7l3 -7l-8 -6');
        q.at(-9, -50 * sq - 1 - (up > 0.5 ? 5 : 0) - leap * 5, 1, r => { if (up < 0.5) r.path('M-15 2L-9 -2L16 -1L20 3Z', '#ffffff', 2.8).path('M-6 1l8 0M8 1l7 0', null, 2.4, '#6fb7ff'); r.at(2, -6, 1, b => { b.ball(0, 0, 8, 7, '#ffb52e', 3.2).path('M0 -7L0 6', null, 2.2).dot(-4, -1, 1.7, LINE, 0).dot(4, 1.4, 1.7, LINE, 0); b.ball(8, 0, 4.6, 4.6, '#4a3450', 2.6); b.dot(9.4, -1.2, up > 0.5 ? 2.4 : 1.5, '#fff', 0); if (up > 0.5) b.path('M4 -13L3 -20M9 -12L12 -19', null, 2.8); else b.path('M8 -4l2 -5', null, 2.2); }); });
      }, 0.03 * P.flap + ph * 0 + (walk ? 0.08 * cos(a) : 0));
      if (v > 0) { const ey = up > 0.25 ? fy - 8 : top + 14; for (const e of [-1, 1]) if (up > 0.25) p.ball(8 + e * 17, ey, 12.5, 12.5, G, 4); eyes(p, 8, ey, up > 0.25 ? 17 : 11, up > 0.25 ? 1.5 : 1.35, P, { c: '#fff6c8', lid: up > 0.25 ? G : null }); }
      p.mark('mouth', 26, fy + 16).mark('top', 2, ct - 62); if (!(P.tng > 0.05)) p.mark('tip', 46, fy + 10);
    } });

  // ============================================================ มอสเซลลา ราชินีเชื้อรา (เจ้าถิ่น วาดสด)
  const IV = '#fff3e4', PL = '#8b4a94', PL2 = '#572c68', GLOW = '#8ff0ff', KID = ['#ff7f6e', '#ffc04a', '#7fd0a0'];
  STYLES.z2_veil = { w: { hF: [16, -30], hB: [-16, -30], fold: 1, sy: 0.96, head: 0.12, lean: -0.05 }, h: { hF: [36, -8], hB: [-36, -8], fold: -0.7, sy: 1.05, head: -0.14, mouth: 0.8 }, fw: 'inhale', fa: 'z2_cloud', atk: 1 };
  STYLES.z2_wand = { w: { hF: [30, -36], hB: [-16, 8], wr: -0.5, lean: -0.08, head: -0.08 }, h: { hF: [40, -6], hB: [-20, 6], wr: 1.2, lean: 0.14, dx: 6, mouth: 0.7 }, fw: 'orb', fa: 'spit', atk: 0.6 };
  // เห็ดเด็ก: mood 0 ปกติ 1 โกรธ  job: 0 ถือชายกระโปรง 1 หลับยืน 2 เป่าฟองน้ำมูก
  const kid = (p, x, y, c, ph, P, v, rage, job) => {
    const T = now(), hop = P.style === 'summon' && P.angry > 0.3 ? Math.abs(sin(T * 9 + ph)) * 20 : P.stride > 0.5 ? Math.abs(sin(P.step * TAU + ph)) * 7 : 0, nap = job === 1 && !rage && P.angry < 0.4 && P.stride < 0.5;
    p.at(x, y - hop, 1, q => {
      q.ell(-5, 0, 5, 3, '#7a4a5a', 3).ell(5, 0, 5, 3, '#7a4a5a', 3); q.cel('M-9 0Q-12 -17 0 -18Q12 -17 9 0Q0 4 -9 0Z', IV, { x: -3, y: -2, lw: 3.8, dark: '#dcb9ae' });
      if (v > 0) { if (P.dead || P.hurt) q.path('M-3 -11l4 4M1 -11l-4 4M6 -11l4 4M10 -11l-4 4', null, 2.4); else if (nap) q.path('M-3 -8q2 2 4 0M5 -8q2 2 4 0', null, 2.4); else { q.dot(-1, -9, 2.1, LINE, 0).dot(7, -9, 2.1, LINE, 0); if (rage || P.angry > 0.4) q.path('M-4 -14L1 -11.6M10 -14L5 -11.6', null, 2.8); } if (rage || P.angry > 0.4) q.ell(3, -3.6, 2.6, 2.4, '#8a2f45', 2); else if (!nap) q.path('M1 -4.4q2 2 4 0', null, 2.2); if (nap) { const r = 3 + 2 * sin(T * 2); fade(q, 0.9, () => q.dot(10 + r, -4, r, '#d9f6ff', 2.2)); } }
      q.at(0, -15, 1, r => cap(r, 17, 15, c, { b: 3.4, spots: [[-0.4, -0.4, 0.2, 0.15], [0.3, -0.55, 0.2, 0.15]] }), 0.06 * sin(T * 2 + ph));
      if (rage && !nap) q.at(15, -8, 1, r => { r.path('M0 10L0 -12', null, 5.6).path('M0 10L0 -12', null, 2.2, '#c9a06a').path('M-5 -20L-5 -13Q0 -9 5 -13L5 -20M0 -20L0 -12', null, 3.4); }, 0.2 + 0.12 * sin(T * 7 + ph)); else if (job === 0) q.limb(8, -8, 14, -14, 13, -17, 3.4, IV);
    }, nap ? 0.14 + 0.05 * sin(T * 1.4) : 0);
  };
  def('มอสเซลลา ราชินีเชื้อรา', { w: 58, h: 160, gait: 'glide', walk: 1.2, idle: 2.6, melee: 'z2_wand', meleeColor: GLOW, tele: 0.5, die: 'fade', bits: PL, rest: { fold: 0, hF: [16, 14], hB: [-14, 20], wr: 0.16 }, moves: { spores: 'z2_veil' }, colors: { spores: '#c9f0a0', summon: '#ffe27a' },
    draw(p, P, v) {
      const T = now(), rage = (P.phase > 1 || P.hp < 0.5) && !P.dead ? 1 : 0, GL = rage ? '#ff8fd0' : GLOW, pulse = 0.5 + 0.5 * sin(T * (rage ? 7 : 2.4)), a = P.step * TAU, s = P.stride, sw = sin(a) * 4 * s + 1.6 * sin(T * 1.7), F = P.fold;
      kid(p, -50, -13, KID[1], 1.1, P, v, rage, 0); kid(p, 46, -12, KID[2], 2.7, P, v, rage, 1);
      p.at(0, -72, 1, q => {
        q.g.translate(0, 72);
        const back = () => { // ผมใยเห็ด
          for (const [x, y, k] of [[-13, -34, -1], [-7, -28, -0.6], [9, -30, 0.7], [15, -36, 1]]) rope(q, `M${x} -122Q${x * 1.7} ${-100 + y * 0.1} ${x * 1.5 + sw * k * 0.7} ${-122 - y * 1.6}`, 6.4, '#cfe6f2'); };
        const arm = (e) => { const h = e > 0 ? P.hF : P.hB, x0 = e * 13, y0 = -102, x1 = x0 + h[0] * 1.15 + (P.style === 'heal' && e > 0 ? cl(-h[1] / 30) * 24 : 0), y1 = y0 + h[1] * 1.15, ax = x1 - x0, ay = y1 - y0;
          if (e > 0) q.at(x1, y1, 1, w => { w.path('M0 40L0 -28', null, 9).path('M0 40L0 -28', null, 4.4, '#e9d3b0'); w.path('M-4 30l8 -3M-4 22l8 -3', null, 2.6, '#b98f6a'); w.at(0, -26, 1, u => { u.cel('M-15 -2Q-17 -15 -6 -12Q-3 -24 0 -26Q4 -24 6 -12Q17 -15 15 -2Q0 8 -15 -2Z', PL, { x: -3, y: -3, lw: 4 }); u.dot(0, -13, 6.4 + pulse, GL, 3.2); hi(u, 'M-2.6 -15l1.6 -1.8', 2.6, '#ffffff'); }); w.mark('tip', 0, -44); }, P.wr);
          q.limb(x0, y0, x0 + ax * 0.5 + e * 7, y0 + ay * 0.5 + 7, x1, y1, 6.6, IV); q.at(x0 + ax * 0.3 + e * 2, y0 + ay * 0.3 + 2, 1, r => r.cel('M-9 -10Q0 -15 9 -10L14 12Q7 9 4 14Q0 9 -4 14Q-7 9 -14 12Z', PL, { x: -3, y: -3, lw: 4, dark: PL2 }), Math.atan2(ay, ax) - TAU / 4); q.ball(x1, y1, 5.6, 5.4, IV, 3.4); if (e > 0) q.mark('hand', x1, y1); else q.mark('handB', x1, y1); };
        back(); if (v < 0) arm(1); arm(-1);
        // กระโปรงครีบเห็ดเรืองแสง
        const w = 52 - F * 5, hem = []; q.cel(`M-13 -78C-18 -52 ${-w * 0.62 + sw * 0.3} -34 ${-w + sw} -9Q${-w * 0.8 + sw} 3 ${-w * 0.62 + sw} -3Q${-w * 0.42 + sw} 8 ${-w * 0.22 + sw} 1Q${sw} 10 ${w * 0.22 + sw} 1Q${w * 0.42 + sw} 8 ${w * 0.62 + sw} -3Q${w * 0.8 + sw} 3 ${w + sw} -9C${w * 0.62 + sw * 0.3} -34 18 -52 13 -78Z`, PL2, { x: -5, y: -2, dark: '#3c1d4c' });
        if (!q.halo) for (let i = -5; i <= 5; i++) { const x = i / 5.4 * w * 0.94 + sw, l = Math.abs(i) * 1.5; fade(q, 0.72 + 0.28 * sin(T * 3 + i), () => q.path(`M${i * 1.9} -66Q${i * 4.4} -40 ${x} ${-2 - l}`, null, 4.8, i % 2 ? GL : mixHex(GL, PL, 0.22))); }
        q.cel(`M-14 -78C-19 -60 ${-w * 0.5} -48 ${-w * 0.74 + sw * 0.6} -33Q${-w * 0.56} -25 ${-w * 0.44 + sw * 0.6} -33Q${-w * 0.28} -21 ${-w * 0.14 + sw * 0.5} -31Q${sw * 0.5} -18 ${w * 0.14 + sw * 0.5} -31Q${w * 0.28} -21 ${w * 0.44 + sw * 0.6} -33Q${w * 0.56} -25 ${w * 0.74 + sw * 0.6} -33C${w * 0.5} -48 19 -60 14 -78Z`, PL, { x: -5, y: -4, dark: PL2 }); hi(q, `M-14 -66Q-20 -52 ${-w * 0.52} -40`, 3.6, '#c98ad0'); if (!q.halo) for (const [x, y] of [[-24, -40], [-6, -42], [13, -41], [28, -40], [4, -56], [-11, -58]]) q.dot(x, y, 3, '#f6c4e4', 0);
        q.cel('M-13 -76L-15 -104Q0 -112 15 -104L13 -76Q0 -70 -13 -76Z', PL, { x: -4, y: -2, dark: PL2 }); if (v > 0) { q.path('M-9 -106Q1 -92 11 -106Q1 -111 -9 -106Z', IV, 3); q.path('M1 -94L1 -78M-4 -90l10 -3M-4 -84l10 -3', null, 2.4, '#f6c4e4'); q.dot(1, -98, 3.6 + pulse * 0.6, GL, 2.6); } q.path('M-14 -77Q0 -70 14 -77', null, 8.6).path('M-14 -77Q0 -70 14 -77', null, 4.2, '#f0c86a');
        // หัวและมงกุฎเห็ดสามชั้น
        q.at(2, -109, 1.17, h => {
          h.path('M0 2L0 -8', null, 11).path('M0 2L0 -8', null, 6, '#f1d6c4'); h.cel('M-17 -26C-19 -10 -8 2 2 3C12 2 21 -10 19 -26Q1 -40 -17 -26Z', IV, { x: -4, y: -3, dark: '#e0bfb0' });
          if (v > 0) {
            if (P.dead || P.hurt) eyes(h, 4, -17, 7.6, 1, P); else if (rage || P.angry > 0.4) { for (const e of [-1, 1]) { const x = 4 + e * 7.8; h.path(`M${x - 5.6} ${-17 - (e < 0 ? 3 : -1)}Q${x} ${-24 + (e < 0 ? 0 : 0)} ${x + 5.6} ${-17 - (e < 0 ? -1 : 3)}Q${x} -10.6 ${x - 5.6} ${-17 - (e < 0 ? 3 : -1)}Z`, rage ? GL : '#ffffff', 2.8).dot(x + 0.8, -16.4, 2.4, rage ? '#ffffff' : '#7a2f86', 0); h.path(`M${x - 6.5} ${-25 + (e < 0 ? 0 : 5)}L${x + 6.5} ${-20 - (e < 0 ? 0 : 5)}`, null, 4); } }
            else { for (const e of [-1, 1]) { const x = 4 + e * 7.6, o = P.eye > 0.5 ? 1 : 0; if (o) h.path(`M${x - 5} -17Q${x} -13 ${x + 5} -17Q${x} -9.6 ${x - 5} -17Z`, '#ffffff', 0).dot(x + 0.6, -14.6, 2.2, '#7a2f86', 0); h.path(`M${x - 5.6} -17.4Q${x} -13.6 ${x + 5.6} -17.4`, null, 4).path(`M${x + e * 5} -17l${e * 3.6} -2.4M${x + e * 4} -15l${e * 3.4} 0`, null, 2.4); } }
            if (!h.halo) h.ell(-7, -8.5, 3.6, 2.2, '#ffb0b8', 0).ell(15, -8.5, 3, 2, '#ffb0b8', 0).dot(12, -5, 1.2, LINE, 0); if (P.mouth > 0.2) h.ell(4.6, -4.4, 3.8, 1.6 + 4 * P.mouth, '#8a2f45', 2.6); else h.path('M1.4 -5.4Q4.6 -8 8 -5.4Q4.6 -1.6 1.4 -5.4Z', '#c9486a', 2);
          } else for (const x of [-10, -3, 4, 11]) rope(h, `M${x} -26Q${x * 1.3} -8 ${x * 1.4 + sw * 0.3} 14`, 6, '#cfe6f2');
          if (!h.halo) ;
          const tier = (y, w2, h2, c, n) => h.at(1 - F * 0, y, [1 - 0.12 * F * (n === 0 ? 1 : 0.6), 1 + 0.12 * F], r => { fade(r, 0.35 + 0.25 * pulse, () => { if (!r.halo) r.ell(0, 2, w2 * 1.12, 9, GL, 0); }); cap(r, w2, h2, c, { gill: GL, rib: '#ffffff', b: 6.4 - n, dark: dark(c, 0.36), spots: n === 2 ? [[-0.3, -0.5, 0.2, 0.16]] : [[-0.62, -0.32, 0.11, 0.12], [-0.22, -0.55, 0.12, 0.11], [0.26, -0.45, 0.13, 0.12], [0.68, -0.28, 0.1, 0.11]] }); }, (0.02 + 0.02 * n) * sin(T * 1.6 + n) + (rage ? 0.012 * sin(T * 30) : 0));
          tier(-31, 39, 21, '#d64f6c', 0); tier(-49 + F * 5, 27, 19, '#e8735f', 1); tier(-66 + F * 9, 16, 17, '#f5a052', 2);
          h.at(1, -84 + F * 12, 1 + 0.12 * pulse, r => { r.path('M0 -15L4 -5L13 -3L5 3L6 12L0 6L-6 12L-5 3L-13 -3L-4 -5Z', '#ffe89a', 3.4); r.dot(0, -1, 3, '#ffffff', 0); });
          A.crack(h, 'M34 -34l-7 -3l1 -7l-8 -3'); h.mark('mouth', 12, -5).mark('top', 0, -100);
        }, P.head);
        if (v > 0) arm(1);
      }, P.lean);
      if (rage && !p.halo) for (let i = 0; i < 5; i++) { const k = (T * 0.6 + i / 5) % 1; fade(p, 1 - k, () => p.dot(sin(i * 2.3) * 48, -10 - k * 130, 3.4 - 1.6 * k, GL, 0)); }
      kid(p, -30, 5, KID[0], 0, P, v, rage, 2);
    } });
  // กรอบภาพ สร้างโดย set1/tools/build_boxes.py ห้ามแก้มือ
  Object.assign(A.BOXES = A.BOXES || {}, {
    "เห็ดเป่าแตร": {"idle|":[-29,-104,54,10],"walk|":[-32,-104,56,10],"hurt|":[-43,-104,51,10],"die|":[-29,-104,51,10],"wind|z2_note":[-39,-104,51,10],"strike|z2_note":[-39,-105,62,10],"recover|z2_note":[-29,-106,64,10],"wind|z2_toot":[-50,-104,51,10],"strike|z2_toot":[-50,-104,67,10],"recover|z2_toot":[-29,-107,68,10]},
    "หอยทากบ้านเห็ด": {"idle|":[-58,-116,61,12],"walk|":[-61,-118,62,12],"hurt|":[-60,-109,60,12],"die|":[-58,-97,69,12],"wind|z2_bonk":[-58,-116,61,12],"strike|z2_bonk":[-58,-111,82,12],"recover|z2_bonk":[-58,-113,82,12],"wind|z2_home":[-58,-110,61,13],"strike|z2_home":[-58,-101,40,13],"recover|z2_home":[-58,-110,61,13]},
    "แมงมุมถักไหมพรม": {"idle|":[-66,-82,80,25],"walk|":[-69,-84,80,27],"hurt|":[-63,-82,80,22],"die|":[-63,-82,80,22],"wind|z2_poke":[-63,-92,81,22],"strike|z2_poke":[-63,-92,111,12],"recover|z2_poke":[-63,-82,111,22],"wind|z2_yarn":[-63,-123,80,22],"strike|z2_yarn":[-63,-123,112,12],"recover|z2_yarn":[-63,-82,112,22]},
    "กบพรางหมวกเห็ด": {"idle|":[-65,-95,69,13],"walk|":[-69,-160,73,29],"hurt|":[-64,-152,68,14],"die|":[-64,-152,68,14],"wind|z2_tongue":[-64,-152,68,14],"strike|z2_tongue":[-64,-152,108,14],"recover|z2_tongue":[-64,-152,108,14],"wind|jump":[-64,-163,68,32],"strike|jump":[-64,-163,68,32],"recover|jump":[-64,-152,68,14],"wind|z2_puff":[-70,-144,74,14],"strike|z2_puff":[-70,-162,74,14],"recover|z2_puff":[-64,-162,68,14]}
  });
})(typeof self !== 'undefined' ? self : globalThis);
