// kit.js: รูปแบบไฟล์มอนกลาง ทุกแชทที่ทำมอนใช้ร่วมกัน ดูวิธีเขียนใน ../README.md  เพิ่มของได้ แต่รูปแบบไฟล์มอนห้ามเปลี่ยน
// โหลดหลัง game/heroes/src/model.js และ render.js (ตัววาดสดของอัศวิน)  ใน node ใช้ได้ทุกอย่างยกเว้น draw()
(function () {
  const H = globalThis.AldriaHeroes, V = H.V3, INK = '#33232d', UNIT = 1.42;     // 1 หน่วยปั้น = 1.42 หน่วยโลก  ความสูงถูกมุมกล้องย่อเหลือ 0.87: อัศวินสูง 98 หน่วยปั้น = 120 บนแมพ
  const hx = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), mix = (a, b, t) => hx(a).map((v, i) => Math.round(v * (1 - t) + hx(b)[i] * t));
  const SLOT = { colors: [0, 1, 2, 3, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17], metal: [4, 5, 10], flat: [18, 19, 20, 21, 22, 23] };
  const A = globalThis.AldriaMobs = { UNIT, kinds: {} };

  // k = { h: สูง, r: รัศมีบนพื้น (หน่วยโลก), fly: ลอยเหนือพื้น, colors, metal, flat: { ชื่อ: สี }, build(M, s, c) }
  A.add = (name, k) => {
    const c = {}, pal = new Uint8Array(24 * 16), put = (m, i, q) => pal.set([...q, 255], (m * 4 + i) * 4); put(0, 3, hx(INK));
    for (const g in SLOT) Object.entries(k[g] || {}).forEach(([n, q], i) => { const m = c[n] = SLOT[g][i]; if (m === undefined) throw new Error(name + ': สีกลุ่ม ' + g + ' เกิน ' + SLOT[g].length); const t = g === 'flat' ? [hx(q), hx(q), hx(q)] : [mix(q, '#43304f', 0.27), hx(q), mix(q, '#f3e3c4', 0.3)]; t.forEach((v, j) => put(m, j, v)); });
    return A.kinds[name] = Object.assign({ name, c, pal, fly: 0 }, k);
  };
  // ปากกา: ปั้นในขนาดคนแล้วขยายเป็นบอสได้โดยเส้นไม่หนาขึ้น  rot = เมทริกซ์จาก AldriaHeroes.V3.rx/ry/rz(องศา)  up = เลื่อนทั้งก้อน
  A.pen = (M, scale, rot, up) => {
    const S = scale || 1, R = rot || V.I, U = up || [0, 0, 0], P = p => V.add(V.mul(V.mv(R, p), S), U), ax = q => q && q.ax ? V.mm(R, q.ax) : R;
    return { grp: () => M.grp(), pt: P, cone: (m, a, b, r1, r2, q) => M.cone(m, P(a), P(b), r1 * S, r2 * S, q), ell: (m, p, h, q) => M.ell(m, P(p), h.map(v => v * S), Object.assign({}, q, { ax: ax(q) })), box: (m, p, h, q) => M.box(m, P(p), h.map(v => v * S), Object.assign({ rnd: 0.4 * S }, q, { ax: ax(q) })) };
  };
  A.wave = u => 0.5 - 0.5 * Math.cos(u * Math.PI * 2);                            // 0 -> 1 -> 0 ต่อรอยเนียน ใช้กับ idle และ walk
  A.ease = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  // จังหวะตีของทุกตัว: up = ง้าง 0 -> 1 ใน windup, ฟาดถึงเป้าที่ attack u = HIT (ดาเมจลงตรงนี้ทุกตัว) แล้วคืนท่า  hit = แรงกระแทก 0 -> 1 -> 0
  A.HIT = 0.2;
  A.beat = s => s.clip === 'windup' ? { up: A.ease(s.u), hit: 0 } : s.clip === 'attack' ? { up: 1 - A.ease(s.u / A.HIT), hit: s.u < A.HIT ? A.ease(s.u / A.HIT) : 1 - A.ease((s.u - A.HIT) / (1 - A.HIT)) } : { up: 0, hit: 0 };
  // s = { clip: 'idle' | 'walk' | 'windup' | 'attack' | 'hurt' | 'die', u: 0..1, skill: key ใน monsters.json หรือ null, phase: 1.., hp: 0..1 }
  A.state = s => Object.assign({ clip: 'idle', u: 0, skill: null, phase: 1, hp: 1 }, s);
  A.model = (M, name, s, angle) => { const k = A.kinds[name]; if (!k) throw new Error('ไม่มีมอน ' + name); M.reset((angle || 0) * 180 / Math.PI + 90); k.build(M, A.state(s), k.c); return k; };
  const M = new H.Model();
  // วาดที่เท้า (sx, sy)  angle บนพื้นโลก 0 = ขวา, π/2 = ลงล่างจอ  scale = พิกเซลต่อหน่วยโลก  light = AldriaHeroes.scene(ดัน)
  A.draw = (g, name, s, angle, sx, sy, scale, light) => {
    const k = A.model(M, name, s, angle), z = Math.min(6, UNIT * scale), l = light && hx(light.color).map(v => v / 255), r = H.renderer().render(M, k.pal, z, l ? [...l, light.amount] : [0, 0, 0, 0]), q = UNIT * scale / z;
    g.drawImage(r.cv, r.sx, r.sy, r.w, r.h, sx + r.x * q, sy + r.y * q - k.fly * scale, r.w * q, r.h * q); return M.n;
  };
  // ความสูงจริงบนจอเป็นหน่วยโลก ไว้เทียบกับ h ในเทสต์
  A.measure = (name, s) => { A.model(M, name, s, Math.PI / 2); let top = 0; for (let i = 0; i < M.n; i++) { const o = i * 32; top = Math.max(top, M.b[o + 30] + M.b[o + 31] - 1); } return { shapes: M.n, height: top * V.C(30) * UNIT }; };
})();
