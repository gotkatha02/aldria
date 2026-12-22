// art5.js — ดัน 5 โรงหุ่นใต้วิหาร
(function (root) {
  const A = root.AldriaMobs, { def, human, tunic, robe, eyes, mouth, dark, lite, blade } = A;
  const WOOD = '#e6c79a', W2 = '#c49a68', GRN = '#3d8a66';
  const strings = (p, pts) => { for (const [x, y] of pts) p.path(`M${x} ${y}L${x * 0.7} ${y - 90}`, null, 1.8, '#efe6cf'); };

  def('หุ่นสปริงระเบิด', { w: 30, h: 78, gait: 'hop', walk: 0.5, melee: 'bite', die: 'burst', bits: '#ffe27a',
    draw(p, P, v) {
      const h = 26 + 10 * (P.mouth > 0.9 ? 1 : 0) + 3 * Math.sin(P.step * 6.283), X = P.lean * 40 + P.head * 10, top = -18 - h;
      p.cel('M-21 1L21 1L21 -18L-21 -18Z', '#7d5bb0', { x: -5, y: -3 }).path('M-21 -9L21 -9', null, 3, '#f2c14e').at(0, -9, 0.7, q => q.path('M0 -9L3 -3L9 -2L4 2L6 8L0 5L-6 8L-4 2L-9 -2L-3 -3Z', '#f2c14e', 3)); p.path('M-21 -18L-32 -24L-26 -34L-15 -20Z', '#6a4a9a', 3.4);
      const pts = []; for (let i = 0; i <= 8; i++) pts.push([(i % 2 ? 13 : -13) + X * i / 8, -18 - h * i / 8]); p.seg(pts, 9).seg(pts, 4.5, '#c5cad8');
      p.at(X, top - 14, 1, q => {
        const arm = (e, hd) => { q.limb(e * 12, 8, e * 22, 12, e * 14 + hd[0], hd[1] - 2, 4.5, '#7d5bb0'); q.ball(e * 14 + hd[0], hd[1] - 2, 5.5, 5.5, '#fff6dc', 3); }; if (v > 0) arm(-1, P.hB); else arm(1, P.hF);
        q.cel('M-15 8Q0 18 15 8L11 2L-11 2Z', '#f2c14e', { lw: 3.4 }); q.ball(0, -6, 18, 17, WOOD);
        if (v > 0) { eyes(q, 5, -9, 7, 0.95, P); q.dot(6, -2, 3.4, '#e0483e', 2.4); q.dot(-7, 1, 3.6, '#e87a6a', 0).dot(17, 0, 2.6, '#e87a6a', 0); mouth(q, 6, 4, 6, Math.max(0.1, P.mouth)); arm(1, P.hF); } else arm(-1, P.hB);
        q.cel('M-18 -12Q-20 -30 -4 -30Q-14 -44 -28 -36Q-30 -20 -18 -12Z', GRN, { lw: 3.6 }).cel('M18 -12Q20 -30 4 -30Q16 -46 30 -36Q30 -20 18 -12Z', '#c23a5a', { lw: 3.6 }).path('M-19 -12Q0 -24 19 -12L14 -26Q0 -36 -14 -26Z', '#f2c14e', 3.4); for (const e of [-1, 1]) q.dot(e * 29, -33, 4.6, '#ffe27a', 3);
        q.mark('mouth', 20, 2).mark('tip', 24, 0).mark('top', 0, -44);
      }, P.head * 0.6 + P.lean * 0.6);
    } });

  const joint = (p) => p.ball(0, 0, 6, 6, W2, 3);
  def('หุ่นอัศวินไร้หน้า', { w: 42, h: 102, gait: 'step', walk: 0.75, melee: 'melee', die: 'crumble', bits: W2,
    draw: human({ legs: W2, boot: '#7a7f96', arm: WOOD, band: W2, fist: joint, headH: 48,
      under: (p) => strings(p, [[-20, -40], [20, -40], [0, -80]]),
      torso: (p, v) => { p.cel('M-17 -46Q0 -51 17 -46L19 -20Q0 -10 -19 -20Z', '#8a90a8'); if (v > 0) p.path('M0 -48L0 -15', null, 2.6).at(0, -34, 0.8, q => q.path('M-9 -8L9 -8L9 2Q6 10 0 13Q-6 10 -9 2Z', GRN, 3.4)); else p.path('M-12 -42L-10 -18M12 -42L10 -18', null, 2.6); for (const e of [-1, 1]) p.ball(e * 17, -43, 9, 7.5, '#9aa1ba', 3.4); },
      head: (p, v, P) => { p.cel('M-15 -20Q-15 -34 2 -34Q19 -34 19 -18Q17 -2 4 3Q-12 -2 -15 -20Z', WOOD); if (v > 0) { p.path('M4 -34L4 2M-14 -15Q4 -9 19 -15', null, 2.2, W2); if (P.angry > 0.4) p.path('M-4 -17L2 -12M14 -17L8 -12', null, 3.2, '#8dffb4'); } p.cel('M-20 -14Q-24 -42 0 -43Q22 -42 23 -24L8 -29L-7 -11Q-14 -8 -20 -14Z', '#9aa1ba', { lw: 3.8 }); if (v < 0) p.cel('M-20 -14Q-22 -42 0 -43Q22 -42 21 -14Q0 -2 -20 -14Z', '#9aa1ba').path('M0 -43L0 -8', null, 3); p.path('M0 -43Q-6 -58 -20 -54Q-18 -42 -6 -42Z', GRN, 3.4); },
      wpn: blade(44, '#dfe3ee', { guard: GRN }) }) });

  const wrench = (p, P) => { p.cel('M-5 14L-4 -26Q-15 -32 -12 -46L-4 -37L4 -37L12 -46Q15 -32 4 -26L5 14Z', '#b5bccc', { x: -3, y: 0, lw: 3.6 }).mark('tip', 0, -42); };
  def('หุ่นช่างซ่อม', { w: 38, h: 94, gait: 'step', melee: 'melee', die: 'crumble', bits: W2,
    draw: human({ legs: '#5a6a8a', boot: '#5b4030', arm: WOOD, band: W2, fist: joint, headH: 46,
      under: (p) => strings(p, [[-18, -40], [18, -40]]),
      back: (p, v) => { if (v > 0) p.cel('M-25 -44L-10 -46L-10 -18L-25 -16Z', '#a5673a', { lw: 3.4 }); else p.cel('M-15 -46L15 -46L17 -18L-17 -18Z', '#a5673a').path('M-16 -34L16 -34M-6 -34L-6 -26L6 -26L6 -34', null, 3).path('M-10 -46L-14 -60M8 -46L10 -58', null, 7).path('M-10 -46L-14 -60M8 -46L10 -58', null, 3, '#b5bccc'); },
      torso: tunic('#c9743a', '#5b4030', (p, v) => { if (v > 0) p.path('M-10 -46L-8 -34L10 -34L11 -46M-8 -34L-8 -20L10 -20L10 -34Z', '#a5562a', 3); }),
      head: (p, v, P) => { p.ball(0, -16, 19, 18, WOOD); if (v > 0) { for (const x of [-3, 14]) { p.dot(x, -17, P.angry > 0.4 ? 9.5 : 8.5, '#8dffb4', 4).dot(x - 2.5, -19.5, 2.6, '#ffffff', 0); if (P.dead || P.hurt) p.path(`M${x - 4} -21l8 8M${x + 4} -21l-8 8`, null, 3); else p.dot(x + 1.5, -16, 2.4 + P.angry, A.LINE, 0); } p.path('M0 -3L13 -3M0 -3L0 3M13 -3L13 3', null, 2.6); if (P.mouth > 0.3) p.path(`M1 -3l11 0l0 ${6 * P.mouth}l-11 0z`, '#5a1f33', 2.6); } p.cel('M-21 -23Q-20 -41 0 -42Q19 -41 22 -25Q0 -18 -21 -23Z', '#5a6a8a'); if (v > 0) p.cel('M4 -27Q22 -30 35 -22Q24 -18 8 -20Z', '#4a5876', { lw: 3.4 }); else p.path('M-20 -24Q0 -18 21 -25', null, 3.6, '#3d4a66'); }, wpn: wrench }) });

  // เงาของผู้เล่น: หมาป่าถือดาบ ตัวหม่น ขอบเรืองเขียว
  def('ร่างเงาหมาป่า', { w: 42, h: 116, gait: 'step', walk: 0.55, melee: 'melee', meleeColor: '#8dffb4', die: 'fade', glow: '#8dffb4', bits: '#4a3b6b', colors: { hollow: '#8dffb4' },
    draw: human({ hip: 26, neck: [1, -52], sh: [14, -47], legs: '#2a2140', boot: '#4a3b6b', arm: '#4a3b6b', hand: '#5f4d85', headH: 52, mx: 22, my: -8,
      back: (p, v, P) => { const s = Math.sin(P.step * 6.283); p.at(v > 0 ? -12 : 2, -26, 1, q => q.cel('M4 6Q-24 14 -40 -6Q-48 -28 -34 -38Q-34 -22 -20 -18Q-4 -16 8 -6Z', '#4a3b6b').path('M-40 -10Q-46 -28 -34 -38Q-34 -26 -28 -21Z', '#8dffb4', 3), 0.12 * s + (v < 0 ? 0.5 : 0)); },
      torso: tunic('#2f2548', '#8dffb4', (p, v) => { p.cel('M-19 -49Q0 -40 19 -49L15 -38Q0 -30 -15 -38Z', '#3c2f57', { lw: 3.2 }); }),
      head: (p, v, P) => { for (const e of [-1, 1]) p.cel(`M${e * 6} -30L${e * 23} -55L${e * 23} -18Z`, '#4a3b6b', { lw: 3.6 }).path(`M${e * 13} -32L${e * 20} -45L${e * 20} -26Z`, '#2a2140', 0); p.cel('M-27 -10L-32 -22L-24 -25L-22 -36Q0 -46 22 -36L25 -25L32 -20L26 -8Q20 4 0 6Q-20 4 -27 -10Z', '#4a3b6b'); if (v > 0) { eyes(p, 6, -19, 9, 1.15, P, { glow: '#8dffb4' }); p.cel('M2 -10Q14 -15 25 -9Q22 0 12 1Q4 0 2 -10Z', '#5f4d85', { lw: 3 }).dot(24, -10, 3, '#1c1430', 0); p.path(P.mouth > 0.3 ? 'M6 -2l3.5 5l3.5 -4l3.5 4l3.5 -5' : 'M7 -3l3 3l3 -3l3 3', null, 2.4, '#8dffb4'); } else p.path('M-10 -30L-6 -18M6 -32L4 -20', null, 3, '#2a2140'); },
      wpn: blade(46, '#8dffb4', { guard: '#2a2140', grip: '#5f4d85' }) }) });

  const quill = (p, P) => p.at(0, 0, 1, q => { q.cel('M0 14Q-11 -30 6 -76Q24 -44 5 -6Z', '#e8e3f5', { x: -4, y: 0 }).path('M0 20Q0 -28 6 -72M3 -24L12 -34M2 -40L13 -50M0 -30L-5 -40', null, 2.4, '#8d83b8').path('M-2 8L0 24L4 8Z', '#2a1f3d', 3).mark('tip', 6, -72); });
  const book = (p, P, v) => { p.cel('M-22 -14L0 -9L22 -14L22 12L0 17L-22 12Z', '#7a2d45', { lw: 3.8 }).cel('M-19 -17Q-8 -19 0 -12Q8 -19 19 -17L19 8Q8 6 0 13Q-8 6 -19 8Z', '#f2e6c8', { lw: 3 }); if (v > 0) p.path('M0 -12L0 13M-15 -10l10 2M-15 -4l10 2M-15 2l10 2M5 -8l10 -2M5 -2l10 -2', null, 2.2, '#7a6a8a'); };
  def('บราเดอร์ควิลล์ ผู้คัดลอก', { w: 46, h: 122, gait: 'step', melee: 'spit', meleeColor: '#8a7ae8', die: 'fall', bits: '#f2e6c8', rest: { hF: [9, 9], wr: 0.35, hB: [10, 8] },
    draw: human({ robe: true, neck: [0, -48], sh: [16, -44], arm: '#5a4030', hand: '#8d83b8', aw: 11, headH: 60, offFront: true,
      torso: robe('#5a4030', '#8a6a4a', (p, v) => { p.path('M-19 -25Q0 -17 19 -25', null, 7).path('M-19 -25Q0 -17 19 -25', null, 3.4, '#e6dbb8'); if (v > 0) p.path('M8 -20l3 14M13 -21l5 12', null, 6).path('M8 -20l3 14M13 -21l5 12', null, 2.6, '#e6dbb8'); p.dot(-14, -8, 4, '#2a1f3d', 0).dot(-9, -13, 2.4, '#2a1f3d', 0).dot(20, -8, 3, '#2a1f3d', 0); }),
      back: (p, v) => { for (const [x, r, c] of [[-10, -0.5, '#f2e6c8'], [2, 0, '#e6d3a5'], [12, 0.4, '#f2e6c8']]) p.at(x - (v > 0 ? 8 : 0), -38, 1, q => { q.cel('M-6 16L-6 -30L6 -30L6 16Z', c, { x: -3, lw: 3.2 }).ell(0, -30, 6, 3, '#c9b88a', 2.4).path('M-6 -8L6 -8', null, 4, '#c23a5a'); }, r); },
      head: (p, v, P) => { p.cel('M-26 4Q-34 -44 4 -50Q38 -44 26 4Q0 14 -26 4Z', '#6e503c'); if (v > 0) { p.ell(7, -17, 16, 18, '#1c1420', 3.4); eyes(p, 9, -18, 6.5, 1.1, P, { glow: P.angry > 0.4 ? '#c5b0ff' : '#8dffb4' }); if (P.mouth > 0.3) p.ell(9, -7, 4, 2 + 3 * P.mouth, '#8dffb4', 0); } else p.path('M4 -50Q-6 -24 0 8', null, 3, '#543a2a'); },
      wpn: quill, off: book }) });

  // บอส: อัศวินงูเชิดหุ่น ท่อนล่างเป็นงู มือถือไม้ชักหุ่น
  const bar = (p, P) => { p.path('M-22 -4L22 -4M0 -16L0 10', null, 10).path('M-22 -4L22 -4M0 -16L0 10', null, 5, '#a5764a'); for (const x of [-20, 0, 20]) p.path(`M${x} ${x ? -2 : 10}Q${x + 4} 20 ${x * 0.8} ${36 + Math.abs(x) * 0.3}`, null, 1.8, '#efe6cf'); p.at(0, 44, 0.55, q => { q.path('M-8 0L-10 20M8 0L10 20M-9 -8L-22 4M9 -8L22 4', null, 9).path('M-8 0L-10 20M8 0L10 20M-9 -8L-22 4M9 -8L22 4', null, 4, WOOD); q.cel('M-10 -14L10 -14L11 4L-11 4Z', '#8a90a8', { lw: 5 }).ball(0, -24, 11, 11, WOOD, 5); }, 0.15 * Math.sin(P.step * 6.283)); p.mark('tip', 0, -14); };
  def('อัศวินงูเชิดหุ่น', { w: 66, h: 138, gait: 'crawl', walk: 1, idle: 2.2, melee: 'punch', meleeColor: '#8dffb4', die: 'crumble', bits: GRN, rest: { hF: [16, -12], hB: [-14, -12] },
    draw: human({ hip: 34, neck: [4, -96], sh: [27, -88], aw: 12, arm: '#8a90a8', hand: '#58b888', robe: true, headH: 60, mx: 26, my: -12,
      under: (p, v, P) => { const s = Math.sin(P.step * 6.283) * 5; p.limb(40, -8, 62, -4, 66 + s, -24, 9, '#2f7f5c'); p.cel('M-58 -2Q-70 -28 -28 -32Q34 -32 54 -18Q64 2 28 6Q-28 9 -58 -2Z', '#2f7f5c', { x: -5 }); p.path('M-50 -4Q0 10 48 -2', null, 5, '#a5d98f'); p.cel(`M${-44 + s} -22Q${-50 + s} -50 0 -50Q46 -48 ${38 + s} -24Q0 -10 ${-44 + s} -22Z`, '#3f9a70', { x: -5 }); for (const x of [-28, -6, 16]) p.path(`M${x + s} -40l8 -5l8 5l-8 5z`, '#2f7f5c', 0); },
      torso: (p, v) => { p.cel('M-20 -36Q-30 -66 -26 -92Q0 -102 26 -92Q30 -66 20 -36Q0 -26 -20 -36Z', '#8a90a8', { x: -7 }); if (v > 0) { p.cel('M-13 -56L14 -56L12 -34Q0 -29 -11 -34Z', '#c5e0a5', { lw: 3 }).path('M-12 -48L13 -48M-12 -41L12 -41', null, 2.6, '#8fb56a'); p.at(1, -74, 1.1, q => q.path('M-11 -9L11 -9L10 3Q7 11 0 14Q-7 11 -10 3Z', GRN, 3.4).path('M-4 -4q8 0 5 5q-4 4 3 6', null, 3, '#ffe27a')); } else p.path('M0 -96L0 -34M-18 -84Q0 -74 18 -84', null, 3); p.path('M-24 -58Q0 -48 24 -58', null, 9).path('M-24 -58Q0 -48 24 -58', null, 4.5, '#c9a042'); for (const e of [-1, 1]) p.ball(e * 27, -90, 14, 11, '#9aa1ba', 3.8).path(`M${e * 18} -86Q${e * 28} -78 ${e * 39} -86`, null, 3, '#c9a042'); },
      head: (p, v, P) => {
        const o = 1 + 0.25 * P.open + 0.12 * P.angry; p.at(0, -14, [o, 1], q => { q.cel('M-24 14Q-52 -22 0 -46Q52 -22 24 14Q0 24 -24 14Z', '#3f9a70', { x: -7 }); if (v > 0) q.path('M-25 -8q-6 -12 6 -18M27 -8q6 -12 -6 -18', null, 5, '#a5d98f'); else { q.path('M-20 -4Q-20 -20 -8 -18Q0 -14 0 -2Q0 -14 8 -18Q20 -20 20 -4', null, 5, '#a5d98f').path('M-12 6L0 -2L12 6M-9 13L0 7L9 13', null, 4, '#2f7f5c'); } });
        if (v > 0) { p.cel('M-15 -10Q-18 -38 5 -40Q27 -38 28 -14Q24 4 8 6Q-10 4 -15 -10Z', '#58b888', { x: -4 }); eyes(p, 7, -21, 11, 1.5, P, { glow: P.angry > 0.4 ? '#fff6c0' : '#ffe27a', lid: '#58b888' }); const m = P.mouth; if (m > 0.2) { p.ell(13, -3 + 3 * m, 11, 3 + 9 * m, '#7a2538', 3.2).path('M6 -5l2.5 8l3 -8M16 -5l2.5 8l3 -8', '#fff', 2); } else p.path('M2 -4Q14 1 24 -6M16 -1l2 9l-4 5M18 8l5 4', null, 2.8, '#c23a3a'); }
      }, wpn: bar, off: bar }) });
})(typeof self !== 'undefined' ? self : globalThis);
