// art1.js: ภาพสัตว์เลี้ยงดัน 1–4  วาดด้วยปากกาของ game/mobs หันขวา จุด 0, 0 คือเท้า y ติดลบคือขึ้น สูงไม่เกิน 74 หน่วย (× 0.8 บนแมพ)
// draw(p, P, v, c)   v = 1 เห็นหน้า -1 เห็นหลัง   c = [สีหลัก, สีรอง, สีเน้น]
// P: t รอบลมหายใจ 0–1, step รอบก้าว, go กำลังเดิน 0–1, act นิสัยประจำตัว 0–1 (0 = ไม่ได้ทำ), eye ลืมตา, mouth อ้าปาก, flap ปีก −1–1, cheer ดีใจ 0–1
(function (root) {
  const A = root.AldriaMobs, { eyes, mouth, dark, lite } = A, ART = {}, TAU = Math.PI * 2, S = Math.sin, C = Math.cos, LINE = A.LINE, up = k => S(Math.PI * Math.max(0, Math.min(1, k)));
  const art = (n, f) => { ART[n] = f; };
  // เท้าคู่: x = ระยะห่าง  ยกสลับข้างตามก้าว
  const feet = (p, P, x, c, o) => { o = o || {}; for (const e of [-1, 1]) { const a = P.step * TAU + (e > 0 ? 0 : Math.PI); p.ell((o.x || 0) + e * x + S(a) * (o.s || 6) * P.go, -(o.y || 3) - Math.max(0, C(a)) * (o.u || 6) * P.go, o.rx || 7, o.ry || 4.5, c, 3); } };
  // สี่ขาสั้น
  const paws = (p, P, xs, y, w, c, far) => xs.forEach((x, i) => { const near = i % 2 === 0; if (far === near) return; const a = P.step * TAU + i * Math.PI * 0.95; p.limb(x, y, x, y / 2, x + S(a) * 7 * P.go, -3 - Math.max(0, C(a)) * 6 * P.go, w, near ? c : dark(c)); });
  const face = (p, x, y, d, s, P, o) => { if (p.halo) return; eyes(p, x, y, d, s, P, o); if (P.eye > 0.5 && !(o && o.glow)) for (const e of [-1, 1]) p.dot(x + e * d - 1.2 * s, y - 2.4 * s, 1.5 * s, '#fff', 0); };
  const blush = (p, x, y, d, c) => { if (!p.halo) for (const e of [-1, 1]) p.ell(x + e * d, y, 3.6, 2.2, c || '#ff9f98', 0); };
  const steam = (p, x, y, k, c) => { if (p.halo || k <= 0) return; const g = p.g, a = g.globalAlpha; for (let i = 0; i < 3; i++) { const q = (k + i / 3) % 1; g.globalAlpha = a * (1 - q) * 0.85; p.dot(x + S(q * 5 + i * 2) * 4, y - q * 20, 3 + q * 4, c || '#fffaf2', 2, '#b9a9b8'); } g.globalAlpha = a; };
  const straw = (p, d, w) => p.path(d, null, (w || 3) + 4).path(d, null, w || 3, '#f0cf74');
  A.PetKit = { ART, art, feet, paws, face, blush, steam, straw, up, TAU };

  // ================================================================ ดัน 1
  art('ลูกเจี๊ยบหมวกฟาง', (p, P, v, c) => {
    feet(p, P, 8, '#ef8a3a', { rx: 6.5 }); p.cel('M-20 -20L-31 -29L-27 -14Z', c[1]);
    p.ball(0, -24, 21, 20, c[0]); p.at(-9, -18, 1, q => q.cel('M0 -7Q-17 -6 -15 6Q-5 11 5 3Z', c[1], { lw: 3 }), -0.2 - P.flap * 0.6);
    if (v > 0) { face(p, 10, -28, 7, 0.85, P); blush(p, 10, -20, 11); p.path(`M8 -24L${19 + P.mouth * 2} -21L8 ${-17 + P.mouth * 5}Z`, '#ef8a3a', 3); }
    p.at(2, -40, 1, q => { q.cel('M-27 3Q0 -9 28 2Q20 11 0 10Q-20 11 -27 3Z', '#f0cf74', { lw: 3.4 }).cel('M-15 1Q-15 -16 1 -17Q16 -16 16 0Q0 7 -15 1Z', '#f5dc8c').path('M-15 -1Q0 6 16 -2', null, 5, c[2]); q.path('M-8 -16l-5 -8M-3 -17l2 -9', null, 3); }, 0.08 + S(P.t * TAU) * 0.03);
  });

  art('แมวนอนบนฟักทอง', (p, P, v, c) => {
    p.cel('M-27 -3Q-35 -34 0 -36Q35 -34 27 -3Q0 6 -27 -3Z', c[0]); if (!p.halo) for (let i = 0; i < 5; i++) { const x = ((i / 5 + P.step * P.go) % 1) * 2 - 1; p.path(`M${x * 14} -35Q${x * 36} -18 ${x * 16} 1`, null, 2.6, dark(c[0], 0.35)); }
    const tail = S(P.t * TAU) * 6; p.limb(-20, -36, -34, -30 + tail, -31, -16 + tail, 6, c[1]);
    p.cel('M-26 -33Q-24 -49 0 -49Q22 -48 24 -34Q0 -26 -26 -33Z', c[1]); if (!p.halo) p.path('M-12 -48l-2 8M-4 -49l-1 8', null, 3, dark(c[1], 0.3));
    p.at(16, -43 - up(P.act) * 7, 1, q => {
      q.path('M-13 -5L-12 -20L-3 -12ZM12 -5L13 -20L4 -12Z', c[1], 3.4).ball(0, -2, 15.5, 12, c[1]);
      if (v > 0) { q.path('M-9 -3q3.5 4 7 0M3 -3q3.5 4 7 0', null, 3); mouth(q, 1, 3, 3, P.act ? up(P.act) : 0); if (!P.act) { const z = 3 + 3 * Math.abs(S(P.t * Math.PI)); q.dot(12, 2, z, '#dff4ff', 2); } }
    }, -0.12 - up(P.act) * 0.25);
    p.limb(20, -34, 25, -30, 24, -22 + tail * 0.4, 6, c[1]);
  });

  const crow = (p, P) => { p.path('M-9 0L-18 5', null, 7).path('M-9 0L-18 5', null, 3, '#4a4466').ball(-2, -4, 10, 8, '#5d5680', 3).ball(6, -11, 6.6, 6, '#5d5680', 3).path('M11 -13L20 -9L11 -8Z', '#f0a93c', 2.6).dot(7, -12, 1.9, '#fff', 0); };
  art('หุ่นไล่กาจิ๋ว', (p, P, v, c) => {
    const w = S(P.step * TAU) * 0.1 * P.go; p.path('M0 0L0 -26', null, 9).path('M0 0L0 -26', null, 4.4, '#a87442'); p.at(0, -24, 1, q => {
      q.path('M-29 -11L29 -13', null, 8).path('M-29 -11L29 -13', null, 3.8, '#a87442'); straw(q, 'M-30 -12l-6 -4M-30 -10l-5 5M30 -14l6 -4M30 -12l5 5');
      q.cel('M-25 -17Q0 -22 25 -19L24 -7L11 -8L13 6Q0 10 -13 6L-11 -7L-24 -5Z', c[0]); straw(q, 'M-9 6l-2 7M0 7l0 7M9 6l3 6'); if (v > 0) q.path('M-9 -17L10 -18L2 -7Z', c[2], 3).path('M4 -2l7 0l0 6l-7 0z', c[1], 2);
      q.at(0, -20, 1, h => { h.ball(0, -10, 15, 13.5, c[1]); if (v > 0) { h.dot(-1, -9.5, 3.2, '#3a2a35', 0).dot(10, -9.5, 3.2, '#3a2a35', 0); h.path('M-4 -3Q5 2 13 -4M0 -4l0 4M5 -3l0 5M10 -4l0 4', null, 2.2); blush(h, 5, -5, 11); } h.cel('M-22 -17Q0 -9 23 -18Q15 -25 11 -24L5 -33L-9 -30L-12 -22Q-20 -22 -22 -17Z', '#9a6a3f', { lw: 3.4 }); }, w);
      const f = up(P.act); q.at(0, -47 - f * 10, 0.74, r => { crow(r, P); if (f > 0.05) r.path(`M-6 -8Q-18 ${-20 - 8 * P.flap} -20 -6ZM2 -9Q-2 ${-26 - 8 * P.flap} -12 -20Z`, '#4a4466', 3); }, f * 0.15);
    }, w);
  });

  art('ลูกหมีนายอำเภอ', (p, P, v, c) => {
    const s = S(P.step * TAU) * 2 * P.go; if (P.act < 0.02) p.cel(`M-12 -22Q-24 -16 -33 -6Q-45 -3 -49 ${1 + s}Q-32 6 -18 1Q-12 -8 -8 -18Z`, c[1]).path(`M-42 -2l7 3M-34 -5l8 5`, null, 2.6, lite(c[1], 0.6));
    feet(p, P, 9, dark(c[0], 0.2)); p.ball(0, -20, 18, 18, c[0]); if (v > 0) { p.ell(4, -17, 10, 11, lite(c[0], 0.45), 0); p.at(-8, -26, 1, q => q.path('M0 -7L2 -2L7 -2L3 1.5L5 7L0 3.6L-5 7L-3 1.5L-7 -2L-2 -2Z', '#ffd23f', 2.4), 0.45); }
    p.limb(-15, -25, -20, -21, -13, -17, 7, c[0]); p.limb(15, -25, 21, -20, 19, -13, 7, c[0]);
    p.at(2, -38, 1, h => { for (const e of [-1, 1]) h.ball(e * 15, -13, 6.5, 6.5, c[0], 3.2); h.ball(0, -4, 19, 16, c[0]);
      if (v > 0) { h.ell(8, 2, 8, 6, lite(c[0], 0.5), 0).ell(9, -2, 3.4, 2.6, LINE, 0); face(h, 6, -6, 8.5, 0.8, P); mouth(h, 9, 4, 3, P.mouth); }
      h.cel('M-24 -11Q0 -5 25 -13Q22 -19 14 -18Q12 -31 4 -29Q0 -27 -5 -29Q-13 -30 -13 -17Q-22 -17 -24 -11Z', c[2], { lw: 3.4 }); if (v > 0) h.dot(4, -18, 3.4, '#ffd23f', 2.4); }, -0.05);
    if (P.act > 0.02) p.at(0, 0, [1, Math.min(1, up(P.act) * 1.6)], q => q.cel('M-24 2Q-27 -36 0 -38Q28 -36 24 2Q0 8 -24 2Z', c[1]).path('M-12 -30l2 24M2 -33l0 30M15 -29l-1 24', null, 3, lite(c[1], 0.55)));
  });

  // ================================================================ ดัน 2
  art('ซาลาเปาไส้ทะลัก', (p, P, v, c) => {
    const b = P.act ? up(P.act) : 0, w = S(P.step * TAU) * P.go, sx = 1 + w * 0.09 + b * 0.06; p.at(0, 0, [sx, 1 / sx], q => {
      q.cel('M-30 0Q-37 -30 -9 -39Q0 -45 9 -39Q37 -30 30 0Q0 9 -30 0Z', c[0], { dark: '#e5cdb6' }); q.path('M0 -43Q-4 -36 -13 -30M0 -43Q-1 -34 -2 -28M0 -43Q5 -36 13 -31', null, 3).cel('M-6 -40Q-7 -50 1 -50Q8 -49 6 -40Q0 -37 -6 -40Z', c[0], { lw: 3.2 });
      const o = 6 + b * 9; q.cel(`M-31 -20Q${-34 - o} -22 ${-34 - o} -10Q${-38 - o} 2 -26 3Q-16 5 -17 -5Q-20 -17 -31 -20Z`, c[1], { lw: 3.4 }).path(`M${-30 - b * 4} -12l4 1M-28 -4l5 -1`, null, 3.4, lite(c[1], 0.5));
      if (v > 0) { face(q, 8, -17, 9, 0.95, P); blush(q, 8, -10, 15, c[2]); mouth(q, 8, -9, 3.6, P.mouth); }
    }); steam(p, 2, -52, P.act ? P.act * 2 % 1 : (P.t * 0.99), '#fffaf2');
  });

  art('แพนด้าแบกหม้อข้าว', (p, P, v, c) => {
    const e = up(P.act); feet(p, P, 11, c[1], { rx: 8 });
    const pot = () => p.at(-4, -53 + e * 2, 1, q => { q.cel('M-23 -8Q-26 11 -9 13L9 13Q26 11 23 -8Z', c[2]).path('M-26 -8L26 -8', null, 9).path('M-26 -8L26 -8', null, 4, lite(c[2], 0.3)); q.cel('M-20 -10Q-14 -23 0 -22Q14 -23 20 -10Z', '#fffdf4', { lw: 3.2, dark: '#dcd6cc' }); if (!p.halo) q.path('M-9 -15l3 1M0 -18l3 1M7 -14l3 -1', null, 2, '#b9b0b8'); }, -0.06 + S(P.step * TAU) * 0.05 * P.go);
    p.ball(0, -18, 19, 16, c[0]); p.path('M-17 -26Q0 -19 17 -26L16 -33L-16 -33Z', c[1], 3); pot();
    p.at(6, -33, 1, h => { for (const k of [-1, 1]) h.ball(k * 14, -10, 6, 6, c[1], 3.2); h.ball(0, -1, 18, 14.5, c[0]); if (v > 0) { h.ell(-3, -2, 5.6, 6.6, c[1], 0, null, 0.5).ell(12, -2, 5.6, 6.6, c[1], 0, null, -0.5); if (P.eye > 0.5) h.dot(-2, -2, 2.4, '#fff', 0).dot(11, -2, 2.4, '#fff', 0); else h.path('M-6 -2q3 3 6 0M9 -2q3 3 6 0', null, 2.4, '#fff'); h.ell(5, 3, 3, 2, LINE, 0); mouth(h, 5, 7, 2.6, Math.max(P.mouth, e)); if (e > 0.3) blush(h, 4, 6, 13); } });
    p.limb(-17, -28, -27, -34, -23, -46, 8, c[1]); if (e > 0.05) { p.limb(16, -24, 27, -24, 22 - e * 4, -24 - e * 6, 8, c[1]); p.dot(20 - e * 4, -29 - e * 5, 5, '#fffdf4', 2.6); } else p.limb(17, -28, 27, -34, 20, -45, 8, c[1]);
  });

  art('กบถือใบบัว', (p, P, v, c) => {
    const l = P.go * Math.max(0, S(P.step * TAU)), spin = P.act * TAU; p.limb(-15, -8, -26, -14, -19 - l * 6, -2, 8, c[0]).limb(13, -8, 26, -13, 19 - l * 4, -2, 8, c[0]);
    p.path('M20 -16Q26 -34 15 -56', null, 8).path('M20 -16Q26 -34 15 -56', null, 3.6, c[1]);
    p.ball(0, -19, 21, 17, c[0]); p.ell(4, -13, 13, 9, c[2], 0); if (v < 0) p.path('M-7 -30Q-9 -18 -6 -8M8 -30Q10 -18 7 -8', null, 3, dark(c[0], 0.3));
    for (const e of [-1, 1]) { p.ball(4 + e * 10, -37, 7.5, 7.5, c[0], 3.4); if (v > 0) { if (P.eye > 0.5) p.dot(5.5 + e * 10, -37, 4.4, '#fff', 2.2).dot(6.5 + e * 10, -36.6, 2.2, LINE, 0); else p.path(`M${e * 10} -37q5 3.5 9 0`, null, 2.8); } }
    if (v > 0) { const m = P.mouth * 6; p.path(`M-8 -24Q5 ${-15 + m} 18 -25`, m > 1 ? '#8a3a4a' : null, 3); blush(p, 5, -23, 16); }
    p.limb(14, -20, 22, -20, 21, -24, 6, c[0]);
    p.at(13, -57, [1, 1 + S(spin) * 0.12], q => { q.cel('M-31 3Q-29 -13 0 -15Q29 -14 32 2L15 0L19 9Q0 12 -12 9Q-26 9 -31 3Z', c[1]); q.path(`M0 -8L${-22 * C(spin)} 4M0 -8L${C(spin) * 6} 9M0 -8L${20 * C(spin)} -2`, null, 2.6, lite(c[1], 0.35)); }, S(P.t * TAU) * 0.05 - 0.06);
  });

  art('ลูกหมูป่าผูกผ้ากันเปื้อน', (p, P, v, c) => {
    const n = up(P.act); paws(p, P, [-16, -12, 12, 16], -14, 8, dark(c[0], 0.15), true); p.path('M-24 -28q-9 -4 -6 -11q5 -4 8 2', null, 4);
    p.cel('M-26 -11Q-31 -38 -6 -39Q20 -40 23 -22Q22 -7 6 -7L-14 -6Q-24 -6 -26 -11Z', c[0]); if (!p.halo) p.path('M-21 -30Q-4 -36 10 -33M-24 -22Q-6 -29 8 -26', null, 4, c[1]);
    p.path('M-14 -38l-3 -8l6 4l1 -8l5 7l3 -8l4 7', dark(c[0], 0.35), 3); p.cel('M-10 -20Q4 -26 16 -19L17 -4Q3 3 -9 -4Z', '#fffaf0', { lw: 3 }).path('M-13 -22Q3 -29 18 -21', null, 5.5, c[2]); if (!p.halo) p.dot(1, -10, 2.4, c[2], 0).dot(9, -13, 1.8, '#a5784f', 0);
    paws(p, P, [-16, -12, 12, 16], -14, 8, dark(c[0], 0.05), false);
    p.at(17, -27 + n * 14, 1, h => { h.path('M-11 -10L-15 -25L-2 -15ZM7 -13L13 -25L14 -10Z', c[0], 3.4).ball(0, -4, 17, 14.5, c[0]); if (v > 0) { face(h, 2, -8, 7.5, 0.8, P); h.ball(14, 0, 8, 7, lite(c[0], 0.35), 3.2); h.dot(12, 0, 1.6, LINE, 0).dot(17, 0, 1.6, LINE, 0); h.path('M6 6l1 -7l4 6zM17 7l4 -5l0 7z', '#fffaf0', 2.2); } }, n * 0.45 + S(P.act * 40) * 0.05 * n);
  });

  // ================================================================ ดัน 3
  art('ตุ่นหมวกไฟฉาย', (p, P, v, c) => {
    if (!p.halo && v > 0) { const g = p.g, a = g.globalAlpha; g.globalAlpha = a * 0.34; p.path('M20 -55L68 -66L68 -26Z', '#fff3a0', 0); g.globalAlpha = a; }
    feet(p, P, 9, c[1], { rx: 7 }); p.cel('M-21 -4Q-27 -46 -2 -49Q25 -48 22 -4Q0 5 -21 -4Z', c[0]); if (v > 0) p.ell(4, -10, 12, 8, lite(c[0], 0.3), 0);
    if (v > 0) { if (P.eye > 0.5) p.dot(-1, -35, 3.6, '#fff', 2).dot(0, -35, 1.9, LINE, 0).dot(13, -36, 3.6, '#fff', 2).dot(14, -36, 1.9, LINE, 0); else p.path('M-4 -35q3 3 6 0M10 -36q3 3 6 0', null, 2.4); p.path('M9 -23l1 6l3 0l2 -6z', '#fff', 2.2).cel('M0 -30Q22 -34 29 -27Q22 -19 3 -21Z', lite(c[0], 0.4), { lw: 3 }).ball(28, -28, 5.5, 5, c[1], 3).path('M14 -23l9 3M12 -21l8 5', null, 1.8); }
    for (const e of [-1, 1]) p.at(e * 22, -13 - P.cheer * 18, [e, 1], q => q.cel('M-7 -5Q4 -11 10 -4L15 -1L9 2L13 7L6 7L5 12L-2 8Q-9 4 -7 -5Z', c[1], { lw: 3 }), S(P.step * TAU + e) * 0.25 * P.go);
    p.at(0, -47, 1, q => { q.cel('M-21 4Q-21 -17 0 -18Q22 -17 22 3Q0 9 -21 4Z', c[2]).path('M-25 4Q0 12 27 3', null, 7).path('M-25 4Q0 12 27 3', null, 2.8, lite(c[2], 0.35)); if (v > 0) q.ball(14, -7, 7.5, 7.5, '#7a7488', 3).dot(16, -7, 4.6, '#fffbd0', 0); });
  });

  const coin = (p, x, y, r, sq) => p.ell(x, y, r * (sq || 1), r, '#ffcf3a', 3).ell(x - r * 0.15, y - r * 0.15, r * 0.5 * (sq || 1), r * 0.5, '#fff0a8', 0);
  art('หีบสมบัติเดินได้', (p, P, v, c) => {
    const ch = P.act ? Math.abs(S(P.act * Math.PI * 3)) : 0, o = Math.max(P.mouth, ch, 0.16 + 0.05 * S(P.t * TAU)); feet(p, P, 15, c[1], { rx: 9, ry: 5, u: 8 });
    p.at(0, -7, 1, q => {
      if (v > 0) { q.path(`M-25 -20L25 -20L25 ${-25 - o * 20}L-25 ${-25 - o * 20}Z`, '#4d2132', 3); q.ell(4, -23, 15, 5, '#ffcf3a', 2.6); if (o > 0.4) q.cel(`M6 -22Q12 -27 20 -20Q24 -6 15 -4Q8 -5 9 -16Z`, c[2], { lw: 3 }); }
      q.at(0, -23 - o * 14, 1, l => { l.cel('M-28 3Q-30 -24 0 -25Q30 -24 28 3Z', c[0]).path('M-17 3L-17 -21M17 3L17 -21', null, 8).path('M-17 3L-17 -21M17 3L17 -21', null, 3.6, c[1]).path('M-29 2L29 2', null, 8).path('M-29 2L29 2', null, 3.6, c[1]); if (v > 0) { l.path('M-22 5l5 8l5 -8zM-8 5l5 8l5 -8zM8 5l5 8l5 -8z', '#fffdf0', 2.4); face(l, 3, -10, 9, 1, P); } }, -o * 0.16);
      q.cel('M-27 -20L27 -20L25 4L-25 4Z', c[0]).path('M-17 -20L-16 4M17 -20L16 4', null, 8).path('M-17 -20L-16 4M17 -20L16 4', null, 3.6, c[1]).path('M-28 -19L28 -19', null, 8).path('M-28 -19L28 -19', null, 3.6, c[1]); if (v > 0) q.path('M-15 -21l5 -7l5 7zM-1 -21l5 -7l5 7z', '#fffdf0', 2.4).path('M-3 -17l10 0l0 11l-10 0z', c[1], 3).dot(2, -12, 2, LINE, 0);
    });
  });

  art('ค้างคาวหิ้วตะเกียง', (p, P, v, c) => {
    const f = P.flap, wing = e => p.at(e * 11, -52, [e, 1], q => q.cel('M0 5Q8 -20 33 -15Q38 -5 34 6Q29 0 24 8Q19 1 14 9Q9 4 1 12Z', dark(c[0], 0.12), { x: -3, y: -3 }), -f * 0.75); wing(-1); wing(1);
    p.path('M-3 -36l-1 7M5 -36l1 7', null, 6).path('M-3 -36l-1 7M5 -36l1 7', null, 2.6, c[1]);
    p.at(1, -29, 1, q => { if (!p.halo) { const g = q.g, a = g.globalAlpha; g.globalAlpha = a * 0.3; q.dot(0, 15, 20 + 2 * S(P.t * TAU), c[2], 0); g.globalAlpha = a; } q.path('M-6 5Q0 -5 6 5', null, 3).path('M-9 4L9 4L7 9L-7 9Z', '#7a7488', 3).cel('M-8 9L8 9L9 22L-9 22Z', c[2], { lw: 3, dark: lite(c[2], 0.1) }).path('M-10 22L10 22L8 27L-8 27Z', '#7a7488', 3).path('M0 20q-5 -4 0 -9q5 5 0 9z', '#fff', 0); }, S(P.t * TAU) * 0.14 + P.go * 0.12);
    p.path('M-14 -60L-17 -76L-3 -67ZM14 -60L19 -76L5 -67Z', c[0], 3.4).ball(1, -53, 17, 16, c[0]); p.path('M-11 -66l-3 -5M13 -66l3 -5', null, 3, c[1]);
    if (v > 0) { face(p, 6, -55, 7.5, 0.95, P); p.ell(6, -48, 3, 2, c[1], 2); mouth(p, 6, -44, 3, P.mouth); if (P.mouth < 0.2) p.path('M3 -44l1.5 4l1.5 -3.5zM8 -44l1.5 3.5l1.5 -4z', '#fff', 1.4); }
  });

  art('ลูกคางคกคาบเหรียญ', (p, P, v, c) => {
    const l = P.go * Math.max(0, S(P.step * TAU)), a = P.act; p.limb(-18, -9, -31, -16, -23 - l * 6, -2, 9, c[0]).limb(15, -8, 27, -10, 22, -2, 8, c[0]);
    p.cel('M-28 -5Q-34 -31 -8 -35Q28 -38 29 -14Q28 2 0 2Q-24 2 -28 -5Z', c[0]); p.ell(8, -8, 16, 8, c[1], 0); if (!p.halo) p.dot(-17, -25, 3.4, lite(c[0], 0.3), 2).dot(-9, -31, 2.6, lite(c[0], 0.3), 2).dot(-22, -15, 2.6, lite(c[0], 0.3), 2);
    p.cel('M-22 -8Q-22 -25 -8 -28L-3 0Q-18 1 -22 -8Z', c[2], { lw: 3 }); if (!p.halo) p.dot(-6, -9, 1.7, '#ffcf3a', 0).dot(-7, -17, 1.7, '#ffcf3a', 0);
    for (const e of [-1, 1]) { p.ball(9 + e * 10, -36, 8, 7.5, c[0], 3.4); if (v > 0) { if (P.eye > 0.5) p.ell(11 + e * 10, -36, 4.6, 4.4, '#ffe9a0', 2).ell(12 + e * 10, -36, 3, 1.4, LINE, 0); else p.path(`M${6 + e * 10} -36q5 3 9 0`, null, 2.8); } }
    if (v > 0) { p.path(`M-4 -20Q12 ${-14 + (a ? up(a) * 9 : 0)} 28 -21`, a ? '#8a3a4a' : null, 3); }
    const y = a ? -19 - up(a) * 38 : -18; if (v > 0 || a) coin(p, 21, y, 8.5, a ? 0.3 + 0.7 * Math.abs(C(a * 14)) : 0.9);
  });

  // ================================================================ ดัน 4
  art('ร่มผีขาเดียว', (p, P, v, c) => {
    const o = up(P.act), w = 21 + o * 13, h = 46 - o * 8; p.limb(0, -22, 3, -13, 1, -6, 7.5, '#f3c9a0'); p.path('M-10 -3L12 -3L12 0L-10 0Z', '#a87442', 2.6).path('M-6 0l0 4M8 0l0 4', null, 3.4);
    p.at(0, -20, 1, q => {
      q.cel(`M0 ${-h}Q${-w * 0.75} ${-h * 0.62} ${-w} 0Q${-w * 0.7} -6 ${-w * 0.36} 1Q0 -5 ${w * 0.36} 1Q${w * 0.7} -6 ${w} 0Q${w * 0.75} ${-h * 0.62} 0 ${-h}Z`, c[0]); if (!p.halo) q.path(`M0 ${-h}Q${-w * 0.4} ${-h * 0.5} ${-w * 0.36} 0M0 ${-h}Q${w * 0.4} ${-h * 0.5} ${w * 0.36} 0`, null, 2.4, dark(c[0], 0.35)).path(`M${-w * 0.72} -13Q0 -6 ${w * 0.72} -13`, null, 4.5, c[1]);
      q.path(`M0 ${-h + 2}L0 ${-h - 7}`, null, 7).path(`M0 ${-h + 2}L0 ${-h - 7}`, null, 3, '#a87442');
      if (v > 0) { const y = -h * 0.48; if (P.eye > 0.5) q.dot(3, y, 8.2 + o * 2, '#fff', 3).dot(5, y + 0.6, 4 + o, c[2], 2).dot(5.4, y + 0.8, 2, LINE, 0).dot(3.4, y - 2.4, 1.6, '#fff', 0); else q.path(`M-5 ${y}q8 6 16 0`, null, 3); q.cel(`M-3 -9Q3 -6 9 -10Q11 ${2 + o * 6} 6 ${5 + o * 7}Q0 ${4 + o * 6} -3 -9Z`, '#ef6f8a', { lw: 2.8 }); }
    }, S(P.step * TAU) * 0.08 * P.go);
    for (const e of [-1, 1]) p.limb(e * 12, -36, e * 22, -36 - o * 10, e * (24 + o * 5), -27 - o * 24 - P.cheer * 12, 5, '#f3c9a0');
  });

  art('โคมกระดาษตาโต', (p, P, v, c) => {
    const off = P.act > 0.25 && P.act < 0.8, sq = 1 + S(P.t * TAU) * 0.03, wide = P.act ? 1.25 : 1; if (!p.halo && !off) { const g = p.g, a = g.globalAlpha; g.globalAlpha = a * 0.26; p.dot(0, -42, 38, c[2], 0); g.globalAlpha = a; }
    p.path('M0 -70Q-9 -77 0 -80Q9 -77 3 -72', null, 3).at(0, -42, [1 / sq, sq], q => {
      const f = off ? '#a79cb0' : c[0]; q.cel('M-17 -22Q-31 0 -17 22L17 22Q31 0 17 -22Z', f); if (!p.halo) q.path('M-22 -13Q0 -8 22 -13M-25 0Q0 5 25 0M-22 12Q0 17 22 12', null, 2, dark(f, 0.22)); q.cel('M-15 -28L15 -28L18 -20L-18 -20Z', c[1], { lw: 3.2 }).cel('M-18 20L18 20L14 28L-14 28Z', c[1], { lw: 3.2 });
      if (v > 0) { const r = 8 * wide; for (const e of [-1, 1]) { const x = 4 + e * 10; if (P.eye > 0.5) q.dot(x, -3, r, '#fff', 2.8).dot(x + 1.6, -2.4, P.act ? 2 : 4.2, LINE, 0).dot(x - 0.6, -4.8, 1.6, '#fff', 0); else q.path(`M${x - 6} -3q6 5 12 0`, null, 2.8); } mouth(q, 4, 11, 3.4, Math.max(P.mouth, off ? 0.7 : 0)); blush(q, 4, 8, 15); } else q.path('M0 -9l7 9l-7 9l-7 -9z', c[1], 0);
    }); const s = S(P.t * TAU) * 5; p.path(`M0 -14L${s} -1M-7 -14L${-7 + s} -4M7 -14L${7 + s} -4`, null, 6.4).path(`M0 -14L${s} -1M-7 -14L${-7 + s} -4M7 -14L${7 + s} -4`, null, 2.8, c[1]);
  });

  art('ลูกกัปปะจานแตงกวา', (p, P, v, c) => {
    const e = up(P.act); feet(p, P, 9, c[2], { rx: 8 }); if (v > 0) p.ball(-9, -20, 18, 17, c[1]); p.ball(0, -18, 16, 15.5, c[0]); if (v > 0) p.ell(4, -15, 9.5, 10, lite(c[0], 0.55), 0); else { p.ball(0, -20, 18, 17, c[1]); if (!p.halo) p.path('M0 -30l8 5l0 9l-8 5l-8 -5l0 -9zM0 -36l0 6M8 -25l8 -3M8 -16l7 4M0 -11l0 6M-8 -16l-7 4M-8 -25l-8 -3', null, 2.4, dark(c[1], 0.35)); }
    p.limb(-13, -24, -21, -20, -19, -13, 6, c[0]); p.limb(14, -24, 24, -26 - e * 6, 19 - e * 3, -15 - e * 24, 6, c[0]);
    p.at(3, -39, 1, h => { h.path('M-17 -5l-8 5l9 1zM17 -5l8 5l-9 1z', dark(c[0], 0.35), 3).ball(0, 0, 18, 15, c[0]); if (v > 0) { face(h, 4, -2, 8, 0.9, P); h.path(`M-3 4Q5 0 14 4Q12 ${9 + P.mouth * 5 + e * 3} 5 ${10 + P.mouth * 5 + e * 3}Q-1 ${9 + P.mouth * 5} -3 4Z`, c[2], 2.8); blush(h, 5, 3, 13); }
      h.path('M-15 -11l-4 7l7 -3l2 6l6 -6l5 5l3 -6l7 3l-1 -7', dark(c[0], 0.45), 2.6).ell(0, -13, 18, 5.6, '#eef9ff', 3.2).ell(0, -13.6, 13, 3.4, '#a5dbf0', 0);
      const n = P.act > 0.5 ? 2 : 3; for (let i = 0; i < n; i++) h.ell(-8 + i * 8, -16 - (i % 2) * 2.4, 6, 4, '#6fb04a', 2.4).ell(-8 + i * 8, -16.5 - (i % 2) * 2.4, 3.6, 2.2, '#eaf7c0', 0); });
    if (e > 0.1 && P.act > 0.5) p.ell(18, -40, 5, 5, '#6fb04a', 2.4).ell(18, -40, 2.8, 2.8, '#eaf7c0', 0);
  });

  art('ลูกจิ้งจอกสามหาง', (p, P, v, c) => {
    const w = S(P.t * TAU) * 0.1; for (const [i, r] of [[0, -0.95], [1, -0.5], [2, -0.02]]) p.at(-15, -20, 1, q => { q.cel('M0 6Q-19 2 -21 -16Q-23 -32 -10 -39Q-1 -29 2 -16Q6 -4 0 6Z', c[0], { x: -3, y: -3 }).cel('M-20.5 -23Q-20 -34 -10 -39Q-3 -32 -1 -24Q-7 -20 -11 -25Q-15 -19 -20.5 -23Z', i === 1 ? c[2] : c[1], { lw: 3, x: -2, y: -2 }); }, r + w * (i + 1) + P.act * S(P.act * 20) * 0.2);
    paws(p, P, [-11, -7, 9, 13], -12, 6.5, c[1], true); p.cel('M-19 -11Q-21 -31 0 -31Q18 -31 18 -14Q17 -6 0 -6Q-17 -5 -19 -11Z', c[0]); paws(p, P, [-11, -7, 9, 13], -12, 6.5, lite(c[1], 0.1), false);
    p.at(13, -34, 1, h => { h.path('M-14 -6L-17 -27L-2 -15ZM8 -14L17 -27L17 -6Z', c[0], 3.4).path('M-12 -11l-2 -9l6 5zM11 -15l4 -6l0 9z', c[1], 0); h.cel('M-18 -4Q-15 -18 1 -18Q17 -18 19 -4Q17 6 7 11Q0 12 -8 9Q-17 5 -18 -4Z', c[0]); if (v > 0) { h.path('M-13 2Q-3 -2 4 3Q11 -2 18 0Q15 7 7 11Q-4 12 -13 2Z', '#fffdf6', 0); face(h, 4, -4, 7.6, 0.85, P); h.ell(7, 3, 2.8, 2, LINE, 0); mouth(h, 7, 6, 2.6, P.mouth); h.path('M1 -14l3 4l3 -4', null, 2.6, c[2]); } }, P.act ? S(P.act * 18) * 0.12 : 0);
    p.path('M2 -23Q12 -17 21 -23', null, 7).path('M2 -23Q12 -17 21 -23', null, 3.4, c[2]).dot(13, -18, 3.4, '#ffd23f', 2.2);
  });
})(typeof self !== 'undefined' ? self : globalThis);
