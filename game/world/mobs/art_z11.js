// art_z11.js — มอนโซน 11 ทุ่งลาเวนเดอร์คริสตัล (สถาบันเวท)   พื้นโซนม่วงอ่อนกับเขียวเงิน ตัวจึงใช้สีเข้มจัดหรือครีม ไม่ใช้ลาเวนเดอร์ทั้งตัว
(function (root) {
  const A = root.AldriaMobs, { def, human, eyes, dark, lite, mixHex, LINE } = A, TAU = Math.PI * 2, { sin, cos, max, min } = Math;
  const clock = () => A.clock === undefined ? performance.now() / 1000 : A.clock;      // ของขยับบนตัวที่วาดสด ไม่หยุดตอนง้าง
  const mad = P => P.hp < 0.5 || P.phase > 1;
  const GOLD = '#ffcf4a', PAGE = '#fff4dc';
  // ท่าของโซนนี้: ขดเป็นก้อนแล้วยิงหนาม / ตวัดปากกาสาดหมึก
  A.STYLES.z11_curl = { w: { open: 1, rot: -0.45, z: 7, dx: -6 }, h: { open: 1, rot: 0.25, sx: 1.12, sy: 0.92, dx: 5 }, fw: 'orb', fa: 'spit', atk: 0.6 };
  A.STYLES.z11_write = { w: { hF: [0, -30], hB: [12, 4], wr: -0.9, lean: -0.14, head: 0.12, mouth: 0.3 }, h: { hF: [32, 4], hB: [-14, 6], wr: 1.7, lean: 0.26, dx: 7, mouth: 0.8 }, fw: 'orb', fa: 'spit', atk: 0.65 };

  // ------------------------------------------------------------ หนังสือกัดนิ้ว: ด้านหน้าเห็นปกกับตาบนสัน ด้านหลังเห็นหน้ากระดาษกาง
  const COV = '#c23350', COV2 = '#8f2145';
  const book = (p, P, v, o) => {
    o = o || {}; const f = P.flap * 9 + (P.mouth > 0.3 ? -4 : 0), m = P.mouth, ang = P.angry > 0.4, cov = o.cov || COV, cel = o.cov ? (d, c) => p.path(d, c) : (d, c, k) => p.cel(d, c, k);   // เล่มเล็กที่ลอยรอบเจ้าถิ่นไม่ลงเงา
    // ลิ้นที่คั่นหนังสือ
    const tw = sin(P.step * TAU) * 4; p.path(`M-4 -12Q${-7 + tw} 4 ${-3 + tw * 1.5} ${13 + 7 * m}L${1 + tw * 1.5} ${9 + 7 * m}L${6 + tw * 1.5} ${13 + 7 * m}Q${5 + tw} 2 4 -12Z`, '#ff7fa8', 3.2);
    for (const e of v > 0 ? [-1, 1] : [1, -1]) {
      const X = e * 34, yo = -f, Q = (x, y) => `${e * x} ${y}`;
      if (v < 0) cel(`M${Q(2, -46)}L${Q(37, -51 + yo)}L${Q(37, -10 + yo)}L${Q(2, -7)}Z`, cov, { x: -3, y: -3 });
      // กระดาษกับฟันที่ขอบล่างและขอบข้าง
      const teeth = []; for (let i = 0; i < 4; i++) { const k = i / 4, x = 5 + k * 27, y = -9 + yo * k, x2 = x + 6.75; teeth.push(`L${Q(x + 3.4, y + 9 + 2 * m)}L${Q(x2, -9 + yo * (k + 0.25))}`); }
      p.path(`M${Q(1, -44)}L${Q(33, -48 + yo)}L${Q(33, -9 + yo)}L${Q(5, -9)}${teeth.join('')}L${Q(33, -14 + yo)}Z`, '#fffaf0', 3.2); if (!p.halo) p.path(`M${Q(1, -44)}Q${Q(18, -50 + yo * 0.4)} ${Q(33, -47 + yo)}L${Q(33, -11 + yo)}L${Q(1, -10)}Z`, PAGE, 2.6);
      if (v < 0) { if (!p.halo) for (let i = 0; i < 4; i++) p.path(`M${Q(7, -37 + i * 7)}L${Q(i === 3 ? 18 : 28, -39 + i * 7 + yo * 0.8)}`, null, 2.4, '#b79ab8'); }
      else {
        cel(`M${Q(4, -47)}L${Q(37, -52 + yo)}L${Q(37, -17 + yo)}L${Q(4, -13)}Z`, cov, { x: -3 * e, y: -3 });
        if (!p.halo) { p.path(`M${Q(10, -41)}L${Q(31, -45 + yo)}L${Q(31, -23 + yo)}L${Q(10, -19)}Z`, null, 2.4, GOLD); p.path(`M${Q(28, -51 + yo * 0.8)}L${Q(37, -52 + yo)}L${Q(37, -43 + yo)}ZM${Q(28, -16 + yo * 0.8)}L${Q(37, -17 + yo)}L${Q(37, -26 + yo)}Z`, GOLD, 2.4); }
      }
    }
    if (v < 0) { p.path('M0 -45L0 -9', null, 3); return; }
    cel('M-7 -50Q0 -53 7 -50L7 -12Q0 -8 -7 -12Z', o.cov2 || COV2, { x: -2, y: 0 }); if (!p.halo) p.path('M-6 -46L6 -46M-6 -14L6 -14', null, 3, GOLD);
    // ตาเดียวบนสัน
    if (P.dead || P.hurt) p.path('M-6 -36l12 12M6 -36l-12 12', null, 4.4, '#fff'); else if (P.eye < 0.5) p.ell(1, -30, 10, 10, cov, 3).path('M-7 -29q8 6 16 0', null, 3.2);
    else { p.ell(1, -30, 10.5, 11.5 + P.angry, '#fff7e0', 3.2).dot(3, -29, ang ? 4 : 6, ang ? '#ff3f5a' : '#ffb62e', 0).ell(3.4, -29, ang ? 1.6 : 2.8, ang ? 3.4 : 3.4, LINE, 0).dot(0.6, -32, 1.6, '#fff', 0); if (ang) p.path('M-10 -44L12 -37', null, 5); else if (!p.halo) p.path('M-9 -34Q1 -45 11 -34Q1 -39 -9 -34Z', cov, 2.6); }
  };
  def('หนังสือกัดนิ้ว', { w: 34, h: 56, fly: 24, gait: 'float', walk: 0.6, idle: 1.1, melee: 'bite', die: 'drop', bits: PAGE, shade: 0.8, rest: { rot: 0 },
    draw(p, P, v) { p.at(0, 0, 0.92, q => book(q, P, v)); p.mark('mouth', 12, -12).mark('tip', 26, -14).mark('top', 0, -60); } });

  // ------------------------------------------------------------ ผึ้งองครักษ์ลาเวนเดอร์: มุก = หมวกขนทรงสูงของทหารยาม ทำจากช่อลาเวนเดอร์
  const BEE = '#6a3bb5', FLUFF = '#fff0c4', WING = '#d8f4ff';
  const fluff = (p, x, y, rx, ry, n, c, lw) => { let d = ''; for (let i = 0; i <= n; i++) { const a = i / n * TAU, b = (i - 0.5) / n * TAU; d += i ? `Q${(x + cos(b) * rx * 1.22).toFixed(1)} ${(y + sin(b) * ry * 1.22).toFixed(1)} ${(x + cos(a) * rx).toFixed(1)} ${(y + sin(a) * ry).toFixed(1)}` : `M${x + rx} ${y}`; } return p.cel(d + 'Z', c, { x: -3, y: -3, lw }); };
  def('ผึ้งองครักษ์ลาเวนเดอร์', { w: 34, h: 92, fly: 18, gait: 'float', walk: 0.5, idle: 1, melee: 'thrust', meleeColor: '#ffe9a5', die: 'drop', bits: '#b98cff', shade: 0.75, rest: { hF: [13, 9], hB: [-4, 12], wr: 0.42 },
    draw(p, P, v) {
      const wing = () => { for (const e of [-1, 1]) p.at(-3, -44, 1, q => { q.ell(e * 22, -10, 20, 9.5, WING, 3.2, LINE, e * (-0.5 - 0.5 * P.flap)); q.ell(e * 17, 4, 14, 7, WING, 3, LINE, e * (0.35 - 0.35 * P.flap)); }); };
      const arm = e => { const h = e > 0 ? P.hF : P.hB, x0 = e * 13, y0 = -40, x1 = x0 + h[0], y1 = y0 + h[1] * 0.9; p.limb(x0, y0, x0 + e * 6, (y0 + y1) / 2 + 4, x1, y1, 5.5, e > 0 ? BEE : dark(BEE, 0.2)); return [x1, y1]; };
      const lance = (x, y) => p.at(x, y, 1, q => { q.path('M0 22L0 -20', null, 9).path('M0 22L0 -20', null, 4.6, '#fff4dc').cel('M-9 -16Q0 -22 9 -16L5 -24L-5 -24Z', GOLD, { x: -2, lw: 3 }).cel('M-6 -24L0 -60L6 -24Z', '#f2ecff', { x: -3, y: 0, lw: 3.4 }); if (!q.halo) q.path('M-5 -31L5 -37M-3.4 -39L4 -45', null, 2.6, '#8a5ae0'); q.dot(0, 23, 3.6, GOLD, 2.6).mark('tip', 0, -60); }, P.wr);
      if (v > 0) wing();
      // ก้นลาย
      p.at(-4, -30, 1, q => { q.path('M-14 12L-24 20L-9 18Z', GOLD, 3).cel('M-14 -12Q12 -14 13 4Q8 20 -8 19Q-24 14 -14 -12Z', BEE, { x: -4, y: -4, in: r => r.path('M-20 -3Q0 8 16 -4L15 4Q0 14 -20 6ZM-20 13Q-4 20 10 14L4 22L-18 22Z', FLUFF, 0) }); }, -P.lean * 0.8 - 0.1);
      if (v > 0) arm(-1); const back = v < 0 ? arm(1) : null; if (back) lance(back[0], back[1]);
      fluff(p, 1, -42, 15.5, 11, 9, FLUFF, 3.4);
      for (const e of v > 0 ? [-1, 1] : [1, -1]) p.cel(`M${e * 6} -47Q${e * 14} -54 ${e * 23} -45Q${e * 26} -38 ${e * 22} -34Q${e * 14} -40 ${e * 6} -39Z`, GOLD, { x: -2, y: -2, lw: 3.2 });
      if (v < 0) arm(-1);
      p.at(2, -52, 1, q => {
        q.ball(0, -10, 17.5, 15, BEE); 
        if (v > 0) { q.ell(5, -8, 12, 9.5, FLUFF, 0); eyes(q, 6, -10, 7, 0.95, P); q.ell(-3, -3, 3, 2, '#ff9fb8', 0).ell(15, -3, 2.4, 2, '#ff9fb8', 0); if (P.mouth > 0.2) q.ell(7, -1, 3.4, 1 + 4 * P.mouth, '#5a1f4a', 2.4); else q.path('M3 -2.5q3.5 2.5 7 0', null, 2.4); q.path('M-14 -16Q-14 5 3 5.4Q17 5 18 -14', null, 2.6, GOLD); }
        // หมวกช่อลาเวนเดอร์
        const t = P.head * 10 + (P.hurt ? 0 : 0); q.at(1, P.hurt || P.dead ? -14 : -19, 1, r => {
          r.path('M-15 3Q-20 -26 0 -36Q20 -26 16 3Q0 9 -15 3Z', '#7a4ac8', 4.2); if (!r.halo) for (const [x, y] of [[0, -30], [-8, -23], [8, -23], [0, -20], [-12, -13], [12, -13], [-4, -11], [5, -11], [-13, -3], [13, -3], [-5, -1], [5, -1]]) r.path(`M${x - 5} ${y - 1}Q${x - 4} ${y - 7} ${x} ${y - 8}Q${x + 4} ${y - 7} ${x + 5} ${y - 1}Q${x} ${y + 4} ${x - 5} ${y - 1}Z`, (x + y) % 3 ? '#b98cff' : '#d9bcff', 2, '#5a35a0');
        }, 0.05 + t * 0.02);
        q.path('M-9 -21Q-22 -30 -23 -38M11 -21Q22 -28 24 -36', null, 3.6).dot(-23, -39, 3.4, GOLD, 2.4).dot(24, -37, 3.4, GOLD, 2.4);
        q.mark('mouth', 16, -4).mark('top', 0, -58);
      }, P.head);
      if (v > 0) { const h = arm(1); lance(h[0], h[1]); p.ball(h[0], h[1], 5, 5, GOLD, 2.8); p.mark('hand', h[0], h[1]); } else { wing(); p.mark('hand', back[0], back[1]); }
    } });

  // ------------------------------------------------------------ เม่นผลึกคริสตัล: มุก = มีโดนัทใครไม่รู้เสียบติดหนาม
  const CRY = ['#9ae8ff', '#a67bff', '#5fc8f5', '#c9a4ff', '#7fe0ea'];
  const crystal = (p, x, y, r, L, w, c) => p.at(x, y, 1, q => { q.path(`M${-w} 4L${-w * 1.1} ${-L * 0.68}L0 ${-L}L${w * 1.1} ${-L * 0.68}L${w} 4Z`, c, 3.6); if (!q.halo) q.path(`M${-w * 0.1} 3L${-w * 0.1} ${-L * 0.6}L0 ${-L * 0.95}L${w * 0.98} ${-L * 0.67}L${w * 0.85} 3Z`, dark(c, 0.26), 0).path(`M${-w * 0.62} ${-L * 0.18}L${-w * 0.66} ${-L * 0.6}`, null, 2.4, '#ffffff'); }, r);
  const donut = (p, x, y) => { p.ell(x, y, 9.5, 7.5, '#e8a860', 3.2); if (p.halo) return; p.path(`M${x - 8.5} ${y - 1}Q${x - 7} ${y - 7} ${x} ${y - 7}Q${x + 8} ${y - 7} ${x + 8.5} ${y}Q${x + 5} ${y + 3} ${x + 2} ${y + 1}Q${x - 2} ${y + 5} ${x - 5} ${y + 1}Q${x - 7} ${y + 3} ${x - 8.5} ${y - 1}Z`, '#ff8fc0', 0).ell(x, y - 1.6, 2.8, 1.8, '#8a4a5a', 0); for (const [a, b] of [[-5, -3], [4, -4.4], [5.4, 0]]) p.path(`M${x + a} ${y + b}l1.6 1`, null, 1.8, '#fff'); };
  def('เม่นผลึกคริสตัล', { w: 44, h: 72, gait: 'crawl', walk: 0.8, melee: 'bite', die: 'crumble', bits: '#9ae8ff', moves: { fan: 'z11_curl' }, colors: { fan: '#9ae8ff' },
    draw(p, P, v) {
      const a = P.step * TAU, st = P.stride, FACE = '#ffe9cf', BODY = '#54408f', curl = P.open > 0.45;
      if (curl) {
        const k = P.open; if (!p.halo) { const R = ['#ff7a9a', '#ffc95a', '#fff39a', '#8aeaa8', '#7ab8ff']; for (let i = 0; i < 5; i++) { const g = p.g; g.beginPath(); g.arc(0, -34, 62 - i * 5, -2.5 + i * 0.03, -0.55 - i * 0.03); p.ink(null, null, 5.4, R[i]); } }
        for (let i = 0; i < 13; i++) { const r = i / 13 * TAU + 0.2; crystal(p, sin(r) * 20, -34 - cos(r) * 20, r, 22 + (i % 3) * 4 * k, 6, CRY[i % 5]); }
        p.ball(0, -34, 25, 25, BODY); for (let i = 0; i < 6; i++) { const r = -2.5 + i * 0.5; crystal(p, sin(r) * 13, -38 - cos(r) * 11, r * 0.9, 17, 5.4, CRY[(i + 2) % 5]); }
        if (v > 0) { p.ell(9, -28, 14, 12, FACE, 3.4); eyes(p, 9, -30, 6, 0.95, P); p.dot(15, -21, 2.8, LINE, 0); } p.ball(-4, -12, 7, 5, FACE, 3).ball(12, -12, 7, 5, FACE, 3);
        p.mark('mouth', 28, -30).mark('tip', 36, -36).mark('top', 0, -74); return;
      }
      const foot = (x, i, far) => p.ell(x + sin(a + i) * 6 * st, -2 - max(0, cos(a + i)) * 5 * st, 7.5, 5, far ? dark(FACE, 0.25) : FACE, 3.2);
      foot(-18, 3.14, 1); foot(20, 0, 1);
      const spikes = [[-34, -16, -1.75, 24], [-34, -26, -1.3, 27], [-27, -36, -0.95, 29], [-16, -43, -0.58, 32], [-3, -46, -0.22, 32], [9, -45, 0.12, 29], [19, -40, 0.42, 24]];
      spikes.forEach(([x, y, r, L], i) => crystal(p, x, y, r + 0.03 * sin(a + i), L, 7, CRY[i % 5]));
      p.cel('M-42 -12Q-44 -44 -8 -51Q22 -52 34 -30Q40 -8 28 -3Q-4 4 -34 -2Q-42 -4 -42 -12Z', BODY);
      if (v > 0) p.cel('M-36 -6Q-10 -14 8 -13Q14 -2 26 -3Q0 5 -32 -2Z', FACE, { lw: 3 });
      [[-27, -20, -1.35, 19], [-17, -30, -0.9, 21], [-4, -35, -0.4, 21], [-10, -19, -0.95, 17], [8, -34, 0.05, 18], v < 0 ? [16, -22, 0.6, 18] : [3, -22, -0.5, 16]].forEach(([x, y, r, L], i) => crystal(p, x, y, r, L, 5.8, CRY[(i + 3) % 5]));
      foot(-24, 0); 
      p.at(20, -24, 1, h => {
        if (v > 0) {
          h.ball(-9, -15, 7, 7, FACE, 3.4).ell(-9, -14, 3.4, 3.4, '#ff9fb8', 0); h.cel('M-15 -4Q-15 -20 2 -20Q15 -19 20 -6Q32 -4 31 4Q28 9 16 11Q-12 16 -15 -4Z', FACE, { x: -4, y: -4 });
          if (P.mouth > 0.2) h.path(`M8 8Q18 ${8} 26 5Q24 ${10 + 8 * P.mouth} 14 ${11 + 7 * P.mouth}Z`, '#5a1f4a', 3).path('M14 8l2.4 4l3 -4.6z', '#fff', 0); else h.path('M12 8Q20 9 25 5', null, 2.6);
          h.ball(31, -2, 4.6, 4, '#3b2a63', 2.8); eyes(h, 6, -6, 7, 1, P); h.ell(-4, 4, 4, 2.6, '#ff9fb8', 0);
        } else h.cel('M-6 -18Q14 -20 18 -6Q22 4 12 10L-6 8Z', BODY, { lw: 3.6 }).ball(9, -17, 6, 6, FACE, 3.2); if (v < 0) { crystal(h, -2, -8, -0.35, 20, 5.8, CRY[0]); crystal(h, 8, -4, 0.3, 17, 5.2, CRY[1]); crystal(h, 1, 4, -0.05, 15, 5, CRY[2]); }
        h.mark('mouth', 32, 6).mark('tip', 34, 2);
      }, P.head * 0.6);
      foot(14, 3.14); donut(p, -13, -71 + 0.6 * sin(a)); p.mark('top', -2, -82);
    } });

  // ------------------------------------------------------------ โกเลมหมึกสอบตก: มุก = ข้อสอบได้ศูนย์แปะทั้งตัว หน้าสลดจนกว่าจะโดนกวน
  const INK = '#3a2a80', INK2 = '#7d68e0';
  const paper = (p, x, y, r, s, k) => p.at(x, y, s, q => { q.path('M-11 -14L8 -14L12 -10L12 14L-11 14Z', '#fffaf0', 3); if (q.halo) return; if (k === 0) q.ell(0, -1, 5, 7.4, null, 3.4, '#e0384e').path('M-7 10L8 10', null, 2, '#e0384e'); else q.path('M-7 -8L7 -8M-7 -3L5 -3M-7 2L7 2', null, 2, '#b8a8c8').path('M-6 6L6 12M6 6L-6 12', null, 2.8, '#e0384e'); }, r);
  const quill = (L, w, c, nib) => (p, P) => { p.path(`M0 26L0 ${-L * 0.4}`, null, 7).path(`M0 26L0 ${-L * 0.4}`, null, 3, '#ffe9a5'); p.path('M-4 -2L4 -2L2 6L-2 6Z', GOLD, 2.8); p.cel(`M0 -4Q${-w * 1.2} ${-L * 0.25} ${-w} ${-L * 0.62}Q${-w * 0.5} ${-L * 0.95} ${w * 0.7} ${-L}Q${w * 1.5} ${-L * 0.55} ${w * 0.7} ${-L * 0.3}L${w * 0.95} ${-L * 0.22}Q${w * 0.4} -8 0 -4Z`, c, { x: -3, y: 0, lw: 3.6, in: q => q.path(`M${-w * 1.5} ${-L * 0.72}Q0 ${-L * 0.62} ${w * 1.6} ${-L * 0.8}L${w * 1.6} ${-L * 1.1}L${-w * 1.5} ${-L * 1.1}Z`, nib, 0) }); if (!p.halo) p.path(`M0 -6Q-1 ${-L * 0.5} ${w * 0.45} ${-L * 0.88}`, null, 2.4, '#8a7ab8'); p.mark('tip', w * 0.6, -L); };
  def('โกเลมหมึกสอบตก', { w: 50, h: 126, gait: 'heavy', walk: 1, idle: 2.2, melee: 'melee', meleeColor: '#c9b8ff', die: 'splat', bits: INK, moves: { ink: 'z11_write' }, colors: { ink: '#6a50d8', slam: '#b9a8ff' }, rest: { hF: [10, 12], hB: [-8, 22], wr: 0.3 },
    draw: human({ robe: true, hip: 22, neck: [4, -70], sh: [32, -60], aw: 17, bend: 10, reach: 1.1, arm: INK, armB: '#2c1f63', headH: 62, mx: 20, my: -8,
      fist: (q) => { q.ball(0, 0, 13, 12, INK); if (!q.halo) q.path('M-6 -5Q-3 -9 2 -8', null, 3, INK2); },
      under: (p, v, P) => { const s = sin(P.step * TAU) * 3; p.cel(`M-50 -2Q-52 -12 -36 -12L40 -12Q56 -10 ${52 + s} 0Q46 8 30 5Q18 13 4 7Q-14 12 -26 6Q-44 9 -50 -2Z`, '#2c1f63', { lw: 4 }); if (!p.halo) p.ell(-34, -1, 7, 2.6, INK2, 0); },
      torso: (p, v, P) => {
        const s = sin(P.step * TAU) * 2; p.cel(`M-30 -70Q0 -82 34 -68Q46 -44 42 -10Q38 2 32 -4Q26 -10 22 -2Q17 ${8 + s} 11 -1Q4 -9 -2 0Q-8 ${9 - s} -15 -1Q-21 -9 -27 -2Q-38 4 -40 -12Q-46 -46 -30 -70Z`, INK, { x: -7, y: -6 });
        if (!p.halo) p.path('M-31 -56Q-35 -44 -34 -34', null, 5, INK2).dot(-33, -25, 2.8, INK2, 0);
        if (v > 0) { paper(p, -14, -44, -0.22, 1, 1); paper(p, 14, -38, 0.12, 1.25, 0); paper(p, -22, -17, 0.3, 0.8, 0); } else { paper(p, 8, -46, 0.16, 1.25, 0); paper(p, -18, -32, -0.24, 1.05, 0); paper(p, 20, -18, -0.1, 0.8, 1); }
        A.crack(p, 'M36 -58l-6 8l6 7l-5 9');
      },
      head: (p, v, P) => {
        const d = sin(P.step * TAU) * 1.6; p.cel(`M-27 -8Q-30 -40 0 -42Q31 -40 28 -8Q26 6 19 ${2 + d}Q12 8 4 5Q-6 9 -13 3Q-24 8 -27 -8Z`, INK, { x: -5, y: -5 }); if (!p.halo) p.path('M-20 -26Q-17 -34 -9 -36', null, 4.4, INK2);
        if (v > 0) {
          const g = P.angry > 0.4; if (P.dead || P.hurt) eyes(p, 7, -18, 11, 1.4, P, { glow: '#fff' });
          else { for (const e of [-1, 1]) { const x = 7 + e * 11; p.ell(x, -18, 8.4, P.eye < 0.5 ? 1.8 : 9 + P.angry, '#fff', 0); if (P.eye >= 0.5) p.dot(x + 2, -16 + (g ? -2 : 1.4), g ? 2.8 : 4, INK, 0); if (!p.halo && !g && P.eye >= 0.5) p.path(`M${x - 11} ${e < 0 ? -20 : -30}L${x + 11} ${e < 0 ? -30 : -20}L${x + 9} -34L${x - 9} -34Z`, INK, 0); if (g) p.path(`M${x - 10} ${-24 + e * 5}L${x + 10} ${-24 - e * 5}L${x + 8} -34L${x - 8} -34Z`, INK, 0); } if (!g) p.path('M26 -9Q22 -2 26 0Q30 -2 26 -9Z', '#8fd8ff', 2.4); }
          if (P.mouth > 0.2) p.ell(8, -2, 7, 1 + 6 * P.mouth, '#ff8fb8', 3, '#fff'); else p.path('M1 0Q8 -7 15 0', null, 3.4, '#fff');
        }
        // หมวกบัณฑิตเอียง
        p.at(-3, -40, 1, q => { q.cel('M-17 6L-15 -7L17 -7L18 6Q0 12 -17 6Z', '#6a56c4', { lw: 3.4 }).cel('M-31 -8L0 -20L32 -8L1 4Z', '#9a86f0', { x: -4, y: -2, lw: 4 }); const w = 5 * sin(P.step * TAU) + P.lean * -20; q.path(`M1 -8Q-20 -8 -27 -4Q-30 6 ${-27 + w} 14`, null, 6).path(`M1 -8Q-20 -8 -27 -4Q-30 6 ${-27 + w} 14`, null, 2.6, GOLD).path(`M${-31 + w} 12L${-23 + w} 12L${-22 + w} 24L${-33 + w} 24Z`, GOLD, 3).dot(1, -8, 3, GOLD, 2.4); }, -0.26);
      },
      wpn: quill(66, 11, '#fffaf0', '#8fd0ff') }) });

  // ------------------------------------------------------------ ศาสตราจารย์นกฮูกขนนก (เจ้าถิ่น): ขนปีกทุกเส้นคือปากกา มุก = ดินสอเสียบหลังหูแล้วลืม  เลือดต่ำ: แว่นร้าว หนังสือแยกเขี้ยว
  const TAW = '#d49a5e', CRM = '#fff0d6', NAVY = '#3f4aa8', NIB = '#33406e';
  const feather = (p, x, y, r, L, c) => p.at(x, y, 1, q => { q.path(`M-1.6 ${L - 3}L0 ${L + 11}L1.6 ${L - 3}Z`, NIB, 3); q.path(`M0 -2Q-9 ${L * 0.4} -5 ${L * 0.86}L0 ${L}L5 ${L * 0.86}Q9 ${L * 0.4} 0 -2Z`, c, 3.2); if (!q.halo) q.path(`M1 4Q8 ${L * 0.4} 4.4 ${L * 0.82}L0 ${L * 0.95}Z`, dark(c, 0.18), 0).path(`M0 6L0 ${L}`, null, 2, '#8a92c8'); }, r);
  def('ศาสตราจารย์นกฮูกขนนก', { w: 58, h: 142, gait: 'step', walk: 0.95, idle: 2.6, melee: 'spit', meleeColor: '#ffe27a', die: 'crumble', bits: '#e8f2ff', moves: { ink: 'z11_write' }, colors: { ink: '#6a50d8', meteor: '#ffe27a' }, rest: { hF: [15, 12], hB: [-13, 14], wr: 0.35 },
    draw(p, P, v) {
      const t = clock(), m = mad(P), st = P.stride, a = P.step * TAU, ruf = (m ? 4 : 0) + 4 * P.angry;
      const books = front => { for (let i = 0; i < 3; i++) { const b = t * (m ? 1.7 : 0.8) + i * TAU / 3, z = sin(b); if ((z > 0) !== front) continue; const cols = [['#c23350', '#8f2145'], ['#2f9c8a', '#1f6a6a'], ['#e89a3a', '#a8602a']][i]; p.at(cos(b) * 78, -66 + z * 36 + 5 * sin(t * 2 + i * 2), 0.5 + 0.06 * z, q => book(q, { flap: sin(t * (m ? 13 : 6) + i * 2), mouth: m ? 0.8 : 0, eye: m ? 1 : 0, angry: m ? 1 : 0, step: (t * 0.7 + i * 0.3) % 1 }, z > 0 ? 1 : -1, { cov: cols[0], cov2: cols[1] }), 0.12 * sin(t + i)); } };
      books(false);
      // ขา
      for (const e of [-1, 1]) { const ph = a + (e > 0 ? 0 : Math.PI), x = e * 16 + sin(ph) * 8 * st, y = -max(0, cos(ph)) * 7 * st; p.path(`M${x} -16L${x} ${y - 4}`, null, 11).path(`M${x} -16L${x} ${y - 4}`, null, 6, '#ffb23c'); p.path(`M${x - 9} ${y + 3}L${x} ${y - 5}L${x + 2} ${y + 5}M${x} ${y - 5}L${x + 13} ${y + 2}`, null, 9).path(`M${x - 9} ${y + 3}L${x} ${y - 5}L${x + 2} ${y + 5}M${x} ${y - 5}L${x + 13} ${y + 2}`, null, 4.6, '#ffb23c'); }
      const wing = e => {
        const h = e > 0 ? P.hF : P.hB, x0 = e * 33, y0 = -80, x1 = x0 + h[0] * 1.35 + e * 6, y1 = y0 + h[1] * 1.35 + 14, n = 6, up = max(0, -(y1 - y0) / 40), far = e < 0;
        for (let i = n - 1; i >= 0; i--) { const k = (i + 0.4) / n; feather(p, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + 3, -e * (0.1 + k * (0.55 + up * 1.15)) + 0.04 * sin(t * 3 + i), 32 + 5 * i - (i === n - 1 ? 6 : 0) + ruf, i % 2 ? '#a9c6ff' : '#ffffff'); }
        p.limb(x0, y0, (x0 + x1) / 2 + e * 9, (y0 + y1) / 2 - 7, x1, y1, 16, far ? dark(TAW, 0.2) : TAW);
        for (let i = 0; i < 3; i++) p.path(`M${x1 - 5 + i * 5} ${y1 + 3}l1 5`, null, 2.4); return [x1, y1];
      };
      const stick = ([x, y]) => { p.at(x + 2, y, 1, q => { q.path('M0 16L0 -50', null, 9).path('M0 16L0 -50', null, 4.4, '#8a5630').path('M0 -66L4 -57L13 -56L6 -50L9 -41L0 -46L-9 -41L-6 -50L-13 -56L-4 -57Z', GOLD, 3.2).mark('tip', 0, -56); }, P.wr); p.ball(x, y, 7.5, 7, v > 0 ? TAW : dark(TAW, 0.1), 3.4); p.mark('hand', x, y); };
      p.at(0, -18, 1, b => { b.g.translate(0, 18);
        if (v > 0) wing(-1); else { const h = wing(1); stick(h); }
        // ตัว
        p.cel('M-36 -32Q-46 -98 0 -102Q46 -98 38 -32Q30 -8 0 -8Q-28 -8 -36 -32Z', v > 0 ? CRM : TAW, { x: -8, y: -6 });
        if (v > 0) {
          if (!p.halo) for (const [x, y] of [[-8, -62], [6, -62], [20, -62], [-15, -50], [-1, -50], [13, -50], [-8, -38], [6, -38], [20, -38], [-1, -26], [13, -26]]) p.path(`M${x - 4} ${y}l4 5l4 -5`, null, 3, '#c98a52');
          for (const e of [-1, 1]) p.cel(`M${3 + e * 12} -94L${e * 42} -84Q${e * 50} -44 ${e * 43 + 1} -12Q${e * 32} -4 ${e * 22 + 3} -12Q${e * 26} -50 ${3 + e * 12} -94Z`, NAVY, { x: -5, y: -3 }).path(`M${3 + e * 12} -94Q${e * 26} -50 ${e * 22 + 3} -12`, null, 4.4, GOLD);
          p.path('M3 -74L-10 -83L-10 -66ZM3 -74L16 -83L16 -66Z', '#e0384e', 3.4).dot(3, -74, 4.2, '#e0384e', 3);
        } else {
          p.cel('M-28 -96Q0 -104 30 -96Q50 -52 44 -10Q22 0 0 -4Q-22 0 -43 -10Q-49 -52 -28 -96Z', NAVY, { x: -8, y: -5 }).path('M-42 -16Q-20 -6 0 -10Q22 -6 43 -16', null, 4.4, GOLD); p.path('M0 -72L5 -58L20 -57L8 -48L13 -34L0 -42L-13 -34L-8 -48L-20 -57L-5 -58Z', GOLD, 3.6); A.crack(p, 'M24 -84l6 10l-6 8l7 10');
        }
        if (v < 0) wing(-1);
        // หัว
        p.at(2, -94, 1, h => {
          const ty = m || P.angry > 0.5 ? -8 : 0;
          for (const e of [-1, 1]) h.cel(`M${e * 12} -32Q${e * 24} ${-44 + ty} ${e * 42} ${-52 + ty}Q${e * 44} -34 ${e * 30} -18Z`, TAW, { x: -4, lw: 3.8 });
          h.cel('M-37 -10Q-40 -42 0 -44Q40 -42 38 -10Q32 14 0 14Q-32 14 -37 -10Z', TAW, { x: -6, y: -6 });
          h.path('M-34 -33L-12 -48', null, 9).path('M-34 -33L-14 -46.6', null, 4.6, '#ffd35c').path('M-14 -46.6L-10 -49', null, 4.6, '#ff8fb8');   // ดินสอหลังหู
          if (v > 0) {
            h.cel('M5 -26Q-6 -36 -20 -30Q-34 -20 -28 -2Q-18 12 5 10Q28 12 36 -2Q40 -20 28 -30Q14 -36 5 -26Z', CRM, { x: -3, y: -3, lw: 3 });
            const open = P.eye >= 0.5, g = m || P.angry > 0.4;
            for (const e of [-1, 1]) { const x = 5 + e * 15; if (P.dead || P.hurt) h.path(`M${x - 7} -20l14 14M${x + 7} -20l-14 14`, null, 4.6); else if (!open && !m) h.path(`M${x - 9} -13q9 8 18 0`, null, 4); else { h.dot(x, -13, 11.5, g ? '#ff9a3c' : '#ffd35c', 3.4).ell(x + 1.5, -12, g ? 3.4 : 6, g ? 8 : 6.6, LINE, 0).dot(x - 1.5, -16, 2.4, '#fff', 0); if (!g) h.path(`M${x - 11} -16Q${x} -27 ${x + 11} -16Q${x} -19 ${x - 11} -16Z`, TAW, 3); } if (g && !P.dead && !P.hurt) h.path(`M${x - e * 11} ${-17}L${x + e * 14} ${-29}`, null, 7.5).path(`M${x - e * 11} ${-17}L${x + e * 14} ${-29}`, null, 3, '#fff'); }
            // แว่นข้างเดียว
            h.dot(20, -13, 15, null, 7.4).dot(20, -13, 15, null, 3.6, GOLD).path('M35 -10Q42 6 32 20Q28 26 30 34', null, 4.6).path('M35 -10Q42 6 32 20Q28 26 30 34', null, 2, GOLD); if (m && !h.halo) h.path('M26 -26L19 -16L25 -11L17 -2', null, 2.8, '#ffffff');
            const o = P.mouth * 7; if (o > 1) h.path(`M0 2L10 2L6 ${10 + o}Z`, '#8a2f3a', 3); h.path(`M5 ${6 - o * 0.2}Q-3 -1 1 -8L9 -8Q13 -1 5 ${8 - o * 0.2}Z`, '#ffb23c', 3.4);
          } else if (!h.halo) h.path('M-14 -28l5 5l5 -5M4 -28l5 5l5 -5M-22 -14l5 5l5 -5M-4 -14l5 5l5 -5M14 -14l5 5l5 -5', null, 3.2, '#a86a3a');
          h.mark('mouth', 20, 0).mark('top', 0, -56);
        }, P.head);
        if (v > 0) { const h = wing(1); stick(h); }
      }, P.lean * 0.8);
      books(true);
    } });
})(typeof self !== 'undefined' ? self : globalThis);

