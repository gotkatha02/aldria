// keys_magic.js — ร่ายเวท: scepter orb tome lantern bell lute torch   วิธีเขียนอยู่ที่หัวไฟล์ keys.js   ตรวจ: node game/heroline/tools/holds.js check scepter,orb,tome,lantern,bell,lute,torch
(function (root) {
  const L = root.AldriaHeroLine, K = L.KEYS, { sin, cos, PI, TAU, lerp, clamp, mix } = L.M;

  // ---- ปากกาแสง (หน่วยของตัว)  สีอ่านจากอาวุธชิ้นที่ถืออยู่จริง จึงเข้ากับทุกชื่อไอเท็ม
  const GEM = 11, INK = '#2c1018', CREAM = '#fffbe2', step = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const tint = (i, m, tone) => { const t = i.h.maps && i.h.maps.weapon, n = (t ? t[m || GEM] : m || GEM) * 16 + (tone === undefined ? 1 : tone) * 4, p = i.h.pal; return '#' + [0, 1, 2].map(k => p[n + k].toString(16).padStart(2, '0')).join(''); };
  const fade = (c, a) => c + Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0'), pale = (c, k) => mix(c, CREAM, k === undefined ? 0.6 : k);
  const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
  // แสงเรืองแบบการ์ตูน: วงคมซ้อนกันสามชั้น ข้างในสว่างกว่า
  const bloom = (g, p, r, c, a) => { const q = pale(c, 0.62); disc(g, p[0], p[1], r, fade(q, a * 0.34)); disc(g, p[0], p[1], r * 0.78, fade(q, a * 0.42)); disc(g, p[0], p[1], r * 0.58, fade(pale(c, 0.86), a * 0.8)); };
  // แสงแตกแฉกหลังดวงไฟ
  const burst = (g, p, r0, r1, n, rot, c, w) => { g.fillStyle = c; g.beginPath(); for (let j = 0; j < n; j++) { const a = rot + j * TAU / n, r = lerp(r0, r1, j % 2 ? 0.62 : 1), b = (w || 0.9) * PI / n * 0.5; g.moveTo(p[0] + cos(a - b) * r0, p[1] + sin(a - b) * r0); g.lineTo(p[0] + cos(a) * r, p[1] + sin(a) * r); g.lineTo(p[0] + cos(a + b) * r0, p[1] + sin(a + b) * r0); } g.fill(); };
  const ring = (g, p, rx, ry, w, c, rot, a0, a1) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.ellipse(p[0], p[1], Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, a0 || 0, a1 === undefined ? TAU : a1); g.stroke(); };
  // ประกายสี่แฉกมีเส้นขอบ
  const spark = (g, x, y, r, c, line, rot) => { g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * PI / 4 + (rot || 0) - PI / 2, k = j % 2 ? r * 0.28 : r; g[j ? 'lineTo' : 'moveTo'](x + cos(a) * k, y + sin(a) * k); } g.closePath(); if (line) { g.lineJoin = 'round'; g.lineWidth = 2.1; g.strokeStyle = line; g.stroke(); } g.fillStyle = c; g.fill(); };
  // มือว่าง (ข้างที่ไม่ได้ถืออาวุธ) อยู่ตรงไหนบนจอ
  const palm = i => i.h.pup.pr(i.P.ra[i.h.w.main === 'l' ? 1 : 0][2]);
  const mid = i => { const R = i.h.pup.R; return (R.hz + R.lz * 0.6) * R.ca - (R.hx + R.lx * 0.6) * R.sa; };      // ความลึกของกลางลำตัว มือที่อยู่หลังตัวไม่ต้องวาดแสง
  // ดาวเวทเล็กเหนือฝ่ามือว่าง  k = ขนาด
  const mote = (g, i, c, k, up) => { const p = palm(i); if (p[2] < mid(i) - 2 && Math.abs(p[0]) < 24) return null; const w = i.P.u * TAU, q = [p[0], p[1] - (up || 9) - sin(w) * 0.9]; bloom(g, q, 7.6 * k, c, 0.8); spark(g, q[0], q[1], (4.2 + 0.5 * sin(w * 2)) * k, CREAM, mix(c, INK, 0.55), 0.3 * sin(w)); return q; };
  // หางแสงตามมือว่างที่วนเป็นวง  r = รัศมีวง  ปลายหางจางและเรียวลง
  const swirl = (g, i, c, r, span) => { const p = palm(i); if (p[2] < mid(i) - 2 && Math.abs(p[0]) < 24) return; const w = i.P.u * TAU, o = [p[0] - cos(w) * 2, p[1] - 9 - r * 0.3 + sin(w) * 2], n = 12; g.lineCap = 'round'; for (const [k, e] of [[1.7, mix(c, INK, 0.5)], [0, pale(c, 0.78)]]) for (let j = 0; j < n; j++) { const a = -w - (span || 4.2) * (1 - j / n), b = a + (span || 4.2) / n, t = (j + 1) / n; g.lineWidth = 0.6 + 2.2 * t + k; g.strokeStyle = fade(e, 0.25 + 0.75 * t); g.beginPath(); g.ellipse(o[0], o[1], r, r * 0.72, -0.35, -a, -b, true); g.stroke(); } spark(g, o[0] + cos(-w) * r, o[1] - sin(-w) * r * 0.72, 3.6, CREAM, mix(c, INK, 0.55), w); };
  // หมุนอาวุธรอบด้ามให้ด้านสวยหันหาคนดูทุกทิศ (ทิศที่ชี้ไม่เปลี่ยน)   n = แกนที่เป็นหน้า 0 = f 1 = e   a = มุมที่ตัวหันอยู่
  const V3 = root.AldriaHeroes.V3, toward = (w, a, n) => { const V = V3, d = V.col(w.ax, 2), eye = [sin(a), cos(a), 0.36], q = V.sub(eye, V.mul(d, V.dot(eye, d))); if (V.len(q) < 0.12) return; const u = V.unit(q); w.ax = n ? V.cols(V.cross(u, d), u, d) : V.cols(u, V.cross(d, u), d); };
  // แสงแรงแค่ไหน: ปกติ 0  ร่ายหรือฟาด 1
  const lit = i => clamp((i.w.st.lit || 0) / 2, 0, 1.4);
  // ภาพหนึ่งเฟรมกว้างแค่ 24 หน่วยรอบปลายอาวุธ  ท่าที่แสงใหญ่กว่านั้นขอที่เพิ่มรอบปลาย r หน่วย (ปลายอาวุธยังเป็นจุดเดิม)
  const room = (p, i, len, r) => { const V = i.V, d = V.mul(V.col(V.mq(p.q), 2), len), k = r / 1.3, b = i.h.w.kit.size * L.BIG, e = V.mul(d, b); p.st = Object.assign({}, p.st, { whip: [[-k, 0], [k, 0], [0, -k], [0, k]].map(([x, z]) => V.add(e, [x, x, z])).concat([d]) }); };

  // ==== คทา: จอมเวทสง่า คทาเฉียงข้างตัว ลูกแก้วเหนือไหล่ มืออีกข้างร่ายนำ
  K.scepter = { size: 1.04,
    ready: [
      { t: 0.2, R: [58, -36, 17.6], D: [138, 54], L: [-56, 2, 25], feet: 'close', lean: 2, z: -4.6, tw: -8 },
      { t: 0.2, R: [58, -34, 17.6], D: [138, 56], L: [-56, 8, 25], feet: 'close', lean: 1, z: -3.8, tw: -7 },
      { t: 0.2, R: [58, -38, 17.6], D: [138, 52], L: [-56, -3, 25], feet: 'close', lean: 3, z: -5.6, tw: -9 }],
    moves: [
      [ // ชี้ยิง: มือซ้ายเล็ง คทาง้างหลังไหล่ แล้วแทงออกสุดแขน
        { t: 0.12, R: [116, 6, 21], D: [152, 42], L: [-14, 4, 22], lean: -5, z: -7, y: -2.4, tw: -34, cape: 14 },
        { t: 0.06, R: [6, -4, 21.6], D: [2, 6], L: [-112, -10, 25], feet: 'lungeR', lean: 20, z: -9.6, y: 4.4, tw: 26, s: 1, fx: 'bolt1', st: { lit: 1.8 }, cape: 40 },
        { t: 0.16, R: [6, -5, 21.6], D: [2, 5], L: [-114, -14, 25], feet: 'lungeR', lean: 19, z: -9.6, y: 4.4, tw: 28, st: { lit: 1.3 }, cape: 34 },
        { t: 0.1, R: [58, -26, 19], D: [72, 12], L: [-50, -8, 23], lean: 8, tw: -8, st: { lit: 0 } }],
      [ // กวาดเฉียงจากล่างนอกขึ้นบนใน
        { t: 0.0855, R: [98, -24, 22], D: [140, 2], e: -90, L: [-34, -4, 22], lean: 6, z: -9, tw: -32 },
        { t: 0.1045, R: [114, -28, 23], D: [162, -8], e: -90, L: [-20, 4, 23], lean: 4, z: -11, y: -2, tw: -40 },
        { t: 0.05, R: [24, -8, 21.6], D: [28, 4], e: -90, L: [-80, -6, 25], feet: 'lungeL', lean: 14, z: -9, y: 4, tw: 6, s: 1, fx: 'bolts', st: { lit: 1.6 }, cape: 36 },
        { t: 0.06, R: [-40, 26, 21], D: [-52, 38], e: -90, L: [-124, -14, 24], feet: 'lungeL', lean: 6, z: -7, y: 5, tw: 32, s: 1, st: { lit: 1.2 }, cape: 44 },
        { t: 0.133, R: [-52, 34, 20], D: [-84, 46], e: -90, L: [-128, -18, 24], feet: 'lungeL', lean: 3, z: -6.6, y: 5, tw: 38, s: 1, st: { lit: 0.6 }, cape: 30 }],
      [ // ชูสองมือแล้วปักพื้น ลำแสงผุด
        { t: 0.1, R: [72, 34, 20], D: [118, 80], L: -7, feet: 'close', lean: -6, z: -2, y: 1, tw: -30, st: { lit: 0.6 }, cape: 20 },
        { t: 0.138, R: [76, 54, 22], D: [128, 80], L: -7, feet: 'air', lean: -11, z: -1, y: 2, tw: -36, air: 7, st: { lit: 1.4 }, cape: 46 },
        { t: 0.061, R: [68, -26, 25], D: [92, 66], L: [-44, 10, 24], feet: 'wide', lean: 16, z: -13.8, y: 5, tw: 8, s: 1, fx: 'pillar', st: { lit: 2.4 }, cape: 50 },
        { t: 0.087, R: [80, -27, 26], D: [136, 65], L: [-40, 44, 25.6], feet: 'wide', lean: 11, z: -12.4, y: 5, tw: 4, st: { lit: 2.2 }, cape: 44 },
        { t: 0.284, R: [80, -27, 26], D: [137, 67], L: [-44, 54, 26], feet: 'wide', lean: 7, z: -11.4, y: 5, tw: 0, st: { lit: 1.8 }, cape: 34 }]],
    cast: [
      { t: 0.14, R: [62, -40, 14], D: [96, 34], L: [20, -28, 16], feet: 'close', lean: 22, z: -14, y: -1, tw: -6, st: { lit: 0.8 } },
      { t: 0.1, R: [92, 24, 26], D: [120, 60], L: [-46, -10, 24], feet: 'wide', lean: -2, z: -5, tw: -14, s: 1, st: { lit: 1.8 }, cape: 34 },
      { t: 0.18, R: [98, 46, 28], D: [136, 58], L: [-56, -4, 26.6], feet: 'wide', lean: -11, z: -3.4, tw: -18, fx: 'cast', st: { lit: 2.6 }, cape: 56 },
      { t: 0.16, R: [98, 41, 27.6], D: [138, 56], L: [-54, 4, 26], feet: 'wide', lean: -8, z: -4.8, tw: -16, st: { lit: 2.2 }, cape: 42 }],
    channel: [
      { t: 0.6, R: [94, 22, 26], D: [138, 62], L: [-50, 4, 25], feet: 'wide', lean: 0, z: -8.6, tw: -12, st: { lit: 1.8 }, cape: 34 },
      { t: 0.6, R: [94, 28, 26], D: [138, 67], L: [-50, 14, 25], feet: 'wide', lean: -2, z: -7, tw: -12, st: { lit: 2.4 }, cape: 50 }],
    hold: { a: [-2, 34], f: [44, 18], D: [150, 54, 0], s: 0.14, b: 4 },
    // มือว่างวนร่ายช้าๆ ตอนตั้งท่าและค้างร่าย
    pose(p, i) { if (/ready|channel/.test(i.name)) { const w = i.u * TAU, k = i.name === 'channel' ? 3.2 : 1.6; p.v[34] += k * sin(w); p.v[36] += k * cos(w); } if (/cast|channel|combo3/.test(i.name)) room(p, i, 33, 36); if (i.h.own) p.st = Object.assign({}, p.st, { own: 1 }); },
    over(P, w, a) { toward(w, a, w.st.own ? 1 : 0); return 0; },      // หัวคทาหันหน้าหาคนดู: ทรงตามชื่อหน้าอยู่แกน e ทรงพื้นอยู่แกน f
    under(g, i) {
      const n = i.P.clip, k = lit(i), c = tint(i), p = i.on(34), w = i.P.u * TAU; bloom(g, p, 14 + 6 * k + 0.8 * sin(w), c, 0.55 + 0.35 * k);
      if (k > 0.3) { const q = /cast|combo3/.test(n) ? step(0.38, 0.54, i.P.u) * (1 - 0.35 * step(0.6, 1, i.P.u)) : 0.62; burst(g, p, 8, 13 + 20 * k * Math.max(0.25, q), 10, i.P.u * 1.4, fade(pale(c, 0.82), 0.92), 1.15); if (n === 'cast' && i.P.u > 0.42) { const r = lerp(12, 34, step(0.42, 0.9, i.P.u)); ring(g, p, r, r, 2.4 * (1 - step(0.55, 0.95, i.P.u)) + 0.2, fade(CREAM, 0.95 * (1 - step(0.6, 0.98, i.P.u)))); } }
    },
    draw(g, i) {
      const k = lit(i), c = tint(i), p = i.on(34), w = i.P.u * TAU, ln = mix(c, INK, 0.6); for (let j = 0; j < 3; j++) { const a = w + j * TAU / 3, r = 11.5 + 5 * k; spark(g, p[0] + cos(a) * r, p[1] + sin(a) * r * 0.62, 2.6 + 1.4 * k + 0.7 * sin(w * 2 + j * 2), CREAM, ln); }
      if (/ready|channel|cast/.test(i.P.clip)) mote(g, i, c, i.P.clip === 'ready' ? 0.9 : i.P.clip === 'cast' ? lerp(0.6, 1.5, step(0.4, 0.55, i.P.u)) : 1.2);
    } };

  // ==== ออร์บ: ผู้หยั่งรู้ ลูกแก้วลอยเองข้างไหล่ มืออีกข้างวนบังคับ  ร่ายแล้วตัวลอยจากพื้น
  K.orb = { size: 1.12,
    ready: [
      { t: 0.2, R: [122, -14, 25], D: [122, 64], L: [-38, -2, 22.4], feet: 'close', lean: 1, z: -4.4, tw: -16, yaw: 4, st: { up: 2 } },
      { t: 0.2, R: [122, -11, 25], D: [122, 66], L: [-38, 2, 22.4], feet: 'close', lean: 0, z: -3.6, tw: -15, yaw: 4, st: { up: 3 } },
      { t: 0.2, R: [122, -17, 25], D: [122, 62], L: [-38, -6, 22.4], feet: 'close', lean: 2, z: -5.4, tw: -17, yaw: 4, st: { up: 1 } }],
    moves: [
      [ // ผลักลูกแก้ว: รวบไว้ข้างสะโพกนอก แล้วดันสองมือสุดแขน
        { t: 0.12, R: [104, -22, 20], D: [96, 24], L: [44, -16, 16], lean: -4, z: -10, y: -3, tw: -40, st: { lit: 0.5, up: -1 } },
        { t: 0.06, R: [14, 0, 21.4], D: [0, 2], L: [-16, 2, 21.4], feet: 'lungeR', lean: 20, z: -9.4, y: 5, yaw: 0, tw: 0, s: 2, fx: 'orbs', st: { up: 7, lit: 1.6 }, cape: 44 },
        { t: 0.16, R: [16, 1, 21], D: [0, 3], L: [-18, 3, 21], feet: 'lungeR', lean: 18, z: -9.2, y: 5, yaw: 0, tw: 0, st: { up: 5, lit: 1 }, cape: 34 },
        { t: 0.09, R: [96, -10, 24], D: [100, 40], L: [-34, -6, 21], lean: 6, tw: -16, st: { up: 1, lit: 0 } }],
      [ // วงโคจร: เหวี่ยงลูกแก้วรอบตัว จากหลังขวาอ้อมหน้าไปซ้ายบน
        { t: 0.1, R: [126, -16, 26], D: [144, 6], L: [-20, 2, 22], lean: -2, z: -8, y: -1.4, tw: -38, st: { up: 2 } },
        { t: 0.07, R: [44, 0, 24], D: [40, 12], L: [-80, -6, 25], lean: 8, z: -7, tw: 0, s: 1, fx: 'orbit', st: { up: 5, ph: 120, lit: 1.4 }, cape: 34 },
        { t: 0.07, R: [-34, 30, 21], D: [-50, 40], L: [-112, -12, 25], lean: 2, z: -4, tw: 30, s: 1, st: { up: 6, ph: 220, lit: 1 }, cape: 44 },
        { t: 0.2, R: [-46, 40, 20], D: [-90, 56], L: [-120, -18, 25], lean: -2, z: -3.4, tw: 34, st: { up: 5, ph: 320, lit: 0.6 }, cape: 30 }],
      [ // ระเบิดดวงดาว: บีบลูกแก้วไว้ที่ท้อง กระโดดกางแขนขาเป็นรูปดาว
        { t: 0.168, R: [26, -44, 13], D: [-20, 60], L: [-26, -44, 13], feet: 'close', lean: 24, z: -15, tw: 0, yaw: 0, st: { lit: 0.6, up: -2 } },
        { t: 0.07, R: [60, 30, 22], D: [-80, 74], L: [-60, 30, 22], feet: 'air', lean: 0, z: -2, tw: 0, yaw: 0, air: 8, s: 2, st: { lit: 1.4, up: 12 }, cape: 40 },
        { t: 0.144, R: [84, 30, 28], D: [-50, 78], L: [-84, 30, 28], feet: 'wide', lean: -7, z: -1, tw: 0, yaw: 0, air: 12, fx: 'nova', st: { lit: 2.6, up: 20 }, cape: 60 },
        { t: 0.288, R: [86, 20, 28], D: [-46, 76], L: [-86, 20, 28], feet: 'wide', lean: -3, z: -5, tw: 0, yaw: 0, air: 0, st: { lit: 1.6, up: 18 }, cape: 44 }]],
    cast: [
      { t: 0.14, R: [58, -46, 14], D: [40, 66], L: [2, -44, 15], feet: 'close', lean: 20, z: -13, tw: -14, st: { lit: 0.6, up: 1 } },
      { t: 0.1, R: [102, 24, 25], D: [138, 62], L: [-60, 14, 25], feet: 'close', lean: 0, z: -2, air: 2, tw: -12, s: 2, st: { lit: 1.6, up: 4 }, cape: 36 },
      { t: 0.18, R: [104, 44, 27], D: [150, 60], L: [-66, 40, 27], feet: 'air', lean: -10, z: -1, air: 7, tw: -12, fx: 'cast', st: { lit: 2.4, up: 9 }, cape: 60 },
      { t: 0.16, R: [106, 37, 27], D: [150, 58], L: [-68, 30, 27], feet: 'air', lean: -7, z: -1.6, air: 5.6, tw: -12, st: { lit: 2, up: 8 }, cape: 46 }],
    channel: [
      { t: 0.6, R: [112, 2, 26], D: [126, 68], L: [-60, 0, 25.6], feet: 'air', lean: 0, z: -2.4, air: 4, tw: -14, st: { lit: 1.6, up: 5 }, cape: 36 },
      { t: 0.6, R: [112, 10, 26], D: [126, 72], L: [-60, 10, 25.6], feet: 'air', lean: -2, z: -1.4, air: 6.4, tw: -14, st: { lit: 2.2, up: 7 }, cape: 50 }],
    hold: { p: [22, -7, -7], D: [128, 62, 0], b: 3 },
    pose(p, i) {
      const w = i.u * TAU, n = i.name; if (/ready|channel/.test(n)) { const k = n === 'channel' ? 4.4 : 3.2; p.v[34] += k * sin(w); p.v[36] += k * cos(w); }
      if (/ready|walk|run|channel/.test(n)) p.st = Object.assign({}, p.st, { ph: 20 + i.u * 360, up: (p.st && p.st.up || 1) + (/walk|run/.test(n) ? 1.2 + 1.2 * sin(w * 2) : 0) }); if (/cast|channel|combo3/.test(n)) room(p, i, 9.5 + (p.st.up || 0), 36);
    },
    // ลูกแก้วตั้งตรงและหันหน้าหาคนดูเสมอไม่ว่ามือจะอยู่ท่าไหน   ยืนเล่น: โคจรช้าๆ เยื้องหลังไหล่ ไม่ผ่านหน้า
    over(P, w, a) {
      if (w.far) return 0; w.far = 1; if (w.st.float) { const t = P.u * TAU; w.o = [w.o[0] - 12 - 3 * sin(t), w.o[1] + 4, w.o[2] - 15 + 4 * cos(t)]; }
      const V = V3, l = (9.5 + (w.st.up || 0)) * L.BIG * K.orb.size, d = V.col(w.ax, 2), u = V.unit([d[0] * 0.2 + sin(a + 1.5) * 0.12, d[1] * 0.2 + cos(a + 1.5) * 0.12, 1]), p = L.cv(V.sub(d, u)); if (!w.st.float) w.o = w.o.map((v, k) => v + p[k] * l + (/walk|run/.test(P.clip) ? [-3, -7, -6][k] : 0)); w.ax = V.cols([1, 0, 0], [0, 1, 0], u); toward(w, a + 0.2, 1); return 0;
    },
    under(g, i) { const k = lit(i), c = tint(i), p = i.w.st.float ? i.at([0, 0, 9]) : i.on(9.5 + (i.w.st.up || 0)), w = i.P.u * TAU; bloom(g, p, 17 + 6 * k + 0.8 * sin(w), c, 0.55 + 0.35 * k); if (k > 0.3) burst(g, p, 10, 16 + 18 * k, 10, i.P.u * 1.4, fade(pale(c, 0.82), 0.92), 1.1); },
    draw(g, i) { const c = tint(i), n = i.P.clip; if (/ready|channel/.test(n)) swirl(g, i, c, n === 'ready' ? 7 : 9); else if (n === 'cast') mote(g, i, c, lerp(0.7, 1.5, step(0.4, 0.55, i.P.u))); } };
})(typeof self !== 'undefined' ? self : globalThis);
