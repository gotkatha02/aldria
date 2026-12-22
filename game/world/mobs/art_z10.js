// art_z10.js — มอนโซน 10 ทุ่งดอกไม้วิญญาณ (งานวัดผีกลางคืน)   พื้นโซนมืดอมม่วง ทุกตัวจึงใช้สีสว่างเป็นก้อนใหญ่
(function (root) {
  const A = root.AldriaMobs, { def, human, eyes, dark, lite, mixHex, LINE } = A, TAU = Math.PI * 2, { sin, cos, max, min } = Math;
  // นาฬิกาของตัวที่วาดสด (เจ้าถิ่น): ของที่ขยับต้องไม่หยุดตอนง้าง   A.clock = ค่าคงที่ไว้ถ่ายภาพ
  const clock = () => A.clock === undefined ? performance.now() / 1000 : A.clock;
  const mad = P => P.hp < 0.5 || P.phase > 1;
  const SH = 'rgba(42,18,56,.24)';
  const cord = (p, d, c, w) => p.path(d, null, (w || 2.6) + 4.4).path(d, null, w || 2.6, c);
  const flower = (p, x, y, r, c, c2) => { if (p.halo) return; for (let i = 0; i < 5; i++) p.dot(x + cos(i * 1.257 - 1.57) * r, y + sin(i * 1.257 - 1.57) * r, r * 0.68, c, 0); p.dot(x, y, r * 0.55, c2 || '#ffd35c', 0); };

  // ------------------------------------------------------------ ลูกโป่งหน้ายิ้มค้าง: มุก = ลากกล่องป๊อปคอร์นไปด้วย ยิ้มไม่หุบจนกว่าจะใกล้แตก
  def('ลูกโป่งหน้ายิ้มค้าง', { w: 32, h: 76, fly: 30, gait: 'float', walk: 1.1, idle: 2, melee: 'bite', die: 'burst', bits: '#ff86c4', glow: '#ff86c4', shade: 0.7,
    draw(p, P, v) {
      const s = sin(P.step * TAU), c = cos(P.step * TAU), puff = P.angry, bx = -24 - 5 * P.stride, cry = P.angry > 0.4;
      cord(p, `M0 -5Q${12 + 5 * s} 6 ${-4 + 3 * c} 13Q${-20 - 3 * s} 20 ${bx + 1} 20`, '#fff3d6', 2.4);
      p.at(bx, 31, 1, q => {
        for (const [x, y] of [[-6, -14], [0, -17], [6, -14]]) q.dot(x, y, 4.6, '#fff3c0', 2.8);
        q.cel('M-9 -12L9 -12L7 2L-7 2Z', '#fff6ea', { x: -2, y: 0, lw: 3, in: r => r.path('M-6 -12L-2 -12L-2 2L-5 2ZM3 -12L7 -12L5 2L2 2Z', '#e0486a', 0) });
      }, 0.12 * s * P.stride - 0.14);
      p.path('M-6 0L0 -9L7 0Q0 3 -6 0Z', '#e05a9e', 3.2);
      const B = 'M0 -6C-19 -10 -31 -28 -30 -45C-28 -63 -13 -73 0 -73C13 -73 28 -63 30 -45C31 -28 19 -10 0 -6Z';
      p.cel(B, '#ff86c4', { in: q => {
        const k = v > 0 ? 5 : -5;
        q.path(`M0 -73C${k - 18} -60 ${k - 18} -22 0 -6L-40 -6L-40 -73Z`, v > 0 ? '#ff86c4' : '#6fd8ff', 0).path('M0 -73C-30 -62 -30 -24 0 -6L-40 0L-40 -80Z', v > 0 ? '#ffd35c' : '#ff86c4', 0);
        q.path(`M0 -73C${k + 20} -60 ${k + 20} -22 0 -6L40 -6L40 -73Z`, v > 0 ? '#6fd8ff' : '#ffd35c', 0);
        q.path(`M0 -73C${k - 21} -60 ${k - 21} -22 0 -6C${k + 23} -22 ${k + 23} -60 0 -73Z`, v > 0 ? '#fff3dc' : '#ff86c4', 2.4, '#b8487e');
        q.path('M34 -60Q30 -18 -10 -8L10 0L40 -10Z', SH, 0);
      } });
      p.path('M-21 -52Q-19 -62 -11 -66', null, 5, '#ffffff'); p.dot(-22, -43, 2.4, '#ffffff', 0);
      if (v > 0 && !p.halo) {
        const x = 6, y = -44;
        if (P.dead || P.hurt) eyes(p, x, y, 8, 1, P);
        else if (cry) {
          for (const e of [-1, 1]) { p.ell(x + e * 8.5, y, 6.4, 7.4, '#fff', 2.8).dot(x + e * 7.5, y + 2, 2.2, LINE, 0); p.path(`M${x + e * 4} ${y - 13}L${x + e * 14} ${y - 8}`, null, 3.6); p.path(`M${x + e * 11} ${y + 7}q${e * 4} ${8 + 6 * puff} ${e * 1} ${13 + 8 * puff}q${-e * 5} -2 ${-e * 4} -9z`, '#7ad8ff', 2.2, '#2f7fb8'); }
          p.path(`M${x - 8} ${y + 17}Q${x} ${y + 5} ${x + 8} ${y + 17}Q${x + 4} ${y + 21} ${x} ${y + 17.5}Q${x - 4} ${y + 21} ${x - 8} ${y + 17}Z`, '#5a1f4a', 3);
        } else {
          for (const e of [-1, 1]) p.ell(x + e * 7.5, y, 3.6, 5.8, LINE, 0).dot(x + e * 7.5 - 1.2, y - 2.4, 1.5, '#fff', 0).ell(x + e * 12, y + 8, 3.6, 2.4, '#ff9fc6', 0);
          p.path(`M${x - 11} ${y + 8}Q${x} ${y + 26} ${x + 11} ${y + 8}Q${x} ${y + 13} ${x - 11} ${y + 8}Z`, '#fff', 3).path(`M${x - 4} ${y + 11}l0 6M${x + 4} ${y + 11}l0 6`, null, 1.8);
        }
      }
      p.mark('mouth', 18, -30).mark('tip', 30, -42).mark('top', 0, P.style === 'bomb' ? -112 : -80);
    } });

  // ------------------------------------------------------------ ม้าหมุนไร้คนขี่: มุก = เสาอยู่กับที่ ตัวม้าเลื่อนขึ้นลงตามเสา
  def('ม้าหมุนไร้คนขี่', { w: 46, h: 94, fly: 12, gait: 'crawl', walk: 0.9, idle: 2.2, melee: 'bite', die: 'fall', bits: '#ffd35c', shade: 0.75,
    draw(p, P, v) {
      const a = P.step * TAU, st = P.stride, bob = -5 - (3 + 4 * min(1, st)) * sin(a), CR = '#fff2dc', TQ = '#4fd0c8', RD = '#e0486a', GD = '#ffcf4a', kick = st * sin(a) * 7;
      p.at(0, 0, 0.9, z => {
        // เสาเกลียวทอง
        p.path('M-5 13L-5 -106', null, 10.5).path('M-5 13L-5 -106', null, 6, GD); if (!p.halo) for (let y = 8; y > -106; y -= 9) p.path(`M-8 ${y}l6 -5`, null, 2.4, '#c98a2a');
        p.path('M-5 -101Q-24 -112 -30 -101L-22 -99L-28 -91Q-14 -88 -5 -93Z', RD, 3.4); p.ball(-5, -109, 6, 6, GD, 3.4);
        p.at(0, bob, 1, q => {
          const leg = (x0, y0, cx, cy, x1, y1, far) => { q.limb(x0, y0, cx, cy, x1, y1, 7.5, far ? dark(CR, 0.22) : CR); q.at(x1, y1, 1, h => h.path('M-5.5 -3L5.5 -3L6.5 5L-6.5 5Z', far ? dark(GD, 0.25) : GD, 3.2)); };
          const tail = () => q.cel(`M-31 -50Q-56 -58 -60 -36Q-62 -18 ${-50 - 3 * sin(a)} -8Q-51 -20 -44 -25Q-50 -34 -33 -40Z`, TQ, { x: -3, y: -3 }).path('M-40 -46Q-52 -46 -53 -30', null, 2.6, '#2f9c9a');
          if (v > 0) tail();
          leg(-16, -30, -22 - kick, -18, -10 - kick, -6, 1); leg(22, -34, 44 + kick, -42, 45 + kick, -24, 1);
          leg(-24, -32, -40 + kick, -20, -33 + kick, -4, 0); leg(17, -30, 36 - kick, -26, 30 - kick, -9, 0);
          q.cel('M-35 -42Q-36 -60 -15 -57Q6 -52 20 -60Q37 -58 34 -38Q30 -23 10 -24Q-4 -19 -20 -24Q-33 -27 -35 -42Z', CR);
          flower(q, -26, -40, 4, '#ff86c4'); flower(q, 24, -40, 4, '#7ad8ff');
          q.cel('M-18 -60Q-4 -50 13 -59L16 -37Q12 -31 8 -36Q3 -29 -2 -35Q-7 -29 -12 -35Q-16 -31 -20 -37Z', RD, { lw: 3.6 }); if (!q.halo) q.path('M-18 -43Q-2 -35 15 -44', null, 3, GD); q.cel('M-19 -62Q-4 -54 14 -61Q12 -68 4 -65Q-5 -62 -11 -67Q-19 -69 -19 -62Z', '#8a4fc0', { lw: 3.2 });
          // คอ หัว
          q.at(20, -52, 1, n => {
            n.cel('M-10 8Q-6 -14 2 -34L22 -30Q18 -8 16 12Q2 18 -10 8Z', CR, { x: -4 });
            const mane = () => n.cel('M6 -44Q-8 -42 -8 -30Q-16 -26 -11 -16Q-19 -10 -13 -1Q-18 6 -8 11Q-1 4 -1 -8Q2 -20 8 -30Z', TQ, { x: -3, y: -3, lw: 3.6 }).path('M-5 -29Q0 -28 3 -31M-8 -14Q-3 -13 0 -17', null, 2.4, '#2f9c9a');
            if (v > 0) mane();
            n.at(9, -34, 1, h => {
              const m = P.mouth * 7;
              h.path('M-5 -14L-3 -28L5 -17ZM5 -16L11 -28L14 -14Z', CR, 3.4);
              if (m > 1.2) h.path(`M8 8L${27} ${13 + m}Q22 ${20 + m} 10 14Z`, '#d9c4a8', 3.4).path(`M13 9L28 9L26 ${10 + m}L14 ${10 + m * 0.6}Z`, '#5a1f4a', 0);
              h.cel('M-12 8Q-17 -12 -3 -17Q12 -20 17 -7L31 4Q36 12 28 15Q18 17 9 11Q0 14 -12 8Z', CR, { x: -4, y: -4 });
              h.path('M-1 -17Q2 -2 -4 10M15 -9Q14 4 8 11', null, 6.2).path('M-1 -17Q2 -2 -4 10M15 -9Q14 4 8 11', null, 3, RD);
              if (v > 0) {
                if (P.dead || P.hurt) h.path('M3 -10l8 9M11 -10l-8 9', null, 3.2);
                else { const g = P.angry > 0.4; h.ell(7, -5, 6.4, 7.4 + P.angry, '#2b2048', 2.6).ell(8, -5, 3.4, (P.eye < 0.5 ? 1.2 : 4.8), g ? '#ff6aa8' : '#8ff0ff', 0).ell(8, -6, 1.5, P.eye < 0.5 ? 0 : 2, '#fff', 0); if (g) h.path('M-3 -15L15 -9', null, 4); }
                h.dot(28, 8, 1.8, LINE, 0); if (!h.halo && m <= 1.2) h.path('M14 11.5Q22 14 30 11', null, 2.4); h.dot(-6, -3, 4, GD, 2.6);
              }
              flower(h, 2, -18, 4.6, v > 0 ? '#ff86c4' : '#ffd35c', '#fff');
              h.mark('mouth', 34, 9).mark('tip', 38, 8);
            }, P.head * 0.8);
            if (v < 0) { mane(); }
          }, P.lean * 0.5);
          if (v < 0) tail();
        });
        p.mark('top', 18, -112);
      });
    } });

  // ------------------------------------------------------------ ตุ๊กตาชิงรางวัล: มุก = ป้ายหมายเลข 1 แต่เย็บปะทั้งตัว นุ่นทะลัก
  const FUR = '#eeb06a', FUR2 = '#fff0d0';
  const stitch = (p, d, c) => { if (!p.halo) p.path(d, null, 2.3, c || '#8a4a3a'); };
  const button = (p, x, y, r, c, P) => { p.dot(x, y, r, c, 2.8); if (p.halo) return; const k = r * 0.3; for (const [i, j] of [[-k, -k], [k, -k], [-k, k], [k, k]]) p.dot(x + i, y + j, r * 0.15, LINE, 0); p.path(`M${x - k} ${y - k}L${x + k} ${y + k}M${x + k} ${y - k}L${x - k} ${y + k}`, null, 1.5); if (P.angry > 0.4) p.dot(x, y, r + 2.6, null, 2.6, '#e8b0ff'); };
  const needle = (p, P) => { cord(p, `M0 17Q-6 28 -14 20Q-20 12 -26 20Q-30 27 -36 20`, '#ff86c4', 2.4); p.path('M0 -48L5.5 -22L4 16Q0 24 -4 16L-5.5 -22Z', '#e6ecfa', 3.4).path('M-1 -36L-1.5 -8', null, 2.4, '#ffffff').ell(0, 13, 1.3, 4, LINE, 0).mark('tip', 0, -50); };
  def('ตุ๊กตาชิงรางวัล', { w: 38, h: 88, gait: 'hop', walk: 0.7, melee: 'spit', meleeColor: '#ff86c4', die: 'crumble', bits: '#fffaf0', rest: { hF: [11, 10], wr: 0.35 },
    draw: human({ hip: 17, neck: [0, -40], sh: [15, -36], aw: 10.5, lw: 12.5, gap: 10, legs: FUR, arm: FUR, armB: '#d98a4e', headH: 50, mx: 18, my: -8,
      foot: q => q.ball(3, 1, 9.5, 6.5, FUR).ell(6, 1.5, 4, 3, '#ff9fb8', 0),
      under: (p, v) => { if (v < 0) return; for (const [x, y, r] of [[-20, -15, 5], [-26, -11, 4.4], [-24, -18, 4]]) p.dot(x, y, r, '#ffffff', 2.8); },
      torso: (p, v, P) => {
        p.cel('M-16 -42Q0 -47 16 -42Q26 -26 21 -13Q0 -4 -21 -13Q-26 -26 -16 -42Z', FUR);
        if (v > 0) { p.ell(3, -23, 13, 12.5, FUR2, 0); p.path('M-20 -30L-9 -33L-7 -20L-19 -17Z', '#7ad8d0', 2.6); stitch(p, 'M-21 -27l4 0M-21 -21l4 0M-15 -34l1 4M-10 -28l5 0M-9 -22l5 0', LINE); }
        else { p.ball(-2, -14, 6, 5.5, FUR2, 3); p.path('M4 -38L16 -36L14 -22L3 -24Z', '#c98af0', 2.6); stitch(p, 'M7 -40l0 5M12 -39l0 5M1 -32l5 0M12 -30l5 0M6 -26l0 5M-12 -38l0 14M-15 -35l6 0M-15 -30l6 0M-15 -25l6 0', LINE); }
        // ป้ายรางวัล
        if (v > 0) p.at(12, -38, 1, q => { q.path('M-3 -2L4 7', null, 2.8).cel('M-4 5L4 0L17 7L16 25L-3 24Z', '#fff6ea', { x: -2, y: -2, lw: 3 }).dot(4, 6, 1.6, LINE, 0).path('M4 13L8 10L8 21M4 21L12 21', null, 3, '#d9364a'); }, 0.12 * sin(P.step * TAU) - P.lean * 0.6);
      },
      head: (p, v, P) => {
        p.ball(-18, -33, 9, 9, FUR).ball(18, -33, 9, 9, v > 0 ? '#c98af0' : FUR); if (v > 0) p.ell(-17, -32, 4.6, 4.6, '#ff9fb8', 0);
        p.ball(0, -17, 25, 21.5, FUR);
        if (v > 0) {
          p.ell(10, -8, 11, 8.5, FUR2, 0).ell(13, -13, 4, 2.8, '#7a2f4a', 0); stitch(p, 'M2 -38L1 -28M-2 -35l6 0M-2 -31l6 0');
          if (P.mouth > 0.2) { p.ell(12, -4, 6.5, 2 + 6 * P.mouth, '#5a1f4a', 2.8); if (!p.halo) p.path(`M8 ${-7 - P.mouth * 3}l0 ${4 + 9 * P.mouth}M12 ${-7 - P.mouth * 3}l0 ${5 + 10 * P.mouth}M16 ${-7 - P.mouth * 3}l0 ${4 + 9 * P.mouth}`, null, 1.8, '#ff86c4'); } else stitch(p, 'M4 -5L20 -5M7 -8l0 6M12 -8l0 6M17 -8l0 6', LINE);
          if (P.dead || P.hurt) eyes(p, 5, -20, 10, 1.1, P); else { button(p, -5, -20, 8.2 + P.angry, '#e0486a', P); button(p, 17, -21, 5 + P.angry, '#5fa8f0', P); if (P.angry > 0.4) p.path('M-14 -32L3 -27M11 -28L24 -32', null, 4); }
          p.ell(-13, -9, 4, 2.6, '#ff9fb8', 0);
        } else stitch(p, 'M0 -36L0 -4M-4 -31l8 0M-4 -24l8 0M-4 -17l8 0M-4 -10l8 0');
      },
      wpn: needle }) });

  // ------------------------------------------------------------ ตัวตลกเงาสองหน้า: มุก = เงาโบกมือเองคนละจังหวะกับตัว
  const LI = '#c39af5', DK = '#3b2a63', BONE = '#fff3e4', GOLD = '#ffcf4a';
  const card = (p, r, suit) => p.at(0, 0, 1, q => { q.path('M-8 -36Q-8 -39 -5 -39L5 -39Q8 -39 8 -36L8 -14Q8 -11 5 -11L-5 -11Q-8 -11 -8 -14Z', '#fffaf0', 3.2); if (suit === 1) q.path('M0 -33L5 -26L0 -19L-5 -26Z', '#e0486a', 0); else if (suit === 2) q.path('M0 -33Q9 -24 3 -21Q1 -21 2 -17L-2 -17Q-1 -21 -3 -21Q-9 -24 0 -33Z', DK, 0); else q.path('M-4 -34l8 0M-4 -30l8 0', null, 2, LI); }, r);
  const cards = (p, P) => { const s = 0.26 + 0.14 * P.angry; card(p, -1.5 * s, 0); card(p, -0.5 * s, 2); card(p, 0.5 * s, 0); card(p, 1.5 * s, 1); p.mark('tip', 6, -42); };
  def('ตัวตลกเงาสองหน้า', { w: 40, h: 138, gait: 'step', walk: 0.85, idle: 2, melee: 'melee', meleeColor: '#fff3e4', die: 'fade', bits: LI, shade: 0.55, colors: { fan: '#ff9fc6' }, rest: { hF: [15, 27], hB: [-12, 10], wr: 0.75 },
    draw: human({ hip: 40, neck: [0, -86], sh: [14, -80], aw: 7.5, lw: 8.5, gap: 9, bend: 11, reach: 1.15, legs: LI, arm: LI, armB: '#6a4aa8', hand: BONE, headH: 58, mx: 14, my: -8,
      foot: (q) => q.cel('M-7 -6L5 -7Q12 -3 18 -4Q22 -9 18 -13Q26 -12 24 -3Q22 4 10 4L-7 4Z', '#e0486a', { x: -2, y: -2, lw: 3.4 }).dot(18, -14, 3, GOLD, 2.4),
      under: (p, v, P) => {
        if (p.halo) return; const g = p.g, a = P.step * TAU + 2.1, w = sin(a * 2), up = P.angry > 0.4 || P.stride > 0 ? -1 : 0; g.save(); g.translate(3, 0); g.transform(1, 0.05, -0.62, -0.4, 0, 0);
        const h1 = up ? `M10 -78L40 -${112 + 6 * w}L46 -${106 + 6 * w}L14 -64Z` : `M10 -78L34 -92L${34 + 9 * w} -122L${42 + 9 * w} -121L44 -88L14 -66Z`, h2 = up ? `M-10 -78L-40 -${112 - 6 * w}L-46 -${106 - 6 * w}L-14 -64Z` : 'M-10 -78L-32 -58L-14 -46L-10 -52L-22 -58L-8 -68Z';
        p.path(`M-12 0L-6 -40L-18 -40L-10 -84L-18 -100Q-20 -118 -34 -${116 + 3 * w}Q-22 -138 0 -124Q22 -138 34 -${116 - 3 * w}Q20 -118 18 -100L10 -84L18 -40L6 -40L12 0L2 0L0 -34L-2 0Z${h1}${h2}`, 'rgba(24,10,44,.62)', 0);
        p.path('M-9 -106L-2 -103L-9 -100ZM9 -106L2 -103L9 -100Z', '#ff6aa8', 0).path('M-8 -95Q0 -88 8 -95', null, 2.6, '#ff6aa8'); g.restore();
      },
      torso: (p, v, P) => {
        const dia = (x, y, c) => `M${x} ${y - 9}L${x + 5.6} ${y}L${x} ${y + 9}L${x - 5.6} ${y}Z`;
        p.cel('M-15 -85Q0 -89 15 -85L12 -60L19 -38Q0 -30 -19 -38L-12 -60Z', LI, { in: q => { for (const [x, y] of [[-14, -74], [0, -74], [14, -74], [-7, -63], [7, -63], [-14, -52], [0, -52], [14, -52], [-7, -41], [7, -41], [-21, -41], [21, -41]]) q.path(dia(x, y), DK, 0); } });
        p.path('M-20 -40L-24 -24L-13 -33L-8 -20L0 -32L8 -20L13 -33L24 -24L20 -40Q0 -30 -20 -40Z', DK, 3.6); for (const x of [-24, -8, 8, 24]) p.dot(x, x % 3 ? -21 : -23, 3.2, GOLD, 2.4);
        p.path('M-19 -39Q0 -29 19 -39', null, 7).path('M-19 -39Q0 -29 19 -39', null, 3.2, GOLD);
        if (v > 0) for (const y of [-72, -58]) p.dot(2, y, 3.4, '#e0486a', 2.4);
        const r = []; for (let i = 0; i < 7; i++) r.push([-24 + i * 8, -84 + 5 * sin((i / 6) * Math.PI)]); for (const [x, y] of r) p.ball(x, y, 6.5, 6, BONE, 3);
      },
      head: (p, v, P) => {
        const w = sin(P.step * TAU) * 3 + P.lean * -14, horn = (e, c) => { p.cel(`M${e * 2} -34Q${e * 20} -56 ${e * 36} ${-40 + w * e}Q${e * 40} -30 ${e * 34} -24Q${e * 30} -34 ${e * 21} -18Q${e * 10} -24 ${e * -2} -24Z`, c, { x: -3, y: -3, lw: 3.6 }).ball(e * 34, -21 + w * 0.4 * e, 4.6, 4.6, GOLD, 2.8); };
        p.cel(`M-11 -30Q-9 -58 ${2 + w} -60Q12 -52 12 -30Z`, '#e0486a', { x: -3, lw: 3.6 }).ball(3 + w, -61, 4.8, 4.8, GOLD, 2.8);
        p.ball(0, -17, 19, 20, v > 0 ? BONE : DK);
        if (v > 0) {
          if (!p.halo) { const g = p.g; g.save(); g.beginPath(); g.ellipse(0, -17, 17.6, 18.6, 0, 0, 7); g.clip(); p.path('M5 -40Q1 -28 5 -18Q9 -8 4 6L30 6L30 -40Z', '#6a3fae', 0); g.restore(); }
          p.path('M5 -36Q1 -28 5 -18Q9 -8 4 1', null, 2.6);
          if (P.dead || P.hurt) p.path('M-9 -23l7 7M-2 -23l-7 7', null, 3).path('M9 -23l6 7M15 -23l-6 7', null, 3, '#fff');
          else if (P.angry > 0.4) p.path('M-11 -24L0 -18L-9 -14Z', '#ff3f7a', 2.4).path('M17 -24L7 -18L15 -14Z', '#ffe27a', 2.4);
          else p.path('M-10 -17Q-5 -25 1 -18', null, 3.4).path('M8 -20Q12 -15 16 -20', null, 3.2, '#fff');
          if (!p.halo) { p.path('M10 -14Q7 -8 10 -6Q14 -8 11 -14Z', '#7ad8ff', 0); p.ell(-8, -10, 3.4, 2.3, '#ff9fb8', 0); const m = P.mouth * 4; p.path(`M-9 -7Q-4 ${1 + m} 4 ${-2 + m * 0.4}Q-2 ${-4} -9 -7Z`, '#d9364a', 2.4).path(`M6 0Q10 ${-7 - m * 0.3} 15 -1`, null, 3, '#fff'); }
          p.dot(4, -11, 3.8, '#e0486a', 2.6);
        }
        horn(-1, LI); horn(1, DK); p.path('M-19 -24Q0 -36 19 -24', null, 7.4).path('M-19 -24Q0 -36 19 -24', null, 3.4, GOLD);
      },
      wpn: cards }) });

  // ------------------------------------------------------------ เจ้าของงานวัดเที่ยงคืน (เจ้าถิ่น): เสื้อคลุมคือเต็นท์ มีผีแอบดูในประตู  เลือดต่ำแล้วเต็นท์อ้าปาก เทียนลุกฟ้า
  const RED = '#d9384e', CREAM = '#fff0d8', SKIN = '#ffd2ae', HAT = '#7a48b8';
  const candle = (p, x, y, t, i, hot) => { const h = (hot ? 17 : 11) + 2.4 * sin(t * 11 + i * 2.3), c = hot ? '#6fd8ff' : '#ffb03a'; p.path(`M${x - 3.4} ${y}l0 -10l6.8 0l0 10z`, '#fffaf0', 3); p.path(`M${x} ${y - 9}Q${x - 6} ${y - 13} ${x + sin(t * 7 + i) * 2} ${y - 11 - h}Q${x + 6} ${y - 13} ${x} ${y - 9}Z`, c, 2.6); if (!p.halo) p.ell(x, y - 13, 1.8, 3, '#fff6c8', 0); };
  const whip = (p, P) => {
    const t = clock(), go = max(0, min(1, (P.wr - 0.9) / 0.6)) * P.angry, up = max(0, min(1, (0.3 - P.wr) / 0.8)) * P.angry, n = 11, pts = []; let x = 0, y = -15, th = -0.1 + (0.35 - P.wr) * up;
    p.path('M0 16L0 -16', null, 11).path('M0 16L0 -16', null, 6, '#8a4fc0').dot(0, 17, 4.4, GOLD, 3).path('M-4 -14L4 -14', null, 4, GOLD);
    for (let i = 0; i < n; i++) { th += (0.42 - 0.012 * i - 0.6 * up) * (1 - go) + 0.03 * go + 0.1 * sin(t * 4.2 - i * 0.8); x += sin(th) * 12.5; y -= cos(th) * 12.5; pts.push([x, y, th]); }
    for (let i = n - 1; i >= 0; i--) { const [a, b, r] = pts[i]; p.at(a, b, 1, q => { q.path('M-6 -7L6 -7L6 7L-6 7Z', i % 2 ? '#ffd35c' : '#fffaf0', 3); if (!q.halo) q.path('M-3 -2.5L3 -2.5M-3 2L3 2', null, 2, i % 2 ? '#c9782a' : RED); }, r); }
    const e = pts[P.style === 'curse' ? 3 : n - 1]; p.mark('tip', e[0], e[1]);
  };
  def('เจ้าของงานวัดเที่ยงคืน', { w: 58, h: 154, fly: 6, gait: 'float', walk: 1.4, idle: 2.4, melee: 'melee', meleeColor: '#ffd35c', die: 'fade', bits: '#cfd0ff', glow: '#ffb03a', shade: 0.95, colors: { summon: '#ffd35c', whirl: '#ff9fc6' }, rest: { hF: [16, 4], hB: [-10, 10], wr: 0.35 },
    draw: human({ robe: true, hip: 24, neck: [3, -78], sh: [33, -66], aw: 14, bend: 9, reach: 1.15, arm: '#b52a44', armB: '#8a2040', hand: '#fffaf0', headH: 90, mx: 22, my: -8,
      under: (p, v, P) => {
        const t = clock() * 2.2, w = i => sin(t + i * 1.7) * 4; p.cel(`M-42 -26Q-56 -8 ${-44 + w(0)} 2Q-34 -4 ${-30 + w(1)} 5Q-20 14 -10 4Q2 12 ${10 + w(2)} 5Q22 14 30 3Q40 6 ${50 + w(3)} -2Q54 -12 42 -26Z`, '#cfd0ff', { dark: '#9a9ae0', x: -4, y: -5 });
        if (p.halo) return; for (let i = 0; i < 3; i++) { const x = -26 + i * 26 + w(i + 4); p.path(`M${x - 8} -6q6 -9 13 -2q3 6 -4 6`, null, 2.8, '#ffffff'); }
      },
      torso: (p, v, P) => {
        const m = mad(P), sw = sin(clock() * 2) * 2 + P.lean * -10, X = [-52, -31, -10.5, 10.5, 31, 52];
        const hem = `M-26 -80Q3 -90 32 -80Q46 -58 ${54 + sw} -20` + X.slice(0, 5).reverse().map((x, i) => `Q${x + 10.5 + sw} ${-4 - i % 2} ${x + sw} -18`).join('') + 'Q-40 -58 -26 -80Z';
        p.cel(hem, CREAM, { x: -8, y: -4, in: q => { for (const i of [0, 2, 4]) { const a = X[i], b = X[i + 1]; q.path(`M${a * 0.48 + 3} -88Q${a * 0.86} -50 ${a + sw} -4L${b + sw} -4Q${b * 0.86} -50 ${b * 0.48 + 3} -88Z`, RED, 0); } q.path(`M30 -84Q38 -40 34 0L70 0L60 -60Z`, SH, 0); } });
        if (v > 0) {
          // ประตูเต็นท์
          const o = m ? 1 : 0.42 + 0.5 * P.open + 0.4 * P.angry, w = 7 + 13 * min(1.1, o);
          p.path(`M5 -64Q${5 - w * 0.6} -44 ${5 - w} -12Q5 -5 ${5 + w} -12Q${5 + w * 0.6} -44 5 -64Z`, m ? '#7a1f4a' : '#33205a', 3.8);
          if (!p.halo) {
            if (m) { p.path('M5 -48Q-5 -30 -8 -14Q5 -9 18 -14Q15 -30 5 -48Z', '#ffb03a', 0); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { const y = -46 + i * 12, d = 6 + i * 4.6; p.path(`M${5 + e * d} ${y}L${5 + e * (d - 8)} ${y + 6}L${5 + e * (d + 3)} ${y + 10}Z`, '#fffaf0', 2.4); } }
            else { const b = sin(clock() * 1.3) > -0.85 ? 3 : 0.6; for (const e of [-1, 1]) p.ell(5 + e * 4, -26, 2.6, b, '#ffe27a', 0); p.path('M0 -18q5 3 10 0', null, 2.4, '#ffe27a'); }
          }
          for (const e of [-1, 1]) p.path(`M5 -66Q${5 + e * w * 0.5} -46 ${5 + e * (w + 1)} -14`, null, 7).path(`M5 -66Q${5 + e * w * 0.5} -46 ${5 + e * (w + 1)} -14`, null, 3.2, GOLD);
        }
        // ชายคาเต็นท์เป็นปกคลุมไหล่
        p.cel('M-26 -84Q3 -94 32 -84L45 -62Q38 -51 30 -60Q22 -49 14 -58Q5 -48 -4 -58Q-13 -49 -21 -60Q-29 -51 -38 -62Z', '#8a4fc0', { x: -4, y: -3 }); if (!p.halo) p.path('M-35 -65Q-29 -56 -21 -64Q-13 -54 -4 -62Q5 -53 14 -62Q22 -54 30 -64Q37 -56 42 -65', null, 3, GOLD);
        if (v > 0) p.at(5, -76, 1, q => q.path('M0 0L-15 -9L-15 9ZM0 0L15 -9L15 9Z', GOLD, 3.4).dot(0, 0, 4.6, RED, 3)); else A.crack(p, 'M-6 -52l8 10l-6 8l9 12');
      },
      head: (p, v, P) => {
        const m = mad(P), t = clock(), k = m ? mixHex(SKIN, '#c3a8ff', 0.6) : SKIN;
        p.ball(-25, -16, 6, 8, k, 3.6); p.ball(0, -19, 28, 25, k);
        if (v > 0) {
          p.ell(-9, -6, 6, 4, m ? '#b07af0' : '#ff9f9a', 0).ell(25, -7, 4, 3.4, m ? '#b07af0' : '#ff9f9a', 0);
          eyes(p, 10, -22, 10, 1.3, P, m ? { glow: '#ffe27a' } : { lid: '#e8a888' }); if (m && P.angry < 0.5 && !P.dead) p.path('M-7 -33L6 -27M14 -27L27 -33', null, 5);
          const o = P.mouth; if (o > 0.15 || m) p.path(`M-2 -2Q10 2 22 -2Q21 ${8 + 9 * o} 10 ${9 + 10 * o}Q-1 ${8 + 9 * o} -2 -2Z`, '#5a1f3a', 3).path('M1 0L6 5L10 1L14 5L19 0Z', '#fffaf0', 0);
          // หนวดงอน
          const u = (m ? 9 : 0) + 3 * sin(t * 3) + 5 * P.angry; for (const e of [-1, 1]) p.path(`M10 -8Q${10 + e * 14} 4 ${10 + e * 27} -7Q${10 + e * 36} ${-16 - u} ${10 + e * 28} ${-22 - u}Q${10 + e * 22} ${-22 - u} ${10 + e * 25} ${-16 - u}Q${10 + e * 27} -11 ${10 + e * 20} -10Q${10 + e * 10} -9 10 -13Z`, '#4a2a5e', 3.2);
          p.ball(11, -12, 6.6, 6, '#ff6a6a', 3.2);
        } else p.cel('M-27 -28Q-28 4 0 6Q28 4 27 -28Q0 -18 -27 -28Z', '#4a2a5e', { lw: 3.4 });
        // หมวกกับเทียนรอบปีก
        const hot = m || P.angry > 0.6; p.at(0, -43, 1, q => {
          for (const [x, y, i] of [[-24, -5, 0], [24, -5, 1]]) candle(q, x, y, t, i, hot);
          q.cel('M-21 -2L-24 -46Q0 -56 26 -46L22 -2Q0 8 -21 -2Z', HAT, { x: -8, y: -2 }).ell(1, -46, 25, 7.5, lite(HAT, 0.18), 3.8); if (!q.halo) q.path('M-22 -14Q0 -4 23 -14L22 -4Q0 6 -21 -4Z', RED, 3); if (v > 0) q.at(1, -11, 1, r => r.path('M0 -10L3 -3L10 -3L5 2L7 9L0 5L-7 9L-5 2L-10 -3L-3 -3Z', GOLD, 2.8));
          q.path('M-37 0Q-34 -9 -20 -6Q0 4 22 -6Q36 -9 39 0Q30 13 0 13Q-28 13 -37 0Z', dark(HAT, 0.12), 4);
          for (const [x, y, i] of [[-30, 5, 2], [-11, 10, 3], [12, 10, 4], [31, 5, 5]]) candle(q, x, y, t, i, hot);
        }, -0.1);
      },
      wpn: whip }) });
})(typeof self !== 'undefined' ? self : globalThis);