// กรอบภาพ [ซ้าย บน ขวา ล่าง] สร้างโดย set4/tools/build_boxes.py ห้ามแก้มือ
(function (root) {
  const A = root.AldriaMobs; Object.assign(A.BOXES = A.BOXES || {}, {
    "หนังสือกัดนิ้ว": {"idle|":[-42,-64,42,20],"walk|":[-42,-67,47,21],"hurt|":[-42,-56,42,26],"die|":[-42,-55,42,23],"wind|bite":[-42,-56,42,24],"strike|bite":[-42,-55,42,26],"recover|bite":[-42,-56,42,26],"wind|swoop":[-42,-60,42,25],"strike|swoop":[-42,-60,42,26],"recover|swoop":[-42,-56,42,26]},
    "ผึ้งองครักษ์ลาเวนเดอร์": {"idle|":[-53,-115,59,2],"walk|":[-48,-114,67,2],"hurt|":[-52,-110,59,1],"die|":[-53,-110,59,1],"wind|thrust":[-52,-115,66,1],"strike|thrust":[-52,-115,113,5],"recover|thrust":[-52,-115,113,5],"wind|charge":[-52,-115,70,4],"strike|charge":[-52,-115,109,6],"recover|charge":[-52,-115,109,6]},
    "เม่นผลึกคริสตัล": {"idle|":[-68,-87,64,11],"walk|":[-68,-87,64,11],"hurt|":[-68,-87,64,11],"die|":[-68,-87,64,11],"wind|bite":[-68,-87,64,11],"strike|bite":[-68,-87,64,11],"recover|bite":[-68,-87,64,11],"wind|z11_curl":[-68,-101,64,17],"strike|z11_curl":[-55,-101,58,17],"recover|z11_curl":[-68,-101,64,17]},
    "โกเลมหมึกสอบตก": {"idle|":[-62,-138,78,18],"walk|":[-68,-138,91,19],"hurt|":[-76,-140,78,18],"die|":[-62,-138,78,18],"wind|melee":[-66,-138,78,18],"strike|melee":[-66,-142,124,21],"recover|melee":[-63,-138,130,21],"wind|z11_write":[-62,-149,78,18],"strike|z11_write":[-60,-156,142,18],"recover|z11_write":[-63,-138,143,18],"wind|slam":[-76,-161,78,18],"strike|slam":[-76,-169,105,51],"recover|slam":[-62,-138,120,51]}
  });
})(typeof self !== 'undefined' ? self : globalThis);
