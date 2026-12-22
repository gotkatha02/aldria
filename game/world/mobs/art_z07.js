// art_z07.js — โซน 7 ทุ่งน้ำแข็งแสงเหนือ (ใบ 52)   v = 1 เห็นหน้า, -1 เห็นหลัง ทุกตัวหันขวา   วิธีวาดอยู่ใน game/mobs/README.md
(function (root) {
  const A = root.AldriaMobs, { eyes, dark, lite, mixHex } = A, S = Math.sin, C = Math.cos, TAU = 6.2832, HOT = '#fff3b0';
  const def = (name, o) => A.def(name, Object.assign(o, { name, rest: Object.assign({ hit: 0 }, o.rest) }));
  // ท่าที่ดัดจากท่ากลาง  ช่อง hit: ง้าง 0 → โดน 1 → เก็บมือ 0  ใช้คู่กับ angry แยกได้ว่าตอนนี้กำลังตีหรือกำลังเก็บมือ
  const style = (name, base, w, h, o) => { const b = A.STYLES[base]; A.STYLES[name] = Object.assign({}, b, o, { w: Object.assign({}, b.w, { hit: 0 }, w), h: Object.assign({}, b.h, { hit: 1 }, h) }); };
  const after = P => P.hit > 0 && Math.abs(P.hit - P.angry) < 1e-6;                          // จริง = โดนไปแล้ว กำลังเก็บมือ
  const soft = (p, a, fn) => { if (p.halo || a <= 0.02) return; const g = p.g, o = g.globalAlpha; g.globalAlpha = o * Math.min(1, a); fn(); g.globalAlpha = o; };
  const hot = (c, P, k) => mixHex(c, HOT, Math.round(P.angry * (k || 0.7) * 10) / 10);       // ส่วนที่จะตีสว่างขึ้นตอนง้าง
  const two = (p, d, w, c) => p.path(d, null, w + 4).path(d, null, w, c);                    // เส้นหนามีขอบ
  // เกล็ดหิมะหกแฉก
  const flake = (p, x, y, r, c, lw, rot, sq) => p.at(x, y, [1, sq || 1], q => { let d = ''; for (let i = 0; i < 6; i++) { const a = i * TAU / 6, u = C(a), v = S(a), k = r * 0.6, s = r * 0.26; d += `M0 0L${(u * r).toFixed(1)} ${(v * r).toFixed(1)}M${(u * k + C(a + 1) * s).toFixed(1)} ${(v * k + S(a + 1) * s).toFixed(1)}L${(u * k).toFixed(1)} ${(v * k).toFixed(1)}L${(u * k + C(a - 1) * s).toFixed(1)} ${(v * k + S(a - 1) * s).toFixed(1)}`; } q.path(d, null, lw, c); }, rot || 0);

  // ------------------------------------------------------------ เพนกวินลากเลื่อน: ชนแล้วตัวเองล้มกลิ้งตาลาย
  style('z07_sled', 'charge', { rot: -0.1, dx: -16, sy: 0.92, stride: 1 }, { rot: 0, dx: 18, sx: 1.04, sy: 1, lean: 0.1 });
  def('เพนกวินลากเลื่อน', { w: 36, h: 56, gait: 'crawl', walk: 0.55, melee: 'bite', die: 'fall', bits: '#ffffff', moves: { charge: 'z07_sled' }, colors: { charge: '#8fd8ff' },
    draw(p, P, v) {
      const a = P.step * TAU, run = P.stride, roll = after(P), tum = P.hit <= 0 ? 0 : roll ? 2.75 + (1 - P.hit) * 3.53 : P.hit * 2.75, dizzy = tum > 1.2 && tum < 5, up = Math.max(0, S(tum / 2)) * 15;
      // หิมะกระเด็นท้ายเลื่อน
      for (let i = 0; i < 4; i++) { const k = (P.step * 2 + i / 4) % 1; soft(p, run * (1 - k), () => p.dot(-34 - k * 22, -3 - S(k * 3.14) * 13 - i, 5.5 - 3 * k, '#ffffff', 2.4, '#7fa6cf')); }
      p.at(tum ? -9 * Math.min(1, up / 9) : 0, 0, 1, q => { two(q, 'M-31 -2L22 -2Q37 -2 34 -17Q32 -22 27 -19', 3.4, '#c94a4a'); q.path('M-22 -3l0 -7M4 -3l0 -7', null, 6).path('M-22 -3l0 -7M4 -3l0 -7', null, 2.4, '#c94a4a'); q.cel('M-33 -14L23 -14L27 -8L-33 -8Z', '#b87a48', { x: -2, y: -2, lw: 3.4 }).path('M-14 -13.5l0 5M8 -13.5l0 5', null, 2.2, '#7d4c2c'); }, 0.05 * S(a * 2) * run);
      p.at(0, -28 - up + S(a * 2) * run, 1, q => {
        const paddle = S(a) * (0.35 + 0.5 * run) - P.angry * 0.8;
        for (const e of [-1, 1]) q.at(-25, 6 + e * 3, 1, r => r.cel('M4 -4L-9 -9L-13 -3L-10 1L-14 5L-8 8L4 4Z', '#f39a3c', { x: -2, y: -1, lw: 3 }), 0.25 + 0.4 * S(a * 2 + e) * (run + P.angry * (dizzy ? 1 : 0)));
        if (v < 0) scarfTail(q, a, run);
        q.at(-2, 2, 1, r => r.cel('M-4 -3L4 -3Q7 12 -6 20Q-12 12 -4 -3Z', dark('#34508c', 0.2), { lw: 3 }), 0.9 + paddle);
        q.cel('M-28 6Q-30 -13 -8 -17Q14 -20 24 -8Q30 8 12 14L-14 14Q-26 14 -28 6Z', '#3f5fa6', { x: -5, y: -4, in: r => { r.ell(16, 13, 26, 12, '#ffffff', 0); r.path('M-20 -7Q-10 -14 2 -14', null, 3.4, '#6f8fd0'); } });
        q.at(16, -11, 1, h => {
          h.ball(0, 0, 17.5, 16.5, '#3f5fa6'); h.path('M-9 -10Q-4 -14 2 -14', null, 3.4, '#6f8fd0'); h.path('M-1 -16Q-3 -24 -9 -22M1 -16Q2 -24 8 -22', null, 3.4);
          if (v > 0) { h.path('M-7 3Q-9 -9 1 -8Q5 -8 6 -5Q8 -9 13 -7Q18 -3 16 6Q8 15 0 13Q-6 11 -7 3Z', '#ffffff', 0); eyes(h, 6, -1, 6, 0.74, dizzy ? Object.assign({}, P, { hurt: 1 }) : P); h.ell(-3.5, 6, 3, 2, '#ffaebb', 0).ell(14, 6, 2.6, 2, '#ffaebb', 0); const m = P.mouth * 5; h.path(`M3 5Q12 ${1 - m * 0.5} 22 ${5 - m * 0.6}Q12 8 4 8Z`, '#f39a3c', 2.8); if (m > 0.8) h.path(`M4 8L18 ${8 + m}Q10 ${12 + m} 4 9Z`, '#d9702a', 2.6); }
          h.mark('mouth', 20, 6).mark('tip', 24, 4).mark('top', 0, -26);
        }, P.head * 0.6);
        // ผ้าพันคอไหมพรม ต่อกันหลายลาย ไม่มีช่วงไหนซ้ำ
        q.path('M-3 -17Q-7 -1 5 9Q12 10 14 6Q4 -2 6 -17Q1 -20 -3 -17Z', '#e8505a', 3.2).path('M-3 -10l8 -2M-3 -5l8 -1', null, 2.6, '#ffe9b8').dot(3, 1, 1.7, '#ffe9b8', 0).dot(8, 6, 1.7, '#ffe9b8', 0); if (v > 0) scarfTail(q, a, run);
        q.at(-1, 3, 1, r => r.cel('M-4 -3L5 -3Q8 13 -5 21Q-12 12 -4 -3Z', '#4d70bd', { lw: 3 }), 0.55 - paddle);
      }, tum);
      if (dizzy) for (let i = 0; i < 3; i++) { const b = tum + i * 2.09; p.path(`M${(C(b) * 20 + 4).toFixed(1)} ${(-82 + S(b) * 7).toFixed(1)}l4 9l9 1l-7 6l2 9l-8 -5l-8 5l2 -9l-7 -6l9 -1z`, '#ffe27a', 2.4); }
    } });
  function scarfTail(q, a, run) { const w = S(a * 2) * 3 * (0.4 + run), w2 = S(a * 2 + 1.2) * 4 * (0.4 + run), y = 4 - run * 9; const d = `M-2 -13Q-14 ${-18 + w} -24 ${-13 + w - run * 3}L-40 ${-8 + w2 + y}L-37 ${-1 + w2 + y}L-22 ${-4 + w}Q-12 -9 -2 -6Z`; q.path(d, '#e8505a', 3.2); q.path(`M-12 ${-15 + w * 0.6}l0 7M-17 ${-15 + w * 0.8}l0 7`, null, 2.6, '#ffe9b8').path(`M-22 ${-12 + w}l4 6l-8 0z`, '#8fe0c0', 0).path(`M-28 ${-11 + w + y * 0.3}l2 7M-33 ${-9 + w2 + y * 0.7}l2 7`, null, 2.8, '#7ab8f0'); q.path(`M-39 ${-7 + w2 + y}l-6 0M-38 ${-3 + w2 + y}l-6 2`, null, 2.8); }

  // ------------------------------------------------------------ ตุ๊กตาหิมะหัวกลับ: เดินด้วยแขน ใช้ก้นเป็นเครื่องดีดหิมะ
  style('z07_fling', 'spit', { lean: -0.75, dx: 4, rot: -0.04, sx: 1, sy: 0.95, head: -0.2 }, { lean: 1.25, dx: 2, rot: 0.06, sx: 1, sy: 1, head: 0.15 }, { atk: 0.6 });
  def('ตุ๊กตาหิมะหัวกลับ', { w: 36, h: 100, gait: 'step', walk: 0.7, melee: 'z07_fling', meleeColor: '#dff3ff', die: 'crumble', bits: '#ffffff', moves: { fan: 'z07_fling' }, colors: { fan: '#8fd0ff' },
    draw(p, P, v) {
      const a = P.step * TAU, s = P.stride, L = P.lean * (P.dead ? 2 : 1), w = S(a) * (1.2 + 2 * s), mx = L * 9 + w * 0.5, tx = L * 27 + w, ty = -69 + Math.abs(L) * 7, SN = '#d3e6f8', SD = '#92b4dc', snow = (q, x, y, rx, ry) => { q.ell(x, y, rx, ry, SD, 0); const g = q.g; g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.clip(); q.ell(x - rx * 0.22, y - ry * 0.2, rx, ry, SN, 0).ell(x - rx * 0.4, y - ry * 0.42, rx * 0.62, ry * 0.52, '#f4faff', 0); g.restore(); q.ell(x, y, rx, ry, null); if (q.halo) q.ell(x, y, rx, ry, SN); };
      const twig = e => { const ph = a + (e > 0 ? 0 : 3.14), fx = 2 + e * 31 + S(ph) * 8 * s, fy = -1 - Math.max(0, C(ph)) * 9 * s, kx = mx + e * 36, ky = -46 - P.angry * 4; const d = `M${mx + e * 12} -45L${kx.toFixed(1)} ${ky.toFixed(1)}L${fx.toFixed(1)} ${fy.toFixed(1)}M${kx.toFixed(1)} ${ky.toFixed(1)}l${e * 8} -6M${fx.toFixed(1)} ${(fy - 3).toFixed(1)}l${e * 9} 3M${fx.toFixed(1)} ${(fy - 3).toFixed(1)}l${e * -6} 4`; two(p, d, 3.8, e * v > 0 ? '#8a5a38' : '#6e452b'); };
      twig(-v);
      p.at(2, -18, 1.26, q => {                                                                     // หัว กลับหัวอยู่ล่างสุด
        snow(q, 0, 0, 14.5, 13.5); if (v > 0) q.at(0, 0, 1, h => { eyes(h, -3, 0, 6, 0.82, P); h.path('M-7 6L-25 3Q-18 10 -7 10Z', '#f0883c', 2.8).path('M-14 5l-1 3', null, 1.8, '#c45f22'); const m = P.mouth * 4; if (m > 1) h.ell(-2, 11 - m * 0.2, 4, m * 0.7, '#5a1f33', 2.2); else for (const [x, y] of [[-8, 11], [-3, 12.4], [2, 11.4]]) h.dot(x, y, 1.5, A.LINE, 0); }, Math.PI);
      }, P.head);
      snow(p, mx, -45, 16, 13); p.path(`M${-11 + mx * 0.4} -38Q3 -31 ${16 + mx * 0.5} -38L${15 + mx * 0.4} -32Q3 -26 ${-10 + mx * 0.3} -32Z`, '#3f9a86', 3.2).path(`M${-3 + mx * 0.4} -34l0 5M${7 + mx * 0.4} -34l0 5`, null, 2.4, '#bff0d8'); p.at(-7 + mx * 0.3, -34, 1, q => q.path('M-3 -2L-16 4L-12 10L2 4Z', '#3f9a86', 3), 0.2 * S(a * 2)); if (v > 0) p.dot(mx + 6, -48, 2.2, A.LINE, 0);
      p.at(tx, ty, 1, q => {
        snow(q, 0, 0, 20.5, 17.5); if (v > 0) for (const y of [-3, 6]) q.dot(7, y, 2.4, A.LINE, 0); else q.path('M-5 3Q0 12 6 4', null, 3, SD);
        q.at(0, -13, 1, b => {                                                                   // ถังใส่ก้อนหิมะ
          const load = P.hit > 0.5 ? 0 : 1; b.ell(0, -16, 17, 5.5, '#7d2a33', 3); if (load) for (const [x, y, r] of [[-7, -18, 6.5], [7, -18, 6.5], [0, -22 - P.angry * 4, 7.5]]) b.dot(x, y, r, P.angry > 0.4 ? '#fffbe0' : '#f4faff', 2.8);
          b.cel('M-18 -16Q0 -9 18 -16L14 4Q0 9 -14 4Z', '#d9505a', { x: -4, y: -1 }).path('M-16.5 -9Q0 -2 16.5 -9', null, 3, '#f2c9a0'); two(b, 'M17 -14Q25 -4 12 1', 2, '#cfd6e6'); b.mark('tip', 2, -24).mark('top', 0, -34).mark('mouth', 2, -24);
        }, 0.08 * S(a + 1) * (1 - P.angry));
      }, L * 0.95);
      twig(v);
    } });

  // ------------------------------------------------------------ หมาป่าเกล็ดหิมะ: พักแล้วเกล็ดหิมะตกใส่จมูกจนจาม
  style('z07_pounce', 'swoop', { rot: 0.1, z: 0, dx: -16, sy: 0.82, sx: 1.08, mouth: 0.6, head: 0.12, lean: 0.2 }, { rot: -0.12, z: 14, dx: 24, sx: 1.12, sy: 1, mouth: 1, head: 0.1, stride: 0 });
  def('หมาป่าเกล็ดหิมะ', { w: 44, h: 80, gait: 'step', walk: 0.55, idle: 2.2, melee: 'bite', die: 'fall', bits: '#dff3ff', moves: { swoop: 'z07_pounce' }, colors: { swoop: '#a8e6ff' },
    draw(p, P, v) {
      const a = P.step * TAU, s = P.stride, B = '#6d97d2', B2 = '#5479b4', leap = P.style === 'z07_pounce' ? P.hit : 0, crouch = P.angry * (1 - P.hit) * (P.style === 'z07_pounce' ? 1 : 0.4);
      if (s) for (let i = 0; i < 3; i++) { const k = (P.step + i / 3) % 1; soft(p, (1 - k) * 0.9, () => flake(p, 4 - k * 52, i % 2 ? 4 : -3, 7.5, '#3fa8e0', 2.6, 0.3, 0.5)); }      // รอยเท้าดาวน้ำแข็ง
      const leg = (x, ph, far, front) => { const f = a + ph, fx = x + S(f) * 12 * s + leap * (front ? 16 : -18), fy = -2 - Math.max(0, C(f)) * 9 * s - leap * (front ? 16 : 2) + (far ? -4 : 0), c = far ? B2 : B; p.limb(x, -28 + crouch * 6, x + (front ? 5 : -9) + crouch * (front ? 6 : -8), -16 + (far ? -3 : 0), fx, fy - 3, 7.5, c); p.ell(fx + 3, fy - 0.5, 7.5, 5, '#e8f6ff', 3); };
      const tail = () => { const t = S(a + 0.6) * 5; for (let i = 0; i < 4; i++) { const k = (P.step + i / 4) % 1; soft(p, 0.95 - k, () => p.dot(-52 - k * 22 - s * k * 12, -52 - i * 3 + t * k + k * 14, 4.4 - 2 * k, '#ffffff', 2.2, '#6fa3d6')); } p.cel(`M-30 -36Q-40 -42 -42 ${-52 + t}Q-52 ${-50 + t} -54 ${-60 + t}Q-50 ${-70 + t} -42 ${-66 + t}Q-34 ${-74 + t} -29 ${-64 + t}Q-20 ${-62 + t} -23 -50Q-20 -42 -24 -34Z`, '#e3f3ff', { dark: '#9cc6ec', x: -4, y: -4 }); };
      const body = () => p.cel(`M-34 -30Q-38 -47 -22 -50Q-2 -54 14 -50Q24 -44 20 -28Q8 -18 -10 -22Q-30 -18 -34 -30Z`, B, { x: -4, y: -5, in: q => { q.ell(-6, -18, 26, 8, '#e3f3ff', 0); q.path('M-24 -42q4 -4 9 -4M-10 -44q4 -4 9 -4', null, 3, lite(B, 0.45)); } });
      // แผงคอ: วงขนฟูกับเกล็ดหิมะหกแฉกตัวใหญ่ซ้อนหลังหัว
      const mane = q => { const k = 1 + 0.03 * S(a) + 0.14 * P.angry, ice = mixHex('#7cc8f4', '#e9fbff', Math.round(P.angry * 8) / 10); let d = ''; for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + 0.52, u = C(b), w = S(b), m = r => `${(u * r).toFixed(1)} ${(w * r).toFixed(1)}`, tw = (r, L, e) => `M${m(r)}L${(u * r + C(b + e) * L).toFixed(1)} ${(w * r + S(b + e) * L).toFixed(1)}`; d += `M0 0L${m(37)}${tw(20, 13, 0.85)}${tw(20, 13, -0.85)}${tw(29, 8, 0.8)}${tw(29, 8, -0.8)}`; } q.at(0, 0, k, r => { r.path(d, null, 11).path(d, null, 6, ice).path(d, null, 2, '#ffffff'); let f = 'M'; for (let i = 0; i < 12; i++) { const b = i * TAU / 12, c = b + TAU / 24; f += `${i ? '' : (C(b) * 19).toFixed(1) + ' ' + (S(b) * 19).toFixed(1)}Q${(C(c) * 27).toFixed(1)} ${(S(c) * 27).toFixed(1)} ${(C(b + TAU / 12) * 19).toFixed(1)} ${(S(b + TAU / 12) * 19).toFixed(1)}`; } r.cel(f + 'Z', '#f1faff', { dark: '#aed4f2', x: -4, y: -4, lw: 3.4 }); }); };
      const head = q => {
        for (const e of [-1, 1]) q.at(e * 8 - 1, -12, 1, r => r.cel('M-6 4L-3 -15L7 2Z', B, { x: -2, lw: 3.2 }).path('M-2 0L-1 -7L3 1Z', '#f0a8b8', 0), e * 0.25 - P.angry * 0.5);
        q.cel('M-15 4Q-18 -13 0 -14Q13 -14 16 -3Q28 -2 29 4Q28 11 16 11Q2 17 -9 12Q-15 9 -15 4Z', B, { x: -3, y: -3, in: r => { if (v > 0) r.path('M-14 9Q0 0 10 2Q22 0 32 4L30 16L-14 18Z', '#f1faff', 0); } });
        if (v > 0) { const m = P.mouth; if (m > 0.15) q.path(`M10 8L27 6L${23} ${9 + 11 * m}Q14 ${13 + 9 * m} 8 11Z`, '#7a2538', 3).path('M22 7l1.5 6l3 -6zM13 8l2 5l3 -5z', '#fff', 1.8); else if (!P.dead) q.path('M12 9Q20 11 26 7', null, 2.6); q.ell(28, 1, 4, 3.2, A.LINE, 0); eyes(q, 5, -4, 6.5, 0.82, P, { c: '#ffe27a', lid: B }); }
        else q.path('M-6 -6q6 5 12 0', null, 2.6, B2);
        q.mark('mouth', 26, 8).mark('tip', 30, 6).mark('top', 0, -36);
      };
      const HX = 20 + P.lean * 10, HY = -52 + crouch * 9 + (v < 0 ? -4 : 0);
      leg(-27, 1.6, v > 0, 0); leg(10, 4.7, v > 0, 1);
      if (v > 0) { tail(); body(); leg(-20, 4.7, 0, 0); leg(4, 1.6, 0, 1); p.at(HX - 3, HY + 3, 1, mane, 0.1 * S(a)); p.at(HX, HY + 2, 1.06, head, P.head * 0.7); }
      else { p.at(HX + 4, HY, 1, head, P.head * 0.7); p.at(HX - 4, HY + 4, 1, mane, 0.1 * S(a)); body(); leg(-20, 4.7, 0, 0); leg(4, 1.6, 0, 1); tail(); }
      if (v > 0 && !s && !P.angry && !P.dead && !P.hurt) { const k = Math.min(1, P.step / 0.72); soft(p, P.step > 0.86 ? 0 : 1, () => flake(p, 60 - k * 11 + S(k * 9) * 5, -96 + k * 43, 6.5, '#ffffff', 5.5, k * 3)); soft(p, P.step > 0.86 ? 0 : 1, () => flake(p, 60 - k * 11 + S(k * 9) * 5, -96 + k * 43, 6.5, '#4fb4ea', 2.4, k * 3)); if (P.step > 0.86) p.path('M54 -50l9 -4M55 -45l11 1M53 -40l8 5', null, 3, '#5fb8ea'); }
    } });

  // ------------------------------------------------------------ วอลรัสงาระฆัง: โล่คือแผ่นน้ำแข็งเจาะรูตกปลา มีปลาหน้าเหวอติดอยู่
  const iceDisc = (p, P, r) => { const c = hot('#a9e2f7', P, 0.45); p.ball(0, 0, r, r, c, 4.4); p.dot(0, 0, r * 0.78, null, 2.4, '#e9fbff'); p.at(0, 1, r / 30, q => { q.cel('M-15 0Q-5 -12 10 -6Q16 -2 16 0Q16 4 10 6Q-5 12 -15 0L-24 -8L-22 0L-24 8Z', '#f59a55', { x: -2, y: -2, lw: 3 }); q.dot(8, -2, 3.6, '#fff', 2).dot(8.6, -2, 1.5, A.LINE, 0).ell(15, 2, 1.8, 2.6, '#7a2538', 1.8); }); p.path(`M${-r * 0.62} ${-r * 0.3}L${-r * 0.25} ${-r * 0.68}M${-r * 0.66} ${-r * 0.02}L${-r * 0.5} ${-r * 0.18}`, null, 4, '#ffffff'); };
  def('วอลรัสงาระฆัง', { w: 56, h: 130, gait: 'heavy', walk: 1.05, idle: 2.2, melee: 'melee', die: 'crumble', bits: '#a9e2f7', colors: { slam: '#bfeaff', shield: '#8fdcff' }, rest: { hF: [10, 24], hB: [-8, 24] },
    draw(p, P, v) {
      const a = P.step * TAU, s = P.stride, F = '#a8706c', F2 = '#8a5558', shield = P.style === 'shield' && P.angry > 0.25, ring = S(a * 2) * (0.12 + 0.2 * s) + (P.style === 'slam' ? S(P.angry * 9) * 0.5 : 0) + P.lean * 0.9;
      const arm = e => { const h = e > 0 ? P.hF : P.hB, up = e < 0 && shield, x0 = up ? 6 : e > 0 ? 45 : -40, y0 = up ? -46 : -54, x1 = x0 + h[0] * 1.15, y1 = y0 + h[1] * 1.3; p.limb(x0, y0, x0 + e * 13, (y0 + y1) / 2 + 2, x1, y1, 19, e * v > 0 ? F : F2); p.at(x1, y1, 1, q => q.cel('M-9 -10L9 -10Q19 4 15 17L8 12L4 19L-2 13L-8 18L-13 9Q-15 -2 -9 -10Z', e * v > 0 ? F : F2, { x: -4, lw: 3.8 }), Math.atan2(y1 - y0, x1 - x0) - 1.57); if (e > 0) p.mark('tip', x1 + 6, y1 + 6).mark('hand', x1, y1); else p.mark('handB', x1, y1); if (e < 0 && shield) p.at(x1 + 6, y1 - 4, [0.86, 1], q => iceDisc(q, P, 36)); };
      const disc = () => { if (!shield) p.at(v > 0 ? -34 : -6, v > 0 ? -72 : -54, v > 0 ? 0.86 : 1, q => { iceDisc(q, { angry: 0 }, 31); if (v < 0) two(q, 'M-24 -22L24 22M24 -22L-24 22', 3.4, '#8a5a38'); }, 0.04 * S(a)); };
      const head = q => {
        if (v < 0) { tusks(q); }
        q.ball(0, 0, 31, 26, F); if (v > 0) { q.path('M-22 -4q5 -4 10 -3', null, 3, F2); eyes(q, 9, -3, 12, 1.25, P, { lid: F, cool: true }); tusks(q); for (const e of [-1, 1]) { q.ball(9 + e * 9, 13, 12, 9.5, '#efcdb8', 3.6); for (const [x, y] of [[-3, -1], [2, 2], [-2, 4]]) q.dot(9 + e * 9 + x, 13 + y, 1.3, '#a5766a', 0); }
          for (const e of [-1, 1]) q.at(9 + e * 3, 17, [e, 1], r => r.cel(`M0 -4Q12 -6 22 ${2 + S(a) * 2}Q28 5 31 13Q23 10 19 13Q15 9 12 12Q7 8 1 6Z`, '#fff7e6', { dark: '#d9c4b0', x: -2, y: -2, lw: 3.2 }), e * 0.1 * S(a + 1) - 0.08 * P.angry * e); q.path('M2 4Q9 -1 16 4Q15 10 9 10Q3 10 2 4Z', '#4a2c34', 0); if (P.mouth > 0.3) q.ell(9, 27, 7, 7 * P.mouth, '#5a1f33', 3); }
        // หมวกขนสัตว์ ปีกหูปลิวตามแรง
        const fl = 0.12 * S(a) + P.lean * 0.5 + (P.hit || 0); for (const e of [-1, 1]) q.at(e * 29, -20, 1, r => r.cel('M-8 -4L8 -4Q12 14 5 27Q-2 31 -7 26Q-12 12 -8 -4Z', '#f5e4c4', { dark: '#d3b78f', x: -3, lw: 3.6 }), -e * (0.1 + Math.abs(fl)) - 0.5 * e * P.angry * (P.style === 'slam' ? 1 : 0.2)); q.at(0, -9, 1, q => { q.cel('M-29 -16Q-28 -44 0 -46Q28 -44 29 -16Q0 -8 -29 -16Z', '#c94a4a', { x: -5 }).path('M0 -45L0 -20', null, 3, '#8f2f38'); q.cel('M-34 -12Q-37 -27 -26 -26Q-20 -32 -11 -28Q0 -34 10 -28Q20 -32 26 -26Q37 -27 34 -12Q24 -6 14 -11Q0 -6 -12 -11Q-24 -6 -34 -12Z', '#f5e4c4', { dark: '#d3b78f', x: -4, y: -4 }); q.ball(0, -48, 7, 6.5, '#f5e4c4', 3.4); });
        q.mark('top', 0, -64).mark('mouth', 26, 14);
      };
      const tusks = q => { for (const e of [-1, 1]) q.at(9 + e * 13, 20, 1, r => { r.cel('M-6 -4L6 -4Q6 20 1 36Q-5 20 -6 -4Z', '#fff3d6', { dark: '#d9bf98', x: -3, y: 0, lw: 3.4 }); r.at(1, 30, 1, b => { b.path('M-5 -4L6 -4', null, 5.6).path('M-5 -4L6 -4', null, 2.4, '#c94a4a'); b.at(0, -2, 1, c => { c.path('M0 0L0 5', null, 3); c.dot(S(ring * 5) * 3, 22, 3.6, '#4f9fc8', 2.6); c.cel('M-9 20Q-5 15 -5 9Q-4 4 0 4Q4 4 5 9Q5 15 9 20Q0 24 -9 20Z', hot('#9be2fb', P, 0.8), { dark: '#5fb4dc', x: -3, lw: 3 }).path('M-2 8l-1 6', null, 2.4, '#ffffff'); }, ring * (e > 0 ? 1 : 0.8)); if (P.style === 'slam' && P.angry > 0.2) soft(b, P.angry, () => b.path('M-14 14q-4 5 0 10M14 14q4 5 0 10', null, 2.8, '#3fa8dc')); }); }); };
      for (const e of [-1, 1]) p.at(-44 + e * 6, -4, 1, q => q.cel('M8 -7Q-8 -14 -20 -8L-14 -3L-21 2Q-8 8 8 5Z', e < 0 ? F2 : F, { lw: 3.6 }), 0.1 * S(a + e) + e * 0.12);
      if (v > 0) disc(); if (!(shield && v > 0)) arm(-v); if (shield && v < 0) arm(1);
      p.cel('M-47 -4Q-60 -42 -36 -76Q-16 -98 12 -94Q40 -88 46 -50Q50 -16 42 -3Q0 8 -47 -4Z', F, { x: -8, y: -6, in: q => { if (v > 0) q.ell(16, -26, 30, 34, '#d9a896', 0).path('M-6 -30Q16 -20 40 -32M-6 -14Q16 -4 40 -16', null, 3, '#b07d72'); q.path('M-42 -52Q-40 -66 -28 -76', null, 5, '#c79088'); } }); if (v > 0) p.path('M-34 -18q7 3 12 0M-38 -34q6 3 10 1', null, 3, F2); if (v < 0) disc();
      if (v > 0) { p.at(12, -78, 1, head, P.head * 0.6 + P.lean * 0.4); arm(1); if (shield) arm(-1); } else { p.at(12, -82, 1, head, P.head * 0.6 + P.lean * 0.4); if (shield) arm(-1); }
      if (v < 0) { p.cel('M-46 -8Q-54 -34 -42 -60Q-20 -40 8 -44Q36 -46 46 -40Q48 -14 42 -3Q0 8 -46 -8Z', F, { x: -8, y: -6 }); disc(); }
    } });

  // ------------------------------------------------------------ เจ้าถิ่น: แมมมอธแสงเหนือ มีเพนกวินจิ๋วนั่งตกปลาอยู่บนหลัง
  const CALM = ['#8af5c8', '#4fdcb6', '#38b0c0', '#5a86dc', '#8b6ce4', '#6a4cc0'], RAGE = ['#fff0c0', '#ff9ec8', '#f062b8', '#b04ae0', '#7434cc', '#4a249c'];
  // เจ้าถิ่นวาดสดราว 200 เส้นต่อเฟรม หนักบนมือถือ จึงวาดลงแผ่นพักราว 16 ครั้งต่อวินาที แล้วแปะซ้ำ  ท่าเปลี่ยนเมื่อไรวาดใหม่ทันที  box = กรอบภาพ
  const live = (box, draw) => { const memo = new WeakMap(); return (p, P, v) => {
    const g = p.g, cv = g.canvas; if (typeof OffscreenCanvas === 'undefined' || !cv || typeof cv.width !== 'number' || p.halo) return draw(p, P, v);
    const T = g.getTransform(), s = Math.ceil(Math.max(Math.hypot(T.a, T.b) / P.sx, Math.hypot(T.c, T.d) / P.sy) * 16 - 0.01) / 16, now = performance.now(), w = Math.ceil((box[2] - box[0]) * s), h = Math.ceil((box[3] - box[1]) * s);
    const key = [P.style, v, P.dead, P.hurt, P.eye < 0.5, P.phase, Math.round(P.hp * 20), p.tint, p.k, w].join('|'), pose = [P.hF[0], P.hF[1], P.hB[0], P.hB[1], P.wr * 30, P.lean * 60, P.head * 60, P.mouth * 20, P.angry * 20, (P.hit || 0) * 20, S(P.step * TAU) * 6, C(P.step * TAU) * 6]; let m = memo.get(p);
    if (!m || m.key !== key || now - m.t > 62 || pose.some((x, i) => Math.abs(x - m.pose[i]) > 3)) {
      if (!m || m.w !== w || m.h !== h) { const c = new OffscreenCanvas(w, h); memo.set(p, m = { w, h, c, q: new A.Pen(c.getContext('2d')) }); }
      const q = m.q; q.g.setTransform(1, 0, 0, 1, 0, 0); q.g.clearRect(0, 0, w, h); q.g.setTransform(s, 0, 0, s, -box[0] * s, -box[1] * s); q.lw = p.lw; q.k = p.k; q.tint = p.tint; q.begin(); draw(q, P, v); m.key = key; m.pose = pose; m.t = now;
    }
    g.drawImage(m.c, box[0], box[1], w / s, h / s); Object.assign(p.marks, m.q.marks);
  }; };
  const clock = p => p.tint && p.tint === A.FX.TINT.freeze ? 0 : (typeof performance === 'undefined' ? 0 : performance.now()) / 1000;      // เจ้าถิ่นวาดสด ของที่ปลิวจึงขยับได้แม้ตอนง้าง (โดนแช่แข็งแล้วหยุด)
  style('z07_rear', 'slam', { rot: -0.3, z: 12, sx: 1, sy: 1.02, dx: -6, hF: [16, -26], head: -0.1, lean: 0 }, { rot: 0.07, z: 0, sx: 1.08, sy: 0.9, hF: [14, 14], head: 0.14, lean: 0.1 });
  style('z07_gore', 'charge', { rot: 0.05, dx: -16, sy: 0.93, sx: 1.03, hF: [-6, 14], head: 0.34, lean: 0.3 }, { rot: -0.03, dx: 18, hF: [22, 0], head: 0.06, lean: 0.36, sx: 1.06, sy: 0.97 });
  style('z07_aurora', 'sky', { hF: [4, -42], rot: -0.06, head: -0.26, lean: -0.05, sx: 1, sy: 1.04 }, { hF: [26, 10], rot: 0.05, head: 0.2, lean: 0.1 });
  style('z07_swing', 'melee', { hF: [-22, 2], rot: -0.06, dx: -8, head: -0.2, lean: 0, sx: 1, sy: 1 }, { hF: [34, -4], rot: 0.05, dx: 10, head: 0.16, lean: 0.1, sx: 1.03, sy: 0.98 });
  def('แมมมอธแสงเหนือ', { w: 82, h: 138, gait: 'heavy', walk: 1.2, idle: 2.6, melee: 'z07_swing', die: 'crumble', glow: '#7af0c0', bits: '#8af5c8', moves: { slam: 'z07_rear', charge: 'z07_gore', meteor: 'z07_aurora' }, colors: { slam: '#a8e8ff', charge: '#7af0c0', meteor: '#b08aff' },
    draw: live([-130, -200, 175, 46], (p, P, v) => {
      const t = clock(p), fr = Math.floor(t * 14) % 56 / 56, a = P.step * TAU, s = P.stride, low = Math.max(P.phase >= 2 ? 1 : 0, Math.min(1, Math.max(0, (0.55 - P.hp) * 10))), rage = low * 0.86, pulse = 0.5 + 0.5 * S(t * 4), bright = P.style === 'z07_aurora' ? P.angry * 0.26 : P.angry * 0.08;
      const col = CALM.map((c, i) => mixHex(mixHex(c, RAGE[i], rage), '#ffffff', bright)), ice = hot(low > 0.5 ? '#ffd6f2' : '#c4f0ff', P, 0.55), n1 = x => x.toFixed(1);
      // แถบแสงเหนือไหลในขน: คลื่น 6 ชั้น วนครบรอบทุก 4 วินาที
      const bands = (y0, y1, seed, x0, x1) => q => { for (let i = 1; i < 6; i++) { const y = y0 + (y1 - y0) * i / 6; let d = `M${x0} 40L${x0} ${n1(y)}`; for (let x = x0; x < x1; x += 22) d += `Q${x + 11} ${n1(y - 9 + 7 * S(fr * TAU + i * 1.3 + seed + x * 0.05))} ${x + 22} ${n1(y + 5 * S(fr * TAU + i + seed + x * 0.03))}`; q.path(d + `L${x1 + 22} 40Z`, col[i], 0); } };
      const strands = (q, L, c) => { let d = ''; for (const [x, y] of L) d += `M${x} ${y}q-1 7 -5 12`; q.path(d, null, 3.4, c); };
      const leg = (x, ph, far) => { const f = a + ph, fx = x + S(f) * 11 * s, fy = -2 - Math.max(0, C(f)) * 9 * s - (far ? 6 : 0), c = far ? mixHex(col[5], '#2a1238', 0.55) : mixHex(col[5], '#2a1238', 0.32); p.limb(x, -44, x + 1, -24, fx, fy - 9, 25, c); p.at(fx, fy, 1, q => { q.cel('M-15 -12Q-17 1 -12 2L14 2Q18 0 15 -12Q0 -8 -15 -12Z', c, { x: -4, lw: 4 }); for (const e of [-7, 2, 11]) q.path(`M${e - 4} 2.5Q${e} -5 ${e + 4} 2.5Z`, '#dff6ff', 2.6); }); };
      // ขนยาวชายครุย
      const fringe = (x0, x1, y, L, n, seed) => { let d = ''; const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + i * w, sw = 4 * S(fr * TAU + i * 0.9 + seed) + 5 * s * S(a + i * 0.5); d += `Q${n1(x + w * 0.25)} ${n1(y + L * 0.5)} ${n1(x + w * 0.5 + sw)} ${n1(y + L * (0.8 + 0.3 * (i % 2)))}Q${n1(x + w * 0.75)} ${n1(y + L * 0.35)} ${n1(x + w)} ${y}`; } return d; };
      const body = () => {
        p.cel(`M48 -50${fringe(48, -76, -40, 26, 8, 0)}Q-92 -70 -72 -98Q-50 -124 -20 -116Q0 -126 24 -118Q50 -108 48 -50Z`, col[0], { dark: mixHex(col[5], '#2a1238', 0.35), x: -7, y: -5, in: bands(-126, -18, 0, -96, 60) });
        strands(p, [[-60, -78], [-44, -66], [-28, -80], [-10, -66], [-52, -52], [-34, -44], [-4, -46], [-66, -60]], mixHex(col[1], '#ffffff', 0.5));
      };
      const hill = () => {
        const shake = low * 3 * S(t * 40) * (P.angry ? 1 : 0.25), slip = low * 7;
        for (const [x, y, k, w] of [[-4, -117, 0.86, 0.03], [-24, -119, 1.14, 0.02]]) p.at(x, y + 3, k, q => { q.path('M-3 0l6 0l0 8l-6 0z', '#7d4c2c', 3); for (const [yy, ww] of [[0, 15], [-11, 12], [-21, 8.5]]) q.cel(`M${-ww} ${yy}L0 ${yy - 18}L${ww} ${yy}Q0 ${yy + 4} ${-ww} ${yy}Z`, '#2f8a6a', { x: -3, lw: 3.2 }).path(`M${-ww * 0.52} ${yy - 8}L0 ${yy - 18}L${ww * 0.52} ${yy - 8}L${ww * 0.2} ${yy - 6}L0 ${yy - 10}L${-ww * 0.2} ${yy - 5}Z`, '#ffffff', 0); }, w * S(t * 1.6 + x) + low * 0.18 + P.rot * -0.3);
        p.cel(`M-76 ${-94 + slip}Q-72 -116 -48 -118Q-22 -128 6 -122Q26 -120 32 -108Q22 -103 17 ${-98 + slip}Q9 -107 1 ${-101 + slip}Q-6 ${-92 + slip * 2} -13 -104Q-24 -109 -31 ${-98 + slip * 1.6}Q-40 -107 -48 ${-100 + slip}Q-58 ${-90 + slip * 2} -64 -98Q-71 -99 -76 ${-94 + slip}Z`, '#ffffff', { dark: '#bcd8f2', x: -5, y: -5, lw: 4 });
        // เพนกวินจิ๋วตกปลา ตอนเลือดต่ำมุดหิมะเหลือแต่ตา
        p.at(-54 + shake, -114 + low * 9, 1.12, q => {
          if (low < 0.5) { const bob = S(t * 2.2) * 2; q.path(`M-5 -9Q-14 -24 -22 -15`, null, 5.4).path(`M-5 -9Q-14 -24 -22 -15`, null, 2.2, '#b87a48'); if (v > 0) { q.path(`M-22 -15L-22 ${32 + bob}`, null, 1.8, '#5b6b8a'); q.at(-22, 40 + bob, 0.72, r => r.cel('M0 -10Q9 -2 3 10L8 17L0 14L-8 17L-3 10Q-9 -2 0 -10Z', '#ffa35c', { x: -2, lw: 4 }), 0.25 * S(t * 3)); } }
          q.cel('M-10 1Q-13 -22 0 -23Q13 -22 10 1Z', '#3f5fa6', { x: -2, lw: 3.4 }); if (v > 0) { q.ell(2, -6, 6.5, 8, '#ffffff', 0); q.dot(-1.5, -15, 2 + low, '#fff', 1.6).dot(5, -15, 2 + low, '#fff', 1.6).dot(-1, -15, 1, A.LINE, 0).dot(5.5, -15, 1, A.LINE, 0).path('M0 -11L6 -11L4 -7Z', '#f39a3c', 1.8); } q.path('M-7 -20L8 -20L4 -28L-4 -28Z', '#e8505a', 2.8);
        });
        if (low > 0.5) p.path('M-74 -106Q-66 -118 -54 -112Q-42 -120 -34 -110Q-52 -100 -74 -106Z', '#ffffff', 3.2);
      };
      const tail = () => p.at(-76, -82, 1, q => { q.limb(0, 0, -16, 8, -18, 26, 6, col[2]); q.cel('M-24 24L-12 22L-10 40L-15 36L-19 46L-22 36L-28 40Z', col[0], { x: -2, lw: 3.6 }); }, 0.2 * S(t * 2.4) + 0.2 * S(a) * s);
      const tusk = (q, x, y, k) => q.at(x, y, k, r => { r.cel('M-9 -6L9 -8Q14 22 34 22Q52 20 54 -8Q64 24 42 38Q8 48 -9 -6Z', ice, { dark: low > 0.5 ? '#d884c8' : '#6cc0e6', x: -5, y: -6, lw: 4.2 }).path('M-1 0Q6 28 28 31M36 30L46 20M14 18l8 12', null, 2.8, '#ffffff'); if (low > 0.5) r.path('M4 14l7 3l-1 7l8 4', null, 3, '#ff5ab0'); });
      const head = q => {
        const ear = (x, k) => q.at(x, -8, [k, 1], r => r.cel('M4 -14Q-20 -20 -24 2Q-22 22 -8 26Q-2 16 4 14Z', mixHex(col[3], '#2a1238', 0.1), { x: -3, lw: 4 }), (0.12 * S(t * 1.7) + 0.35 * P.angry) * (k > 0 ? 1 : -1));
        const trunk = () => { const h = P.hF, tx = 27 + (h[0] - 7) * 1.35, ty = 66 + (h[1] - 19) * 2 + 2 * S(t * 2), cx = 48 + (h[0] - 7) * 0.7 + 4 * S(t * 1.8), cy = 30 + (h[1] - 19) * 0.45; q.limb(14, 6, cx, cy, tx, ty, 17, mixHex(col[2], col[3], 0.5), mixHex(col[3], '#2a1238', 0.12)); q.ball(tx, ty, 10.5, 9, mixHex(col[2], '#ffffff', 0.25), 3.8); if (v > 0) q.dot(tx + 2, ty + 1, 2.2, A.LINE, 0).dot(tx + 6.5, ty - 1, 1.8, A.LINE, 0);
          for (let i = 0; i < 4; i++) { const k = (t * 0.55 + i / 4) % 1; soft(q, (1 - k) * (0.5 + 0.3 * low), () => q.dot(tx + 12 + k * 34, ty - k * 20 - S(k * 6 + i) * 4, 4 + 9 * k, low > 0.5 ? '#ffd0ee' : '#f2fbff', 2, low > 0.5 ? '#c060b0' : '#8fb8e0')); } q.mark('tip', tx + 8, ty).mark('hand', tx, ty).mark('mouth', tx + 8, ty); };
        ear(-24, 1.05); if (v < 0) { tusk(q, 18, 16, 0.86); trunk(); }
        q.cel(`M-28 16Q-40 -14 -22 -34Q-14 -52 6 -50Q26 -48 34 -28Q40 -6 30 14Q22 26 10 22Q-10 32 -28 16Z`, col[0], { dark: mixHex(col[5], '#2a1238', 0.35), x: -6, y: -5, in: bands(-56, 40, 2, -44, 40) });
        q.at(4, -46, 1, r => r.cel('M-20 10Q-24 -8 -12 -12Q-10 -22 0 -18Q8 -28 14 -16Q26 -14 20 2Q14 12 8 4Q2 14 -4 5Q-12 16 -20 10Z', mixHex(col[0], '#ffffff', 0.35), { dark: col[1], x: -4, y: -4, lw: 4 }), 0.06 * S(t * 2));
        if (v > 0) { if (low > 0.5 && !P.dead) for (const e of [-1, 1]) q.ell(9 + e * 13, -14, 10, 9, '#2c0f3c', 0); eyes(q, 9, -14, 13, low > 0.5 ? 1.2 : 1.35, P, { lid: col[1], glow: low > 0.5 ? mixHex('#ffd23c', '#ffffff', pulse * 0.6) : null }); if (low > 0.5 && !P.dead) q.path('M-18 -30L6 -21M36 -30L12 -21', null, 7); tusk(q, 20, 14, 0.95); q.at(-4, 16, [-0.72, 0.86], r => tusk(r, 0, 0, 1)); trunk(); strands(q, [[-20, 0], [-14, 12]], mixHex(col[1], '#ffffff', 0.5)); } else strands(q, [[-14, -14], [4, -20], [18, -10], [-4, 2]], mixHex(col[1], '#ffffff', 0.5));
        q.mark('top', 4, -74);
      };
      const HX = 46 + P.lean * 10, HY = -88 + P.lean * 16;
      // ม่านแสงเหนือลอยเหนือหลังตอนเรียกดาวตกหรือเลือดต่ำ
      const veil = P.style === 'z07_aurora' ? P.angry : low * 0.55; if (veil > 0.05) for (let i = 0; i < 7; i++) { const x = -78 + i * 24, h = 46 + 18 * S(t * 2 + i * 1.1); soft(p, veil * (0.34 + 0.2 * S(t * 3 + i)), () => p.poly([[x, -104], [x + 26, -108], [x + 30 + 6 * S(t + i), -124 - h], [x + 4 + 6 * S(t + i), -118 - h]], col[i % 5], 0)); }
      leg(-46, 1.6, 1); leg(30, 4.7, 1);
      if (v > 0) { tail(); leg(-60, 4.7, 0); leg(14, 1.6, 0); body(); hill(); p.at(HX, HY, 1, head, P.head); }
      else { p.at(HX + 6, HY - 12, 0.94, head, P.head); leg(14, 1.6, 0); leg(-60, 4.7, 0); body(); hill(); tail(); }
    }) });
})(typeof self !== 'undefined' ? self : globalThis);