// กรอบภาพ [ซ้าย บน ขวา ล่าง] สร้างโดย set4/tools/build_boxes.py ห้ามแก้มือ
(function (root) {
  const A = root.AldriaMobs; Object.assign(A.BOXES = A.BOXES || {}, {
    "ลูกโป่งหน้ายิ้มค้าง": {"idle|":[-44,-81,38,42],"walk|":[-53,-81,43,39],"hurt|":[-44,-81,38,42],"die|":[-44,-81,38,42],"wind|bite":[-44,-81,38,42],"strike|bite":[-44,-81,38,42],"recover|bite":[-44,-81,38,42],"wind|bomb":[-44,-81,38,42],"strike|bomb":[-44,-81,38,42],"recover|bomb":[-44,-81,38,42]},
    "ม้าหมุนไร้คนขี่": {"idle|":[-62,-117,64,22],"walk|":[-62,-121,64,22],"hurt|":[-62,-117,64,22],"die|":[-62,-116,65,22],"wind|bite":[-62,-117,64,22],"strike|bite":[-62,-117,64,22],"recover|bite":[-62,-115,64,22],"wind|charge":[-62,-115,64,22],"strike|charge":[-62,-113,66,22],"recover|charge":[-62,-115,66,22]},
    "ตุ๊กตาชิงรางวัล": {"idle|":[-38,-91,51,13],"walk|":[-40,-91,56,13],"hurt|":[-53,-94,51,13],"die|":[-46,-95,67,27],"wind|spit":[-53,-115,51,13],"strike|spit":[-53,-115,97,13],"recover|spit":[-38,-95,97,13],"wind|curse":[-38,-108,58,13],"strike|curse":[-38,-108,101,13],"recover|curse":[-38,-93,101,13]},
    "ตัวตลกเงาสองหน้า": {"idle|":[-48,-160,130,55],"walk|":[-48,-159,120,55],"hurt|":[-70,-160,114,55],"die|":[-46,-160,114,55],"wind|melee":[-59,-160,114,55],"strike|melee":[-59,-160,114,55],"recover|melee":[-46,-160,114,55],"wind|hollow":[-54,-160,114,55],"strike|hollow":[-54,-159,114,55],"recover|hollow":[-46,-160,114,55],"wind|spit":[-67,-160,114,55],"strike|spit":[-67,-160,114,55],"recover|spit":[-46,-160,114,55]}
  });
})(typeof self !== 'undefined' ? self : globalThis);
