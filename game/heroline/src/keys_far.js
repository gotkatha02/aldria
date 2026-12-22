// keys_far.js — ยิง ขว้าง และอาวุธเส้น: bow xbow pistol shotgun star whip thread puppet   วิธีเขียนอยู่ที่หัวไฟล์ keys.js   ตรวจ: node game/heroline/tools/holds.js check bow,xbow,pistol,shotgun,star,whip,thread,puppet
(function (root) {
  const K = root.AldriaHeroLine.KEYS;

  // ---- ของที่ใช้ร่วมกันในกลุ่มนี้
  const L = root.AldriaHeroLine, D2R = Math.PI / 180, HOOP = [0.77, 0.64, 0];      // HOOP = แกนนิ้วที่ควงอาวุธมือขวา: เห็นเป็นวงเต็มในทิศเฉียง
  // จำภาพอาวุธที่ตัวปั้น 3 มิติกำลังจะปั้น (เรียกใน under) ให้ rim ใช้ต่อใน draw ได้โดยไม่ต้องปั้นซ้ำ
  let shot = null, pad = null; const snap = i => { const R = i.H.renderer(), f = R.render; shot = null; R.render = (...a) => { delete R.render; return shot = f.apply(R, a); }; };
  // เส้นสว่างด้านรับแสง ถัดจากเส้นขอบเข้าไปนิดหนึ่ง: อาวุธสีเข้มแยกจากชุดได้ทุกทรง เพราะคิดจากภาพอาวุธจริง
  const rim = (g, i, color, alpha) => {
    delete i.H.renderer().render; const r = shot; shot = null; if (!r || !(r.w > 0)) return; const z = L.K[0] * L.BIG * (i.h.w.kit.size || 1), q = z / Math.min(6, z * i.S); pad = pad || document.createElement('canvas'); pad.width = r.w; pad.height = r.h; const b = pad.getContext('2d');
    for (const [m, d] of [['source-over', 0], ['source-in', 1.15], ['destination-out', 2.1]]) { b.globalCompositeOperation = m; b.drawImage(r.cv, r.sx, r.sy, r.w, r.h, d / q, d / q, r.w, r.h); } b.globalCompositeOperation = 'source-in'; b.fillStyle = color; b.fillRect(0, 0, r.w, r.h); g.globalAlpha = alpha; g.drawImage(pad, i.x + r.x * q, i.y + r.y * q, r.w * q, r.h * q); g.globalAlpha = 1;
  };
  // ประกายสี่แฉก: r = ความยาวแฉก
  const glint = (g, i, q, r) => {
    if (!(r > 0.4)) return;
    const c = i.h.lk.star, f = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], r * 1.1); f.addColorStop(0, c + 'cc'); f.addColorStop(0.4, c + '55'); f.addColorStop(1, c + '00'); g.fillStyle = f; g.beginPath(); g.arc(q[0], q[1], r * 1.1, 0, 7); g.fill();
    g.fillStyle = '#fffdf2'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, d = k % 2 ? r * 0.17 : k % 4 ? r * 0.72 : r; g[k ? 'lineTo' : 'moveTo'](q[0] + Math.sin(a) * d, q[1] - Math.cos(a) * d); } g.closePath(); g.fill();
  };
  // วินาทีหลังจังหวะโดนของท่านี้   pick(ชนิดของ fx) เลือกเฉพาะบางจังหวะ   ไม่มี = 9
  const since = (h, clip, u, pick) => { if (!/combo|cast/.test(clip || '')) return 9; const t = u * h.natural(clip), L0 = h.hitTimes(clip).filter(q => !pick || pick(q.kind)).map(q => t - q.t).filter(d => d > -0.004); return L0.length ? Math.min(...L0) : 9; };
  // แสงปลายปืน เฉพาะ 2 เฟรมที่เพิ่งลั่น   r = ความยาว (ไม่เกิน 14 ภาพจะพอดีกรอบ) fat = อ้วนขึ้น
  const flash = (g, i, l, e, r, pick, fat) => {
    const d = since(i.h, i.P.clip, i.P.u, pick); if (d > 0.075) return; const R = r * (1 - Math.max(0, d) / 0.1), p = i.on(l, e), t = i.on(l + 9, e), y = fat || 1; g.save(); g.translate(p[0], p[1]); g.rotate(Math.atan2(t[1] - p[1], t[0] - p[0])); g.lineJoin = 'round';
    const f = g.createRadialGradient(R * 0.5, 0, 0, R * 0.5, 0, R * 1.25); f.addColorStop(0, '#ffd98add'); f.addColorStop(1, '#ffb03a00'); g.fillStyle = f; g.beginPath(); g.arc(R * 0.5, 0, R * 1.25, 0, 7); g.fill(); g.beginPath(); [[-0.1, 0], [0.18, -0.3], [0.12, -0.86], [0.56, -0.36], [1.02, -0.6], [0.9, -0.2], [1.6, 0], [0.9, 0.2], [1.02, 0.6], [0.56, 0.36], [0.12, 0.86], [0.18, 0.3]].forEach((q, j) => g[j ? 'lineTo' : 'moveTo'](q[0] * R, q[1] * R * y)); g.closePath(); g.lineWidth = 2.6; g.strokeStyle = '#e0812c'; g.stroke(); g.fillStyle = '#fff6cf'; g.fill(); g.restore();
  };
  // หมุนอาวุธรอบแกน n ไป a องศา   และจุดปลายอาวุธ (l, e) ที่หมุนย้อนกลับไป 0..a องศา ใช้ทั้งวาดรอยและเผื่อกรอบภาพ
  const roll = (V, q, n, a) => V.qmul(V.qexp(V.mul(n, a * D2R)), q), arc = (V, ax, n, a, l, e, N) => { const v = V.add(V.mul(V.col(ax, 2), l), V.mul(V.col(ax, 1), e || 0)), P = []; for (let k = 0; k <= N; k++) P.push(V.mv(V.mq(V.qexp(V.mul(n, -a * k / N * D2R))), v)); return P; };
  // แถบเรียวหาง: หัวแถบอยู่จุดแรกของ P   both = เรียวสองปลาย
  const tape = (g, i, P, w, alpha, both) => {
    const N = P.length - 1, side = s => P.map((p, k) => { const q = P[Math.min(N, k + 1)], o = P[Math.max(0, k - 1)], x = q[0] - o[0], y = q[1] - o[1], d = Math.hypot(x, y) || 1, r = w * (both ? Math.sin(Math.PI * (k + 0.15) / (N + 0.3)) : 1 - k / N) * s; return [p[0] - y / d * r, p[1] + x / d * r]; });
    g.beginPath(); [...side(1), ...side(-1).reverse()].forEach((q, k) => g[k ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); g.lineJoin = 'round'; g.globalAlpha = alpha; g.lineWidth = 2.2; g.strokeStyle = i.h.pup.lc || '#5a2030'; g.stroke(); g.fillStyle = '#fff7dc'; g.fill(); g.globalAlpha = 1;
  };
  // รอยควง: ปลายอาวุธวาดโค้งตามแกน n ย้อนหลัง a องศา
  const swirl = (g, i, n, a, l, e, alpha, w) => { if (a > 12) tape(g, i, arc(i.V, i.w.ax, n, a, l, e, 14).map(v => i.at(v)), w || 1.7, alpha); };
  // รอยหมุนทั้งตัว: ปลายอาวุธกวาดรอบแกนตั้งของตัวย้อนหลัง a องศา  หยุดตรงที่อ้อมไปอีกฝั่งของตัว ไม่ให้ทับหน้า
  const whirl = (g, i, a, w, alpha) => {
    const q = i.h.kit.reach(i.w).tip, y = Math.atan2(i.sa, i.ca), side = i.h.pup.depth(i.P, i.w, i.h.kit) >= 1 ? 1 : -1, P = []; for (let k = 0; k <= 24; k++) { const b = y - a * k / 24 * D2R, c = Math.cos(b), s = Math.sin(b), d = q[2] * c - q[0] * s; if (d * side < -14) break; P.push([q[0] * c + q[2] * s, q[1] + d * L.M.TILT]); } if (P.length > 4) tape(g, i, P, w, alpha);
  };
  // เผื่อกรอบภาพให้ของที่วาดเลยปลายอาวุธ: L.Hero.span อ่าน st.whip ของทุกอาวุธ และใช้จุดสุดท้ายเป็นปลายอาวุธ จึงปิดท้ายด้วยปลายจริง   pts = เวกเตอร์จากมือ (หน่วยเดิม)
  const room = (p, i, pts, off) => { const V = i.V, w = i.h.w, z = L.BIG * (w.kit.size || 1), st = (off ? (p.st || {}).l : p.st) || {}, whip = [...(st.whip || []).slice(0, -1), ...pts.map(v => V.mul(v, z)), V.mul(V.col(V.mq(off ? p.q2 : p.q), 2), w.tip)], q = Object.assign({}, st, { whip }); p.st = off ? Object.assign({}, p.st, { l: q }) : q; return p; };
  // มุมหลัง (ทิศ 3 กับ 4) ลำตัวบังของที่ถือข้างหน้ามิด จึงเบี่ยงอาวุธออกขวาจอ a องศา ยกปลาย e องศา ให้ยังรู้ว่าถืออะไร   veer ใช้ใน pose() ปลายกระบอกที่เกมถามจึงตรงกับภาพ
  // late ใช้ใน under(): เบี่ยงให้ภาพที่ L.warm วาดเก็บล่วงหน้า เพราะตอนนั้น pose() ยังไม่รู้ทิศ
  const rear = h => (h.n8 > 4 ? 8 - h.n8 : h.n8) > 2, away = i => Math.cos(Math.atan2(i.sa, i.ca) - i.P.turn) < -0.3, tilt = (V, ax, [a, e]) => { const d = V.col(ax, 2), r = (Math.hypot(d[0], d[1]) || 1) / D2R; return V.qmul(V.qexp([0, 0, -a * D2R]), V.qexp([d[1] * e / r, -d[0] * e / r, 0])); };
  const veer = (p, i, t) => {
    if (!i.armed && !/combo|cast|channel|ready/.test(i.name)) return p; const V = i.V, back = rear(i.h), tip = i.h.w.tip + 4;
    for (const off of p.q2 ? [0, 1] : [0]) { const k = off ? 'q2' : 'q', T = tilt(V, V.mq(p[k]), t); if (back) { p.rear = 1; p[k] = V.qmul(T, p[k]); } else room(p, i, [V.mv(V.mq(T), V.mul(V.col(V.mq(p[k]), 2), tip))], off); } return p; };
  const late = (i, t) => { if (i.w.at === 'hand' && away(i) && !(i.P.src && i.P.src.rear)) i.w.ax = i.V.mm(i.V.mq(tilt(i.V, i.w.ax, t)), i.w.ax); };
  // ฝุ่นที่เท้าตอนไถล   d = วินาทีหลังถูกถีบ
  const dust = (g, i, d) => {
    if (d < 0.01 || d > 0.2) return; const k = d / 0.2, p = i.h.pup; for (const [n, l] of i.P.rl.entries()) { const a = p.pr(l[3]), b = p.pr(l[4]), x = a[0] > b[0] ? a : b; for (const [dx, dy, r] of [[4, 1, 4.2], [10, -1, 3.2], [15, 1.6, 2.2]]) { const z = r * (0.7 + 0.8 * k); g.globalAlpha = 0.85 * (1 - k); g.beginPath(); g.arc(x[0] + dx * (0.5 + k) + n, Math.min(x[1], 0) + dy - 4 * k, z, 0, 7); g.lineWidth = 1.6; g.strokeStyle = '#b79a78'; g.stroke(); g.fillStyle = '#fbf0da'; g.fill(); } } g.globalAlpha = 1;
  };

  // ธนู: นักแม่นธนูใจเย็น  แขนซ้ายเหยียดสุด ศอกขวาไปหลังสุด อกเปิด = ตัว T   ปล่อยแล้วมือดีดเปิดออก คันพลิกคว่ำ
  K.bow = { size: 1.24,
    ready: [
      { t: 0.2, L: [-6, -29, 28], D: [-18, -12], R: -18, e: 58, feet: 'side', lean: 5, z: -7.4, yaw: -52, tw: -12, st: { pull: 7, arrow: 1 } },
      { t: 0.2, L: [-6, -27, 28], D: [-18, -10], R: -18.6, e: 57, feet: 'side', lean: 4, z: -6.4, yaw: -52, tw: -13, st: { pull: 7.5, arrow: 1 } },
      { t: 0.2, L: [-6, -31, 28], D: [-18, -14], R: -17.4, e: 59, feet: 'side', lean: 6, z: -8.4, yaw: -52, tw: -11, st: { pull: 6.5, arrow: 1 } } ],
    moves: [
      [ // ยิงตรง: ยกขึ้น น้าวสุดแขน ค้างเล็ง ปล่อย
        { t: 0.09, L: [-6, -10, 29], D: [-16, 4], R: -18, e: 48, feet: 'side', lean: 3, z: -6, yaw: -56, tw: -10, st: { pull: 7, arrow: 1 } },
        { t: 0.11, L: [-5, -4, 30], D: [-21, 1], R: -33.4, e: 48, feet: 'side', lean: -2, z: -7, y: -1, yaw: -60, tw: -18, st: { pull: 17.6, arrow: 1 } },
        { t: 0.08, L: [-5, -3, 30], D: [-22, 1], R: -36, e: 48, feet: 'side', lean: -5, z: -7.6, y: -1.4, yaw: -62, tw: -22, st: { pull: 19.4, arrow: 1 } },
        { t: 0.07, L: [-4, -6, 30], D: [-14, -2], R: [138, 0, 20.6], e: 46, feet: 'side', lean: 5, z: -7, yaw: -62, tw: -18, fx: 'arrow', st: { pull: 0, arrow: 0 } },
        { t: 0.12, L: [-10, -14, 29], D: [-16, -40], R: [120, -18, 19], e: 66, feet: 'side', lean: 7, z: -7.4, yaw: -58, tw: -12, st: { pull: 0, arrow: 0 } } ],
      [ // ยิงรัวสองดอก: ก้าวย่อต่ำ คันนอนขวาง แล้วลุกขึ้นยิงซ้ำ
        { t: 0.08, L: [-6, -20, 28], D: [-14, 6], R: -25, e: 82, feet: 'lungeL', lean: 13, z: -11, yaw: -54, tw: -8, st: { pull: 12, arrow: 1 } },
        { t: 0.07, L: [-4, -18, 29], D: [-16, 5], R: -31, e: 84, feet: 'lungeL', lean: 9, z: -12.4, yaw: -56, tw: -14, st: { pull: 16, arrow: 1 } },
        { t: 0.06, L: [-4, -17, 29], D: [-10, 10], R: [128, -16, 20], e: 82, feet: 'lungeL', lean: 15, z: -12, yaw: -56, tw: -12, fx: 'arrow', st: { pull: 0, arrow: 0 } },
        { t: 0.08, L: [-5, -4, 30], D: [-21, 1], R: -33.6, e: 52, feet: 'lungeL', lean: 2, z: -9, yaw: -60, tw: -19, st: { pull: 17.8, arrow: 1 } },
        { t: 0.06, L: [-4, -4, 30], D: [-12, 6], R: [138, 6, 20.6], e: 50, feet: 'lungeL', lean: 12, z: -9, yaw: -62, tw: -18, fx: 'arrow', st: { pull: 0, arrow: 0 } },
        { t: 0.1, L: [-10, -20, 28], D: [-14, -36], R: [112, -24, 18], e: 72, feet: 'lungeL', lean: 11, z: -10, yaw: -56, tw: -12, st: { pull: 0, arrow: 0 } } ],
      [ // ฝนธนู: คุกเข่า เอนหลังเล็งฟ้า ค้าง แล้วปล่อยทั้งตัว
        { t: 0.12, L: [-14, -36, 26], D: [-16, -30], R: -16, e: 60, feet: 'kneel', lean: 17, z: -15, yaw: -50, tw: -8, st: { pull: 5, arrow: 1 } },
        { t: 0.14, L: [-40, 5, 30], D: [-54, 29], R: -28, e: 58, feet: 'kneel', lean: -3, z: -15, yaw: -30, tw: -10, st: { pull: 13, arrow: 1 } },
        { t: 0.18, L: [-40, 8, 30], D: [-56, 34], R: -33, e: 58, feet: 'kneel', lean: -11, z: -17, y: -1, yaw: -30, tw: -14, st: { pull: 17, arrow: 1 } },
        { t: 0.07, L: [-36, 17, 30], D: [-44, 43], R: [128, -30, 20.6], e: 52, feet: 'kneel', lean: -3, z: -12.6, yaw: -40, tw: -12, fx: 'rain', cape: 48, st: { pull: 0, arrow: 0 } },
        { t: 0.2, L: [-24, 4, 29], D: [-26, -14], R: [116, -38, 19], e: 74, feet: 'kneel', lean: 5, z: -14, yaw: -46, tw: -12, st: { pull: 0, arrow: 0 } } ] ],
    cast: [
      { t: 0.14, L: [-24, -38, 25], D: [-26, -30], R: -16, e: 58, feet: 'side', lean: 17, z: -13, yaw: -40, tw: -8, st: { pull: 5, arrow: 1 } },
      { t: 0.1, L: [-62, 14, 30], D: [-74, 32], R: -32, e: 58, feet: 'wide', lean: -6, z: -6, yaw: -16, tw: -8, cape: 34, st: { pull: 16, arrow: 1 } },
      { t: 0.11, L: [-62, 22, 30], D: [-66, 46], R: [112, -30, 20.6], e: 50, feet: 'wide', lean: -12, z: -3, yaw: -18, tw: -4, fx: 'cast', cape: 48, st: { pull: 0, arrow: 0 } },
      { t: 0.23, L: [-56, 4, 29], D: [-54, 8], R: [104, -40, 19], e: 64, feet: 'wide', lean: -2, z: -6, yaw: -24, tw: -8, cape: 40, st: { pull: 0, arrow: 0 } } ],
    channel: [
      { t: 0.6, L: [-62, 11, 30], D: [-74, 28], R: -31, e: 60, feet: 'wide', lean: -5, z: -8.8, yaw: -16, tw: -8, cape: 32, st: { pull: 15.4, arrow: 1 } },
      { t: 0.6, L: [-62, 13, 30], D: [-74, 30], R: -33, e: 60, feet: 'wide', lean: -7, z: -7.2, yaw: -16, tw: -10, cape: 48, st: { pull: 17, arrow: 1 } } ],
    hold: { a: [16, 36], f: [56, 30], D: [-46, 18, 66], s: 0.3, b: 5, w: { a: [10, 28], f: [40, 22], D: [-46, 14, 62] } },
    // เผื่อกรอบภาพให้ปลายคันทั้งสองข้าง
    rest(w, i) { const V = i.V, z = L.BIG * this.size, e = V.col(w.ax, 1), d = V.col(w.ax, 2); w.st = Object.assign({}, w.st, { whip: [1, -1].map(s => V.add(V.mul(e, 23 * s * z), V.mul(d, -7 * z))).concat([V.mul(d, 8)]) }); },
    // ศอกขวายกขึ้นแนวเดียวกับลูกธนูตอนน้าวสาย
    pose(p, i) { if (p.q) { const V = i.V, A = V.mq(p.q); room(p, i, [1, -1].map(s => V.add(V.mul(V.col(A, 1), 23 * s), V.mul(V.col(A, 2), -7)))); } const u = p.st && p.v[40] > 0.01 ? p.v[40] * Math.min(1, (p.st.pull || 0) / 9) : 0; if (u > 0) { const V = i.V, d = V.mv(V.mq(p.q), [0, 0, -1]), e = [d[0] * 0.7 + 0.6, d[1] * 0.7 - 0.5, d[2] * 0.6 + 0.7]; for (let k = 0; k < 3; k++) p.v[31 + k] += (e[k] - p.v[31 + k]) * u; } return p; },
    under: (g, i) => snap(i),
    draw(g, i) { rim(g, i, '#fff3d6', 0.95); const s = i.w.st, u = s.arrow > 0.5 ? ((s.pull || 0) - 10) / 7 : 0; if (u > 0) glint(g, i, i.on(22 - s.pull, 0), 4 + 7 * u + (i.P.clip === 'channel' ? 2 * Math.sin(i.P.u * Math.PI * 4) : 0)); } };

  // หน้าไม้: พลหน้าไม้ตั้งหลักแน่น  ถือเฉียงออกข้างให้เห็นคันกาง  ยื่นสุดแขนตอนยิง ปลายเชิด ตัวถอยครึ่งก้าว แล้วมือซ้ายรูดสายขึ้นไก
  // เบี่ยงกี่องศาตอนมองจากหลัง: ท่าร่ายชูพ้นตัวอยู่แล้ว จึงคลายตั้งแต่ต้นท่า   คอมโบ 2 ปืนกวาดไปซ้าย ต้องเบี่ยงมากขึ้น
  const XT = (c, u) => { const k = c === 'channel' ? 0 : c === 'cast' ? 1 - step(0, 0.2, u) : 1; return [/walk|run/.test(c) ? 95 : 60 * k + (c === 'combo2' ? 55 * (step(0.45, 0.67, u) - step(0.78, 1, u)) : 0), 10 * k]; };
  K.xbow = { size: 1.3,
    ready: [
      { t: 0.2, R: [38, -38, 15], D: [-46, 10], L: 12, e: -44, lean: 6, z: -7, yaw: -34, tw: -4 },
      { t: 0.2, R: [38, -37, 15], D: [-46, 12], L: 12, e: -44, lean: 5, z: -6, yaw: -34, tw: -5 },
      { t: 0.2, R: [38, -39, 15], D: [-46, 8], L: 12, e: -44, lean: 7, z: -8, yaw: -34, tw: -3 } ],
    moves: [
      [ // ยิงลูกดอก: ยื่นสุดแขน ยิง ปลายเชิด ตัวเอนถอยครึ่งก้าว
        { t: 0.08, R: [-10, -22, 19], D: [-38, 4], L: 11, e: -50, lean: 10, z: -7.6, y: 1, yaw: -40, tw: -2 },
        { t: 0.04, R: [-10, -20, 19], D: [-36, 1], L: 11, e: -50, lean: 15, z: -9.4, y: 1.8, yaw: -40, tw: -4 },
        { t: 0.05, R: [-10, -6, 20], D: [-35, 23], L: 11, e: -50, lean: -6, z: -7, y: -2, yaw: -36, tw: -2, fx: 'bolt', st: { cock: 0 } },
        { t: 0.08, R: [-14, 8, 20], D: [-46, 52], L: 11, e: -60, lean: -17, z: -8.4, y: -5.4, yaw: -32, tw: 2, st: { cock: 0 } },
        { t: 0.12, R: [8, -28, 18], D: [-46, -8], L: 12, e: -44, lean: 6, z: -7.6, y: -3, yaw: -34, tw: -4, st: { cock: 0 } } ],
      [ // ขึ้นสายแล้วยิง: กดปลายลงพื้น มือซ้ายรูดสายขึ้นไก แล้วย่อต่ำยิงแบบตะแคงคัน กวาดออกข้าง
        { t: 0.06, R: [30, -26, 16.6], D: [-36, -48], L: 14, e: -20, lean: 18, z: -10, yaw: -30, tw: -6, st: { cock: 0 } },
        { t: 0.07, R: [36, -18, 15.6], D: [-36, -54], L: 4, e: -20, lean: 11, z: -11, yaw: -34, tw: -16, st: { cock: 1 } },
        { t: 0.05, R: [-6, -42, 19], D: [-40, -4], L: 11, e: -90, feet: 'wide', lean: 19, z: -16, yaw: -36, tw: -2 },
        { t: 0.05, R: [0, -37, 19.4], D: [-40, 7], L: 11, e: -94, feet: 'wide', lean: 11, z: -16, y: -1, yaw: -36, tw: -6, fx: 'bolt', st: { cock: 0 } },
        { t: 0.08, R: [-34, -30, 20], D: [-92, 16], L: 11, e: -100, feet: 'wide', lean: -4, z: -14, y: -2.4, yaw: -34, tw: -30, st: { cock: 0 } },
        { t: 0.12, R: [-6, -34, 18], D: [-60, -6], L: 12, e: -60, feet: 'wide', lean: 9, z: -11, y: -2, yaw: -34, tw: -14, st: { cock: 0 } } ],
      [ // คุกเข่ายิงกระจาย: ลงเข่าพร้อมขึ้นสาย เล็งค้าง แล้วถีบจนปืนลอยเหนือหัว
        { t: 0.1, R: [34, -24, 16.4], D: [-34, -52], L: 5, e: -20, feet: 'kneel', lean: 21, z: -14, yaw: -32, tw: -12, st: { cock: 1 } },
        { t: 0.12, R: [-10, -14, 19], D: [-38, 10], L: 11, e: -30, feet: 'kneel', lean: 4, z: -17, yaw: -42, tw: -4 },
        { t: 0.12, R: [-10, -14, 18.6], D: [-36, 6], L: 11, e: -28, feet: 'kneel', lean: 12, z: -18, yaw: -44, tw: -7, st: { aim: 1 } },
        { t: 0.05, R: [-14, -6, 20], D: [-40, 19], L: 11, e: -32, feet: 'kneel', lean: 0, z: -17, y: -1, yaw: -40, tw: -4, fx: 'bolt3', cape: 44, st: { cock: 0 } },
        { t: 0.08, R: [-36, 26, 20.4], D: [-66, 62], L: 10, e: -50, feet: 'kneel', lean: -28, z: -15, y: -7, yaw: -26, tw: 6, cape: 50, st: { cock: 0 } },
        { t: 0.144, R: [6, -20, 18], D: [-46, 14], L: 12, e: -44, feet: 'kneel', lean: 4, z: -16, y: -3, yaw: -36, tw: -4, st: { cock: 0 } } ] ],
    cast: [ // ชูขึ้นฟ้ามือเดียวเยื้องหลังไหล่ขวา ยิงพลุ แล้วถีบตัวเอน
      { t: 0.14, R: [40, -52, 14], D: [-40, -20], L: 12, e: -40, lean: 18, z: -13, yaw: -20, tw: -8 },
      { t: 0.1, R: [100, 20, 19.4], D: [134, 46], L: [-58, -8, 17], e: 84, feet: 'wide', lean: 2, z: -5, yaw: -8, tw: 10, cape: 34, st: { aim: 1 } },
      { t: 0.11, R: [106, 36, 17.6], D: [150, 66], L: [-62, 4, 18.6], e: 88, feet: 'wide', lean: -9, z: -3, yaw: -8, tw: 16, fx: 'cast', cape: 48, st: { cock: 0 } },
      { t: 0.23, R: [98, 12, 18.4], D: [126, 40], L: [-56, -20, 17], e: 80, feet: 'wide', lean: -1, z: -6, yaw: -8, tw: 8, cape: 40, st: { cock: 0 } } ],
    channel: [
      { t: 0.6, R: [98, 16, 19.2], D: [130, 44], L: [-50, -20, 17], e: 82, feet: 'wide', lean: 3, z: -8.8, yaw: -8, tw: 8, cape: 32, st: { aim: 0.7 } },
      { t: 0.6, R: [98, 20, 19.2], D: [132, 48], L: [-52, -24, 17], e: 82, feet: 'wide', lean: 1, z: -7.2, yaw: -8, tw: 10, cape: 48, st: { aim: 1.1 } } ],
    hold: { p: [9.6, 9, -13], D: [-58, 12, -46], g: 12, b: 3 },
    pose: (p, i) => veer(p, i, XT(i.name, i.u)),
    under(g, i) { late(i, XT(i.P.clip, i.P.u)); snap(i); },
    draw(g, i) { rim(g, i, '#fff3d6', 0.8); const u = i.w.st.aim || 0; if (u > 0.05 && i.w.at === 'hand') glint(g, i, i.on(21.5, -2.4), 10 * u); } };

  // ปืนพกคู่: มือปืนลีลาจัด  ยิงสลับมือ มือที่ลั่นเด้งขึ้น อีกมือเล็งรอ  การ์ดควงปืนขวาหนึ่งรอบต่อลมหายใจ
  const SPIN = (H, u) => 360 * H.smooth((u - 0.4) / 0.56);            // ควงปืนตั้งแต่กลางลมหายใจ
  const PT = (c, u) => [c === 'channel' ? 0 : c === 'cast' || c === 'combo3' ? 60 - 60 * step(0, 0.2, u) : 60, 0], hoop = (V, a) => V.mv(V.mq(V.qexp([0, 0, -a * D2R])), HOOP);
  K.pistol = { size: 1.35,
    ready: [
      { t: 0.2, R: [112, -48, 17], D: [-34, 4], L: [-26, -8, 18.8], LD: [-30, 4], lean: 4, z: -7, yaw: -22, tw: -6 },
      { t: 0.2, R: [112, -47, 17], D: [-34, 6], L: [-26, -6.6, 18.8], LD: [-30, 6], lean: 3, z: -6.2, yaw: -22, tw: -7 },
      { t: 0.2, R: [112, -49, 17], D: [-34, 2], L: [-26, -9.4, 18.8], LD: [-30, 2], lean: 5, z: -7.8, yaw: -22, tw: -5 } ],
    moves: [
      [ // ยิงมือขวา: เหยียดสุดแขน ลั่น แล้วเด้งขึ้น  มือซ้ายเลื่อนขึ้นมาเล็งรอ
        { t: 0.07, R: [2, -8, 20.6], D: [-8, -2], L: [-56, -30, 13], LD: [-40, 44], lean: 10, z: -8, y: 2, yaw: -4, tw: 22 },
        { t: 0.045, R: [3, -4, 20.6], D: [-8, 9], L: [-54, -30, 13.4], LD: [-38, 42], lean: 7, z: -8, y: 2, yaw: -4, tw: 20, fx: 'bullet' },
        { t: 0.07, R: [6, 14, 18.6], D: [-12, 62], L: [-24, -12, 17.4], LD: [-16, 8], lean: -3, z: -7, yaw: -8, tw: 2 },
        { t: 0.07, R: [40, -20, 15.6], D: [-10, 24], L: [-10, -8, 20], LD: [-8, 0], lean: 5, z: -7, yaw: -14, tw: -10 } ],
      [ // ยิงมือซ้าย: ก้าวไขว้ มือขวาไขว้ลอดใต้แขนซ้าย
        { t: 0.07, R: [-6, -34, 14], D: [-50, 6], L: [-6, -6, 20.6], LD: [-4, -2], feet: 'pass_', lean: 12, z: -9, y: 2, yaw: -20, tw: -24 },
        { t: 0.045, R: [-6, -34, 14], D: [-50, 6], L: [-6, -3, 20.6], LD: [-6, 9], feet: 'pass_', lean: 8, z: -9, y: 2, yaw: -20, tw: -22, fx: 'bulletL' },
        { t: 0.07, R: [2, -28, 16], D: [-32, 6], L: [-14, 16, 18.6], LD: [-16, 62], feet: 'pass_', lean: -2, z: -8, yaw: -18, tw: -6 },
        { t: 0.07, R: [34, -22, 17], D: [-10, 6], L: [-34, -14, 16.6], LD: [-24, 26], feet: 'pass_', lean: 5, z: -8, yaw: -14, tw: 4 } ],
      [ // หมุนตัวกราดสองกระบอก จบด้วยลั่นพร้อมกัน แขนสะบัดแยก
        { t: 0.08, R: [-20, -24, 15], D: [-70, 10], L: [20, -30, 15], LD: [70, 10], feet: 'wide', lean: 12, z: -12, yaw: 0, tw: 0 },
        { t: 0.055, R: [84, 10, 20.6], D: [88, 14], L: [-84, -12, 20.6], LD: [-88, -14], feet: 'close', lean: 0, z: -9, turn: 90, yaw: 0, tw: 0, fx: 'bullet', cape: 44 },
        { t: 0.055, R: [84, 4, 20.6], D: [88, 6], L: [-84, -4, 20.6], LD: [-88, -6], feet: 'wide', lean: 0, z: -9, turn: 180, yaw: 0, tw: 0, cape: 46 },
        { t: 0.055, R: [84, -10, 20.6], D: [88, -12], L: [-84, 12, 20.6], LD: [-88, 14], feet: 'close', lean: 0, z: -9, turn: 270, yaw: 0, tw: 0, fx: 'bullet', cape: 46 },
        { t: 0.06, R: [8, -10, 20.4], D: [-4, -2], L: [-12, -10, 20.4], LD: [-8, -2], feet: 'wide', lean: 15, z: -11, y: 2, turn: 360, yaw: 0, tw: 0, cape: 40 },
        { t: 0.05, R: [10, -7, 20.6], D: [-2, 8], L: [-13, -7, 20.6], LD: [-10, 8], feet: 'wide', lean: 9, z: -11, y: 2, turn: 360, yaw: 0, tw: 0, fx: 'bullet2', cape: 44 },
        { t: 0.16, R: [104, 20, 19.4], D: [116, 56], L: [-48, 16, 19.6], LD: [-54, 54], feet: 'wide', lean: -8, z: -7, y: -1, turn: 360, yaw: 0, tw: 0, cape: 46 } ] ],
    cast: [
      { t: 0.14, R: [-18, -40, 14], D: [-74, 6], L: [18, -46, 14], LD: [74, 6], lean: 18, z: -13, yaw: 0, tw: 0 },
      { t: 0.1, R: [104, 20, 20], D: [122, 40], L: [-44, -18, 20.4], LD: [-50, -8], feet: 'wide', lean: 2, z: -6, yaw: -6, tw: 8, cape: 34 },
      { t: 0.11, R: [106, 28, 20], D: [130, 56], L: [-44, -13, 20.4], LD: [-51, 8], feet: 'wide', lean: -9, z: -3.4, yaw: -6, tw: 14, fx: 'cast', cape: 48 },
      { t: 0.23, R: [98, 16, 18.4], D: [112, 60], L: [-44, -14, 18.6], LD: [-48, 26], feet: 'wide', lean: -1, z: -6, yaw: -6, tw: 8, cape: 40 } ],
    channel: [
      { t: 0.6, R: [98, -8, 19], D: [0, 0], L: [-60, -8, 19], LD: [0, 0], feet: 'wide', lean: 4, z: -8.8, yaw: -6, tw: 0, cape: 32 },
      { t: 0.6, R: [98, -4, 19], D: [0, 0], L: [-60, -4, 19], LD: [0, 0], feet: 'wide', lean: 2, z: -7.2, yaw: -6, tw: 0, cape: 48 } ],
    hold: { dual: 1, a: [-14, 26], f: [58, 12], D: [-8, -8, 0], s: 0.6, b: 6, w: { a: [-4, 18], f: [40, 10], D: [-6, -30, 0] } },
    pose(p, i) {
      const V = i.V, c = i.name, t = PT(c, i.u), n = hoop(V, rear(i.h) ? t[0] : 0); veer(p, i, t); if (c === 'ready') { p.q = roll(V, p.q, n, SPIN(i.H, i.u)); room(p, i, arc(V, V.mq(p.q), n, 150, 15, -3, 4)); room(p, i, [], 1); }
      else if (c === 'channel') { p.q = roll(V, p.q, HOOP, 720 * i.u); p.q2 = roll(V, p.q2, HOOP, 720 * i.u + 180); room(p, i, arc(V, V.mq(p.q), HOOP, 120, 15, -3, 4)); room(p, i, arc(V, V.mq(p.q2), HOOP, 120, 15, -3, 4), 1); } return p; },
    under(g, i) { const c = i.P.clip, t = PT(c, i.P.u); late(i, t); snap(i); if (i.w.at !== 'hand') return; if (c === 'channel') swirl(g, i, HOOP, 120, 15, -3, 0.9); else if (c === 'ready' && !i.w.i) swirl(g, i, hoop(i.V, away(i) ? t[0] : 0), Math.min(150, (SPIN(i.H, i.P.u) - SPIN(i.H, i.P.u - 0.1)) * 1.3), 15, -3, 0.9); },
    draw(g, i) { rim(g, i, '#fff3d6', 0.7); flash(g, i, 16.5, -3, 13, k => i.w.i ? k !== 'bullet' : k !== 'bulletL'); } };

  // ลูกซอง: นักเลงคุมถนน  พานท้ายชิดสะโพก เท้ากว้าง  ยิงแล้วทั้งตัวหงาย  ชักปั๊มเห็นมือซ้ายรูด  เดินพาดไหล่
  const GT = (c, u) => { const k = c === 'cast' ? 1 - step(0, 0.2, u) : 1; return /walk|run/.test(c) ? [-60, 15] : [60 * k + (c === 'combo2' ? 40 * (step(0.5, 0.7, u) - step(0.8, 1, u)) : 0), 15 * k]; };
  K.shotgun = { size: 1.1,
    ready: [
      { t: 0.2, R: [56, -46, 14.6], D: [-50, 12], L: 17, feet: 'wide', lean: 3, z: -8, yaw: -30, tw: -4 },
      { t: 0.2, R: [56, -45, 14.6], D: [-50, 14], L: 17, feet: 'wide', lean: 2, z: -7, yaw: -30, tw: -5 },
      { t: 0.2, R: [56, -47, 14.6], D: [-50, 10], L: 17, feet: 'wide', lean: 4, z: -9, yaw: -30, tw: -3 } ],
    moves: [
      [ // ยิงประชิด: กดตัวเข้าหาปืน ลั่น แล้วหงายทั้งตัว
        { t: 0.13, R: [42, -40, 14], D: [-24, 0], L: 17, feet: 'wide', lean: 13, z: -10, y: 2, yaw: -36, tw: -8 },
        { t: 0.05, R: [40, -38, 14], D: [-24, 5], L: 17, feet: 'wide', lean: 10, z: -10, y: 1, yaw: -36, tw: -6, fx: 'pellets' },
        { t: 0.08, R: [34, -22, 17], D: [-32, 46], L: 16, feet: 'wide', lean: -14, z: -9, y: -6, yaw: -28, tw: 6 },
        { t: 0.12, R: [50, -38, 15], D: [-44, 18], L: 16, feet: 'wide', lean: -2, z: -9, y: -4, yaw: -26, tw: 2 } ],
      [ // ฟาดด้วยลำกล้อง: ง้างพาดหลังไหล่ขวา เหวี่ยงสุดตัว
        { t: 0.1, R: [46, 8, 13.4], D: [128, 36], L: 6, e: -60, lean: -1, z: -7, y: -2, yaw: -8, tw: -34 },
        { t: 0.05, R: [16, -18, 16.6], D: [-12, -2], L: 9, e: -90, feet: 'lungeR', lean: 19, z: -10, y: 5, yaw: -22, tw: 14, s: 1, fx: 'hit' },
        { t: 0.1, R: [-22, -26, 16], D: [-98, -8], L: 9, e: -90, feet: 'lungeR', lean: 18, z: -11, y: 5, yaw: -22, tw: 34 },
        { t: 0.09, R: [10, -36, 15], D: [-62, 6], L: 14, e: -40, lean: 8, z: -9, yaw: -24, tw: 10 } ],
      [ // ชักปั๊มสองจังหวะ ประทับไหล่ยื่นสุดแขน แล้วยิงแรงจนปืนดีดขึ้นและตัวลอยถอย
        { t: 0.1, R: [44, -34, 15], D: [-34, 40], L: 10.6, feet: 'wide', lean: -2, z: -7, yaw: -30, tw: -2, st: { pump: 5.4 } },
        { t: 0.08, R: [44, -34, 15], D: [-34, 32], L: 17.4, feet: 'wide', lean: 3, z: -8, yaw: -30, tw: -4, st: { pump: 0 } },
        { t: 0.11, R: [4, 0, 12.8], D: [-40, -4], L: 17, feet: 'wide', lean: 19, z: -13.6, y: 3, yaw: -38, tw: -6 },
        { t: 0.05, R: [5, 1, 12.4], D: [-40, 1], L: 17, feet: 'wide', lean: 14, z: -12, y: 1, yaw: -38, tw: -4, fx: 'blast', cape: 44 },
        { t: 0.09, R: [-18, 34, 18], D: [-58, 74], L: 13, feet: 'air', lean: -26, z: -6, y: -9, air: 8, yaw: -24, tw: 10, cape: 50 },
        { t: 0.14, R: [40, -34, 15], D: [-46, 22], L: 16, feet: 'wide', lean: 9, z: -14, y: -8, yaw: -28, tw: 0, cape: 44 } ] ],
    cast: [
      { t: 0.14, R: [104, -44, 17.6], D: [60, -20], L: [-34, -30, 14], feet: 'wide', lean: 16, z: -13, yaw: -14, tw: -2 },
      { t: 0.1, R: [100, 16, 19.6], D: [130, 44], L: [-56, -12, 17], feet: 'wide', lean: 2, z: -6, yaw: -8, tw: 8, cape: 34 },
      { t: 0.11, R: [104, 26, 18], D: [138, 58], L: [-60, 2, 18.6], feet: 'wide', lean: -11, z: -3.4, yaw: -8, tw: 16, fx: 'cast', cape: 48 },
      { t: 0.23, R: [100, 4, 17.8], D: [134, 34], L: [-54, -22, 17], feet: 'wide', lean: -1, z: -7, yaw: -8, tw: 8, cape: 40 } ],
    channel: [
      { t: 0.6, R: [50, -44, 14.6], D: [-46, 10], L: 17, feet: 'wide', lean: 11, z: -12.8, yaw: -26, tw: -6, cape: 32 },
      { t: 0.6, R: [50, -42, 14.6], D: [-46, 13], L: 17, feet: 'wide', lean: 8, z: -11.2, yaw: -26, tw: -8, cape: 48 } ],
    hold: { a: [4, 12], f: [124, -4], D: [166, 26, 0], s: 0.12, b: 4, lean: 2 },
    // ร่าย: ควงขึ้นลำรอบข้อมือหนึ่งรอบก่อนชี้ฟ้า
    pose(p, i) {
      veer(p, i, GT(i.name, i.u)); const V = i.V, u = i.u * 0.58 / 0.26, d = i.name === 'combo2' ? i.u * 0.34 - 0.15 : 9; if (i.name === 'cast' && u < 1.1) { p.q = roll(V, p.q, HOOP, -360 * (1 - i.H.smooth(u))); room(p, i, arc(V, V.mq(p.q), HOOP, 130, 29, 0, 5)); } else if (d > -0.05 && d < 0.1) room(p, i, arc(V, V.mq(p.q), [0, 0, 1], 120, 29, 0, 5)); else if (i.name === 'combo3') room(p, i, [V.mul(V.col(V.mq(p.q), 2), 33)]); return p; },
    under(g, i) { late(i, GT(i.P.clip, i.P.u)); snap(i); const c = i.P.clip, u = i.P.u * 0.58 / 0.26, d = i.P.u * 0.34 - 0.15; if (c === 'cast' && u < 1.1) swirl(g, i, HOOP, 130, 28, -1.2, 0.9); else if (c === 'combo2' && d > -0.04 && d < 0.09) swirl(g, i, [0, 0, 1], 120 - Math.abs(d) * 700, 28, 0, 0.95, 2.4); },
    draw(g, i) { rim(g, i, '#fff3d6', 0.6); flash(g, i, 28.6, -1.2, 14.5, k => k !== 'hit', 1.35); if (/combo[13]/.test(i.P.clip)) dust(g, i, since(i.h, i.P.clip, i.P.u)); } };

  // ดาวยักษ์: นินจาสะพายดาวแผ่หลังไหล่ขวา มือซ้ายนำหน้า  ขว้างด้วยทั้งตัว แขนไหลเลยเป้า มือว่างผ่อนลง แล้วเอื้อมรับกลับจนตัวเซ
  K.star = { size: 1.3,
    ready: [
      { t: 0.2, R: [166, -50, 18], D: [120, 56], L: [-34, -12, 17.6], lean: 11, z: -9, yaw: -30, tw: -14, st: { spin: 45 } },
      { t: 0.2, R: [166, -49, 18], D: [120, 58], L: [-34, -10, 17.6], lean: 9.6, z: -8, yaw: -30, tw: -15, st: { spin: 45 } },
      { t: 0.2, R: [166, -51, 18], D: [120, 54], L: [-34, -14, 17.6], lean: 12.4, z: -10, yaw: -30, tw: -13, st: { spin: 45 } } ],
    moves: [
      [ // ขว้างไปกลับ: บิดไหล่ง้างสุดหลัง สะบัดออก แขนไหล มือว่างผ่อน เอื้อมรับ
        { t: 0.1, R: [112, -16, 18.6], D: [146, 6], L: [-22, -4, 18], e: -64, lean: 6, z: -10, y: -1, yaw: -30, tw: -26 },
        { t: 0.11, R: [130, -6, 19.6], D: [170, 8], L: [-10, 2, 19.6], e: -60, lean: -3, z: -11, y: -3, yaw: -34, tw: -36, st: { spin: 40 } },
        { t: 0.05, R: [4, -4, 20.6], D: [10, 0], L: [-96, -26, 16], e: -70, feet: 'lungeL', lean: 21, z: -10, y: 5, yaw: -4, tw: 22, s: 1, fx: 'star', st: { gone: 1 } },
        { t: 0.12, R: [-84, -20, 19], D: [118, 10], L: [-130, -30, 16], feet: 'lungeL', lean: 25, z: -12, y: 5, yaw: 6, tw: 42, st: { gone: 1 } },
        { t: 0.16, R: [-20, -66, 17], D: [60, 10], L: [-70, -40, 15], lean: 12, z: -8, yaw: -8, tw: 14, st: { gone: 1 } },
        { t: 0.18, R: [34, 8, 20.6], D: [98, 20], L: [-70, -30, 15], e: 0, lean: 6, z: -7, y: 2, yaw: -10, tw: 14, st: { gone: 1 } },
        { t: 0.02, R: [40, 8, 19], D: [100, 22], L: [-70, -20, 16], e: 0, lean: 0, z: -8, yaw: -14, tw: 4, st: { spin: 20 } },
        { t: 0.08, R: [112, 0, 18.8], D: [124, 28], L: [-36, -6, 18], e: 0, lean: -14, z: -9, y: -5, yaw: -26, tw: -26, st: { spin: 80 } } ],
      [ // หมุนฟันรอบตัว: ดาวสุดแขน ตัวเป็นลูกข่าง จบหมอบต่ำ
        { t: 0.12, R: [104, -6, 19], D: [128, 2], L: [-50, 0, 18], e: -50, lean: 7, z: -12, y: -1, yaw: -20, tw: -30 },
        { t: 0.055, R: [60, -8, 20.4], D: [70, 0], L: [-100, 6, 18.6], e: -48, feet: 'wide', lean: 9, z: -10, turn: 90, s: 1, fx: 'hit', cape: 46 },
        { t: 0.055, R: [60, -6, 20.4], D: [70, 2], L: [-100, 6, 18.6], e: -48, feet: 'close', lean: 7, z: -9, turn: 180, s: 1, cape: 48 },
        { t: 0.055, R: [60, -6, 20.4], D: [70, 2], L: [-100, 6, 18.6], e: -48, feet: 'wide', lean: 7, z: -9, turn: 270, s: 1, fx: 'hit', cape: 48 },
        { t: 0.055, R: [56, -10, 20.4], D: [60, -4], L: [-100, 2, 18.6], e: -48, feet: 'close', lean: 12, z: -11, turn: 360, s: 1, cape: 46 },
        { t: 0.17, R: [-44, -22, 18.6], D: [-62, -8], L: [-120, -20, 17], e: -46, feet: 'lungeL', lean: 21, z: -15, y: 2, turn: 360, yaw: 0, tw: 34, s: 1 } ],
      [ // กระโดดขว้างใหญ่: ชูสองมือเหนือหัว แอ่นหลัง ทุ่มลง หมอบรับพื้น แล้วเอื้อมรับ
        { t: 0.11, R: [80, -34, 17], D: [150, 50], L: [-40, -40, 14], e: 0, lean: 18, z: -15, yaw: -14, tw: -14 },
        { t: 0.14, R: [60, 62, 19.6], D: [142, 60], L: [-60, 50, 18], e: 0, feet: 'air', lean: -16, y: -1, air: 17, yaw: -20, tw: -20, cape: 50, st: { spin: 50 } },
        { t: 0.05, R: [2, 2, 20.6], D: [0, 0], L: [-70, -30, 17], feet: 'air', lean: 26, y: 5, air: 9, yaw: 4, tw: 22, s: 1, fx: 'bigstar', cape: 40, st: { gone: 1 } },
        { t: 0.12, R: [-34, -46, 18], D: [-30, -30], L: [-110, -10, 17], feet: 'lungeR', lean: 29, z: -16, y: 5, yaw: 4, tw: 30, cape: 48, st: { gone: 1 } },
        { t: 0.28, R: [92, 24, 20.6], D: [112, 36], L: [-60, -34, 15], feet: 'lungeR', lean: 3, z: -9, y: 3, yaw: -12, tw: -10, st: { gone: 1 } },
        { t: 0.04, R: [98, 26, 18.6], D: [116, 40], L: [-56, -20, 16], feet: 'lungeR', lean: -2, z: -9, y: 1, yaw: -16, tw: -14, st: { spin: 20 } },
        { t: 0.08, R: [118, 14, 18.4], D: [132, 34], L: [-40, -4, 18], e: 0, lean: -13, z: -11, y: -3, yaw: -22, tw: -24, st: { spin: 80 } } ] ],
    cast: [
      { t: 0.14, R: [130, -58, 16], D: [126, 40], L: [-20, -30, 15], e: 0, lean: 19, z: -14, yaw: -24, tw: -8, st: { spin: 45 } },
      { t: 0.1, R: [116, 14, 19.8], D: [128, 34], L: [-52, -10, 18], e: 0, feet: 'wide', lean: 3, z: -6, yaw: -14, tw: -4, cape: 36, st: { spin: 90 } },
      { t: 0.11, R: [112, 28, 19.8], D: [126, 48], L: [-56, 2, 19], e: 0, feet: 'wide', lean: -7, z: -3.4, yaw: -10, tw: 8, fx: 'cast', cape: 50, st: { spin: 260 } },
      { t: 0.23, R: [114, 18, 19.2], D: [128, 40], L: [-52, -14, 17.6], e: 0, feet: 'wide', lean: -1, z: -6, yaw: -12, tw: 2, cape: 42, st: { spin: 540 } } ],
    channel: [
      { t: 0.6, R: [114, 16, 19.6], D: [128, 38], L: [-48, -10, 18], e: 0, feet: 'wide', lean: 4, z: -8.8, yaw: -12, tw: 0, cape: 34 },
      { t: 0.6, R: [114, 20, 19.6], D: [128, 42], L: [-48, -14, 18], e: 0, feet: 'wide', lean: 2, z: -7.2, yaw: -12, tw: 2, cape: 50 } ],
    hold: { p: [3.4, -10.4, -13.6], D: [120, 56, 0], b: 3, st: { spin: 45 } },
    over: (P, w, yaw) => /ready|walk|run/.test(P.clip) ? (Math.cos(yaw) < -0.05 ? 1 : -1) : 0,      // ดาวอยู่หลังตัวเสมอ ไม่ว่ามองจากทิศไหน
    pose(p, i) { if (i.name === 'channel') p.st = Object.assign({}, p.st, { spin: 720 * i.u }); else if (i.name === 'combo2' && i.u > 0.2) { const z = L.BIG * this.size; room(p, i, [[64, 0], [-64, 0], [0, 64], [0, -64]].map(q => [(q[0] - p.v[28]) / z, (q[1] - p.v[29]) / z, 0])); } if (/cast|channel/.test(i.name)) { const V = i.V, ax = V.mq(p.q); room(p, i, [V.mv(V.mq(tilt(V, ax, [-50, 0])), V.mul(V.col(ax, 2), 13))]); } return p; },      // กรอบภาพพอดีรอยกวาดรอบตัว และดาวที่หันออกในมุมหลัง
    // ริ้วลมรอบแฉกตอนหมุนอยู่ในมือ และรอยกวาดตอนหมุนทั้งตัว
    // (L.facing = ตัวพลิกหน้าใบของดาบ: ดาวไม่เหลือเป็นสันบางเมื่อมองจากข้าง ยกเว้นตอนหมุนทั้งตัว)
    // มุมหลังหันดาวออกมาหาคนดู ให้เห็นครบสี่แฉก (มองตรงหลังพอดีเห็นเต็มอยู่แล้ว)  ช่วงต้นกับท้ายคอมโบค่อยๆ หัน ไม่กระตุก
    under(g, i) {
      const c = i.P.clip, u = i.P.u, V = i.V, turn = away(i) ? (/combo/.test(c) ? 1 - step(0, 0.15, u) + step(0.85, 1, u) : 1) * Math.min(1, (180 - Math.acos(Math.max(-1, i.ca)) / D2R) / 24) : 0; if (turn > 0.01) i.w.ax = V.mm(V.mq(tilt(V, i.w.ax, [-50 * turn, 0])), i.w.ax);
      if (c !== 'combo2') i.w.ax = L.facing(i.H, 'sword', i.w.ax, i.ca, i.sa); snap(i); const s = i.w.st, k = c === 'channel' ? 1 : c === 'cast' && u > 0.24 ? Math.min(1, (1.05 - u) * 2) : 0; if (k > 0.05) for (let n = 0; n < 4; n++) tape(g, i, Array.from({ length: 11 }, (_, j) => { const a = ((s.spin || 0) + n * 90 + 6 - j * 6) * D2R; return i.on(13 + Math.cos(a) * 20.5, Math.sin(a) * 20.5); }), 1.7, 0.85 * k, 1);
      if (c === 'combo2' && u > 0.24 && u < 0.98) whirl(g, i, u < 0.7 ? 125 : 40, 3, u < 0.7 ? 0.95 : 0.6); },
    draw(g, i) { rim(g, i, '#ffffff', 0.5); } };

  // แส้: นักปราบสัตว์ร้าย  ขดหลวมข้างตัว สะบัดแล้วห่วงวิ่งจากโคนไปปลาย   เส้นแส้คิดจากเวลาใน pose() ทั้งหมด ไม่ได้ร้อยจากคีย์ จึงโค้งเรียบทุกเฟรม
  const WN = 20, mixP = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t), step = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  // เดินจากมือทีละข้อ  dir(s) = [az, el] ของข้อที่ s (0 โคน 1 ปลาย) len = ความยาวทั้งเส้น  floor = พื้นต่ำกว่ามือเท่าไร
  const lash = (H, len, dir, floor) => { const o = []; let x = 0, y = 0, z = 0; for (let k = 0; k < WN; k++) { const d = dir((k + 0.5) / WN), q = H.sph(d[0], d[1], len / WN); x += q[0]; y += q[1]; z = Math.max(z + q[2], floor); o.push(x, y, z); } return o; };
  // เส้นในระนาบตั้งที่หันไปทาง az:  a = 0 ออกหน้า 90 ขึ้น 180 ย้อนหลัง   lat(s) = ส่ายข้าง ให้มองจากหน้าตรงแล้วไม่เป็นเส้นแข็ง
  const plane = (az, f, lat) => s => { const a = f(s), c = Math.cos(a * D2R), w = lat ? lat(s) : 0; return [c >= 0 ? az + w : az + 180 - w, Math.asin(Math.sin(a * D2R)) / D2R]; };
  // ขดหลวม: บ่วงใหญ่รอบเดียวห้อยใต้มือ แล้วหางทิ้งลงลากพื้น (แส้ตามชื่อไอเท็มมีแค่สิบกว่าข้อ ขดหลายรอบจะเป็นเหลี่ยม)   sw = แกว่ง   -67 = ระนาบที่เห็นเป็นบ่วงครบ 5 ทิศ
  const BEND = [[0, 172], [0.6, 532], [0.74, 622], [0.88, 596], [1, 545]], coil = (H, sw, floor) => lash(H, 100, plane(-67, s => { let k = 1; while (BEND[k][0] < s) k++; const [a, b] = [BEND[k - 1], BEND[k]]; return sw + a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); }), floor);
  // เกลียวเหนือมือ แกนเอนไปทาง az  หมุนไป u รอบ  รัศมี r0 -> r1  n รอบ สูง h
  const helix = (u, az, r0, r1, n, h, lean) => { const o = [], b = az * D2R; for (let k = 1; k <= WN; k++) { const s = k / WN, a = (u + s * n) * 2 * Math.PI, r = (r0 + (r1 - r0) * s) * Math.min(1, s * 5), up = 3 + h * s; o.push(Math.cos(a) * r + Math.sin(b) * up * lean, Math.sin(a) * r + Math.cos(b) * up * lean, up); } return o; };
  K.whip = { size: 1.05,
    ready: [
      { t: 0.2, R: [60, -36, 16.6], D: [-20, -40], L: [-34, -22, 15.6], lean: 7, z: -7, yaw: -26, tw: -6 },
      { t: 0.2, R: [60, -34.6, 16.6], D: [-20, -40], L: [-34, -20, 15.6], lean: 6, z: -6, yaw: -26, tw: -7 },
      { t: 0.2, R: [60, -37.4, 16.6], D: [-20, -40], L: [-34, -24, 15.6], lean: 8, z: -8, yaw: -26, tw: -5 } ],
    moves: [
      [ // สะบัดข้ามไหล่ไปข้างหน้า ปลายดีดกลับ
        { t: 0.1, R: [92, 14, 18.6], D: [130, 30], L: [-26, -8, 17], lean: 2, z: -8, y: -1, yaw: -24, tw: -26 },
        { t: 0.09, R: [66, 54, 19.6], D: [150, 70], L: [-20, 0, 18.4], lean: -8, z: -6, y: -3, yaw: -26, tw: -32, cape: 40 },
        { t: 0.05, R: [2, 4, 20.6], D: [0, 4], L: [-104, -26, 16], feet: 'lungeR', lean: 21, z: -10, y: 5, yaw: -8, tw: 24, fx: 'whip' },
        { t: 0.08, R: [0, -10, 20.6], D: [0, -8], L: [-110, -28, 16], feet: 'lungeR', lean: 22, z: -10.6, y: 5, yaw: -8, tw: 26 },
        { t: 0.12, R: [36, -20, 17], D: [10, -20], L: [-50, -26, 15], lean: 8, z: -7.6, y: 1, yaw: -14, tw: 6 } ],
      [ // หวดขวางครึ่งวง กวาดจากขวาไปซ้ายจนพันรอบตัว
        { t: 0.11, R: [118, 2, 19.6], D: [140, 6], L: [-16, -4, 18.6], feet: 'wide', lean: 2, z: -10, y: -1, yaw: -26, tw: -38 },
        { t: 0.05, R: [44, -4, 20.6], D: [50, 0], L: [-60, -14, 17], feet: 'wide', lean: 12, z: -11, yaw: -12, tw: -10 },
        { t: 0.05, R: [-10, -6, 20.6], D: [-10, 0], L: [-100, -20, 17], feet: 'wide', lean: 15, z: -11, y: 1, yaw: -4, tw: 20, fx: 'whip' },
        { t: 0.06, R: [-66, -8, 19.6], D: [-70, 2], L: [-124, -20, 17], feet: 'wide', lean: 15, z: -11, y: 1, yaw: 0, tw: 38 },
        { t: 0.13, R: [-84, -2, 18.4], D: [-110, 6], L: [-130, -26, 16], feet: 'wide', lean: 9, z: -9, yaw: 2, tw: 42 } ],
      [ // ควงบ่วงเหนือหัว กระโดด แล้วฟาดพื้นเป็นคลื่น
        { t: 0.13, R: [96, 46, 19.8], D: [100, 76], L: [-44, -14, 17.4], lean: -1, z: -4, yaw: -14, tw: -14, cape: 34 },
        { t: 0.08, R: [100, 50, 20], D: [110, 78], L: [-50, -6, 18], lean: -5, z: -7, y: -1, yaw: -18, tw: -22, cape: 38 },
        { t: 0.09, R: [64, 66, 20], D: [165, 64], L: [-30, 14, 18.6], feet: 'air', lean: -13, y: -2, air: 13, yaw: -22, tw: -30, cape: 48 },
        { t: 0.05, R: [2, -8, 20.6], D: [0, -10], L: [-110, -14, 17.6], feet: 'lungeR', lean: 27, z: -14, y: 5, yaw: -6, tw: 28, fx: 'crack', cape: 46 },
        { t: 0.2, R: [2, -20, 20.4], D: [0, -14], L: [-104, -26, 17], feet: 'lungeR', lean: 25, z: -14, y: 5, yaw: -8, tw: 24 } ] ],
    cast: [
      { t: 0.14, R: [96, -34, 17.4], D: [120, -10], L: [-24, -30, 14.6], feet: 'wide', lean: 15, z: -13, yaw: -20, tw: -12 },
      { t: 0.1, R: [112, 26, 19.8], D: [124, 66], L: [-54, -10, 17.6], feet: 'wide', lean: 2, z: -6, yaw: -12, tw: 0, cape: 36 },
      { t: 0.11, R: [110, 38, 19.8], D: [124, 74], L: [-60, 4, 19], feet: 'wide', lean: -8, z: -3.4, yaw: -8, tw: 10, fx: 'cast', cape: 50 },
      { t: 0.23, R: [112, 30, 19.4], D: [124, 70], L: [-54, -14, 17.6], feet: 'wide', lean: -1, z: -6, yaw: -10, tw: 4, cape: 42 } ],
    channel: [
      { t: 0.6, R: [112, 26, 19.6], D: [124, 68], L: [-48, -12, 17.6], feet: 'wide', lean: 4, z: -8.8, yaw: -10, tw: 2, cape: 34 },
      { t: 0.6, R: [112, 30, 19.6], D: [124, 72], L: [-48, -16, 17.6], feet: 'wide', lean: 2, z: -7.2, yaw: -10, tw: 4, cape: 50 } ],
    hold: { a: [6, 24], f: [44, 6], D: [-20, -40, 0], s: 0.4, b: 4, w: { a: [4, 20], f: [26, 8] } },
    pose(p, i) {
      const H = i.H, v = p.v, u = i.u, c = i.name, fl = -(H.HIPZ[i.h.look.sex] + v[2] + 21.5 * Math.cos(v[6] * D2R) + v[30] - 1.5), sin = Math.sin, W2 = Math.PI * 2;
      if (c === 'ready') p.ex = coil(H, 5 * sin(u * W2), fl); else if (c === 'walk') p.ex = coil(H, 9 * sin(u * W2 * 2), fl); else if (c === 'run') p.ex = coil(H, -14 + 13 * sin(u * W2 * 2), fl);
      else if (c === 'channel') p.ex = helix(u * 3, 132, 6, 14, 1.7, 25, 0.62);
      else if (c === 'cast') { const t = u * 0.58, g = step(0.1, 0.25, t); const z = g * (1 + 0.4 * step(0.24, 0.3, t) * (1 - step(0.3, 0.5, t))); p.ex = mixP(coil(H, 0, fl), helix(t * 3.4, 132, 6 * z, 14 * z, 1.7, 25 * g, 0.62), step(0.05, 0.2, t)); }
      else if (/combo/.test(c)) {
        // ท่าหนึ่งเริ่มจากขด หรือจากปลายท่าก่อนหน้าถ้าต่อคอมโบ   ช่วงท้ายดึงแส้กลับเข้าหาตัว
        const one = t => {
          const roll = plane(0, s => { const s0 = step(0.185, 0.246, t) * 1.5 - 0.3, k = step(s0 - 0.05, s0 + 0.34, s); return (1 - k) * 4 + k * 168; }), sag = plane(0, s => { const k = step(0.24, 0.31, t), d = step(0.3, 0.44, t); return 3 - 10 * k - (26 * k + 22 * d) * s * s * 1.6 + 95 * Math.max(0, s - 0.8) * 5 * (1 - k) * 0.6 + 14 * sin(s * 9 - t * 46) * (1 - d) * k; }, s => 26 * sin(s * 5.6 - 1 + t * 7) * step(0.24, 0.34, t));
          return t < 0.246 ? lash(H, 92, roll, fl) : lash(H, 92 - 40 * step(0.33, 0.44, t), sag, fl); };
        const two = (t, b) => lash(H, 90 - 32 * step(0.31, 0.4, t), s => [b + (t < 0.11 ? 30 - 40 * step(0, 0.11, t) : 105 * step(0.1, 0.16, t) - 62 * step(0.17, 0.225, t) - 20 * step(0.23, 0.3, t)) * s * s * 1.5 - 8 * step(0.27, 0.4, t) * s, 5 * sin(s * 6 - t * 30) - 10 * s], fl);
        const from = i.h.clip && i.h.clip.name === c ? i.h.clip.from : undefined, base = from === 0 ? one(0.44) : from === 1 ? two(0.4, -84) : coil(H, 0, fl);
        if (c === 'combo1') { const t = u * 0.44; p.ex = t < 0.19 ? mixP(base, lash(H, 84, plane(0, s => 100 + 40 * step(0, 0.19, t) + (150 - 60 * step(0.02, 0.19, t)) * s), fl), step(0, 0.09, t)) : one(t); }
        else if (c === 'combo2') { const t = u * 0.4; p.ex = mixP(base, two(t, v[28] || v[29] ? Math.atan2(v[28], v[29]) / D2R : 0), step(0, 0.08, t)); }
        else {
          const t = u * 0.55, ring = helix(t * 4.6, 130, 12, 15, 1.35, 9, 0.8), back = lash(H, 92, plane(0, s => 118 + 80 * s), fl), roll = plane(0, s => { const s0 = step(0.297, 0.356, t) * 1.5 - 0.3, k = step(s0 - 0.05, s0 + 0.34, s); return (1 - k) * -9 + k * 165; }), wave = plane(0, s => { const k = step(0.36, 0.5, t); return (1 - k) * (-20 + 14 * s) - k * 52 * (1 - s) ** 1.4 + 40 * (1 - step(0.36, 0.55, t)) * sin(s * 12 - t * 60) * Math.min(1, s * 2.4); }, s => 30 * sin(s * 6.4 - 1 + t * 5) * step(0.35, 0.44, t));
          p.ex = t < 0.21 ? mixP(base, ring, step(0, 0.07, t)) : t < 0.3 ? mixP(ring, back, step(0.2, 0.28, t)) : t < 0.356 ? lash(H, 98, roll, fl) : lash(H, 98 - 38 * step(0.44, 0.55, t), wave, fl); } }
      return p; },
    // เก็บแล้วแขวนขดไว้ข้างเอวขวา หันหน้าขดออกมาทางหน้าเฉียง (เดิมอยู่หลังแขนซ้าย มองไม่เห็นเลยสักทิศ)
    rest(w, i) { const R = i.P.R, q = Math.SQRT1_2; w.o = [R.hx - 18, -43 + R.drop, R.hz + 5]; w.ax = i.V.cols([q, q, 0], [-q, q, 0], [0, 0, 1]); },
    under: (g, i) => snap(i),
    draw(g, i) { rim(g, i, '#fff0dc', 0.75); const d = since(i.h, i.P.clip, i.P.u, k => k !== 'cast'); if (d < 0.05) { const e = i.w.st.whip, q = e && e[e.length - 1]; if (q) glint(g, i, i.at(q), 13 * (1 - d * 10)); } } };

  // ด้ายเหล็ก: คนชักใยใจเย็น  มือซ้ายนำหน้า มือขวาดึงหลัง ด้ายขึงตึงเฉียงผ่านอก  ฟันด้วยเส้นด้าย ไม่ใช่กำปั้น
  // เส้นด้ายเรืองแสง: แสงสีบาป ขอบเข้ม ไส้ขาว
  const cord = (g, i, P, w, alpha) => {
    if (P.length < 2 || alpha < 0.03) return; g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let k = 1; k < P.length - 1; k++) g.quadraticCurveTo(P[k][0], P[k][1], (P[k][0] + P[k + 1][0]) / 2, (P[k][1] + P[k + 1][1]) / 2); const z = P[P.length - 1]; g.lineTo(z[0], z[1]); g.lineCap = g.lineJoin = 'round';
    for (const [d, c, a] of [[4.2, i.h.lk.star, 0.3], [1.3, i.h.pup.lc || '#5a2030', 0.55], [0, '#fffdf4', 1]]) { g.globalAlpha = a * alpha; g.lineWidth = w + d; g.strokeStyle = c; g.stroke(); } g.globalAlpha = 1;
  };
  // ปลายนิ้ว j = 0-3 ของมือ k (0 ซ้าย 1 ขวา) บนจอ
  const finger = (i, k, j) => { const p = i.h.pup, a = i.P.ra[k], h = p.pr(a[2]), e = p.pr(a[1]), x = h[0] - e[0], y = h[1] - e[1], d = Math.hypot(x, y) || 1; return [h[0] + x / d * 5.4 - y / d * (j - 1.5) * 1.9, h[1] + y / d * 5.4 + x / d * (j - 1.5) * 1.9]; };
  const line2 = (a, b, n, f) => Array.from({ length: n + 1 }, (_, k) => { const s = k / n, x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1, w = f ? f(s) : 0; return [a[0] + x * s - y / d * w, a[1] + y * s + x / d * w]; });
  // เผื่อกรอบภาพถึงจุดของตัว (หน่วยของตัวใหม่) ที่ด้ายไปถึง
  const widen = (p, i, pts) => { const s = i.H.solve(p, i.h.look.sex), o = L.cv(s.hands.r[0]), [kx, ky, kz] = L.K; p.st = Object.assign({}, p.st, { whip: [...pts.map(q => [(o[0] - q[0]) / kx, (q[2] - o[2]) / kz, (o[1] - q[1]) / ky]), i.V.mul(s.hands.r[1], i.h.w.tip)] }); return p; };
  const TS = { ready: 1.15, combo1: 0.43, combo2: 0.41, combo3: 0.8, cast: 0.58, channel: 1.4 }, NET = [0, -56, 88];
  // ใยแมงมุมหลังหัว: กาง k ส่วน  หมุน a องศา  มองจากข้างก็ยังเห็นเป็นวง
  const web = (g, i, k, a, alpha) => {
    const p = i.h.pup, R = 45 * k, c = p.pr([0, -84, -13]), wx = Math.max(0.58, Math.abs(i.ca)) * (i.ca < 0 ? -1 : 1), n = 11, at = (j, r) => { const b = (j * 360 / n + a) * D2R, x = Math.sin(b) * r; return [c[0] + x * wx, c[1] - Math.cos(b) * r - x * i.sa * L.M.TILT]; }; for (let j = 0; j < n; j++) cord(g, i, [at(j, 4), at(j, R)], 1, alpha * 0.8);
    for (const r of [0.38, 0.68, 0.96]) for (let j = 0; j < n; j++) cord(g, i, [at(j, R * r), at(j + 0.5, R * r * 0.86), at(j + 1, R * r)], 1, alpha);
  };
  K.thread = { size: 1.15,
    ready: [
      { t: 0.2, R: [114, 12, 28], D: [110, 10], L: [-26, -20, 28], LD: [-20, 0], feet: 'wide', lean: 5, z: -9, yaw: -26, tw: -12 },
      { t: 0.2, R: [114, 13.4, 28], D: [110, 10], L: [-26, -18.8, 28], LD: [-20, 0], feet: 'wide', lean: 4, z: -8, yaw: -26, tw: -13 },
      { t: 0.2, R: [114, 10.6, 28], D: [110, 10], L: [-26, -21.2, 28], LD: [-20, 0], feet: 'wide', lean: 6, z: -10, yaw: -26, tw: -11 } ],
    moves: [
      [ // ยิงด้ายแล้วดึง: ปลายนิ้วพุ่งนำ ด้ายตึง แล้วกระชากกลับทั้งตัว
        { t: 0.1, R: [104, 6, 15], D: [60, 10], L: [-16, -4, 20], LD: [-10, 0], lean: -2, z: -8, y: -1, yaw: -26, tw: -24 },
        { t: 0.05, R: [0, 0, 20.6], D: [0, 0], L: [-116, -12, 18.6], LD: [-120, 0], feet: 'lungeR', lean: 20, z: -10, y: 4, yaw: -6, tw: 26, fx: 'thread' },
        { t: 0.12, R: [2, -3, 20.6], D: [0, 0], L: [-118, -14, 18.6], LD: [-120, 0], feet: 'lungeR', lean: 17, z: -10, y: 4, yaw: -6, tw: 24 },
        { t: 0.06, R: [110, -14, 18], D: [90, 20], L: [-24, -14, 19], LD: [-10, 0], lean: -12, z: -9, y: -1, yaw: -26, tw: -24, fx: 'pull' },
        { t: 0.1, R: [114, 4, 25], D: [100, 20], L: [-26, -18, 26], LD: [-10, 0], lean: -4, z: -9, yaw: -26, tw: -18 } ],
      [ // ตัดไขว้: กางแขนสุดปีก แล้วฟันไขว้เป็นกากบาท
        { t: 0.11, R: [112, 14, 28], D: [110, 20], L: [-112, 14, 28], LD: [-110, 20], feet: 'wide', lean: -8, z: -6, yaw: 0, tw: 0, cape: 38 },
        { t: 0.05, R: [-14, -6, 20], D: [-20, 0], L: [14, -18, 20], LD: [20, 0], feet: 'wide', lean: 17, z: -11, y: 1, yaw: 0, tw: 0, fx: 'cross' },
        { t: 0.17, R: [-58, -22, 18.6], D: [-60, -10], L: [58, -30, 18.6], LD: [60, -10], feet: 'wide', lean: 19, z: -12, y: 1, yaw: 0, tw: 0 },
        { t: 0.08, R: [104, 0, 24], D: [90, 10], L: [-44, -16, 24], LD: [-50, 10], feet: 'wide', lean: 5, z: -9, yaw: -8, tw: -4 } ],
      [ // กรงด้ายรัด: หมอบเก็บ ซัดตาข่ายออกไป ขึงค้าง แล้วกระชากรัด
        { t: 0.14, R: [-26, -44, 15], D: [10, 20], L: [26, -48, 15], LD: [-10, 20], feet: 'wide', lean: 20, z: -15, yaw: 0, tw: 0 },
        { t: 0.08, R: [62, -2, 25], D: [50, 10], L: [-40, 2, 25], LD: [-30, 10], feet: 'wide', lean: 14, z: -9, y: 2, yaw: 0, tw: 0, fx: 'web', cape: 42 },
        { t: 0.34, R: [94, 8, 28], D: [80, 20], L: [-62, 10, 28], LD: [-60, 20], feet: 'wide', lean: -5, z: -8, y: 0, yaw: -4, tw: 0, cape: 44 },
        { t: 0.06, R: [-8, -34, 14.6], D: [-30, 30], L: [20, -40, 14.6], LD: [30, 30], feet: 'wide', lean: 14, z: -14, y: -1, yaw: 0, tw: 0, fx: 'tighten' },
        { t: 0.18, R: [-30, -32, 14.6], D: [-40, 30], L: [34, -38, 14.6], LD: [40, 30], feet: 'wide', lean: 9, z: -13, y: -1, yaw: 0, tw: 0 } ] ],
    cast: [
      { t: 0.14, R: [-24, -42, 14.6], D: [10, 20], L: [24, -46, 14.6], LD: [-10, 20], feet: 'wide', lean: 19, z: -14, yaw: 0, tw: 0 },
      { t: 0.1, R: [116, 20, 28], D: [110, 40], L: [-116, 20, 28], LD: [-110, 40], feet: 'wide', lean: 2, z: -6, yaw: -6, tw: 0, cape: 36 },
      { t: 0.11, R: [112, 34, 28], D: [110, 60], L: [-112, 34, 28], LD: [-110, 60], feet: 'wide', lean: -9, z: -3, yaw: -6, tw: 0, fx: 'cast', cape: 50 },
      { t: 0.23, R: [116, 22, 27], D: [110, 40], L: [-116, 22, 27], LD: [-110, 40], feet: 'wide', lean: -2, z: -6, yaw: -6, tw: 0, cape: 42 } ],
    channel: [
      { t: 0.6, R: [114, 16, 27], D: [110, 40], L: [-114, 16, 27], LD: [-110, 40], feet: 'wide', lean: 3, z: -8.8, yaw: -6, tw: 0, cape: 34 },
      { t: 0.6, R: [114, 21, 27], D: [110, 40], L: [-114, 21, 27], LD: [-110, 40], feet: 'wide', lean: 0, z: -7.2, yaw: -6, tw: 0, cape: 50 } ],
    pose(p, i) { const c = i.name; if (c === 'combo1') widen(p, i, [[0, -40, 124]]); else if (c === 'combo3') widen(p, i, [[34, -26, 92], [-34, -26, 92], [0, -92, 92]]); else if (c === 'combo2') widen(p, i, [[62, -50, 20], [-62, -50, 20], [0, -40, 66]]); else if (c === 'cast' || c === 'channel') widen(p, i, [[50, -84, -13], [-50, -84, -13], [0, -134, -13], [0, -84, -46], [0, -84, 20]]); else if (c === 'walk' || c === 'run') widen(p, i, [[46, -40, -68], [-46, -40, -68]]); return p; },
    under(g, i) { snap(i);
      const P = i.P, c = P.clip, t = P.u * (TS[c] || 1); if (i.w.at !== 'hand' || i.w.i !== (i.ca < -0.05 ? 0 : 1)) return; if (c === 'channel') web(g, i, 1 + 0.03 * Math.sin(P.u * Math.PI * 4), 6 * Math.sin(P.u * Math.PI * 2), 0.9); else if (c === 'cast' && t > 0.13) web(g, i, step(0.13, 0.27, t) + 0.12 * Math.max(0, 1 - Math.abs(t - 0.3) * 18), (t - 0.13) * 60, 0.35 + 0.65 * step(0.13, 0.22, t));
    },
    draw(g, i) {
      const P = i.P, c = P.clip, p = i.h.pup, t = P.u * (TS[c] || 1), sin = Math.sin; if (i.w.at !== 'hand') return; rim(g, i, '#ffffff', 0.6); const D = P.W.map(w => p.depth(P, w, i.h.kit) >= 1 ? 1 : 0), top = D[1] >= D[0] ? 1 : 0;
      // ด้ายปลิวตามหลังตอนเดินวิ่ง มือละสามเส้น ปลายสะบัดกว้างกว่าโคนและบานออกข้าง ให้เห็นทั้งมุมหน้าตรงและมุมหลัง
      if (c === 'walk' || c === 'run' || c === 'idle') { const k = c === 'run' ? 58 : c === 'walk' ? 36 : 0, h = P.ra[i.w.i ? 0 : 1][2]; for (const j of [0, 1, 2]) cord(g, i, Array.from({ length: 11 }, (_, n) => { const s = n / 10, w = sin(P.u * Math.PI * 4 - s * 6 + j * 0.9); return n ? p.pr([h[0] + w * s * 3 + (i.w.i ? 1 : -1) * k * 0.4 * s, h[1] + (k ? 2 + 7 * s * s : 15 * s) + w * s * 6 * (k ? 1 : 0.15) + (j - 1) * 3 * s, h[2] - k * s * (1 - 0.12 * j)]) : finger(i, i.w.i ? 0 : 1, j); }), 1, 0.95); return; }
      if (i.w.i !== (c === 'combo2' && t > 0.05 && t < 0.125 && i.ca > 0 ? 1 - top : top)) return;      // ง้างกางแขน ด้ายอ้อมหลังคอ
      // ด้ายขึงระหว่างสองมือ: ขอบสองเส้นกับกากบาทกลาง เหมือนเล่นพันด้าย
      const bind = (alpha, shake, sag) => {
        const A = finger(i, 1, 1.5), B = finger(i, 0, 1.5), x = B[0] - A[0], y = B[1] - A[1], d = Math.hypot(x, y) || 1, w = Math.min(5.4, d * 0.16), e = (q, s) => [q[0] - y / d * w * s, q[1] + x / d * w * s];
        [[1, 1], [-1, -1], [1, -1], [-1, 1]].forEach(([m, n], j) => cord(g, i, line2(e(A, m), e(B, n), 8, s => ((m === n ? -m * 1.6 : 0) + shake * sin(t * 90 + j * 2) + (sag || 0) * Math.sign(x)) * sin(s * Math.PI)), 1.1, alpha));
        // มุมหลัง ด้ายที่ขึงหน้าอกโดนตัวบัง: ปลายด้ายสามเส้นปลิวจากนิ้วออกข้าง
        if (away(i)) { const h = P.ra[1][2]; for (const j of [0, 1, 2]) cord(g, i, Array.from({ length: 11 }, (_, n) => { const s = n / 10; return n ? p.pr([h[0] - s * 28, h[1] + 4 * s + 13 * s * s + sin(P.u * Math.PI * 4 - s * 6 + j * 0.9) * s * 6 + (j - 1) * 4 * s, h[2]]) : finger(i, 1, j); }), 1, alpha * 0.95); } };
      if (c === 'ready') { bind(1, 0.7); const s = (P.u * 2) % 1, a = finger(i, 1, 1.5), b = finger(i, 0, 1.5); glint(g, i, [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s], 5 * sin(s * Math.PI)); }
      else if (c === 'combo1') {
        const out = step(0.09, 0.158, t), back = step(0.265, 0.335, t), h = P.ra[1][2], k = out * (1 - 0.7 * back), e = p.pr([h[0] * (1 - k), h[1] + (-44 - h[1]) * k, h[2] + (120 - h[2]) * k]); if (t < 0.1) bind(1 - t * 5, 0.5); if (t > 0.09 && back < 0.98) { for (let j = 0; j < 3; j++) cord(g, i, line2(finger(i, 1, j), e, 14, s => sin(s * Math.PI) * ((1 - out) * 7 * sin(s * 9 + j * 2 - t * 80) + back * (16 + j * 7) + (1 - back) * 1.1 * sin(s * 12 - t * 120 + j))), 1, 1 - back * 0.5); const d = Math.abs(t - 0.16); if (d < 0.05) glint(g, i, e, 13 * (1 - d * 14)); } if (t > 0.32) bind(step(0.32, 0.38, t), 1.6 * (1 - step(0.32, 0.43, t))); }
      else if (c === 'combo2') {
        const h = step(0.1, 0.17, t), q = step(0.18, 0.32, t), cut = (sg, y0, y1) => { for (const j of [-1, 0, 1]) cord(g, i, Array.from({ length: 17 }, (_, n) => { const k = h * (q + (1 - q) * n / 16), a = sg * (104 - 184 * k) * D2R, w = Math.sin(Math.PI * (0.06 + 0.88 * n / 16)) * j * 6; return p.pr([-Math.sin(a) * 60, y0 + (y1 - y0) * k + w, 6 + Math.cos(a) * 54]); }), j ? 1 : 1.9, 1 - q); };
        if (h > 0.06 && q < 0.97) { cut(1, -86, -30); cut(-1, -82, -26); if (t < 0.22) glint(g, i, p.pr([0, -56, 60]), 15 * (1 - Math.abs(t - 0.165) * 16)); } if (t < 0.125) bind(1 - step(0.105, 0.125, t), 0.6, 15 * step(0, 0.08, t)); else if (t > 0.3) bind(step(0.3, 0.38, t), 1.2); }
      else if (c === 'combo3') {
        const out = step(0.135, 0.2, t), shut = step(0.555, 0.625, t), n = 8, r = 6 + 24 * out - 25 * shut, C = [NET[0], NET[1], 26 + (NET[2] - 26) * out - 26 * shut], at = (j, k) => { const a = (j * 360 / n + 22) * D2R; return p.pr([C[0] - Math.sin(a) * r * k, C[1] - Math.cos(a) * r * k * 1.12, C[2] + (k < 0.8 ? 7 * out * (1 - shut) : 0)]); };
        if (t < 0.13) bind(0.9, 0.4); else if (t < 0.7) { const al = 1 - step(0.63, 0.7, t); for (let j = 0; j < n; j++) { const s = j < n / 2 ? 1 : 0; cord(g, i, line2(finger(i, s, j % 4), at(j, 1), 8, x => sin(x * Math.PI) * ((1 - out) * 5 + (1 - shut) * 0.9 * sin(t * 80 + j * 2 + x * 7))), 1, al); cord(g, i, [at(j, 1), at(j + 1, 1)], 1, al); cord(g, i, [at(j, 0.55), at(j + 1, 0.55)], 0.9, al); cord(g, i, [at(j, 0.55), at(j, 1)], 0.9, al); } const d = t - 0.61; if (d > -0.03 && d < 0.07) glint(g, i, p.pr(C), 17 * (1 - Math.abs(d) * 12)); }
        if (t > 0.66) bind(step(0.66, 0.76, t), 0.8); }
    } };

  // หุ่นเชิด: วาทยกร  มือชูไม้เชิด หุ่นยืนหน้าเป็นพระเอก  มือขยับก่อน หุ่นตามทีหลังเสี้ยววินาที (หุ่นมีเส้นทางของตัวเองใน pose() ไม่ได้ผูกกับมือ)
  const PUP = 1.36;
  // ปลายดาบของหุ่นเทียบมือ ตอนแขนทำมุม a และหันไป f
  const sabre = (d, a, f, more) => { const c = Math.cos, s = Math.sin, A = a * D2R, B = (a + 28.65) * D2R, F = f * D2R, l = 13 + (more || 0), y = 6 * s(A) + l * s(B), z = 6 - 6 * c(A) - l * c(B), x = 5.6; return [d[0] + c(F) * x + s(F) * y, d[1] - s(F) * x + c(F) * y, d[2] + z]; };
  // W = ตำแหน่งหุ่นเทียบอก [ขวา หน้า บน]   arm 0 ห้อย 90 ชี้หน้า 180 ชูฟ้า   leg = ก้าวขา   face = หมุนตัว   A F = รอยดาบยาวไปอีกกี่องศา (เผื่อกรอบภาพ)
  const stand = (p, W, arm, leg, face, A, F, home) => {
    const z = L.BIG * PUP, d = [0, 1, 2].map(k => (W[k] - p.v[28 + k]) / z), f = face || 0; p.ex = d.concat(arm, leg, f); p.st = Object.assign({}, p.st, { whip: [...[0, 0.33, 0.67, 1].map(k => sabre(d, arm + (A || 0) * k, f + (F || 0) * k, 3).map(v => v * z)), [d[0], d[1], d[2] + 8]] }); p.home = home || 0; if (home > 0.3) p.st.whip.unshift(sabre([0, 1, 2].map(k => d[k] + ASIDE[k] * home / z), arm, f, 3).map(v => v * z)); return p; };
  const string = (b, o) => b[o] === 0 && Math.abs(b[o + 10] - 0.55) < 0.01 && Math.abs(b[o + 11] - 0.55) < 0.01 && Math.hypot(b[o + 4] - b[o + 7], b[o + 5] - b[o + 8], b[o + 6] - b[o + 9]) > 7; let whole = null;
  // มุมหลังหุ่นโดนตัวบัง จึงเลื่อนออกขวาจอไป ASIDE ใน under()   home = ตอนนี้หุ่นอยู่ที่ประจำแค่ไหน (0-1)
  const HOME = [-12, 34, -32], SIDE = [31, -7, -27], ASIDE = [42, -12, 2];
  K.puppet = { size: PUP,
    ready: [
      { t: 0.2, R: [74, 22, 26.4], D: [-56, 4], e: 34, L: [-130, -30, 17], lean: 0, z: -6, yaw: -22, tw: -8 },
      { t: 0.2, R: [74, 24.4, 26.4], D: [-56, 7], e: 34, L: [-130, -29, 17], lean: -1, z: -5.2, yaw: -22, tw: -9 },
      { t: 0.2, R: [74, 19.6, 26.4], D: [-56, 1], e: 34, L: [-130, -31, 17], lean: 1, z: -6.8, yaw: -22, tw: -7 } ],
    moves: [
      [ // หุ่นพุ่งฟัน: กระตุกมือขึ้น แล้วสะบัดลงหน้า มือถึงก่อนหุ่น
        { t: 0.05, R: [66, 54, 26], D: [-30, 44], e: 30, L: [-70, -20, 17], lean: -6, z: -4, y: -1, yaw: -22, tw: -16 },
        { t: 0.05, R: [2, 6, 21], D: [-30, -16], e: 14, L: [-104, -10, 19], feet: 'lungeR', lean: 15, z: -8, y: 3, yaw: -12, tw: 16 },
        { t: 0.06, R: [0, 0, 21], D: [-30, -22], e: 14, L: [-108, -8, 19.6], feet: 'lungeR', lean: 18, z: -9, y: 3, yaw: -10, tw: 20, fx: 'doll' },
        { t: 0.12, R: [2, 2, 20.6], D: [-30, -20], e: 14, L: [-108, -10, 19], feet: 'lungeR', lean: 15, z: -8.4, y: 3, yaw: -12, tw: 16 },
        { t: 0.12, R: [44, 20, 23], D: [-46, 6], e: 24, L: [-120, -26, 17.6], lean: 3, z: -6, yaw: -20, tw: -4 } ],
      [ // หุ่นหมุนดาบ: ข้อมือคนวนไม้เชิด หุ่นหมุนเป็นลูกข่าง
        { t: 0.1, R: [54, 44, 25], D: [40, 10], e: 14, L: [-86, -6, 19], lean: -2, z: -4.6, yaw: -20, tw: -10 },
        { t: 0.055, R: [36, 20, 24], D: [-50, 10], e: 14, L: [-92, 4, 20], lean: 6, z: -6, yaw: -18, tw: 4, fx: 'doll' },
        { t: 0.055, R: [28, 32, 23], D: [-140, 10], e: 14, L: [-98, 8, 20.4], lean: 4, z: -5, yaw: -16, tw: 8 },
        { t: 0.055, R: [44, 40, 24], D: [-230, 10], e: 14, L: [-92, 12, 20.6], lean: 2, z: -4.4, yaw: -18, tw: 2, fx: 'doll' },
        { t: 0.055, R: [54, 28, 25], D: [-320, 10], e: 14, L: [-86, 6, 20], lean: 3, z: -5, yaw: -20, tw: -2 },
        { t: 0.12, R: [70, 22, 26], D: [-414, 6], e: 30, L: [-124, -26, 17.4], lean: 1, z: -5.6, yaw: -22, tw: -3 } ],
      [ // หุ่นกระโดดฟาด: กดมือต่ำ กระชากขึ้นสุดแขน แล้วทุ่มลง
        { t: 0.12, R: [40, -16, 21], D: [-34, -20], e: 20, L: [-60, -34, 15], lean: 17, z: -13, y: -1, yaw: -20, tw: -8 },
        { t: 0.06, R: [76, 62, 26.6], D: [-30, 50], e: 14, L: [-80, 20, 20], feet: 'close', lean: -9, z: -1.6, yaw: -20, tw: -14, cape: 40 },
        { t: 0.04, R: [72, 66, 26.6], D: [-30, 40], e: 14, L: [-90, 26, 20.4], feet: 'close', lean: -11, z: -1.2, yaw: -20, tw: -14, cape: 44 },
        { t: 0.06, R: [2, -4, 21], D: [-30, -30], e: 14, L: [-120, -4, 20], feet: 'lungeR', lean: 23, z: -12, y: 4, yaw: -10, tw: 24, fx: 'dollbig', cape: 46 },
        { t: 0.2, R: [2, -6, 20.6], D: [-30, -28], e: 14, L: [-116, -14, 19], feet: 'lungeR', lean: 21, z: -12, y: 4, yaw: -10, tw: 20 } ] ],
    cast: [
      { t: 0.14, R: [30, -10, 20], D: [-30, -10], e: 14, L: [-80, -36, 15], lean: 17, z: -12, yaw: -20, tw: 0 },
      { t: 0.1, R: [98, 40, 28], D: [-50, 8], e: 24, L: [-60, 0, 22], feet: 'close', lean: 0, z: -3, yaw: -10, tw: 4, cape: 36 },
      { t: 0.11, R: [96, 50, 28], D: [-50, 12], e: 24, L: [-66, 12, 24], feet: 'close', lean: -9, z: -1, yaw: -8, tw: 8, fx: 'cast', cape: 50 },
      { t: 0.23, R: [98, 44, 28], D: [-50, 8], e: 24, L: [-62, -2, 22], feet: 'close', lean: -3, z: -2.6, yaw: -10, tw: 4, cape: 42 } ],
    channel: [
      { t: 0.6, R: [98, 40, 28], D: [-50, 4], e: 24, L: [-60, -2, 22], feet: 'close', lean: 1, z: -4, yaw: -10, tw: 2, cape: 34 },
      { t: 0.6, R: [98, 47, 28], D: [-50, 10], e: 24, L: [-64, 6, 23], feet: 'close', lean: -3, z: -2.4, yaw: -10, tw: 4, cape: 50 } ],
    hold: { a: [58, 12], f: [122, -2], D: [-40, 10, 14], s: 0.12, b: 3, w: { a: [54, 12], f: [122, -2] } },
    pose(p, i) {
      const u = i.u, c = i.name, sin = Math.sin, T2 = Math.PI * 2, to = (a, b, k) => a.map((v, n) => v + (b[n] - v) * k), one = (a, b, k) => a + (b - a) * k; if (!p.ex || !i.armed && !/combo|cast|channel|ready/.test(c)) return p;
      if (c === 'ready') { const b = sin(T2 * (u - 0.14)); return stand(p, [HOME[0], HOME[1], HOME[2] + 1.6 + 1.6 * b], 54 + 9 * b, 2.6 + 0.6 * b, -8 + 6 * sin(T2 * u), 0, 0, 1); }
      if (c === 'walk') return stand(p, [-10, 31, -30 + 2.4 * Math.abs(sin(T2 * u * 2))], 50 + 26 * sin(T2 * u * 2), 5.4 * sin(T2 * u * 2 + 1.2), 0, 0, 0, 1); if (c === 'run') return stand(p, [-10, 23, -26 + 3.4 * Math.abs(sin(T2 * u * 2))], 64 + 40 * sin(T2 * u * 2), 7.6 * sin(T2 * u * 2 + 1.2), 0, 0, 0, 1);
      if (c === 'combo1') { const t = u * 0.4, a = step(0.01, 0.075, t), s = step(0.085, 0.152, t), r = step(0.27, 0.4, t), far = [2, 74, -30]; return stand(p, to(to(to(HOME, [-4, 24, -8], a), far, s), HOME, r), one(one(one(54, 186, a), 38, step(0.1, 0.162, t)), 54, r), one(one(2.6, 6.6, s), 2.6, r), -8 * (1 - s), t > 0.11 && t < 0.25 ? 150 : 0, 0, (1 - a) * (1 - s) * (1 - r) + r); }
      if (c === 'combo2') { const t = u * 0.44, a = step(0.01, 0.1, t), f = step(0.105, 0.32, t), r = step(0.33, 0.44, t), y = 44 + 14 * step(0.1, 0.16, t); return stand(p, to(to(HOME, [0, y, -19 + 3 * sin(f * 9)], a), HOME, r), one(one(54, 90, a), 54, r), one(3, 5.4, a), one(one(0, 60, a), -720, f) - 8 * r, 0, t > 0.11 && t < 0.36 ? 200 : 0, (1 - a) * (1 - r) + r); }
      if (c === 'combo3') { const t = u * 0.48, a = step(0.03, 0.125, t), h = step(0.13, 0.225, t), s = step(0.225, 0.275, t); return stand(p, to(to(to(HOME, [-4, 32, -37], a), [4, 48, 34], h), [2, 80, -34], s), one(one(one(54, 14, a), 196, h), 42, step(0.232, 0.29, t)), one(one(0.6, 7.4, h), 6.4, s), 0, t > 0.23 && t < 0.37 ? 170 : 0, 0, (1 - a) * (1 - h) * (1 - s)); }
      if (c === 'cast') { const t = u * 0.58, a = step(0.02, 0.14, t), h = step(0.16, 0.285, t), b = sin((t - 0.28) * 16) * step(0.28, 0.3, t) * (1 - step(0.35, 0.58, t)); return stand(p, to(to(HOME, [-10, 34, -36], a), [SIDE[0], SIDE[1], SIDE[2] + 6 * b], h), one(one(54, 12, a), 176, step(0.2, 0.29, t)), one(1, 6, h), 360 * step(0.14, 0.3, t), 0, 0, (1 - a) * (1 - h)); }
      if (c === 'channel') { const b = sin(T2 * (u - 0.1)); return stand(p, [SIDE[0], SIDE[1], SIDE[2] + 2.6 * b], 104 + 26 * sin(T2 * u * 2), 5 * sin(T2 * u * 2 + 1), 360 * u); } return p; },
    // เผื่อกรอบภาพให้ดาบของหุ่นที่แขวนหลัง
    rest(w) { const s = w.st, d = s.doll; w.st = Object.assign({}, s, { whip: [sabre(d, s.arm, s.face, 3).map(v => v * L.BIG * PUP), [d[0], d[1], d[2] + 8]] }); },
    // ซ่อนหุ่นกับสายของทรงเดิมไว้ก่อน แล้ววาดเอง: สายเป็นเส้นสว่างบางๆ อยู่หลังหุ่น (เดิมเส้นขอบหนากว่าตัวสาย สายจึงกลายเป็นแถบดำ)
    under(g, i) { if (i.w.at === 'hand') { const k = away(i) && i.P.src && i.P.src.home || 0; whole = i.w.st; if (k) whole = Object.assign({}, whole, { doll: whole.doll.map((v, n) => v + ASIDE[n] * k / (L.BIG * PUP)) }); i.w.st = Object.assign({}, whole, { bar: 1 }); } },
    draw(g, i) {
      if (i.w.at !== 'hand') return; i.w.st = whole; const { H, h, w } = i, s = w.st, d = s.doll, P = i.P, c = P.clip, t = P.u * h.natural(c), M = L.model(H, h, w, i.ca, i.sa), b = M.b, Z = L.K[0] * L.BIG * PUP, at = o => [i.x + b[o] * Z, i.y - (b[o + 1] * 0.5 + b[o + 2] * Math.sqrt(3) / 2) * Z];
      for (let k = 0; k < M.n; k++) if (string(b, k * 32)) { const e = at(k * 32 + 4), q = at(k * 32 + 7), l = Math.hypot(e[0] - q[0], e[1] - q[1]); cord(g, i, line2(e, q, 8, x => Math.sin(x * Math.PI) * Math.min(1.6, l * 0.03)), 1, 1); }
      const cut = (a0, a1, f0, f1, W) => Math.abs(a1 - a0) + Math.abs(f1 - f0) > 30 && tape(g, i, Array.from({ length: 17 }, (_, n) => i.at(sabre(d, a0 + (a1 - a0) * n / 16, f0 + (f1 - f0) * n / 16, 3))), W, 0.95), f = s.face || 0;
      if (c === 'combo1' && t > 0.115 && t < 0.24) cut(s.arm, Math.min(190, s.arm + 150 * (1 - step(0.16, 0.24, t))), f, f, 3); else if (c === 'combo3' && t > 0.235 && t < 0.36) cut(s.arm, Math.min(200, s.arm + 170 * (1 - step(0.28, 0.36, t))), f, f, 4.2); else if (c === 'combo2' && t > 0.115 && t < 0.35) cut(90, 90, f, f + 200 * (1 - step(0.3, 0.35, t)), 2.8);
      if (c === 'combo3' && t > 0.265 && t < 0.42) { const k = (t - 0.265) / 0.155; for (const n of [-1, -0.45, 0.5, 1]) { const q = i.at([d[0] + n * (5 + 9 * k), d[1] + 1, d[2] - 8.4]), z = (4.6 - Math.abs(n) * 1.6) * (0.7 + 0.7 * k); g.globalAlpha = 0.9 * (1 - k); g.beginPath(); g.arc(q[0], q[1] - 3 * k, z, 0, 7); g.lineWidth = 1.6; g.strokeStyle = '#b79a78'; g.stroke(); g.fillStyle = '#fbf0da'; g.fill(); } g.globalAlpha = 1; }
      L.blit(H, h, g, L.sift(M, (a, o) => !string(a, o)), i.x, i.y, i.S, Z); const near = since(h, c, P.u); if (c === 'cast' && t > 0.2) glint(g, i, i.at(sabre(d, s.arm, f)), 13 * step(0.2, 0.29, t) * (1 - 0.7 * step(0.34, 0.58, t))); else if (c === 'channel') glint(g, i, i.at(sabre(d, s.arm, f)), 5 + 2 * Math.sin(P.u * 25)); else if (near < 0.05) glint(g, i, i.at(sabre(d, s.arm, f)), 12 * (1 - near * 12));
    } };

})(typeof self !== 'undefined' ? self : globalThis);
