// bosses.js — ฉากเปิดตัวบอส 7 ตัว  แต่ละตัวเป็นข้อมูล: จังหวะ (cues) ของข้างหลัง (back) ข้างหน้า (front) และท่าขึ้นของชื่อ (letter)
//   dur วินาทีทั้งฉาก  name วินาทีที่ชื่อขึ้น  hits [เวลา, แรงสั่น]  cues [เวลา, f(s)]  move(t) ตำแหน่งบอสเทียบจุดยืน
//   back(p, s, t, m) front(p, s, t, m)  พิกัด 0, 0 = เท้าบอส หน่วยโลก  m = { h สูง, r กว้าง, mouth, top }  s = ฉาก (s.mob s.hero s.sound s.still)
(function (root) {
  const A = root.AldriaScenes = root.AldriaScenes || {}, { LINE, PAPER, TAU, SIN, cl, lerp, span, ease, out, pop, rnd, star, spark, alpha, shard, glow, ring, dust, drift, leaf, petal, coin, text } = A.U, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  // ท่าง้างของจริง แต่ไม่ขึ้นวงหนามกับหัวกะโหลก สัญญาณนั้นเก็บไว้ให้ตอนสู้
  const wind = (s, skill, dur, atkDur) => { s.mob.play('windup', { skill: 'boss:' + skill, dur, atkDur }); s.mob.st.mv = Object.assign({}, s.mob.st.mv, { lethal: false }); }, roar = (s, skill, dur) => s.mob.play('attack', { skill: 'boss:' + skill, dur });
  const drop = (t, at, i, step) => pop(span(t, at + i * step, at + i * step + 0.28));
  const FACES = [['#6cc3dd', 'M-10 -2h7M4 -2h7M-3 9h6'], ['#f09a4a', 'M-10 -5l7 3M10 -5l-7 3M-8 5Q0 16 8 5Z'], ['#f2cf4a', 'M-10 -3h7M3 -3h7M-7 6Q0 12 7 6'], ['#f07aa6', 'M-10 -1Q-6 -8 -3 -1M3 -1Q6 -8 10 -1M-5 7Q0 11 5 7'], ['#6ad08a', 'M-10 -4L-3 -2M10 -4L3 -2M-6 9Q0 4 6 9'], ['#f2604f', 'M-11 -7L-3 -2M11 -7L3 -2M-7 9h14'], ['#b39bf2', 'M-10 -4h7M3 -4h7M-4 8Q1 10 6 5']];

  // หลับ: ลูกโป่งน้ำมูกขนาด b (0..1) และตัว Z ลอยขึ้นจากหัว
  const snore = (p, m, t, b, z) => {
    const [x, y] = m.mouth; if (b) { p.path(`M${x} ${y - 8}q${-6} ${2} ${-9} ${6}`, null, 4); p.ell(x - 14 - 34 * b, y + 6, 40 * b, 38 * b, 'rgba(200,236,255,.72)', 4).path(`M${x - 14 - 54 * b} ${y - 10 * b}q${4 * b} ${-14 * b} ${18 * b} ${-16 * b}`, null, 4, '#ffffff'); }
    if (z) for (let i = 0; i < 3; i++) { const u = (t * 0.55 + i / 3) % 1; alpha(p.g, sin(u * PI), () => p.at(m.top[0] + 40 + 70 * u + 10 * sin(u * 9), m.top[1] + 70 - 95 * u, 0.7 + 0.8 * u, q => q.path('M-10 -12h20L-9 12h20', null, 13).path('M-10 -12h20L-9 12h20', null, 6.5, PAPER))); }
  };

  const BOSS = {
    // 1 หลับยืน ลูกโป่งน้ำมูกพอง อีกามาจิกแตก ตกใจตื่นแล้วหาวใส่
    'หมีนายอำเภอหลับใหล': { dur: 5, name: 2.5, hits: [[1.95, 5], [3.1, 9]], sound: [[1.9, 'kill'], [2.45, 'boss_d1']],
      cues: [[2.1, s => wind(s, 'หาวง่วง', 1, 1)]],
      letter: (t, i) => { const k = drop(t, 0, i, 0.05); return { y: (1 - k) * -0.6 + 0.05 * sin(t * 2 + i * 0.5), r: 0.05 * sin(t * 1.6 + i), a: k }; },
      back(p, s, t, m) { ring(p, 0, 0, 420, span(t, 3.1, 3.9), '#e8cf92', 14); dust(p, 0, 0, 330, span(t, 3.05, 4.1), '#eadbb0', 16); },
      front(p, s, t, m) {
        const [x, y] = m.mouth, b = t < 1.95 ? (0.35 + 0.65 * span(t, 0.3, 1.8)) * (0.78 + 0.22 * sin(t * 4.2)) : 0;
        snore(p, m, t, b, t < 1.9);
        // อีกาโฉบมาจิก
        const f = span(t, 0.9, 1.95), g = span(t, 2, 2.9); if (f > 0 && g < 1) { const X = g ? lerp(x - 118, x - 660, ease(g)) : lerp(x - 700, x - 118, out(f)), Y = g ? y + 62 - 330 * ease(g) : y + 62 - 190 * (1 - f) ** 1.4; s.extra('อีกาขโมยข้าวโพด', X, Y, g ? PI : 0, 1.5); }
        const k = span(t, 1.95, 2.3); if (k > 0 && k < 1) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 30 + 70 * out(k); alpha(p.g, 1 - k, () => p.dot(x - 46 + cos(a) * r, y + 4 + sin(a) * r + 40 * k * k, 7 * (1 - k * 0.5), '#c8ecff', 3)); }
        if (t > 1.95 && t < 2.35) text(p.g, '!', m.top[0] - 6, m.top[1] - 16 - 12 * pop(span(t, 1.95, 2.15)), 74, { c: '#ffd34e', align: 'center' });
      } },

    // 2 วิ่งชนเข้ามาจากนอกจอ เบรกจนฝุ่นตลบ ใบไผ่ร่วง แล้วทุบพื้น
    'หมูป่ายักษ์ตะกละ': { side: 0.235, dur: 4.7, name: 2.5, hits: [[0.75, 4], [1.05, 5], [1.35, 6], [1.65, 12], [2.95, 13]], sound: [[0.5, 'warn_boss'], [1.65, 'boom'], [2.2, 'boss_d2'], [2.95, 'boom']],
      cues: [[0.45, s => s.still || roar(s, 'พุ่งตะกละ', 1.35)], [2, s => wind(s, 'ทุบหน้าดิน', 0.95, 0.8)]],
      move: t => { const k = 1 - span(t, 0.45, 1.65); return t < 1.65 ? { x: 1050 * k, y: -560 * k, z: Math.abs(sin(t * 10)) * 16 * Math.min(1, k * 3) } : { x: -34 * sin(PI * span(t, 1.65, 2)), y: 0, z: 0 }; },
      letter: (t, i, n) => { const k = drop(t, 0, i, 0.025), b = Math.max(0, sin(span(t, 0.42, 0.75) * PI)); return { s: 0.4 + 0.6 * k + 0.22 * b * (0.5 + rnd(i)), y: -0.24 * b * rnd(i, 2), a: k }; },
      back(p, s, t, m) { const e = m.off; for (let i = 0; i < 5; i++) { const at = 0.6 + i * 0.22, q = 1 - span(at, 0.45, 1.65); dust(p, 1050 * q + 60 - e[0], -280 * q - e[1], 130, span(t, at, at + 0.8), '#b9b394', 7); } dust(p, -60, 10, 300, span(t, 1.62, 2.7), '#c3bd9c', 15); ring(p, 0, 0, 460, span(t, 2.95, 3.7), '#a6e04a', 16); dust(p, 0, 0, 380, span(t, 2.95, 4), '#c3bd9c', 18); },
      front(p, s, t, m) { if (t > 1.55) drift(p, -120, -m.h * 0.75, 1300, 760, 26, (t - 1.55) * (s.still ? 0.3 : 1), { v: 0.42, sway: 34 }, (q, i, x, y, r) => leaf(q, x, y, 0.8 + rnd(i, 5) * 0.7, r, i % 3 ? '#8dbb4e' : '#5f8f43'));
        if (t > 1.7 && t < 2.6) for (const e of [-1, 1]) { const u = (t * 1.6 + (e > 0 ? 0.5 : 0)) % 1; alpha(p.g, sin(u * PI), () => p.ball(m.mouth[0] - 26 - 70 * u, m.mouth[1] + e * 9 - 12 * u, 9 + 17 * u, 8 + 12 * u, '#e9e4d2', 3.4)); } } },

    // 3 เหรียญร่วงเป็นฝน แล้วยิงชื่อตัวเองขึ้นจอทีละนัด
    'คางคกมือปืนทองคำ': { sub: 1.55, dur: 4.9, name: 1.75, hits: [[0.95, 8], [1.75, 3], [2, 3], [2.25, 3], [2.5, 3], [2.75, 3], [3, 3]], sound: [[0.4, 'gold'], [0.95, 'boom'], [1.05, 'boss_d3'], [1.75, 'atk_gun'], [2, 'atk_gun'], [2.25, 'atk_gun'], [2.5, 'atk_gun'], [2.75, 'atk_gun'], [3, 'atk_gun'], [3.6, 'gold']],
      cues: [[1.63, s => roar(s, 'รัวปืนสองมือ', 1.7)]],
      move: t => { const k = span(t, 0.35, 0.95); return { x: 0, y: 0, z: t < 0.95 ? 900 * (1 - k * k) : 0 }; }, hide: t => t < 0.35,
      letter: (t, i, n) => { const shot = Math.floor(i / n * 6), at = shot * 0.25, k = t >= at ? 1 : 0, b = Math.max(0, 1 - (t - at) / 0.16); return { a: k, s: 1 + 0.5 * b, r: (rnd(i, 7) - 0.5) * 0.12, hole: i % 4 === 1 }; },
      mark(g, e, w, px) { if (!e.hole) return; g.beginPath(); g.arc(w * 0.22, -px * 0.3, px * 0.07, 0, 7); g.fillStyle = LINE; g.fill(); },
      back(p, s, t, m) { if (t < 1) alpha(p.g, 0.2 + 0.5 * span(t, 0.35, 0.95), () => p.ell(0, 0, m.r * (0.4 + 0.7 * span(t, 0.35, 0.95)), m.r * 0.45 * (0.4 + 0.7 * span(t, 0.35, 0.95)), 'rgba(25,12,30,.5)', 0)); ring(p, 0, 0, 420, span(t, 0.95, 1.6), '#ffd34e', 15); dust(p, 0, 0, 340, span(t, 0.95, 2), '#dcb878', 16);
        for (let i = 0; i < 46; i++) { const a = rnd(i, 1) * TAU, r = 110 + 330 * rnd(i, 2), at = 0.95 + rnd(i, 3) * 0.12, u = span(t, at, at + 0.75); if (u > 0) coin(p, cos(a) * r * out(u), sin(a) * r * 0.5 * out(u) - sin(u * PI) * (120 + 160 * rnd(i, 4)), 0.9, u < 1 ? u * 11 + i : (i % 5) * 0.28); } },
      front(p, s, t, m) { drift(p, 0, -m.h * 0.7, 900, 900, t < 4 ? 14 : 0, t, { v: 0.9, sway: 6 }, (q, i, x, y, r) => coin(q, x, y, 0.95, r * 3)); } },

    // 4 หมอกหนา โคมที่หางติดทีละดวงครบเก้า แล้วร้องเพลงแรก กลีบดอกปลิว
    'จิ้งจอกนักร้องในหมอก': { ink: '#54487f', room: 1.12, dur: 5, name: 2.7, hits: [], sound: [[0.7, 'boss_d4'], [2.6, 'mech_d4']],
      cues: [[2.35, s => { s.mob.play('attack', { skill: 'boss:เพลงเสน่ห์', dur: 2.2 }); }]],
      shade: t => 1 - span(t, 1.9, 2.5),
      letter: (t, i) => { const k = ease(span(t, i * 0.06, i * 0.06 + 0.5)); return { a: k, y: (1 - k) * 0.35 + 0.09 * sin(t * 2.4 - i * 0.55), s: 0.8 + 0.2 * k }; },
      back(p, s, t, m) { for (let i = 0; i < 9; i++) { const a = PI + (i + 0.5) / 9 * PI, on = pop(span(t, 0.75 + i * 0.13, 1.05 + i * 0.13)), x = cos(a) * 285, y = -m.h * 0.5 + sin(a) * 215 + 7 * sin(t * 1.7 + i * 2); if (on <= 0) continue; p.g.save(); p.g.globalAlpha *= Math.min(1, on); p.path(`M${x * 0.12} ${-m.h * 0.25}Q${x * 0.95} ${-m.h * 0.18} ${x} ${y + 22}`, null, 13).path(`M${x * 0.12} ${-m.h * 0.25}Q${x * 0.95} ${-m.h * 0.18} ${x} ${y + 22}`, null, 6, '#f3e9f6'); p.g.restore(); glow(p.g, x, y, 78 * on, '#ff7a4a', 0.34 + 0.08 * sin(t * 6 + i)); p.at(x, y, on, q => q.path('M-15 -13Q0 -25 15 -13Q24 0 15 14Q0 25 -15 14Q-24 0 -15 -13Z', '#e4483f', 3.6).path('M-8 -17Q-13 0 -8 18M8 -17Q13 0 8 18', null, 2.4, '#a92b38').ell(0, 0, 7, 10, '#ffd98a', 0).path('M-9 -20h18M-9 20h18', null, 6)); } },
      front(p, s, t, m) { if (t > 2.35) { drift(p, -60, -m.h * 0.6, 1200, 640, 26, (t - 2.35) * (s.still ? 0.3 : 1), { v: 0.26, wind: -0.08, sway: 40 }, (q, i, x, y, r) => petal(q, x, y, 0.8 + 0.6 * rnd(i, 5), r, i % 3 ? '#ff9dc4' : '#ffd6e6')); } } },

    // 5 หน้ากากบาปทั้งเจ็ดห้อยลงมา ตาติดทีละอัน แล้วหันมาหาผู้เล่นพร้อมกัน ก่อนด้ายดึงตัวบอสลุก
    'อัศวินงูเชิดหุ่น': { dur: 5, name: 2.75, hits: [[2.6, 7]], sound: [[0.6, 'mech_d5'], [2.45, 'boss_d5']],
      cues: [[0, s => s.mob.play('windup', { skill: 'boss:ร้อยเส้นด้าย', dur: 2.6, atkDur: 1.1 })]],
      shade: t => 1 - 0.95 * span(t, 2.3, 2.7), move: t => ({ x: 0, y: 0, z: 0, sway: (1 - span(t, 2.2, 2.6)) * 10 * sin(t * 3) }),
      letter: (t, i) => { const k = drop(t, 0, i, 0.045); return { a: Math.min(1, k * 2), y: -2.4 * (1 - k) + 0.03 * sin(t * 3 + i), r: 0.12 * sin(t * 5 + i) * Math.exp(-t * 1.6) }; },
      back(p, s, t, m) { for (let i = 0; i < 7; i++) p.path(`M${(i - 3) * 34} ${-m.h * (0.55 + 0.1 * (i % 2))}L${(i - 3) * 60} -900`, null, 2.4, 'rgba(234,255,242,.75)'); },
      front(p, s, t, m) { for (let i = 0; i < 7; i++) { const q = pop(span(t, 0.45 + i * 0.08, 0.95 + i * 0.08)), up = ease(span(t, 3.9, 4.4)); if (q <= 0 || up >= 1) continue; const a = (i - 3) / 3, x = a * 330, y = -m.h * 0.92 - 70 + a * a * 170 - (1 - q) * 500 - up * 600, on = t > 1.1 + i * 0.15, turn = ease(span(t, 2.3, 2.5)), r = (1 - turn) * 0.16 * sin(t * 2.2 + i * 1.7) - turn * 0.16, c = FACES[i][0]; p.path(`M${x} ${y - 30}L${x} ${y - 900}`, null, 2.4, 'rgba(234,255,242,.8)'); if (on) glow(p.g, x, y, 70, c, 0.5);
        p.at(x, y, 1.12, z => { z.path('M-21 -20Q0 -31 21 -20Q25 6 12 20Q0 30 -12 20Q-25 6 -21 -20Z', '#f1e6d2', 3.8); z.path('M-19 -17Q0 -27 19 -17L18 -11Q0 -20 -18 -11Z', c, 0); z.path(FACES[i][1], null, 4.4, on ? A.U.LINE : '#b7a894'); }, r); } } },

    // 6 พยายามใจเย็นด้วยการนับหนึ่งถึงสิบ ไปได้แค่สาม
    'กระทิงซามูไรคลั่งลาวา': { dur: 5, name: 2.75, hits: [[0.9, 3], [1.4, 5], [1.9, 7], [2.65, 16]], sound: [[0.9, 'hit_earth'], [1.4, 'hit_earth'], [1.9, 'hit_earth'], [2.1, 'lava_warn'], [2.6, 'boss_d6'], [2.65, 'lava']],
      cues: [[1.95, s => wind(s, 'กระทืบภูเขาไฟ', 0.7, 0.9)]],
      letter: (t, i, n) => { const b = Math.max(0, 1 - t / 0.25), k = t > 0 ? 1 : 0; return { a: k, s: 1 + 0.7 * b, x: 0.03 * sin(t * 47 + i * 3) * cl(1.6 - t), y: 0.03 * cos(t * 53 + i * 5) * cl(1.6 - t) }; },
      back(p, s, t, m) {
        const heat = Math.max(...[0.9, 1.4, 1.9].map((a, i) => t > a ? (i + 1) * 0.24 : 0), t > 2.65 ? 1 : 0); if (heat) { glow(p.g, 0, -30, 300 + 160 * heat, '#ff7a2e', 0.45 * heat);
          for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2, L = (150 + 210 * rnd(i, 1)) * heat, pt = [[0, 0]]; for (let j = 1; j < 5; j++) pt.push([cos(a + (rnd(i, j) - 0.5) * 0.35) * L * j / 4, sin(a + (rnd(i, j) - 0.5) * 0.35) * L * j / 8]); p.seg(pt, 15 * heat + 4, LINE); p.seg(pt, 9 * heat, '#ff8a2e'); p.seg(pt.slice(0, 4), 3.6 * heat, '#ffe9a5'); } }
        ring(p, 0, 0, 520, span(t, 2.65, 3.4), '#ff8a2e', 20); dust(p, 0, 0, 380, span(t, 2.65, 3.7), '#6b4650', 16);
        for (let i = 0; i < 7; i++) { const a = PI + (i + 0.5) / 7 * PI, at = 2.7 + 0.05 * Math.abs(i - 3), u = span(t, at, at + 1.1), H = 330 * sin(Math.min(1, u * 1.15) * PI) * (0.7 + 0.5 * rnd(i, 8)), x = cos(a) * 400, y = sin(a) * 170; if (H > 6) { const w = 9 * sin(t * 9 + i * 2); p.ell(x, y + 4, 62, 24, '#ff7a2e', 4.4).path(`M${x - 46} ${y}Q${x - 14 + w} ${y - H * 0.35} ${x - 24 + w} ${y - H * 0.82}Q${x - 26 + w} ${y - H - 22} ${x + w} ${y - H - 24}Q${x + 26 + w} ${y - H - 22} ${x + 24 + w} ${y - H * 0.82}Q${x + 14 + w} ${y - H * 0.35} ${x + 46} ${y}Z`, '#ff7a2e', 4.4).ell(x, y + 3, 40, 13, '#ff7a2e', 0).path(`M${x - 17} ${y}Q${x - 4 + w} ${y - H * 0.4} ${x - 9 + w} ${y - H * 0.84}Q${x + w} ${y - H - 8} ${x + 9 + w} ${y - H * 0.84}Q${x + 4 + w} ${y - H * 0.4} ${x + 17} ${y}Z`, '#ffe08a', 0); for (const e of [-1, 1]) p.dot(x + e * (30 + 22 * u) + w, y - H * (0.9 + 0.2 * rnd(i, e + 3)), 9, '#ff7a2e', 3.6); } } },
      front(p, s, t, m) { drift(p, 0, -m.h * 0.6, 1200, 760, t > 0.9 ? 22 : 0, t, { up: 1, v: 0.45, sway: 26 }, (q, i, x, y) => q.dot(x, y, 3 + 3.5 * rnd(i, 6), i % 2 ? '#ffb03c' : '#ff7a2e', 2.4));
        const say = s.text.shout || []; [0.9, 1.4, 1.9].forEach((at, i) => { const k = pop(span(t, at, at + 0.18)), a = Math.min(k, 1 - span(t, at + (i === 2 ? 0.4 : 0.42), at + (i === 2 ? 0.6 : 0.52))); if (say[i]) alpha(p.g, a, () => text(p.g, say[i], m.top[0] - 190, m.top[1] + 30 - 26 * k, 44 + i * 16, { c: ['#fff1d2', '#ffcf7a', '#ff7a4a'][i], align: 'center' })); });
        for (const e of [-1, 1]) { const u = (t * 1.3) % 1; if (t > 0.9 && t < 2.6) alpha(p.g, sin(u * PI) * 0.9, () => p.ball(m.mouth[0] - 10 + e * 26 - 34 * u, m.mouth[1] - 6 - 64 * u, 9 + 13 * u, 8 + 11 * u, '#e9dcd2', 3.4)); } } },

    // 7 นั่งบนบัลลังก์ มองไปทางอื่น ดาวตกลงมาด้านหลัง ถึงยอมลุกและหันมา
    'ราชสีห์อัศวินดาวตก': { room: 1.3, dur: 5, name: 2.85, hits: [[1.75, 14]], sound: [[0.4, 'star_warn'], [1.75, 'star'], [2.5, 'boss_d7']],
      cues: [[0, s => { s.away = true; }], [2.2, s => { s.away = false; }], [2.35, s => wind(s, 'ดาวที่ร่วงหล่น', 1.5, 0.9)]],
      move: t => { const k = ease(span(t, 2, 2.35)); return { x: -70 * k + 70, y: 150 * k - 150, z: 62 * (1 - k) + 34 * sin(k * PI) }; },
      letter: (t, i, n) => { const k = out(span(t, i * 0.03, i * 0.03 + 0.4)); return { a: k, y: (1 - k) * 0.9, s: 1 + 0.12 * Math.max(0, sin((t - 0.7) * 6 - i * 0.4)) * cl(1 - (t - 0.7 - i * 0.07)) * (t > 0.7 ? 1 : 0) }; },
      back(p, s, t, m) {
        const e = m.off, g = p.g, X0 = -560, Y0 = 50, gone = ease(span(t, 2.5, 3.3)); g.save(); g.translate(70 - e[0], -75 - e[1]);
        const f = span(t, 0.9, 1.75), l = 1 - span(t, 1.75, 2.6); if (f > 0 && f < 1) { const k = f * f, x = lerp(-60, X0, k), y = lerp(-1000, Y0 - 20, k); p.path(`M${x - 24} ${y - 4}L${x + 150} ${y - 520}L${x + 30} ${y - 12}Z`, '#fff3c4', 0); glow(g, x, y, 150, '#ffe27a', 0.8); star(p, x, y, 42, '#fff6dc', 4.4, t * 8); }
        if (f >= 1) { ring(p, X0, Y0, 420, span(t, 1.75, 2.5), '#ffe9a5', 18); if (l > 0) { glow(g, X0, Y0 - 20, 560 * out(1 - l * 0.7), '#ffe9a5', l); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.1; alpha(g, l, () => p.poly([[X0 + cos(a - 0.05) * 70, Y0 + sin(a - 0.05) * 46], [X0 + cos(a) * (330 + 160 * (1 - l)), Y0 + sin(a) * (220 + 110 * (1 - l))], [X0 + cos(a + 0.05) * 70, Y0 + sin(a + 0.05) * 46]], '#fff3c4', 0)); } star(p, X0, Y0 - 14, 40 * (1 - ease(span(t, 2.3, 2.9))), '#fff6dc', 4.4, 0.5); } }
        alpha(g, 1 - gone, () => {                                  // บัลลังก์
          p.ell(0, 14, 190, 84, 'rgba(16,18,52,.45)', 0); p.path('M-170 -10L0 74L170 -10L170 -34L0 50L-170 -34Z', '#8f97cf', 4.6).path('M-170 -34L0 50L170 -34L0 -118Z', '#c3caef', 4.6).path('M-120 -44L0 16L120 -44L0 -104Z', '#7a2f55', 4);
          p.path('M-104 -62L-116 -350Q-70 -392 0 -430Q70 -392 116 -350L104 -62Q0 -20 -104 -62Z', '#ffd34e', 5).path('M-82 -78L-90 -334Q-50 -366 0 -390Q50 -366 90 -334L82 -78Q0 -44 -82 -78Z', '#5a3f94', 4); star(p, 0, -430, 40, '#fff6dc', 4.6); for (const q of [-1, 1]) { p.path(`M${q * 84} -58L${q * 132} -76L${q * 138} -168L${q * 92} -150Z`, '#ffd34e', 4.6); star(p, q * 114, -352, 24, '#ffe9a5', 4); } });
        if (gone > 0 && gone < 1) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = 90 + 260 * gone * (0.6 + rnd(i, 2)); alpha(g, 1.3 * (1 - gone), () => star(p, cos(a) * r, -210 + sin(a) * r - 60 * gone, 13 + 9 * rnd(i, 1), i % 2 ? '#ffd34e' : '#b39bf2', 3.4, gone * 5)); } g.restore(); },
      front(p, s, t, m) { if (t > 1.75) drift(p, 0, -m.h * 0.7, 1300, 760, 18, (t - 1.75), { v: 0.24, sway: 16 }, (q, i, x, y, r) => spark(q, x, y, 9 + 8 * rnd(i, 5), i % 2 ? '#ffe9a5' : '#cfc3ff')); } },
  };
  const NO = {}; Object.keys(BOSS).forEach((n, i) => { NO[n] = i + 1; BOSS[n].color = SIN[i + 1]; });
  Object.assign(A, { BOSS, BOSS_NO: NO, FACES, snore });
})(typeof self !== 'undefined' ? self : globalThis);
