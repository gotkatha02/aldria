// art2.js — ดัน 2 ป่าไผ่รากเน่า
(function (root) {
  const A = root.AldriaMobs, { def, human, robe, eyes, mouth, dark, lite } = A;
  const teeth = (p, x, y, w, n, up) => { let d = `M${x} ${y}`; for (let i = 0; i < n; i++) d += `l${w / n / 2} ${up ? -7 : 7}l${w / n / 2} ${up ? 7 : -7}`; p.path(d + 'Z', '#fff3d6', 2.2); };

  def('ทากพิษตะกละ', { w: 36, h: 40, gait: 'crawl', walk: 0.9, melee: 'bite', die: 'splat', bits: '#a56bb8', blood: '#a56bb8',
    draw(p, P, v) {
      const w = Math.sin(P.step * 6.283) * 3 * P.stride;
      p.cel(`M-37 1Q-36 -9 -20 -11Q-20 -30 0 -31Q14 -30 18 -24Q30 -34 36 -20Q39 -4 32 1Q${10 + w} 6 -2 2Q${-16 + w} 7 -37 1Z`, '#a56bb8');
      p.dot(-8, -22, 4, '#d29be0', 0).dot(4, -26, 3, '#d29be0', 0).dot(-14, -15, 3, '#d29be0', 0).path('M-34 -1Q-10 4 28 -1', null, 4, '#d7f26b');
      for (const e of [-1, 1]) { const x = 24 + e * 6, tx = x + (v > 0 ? 3 : 1) + e * 3 + P.head * 14, ty = -42 - e; p.path(`M${x} -24L${tx} ${ty + 6}`, null, 9).path(`M${x} -24L${tx} ${ty + 6}`, null, 3.5, '#a56bb8'); if (P.dead || P.hurt) p.path(`M${tx - 4} ${ty - 4}l8 8M${tx + 4} ${ty - 4}l-8 8`, null, 3.4); else { p.dot(tx, ty, 6.2, '#d7f26b', 3); if (v > 0) p.dot(tx + 1.8, ty + 0.5, P.angry > 0.4 ? 3.2 : 2.4, P.angry > 0.4 ? '#c23a3a' : A.LINE, 0); } }
      if (v > 0) { mouth(p, 27, -11, 6, Math.max(0.25, P.mouth), { teeth: true }); if (P.mouth > 0.4) p.path('M29 -3q2 6 -1 9', null, 3, '#d7f26b'); }
      p.mark('mouth', 36, -12).mark('tip', 38, -14).mark('top', 18, -52);
    } });

  // หนอนโผล่จากดิน ใช้ร่วมกับหนอนลาวาของดัน 6   c = { body, belly, line, mouth, eye, hot }
  A.worm = c => (p, P, v) => {
    const s = Math.sin(P.step * 6.283) * 5 * (0.4 + P.stride), ln = P.lean * 46, hd = P.head * 26, X = 6 + ln + hd + s * 0.6, Y = -56 + Math.abs(ln) * 0.25 + hd * 0.35;
    // หางกับดินที่พูนขึ้น
    p.ell(2, 0, 36, 13, c.dirt, 3.6); for (const [x, y, r] of [[-28, -4, 8], [-14, 5, 7], [22, 5, 8], [33, -3, 6]]) p.dot(x, y, r, x % 4 ? c.dirt : lite(c.dirt, 0.15), 3);
    p.limb(-32, -4, -44 - s, -18, -36 - s, -30, 11, c.body); p.ball(-36 - s, -31, 6, 6, c.belly, 3);
    // ลำตัว 5 ปล้อง
    for (let i = 0; i < 5; i++) { const k = i / 4, x = -4 + (X + 2) * k * k + s * Math.sin(k * 3) * 0.6, y = -6 + (Y + 10) * k, r = 21 - k * 2.5; p.ball(x, y, r, 14, i % 2 ? c.body : lite(c.body, 0.1), 3.8); if (v > 0) p.ell(x + 8, y + 2, r * 0.45, 9, c.belly, 0); if (c.hot) p.path(`M${x - 12} ${y - 2}l7 4l5 -5`, null, 3.5, c.hot); }
    p.at(X + 4, Y - 4, 1, q => {
      const m = 0.62 + P.mouth * 0.38; for (const [x, y, r] of [[-4, -21, -0.5], [-14, -15, -1], [-20, -5, -1.5]]) q.at(x, y, 1, t => t.path('M-6 4L0 -13L6 4Z', c.line, 3), r); q.ball(0, -4, 24, 21, c.body);
      if (v > 0) { q.ell(8, 3, 17, 16 * m, c.mouth, 3.6); teeth(q, -6, 3 - 11 * m, 28, 5); teeth(q, -5, 3 + 12 * m, 26, 4, true); eyes(q, 5, -15, 8, 0.72, P, { c: c.eye, lid: c.body }); } else q.path('M-12 -8q12 7 24 0M-10 2q10 6 20 0', null, 3, c.line);
      q.mark('mouth', 20, 0).mark('tip', 24, -2).mark('top', 0, -30);
    }, P.head * 0.5 + P.lean * 0.4);
  };
  def('หนอนรากหิวโหย', { w: 44, h: 80, gait: 'crawl', walk: 1.1, melee: 'bite', die: 'crumble', bits: '#a98659', draw: A.worm({ body: '#b08c5c', belly: '#dcc08c', line: '#6e5033', mouth: '#6b2338', eye: '#ffe27a', dirt: '#6b5140' }) });

  def('สปอร์ไผ่เน่า', { w: 34, h: 66, fly: 24, gait: 'float', walk: 1, melee: 'spit', meleeColor: '#c5dc6b', die: 'burst', bits: '#c5dc6b',
    draw(p, P, v) {
      const f = Math.sin(P.step * 6.283), puff = P.mouth * 5; for (const [x, l] of [[-7, 0], [0, 1], [7, 2]]) p.limb(x, -8, x + 4 * f, 0, x + 7 * Math.sin(P.step * 6.283 + l), 10, 3, '#cfc29a');
      p.cel('M-13 -30Q-17 -10 -8 -5Q0 1 8 -5Q17 -10 13 -30Z', '#e6dbb8'); p.cel(`M-32 -28Q-36 ${-62 - puff} 0 ${-64 - puff}Q36 ${-62 - puff} 32 -28Q0 -16 -32 -28Z`, '#8fa64a', { in: q => q.path('M-34 -28Q0 -14 34 -28L34 -22L-34 -22Z', '#6d8038', 0) });
      p.dot(-15, -44, 6, '#d9e88a', 0).dot(6, -53, 7, '#d9e88a', 0).dot(20, -38, 5, '#d9e88a', 0).dot(-3, -36, 3.5, '#d9e88a', 0);
      if (v > 0) { eyes(p, 4, -19, 6, 0.75, P); mouth(p, 5, -9, 4, P.mouth); } p.mark('mouth', 16, -12).mark('tip', 20, -14).mark('top', 0, -72);
    } });

  def('ดอกแม่พิษกินคน', { w: 54, h: 124, gait: 'crawl', walk: 1.2, idle: 2, melee: 'spit', meleeColor: '#a6e04a', die: 'crumble', bits: '#e0669a', moves: { poison_pool: 'breath' }, 
    draw(p, P, v) {
      const s = Math.sin(P.step * 6.283), sw = s * 4, X = 6 + P.lean * 60 + sw, Y = -82 + Math.abs(P.lean) * 14 + P.head * 14;
      for (const e of [-1, 0, 1]) p.limb(0, -8, e * 22, -14, e * 34 + s * 5 * P.stride, 2 - Math.abs(e) * 3, 7, '#5c7f3a');
      // ใบเป็นแขน
      const leaf = (e, h) => p.at(e * 6, -22, 1, q => q.cel('M0 4Q18 -26 54 -14Q46 12 4 10Z', '#6f9a45', { x: -3 }).path('M6 4Q26 -6 46 -9', null, 3, '#4d7030'), e > 0 ? (h[1] - 16) * 0.018 + (P.hF[0] - 7) * -0.005 : Math.PI - (h[1] - 16) * 0.018);
      leaf(-1, P.hB); p.limb(0, -8, -12 + sw, -44, X - 2, Y + 10, 13, '#5c7f3a'); p.path(`M-9 -26l-8 -5M${X - 12} ${Y + 34}l-8 -2`, null, 4); leaf(1, P.hF);
      p.at(X, Y, 1, q => {
        const op = 0.82 + 0.18 * Math.max(P.open * 2, P.mouth); for (let i = 0; i < 8; i++) q.at(0, 0, op, r => r.cel('M-14 -16Q-19 -48 0 -54Q19 -48 14 -16Z', i % 2 ? '#c44a7a' : '#e0669a', { lw: 3.6 }), i * 0.785 + 0.2 + P.head * 0.3);
        if (v > 0) { q.ball(2, 0, 28, 26, '#d95a8c'); const m = 0.66 + 0.34 * P.mouth; q.ell(6, 6, 21, 18 * m, '#5a1535', 4); teeth(q, -11, 6 - 13 * m, 34, 5); teeth(q, -10, 6 + 14 * m, 32, 4, true); if (P.mouth > 0.5) q.path('M6 12q2 10 14 9', null, 9).path('M6 12q2 10 14 9', null, 4.5, '#e87a8a'); eyes(q, 5, -15, 10, 0.85, P, { c: '#d7f26b', lid: '#d95a8c' }); }
        else { for (let i = 0; i < 6; i++) q.at(0, 0, 1, r => r.cel('M-9 -10Q-8 -32 0 -36Q8 -32 9 -10Z', '#6f9a45', { lw: 3 }), i * 1.047); q.ball(0, 0, 17, 16, '#5c7f3a'); }
        q.mark('mouth', 24, 6).mark('tip', 28, 4).mark('top', 0, -54);
      }, P.head * 0.6);
    } });

  const ringStaff = (p, P) => { p.path('M0 40L0 -58', null, 8.5).path('M0 40L0 -58', null, 4, '#8a6a3c'); p.dot(0, -69, 11, null, 8).dot(0, -69, 11, null, 3.6, '#e6c662'); for (const e of [-1, 1]) p.dot(e * 10, -60, 4.5, null, 5).dot(e * 10, -60, 4.5, null, 2, '#e6c662'); p.ball(0, -84, 6, 6, '#a5563f', 3).mark('tip', 0, -74); };
  const cap = (p, x, y, s, c) => p.at(x, y, s, q => { q.path('M-4 0L-5 12L5 12L4 0Z', '#e6dbb8', 3); q.cel('M-15 1Q-13 -17 0 -17Q13 -17 15 1Q0 6 -15 1Z', c || '#a5563f', { lw: 3.4 }).dot(-4, -8, 3, '#f0dcc0', 0).dot(5, -5, 2.2, '#f0dcc0', 0); });
  def('โซเง็น นักพรตสปอร์', { w: 46, h: 126, gait: 'step', melee: 'spit', meleeColor: '#c5dc6b', die: 'fall', bits: '#a5563f', rest: { hF: [8, 10], wr: 0.08 }, 
    draw: human({ robe: true, neck: [0, -49], sh: [15, -43], arm: '#5f6e4a', hand: '#c9b79a', headH: 60, aw: 10, itemUnder: true,
      torso: robe('#5f6e4a', '#d9c27a', (p, v) => { if (v > 0) { p.path('M-13 -47L3 -24L15 -47', null, 5.5, '#d9c27a'); for (let i = 0; i < 7; i++) p.dot(-14 + i * 4.8, -31 + Math.sin(i / 6 * Math.PI) * 13, 3.4, '#6b3a4a', 2); } cap(p, -21, -12, 0.62); cap(p, 19, -20, 0.5, '#c4714f'); }),
      back: (p, v) => { cap(p, -12, -46, 0.75); cap(p, 10, -50, 0.55, '#c4714f'); if (v < 0) { cap(p, 0, -28, 0.9); cap(p, -13, -14, 0.6, '#c4714f'); } },
      head: (p, v, P) => { p.ball(0, -16, 18, 18, '#c9b79a'); if (v > 0) { eyes(p, 6, -16, 7, 0.75, P, { c: '#e8f5a0' }); p.path('M-6 -7Q-2 -10 6 -6Q14 -10 18 -7', null, 5, '#efe6cf'); p.cel('M-4 -3Q6 1 15 -3Q14 14 5 22Q-3 12 -4 -3Z', '#efe6cf', { lw: 3 }); if (P.mouth > 0.2) p.ell(6, -2, 4, 5 * P.mouth, '#5a1f33', 2.4); }
        p.cel('M-37 -22Q-34 -56 0 -58Q34 -56 37 -22Q0 -10 -37 -22Z', '#a5563f', { in: q => q.path('M-38 -22Q0 -8 38 -22L38 -15L-38 -15Z', '#7a3a35', 0) }).dot(-17, -38, 7, '#f0dcc0', 0).dot(7, -47, 8, '#f0dcc0', 0).dot(24, -33, 5, '#f0dcc0', 0); },
      wpn: ringStaff }) });

  // หมูป่ายักษ์ สี่ขา: หัวก้มง้างแล้วพุ่ง ทุบด้วยขาหน้า
  def('หมูป่ายักษ์ตะกละ', { w: 76, h: 106, gait: 'heavy', walk: 0.9, idle: 2.2, melee: 'bite', die: 'crumble', bits: '#7a4f5e',
    draw(p, P, v) {
      const a = P.step * 6.283, st = P.stride, rear = P.style === 'slam' ? Math.min(1, Math.max(0, -P.lean * 5)) : 0, lg = (x, ph, far) => { const dx = Math.sin(a + ph) * 11 * st, dy = Math.max(0, Math.cos(a + ph)) * 8 * st; p.limb(x, -30, x + dx * 0.4, -16, x + dx, -13 - dy, 17, far ? '#5c3a49' : '#6b4455'); p.path(`M${x + dx - 11} ${-1 - dy}l3 -9l16 0l4 9z`, '#33232e', 3.6); };
      const body = q => {
        q.limb(-60, -52, -80, -56, -76 + 5 * Math.sin(a), -72, 5, '#7a4f5e'); q.ball(-76 + 5 * Math.sin(a), -74, 6, 7, '#4d3340', 3);
        q.cel('M-66 -30Q-76 -86 -18 -92Q34 -98 52 -62Q60 -22 26 -18Q-40 -8 -66 -30Z', '#7a4f5e', { x: -7, y: -7 });
        q.cel('M-54 -80L-60 -98L-42 -90L-38 -110L-22 -94L-12 -114L2 -95L14 -110L24 -88Q-14 -76 -54 -80Z', '#4d3340', { x: -3, lw: 3.8 });
        q.path('M-62 -56Q-26 -36 14 -48', null, 11).path('M-62 -56Q-26 -36 14 -48', null, 6, '#c9a15a'); q.path('M-34 -46l5 12l5 -12zM-14 -44l5 12l5 -13z', '#efe0b8', 3);
      };
      const head = q => q.at(46 + (v < 0 ? 2 : 0), -52, 1, h => {
        for (const e of [-1, 1]) h.cel(`M${e * 12 - 6} -24L${e * 20 - 2} -44L${e * 12 + 8} -22Z`, '#6b4455', { lw: 3.6 });
        h.ball(4, -4, 31, 28, '#8a5a6b');
        if (v > 0) {
          const m = P.mouth; if (m > 0.15) h.ell(20, 16 + 4 * m, 15, 6 + 9 * m, '#5a1535', 3.6); h.ball(24, 4, 18, 14, '#d58f96', 3.8); h.dot(18, 4, 3.6, A.LINE, 0).dot(29, 4, 3.6, A.LINE, 0);
          for (const [x, e] of [[4, -1], [40, 1]]) h.cel(`M${x} 14Q${x + e * 12} 12 ${x + e * 13} -12Q${x + e * 2} -2 ${x - e * 5} 8Z`, '#fff3d6', { x: -2, y: 0, lw: 3.4 }); eyes(h, 12, -15, 11, 1.2, P, { c: '#ffd34e', lid: '#7a4f5e' });
        } else h.path('M-14 -18Q4 -8 22 -20', null, 4, '#4d3340');
        h.mark('mouth', 44, 10).mark('tip', 46, 6).mark('top', 0, -46).mark('hand', 40, 0);
      }, P.head + P.lean * 0.7);
      if (v < 0) head(p); lg(-48, 0, true); if (!rear) lg(30, 3.14, true);
      p.at(-40, -20, 1, q => { q.g.translate(40, 20); body(q); if (rear) { for (const x of [18, 38]) q.limb(x, -30, x + 22, -34, x + 26, -20 - rear * 14, 17, '#6b4455'); } if (v > 0) head(q); }, -0.42 * rear);
      lg(-30, 3.14); if (!rear) lg(44, 0);
    } });
})(typeof self !== 'undefined' ? self : globalThis);
