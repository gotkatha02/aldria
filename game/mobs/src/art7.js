// art7.js — ดัน 7 หอระฆังดาวตก
(function (root) {
  const A = root.AldriaMobs, { def, human, tunic, robe, eyes, mouth, dark, lite, blade } = A, GOLD = '#e6b93c';
  const star = (p, x, y, r, c, lw) => { const q = []; for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.571, k = i % 2 ? r * 0.45 : r; q.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); } p.poly(q, c, lw); };
  // ทรงระฆัง จุดยึด = กลางปากระฆัง
  const bell = (p, c) => { p.cel('M-27 -2Q-19 -12 -18 -30Q-16 -50 0 -50Q16 -50 18 -30Q19 -12 27 -2Q0 8 -27 -2Z', c, { x: -5 }).path('M-18 -28Q0 -21 18 -28', null, 4, '#a5762a').path('M-22 -8Q0 1 22 -8', null, 3, '#a5762a').ball(0, -53, 5.5, 5.5, c, 3.4); };

  def('ระฆังจิ๋วระเบิด', { w: 28, h: 54, gait: 'hop', walk: 0.42, melee: 'bite', die: 'burst', bits: GOLD,
    draw(p, P, v) {
      const a = P.step * 6.283, s = P.stride, sw = Math.sin(a) * 4; for (const e of [-1, 1]) p.ell(e * 9 + Math.sin(a + e) * 5 * s, -1, 7, 4.5, '#8a5630', 3.2); p.dot(sw, -3, 6, '#a5762a', 3.4);
      p.at(0, -4, 1, q => { q.path('M0 -56Q8 -68 18 -62', null, 6.5).path('M0 -56Q8 -68 18 -62', null, 2.6, '#e8d3a0'); bell(q, GOLD); const f = 4 + 2 * Math.sin(P.step * 12.566) + 4 * P.angry; q.dot(19, -62, f + 2, '#ff8a2e', 2.4).dot(19, -62, f * 0.6, '#ffe27a', 0); q.path('M-11 -38Q-9 -44 -4 -45', null, 4.5, '#fff0b0');
        if (v > 0) { eyes(q, 5, -22, 7, 0.95, P); mouth(q, 6, -11, 4.5, P.mouth); } q.mark('mouth', 18, -12).mark('tip', 22, -14).mark('top', 12, -70); }, 0.09 * Math.sin(a + 1));
    } });

  def('อัศวินระฆังกลวง', { w: 42, h: 104, gait: 'step', walk: 0.75, melee: 'melee', die: 'crumble', glow: '#9fe8ff', bits: '#c9cbe0', colors: { hollow: '#9fe8ff' },
    draw: human({ legs: '#7a7f9e', boot: '#5a5f80', arm: '#aeb2cc', hand: '#8d92b0', aw: 8, lw: 9, neck: [0, -47], headH: 60,
      torso: (p, v) => { p.cel('M-18 -47Q0 -52 18 -47L20 -20Q0 -9 -20 -20Z', '#c9cbe0'); if (v > 0) { p.path('M-9 -40L11 -40L8 -22L-6 -22Z', '#1c1838', 3.2).dot(1, -31, 4 + 0, '#9fe8ff', 0); } else p.path('M0 -48L0 -14', null, 3); p.path('M-20 -21Q0 -11 20 -21', null, 7).path('M-20 -21Q0 -11 20 -21', null, 3.4, GOLD); for (const e of [-1, 1]) p.ball(e * 19, -43, 10, 8, '#dfe1f0', 3.6); },
      head: (p, v, P) => { bell(p, GOLD); if (v > 0) { p.path('M-9 -28L19 -27L17 -15L-10 -16Z', '#1c1838', 3.2); eyes(p, 5, -21, 6.5, 0.95, P, { glow: P.angry > 0.4 ? '#ff9dc4' : '#9fe8ff' }); } },
      wpn: blade(48, '#dfe3f5', { guard: GOLD }) }) });

  def('ผลึกดาวมีชีวิต', { w: 32, h: 80, fly: 18, gait: 'float', walk: 1, melee: 'spit', meleeColor: '#d5c5ff', die: 'burst', glow: '#b5a0ff', bits: '#c5b5ff',
    draw(p, P, v) {
      const a = P.step * 6.283, sh = (i, r) => { const b = a + i * 2.094, x = Math.cos(b) * (34 + 6 * P.mouth), y = -44 + Math.sin(b) * 13; if ((Math.sin(b) > 0) === r) p.path(`M${x} ${y - 13}l8 13l-8 13l-8 -13z`, '#ffd9f5', 3.2).path(`M${x} ${y - 13}l0 26l-8 -13z`, '#ffffff', 0); }; for (let i = 0; i < 3; i++) sh(i, false);
      p.path('M0 -80L23 -46L0 -8L-23 -46Z', '#8f7bf0', 0).path('M0 -80L0 -8L-23 -46Z', '#b5a5ff', 0).path('M0 -80L23 -46L4 -50Z', '#a593f7', 0).path('M0 -80L4 -50L-23 -46Z', '#d9cfff', 0).path('M0 -80L23 -46L0 -8L-23 -46Z', null, 4.4);
      if (v > 0) { eyes(p, 5, -44, 7.5, 0.95, P); mouth(p, 6, -31, 4, P.mouth); } else p.path('M4 -50L0 -10', null, 3, '#6a58c9'); for (let i = 0; i < 3; i++) sh(i, true); p.mark('mouth', 16, -34).mark('tip', 24, -40).mark('top', 0, -86);
    } });

  const glassShield = (p, P, v) => { p.path('M-21 -26L21 -26L21 6Q12 26 0 32Q-12 26 -21 6Z', '#bfe6ff', 0); p.path('M-21 -26L0 -26L0 0L-21 0Z', '#ff9dc4', 0).path('M0 0L21 0L21 6Q12 26 0 32Z', '#ffe27a', 0).path('M0 -26L21 -26L21 0L0 0Z', '#9fe0ff', 0).path('M-21 0L0 0L0 32Q-12 26 -21 6Z', '#b5a0ff', 0); p.path('M0 -26L0 32M-21 0L21 0', null, 3.4); p.path('M-21 -26L21 -26L21 6Q12 26 0 32Q-12 26 -21 6Z', null, 7.5).path('M-21 -26L21 -26L21 6Q12 26 0 32Q-12 26 -21 6Z', null, 3.4, v > 0 ? GOLD : '#a5762a'); if (v > 0) p.path('M-14 -19L-5 -9', null, 4, '#ffffff'); };
  def('ผู้เฝ้าพื้นแก้ว', { w: 50, h: 122, gait: 'heavy', walk: 1, melee: 'melee', die: 'crumble', bits: '#9fe0ff', rest: { hB: [9, 6], wr: 0.4 },
    draw: human({ hip: 23, neck: [0, -53], sh: [21, -47], legs: '#4a5f94', arm: '#a5d0f0', hand: '#dff0ff', aw: 11, lw: 12, gap: 10, headH: 58, offFront: true,
      back: (p, v, P) => { const s = 4 * Math.sin(P.step * 6.283); if (v < 0) p.cel(`M-18 -50Q0 -42 18 -50L${24 + s} -6Q0 2 ${-24 + s} -6Z`, '#5a3f94').at(0, -26, 1, q => star(q, 0, 0, 9, '#ffe27a', 3)); else p.cel(`M-18 -48L-30 ${-8 + s}L-14 -4L-8 -44Z`, '#5a3f94', { lw: 3.6 }); },
      torso: (p, v) => { p.cel('M-22 -51Q0 -56 22 -51L23 -20Q0 -8 -23 -20Z', '#7fb5e0'); if (v > 0) star(p, 3, -35, 10, '#ffffff', 3); p.path('M-23 -22Q0 -10 23 -22', null, 8).path('M-23 -22Q0 -10 23 -22', null, 4, GOLD); for (const e of [-1, 1]) p.ball(e * 24, -48, 13, 10, '#a5d0f0', 3.8); },
      head: (p, v, P) => { p.path('M-2 -38Q-14 -64 -34 -50Q-28 -34 -12 -32Z', GOLD, 3.6); p.cel('M-21 -2L-22 -24Q-20 -42 0 -43Q20 -42 23 -24L21 -2Q0 7 -21 -2Z', '#a5d0f0'); if (v > 0) { p.path('M-13 -24L21 -24L20 -13L4 -11L2 0L-2 0L-2 -11L-13 -13Z', '#1c2148', 3.2); eyes(p, 5, -18, 7.5, 0.95, P, { glow: P.angry > 0.4 ? '#ffe27a' : '#dff6ff' }); } else p.path('M0 -43L0 2', null, 3); p.path('M0 -43L0 -26', null, 7).path('M0 -43L0 -28', null, 3.4, GOLD); },
      wpn: (p, P) => { p.path('M0 22L0 -30', null, 9).path('M0 22L0 -30', null, 4.2, '#8a5630').cel('M-11 -28L-11 -50L11 -50L11 -28Z', '#dff0ff', { x: -4, lw: 3.8 }).path('M-15 -34L15 -34M-15 -44L15 -44', null, 5, GOLD).mark('tip', 0, -48); }, off: glassShield }) });

  const crossStaff = (p, P) => { p.path('M0 44L0 -62', null, 8.5).path('M0 44L0 -62', null, 4, GOLD).path('M-9 -60L9 -60', null, 7).path('M-9 -60L9 -60', null, 3, GOLD); p.path('M0 -96L15 -76L0 -60L-15 -76Z', '#9fe8ff', 0).path('M0 -96L0 -60L-15 -76Z', '#e0f8ff', 0).path('M0 -60L15 -76L0 -78Z', '#ff9dc4', 0).path('M0 -96L15 -76L0 -60L-15 -76Z', null, 4).mark('tip', 0, -80); };
  def('คาร์ดินัลเซเวริน ผู้ตัดสินแก้ว', { w: 46, h: 134, gait: 'step', walk: 0.85, melee: 'spit', meleeColor: '#9fe8ff', die: 'fall', glow: '#9fe8ff', bits: '#ff9dc4', rest: { hF: [9, 9], wr: 0.08 },
    draw: human({ robe: true, neck: [0, -49], sh: [16, -44], arm: '#a5305a', hand: '#ecd2bf', aw: 11, headH: 78, itemUnder: true,
      torso: robe('#a5305a', '#f2d06b', (p, v) => { p.cel('M-19 -48Q0 -40 19 -48Q27 -36 25 -28Q0 -18 -25 -28Q-27 -36 -19 -48Z', '#c9486f', { lw: 3.4 }); if (v > 0) p.cel('M-5 -34L8 -34L9 -3L-6 -3Z', '#fff3e0', { lw: 3 }).path('M1.5 -28L1.5 -10M-3 -21L6 -21', null, 3.4, GOLD); else p.path('M0 -40L0 0', null, 3, '#7a2045'); }),
      head: (p, v, P) => { p.ball(0, -16, 19, 18, '#ecd2bf'); if (v > 0) { eyes(p, 7, -16, 7, 0.85, P, { c: '#e0f8ff' }); if (P.angry < 0.4 && !P.dead) p.path('M-5 -25l9 3M19 -25l-9 3', null, 3.6, '#a58a80'); p.path('M8 -12l3 5l-5 0', null, 2.4); if (P.mouth > 0.2) mouth(p, 7, -3, 4.5, P.mouth); else p.path('M2 -2L13 -3', null, 3); } else p.path('M-18 -14Q0 -2 18 -14L17 -4Q0 6 -17 -4Z', '#d5d8e6', 3);
        p.cel('M-21 -24L-17 -58L1 -78L19 -58L22 -24Q0 -15 -21 -24Z', '#fff3e0'); p.path('M-20 -30Q0 -21 21 -30', null, 5, GOLD); if (v > 0) p.path('M1 -66L1 -33M-9 -48L11 -48', null, 5, GOLD); else p.path('M1 -76L1 -26', null, 3).path('M-8 -20l-2 16M9 -20l2 16', null, 7).path('M-8 -20l-2 16M9 -20l2 16', null, 3.4, GOLD); }, wpn: crossStaff }) });

  // บอส: ราชสีห์อัศวิน แผงคอไฟ ดาบแสงใหญ่ ผ้าคลุมดาว
  def('ราชสีห์อัศวินดาวตก', { w: 66, h: 150, gait: 'heavy', walk: 0.95, idle: 2.2, melee: 'melee', meleeColor: '#ffe9a5', die: 'crumble', glow: '#ffe9a5', bits: '#ffd34e', rest: { hF: [8, 20], wr: 0.3, hB: [-5, 22] },
    draw: human({ hip: 30, neck: [4, -88], sh: [38, -78], aw: 16, lw: 18, gap: 18, legs: '#7a7f9e', boot: '#5a5f80', arm: '#aeb2cc', hand: '#dfe1f0', reach: 1.1, bend: 8, headH: 72, mx: 24, my: -6,
      back: (p, v, P) => { const s = 6 * Math.sin(P.step * 6.283); if (v > 0) { p.limb(-26, -30, -58, -20, -62 + s, -46, 6, '#e0a04a'); p.ball(-62 + s, -50, 9, 11, '#d9772e', 3.6); } p.cel(`M-32 -86Q0 -76 32 -86L${42 + s} -4L${26 + s} -11L${13 + s} 0L${s} -9L${-13 + s} 0L${-27 + s} -11L${-46 + s} -3Z`, '#5a3f94', { x: -8 }); for (const [x, y, r] of [[-26, -30, 5], [-6, -46, 6], [16, -26, 5], [24, -58, 4], [-20, -62, 4]]) star(p, x + s * 0.5, y, r, '#ffe27a', 0); },
      torso: (p, v) => { if (v < 0) { p.cel('M-36 -30L-38 -84Q0 -98 38 -84L36 -30Q0 -14 -36 -30Z', '#d5d8ec', { x: -8 }); return; } p.cel('M-36 -28L-40 -82Q0 -98 40 -82L36 -28Q0 -12 -36 -28Z', '#d5d8ec', { x: -9, y: -6 }).path('M-34 -62Q-18 -46 -2 -58Q18 -46 36 -62', null, 3.4, '#9aa0c0'); star(p, 3, -58, 17, '#ffd34e', 3.8); p.path('M-37 -32Q0 -14 37 -32', null, 11).path('M-37 -32Q0 -14 37 -32', null, 5.5, GOLD).cel('M-12 -22L14 -22L10 -2L1 -8L-8 -2Z', '#5a3f94', { lw: 3.6 }); },
      head: (p, v, P) => {
        for (const e of [-1, 1]) p.cel(`M${e * 34 - 20} 12L${e * 34 - 22} -6Q${e * 36} -20 ${e * 34 + 22} -4L${e * 34 + 19} 14Q${e * 34} 6 ${e * 34 - 20} 12Z`, '#c5c9e0', { x: -4 }).path(`M${e * 34 - 20} 5Q${e * 34} -3 ${e * 34 + 20} 6`, null, 4, GOLD);
        const g = 0.06 * Math.sin(P.step * 6.283); for (let i = 0; i < 13; i++) p.at(1, -20, 1 + 0.12 * P.angry, q => q.cel('M-12 -22Q-10 -46 1 -50Q11 -44 12 -22Z', i % 2 ? '#d9772e' : '#b8592a', { x: -3, lw: 3.6 }), i / 13 * 6.283 + g);
        if (v > 0) { p.ball(1, -20, 28, 27, '#f0b95c'); p.ball(11, -10, 15, 11.5, '#fff0d0', 3.4); const m = P.mouth; if (m > 0.2) { p.ell(12, -1 + 3 * m, 11, 2 + 10 * m, '#7a2538', 3.2).path('M4 -4l3 8l3 -7M15 -4l3 8l3 -8', '#fff', 2); } else p.path('M12 -9l0 5M5 -3Q12 2 19 -3', null, 3); p.path('M6 -18Q13 -22 20 -18Q18 -11 13 -11Q8 -11 6 -18Z', '#5b2a30', 2.6); eyes(p, 7, -28, 11, 1.3, P, { c: '#fff6dc', pupil: '#5a3f94', lid: '#f0b95c' }); }
        else { p.ball(1, -20, 26, 25, '#b8592a'); p.path('M-12 -30Q0 -18 14 -30M-10 -14Q2 -4 12 -14', null, 3.4, '#8d3f1c'); }
        p.cel('M-23 -44L-25 -66L-11 -54L2 -74L14 -54L28 -66L26 -44Q2 -34 -23 -44Z', '#ffd34e', { x: -4 }).dot(2, -52, 4, '#9fe8ff', 2.6);
      },
      wpn: (p, P) => { p.path('M0 22L0 0', null, 11).path('M0 22L0 0', null, 5.4, '#5a3f94').ball(0, 25, 5.5, 5.5, '#ffd34e', 3.2).cel('M-9 -4L-10 -84L1 -102L10 -84L9 -4Z', '#ffe9a5', { x: -7, y: 0 }).path('M0 -10L0 -82', null, 4, '#ffffff').path('M-22 -8Q0 2 22 -8', null, 11).path('M-22 -8Q0 2 22 -8', null, 5.5, GOLD).mark('tip', 0, -96); } }) });
})(typeof self !== 'undefined' ? self : globalThis);
