// art.js — ภาพบอสผู้เฝ้าหลุมดาวตก 3 ตัว  วาดด้วยปากกาของ game/mobs (โหลดหลัง mobs/src/art7.js ก่อน mobs/src/mobs.js)
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, A = root.AldriaMobs, X = node ? require('./rules.js') : root.AldriaEndgame; if (!A || !X || !A.def) return;
  const { def, human, eyes, mouth, LINE } = A, GOLD = '#e6b93c', STAR = '#ffe27a';
  for (const d of X.GUARDS) if (!A.DATA.some(q => q.name === d.name)) A.DATA.push({ name: d.name, dungeon: 0, kind: 'boss', role: d.role, element: d.element, melee: d.melee, skills: d.skills.map(s => ({ key: s.key, name: s.name, card: s.card, tele: s.tele, area: s.area, lethal: s.lethal })) });
  const star = (p, x, y, r, c, lw, rot) => { const q = []; for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.571 + (rot || 0), k = i % 2 ? r * 0.45 : r; q.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); } p.poly(q, c, lw); };
  const K = (o, c) => { const out = {}; for (const k in o) out['boss:' + k] = o[k]; return c ? [out, Object.fromEntries(Object.keys(o).map(k => ['boss:' + k, c]))] : out; };

  // ---------------------------------------------------------------- คุณยายกวาดดาว: ผ้าโพกหัว ผ้าซิ่นลายดาว ไม้กวาดทางมะพร้าว
  const broom = p => {
    p.path('M0 40L0 -52', null, 9).path('M0 40L0 -52', null, 4.4, '#a8743e'); p.cel('M-7 -48L-24 -100Q0 -112 24 -100L7 -48Z', '#c9a25a', { x: -5, y: 0, lw: 3.8 });
    if (!p.halo) p.path('M-10 -56L-16 -98M-3 -56L-5 -104M4 -56L7 -104M10 -56L17 -98', null, 2.6, '#8a6a34'); p.path('M-9 -52L9 -52M-10 -60L10 -60', null, 6).path('M-9 -52L9 -52M-10 -60L10 -60', null, 2.8, '#d9524c'); star(p, -9, -92, 6, STAR, 2.4); star(p, 11, -84, 4.5, '#fff6dc', 2.2); p.mark('tip', 0, -100);
  };
  const [gm, gc] = K({ 'กวาดหน้าลาน': 'whirl1', 'สะบัดฝุ่นดาว': 'sky', 'ไล่กวาด': 'charge' }, STAR);
  A.STYLES.whirl1 = Object.assign({}, A.STYLES.melee, { fw: 'dust', atk: 0.8, w: { hF: [-20, -6], hB: [10, 6], wr: -1.7, lean: -0.22, sy: 0.96 }, h: { hF: [30, 8], hB: [22, 12], wr: 2, lean: 0.3, dx: 8, sx: 1.05 } });
  def('คุณยายกวาดดาว', { w: 56, h: 142, gait: 'heavy', walk: 0.9, idle: 2, melee: 'melee', meleeColor: STAR, die: 'fall', glow: STAR, bits: STAR, moves: gm, colors: gc, rest: { hF: [9, 14], hB: [-4, 20], wr: 0.16 },
    draw: human({ robe: true, hip: 24, neck: [6, -72], sh: [27, -64], arm: '#e9b08f', armB: '#c98f72', hand: '#f3c4a4', aw: 13, bend: 9, reach: 1.1, headH: 68, mx: 20, my: -4, itemUnder: true,
      back: (p, v) => { if (v > 0) p.ball(-20, -70, 17, 13, '#6f5fa8', 3.8); },
      torso: (p, v, P) => {
        const s = Math.sin(P.step * 6.283) * 4 * P.stride; p.cel(`M-31 -42Q0 -34 31 -42Q42 -20 ${43 + s} -3Q${20 + s} 6 0 3Q${-20 + s} 6 ${-43 + s} -3Q-42 -20 -31 -42Z`, '#3f3a78', { x: -8 });
        if (!p.halo) { for (const [x, y, r] of [[-24, -20, 5], [-6, -12, 4], [14, -22, 5.5], [28, -10, 4], [3, -30, 3.4]]) star(p, x + s * 0.5, y, r, STAR, 0); p.path(`M${-41 + s} -9Q0 1 ${41 + s} -9`, null, 5, '#d9524c'); }
        p.cel('M-29 -70Q0 -84 29 -70Q38 -52 33 -38Q0 -26 -33 -38Q-38 -52 -29 -70Z', '#f3ead6', { x: -8 }); p.path('M-33 -41Q0 -28 33 -41', null, 9).path('M-33 -41Q0 -28 33 -41', null, 4.4, GOLD);
        if (v > 0) { p.cel('M-27 -73Q-6 -58 8 -44L20 -40Q30 -52 14 -78Q0 -82 -27 -73Z', '#d9524c', { lw: 3.6 }); if (P.phase > 1) star(p, 6, -56, 8, STAR, 3); } else p.path('M-24 -70Q4 -54 26 -44', null, 13).path('M-24 -70Q4 -54 26 -44', null, 7, '#d9524c'); },
      head: (p, v, P) => {
        p.ball(-22, -34, 14, 13, '#d5d3e2', 3.8); p.ball(0, -21, 28, 26, '#f3c4a4');
        p.cel('M-29 -22Q-32 -50 0 -51Q32 -50 30 -24Q14 -38 0 -37Q-16 -37 -29 -22Z', '#6f5fa8', { x: -5 }); if (!p.halo) for (const [x, y] of [[-17, -40], [0, -44], [17, -40]]) p.dot(x, y, 2.6, STAR, 0); p.path('M-27 -40l-12 -7l3 13zM-27 -36l-13 5l9 7z', '#6f5fa8', 3.2);
        if (v > 0) {
          if (!p.halo) p.path('M-7 -6q3 5 7 5M24 -7q-2 5 -5 6M2 -33l8 -2M15 -35l7 1', null, 2.2, '#b5785a'); eyes(p, 9, -19, 10.5, 1, P, { lid: '#f3c4a4' }); for (const e of [-1, 1]) p.ell(9 + e * 10.5, -19, 9, 9, null, 5).ell(9 + e * 10.5, -19, 9, 9, null, 2.2, GOLD); p.path('M7 -19L11 -19', null, 3, GOLD); p.path('M14 -13q5 5 -1 6', null, 2.6);
          mouth(p, 12, -2, 6.5, P.mouth); for (const [x, y] of [[-6, -10], [24, -10]]) if (!p.halo) p.ell(x, y, 5, 3, '#e98a7a', 0);
        } else p.path('M-18 -8Q0 2 18 -8', null, 3, '#b5785a');
      }, wpn: broom }) });

  // ---------------------------------------------------------------- ทวนเข็ม ผู้เฝ้าเมื่อวาน: หน้าปัดนาฬิกาลอยในเสื้อคลุม
  const [tm, tc] = K({ 'เข็มยาวเข็มสั้น': 'cross', 'ตีระฆังชั่วโมง': 'summon', 'เศษเวลา': 'sky' }, '#b5a0ff');
  def('ทวนเข็ม ผู้เฝ้าเมื่อวาน', { w: 54, h: 148, fly: 16, gait: 'float', walk: 1.2, idle: 2.4, melee: 'spit', meleeColor: '#d5c5ff', die: 'crumble', glow: '#b5a0ff', bits: GOLD, moves: tm, colors: tc, rest: { hF: [12, 12], hB: [-10, 14], wr: 0.3 },
    draw(p, P, v) {
      const a = P.step * 6.283, s = 5 * Math.sin(a), sway = 3 * Math.sin(a * 1 + 1);
      // เสื้อคลุมปลายขาดลอย
      p.cel(`M-34 -92Q0 -106 34 -92Q48 -50 ${44 + s} -12L${30 + s} -22L${18 + s} -2L${4 + s} -18L${-9 + s} 0L${-22 + s} -18L${-42 + s} -6Q-48 -52 -34 -92Z`, '#3a2f63', { x: -9 }); if (!p.halo) p.path(`M-30 -80Q-24 -44 ${-26 + s} -22M30 -80Q26 -46 ${26 + s} -28`, null, 3, '#221a40');
      if (v > 0) { p.cel(`M-13 -88L13 -88L${17 + sway} -28L${2 + sway} -14L${-13 + sway} -28Z`, '#1c1838', { lw: 3.4 }); const w = 0.5 * Math.sin(a * 2); p.at(1, -78, 1, q => { q.path('M0 0L0 40', null, 6).path('M0 0L0 40', null, 2.6, GOLD).ball(0, 46, 10, 10, GOLD, 3.4); star(q, 0, 46, 5, '#fff6dc', 0); }, w); }
      // มือถือเข็มนาฬิกา 2 เล่ม
      const hand = (side, h, len, wid) => { const x0 = 32 * side, y0 = -84, x1 = x0 + h[0] * 1.2 + side * 8, y1 = y0 + h[1] * 1.2; p.limb(x0, y0, (x0 + x1) / 2 + side * 10, (y0 + y1) / 2 + 8, x1, y1, 11, '#4d3f82'); p.at(x1, y1, 1, q => { q.cel(`M-${wid} 10L-${wid * 0.6} ${-len * 0.5}L-${wid * 1.6} ${-len * 0.66}L0 ${-len}L${wid * 1.6} ${-len * 0.66}L${wid * 0.6} ${-len * 0.5}L${wid} 10Z`, side > 0 ? '#e9e4ff' : GOLD, { x: -3, y: 0, lw: 3.6 }); if (side > 0) q.mark('tip', 0, -len); q.ball(0, 2, 9, 9, '#efe6d0', 3.2); }, side > 0 ? P.wr : -P.wr * 0.7 - 0.2); };
      if (v < 0) hand(1, P.hF, 74, 6); hand(-1, P.hB, 50, 6);
      // หน้าปัด
      p.at(2, -116, 1, q => {
        for (let i = 0; i < 12; i++) { const b = i * 0.5236 + a * 0.12, r = 39; q.path(`M${Math.cos(b - 0.1) * 33} ${Math.sin(b - 0.1) * 33}L${Math.cos(b - 0.07) * r} ${Math.sin(b - 0.07) * r}L${Math.cos(b + 0.07) * r} ${Math.sin(b + 0.07) * r}L${Math.cos(b + 0.1) * 33} ${Math.sin(b + 0.1) * 33}Z`, '#b9822e', 3); }
        q.ball(0, 0, 34, 34, GOLD, 4.2); q.ball(0, 0, 27, 27, v > 0 ? '#fff3dc' : '#8a6a34', 3.4);
        if (v > 0) {
          if (!q.halo) for (let i = 0; i < 12; i++) { const b = i * 0.5236; q.dot(Math.cos(b) * 22.5, Math.sin(b) * 22.5, i % 3 ? 1.5 : 2.6, '#6a4a2a', 0); }
          { const t = -a; q.path(`M0 2L${Math.cos(t) * 19} ${2 + Math.sin(t) * 19}`, null, 3, '#b9a07a'); q.path(`M0 2L${Math.cos(t * 2 + 2) * 12} ${2 + Math.sin(t * 2 + 2) * 12}`, null, 4, '#b9a07a'); }
          eyes(q, 4, -4, 9.5, 1.15, P, { c: '#ffffff', pupil: '#5a3fc0', lid: '#e9d3a8', cool: true }); mouth(q, 5, 9, 6.5, P.mouth);
          if (P.phase > 1) q.path('M-24 -8L-12 -3L-16 6L-6 12', null, 3, '#5a3fc0'); if (P.phase > 2) q.path('M20 -16L12 -9L18 0', null, 3, '#5a3fc0');
        } else { q.dot(0, 0, 10, '#b9822e', 3.2); q.path('M0 -10L0 -20M-9 5L-17 10M9 5L17 10', null, 4, LINE); }
        q.path('M-10 -36Q0 -56 12 -37', null, 7).path('M-10 -36Q0 -56 12 -37', null, 3, GOLD); q.mark('mouth', 14, 8).mark('top', 0, -50);
      }, P.head + P.lean * 0.4);
      if (v > 0) hand(1, P.hF, 74, 6);
    } });

  // ---------------------------------------------------------------- วาฬกลืนฟ้า: ท้องเป็นท้องฟ้ากลางคืน ลอยเหนือพื้น
  const [wm, wc] = K({ 'ฟาดหาง': 'bite', 'น้ำพุดาว': 'sky', 'ดำลงฟ้า': 'burrow', 'กลืนฟ้า': 'breath' }, '#8fd8ff');
  def('วาฬกลืนฟ้า', { w: 88, h: 112, fly: 12, gait: 'float', walk: 1.5, idle: 2.8, melee: 'bite', meleeColor: '#8fd8ff', die: 'drop', glow: '#8fd8ff', bits: '#8fd8ff', moves: wm, colors: wc,
    draw(p, P, v) {
      const a = P.step * 6.283, w = Math.sin(a), m = Math.max(P.mouth, 0.05);
      // หาง
      p.at(-70, -58, 1, q => { q.cel('M10 -16Q-14 -14 -26 -26Q-46 -44 -52 -22Q-44 -10 -28 -8Q-46 2 -48 20Q-30 22 -20 4Q-6 10 12 12Z', '#3f62a8', { x: -4, lw: 4 }); }, 0.22 * w - P.lean * 0.8);
      // ครีบหลังตัว
      p.at(-6, -30, 1, q => q.cel('M-14 -8Q-34 18 -22 30Q2 24 16 -2Z', '#35528f', { lw: 3.8 }), 0.2 * w);
      // ตัว
      p.cel('M-82 -58Q-70 -108 2 -110Q74 -108 84 -58Q86 -26 50 -14Q-20 -4 -56 -28Q-80 -42 -82 -58Z', '#4f7ac8', { x: -9, y: -8 });
      if (!p.halo) for (const [x, y, r] of [[-44, -84, 5], [-18, -98, 3.6], [-30, -70, 3], [14, -96, 4]]) star(p, x, y, r, '#d9ecff', 0);
      if (v > 0) {
        // ท้องฟ้าในปาก
        const y0 = -46 + 4 * m, o = 12 + 26 * m; p.cel(`M2 ${y0}Q44 ${y0 - 10} 84 ${y0 - 6}Q84 ${y0 + o} 50 ${y0 + o + 6}Q10 ${y0 + o + 4} 2 ${y0}Z`, '#1a1638', { lw: 4, dark: '#0e0b24' });
        if (!p.halo) { star(p, 34, y0 + o * 0.5, 4 + 3 * m, STAR, 0); star(p, 56, y0 + o * 0.35, 3 + 2 * m, '#fff6dc', 0); if (m > 0.4) star(p, 22, y0 + o * 0.45, 4, '#ff9dc4', 0); p.path(`M8 ${y0 + 1}l5 9l6 -10l6 9l6 -10l6 9l6 -10l6 9l6 -10l6 9l6 -10`, '#eaf4ff', 2.4); }
        p.cel(`M-34 ${y0 + 8}Q6 ${y0 + 12} 12 ${y0 + o}Q50 ${y0 + o + 14} 82 ${y0 + o - 8}Q74 ${y0 + o + 22} 34 ${y0 + o + 22}Q-18 ${y0 + o + 18} -34 ${y0 + 8}Z`, '#dcecff', { lw: 4 }); if (!p.halo) p.path(`M4 ${y0 + o + 3}Q8 ${y0 + o + 14} 18 ${y0 + o + 20}M26 ${y0 + o + 10}L32 ${y0 + o + 21}M50 ${y0 + o + 9}L52 ${y0 + o + 19}`, null, 2.6, '#8fb0dc');
        eyes(p, 40, -68, 17, 1.35, P, { c: '#fff6dc', pupil: '#2a2f6a', lid: '#4f7ac8' }); p.mark('mouth', 78, y0 + o * 0.5).mark('tip', 84, y0 + 6);
      } else { p.path('M-50 -60Q0 -44 58 -62', null, 4, '#35528f').path('M-30 -84Q0 -74 34 -86', null, 3.4, '#35528f'); p.mark('mouth', 78, -44).mark('tip', 84, -40); }
      p.at(26, -24, 1, q => q.cel('M-12 -6Q-26 22 -10 36Q14 26 16 -2Z', '#3f62a8', { lw: 4 }), -0.25 * w - P.lean * 0.6);
      // น้ำพุดาวบนหัว โตตามเฟส
      const f = 10 + 3 * w + 5 * (P.phase - 1); p.path(`M2 -108Q-2 ${-112 - f} -14 ${-116 - f}M6 -108Q12 ${-112 - f} 20 ${-117 - f}`, null, 8).path(`M2 -108Q-2 ${-112 - f} -14 ${-116 - f}M6 -108Q12 ${-112 - f} 20 ${-117 - f}`, null, 4, '#9fe8ff'); star(p, -16, -120 - f, 6, STAR, 2.6, a * 0.2); star(p, 22, -121 - f, 5, '#fff6dc', 2.4, -a * 0.2);
      if (P.phase > 2 && !p.halo) p.path('M-62 -74L-50 -66L-56 -56L-42 -50', null, 3, '#d9ecff'); p.mark('top', 2, -130);
    } });
})(typeof self !== 'undefined' ? self : globalThis);
