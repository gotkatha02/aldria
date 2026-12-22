// art1.js — ดัน 1 ไร่ร้างชายแดน   v = 1 หันลงล่าง (เห็นหน้า), -1 หันขึ้นบน (เห็นหลัง)  ทุกตัวหันไปทางขวา
(function (root) {
  const A = root.AldriaMobs, { def, human, tunic, skull, eyes, mouth, dark } = A;
  const straw = (p, d, w) => p.path(d, null, (w || 3) + 4).path(d, null, w || 3, '#f0cf74');
  // หมวกคาวบอย จุดยึด = กลางหัว
  const cowboy = (c, band) => (p, v) => { p.cel('M-35 -27Q0 -13 35 -29Q33 -38 20 -37Q17 -58 6 -54Q0 -51 -6 -55Q-18 -58 -19 -36Q-34 -36 -35 -27Z', c); p.path('M-19 -36Q0 -28 20 -37', null, 6, band || '#7a2d25'); if (v < 0) p.path('M0 -52l0 10', null, 3, dark(c)); };
  A.cowboy = cowboy;

  def('สไลม์ฟางง่วงงุน', { w: 32, h: 40, gait: 'hop', melee: 'bite', die: 'splat', rest: { eye: 0.2 }, bits: '#cfd06a', blood: '#cfd06a',
    draw(p, P, v) {
      straw(p, 'M-15 -28L-23 -41M-5 -32L-6 -46M7 -32L14 -45M16 -26L27 -35'); p.cel('M-28 0Q-31 -33 0 -34Q31 -33 28 0Q0 8 -28 0Z', '#cfd06a', { dark: '#9fa548' });
      p.path('M-18 -20Q-14 -28 -4 -29', null, 5, '#f4f3b4'); straw(p, 'M-20 -7l8 -4M14 -25l8 5', 2);
      if (v > 0) { eyes(p, 7, -15, 9, 1, P); mouth(p, 8, -6, 5, P.mouth); } else straw(p, 'M-6 -16l10 -3M4 -8l9 3', 2);
      p.mark('mouth', 16, -10).mark('tip', 26, -14).mark('top', 0, -44);
    } });

  def('ฟักทองหาวนอน', { w: 42, h: 60, gait: 'heavy', walk: 0.95, melee: 'bite', die: 'crumble', rest: { eye: 0.2 }, bits: '#ef8c2f',
    draw(p, P, v) {
      const a = P.step * 6.283, s = P.stride; for (const e of [-1, 1]) p.ell(e * 17 + Math.sin(a + (e > 0 ? 0 : 3.14)) * 7 * s, -3 - Math.max(0, Math.cos(a + (e > 0 ? 0 : 3.14))) * 6 * s, 10, 6, '#6a8a35');
      p.at(0, -5, 1, q => {
        // เถาวัลย์เป็นแขน ยกขึ้นทุบตอนง้าง
        const arm = (e, h) => { const x0 = e * 34, y0 = -22, x1 = x0 + h[0] * 0.9, y1 = y0 + h[1] * 0.95 - 6; q.limb(x0, y0, x0 + e * 14, (y0 + y1) / 2, x1, y1, 6, '#6a8a35'); q.ball(x1, y1, 9, 8, '#7f9f45', 3.5); };
        if (v > 0) arm(-1, P.hB); else arm(1, P.hF);
        q.cel('M-38 -6Q-46 -48 0 -50Q46 -48 38 -6Q0 10 -38 -6Z', '#ef8c2f', { dark: '#c4621c' }).path('M-15 -48Q-27 -24 -16 2M14 -48Q27 -24 17 2M0 -50L0 -40', null, 3, '#b8601c');
        q.cel('M-7 -47L-10 -62L4 -66L6 -48Z', '#6a8a35', { x: -3 }); q.path('M5 -52Q20 -62 26 -50Q14 -44 5 -48Z', '#7f9f45', 3);
        if (v > 0) { const o = P.eye > 0.5; for (const e of [-1, 1]) { const x = 8 + e * 15; if (P.dead || P.hurt) q.path(`M${x - 5} -34l10 10M${x + 5} -34l-10 10`, null, 4); else if (o) q.path(`M${x - 9} -22L${x + 9} -22L${x + e * -3} -${36 + 3 * P.angry}Z`, '#ffe27a', 3.5); else q.path(`M${x - 7} -27q7 5 14 0`, null, 4); } const m = 5 + 9 * P.mouth; q.ell(9, -10, 13, m, '#5d2a18').path(`M3 ${-9 - m}l5 7l5 -7z`, '#ef8c2f', 2); }
        if (v > 0) arm(1, P.hF); else arm(-1, P.hB); q.mark('tip', 34 + P.hF[0] * 0.9, -28 + P.hF[1] * 0.95).mark('mouth', 22, -12).mark('top', 0, -66);
      });
    } });

  def('อีกาขโมยข้าวโพด', { w: 36, h: 62, fly: 30, gait: 'float', idle: 0.7, walk: 0.5, melee: 'bite', die: 'drop', bits: '#3a3550',
    draw(p, P, v) {
      const f = P.flap, wing = (far) => p.at(-4, -34, 1, q => q.cel(far ? 'M0 0Q-8 -30 16 -46Q26 -34 22 -22Q30 -18 20 -10Q14 2 0 4Z' : 'M4 2Q-26 -26 -44 -40Q-52 -26 -44 -18Q-54 -10 -40 -6Q-42 4 -26 4Q-10 10 4 2Z', far ? '#3a3550' : '#5d5680', { x: -3, y: -4 }), far ? f * 0.75 : -f * 0.7);
      wing(true); p.cel('M-16 -28L-46 -24L-38 -17L-46 -10L-14 -16Z', '#2f2a47'); p.path('M-2 -14l-3 11l-5 2M8 -14l0 11l-4 3', null, 7).path('M-2 -14l-3 11l-5 2M8 -14l0 11l-4 3', null, 3, '#f0a93c');
      p.cel('M-22 -24Q-20 -46 6 -44Q26 -40 24 -24Q14 -8 -6 -10Q-20 -12 -22 -24Z', '#4a4466'); if (v > 0) p.path('M4 -18Q14 -18 18 -28', null, 3, '#6d6592');
      p.at(17, -44, 1, q => {
        const m = P.mouth; if (v > 0) { q.path(`M10 -1L31 ${-3 - 7 * m}L12 -10Z`, '#f0a93c', 3.5).path(`M10 0L28 ${3 + 9 * m}L8 7Z`, '#d98a2a', 3.5); if (m < 0.35) q.at(27, 0, 0.75, r => r.cel('M-2 -10q15 -3 18 10q-14 6 -20 -2z', '#f4c63d', { lw: 3 }).path('M-2 -10l-9 -5M-2 -6l-10 3', null, 4, '#7f9f45')); }
        else q.path(`M8 -8L25 ${-14 - 5 * m}L12 -14Z`, '#d98a2a', 3.5);
        q.ball(0, -4, 14, 13, '#4a4466').path('M-8 -14l-9 -9M-3 -16l-5 -10', null, 5);
        if (v > 0) { if (P.dead || P.hurt) q.path('M0 -10l7 7M7 -10l-7 7', null, 3, '#fff'); else q.dot(4, -7, 5, '#fff', 2.5).dot(5.5, -6.5, 2.2 + P.angry * 0.4, P.angry > 0.4 ? '#c23a3a' : A.LINE, 0); if (P.angry > 0.4) q.path('M-2 -14L10 -10', null, 4); }
        q.mark('mouth', 28, 0).mark('tip', 28, 0).mark('top', 0, -20);
      }, P.head);
      wing(false);
    } });

  // ฝาถังเป็นโล่
  const lid = (p, P, v) => { p.ball(0, 0, 21, 22, '#b5804c'); if (v > 0) p.path('M-9 -19L-9 19M9 -19L9 19', null, 2.6, '#7d5230').dot(0, 0, 21.5, null, 3, '#6d6a78').dot(0, 0, 6, '#8d8a9a', 3); else p.path('M-12 0L12 0', null, 5); };
  const sickle = (p, P) => { p.path('M0 12L0 -14', null, 8).path('M0 12L0 -14', null, 3.5, '#8a5630').cel('M-3 -12Q-4 -42 26 -42Q8 -34 5 -12Z', '#dfe3ee', { x: -3, y: -3, lw: 3.5 }).mark('tip', 20, -40); };
  const sackHead = (p, v, P) => {
    straw(p, 'M-10 -2L-16 6M0 0L0 9M9 -2L16 6'); p.ball(0, -18, 20, 19, '#e8cf92');
    if (v > 0) { const big = 1 + 0.5 * P.angry; if (P.dead) p.path('M-2 -23l8 8M6 -23l-8 8M12 -23l8 8', null, 3); else for (const x of [-2, 13]) p.at(x, -19, big, q => q.dot(0, 0, 4.6, '#3a2a35', 2).dot(-1, -1, 1.4, P.angry > 0.4 ? '#ff6a3c' : '#fff', 0)); const m = P.mouth * 6; p.path(`M-5 -8Q6 ${-3 + m} 16 -9`, null, 3.4).path('M-2 -10l0 5M4 -9l1 6M10 -10l0 5', null, 2.4); p.path('M-15 -26l6 5M-9 -28l-6 7', null, 2.6, '#a5672a'); }
    else p.path('M0 -34L0 -4M-4 -26l8 0M-4 -18l8 0M-4 -10l8 0', null, 2.6, '#a5672a');
    cowboy('#9a5f36')(p, v);
  };
  def('หุ่นไล่กาคาวบอย', { w: 44, h: 118, gait: 'step', melee: 'melee', die: 'fall', bits: '#f0cf74', rest: { wr: 0.5, hB: [6, 6] },
    draw: human({ neck: [0, -47], legs: '#8f5f38', boot: '#5b3a28', arm: '#5b7f93', hand: '#f0cf74', headH: 62,
      torso: tunic('#5b7f93', '#7d5230', (p, v) => { straw(p, 'M-19 -18L-23 -8M-8 -14L-10 -5M8 -14L9 -5M19 -18L23 -8'); if (v > 0) p.path('M-16 -45Q0 -30 17 -45L4 -28Z', '#d9503a', 3.5).path('M6 -26l10 0l0 -8l-10 0z', '#e8cf92', 2.5); else p.path('M-16 -45Q0 -38 17 -45', '#d9503a', 3.5); }),
      head: sackHead, wpn: sickle, off: lid,
    }) });

  const scythe = (p, P) => { p.path('M4 46Q-3 0 0 -62', null, 9.5).path('M4 46Q-3 0 0 -62', null, 4.5, '#8a5630').path('M-6 6L6 4M-6 -14L6 -16', null, 4, '#c9a15a').cel('M-7 -58Q34 -92 74 -48Q38 -66 2 -50Z', '#dfe3ee', { x: 0, y: -5 }).path('M10 -65Q38 -76 62 -56', null, 3, '#ffffff').mark('tip', 70, -50); };
  def('ฮาร์เวน คนเก็บเกี่ยวยามดึก', { w: 52, h: 132, gait: 'step', melee: 'melee', die: 'fall', bits: '#40506e', rest: { hF: [6, 12], wr: 0.12, hB: [-4, 17] },
    draw: human({ neck: [0, -50], sh: [16, -44], legs: '#5b4030', boot: '#33262b', arm: '#40506e', hand: '#8f9ab8', headH: 66, aw: 8.5, itemUnder: true,
      back: (p, v, P) => { const s = 5 * Math.sin(P.step * 6.283); p.cel(`M-17 -48Q0 -40 17 -48Q26 -26 ${20 + s} -5L${11 + s} -11L${3 + s} -3L${-7 + s} -11L${-18 + s} -3L${-26 + s} -9Q-26 -32 -17 -48Z`, '#2f3a55'); },
      torso: tunic('#40506e', '#c9674a', (p, v) => { if (v > 0) { p.path('M-14 -47L2 -26L16 -47', null, 5, '#e6dbb8').path('M-20 -19Q0 -10 20 -19L18 -28Q0 -20 -18 -28Z', '#5b4030', 3); p.dot(1, -20, 4, '#e6b93c', 2.5); } }),
      head: (p, v, P) => {
        p.ball(0, -17, 19, 19, '#8f9ab8'); if (v > 0) { p.cel('M-12 -8Q4 12 21 -8Q18 6 8 14Q-6 12 -12 -8Z', '#d5d8e6', { lw: 3.2 }); eyes(p, 7, -17, 7, 1.05, P, { glow: P.angry > 0.4 ? '#ff9d3c' : '#ffe27a' }); mouth(p, 7, -3, 5, P.mouth); } else p.cel('M-19 -18Q0 -4 19 -18Q18 0 0 4Q-18 0 -19 -18Z', '#d5d8e6', { lw: 3.2 });
        p.cel('M-40 -24Q0 -12 40 -26Q28 -38 17 -38L8 -64L-4 -68L-17 -38Q-32 -36 -40 -24Z', '#c49a4a').path('M-17 -38Q0 -31 17 -38', null, 6, '#6b3a4a').path('M-28 -29l10 -4M20 -34l9 5M-6 -56l10 -4', null, 2.6, '#8f6a2c');
      }, wpn: scythe,
    }) });

  // บอส: หมีนายอำเภอ นั่งหลับถือลูกซอง
  const shotgun = (p, P) => p.at(0, 0, 1, q => { q.cel('M-6 26L7 26L6 2L-5 2Z', '#8a5630', { x: -4, y: 0 }).cel('M-5 4L-5 -52L5 -52L5 4Z', '#7a8096', { x: -4, y: 0 }).path('M0 0L0 -50', null, 2.5).path('M-6 -22L6 -22L6 -8L-6 -8Z', '#a5673a', 3).mark('tip', 0, -54); });
  def('หมีนายอำเภอหลับใหล', { w: 60, h: 126, gait: 'heavy', walk: 1.05, idle: 2.6, melee: 'punch', die: 'crumble', bits: '#96653f', rest: { eye: 0.2, hF: [8, 22], wr: 0.5, hB: [-6, 24], head: 0.06 },
    draw: human({ hip: 26, neck: [3, -78], sh: [37, -64], aw: 17, lw: 21, gap: 21, legs: '#6b4a5b', boot: '#4d3340', arm: '#96653f', hand: '#7d5232', reach: 1.05, bend: 9, headH: 74, mx: 24, my: -12,
      torso: (p, v) => {
        p.cel('M-40 -20Q-50 -80 0 -84Q50 -80 40 -20Q0 -4 -40 -20Z', '#a87448', { x: -8, y: -6 });
        if (v > 0) { p.ell(6, -36, 25, 22, '#d9b083', 0); p.cel('M-26 -80L-15 -20Q-36 -12 -44 -22Q-50 -66 -26 -80Z', '#5b4a6b', { x: -3 }).cel('M26 -80L27 -19Q40 -12 43 -22Q50 -66 26 -80Z', '#5b4a6b', { x: -3 }); p.path('M-42 -24Q0 -4 42 -24', null, 10).path('M-42 -24Q0 -4 42 -24', null, 5.5, '#7d5230').path('M0 -21l12 0l0 11l-12 0z', '#e6b93c', 3); p.at(-31, -54, 1.15, q => q.poly(Array.from({ length: 10 }, (_, i) => [Math.cos(i * 0.6283 - 1.57) * (i % 2 ? 5 : 11), Math.sin(i * 0.6283 - 1.57) * (i % 2 ? 5 : 11)]), '#f2c14e', 3)); p.path('M-16 -78Q4 -60 24 -78L6 -56Z', '#c9434a', 3.5); }
        else { p.cel('M-28 -82Q0 -74 28 -82Q50 -64 43 -20Q0 -6 -43 -20Q-50 -64 -28 -82Z', '#5b4a6b', { x: -8 }).path('M0 -76L0 -16', null, 3, '#3f3350').path('M-42 -26Q0 -10 42 -26', null, 5, '#7d5230'); p.ball(0, -12, 9, 8, '#a87448', 3.5); }
      },
      head: (p, v, P) => {
        for (const e of [-1, 1]) { p.ball(e * 25, -36, 10.5, 10.5, '#96653f'); if (v > 0) p.dot(e * 25, -35, 4.5, '#d9a06a', 0); } p.ball(0, -17, 33, 27, '#a87448');
        if (v > 0) { p.ball(13, -8, 17, 13, '#e6c49a', 3.4).path('M6 -17Q14 -22 22 -17Q20 -9 14 -9Q8 -9 6 -17Z', '#33222c', 0); if (P.mouth > 0.12) p.ell(14, -1 + P.mouth * 4, 9 + 3 * P.mouth, 2 + 11 * P.mouth, '#7a2538', 3.4).path(`M8 ${-3}l3 6l3 -6M16 -3l3 6l3 -6`, '#fff6dc', 2); else p.path('M14 -9l0 6M6 -2Q14 4 22 -2', null, 3); eyes(p, 8, -24, 13, 1.1, P); }
        p.at(0, -12, 1.18, q => cowboy('#6d4a2c', '#e6b93c')(q, v)); if (v > 0) p.at(3, -58, 0.62, q => q.poly(Array.from({ length: 10 }, (_, i) => [Math.cos(i * 0.6283 - 1.57) * (i % 2 ? 5 : 11), Math.sin(i * 0.6283 - 1.57) * (i % 2 ? 5 : 11)]), '#f2c14e', 4));
      }, wpn: shotgun,
    }) });
})(typeof self !== 'undefined' ? self : globalThis);
