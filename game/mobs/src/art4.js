// art4.js — ดัน 4 หมู่บ้านลอยน้ำในหมอก
(function (root) {
  const A = root.AldriaMobs, { def, human, tunic, robe, eyes, mouth, dark, lite } = A;

  def('แมงกะพรุนโคมแดง', { w: 30, h: 70, fly: 24, gait: 'float', walk: 1, melee: 'bite', die: 'burst', glow: '#ff7a5c', bits: '#ff9d8a',
    draw(p, P, v) {
      const a = P.step * 6.283; for (const [x, l, i] of [[-15, 26, 0], [-5, 30, 1], [6, 28, 2], [16, 24, 3]]) p.limb(x, -28, x - 6 * Math.sin(a + i) - P.lean * 20, -14, x + 7 * Math.sin(a + i * 1.3) - P.lean * 34 + P.mouth * 6, -28 + l, 3.4, '#ff9d8a');
      p.cel('M-26 -28Q-30 -64 0 -66Q30 -64 26 -28Q18 -20 13 -27Q7 -19 0 -26Q-7 -19 -13 -27Q-18 -20 -26 -28Z', '#e0483e', { in: q => q.ell(2, -40, 17, 16, '#ff7a5c', 0).ell(3, -40, 10, 10, '#ffb27a', 0) });
      p.path('M-14 -60Q-22 -44 -15 -28M14 -60Q22 -44 15 -28', null, 2.6, '#a52a30').path('M-11 -64l22 0l0 -7l-22 0z', '#3b2a35', 3).path('M0 -71l0 -6', null, 4); p.path('M-24 -29Q0 -19 24 -29', null, 3, '#ffd34e');
      if (v > 0) { eyes(p, 5, -44, 7, 0.85, P); mouth(p, 6, -33, 4, P.mouth); } p.mark('mouth', 20, -32).mark('tip', 24, -34).mark('top', 0, -80);
    } });

  const claw = (p) => { p.ball(0, 0, 6.5, 6.5, '#6fbf8a', 3); p.path('M4 -4l7 -4M6 0l8 0M4 4l7 4', null, 5.5).path('M4 -4l7 -4M6 0l8 0M4 4l7 4', null, 2.2, '#fff3d6'); };
  def('กัปปะหนองหมอก', { w: 38, h: 92, gait: 'step', melee: 'punch', die: 'fall', bits: '#6fbf8a',
    draw: human({ legs: '#4f8f6a', boot: '#e0a93c', arm: '#5fa87a', headH: 46, fist: claw, mx: 22,
      back: (p, v) => { if (v > 0) p.ball(-9, -30, 21, 22, '#7a6a3c'); else { p.ball(0, -30, 21, 22, '#7a6a3c').path('M0 -51L0 -9M-19 -38L19 -38M-19 -22L19 -22M-10 -48L-10 -11M10 -48L10 -11', null, 2.8, '#4d4226').dot(0, -30, 21.4, null, 4); } },
      torso: (p, v) => { p.cel('M-15 -46Q0 -50 15 -46L18 -17Q0 -9 -18 -17Z', '#4f8f6a'); if (v > 0) p.cel('M-9 -44Q3 -47 13 -44L14 -18Q2 -12 -9 -18Z', '#e6dbb8', { lw: 2.8 }).path('M-8 -35L13 -35M-8 -26L14 -26', null, 2.4, '#b8a878'); },
      head: (p, v, P) => { p.ball(0, -16, 20, 18, '#6fbf8a'); p.cel('M-24 -20Q-28 -31 -19 -36L-13 -29L-7 -38L0 -31L7 -38L13 -30L20 -37Q28 -30 24 -20Q12 -27 0 -26Q-14 -27 -24 -20Z', '#3b4a35', { lw: 3.2 }); p.ell(0, -35, 14, 5.5, '#e6dbb8', 3.2).ell(0, -36, 10, 3.4, '#8fdcf0', 0);
        if (v > 0) { eyes(p, 5, -18, 8, 0.9, P); const m = P.mouth * 8; p.cel('M-3 -11Q14 -17 27 -9Q14 -3 -3 -7Z', '#f0b93c', { x: -2, lw: 3.2 }); if (m > 1.5) p.path(`M-1 -6Q12 ${-2 + m * 0.4} 24 ${-7 + m}Q10 ${m} -1 -6Z`, '#d98a2a', 3); } } }) });

  def('ภูตหมอกเงา', { w: 32, h: 80, fly: 16, gait: 'float', walk: 1.1, melee: 'spit', meleeColor: '#b5c5ff', die: 'fade', alpha: 0.92, bits: '#6f7fa8',
    draw(p, P, v) {
      const a = P.step * 6.283, w = i => Math.sin(a + i) * 4; const arm = (e, h) => p.limb(e * 18, -40, e * 26, -32 + h[1] * 0.3, e * 18 + h[0] * 0.95, -40 + h[1] * 0.8, 8, '#5d6c96');
      if (v > 0) arm(-1, P.hB); else arm(1, P.hF);
      p.cel(`M-25 -34Q-28 -70 2 -71Q30 -70 25 -34Q29 -14 ${16 + w(0)} -2Q${12} -14 7 -16Q5 -4 ${-4 + w(1)} 3Q-6 -12 -11 -16Q-18 -6 ${-29 + w(2)} -6Q-20 -18 -25 -34Z`, '#6f7fa8', { dark: '#4a5680' }); p.path('M-15 -55Q-9 -63 1 -63', null, 5, '#b5c5e6');
      if (v > 0) { eyes(p, 7, -46, 8, 1.2, P, { glow: P.angry > 0.4 ? '#ffb0d0' : '#e6f7ff' }); p.ell(8, -31, 5 + P.mouth * 2, 6 + P.mouth * 6, '#2f3760', 0); arm(1, P.hF); } else arm(-1, P.hB);
      p.mark('mouth', 16, -30).mark('tip', 18 + P.hF[0] * 0.95, -40 + P.hF[1] * 0.8).mark('top', 0, -76);
    } });

  const fan = (p, P) => { p.cel('M0 6L-27 -20Q-16 -38 0 -39Q16 -38 27 -20Z', '#f7d9e0', { x: -3, lw: 3.6 }).path('M0 6L-14 -33M0 6L0 -38M0 6L14 -33', null, 2.4, '#b8395a').path('M-25 -21Q0 -34 25 -21', null, 4, '#e0669a').dot(0, 4, 3.4, '#f2c14e', 2.4).mark('tip', 0, -38); };
  const foxMask = (p, P, s) => p.at(6, -16, s || 1, q => { q.cel('M-16 -10L-19 -30L-6 -20L7 -20L20 -30L17 -10Q15 8 1 15Q-13 8 -16 -10Z', '#fff6ea', { x: -4, lw: 3.6 }).path('M-15 -24l3 8M17 -24l-3 8', null, 4, '#e0669a'); if (P.dead || P.hurt) q.path('M-11 -8l8 7M-3 -8l-8 7M5 -8l8 7M13 -8l-8 7', null, 3); else if (P.angry > 0.4) q.path('M-12 -9L-2 -4L-10 -2ZM14 -9L4 -4L12 -2Z', '#ffb23c', 2.6); else q.path('M-11 -5q5 -5 9 0M4 -5q5 -5 9 0', null, 3.2, '#c23a3a'); q.path('M-13 2l6 2M15 2l-6 2', null, 2.6, '#c23a3a').dot(1, 6, 2.6, A.LINE, 0); });
  def('เกอิชาหน้ากากจิ้งจอก', { w: 42, h: 116, gait: 'step', walk: 0.8, melee: 'spit', meleeColor: '#ffb0d0', die: 'fall', bits: '#e0669a', rest: { hF: [9, 8], wr: 0.3, hB: [2, 15] },
    draw: human({ robe: true, neck: [0, -47], arm: '#b8395a', hand: '#fff6ea', aw: 11, headH: 58,
      back: (p, v) => { if (v < 0) p.cel('M-15 -40L15 -40L18 -22L-18 -22Z', '#f2c14e', { lw: 3.4 }).cel('M-22 -36Q0 -26 22 -36L20 -26Q0 -18 -20 -26Z', '#7a4a9a', { lw: 3 }); },
      torso: robe('#b8395a', '#f2c14e', (p, v) => { if (v > 0) { p.path('M-13 -47L3 -30L15 -47', null, 6, '#fff6ea'); p.path('M-19 -30Q0 -22 19 -30', null, 13).path('M-19 -30Q0 -22 19 -30', null, 8, '#f2c14e').path('M-18 -29Q0 -22 18 -29', null, 2.4, '#7a4a9a'); } for (const [x, y] of [[-14, -14], [8, -10], [17, -17]]) { for (let i = 0; i < 5; i++) p.dot(x + Math.cos(i * 1.257) * 3.4, y + Math.sin(i * 1.257) * 3.4, 2.3, '#f7d9e0', 0); p.dot(x, y, 1.6, '#f2c14e', 0); } }),
      head: (p, v, P) => { p.ball(-3, -38, 14, 12, '#2c2235').ball(-1, -18, 23, 21, '#2c2235'); p.ball(-18, -14, 7, 10, '#2c2235', 3.4); if (v > 0) { p.ball(18, -14, 6, 9, '#2c2235', 3.4); foxMask(p, P); } else p.path('M-12 -24Q0 -16 12 -24', null, 3, '#54456a'); p.path('M-18 -34L16 -48', null, 7).path('M-18 -34L16 -48', null, 3, '#f2c14e').dot(17, -48, 4, '#e0483e', 2.6); p.path('M-17 -35l-4 12', null, 4, '#e0669a'); }, wpn: fan }) });

  // หมวกเกราะซามูไร ใช้ร่วมกับดัน 6
  A.kabuto = (c, horn) => (p, v) => { p.cel('M-25 -16Q-26 -43 0 -44Q26 -43 25 -16L31 -5L19 -10Q0 -19 -19 -10L-31 -5Z', c).path('M0 -44L0 -20M-13 -42L-15 -16M13 -42L15 -16', null, 2.6, dark(c)); if (v > 0) p.cel('M-5 -30Q-26 -38 -27 -60Q-13 -45 -1 -44Q12 -45 27 -60Q26 -38 7 -30Q1 -26 -5 -30Z', horn, { x: -2, lw: 3.4 }); else p.path('M-24 -13Q0 -22 24 -13', null, 4, horn); };
  A.armour = (c, trim, sash) => (p, v) => { p.cel('M-17 -46Q0 -50 17 -46L21 -17Q0 -9 -21 -17Z', c); p.path('M-17 -37Q0 -31 17 -37M-18 -28Q0 -22 18 -28', null, 3, trim); p.cel('M-21 -20L-23 -5L-9 -7L-7 -14ZM21 -20L23 -5L9 -7L7 -14ZM-7 -15L-8 -4L8 -4L7 -15Z', dark(c, 0.15), { lw: 3.2 }); if (sash) p.path('M-20 -19Q0 -10 20 -19', null, 4.5, sash); for (const e of [-1, 1]) p.cel(`M${e * 11} -48L${e * 28} -42L${e * 27} -27L${e * 13} -31Z`, c, { lw: 3.4 }).path(`M${e * 13} -39L${e * 27} -35`, null, 2.6, trim); };
  const yari = (p, P) => { p.path('M0 46L0 -62', null, 9).path('M0 46L0 -62', null, 4.2, '#6b4a35').path('M-6 -60L6 -60', null, 8).cel('M-8 -60L0 -102L8 -60Z', '#dfe9f0', { x: -4, y: 0, lw: 3.6 }).path('M-4 -48q-13 10 -5 24M4 -46q11 13 3 24', null, 7).path('M-4 -48q-13 10 -5 24M4 -46q11 13 3 24', null, 3.4, '#5d8a4a').mark('tip', 0, -96); };
  def('มาเอดะ ทวนแห่งบึงลึก', { w: 50, h: 132, gait: 'step', melee: 'thrust', meleeColor: '#8fe6dc', die: 'fall', bits: '#7fd0c9', rest: { hF: [9, 10], wr: 0.1 }, colors: { charge: '#7fd0c9' },
    draw: human({ neck: [0, -50], sh: [18, -43], legs: '#28404a', arm: '#4a8390', hand: '#8fb5b0', aw: 8.5, lw: 10, headH: 62, itemUnder: true, torso: A.armour('#33606e', '#7fd0c9', '#8a5a3c'),
      back: (p, v, P) => { const s = 4 * Math.sin(P.step * 6.283); if (v < 0) p.path(`M-12 -44Q-16 -26 ${-10 + s} -8M4 -44Q8 -24 ${2 + s} -4M14 -40Q18 -26 ${14 + s} -14`, null, 8).path(`M-12 -44Q-16 -26 ${-10 + s} -8M4 -44Q8 -24 ${2 + s} -4M14 -40Q18 -26 ${14 + s} -14`, null, 4, '#5d8a4a'); },
      head: (p, v, P) => { p.ball(0, -15, 18, 17, '#8fb5b0'); if (v > 0) { eyes(p, 7, -13, 7, 1, P, { glow: P.angry > 0.4 ? '#ffe27a' : '#d7fff4' }); p.cel('M-7 -5Q7 4 18 -6L15 6Q5 10 -5 5Z', '#274a57', { lw: 3 }).path('M0 1l3 3l3 -3l3 3l3 -3', null, 2.2, '#dfe9f0'); } A.kabuto('#274a57', '#7fd0c9')(p, v); p.path('M16 -34q14 2 12 16', null, 7).path('M16 -34q14 2 12 16', null, 3.4, '#5d8a4a'); }, wpn: yari }) });

  // บอส: จิ้งจอกนักร้อง หาง 7 เส้น กางออกตอนร้อง (P.open)
  def('จิ้งจอกนักร้องในหมอก', { w: 62, h: 122, gait: 'step', walk: 0.9, idle: 2.4, melee: 'spit', meleeColor: '#ff9dc4', die: 'fade', bits: '#f0e3ee', rest: { hF: [14, 6], hB: [-6, 16], wr: 0.1 },
    draw: human({ robe: true, neck: [0, -55], sh: [19, -50], arm: '#7a4a9a', hand: '#fff6fb', aw: 13, headH: 62, mx: 18, my: -10,
      back: (p, v, P) => { const n = 7, sp = 0.24 + 0.1 * P.open, a = P.step * 6.283; p.at(v > 0 ? -8 : 0, -18, 1, q => { for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2, far = Math.abs(k); q.at(0, 0, 0.86 + 0.05 * (3 - far), r => { r.cel('M-6 4Q-26 -30 -14 -66Q-10 -84 4 -92Q26 -52 9 4Z', '#f0e3ee', { x: -4, y: 0 }); r.path('M-13.5 -66Q-10 -84 4 -92Q17 -70 17 -50Q8 -60 1 -52Q-5 -62 -13.5 -66Z', '#e87a9a', 3.4); }, (v > 0 ? -0.32 : 0) + k * sp * 1.5 + 0.07 * Math.sin(a + i)); } }); },
      torso: (p, v, P) => { const s = 3 * Math.sin(P.step * 6.283) * P.stride; p.cel(`M-19 -56Q0 -60 19 -56Q27 -26 ${36 + s} -3Q${16 + s} 7 0 4Q${-16 + s} 7 ${-36 + s} -3Q-27 -26 -19 -56Z`, '#7a4a9a', { x: -7 }); p.path(`M${-33 + s} -9Q0 5 ${33 + s} -9`, null, 5.5, '#f2c14e'); if (v > 0) p.path('M-15 -56L4 -36L18 -56', null, 7, '#fff6fb'); p.path('M-24 -32Q0 -22 25 -32', null, 17).path('M-24 -32Q0 -22 25 -32', null, 11, '#f2c14e').path('M-24 -31Q0 -22 25 -31', null, 3, '#c23a5a'); if (v < 0) p.cel('M-17 -42L17 -42L14 -16L-14 -16Z', '#f2c14e', { lw: 3.4 }).path('M-15 -30L15 -30', null, 3, '#c23a5a'); for (const [x, y] of [[-18, -15], [12, -12], [25, -18]]) { for (let i = 0; i < 5; i++) p.dot(x + Math.cos(i * 1.257) * 4, y + Math.sin(i * 1.257) * 4, 2.6, '#f0c4dc', 0); } },
      head: (p, v, P) => {
        for (const e of [-1, 1]) p.cel(`M${e * 8} -30L${e * 26} -58L${e * 26} -20Z`, '#fff6fb', { x: -3, lw: 3.8 }).path(`M${e * 14} -32L${e * 23} -48L${e * 23} -26Z`, '#e87a9a', 0); p.ball(0, -17, 26, 22, '#fff6fb');
        if (v > 0) { p.cel('M-26 -16Q-26 -42 0 -42Q26 -42 27 -16Q18 -32 4 -31Q-14 -32 -26 -16Z', '#5a3a72', { lw: 3.4 }); if (P.dead || P.hurt) eyes(p, 8, -17, 10, 1, P); else if (P.angry > 0.4) { p.path('M-8 -20L5 -14L-6 -11ZM24 -20L11 -14L22 -11Z', '#ff6a9a', 3); } else p.path('M-7 -15q6 -7 12 0M11 -15q6 -7 12 0', null, 3.6, '#c23a5a'); p.path('M-6 -9l-5 -1M23 -9l5 -1', null, 3, '#e87a9a').dot(9, -9, 2.6, A.LINE, 0); mouth(p, 9, -4, 4.5, P.mouth, { c: '#8a2444' }); }
        else p.cel('M-26 -16Q-26 -42 0 -42Q26 -42 26 -16Q20 4 0 6Q-20 4 -26 -16Z', '#5a3a72'); p.path('M-24 -34l16 -8', null, 7).path('M-24 -34l16 -8', null, 3.4, '#ffd34e').dot(-25, -33, 5, '#e0483e', 3);
      },
      wpn: (p, P) => { p.path('M0 12L0 -8', null, 9).path('M0 12L0 -8', null, 4, '#5a3a72').dot(0, -20, 12, '#ffd34e', 3.8).dot(0, -20, 7, '#fff0b0', 2.4).path('M-8 -9l-2 9M8 -9l2 9', null, 3, '#e0483e').mark('tip', 0, -24); } }) });
})(typeof self !== 'undefined' ? self : globalThis);
