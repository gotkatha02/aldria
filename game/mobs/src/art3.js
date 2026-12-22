// art3.js — ดัน 3 เมืองเหมืองทองร้าง
(function (root) {
  const A = root.AldriaMobs, { def, human, tunic, eyes, mouth, dark, lite } = A;
  const G = '#e6b93c', G2 = '#f2cf6b', G3 = '#a5762a';

  // ขามด 3 คู่ ก้าวสลับ
  const antLegs = (p, P, x0, gap, L, c) => { const a = P.step * 6.283, s = P.stride; for (const far of [1, 0]) for (let i = 0; i < 3; i++) { const ph = a + i * 2.1 + far * 3.14, x = x0 + i * gap, fx = x + (i - 1) * L * 0.55 + Math.sin(ph) * 6 * s, fy = 2 - far * 5 - Math.max(0, Math.cos(ph)) * 6 * s; p.limb(x, -14, x + (i - 1) * L * 0.5, -22 - far * 2, fx, fy, 3.4, far ? dark(c) : c); } };
  def('มดดินปืน', { w: 38, h: 62, gait: 'crawl', walk: 0.36, melee: 'bite', die: 'burst', bits: '#ff8a2e',
    draw(p, P, v) {
      antLegs(p, P, -10, 10, 22, '#8d3a28'); p.ball(-22, -20, 18, 14, '#a3432f').ball(1, -17, 11, 9.5, '#b8543a');
      // มัดไดนาไมต์
      p.at(-14, -30, 1, q => { for (const x of [-15, -5, 5]) { q.cel(`M${x} 0l10 0l0 -25l-10 0z`, '#d9482f', { x: -3, y: 0, lw: 3 }); q.path(`M${x + 1} -21l8 0`, null, 3, '#f2a08a'); } q.path('M-17 -11l34 0', null, 7).path('M-17 -11l34 0', null, 3.5, '#e8d3a0'); q.path('M0 -25Q4 -36 12 -32', null, 6).path('M0 -25Q4 -36 12 -32', null, 2.5, '#e8d3a0'); const f = 3 + 2 * Math.sin(P.step * 12.566) + 4 * P.angry; q.dot(13, -32, f + 2.5, '#ff8a2e', 2.2).dot(13, -32, f * 0.6, '#ffe27a', 0); }, 0.06 * Math.sin(P.step * 6.283));
      p.at(21, -26, 1, q => { q.path('M4 -12Q8 -27 19 -24M-3 -12Q-3 -27 7 -31', null, 6).path('M4 -12Q8 -27 19 -24M-3 -12Q-3 -27 7 -31', null, 2.2, '#b8543a'); q.ball(0, 0, 14.5, 13.5, '#c4623f'); if (v > 0) { eyes(q, 3, -2, 6, 0.8, P); const m = 3 + 5 * P.mouth; q.path(`M5 8Q${14 + m} 6 ${12 + m} 15M0 9Q${-4} 14 ${3 - m * 0.4} 18`, null, 5).path(`M5 8Q${14 + m} 6 ${12 + m} 15M0 9Q${-4} 14 ${3 - m * 0.4} 18`, null, 2, '#ffe0b0'); } else q.path('M-6 -4q6 4 12 0', null, 2.6, '#8d3a28'); q.mark('mouth', 14, 8).mark('tip', 16, 6); }, P.head);
      p.mark('top', -2, -68);
    } });

  const pick = (p, P) => { p.path('M0 16L0 -34', null, 8.5).path('M0 16L0 -34', null, 4, '#8a5630').cel('M-24 -24Q-14 -46 2 -44Q22 -44 30 -20Q14 -34 3 -33Q-12 -34 -24 -24Z', '#aab0c0', { x: -2, y: -3, lw: 3.6 }).path('M-4 -45l8 0l0 14l-8 0z', '#6d6a78', 3).mark('tip', 27, -26); };
  def('คนงานเหมืองผีทอง', { w: 40, h: 96, gait: 'step', melee: 'melee', die: 'fall', bits: G2, rest: { wr: 0.3 },
    draw: human({ legs: '#4c4452', arm: '#eccb62', hand: '#f4dc84', headH: 50, aw: 6.5,
      torso: tunic('#7a6a4a', '#4c4452', (p, v) => { if (v > 0) { p.path('M-11 -46L-9 -26M12 -46L11 -26', null, 5, G3); p.path('M-14 -20l5 7l5 -6l5 7l5 -6l6 5', null, 2.6); p.cel('M-6 -36l12 0l0 9l-12 0z', '#6b5a3c', { lw: 2.6 }); } else p.path('M-12 -46L10 -24M12 -46L-9 -24', null, 5, G3); }),
      head: (p, v, P) => { p.ball(0, -16, 19, 18, '#eccb62'); if (v > 0) { for (const x of [-1, 14]) p.ell(x, -16, 5.5, P.dead ? 2 : 6.5 + P.angry, '#5a3b1a', 0); if (!P.dead) for (const x of [-1, 14]) p.dot(x + 1, -15, 1.8 + P.angry, P.angry > 0.4 ? '#ff8a2e' : '#ffe9a5', 0); p.path('M5 -9l2 -4l2 4z', '#5a3b1a', 0); if (P.mouth > 0.2) p.ell(7, -2, 7, 2 + 5 * P.mouth, '#5a3b1a', 2.6); p.path('M0 -4l3.5 3.5l3.5 -3.5l3.5 3.5l3.5 -3.5', null, 2.5); }
        p.cel('M-24 -20Q-22 -43 0 -43Q22 -43 25 -21Q0 -14 -24 -20Z', '#d0893a').path('M0 -43L0 -36', null, 3); if (v > 0) { p.path('M4 -30l12 0', null, 9).dot(10, -31, 7.5, '#8d8a9a', 3).dot(11, -31, 4.4, '#fff0b0', 0); } else p.path('M-22 -24Q0 -17 23 -24', null, 3, dark('#d0893a')); },
      wpn: pick }) });

  def('งูหางกระดิ่งทอง', { w: 38, h: 64, gait: 'crawl', walk: 0.9, melee: 'spit', meleeColor: '#a6e04a', die: 'crumble', bits: '#d9a83a', moves: { poison_pool: 'breath' },
    draw(p, P, v) {
      const s = Math.sin(P.step * 6.283), rt = Math.sin(P.step * 12.566 * (1 + P.angry * 2)) * 4 * (0.4 + P.angry), X = 14 + P.lean * 40 + s * 3, Y = -46 + Math.abs(P.lean) * 12;
      p.limb(-22, -8, -38, -10, -34 + rt * 0.3, -30, 6, '#d9a83a'); p.at(-34 + rt * 0.3, -32, 1, q => { for (const y of [0, -7, -13]) q.ball(0, y, 6 + y * 0.14, 4.6, '#c9713a', 2.8); }, rt * 0.08);
      const diamond = (x, y, k) => p.path(`M${x - 8 * k} ${y}l${8 * k} ${-5 * k}l${8 * k} ${5 * k}l${-8 * k} ${5 * k}z`, G3, 0);
      p.ball(s * 2, -9, 32, 12.5, '#d9a83a'); for (const x of [-18, 0, 18]) diamond(x + s * 2, -6, 0.9); p.ball(2 - s * 2, -20, 23, 11, '#ecc35a'); for (const x of [-9, 9]) diamond(x + 2 - s * 2, -18, 0.8);
      p.limb(0, -24, 0 + X * 0.1 - 6, -42, X - 2, Y, 13, '#f2cf6b'); if (v > 0) p.limb(4, -26, 2 + X * 0.1, -40, X, Y + 3, 4, '#fff0c4');
      p.at(X + 2, Y - 2, 1, q => { q.cel('M-13 4Q-20 -12 0 -15Q16 -15 23 -3Q22 8 8 9Q-6 11 -13 4Z', '#f2cf6b'); diamond.call(null, 0, 0, 0); q.path('M-8 -8l7 -4l7 4l-7 4z', G3, 0); if (v > 0) { const m = P.mouth; if (m > 0.15) q.path(`M6 5L25 ${2 - 4 * m}L22 ${9 + 11 * m}Q10 ${12 + 8 * m} 4 9Z`, '#7a2538', 3).path(`M18 2l2 8l3 -8z`, '#fff', 2); else q.path('M22 4l11 2l5 -3M33 6l5 4', null, 2.6, '#c23a3a'); const y = -5; if (P.dead || P.hurt) q.path(`M7 ${y - 4}l8 8M15 ${y - 4}l-8 8`, null, 3); else q.ell(11, y, 4.6, 4.6, P.angry > 0.4 ? '#ffe27a' : '#fff', 2.4).ell(12, y, 1.4, 3.6, A.LINE, 0); if (P.angry > 0.4) q.path('M4 -13L17 -9', null, 3.4); } q.mark('mouth', 26, 3).mark('tip', 28, 3).mark('top', 0, -22); }, P.head * 0.7 + P.lean * 0.3);
    } });

  // โกเลมหิน ใช้ร่วมกับดัน 6   c = { a,b,c: 3 เฉด, crack, eye, vein }
  A.golem = c => human({ hip: 26, neck: [4, -84], sh: [42, -76], aw: 21, lw: 23, gap: 19, legs: c.b, boot: c.c, arm: c.b, armB: c.c, bend: 6, reach: 1.12, headH: 44, mx: 18, my: -10,
    torso: (p, v, P) => { p.cel('M-42 -24L-52 -78L-18 -96L32 -94L51 -72L41 -22L0 -14Z', c.a, { x: -9, y: -7 }).path('M-50 -78L-18 -95L31 -93L8 -76Z', c.lt, 0); if (v > 0) { p.path('M-26 -64l16 10l-7 15M20 -66l-8 16l16 12', null, c.vein ? 8 : 3.4, c.vein || c.c); if (c.vein) p.path('M-26 -64l16 10l-7 15M20 -66l-8 16l16 12', null, 3, '#ffe27a'); c.gem && p.at(4, -48, 1, q => q.cel('M0 -13L12 0L0 13L-12 0Z', c.gem, { lw: 3.4 })); } else { p.path('M-10 -78l6 18l-10 14l8 18M18 -70l-6 20', null, c.vein ? 8 : 3.4, c.vein || c.c); if (c.vein) p.path('M-10 -78l6 18l-10 14l8 18M18 -70l-6 20', null, 3, '#ffe27a'); } },
    head: (p, v, P) => { p.cel('M-22 0L-25 -24L-14 -36L14 -37L27 -23L23 1Q0 9 -22 0Z', c.a, { x: -5 }); p.path('M-24 -24L-14 -35L13 -36L4 -26Z', c.lt, 0); if (v > 0) { p.path('M-14 -19L24 -21L22 -11L-12 -10Z', '#33232e', 0); eyes(p, 7, -15, 9, 1, P, { glow: P.dead ? '#8d8a9a' : c.eye }); if (P.mouth > 0.2) p.path(`M-6 -4L18 -5L16 ${3 + 3 * P.mouth}L-4 ${3 + 3 * P.mouth}Z`, '#33232e', 0); } else p.path('M-8 -28l5 10l-6 10', null, 3.2, c.vein || c.c); },
    fist: (p, P, v) => { p.cel('M-17 -10L-6 -18L12 -16L19 -2L13 14L-8 16L-18 6Z', c.a, { x: -4 }).path('M-4 14L-3 4M6 14L6 4', null, 3); } });
  def('โกเลมทองคำ', { w: 62, h: 122, gait: 'heavy', walk: 1.1, idle: 2.2, melee: 'punch', die: 'crumble', bits: G2, rest: { hF: [6, 30], hB: [-5, 30] }, draw: A.golem({ a: G, b: '#c9962c', c: '#8f641f', lt: '#ffe27a', eye: '#fff3c4', gem: '#5fd0c4' }) });

  def('นางพญามดทอง', { w: 72, h: 118, gait: 'crawl', walk: 0.7, melee: 'spit', meleeColor: '#ffd34e', die: 'crumble', bits: '#e0a834', moves: { bomb: 'place' }, colors: { bomb: '#ff5a3c' },
    draw(p, P, v) {
      const pulse = 1 + 0.03 * Math.sin(P.step * 6.283) + 0.06 * P.mouth; antLegs(p, P, -8, 14, 40, '#a5482f');
      p.at(-42, -36, [pulse, pulse], q => { q.cel('M-44 6Q-46 -30 -2 -32Q34 -30 34 2Q30 28 -6 28Q-38 28 -44 6Z', '#e0a834', { x: -7, y: -7 }); for (const x of [-26, -8, 10]) q.path(`M${x} -28Q${x + 13} -2 ${x + 2} 26`, null, 5, '#a5672a'); q.dot(-28, -12, 4, '#ffe9a5', 0).dot(-12, -18, 3, '#ffe9a5', 0); });
      p.ball(6, -34, 20, 17, '#b8543a'); p.limb(10, -40, 16, -54, 26, -66, 15, '#c4623f');
      const arm = (e) => { const h = e > 0 ? P.hF : P.hB, x0 = 24 + e * 10, y0 = -52, x1 = x0 + h[0] * 1.1 + (e > 0 ? 6 : 2), y1 = y0 + h[1] * 0.9; p.limb(x0, y0, x0 + 8 * e, (y0 + y1) / 2 + 6, x1, y1, 5.5, e > 0 ? '#c4623f' : '#8d3a28'); p.ball(x1, y1, 5.5, 5.5, '#e08a5c', 3); if (e > 0) p.mark('hand', x1, y1); else p.mark('handB', x1, y1); return [x1, y1]; };
      if (v > 0) arm(-1); else arm(1);
      p.at(32, -76, 1, q => {
        q.path('M-4 -20Q-12 -42 -26 -44M8 -21Q8 -42 24 -48', null, 7).path('M-4 -20Q-12 -42 -26 -44M8 -21Q8 -42 24 -48', null, 2.8, '#c4623f');
        q.ball(0, 0, 25, 23, '#c4623f'); q.cel('M-21 -16L-25 -36L-12 -27L-2 -44L8 -27L22 -37L20 -15Q0 -24 -21 -16Z', '#ffd34e', { x: -3, lw: 3.6 }).dot(-1, -24, 3.6, '#d9304a', 2.2);
        if (v > 0) { eyes(q, 7, -3, 10, 1.15, P); q.path('M-6 -9l-5 -4M20 -9l6 -4', null, 2.6); const m = 4 + 8 * P.mouth; if (P.mouth > 0.2) q.ell(10, 13, 6, 3 + 5 * P.mouth, '#5a1f33', 3); q.path(`M4 14Q${-4 - m * 0.4} 20 ${3 - m * 0.3} 28M15 13Q${22 + m} 16 ${17 + m * 0.4} 26`, null, 7).path(`M4 14Q${-4 - m * 0.4} 20 ${3 - m * 0.3} 28M15 13Q${22 + m} 16 ${17 + m * 0.4} 26`, null, 3, '#ffe0b0'); q.dot(-10, 6, 4, '#e8866a', 0); } else q.path('M-12 2q12 8 24 0', null, 3, '#8d3a28');
        q.mark('mouth', 24, 14).mark('top', 0, -46);
      }, P.head + P.lean * 0.5);
      const e = v > 0 ? arm(1) : (arm(-1), null); if (e) p.mark('tip', e[0] + 4, e[1]); else p.mark('tip', 46 + P.hF[0], -52 + P.hF[1] * 0.9);
    } });

  const pistol = (p, P) => p.at(0, 0, 1.15, q => { q.cel('M-6 14L6 14L5 0L-5 0Z', '#8a5630', { x: -3, y: 0, lw: 3.4 }).cel('M-6 2L-6 -34L5 -34L5 2Z', '#aab3c8', { x: -4, y: 0, lw: 3.6 }).path('M-7 -8L8 -8L8 -18L-7 -18Z', '#7a8096', 3).path('M-3 -36l5 0', null, 5).mark('tip', 0, -38); });
  def('คางคกมือปืนทองคำ', { w: 66, h: 112, gait: 'heavy', walk: 0.8, idle: 2, melee: 'shoot', meleeColor: '#ffd34e', die: 'crumble', bits: G, rest: { hF: [10, 14], hB: [-8, 14], wr: 0.75 },
    draw: human({ hip: 24, neck: [2, -58], sh: [38, -50], aw: 13, lw: 16, gap: 24, legs: '#b8862c', boot: '#5b3a28', arm: '#dba93a', hand: '#f2cf6b', headH: 66, mx: 26, my: -6, reach: 1.1, offRot: 1,
      under: (p, v, P) => { const a = P.step * 6.283; for (const e of [-1, 1]) p.ball(e * 38, -16 - Math.max(0, Math.sin(a + e)) * 4 * P.stride, 17, 17, '#c9962c'); },
      torso: (p, v) => { p.cel('M-42 -12Q-52 -64 0 -66Q52 -64 42 -12Q0 4 -42 -12Z', '#dba93a', { x: -8, y: -6 }); if (v > 0) { p.cel('M-20 -12Q-26 -48 5 -48Q36 -48 32 -12Q6 -4 -20 -12Z', '#fbe7a8', { lw: 3 }).path('M-17 -30Q6 -24 31 -30M-18 -20Q6 -13 32 -20', null, 2.6, '#d9b866'); } else for (const [x, y, r] of [[-20, -44, 6], [6, -50, 5], [22, -36, 6], [-8, -28, 5]]) p.ball(x, y, r, r, '#c9962c', 3); p.path('M-43 -18Q0 -2 43 -18', null, 12).path('M-43 -18Q0 -2 43 -18', null, 6.5, '#5b3a28'); if (v > 0) { p.path('M-2 -15l14 0l0 11l-14 0z', '#ffe27a', 3); for (const x of [-32, -24, -16, 24, 32]) p.path(`M${x} ${-13 - Math.abs(x) * 0.05}l0 -7`, null, 5, '#ffe27a'); } },
      head: (p, v, P) => {
        p.cel('M-46 -4Q-50 -34 0 -36Q50 -34 46 -4Q0 18 -46 -4Z', G, { x: -7 }); for (const e of [-1, 1]) p.ball(e * 24, -36, 15, 14, G);
        if (v > 0) { const m = P.mouth; if (m > 0.15) { p.path(`M-32 -6Q6 ${2 - m * 4} 42 -8Q34 ${12 + 16 * m} 6 ${12 + 16 * m}Q-24 ${12 + 14 * m} -32 -6Z`, '#7a2538', 3.8); p.ell(8, 8 + 12 * m, 15, 6, '#e87a8a', 2.6); } else p.path('M-34 -6Q4 10 42 -8', null, 4); p.dot(2, -17, 2, A.LINE, 0).dot(12, -18, 2, A.LINE, 0); eyes(p, 4, -37, 24, 1.35, P, { c: '#fff6dc' }); }
        else p.path('M-26 -20Q0 -10 26 -20', null, 3, G3); p.at(0, -24, 1.12, q => A.cowboy('#5b3a4a', G)(q, v));
      }, wpn: pistol, off: pistol }) });
})(typeof self !== 'undefined' ? self : globalThis);