// กรอบภาพ สร้างโดย set3/tools/boxes.js ห้ามแก้มือ
(function (A) { Object.assign(A.BOXES = A.BOXES || {}, {
  "เพนกวินลากเลื่อน": {"idle|":[-53,-70,46,8],"walk|":[-57,-71,46,9],"hurt|":[-53,-70,46,8],"die|":[-53,-70,46,8],"wind|bite":[-53,-70,46,8],"strike|bite":[-53,-71,46,8],"recover|bite":[-53,-71,46,8],"wind|z07_sled":[-57,-70,46,8],"strike|z07_sled":[-57,-97,53,8],"recover|z07_sled":[-57,-97,53,13]},
  "ตุ๊กตาหิมะหัวกลับ": {"idle|":[-55,-119,55,10],"walk|":[-56,-119,60,10],"hurt|":[-56,-119,54,10],"die|":[-54,-119,60,10],"wind|z07_fling":[-61,-119,54,10],"strike|z07_fling":[-61,-122,77,10],"recover|z07_fling":[-54,-119,77,10]},
  "หมาป่าเกล็ดหิมะ": {"idle|":[-77,-107,74,10],"walk|":[-87,-102,65,11],"hurt|":[-75,-101,62,10],"die|":[-75,-101,62,10],"wind|bite":[-75,-107,72,10],"strike|bite":[-75,-104,70,10],"recover|bite":[-75,-107,72,10],"wind|z07_pounce":[-75,-107,72,15],"strike|z07_pounce":[-75,-107,70,15],"recover|z07_pounce":[-75,-107,72,10]},
  "วอลรัสงาระฆัง": {"idle|":[-80,-154,85,12],"walk|":[-81,-154,95,14],"hurt|":[-84,-154,85,12],"die|":[-80,-154,93,12],"wind|melee":[-80,-154,85,12],"strike|melee":[-84,-154,102,12],"recover|melee":[-84,-154,102,12],"wind|slam":[-80,-154,86,12],"strike|slam":[-80,-154,99,12],"recover|slam":[-80,-154,99,12],"wind|shield":[-80,-154,89,12],"strike|shield":[-80,-153,99,12],"recover|shield":[-80,-154,99,12]}
}); })((typeof self !== 'undefined' ? self : globalThis).AldriaMobs);
