// art6.js — ดัน 6 ภูเขาไฟปีศาจ
(function (root) {
  const A = root.AldriaMobs, { def, human, eyes, mouth, dark, lite, blade } = A, HOT = '#ff8a2e', HI = '#ffe27a';
  const crack = (p, d, w) => p.path(d, null, w || 6, HOT).path(d, null, (w || 6) * 0.42, HI);

  def('ก้อนแมกมาแตกตัว', { w: 30, h: 40, gait: 'hop', walk: 0.55, melee: 'bite', die: 'splat', glow: '#ff7a2e', bits: HOT, blood: HOT,
    draw(p, P, v) {
      p.cel('M-27 0L-30 -14L-20 -28L-4 -35L14 -32L26 -20L28 -3Q0 9 -27 0Z', '#5a3842', { dark: '#3a222e' }); p.path('M-19 -26L-4 -33L12 -30L0 -25Z', '#7d525c', 0);
      crack(p, 'M-22 -8l9 -6l-3 -9M16 -28l-5 8l9 6', 5); if (v < 0) crack(p, 'M-4 -28l5 10l-8 8l6 8', 5);
      if (v > 0) { eyes(p, 6, -15, 8.5, 0.95, P, { c: P.angry > 0.4 ? HI : '#fff' }); if (P.eye > 0.5 && P.angry < 0.4) p.path('M-8 -24l9 4M20 -24l-8 4', null, 3.4); if (P.mouth > 0.15) p.ell(7, -5, 6, 2 + 5 * P.mouth, HOT, 3).ell(7, -4, 3, 1 + 2 * P.mouth, HI, 0); else p.path('M2 -5l4 -3l4 3l4 -3', null, 3, HOT); }
      p.mark('mouth', 16, -8).mark('tip', 24, -12).mark('top', 0, -42);
    } });

  def('โอนิพ่นลาวา', { w: 40, h: 98, gait: 'step', melee: 'spit', meleeColor: HOT, die: 'fall', glow: HOT, bits: '#d9503a', moves: { fan: 'breath' },
    draw: human({ legs: '#d9503a', boot: '#8d2f28', arm: '#d9503a', hand: '#e0664a', aw: 8.5, lw: 9.5, headH: 60, mx: 22, my: -8,
      torso: (p, v) => { p.cel('M-17 -46Q0 -51 17 -46Q24 -30 20 -16Q0 -8 -20 -16Q-24 -30 -17 -46Z', '#d9503a'); if (v > 0) p.ell(3, -31, 11, 10, '#f0a07a', 0).path('M3 -28l0 1', null, 3); p.cel('M-20 -23Q0 -15 20 -23L23 -8L13 -12L5 -3L-4 -11L-13 -3L-22 -9Z', '#e6a83a', { lw: 3.6 }).path('M-13 -17l5 4M2 -15l5 4M14 -18l3 5', null, 4, '#3b2430'); },
      head: (p, v, P) => { p.ball(0, -16, 21, 19, '#d9503a'); p.path('M-21 -22Q-24 -38 -12 -37Q-8 -46 2 -40Q12 -46 16 -36Q26 -34 21 -20Q8 -30 -2 -28Q-14 -30 -21 -22Z', '#2a1a22', 3.4); for (const e of [-1, 1]) p.cel(`M${e * 9 - 6} -33L${e * 17} -54L${e * 9 + 7} -35Z`, '#fff3d6', { x: -2, lw: 3.4 }).path(`M${e * 12 - 4} -41l7 -1`, null, 2.4, '#c9a15a');
        if (v > 0) { eyes(p, 6, -17, 8, 1, P, { lid: '#d9503a' }); const m = 0.35 + 0.65 * P.mouth; p.ell(9, -4, 11, 8 * m, HOT, 3.4).ell(10, -2, 6, 4 * m, HI, 0); p.path(`M0 ${-4 + 5 * m}l2.5 ${-8}l3.5 7zM13 ${-4 + 5 * m}l2.5 ${-8}l3.5 7z`, '#fff', 2.2); } } }) });

  def('หนอนลาวา', { w: 44, h: 80, gait: 'crawl', walk: 1.1, melee: 'bite', die: 'crumble', glow: '#ff7a2e', bits: HOT, colors: { burrow: HOT },
    draw: A.worm({ body: '#5a343c', belly: '#ff9d3c', line: '#33202a', mouth: '#ff6a2a', eye: HI, dirt: '#4a2f38', hot: HOT }) });
  def('โกเลมลาวาคลั่ง', { w: 62, h: 122, gait: 'heavy', walk: 1, idle: 1.8, melee: 'punch', meleeColor: HOT, die: 'crumble', glow: '#ff7a2e', bits: HOT, colors: { slam: HOT, shield: HOT }, rest: { hF: [6, 30], hB: [-5, 30] },
    draw: A.golem({ a: '#5e434d', b: '#4a333f', c: '#33222d', lt: '#80606a', eye: '#ffd34e', vein: HOT, gem: HOT }) });

  def('คาซึมะ แม่ทัพถ่านคุ', { w: 50, h: 132, gait: 'step', melee: 'melee', meleeColor: '#ffb05c', die: 'fall', glow: HOT, bits: HOT, rest: { wr: 0.5, hF: [8, 14] }, colors: { slam: HOT, charge: '#ffb05c' },
    draw: human({ neck: [0, -50], sh: [18, -43], legs: '#33222c', arm: '#7a2d35', hand: '#33222c', aw: 9, lw: 10, headH: 64,
      back: (p, v, P) => { const s = 5 * Math.sin(P.step * 6.283); p.cel(`M-17 -47Q0 -38 17 -47L${25 + s} -10L${16 + s} -16L${10 + s} -4L${s} -13L${-9 + s} -4L${-17 + s} -14L${-26 + s} -8Z`, '#94283a', { x: -4 }); p.path(`M${10 + s} -5l3 -4M${-9 + s} -5l3 -4M${24 + s} -11l-2 -5`, null, 4, HOT); },
      torso: A.armour('#4a2a35', HOT, '#e6a83a'),
      head: (p, v, P) => { p.ball(0, -15, 18, 17, '#2a1a22'); if (v > 0) { eyes(p, 7, -15, 7, 1.15, P, { glow: P.angry > 0.4 ? HI : '#ff9d3c' }); p.cel('M-9 -8Q6 2 20 -9L17 6Q6 12 -7 5Z', '#a5352f', { lw: 3.2 }).path('M-3 0l3 4l4 -4l4 4l4 -4l3 3', null, 2.6, '#fff3d6'); if (P.mouth > 0.5) p.path('M22 -2q7 -3 10 -9M22 3q8 1 13 -3', null, 4, HOT); } A.kabuto('#7a2d35', '#ffb23c')(p, v); },
      wpn: blade(62, '#ffb05c', { w: 6, guard: '#2a1a22', grip: '#94283a' }) }) });

  // บอส: กระทิงซามูไร ตัวใหญ่ ถือขวานคู่เล่มเดียว พุ่งก้มหัวให้เขานำ
  const axe = (p, P) => { p.path('M0 34L0 -52', null, 11).path('M0 34L0 -52', null, 5.4, '#5b3a28').cel('M4 -60Q30 -72 38 -46Q34 -22 4 -32Z', '#aab0c0', { x: -4 }).cel('M-4 -60Q-26 -68 -32 -46Q-28 -26 -4 -32Z', '#aab0c0', { x: -4 }).path('M35 -56Q40 -44 32 -31M-29 -56Q-34 -45 -26 -34', null, 5, HOT).path('M-6 -62l12 0l0 32l-12 0z', '#7a2d30', 3.4).mark('tip', 20, -46); };
  def('กระทิงซามูไรคลั่งลาวา', { w: 68, h: 138, gait: 'heavy', walk: 0.9, idle: 1.8, melee: 'melee', meleeColor: '#ffb23c', die: 'crumble', glow: '#ff7a2e', bits: '#94383a', rest: { hF: [8, 22], wr: 0.35, hB: [-6, 24] },
    draw: human({ hip: 28, neck: [6, -82], sh: [44, -76], aw: 19, lw: 21, gap: 20, legs: '#5b2a30', arm: '#94383a', hand: '#5b2a30', reach: 1.08, bend: 9, headH: 70, mx: 26, my: 4,
      foot: (p) => p.path('M-14 2L-10 -12L13 -12L17 2Z', '#2a1a22', 3.8).path('M2 2L3 -7', null, 3, '#5b4a55'),
      torso: (p, v) => { p.cel('M-42 -24Q-60 -84 0 -92Q60 -84 42 -24Q0 -8 -42 -24Z', '#94383a', { x: -9, y: -7 }); if (v > 0) { p.cel('M-30 -84L-34 -30Q0 -16 36 -30L32 -84Q2 -66 -30 -84Z', '#4a2430', { lw: 3.6 }).path('M-32 -66Q2 -50 34 -66M-33 -48Q2 -32 35 -48', null, 4, '#e6a83a'); p.at(3, -54, 1, q => { q.dot(0, 0, 10, '#2a1a22', 3.4); crack(q, 'M-4 -5l5 5l-4 5', 5); }); } else { p.cel('M-30 -86Q0 -78 30 -86L36 -30Q0 -14 -36 -30Z', '#4a2430', { lw: 3.6 }).path('M-33 -66Q0 -54 33 -66M-35 -48Q0 -34 35 -48', null, 4, '#e6a83a'); crack(p, 'M-6 -76l6 12l-8 12', 6); } p.cel('M-43 -30Q0 -10 43 -30L48 -8L30 -13L20 -2L4 -9L-10 -1L-24 -11L-46 -7Z', '#e6a83a', { lw: 3.8 }); for (const e of [-1, 1]) { p.cel(`M${e * 22} -92L${e * 60} -82L${e * 58} -56L${e * 30} -66Z`, '#7a2d30', { x: -4 }).path(`M${e * 28} -80L${e * 59} -70`, null, 4, HOT); } },
      head: (p, v, P) => {
        const horn = e => p.cel(`M${e * 20} -34Q${e * 52} -34 ${e * 54} -68Q${e * 38} -52 ${e * 16} -50Z`, '#fff3d6', { x: -4 }).path(`M${e * 51} -52Q${e * 54} -60 ${e * 54} -68Q${e * 49} -62 ${e * 44} -58Z`, HOT, 3); horn(-1); horn(1); for (const e of [-1, 1]) p.cel(`M${e * 24} -28L${e * 44} -24L${e * 26} -14Z`, '#5b2a30', { lw: 3.4 });
        p.cel('M-28 -14Q-32 -48 0 -50Q32 -48 28 -14Q22 14 2 16Q-20 14 -28 -14Z', '#6e3238', { x: -6 }); p.path('M-14 -46Q-6 -62 4 -52Q12 -64 18 -46Q4 -38 -14 -46Z', '#2a1a22', 3.4);
        if (v > 0) { eyes(p, 6, -24, 13, 1.5, P, { glow: P.angry > 0.4 ? HI : '#ffb23c', lid: '#6e3238' }); const m = P.mouth; if (m > 0.2) p.ell(9, 13 + 4 * m, 15, 3 + 9 * m, HOT, 3.4).ell(9, 14 + 4 * m, 8, 1 + 5 * m, HI, 0); p.ball(9, 3, 21, 13, '#b56a5c', 3.8).ell(1, 2, 3.6, 4.6, A.LINE, 0).ell(17, 2, 3.6, 4.6, A.LINE, 0).dot(9, 13, 7, null, 7).dot(9, 13, 7, null, 3.4, '#ffd34e'); if (P.angry > 0.4) p.path('M-4 6q-8 4 -14 2M22 6q8 4 14 2', null, 4, '#ffd9b0'); } else crack(p, 'M-6 -36l6 12l-7 12', 5);
      }, wpn: axe }) });
})(typeof self !== 'undefined' ? self : globalThis);
