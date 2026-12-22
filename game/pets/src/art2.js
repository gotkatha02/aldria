// art2.js: ภาพสัตว์เลี้ยงดัน 5–7  กติกาเดียวกับ art1.js
(function (root) {
  const A = root.AldriaMobs, { mouth, dark, lite } = A, { art, feet, paws, face, blush, steam, up, TAU } = A.PetKit, S = Math.sin, C = Math.cos, LINE = A.LINE;
  const STAR = 'M0 -21L6 -7L21 -6L9.5 4L13 19L0 10.5L-13 19L-9.5 4L-21 -6L-6 -7Z';
  const note = (p, x, y, k, c) => { if (p.halo) return; const g = p.g, a = g.globalAlpha; g.globalAlpha = a * (1 - k); p.at(x + S(k * 6) * 5, y - k * 22, 1, q => q.path('M0 0L0 -10L7 -12L7 -3', null, 2.8).dot(-2, 0, 2.8, c, 2).dot(5, -3, 2.8, c, 2)); g.globalAlpha = a; };

  // ================================================================ ดัน 5
  art('กล่องดนตรีมีขา', (p, P, v, c) => {
    const w = P.act ? S(P.act * TAU * 3) : S(P.t * TAU) * 0.4; feet(p, P, 13, c[1], { rx: 7, u: 9 }); p.path('M-13 -5L-13 -12M13 -5L13 -12', null, 6).path('M-13 -5L-13 -12M13 -5L13 -12', null, 2.6, c[2]);
    if (v > 0) p.cel('M-25 -33L-37 -54L-3 -59L10 -34Z', c[1]).path('M-19 -37L-29 -51L-6 -54L3 -37Z', '#eaf6ff', 2.4);
    // นักเต้นบนกล่อง
    p.at(3, -34, 1.45, q => { q.path('M0 4L0 -5', null, 5).path('M0 4L0 -5', null, 2, c[2]).cel(`M${-11 * C(w)} -4Q0 -14 ${11 * C(w)} -4Q0 1 ${-11 * C(w)} -4Z`, '#fff4f6', { lw: 2.8 }).path('M0 -8L0 -14', null, 6).path('M0 -8L0 -14', null, 3, '#fff4f6').ball(0, -19, 5.4, 5.4, '#ffdcc0', 2.6).path(`M-3 -12Q-12 -18 -5 -27M3 -12Q12 -18 5 -27`, null, 2.6).dot(0, -25, 2.8, c[0], 2.2); });
    if (v < 0) p.cel('M-25 -33L-37 -56L-1 -60L12 -34Z', c[1]).at(-13, -46, 0.42, q => q.path(STAR, c[2], 4));
    p.cel('M-26 -36L26 -36L24 -11L-24 -11Z', c[0]).path('M-27 -34L27 -34', null, 7).path('M-27 -34L27 -34', null, 3, c[2]);
    if (v > 0) { face(p, 4, -23, 8, 0.85, P); mouth(p, 4, -16, 3.2, P.mouth); blush(p, 4, -18, 14); }
    p.at(-26, -23, 1, q => q.path('M0 0L-8 0L-8 -9', null, 6.4).path('M0 0L-8 0L-8 -9', null, 2.8, '#c9c4d2').dot(-8, -11, 3.4, c[2], 2.4), w * 1.4); if (P.act) { note(p, 20, -46, P.act * 2 % 1, c[2]); note(p, -16, -56, (P.act * 2 + 0.5) % 1, c[1]); }
  });

  const windKey = (p, x, y, r, c) => p.at(x, y, 1, q => q.path('M12 0L0 0', null, 7).path('M12 0L0 0', null, 3, c).ell(-6, -7 * C(r), 7, 6.6 * Math.abs(C(r)) + 1.6, c, 3).ell(-6, 7 * C(r), 7, 6.6 * Math.abs(C(r)) + 1.6, c, 3));
  art('หุ่นไขลาน', (p, P, v, c) => {
    const s = S(P.step * TAU) * P.go; for (const e of [-1, 1]) { const l = e * s; p.path(`M${e * 7} -20L${e * 7 + l * 5} -6`, null, 9).path(`M${e * 7} -20L${e * 7 + l * 5} -6`, null, 4.6, c[1]).path(`M${e * 7 + l * 5 - 6} ${-7 - Math.max(0, l) * 5}l14 0l0 6l-14 0z`, dark(c[1], 0.3), 2.8); }
    if (v > 0) windKey(p, -24, -32, P.wind || 0, '#e8b83c'); p.cel('M-15 -44L15 -44L18 -18Q0 -12 -18 -18Z', c[0]); if (v > 0) { p.path('M-7 -38L9 -38L9 -25L-7 -25Z', lite(c[0], 0.45), 2.4).path(`M1 -30L${1 + S(P.low ? -2.2 : 0.8) * 6} ${-30 - C(P.low ? -2.2 : 0.8) * 6}`, null, 2.4, c[2]); }
    for (const e of [-1, 1]) p.at(e * 17, -40, 1, q => q.path('M0 0L0 15', null, 9).path('M0 0L0 15', null, 4.6, c[1]).path('M-4 14Q-6 23 0 23M4 14Q6 23 0 23', null, 3.4), -e * (0.2 + P.cheer * 2) + s * 0.7);
    p.at(0, -45, 1, h => { h.cel('M-17 -2L-15 -22Q0 -29 15 -22L17 -2Z', c[0]).path('M-18 -2L18 -2', null, 6.4).path('M-18 -2L18 -2', null, 2.6, c[1]).path('M0 -25L0 -32', null, 4).dot(0, -33, 4, c[2], 2.6); if (v > 0) { for (const e of [-1, 1]) { const x = 3 + e * 7; h.dot(x, -13, 5.4, '#fffbe8', 2.6); if (P.low || P.eye < 0.5) h.path(`M${x - 4} -13l8 0`, null, 2.8); else h.dot(x + 1.2, -13, 2.2, LINE, 0); } h.path('M-3 -5L9 -5M0 -6.4l0 3M3 -6.4l0 3M6 -6.4l0 3', null, 1.8); } }, P.low ? 0.3 : s * 0.06);
    if (v < 0) windKey(p, 6, -31, P.wind || 0, '#e8b83c');
  });

  const bearHead = (p, c, P, v) => { for (const e of [-1, 1]) p.ball(e * 8.5, -8, 4.4, 4.4, c, 2.8); p.ball(0, 0, 11.5, 10, c, 3.2); if (v > 0) { p.dot(-1, -2, 1.7, LINE, 0).dot(7, -2, 1.7, LINE, 0).ell(3.4, 3, 4.6, 3.2, lite(c, 0.5), 0).ell(3.4, 1.6, 1.8, 1.3, LINE, 0); } };
  const bunny = (p, c, P, v) => { p.cel('M-10 -11Q-18 -33 -9 -37Q0 -33 -2 -13Z', c, { lw: 3.2 }).cel('M3 -13Q6 -34 14 -31Q24 -27 20 -19Q12 -20 11 -10Z', c, { lw: 3.2 }); p.ball(0, 0, 16.5, 14.5, c); if (v > 0) { p.dot(-3, -3, 4.6, '#7a5ac0', 2.4).dot(-3, -3, 1.6, '#fff', 0); face(p, 10, -3, 0, 0.75, P); p.ell(5, 3, 2.4, 1.7, '#ef8a9a', 1.8).path('M5 5l0 3M1 8l2 -2M9 8l-2 -2', null, 2); } };
  art('ตุ๊กตาหมีหัวสลับ', (p, P, v, c) => {
    const sw = P.act > 0.35 && P.act < 0.88, k = up(P.act); feet(p, P, 10, c[0], { rx: 8.5, ry: 6 }); p.ball(0, -19, 17, 16, c[0]); if (v > 0) { p.ell(3, -17, 10, 10.5, lite(c[0], 0.45), 0).path('M3 -27L3 -8M0 -23l6 0M0 -17l6 0M0 -11l6 0', null, 2, dark(c[0], 0.4)); p.path('M7 -28L18 -34L18 -22L7 -28L-3 -33L-3 -23Z', c[2], 2.6); }
    p.limb(15, -25, 23, -21, 21, -12 - P.cheer * 18 - k * 16, 7.5, c[0]);
    p.at(-19, -21 - k * 14, sw ? 0.72 : 0.92, q => (sw ? bunny : bearHead)(q, sw ? c[1] : c[0], P, v), -0.35); p.limb(-13, -27, -25, -25, -23, -13 - k * 14, 7.5, c[0]);
    p.at(2, -42 - k * 10, sw ? 1.3 : 1, q => (sw ? bearHead : bunny)(q, sw ? c[0] : c[1], P, v), S(P.act * 25) * 0.12 * k); if (!p.halo && k < 0.2) p.path('M-9 -31L12 -31M-6 -33l0 4M0 -33l0 4M6 -33l0 4', null, 2, dark(c[1], 0.45));
  });

  art('ลูกงูใส่หน้ากาก', (p, P, v, c) => {
    const s = S(P.step * TAU) * 3 * P.go, k = up(P.act), x = 4 + k * 13, y = -43 + k * 15; p.path('M-26 -5Q-39 -7 -41 -17', null, 12).path('M-26 -5Q-39 -7 -41 -17', null, 6, c[0]).path('M-41 -17l-3 -6l6 2z', c[2], 2.6);
    p.cel(`M${-29 + s} -5Q-30 -17 0 -17Q30 -17 ${28 + s} -5Q26 4 0 4Q-27 4 ${-29 + s} -5Z`, c[0]); p.cel(`M${-20 - s} -15Q-19 -26 2 -26Q22 -25 ${20 - s} -14Q16 -8 0 -8Q-17 -8 ${-20 - s} -15Z`, c[0]); if (!p.halo) p.path(`M${-18 + s} -3l5 -5M-6 -1l5 -5M8 -1l5 -5M${-10 - s} -14l4 -5M4 -13l4 -5`, null, 3.4, lite(c[0], 0.45));
    p.limb(-2, -20, -9, -34, 2, -41, 13, c[0]); p.at(3, -45, 1, h => { h.ball(0, 0, 14.5, 12.5, c[0]); if (v > 0) { face(h, 4, -2, 6.6, 0.8, P); blush(h, 4, 4, 9); h.path('M9 5l7 1l3 -2M16 6l3 3', null, 2.2, '#e2574c'); } });
    if (v > 0) p.at(x, y, 1, q => { q.cel('M-15 -15Q0 -23 17 -15Q19 5 1 17Q-17 6 -15 -15Z', c[1]); q.path('M-10 -6Q-5 -12 0 -5ZM5 -5Q10 -12 14 -6Z', LINE, 0).path('M-7 5Q2 12 11 4', null, 3).path('M-11 -12L-2 -9M14 -12L6 -9', null, 3.4, c[2]).dot(1.5, -14, 2.6, c[2], 0); }, 0.06 + k * 0.5); else p.path('M-10 -47Q3 -42 17 -48', null, 5).path('M-10 -47Q3 -42 17 -48', null, 2.2, c[2]);
    p.path('M-10 -56l-4 -8l8 3l3 -8l5 8l7 -5l-2 9', c[2], 2.8);
  });

  // ================================================================ ดัน 6
  art('ก้อนลาวาปิ้งมาร์ชเมลโลว์', (p, P, v, c) => {
    const b = P.act, eat = b > 0.7; feet(p, P, 12, dark(c[0], 0.3), { rx: 9, ry: 5.5 }); p.cel('M-26 -6L-28 -22L-17 -38L3 -42L21 -35L28 -18L23 -4Q0 5 -26 -6Z', c[0]);
    if (!p.halo) p.path('M-22 -27l8 5l-3 9l7 6M22 -31l-6 6M-6 -41l2 8l8 2M25 -14l-9 3', null, 4.4, c[1]).path('M-22 -27l8 5l-3 9l7 6M22 -31l-6 6M-6 -41l2 8l8 2', null, 1.8, '#fff6c0');
    const f = 1 + S(P.t * TAU * 2) * 0.12; p.at(-3, -40, [1, f], q => q.cel('M-13 3Q-19 -9 -9 -18Q-9 -11 -4 -11Q-6 -22 4 -28Q3 -18 9 -14Q12 -17 12 -22Q19 -7 10 3Z', c[1], { lw: 3.2, dark: '#ef6a2a' }).path('M-5 2Q-8 -6 0 -12Q6 -5 5 2Z', '#fff3a8', 0));
    if (v > 0) { face(p, 6, -20, 8.6, 0.95, P); mouth(p, 7, -11, 4, eat ? up((b - 0.7) / 0.3) : P.mouth); }
    const tx = eat ? 16 : 20 - up(b) * 2, ty = eat ? -14 : -60; p.limb(23, -17, 33, -20, 31, -27, 7, c[0]); p.path(`M31 -25L${tx} ${ty}`, null, 6).path(`M31 -25L${tx} ${ty}`, null, 2.4, '#a87442'); const m = b > 0.3 ? '#8a5a48' : c[2]; if (!eat || b < 0.8) p.at(tx, ty, 1, q => q.cel('M-9 -7Q0 -10 9 -7L9 6Q0 10 -9 6Z', m, { lw: 3, dark: b > 0.3 ? '#5a3a3a' : '#e8cfc0' }).ell(0, -7, 8.6, 3, lite(m, 0.5), 2), -0.3);
  });

  art('กาน้ำเดือดหัวร้อน', (p, P, v, c) => {
    const k = up(P.act), j = P.act ? Math.abs(S(P.act * 32)) * 7 * k : 0; feet(p, P, 11, c[2], { rx: 7.5, u: 8 }); if (v > 0) p.path('M-18 -39Q-26 -69 2 -69Q29 -69 19 -40', null, 9).path('M-18 -39Q-26 -69 2 -69Q29 -69 19 -40', null, 4.4, c[1]);
    p.cel('M20 -14Q35 -17 36 -36L43 -39L34 -46L28 -37Q26 -27 18 -29Z', c[0]); p.cel('M-25 -8Q-34 -38 -8 -42L10 -42Q34 -37 25 -8Q0 2 -25 -8Z', c[0]); if (!p.halo) p.path('M-20 -31Q-16 -38 -8 -39', null, 4.4, lite(c[0], 0.65)); p.path('M-24 -9Q0 1 24 -9', null, 7).path('M-24 -9Q0 1 24 -9', null, 3, c[2]);
    p.at(0, -42 - j, 1, q => q.cel('M-15 2Q-13 -9 0 -9Q14 -9 16 2Q0 6 -15 2Z', c[1], { lw: 3.2 }).ball(0, -12, 4.4, 4.4, c[2], 2.8), S(P.act * 40) * 0.16 * k);
    if (v < 0) p.path('M-18 -39Q-26 -69 2 -69Q29 -69 19 -40', null, 9).path('M-18 -39Q-26 -69 2 -69Q29 -69 19 -40', null, 4.4, c[1]);
    if (v > 0) { if (k > 0.2 && !p.halo) { const g = p.g, a = g.globalAlpha; g.globalAlpha = a * k * 0.5; p.ell(2, -22, 22, 13, '#ff5a3a', 0); g.globalAlpha = a; } face(p, 3, -25, 8.6, 0.95, Object.assign({}, P, { angry: Math.max(P.angry, 0.6) })); mouth(p, 4, -13, 4, Math.max(P.mouth, k * 0.8)); } steam(p, 42, -46, P.act ? P.act * 3 % 1 : P.t * 0.99);
  });

  art('ไดโนเสาร์จิ๋วพ่นควัน', (p, P, v, c) => {
    const k = up(P.act), s = S(P.t * TAU) * 3; p.cel(`M-8 -24Q-24 -20 -33 -10Q-41 -5 ${-46} ${-14 + s}Q-40 4 -26 2Q-12 0 -3 -8Z`, c[0]); feet(p, P, 9, dark(c[0], 0.12), { rx: 9, ry: 6, u: 8 });
    p.cel('M-17 -9Q-20 -36 0 -40Q17 -36 17 -12Q0 1 -17 -9Z', c[0]); if (v > 0) p.ell(5, -16, 9.5, 11.5, c[1], 0).path('M-3 -20l15 0M-4 -13l15 0', null, 1.8, dark(c[1], 0.2)); p.path('M-10 -35l-11 -2l5 7l-9 1l7 6l-8 3l9 4z', c[2], 2.8);
    p.limb(12, -24, 21, -24, 22, -18 - P.cheer * 8, 5, c[0]); p.at(6, -43, 1, h => { h.path('M-13 -12l-7 -8l11 1l2 -9l7 6l7 -7l2 10', c[2], 2.8); h.cel('M-17 -2Q-17 -18 0 -18Q12 -19 16 -11Q31 -11 31 0Q30 7 18 7L2 9Q-15 9 -17 -2Z', c[0]); if (k > 0.1 || P.mouth > 0.2) h.path(`M8 6Q22 ${8 + 7 * Math.max(k, P.mouth)} 29 3L18 5Z`, '#8a3a4a', 2.8); if (v > 0) { face(h, 7, -8, 7, 0.9, P); h.dot(26, -4, 1.6, LINE, 0); h.path('M12 6l2 4l3 -4zM20 6l2 4l3 -4.5z', '#fff', 1.6); } }, -k * 0.25);
    if (P.act > 0.35 && !p.halo) { const q = (P.act - 0.35) / 0.65, g = p.g, a = g.globalAlpha; g.globalAlpha = a * (1 - q); p.ell(42 + q * 14, -50 - q * 12, 6 + q * 6, 7 + q * 7, null, 8, '#8f8496').ell(42 + q * 14, -50 - q * 12, 6 + q * 6, 7 + q * 7, null, 4, '#f3eef4'); g.globalAlpha = a; } else steam(p, 36, -48, P.t * 0.99, '#d9d0dc');
  });

  art('ลูกกระทิงใจร้อน', (p, P, v, c) => {
    const a = P.act, paw = a > 0 && a < 0.4 ? Math.abs(S(a * 24)) : 0, ram = a > 0.4 && a < 0.7 ? 1 : 0, diz = a > 0.7; p.path(`M-25 -30Q-37 -31 -36 ${-18 + S(P.t * TAU) * 4}`, null, 6.4).path(`M-25 -30Q-37 -31 -36 ${-18 + S(P.t * TAU) * 4}`, null, 2.8, c[0]).dot(-36, -16 + S(P.t * TAU) * 4, 4.4, c[2], 2.6);
    paws(p, P, [-17, -13, 9, 13], -14, 8, c[1], true); p.cel('M-27 -14Q-28 -38 -4 -40Q20 -43 23 -24Q22 -8 4 -8L-16 -8Q-25 -8 -27 -14Z', c[0]); if (!p.halo) p.path('M-18 -33l5 5l-3 6M-6 -37l3 6', null, 3.4, c[2]);
    paws(p, P, [-17, -13, 9], -14, 8, c[1], false); if (paw) p.limb(9, -14, 14, -10, 8 - paw * 9, -4, 8, c[1]);
    p.at(18 + ram * 5, -31 + ram * 10 + paw * 3, 1, h => { h.cel('M-13 -9Q-30 -10 -28 -28Q-19 -20 -8 -18Z', '#fff4dc', { lw: 3.2 }).cel('M11 -10Q28 -11 26 -29Q17 -20 7 -18Z', '#fff4dc', { lw: 3.2 }); h.path('M-15 -7l-10 3l8 5z', c[0], 3).ball(0, -4, 17, 15, c[0]).path('M-7 -18Q0 -26 8 -19Q4 -12 -4 -13Z', c[2], 2.8); if (v > 0) { if (diz) h.path('M-7 -6a4 4 0 1 0 5 -3M7 -6a4 4 0 1 0 5 -3', null, 2.6); else face(h, 2, -6, 7.6, 0.85, Object.assign({}, P, { angry: 0.7 })); h.ball(6, 5, 11, 7, c[1], 3); h.dot(3, 4, 1.7, LINE, 0).dot(10, 4, 1.7, LINE, 0).ell(6.5, 9.5, 3.6, 3.2, null, 2.4, '#e8b83c'); } }, ram * 0.5 + (diz ? S(a * 30) * 0.12 : 0));
    if (paw && !p.halo) p.dot(-4, -3, 4 * paw, '#e9d9c4', 2).dot(-11, -5, 3 * paw, '#e9d9c4', 2);
  });

  // ================================================================ ดัน 7
  art('ดาวตกใส่ผ้าคลุม', (p, P, v, c) => {
    const w = S(P.t * TAU) * 4 + P.go * 6, k = up(P.act); const cape = () => p.cel(`M-9 -46Q-26 -33 ${-28 - w - k * 7} ${-8 - P.go * 8 - k * 5}Q-18 ${-10 + w * 0.4} -10 -4Q1 -10 11 -6L10 -44Z`, c[1]); if (v > 0) cape();
    for (const e of [-1, 1]) p.limb(e * 7, -20, e * 9, -12, e * (9 + k * 5), -5, 5.6, c[0]); p.at(0, -37, 1.22, q => { q.cel(STAR, c[0]); if (!p.halo) q.path('M0 -16L4 -5L15 -4', null, 3, c[2]); if (v > 0) { face(q, 2, -1, 5.4, 0.72, P); mouth(q, 2, 5, 2.6, P.mouth); blush(q, 2, 4, 8.5); } }, S(P.t * TAU) * 0.05 - k * 0.12);
    if (v < 0) cape(); else p.path('M-13 -24Q0 -17 13 -24', null, 7).path('M-13 -24Q0 -17 13 -24', null, 3.4, c[1]).dot(0, -20, 3.6, '#fff', 2.4); if (!p.halo) p.path(`M24 ${-60 - k * 4}l2 -6l2 6l6 2l-6 2l-2 6l-2 -6l-6 -2z`, c[2], 2.2);
  });

  art('นกฮูกถือกล้องส่องดาว', (p, P, v, c) => {
    const k = Math.min(1, up(P.act) * 1.8); feet(p, P, 8, c[2], { rx: 6.5 }); p.cel('M-20 -8Q-25 -48 0 -50Q25 -48 20 -8Q0 4 -20 -8Z', c[0]); if (v > 0) { p.ell(3, -16, 12, 11, c[1], 0); if (!p.halo) p.path('M-4 -20l4 4l4 -4M4 -20l4 4l4 -4M0 -13l4 4l4 -4', null, 2.4, lite(c[1], 0.5)); }
    p.path('M-19 -42L-23 -59L-7 -49ZM17 -43L24 -59L8 -49Z', c[0], 3.4); p.cel('M-19 -30Q-31 -20 -24 -5Q-15 -10 -14 -24Z', c[1], { lw: 3.2 });
    if (v > 0) { for (const e of [-1, 1]) { const x = 4 + e * 9; p.dot(x, -36, 9.4, lite(c[0], 0.6), 2.8); if (P.eye > 0.5) p.dot(x, -36, 6.4, c[2], 2).dot(x + 0.8, -36, 3.4, LINE, 0).dot(x - 1, -38, 1.5, '#fff', 0); else p.path(`M${x - 5} -36q5 4 10 0`, null, 2.8); } p.path('M1 -31L8 -31L4 -23Z', '#ef8a3a', 2.6); }
    p.at(19 - k * 6, -22 - k * 15, 1, q => q.cel('M-9 -5L16 -8L16 8L-9 5Z', '#b98a3c', { lw: 3.2 }).cel('M15 -10L32 -12L32 12L15 10Z', '#dcb04e', { lw: 3.2 }).ell(32, 0, 4, 11.6, '#cfeeff', 2.8).path('M-2 -6l0 12', null, 3), -0.18 - k * 0.35); p.cel('M16 -30Q29 -26 25 -12Q16 -11 13 -22Z', c[1], { lw: 3.2 });
  });

  art('ระฆังบินได้', (p, P, v, c) => {
    const f = P.flap, r = P.act ? S(P.act * TAU * 3) * 0.42 * (1 - P.act) : S(P.t * TAU) * 0.05; for (const e of [-1, 1]) p.at(e * 17, -50, [e, 1], q => q.cel('M-2 6Q4 -19 25 -24Q23 -16 32 -15Q27 -7 33 -2Q24 -2 24 5Q15 4 -2 10Z', c[1], { x: -3, y: -3, dark: '#c9c0dc' }), -f * 0.65 + 0.1);
    p.at(0, -66, 1, q => { q.path('M-6 2Q-8 -10 0 -10Q8 -10 6 2', null, 7).path('M-6 2Q-8 -10 0 -10Q8 -10 6 2', null, 3, c[2]); q.at(4 - r * 10, 46, 1, b => b.path('M0 -7L0 0', null, 5).ball(0, 3, 6.4, 6.4, dark(c[0], 0.2), 3)); q.cel('M-12 2Q0 -4 12 2Q17 13 18 27Q20 36 27 41Q0 50 -27 41Q-20 36 -18 27Q-17 13 -12 2Z', c[0]).path('M-19 31Q0 38 19 31', null, 4.4, c[2]); if (!p.halo) q.path('M-10 8Q-13 17 -13 25', null, 4, lite(c[0], 0.65)); if (v > 0) { face(q, 3, 16, 7.4, 0.85, P); mouth(q, 3, 24, 3, Math.max(P.mouth, P.act ? 0.8 : 0)); blush(q, 3, 23, 11); } }, r);
    if (P.act && !p.halo) { const g = p.g, a = g.globalAlpha; g.globalAlpha = a * (1 - P.act); for (const e of [-1, 1]) p.path(`M${e * 34} -46q${e * 8} 12 0 24M${e * 42} -50q${e * 11} 16 0 32`, null, 3, '#fff3b0'); g.globalAlpha = a; }
  });

  art('ลูกสิงโตมงกุฎหลวม', (p, P, v, c) => {
    const a = P.act, fix = a > 0.6 ? up((a - 0.6) / 0.4) : 0, drop = a ? Math.min(1, a * 5) * (1 - Math.min(1, Math.max(0, (a - 0.7) * 6))) : 0; p.path(`M-17 -16Q-34 -18 -33 ${-32 + S(P.t * TAU) * 4}`, null, 7).path(`M-17 -16Q-34 -18 -33 ${-32 + S(P.t * TAU) * 4}`, null, 3.2, c[0]).ball(-33, -36 + S(P.t * TAU) * 4, 6.5, 7.5, c[1], 3);
    paws(p, P, [-12, -8, 9, 13], -12, 7.5, c[0], true); p.cel('M-19 -11Q-21 -31 0 -31Q17 -31 17 -13Q16 -6 0 -6Q-17 -6 -19 -11Z', c[0]); paws(p, P, fix ? [-12, -8, 9] : [-12, -8, 9, 13], -12, 7.5, lite(c[0], 0.15), false);
    p.at(8, -35, 1, h => { h.cel('M-24 1Q-29 -6 -23 -11Q-24 -20 -14 -21Q-8 -28 0 -23Q9 -28 14 -21Q24 -20 23 -10Q29 -4 23 2Q24 11 14 12Q8 19 0 15Q-8 19 -13 12Q-23 11 -24 1Z', c[1]); h.ball(-12, -12, 5, 5, c[0], 2.8).ball(14, -12, 5, 5, c[0], 2.8); h.ball(1, -2, 15.5, 13.5, c[0]); if (v > 0) { h.ell(5, 5, 7.6, 5, lite(c[0], 0.55), 0); face(h, 3, -3, 7, 0.85, P); h.ell(5, 2.4, 2.8, 2, LINE, 0); mouth(h, 5, 6.4, 2.6, P.mouth); }
      h.at(1 - drop * 1, -17 + drop * 15, 1 + drop * 0.12, q => { q.cel('M-15 4L-18 -13L-8 -5L0 -17L8 -5L18 -13L15 4Q0 9 -15 4Z', c[2]).dot(-18, -14, 2.6, '#fff', 2).dot(0, -18, 2.8, '#fff', 2).dot(18, -14, 2.6, '#fff', 2); if (!p.halo) q.dot(0, 0, 3, '#d9486a', 1.8).dot(-9, 0, 2, '#4f94d8', 1.4).dot(9, 0, 2, '#4f94d8', 1.4); }, 0.2 - drop * 0.12 + S(P.step * TAU) * 0.05 * P.go); }, -0.07); if (fix) p.limb(13, -12, 26, -22, 19, -20 - fix * 20, 7.5, lite(c[0], 0.15));
  });
})(typeof self !== 'undefined' ? self : globalThis);
