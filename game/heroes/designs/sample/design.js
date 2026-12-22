// designs/sample — ตัวอย่างวิธีเขียนแบบตัวละคร ใช้ครบทุกช่อง (ไม่ใช่แบบส่งให้เลือก)  คู่มือ: ../README.md
(function () {
  const H = globalThis.AldriaHeroes, X = H.MAT, { mm, rz } = H.V3, both = f => { f(1); f(-1); };
  // สีของแบบนี้เอง: 200-219 เรียบ ไม่มีเส้นขอบใน (ลูกตา ปาก รอยสัก แสง)   220-239 มีแสงเงาและเส้น (ผ้า หนัง ผมสีที่สอง)
  const IRIS = 200, WHITE = 201, LASH = 202, STAR = 203, SCARF = 220, SHIRT = 221, BOOT = 222;

  // หน้า  look: '' ปกติ, 'shut' หลับตา (กะพริบ โดนตี ล้ม), 'shout' ตะโกน (ตอนฟันกับกลิ้ง)
  function head(M, s, look, hero) {
    const p = H.headAt(s), ax = s.H; M.head = true; const g = M.grp();
    M.cone(X.SKIN, p(0, -1, -3.6), p(0, 0.2, 6), 3.4, 3.2); M.ell(X.SKIN, p(0, 0, 14.2), [10.7, 11.2, 11], { ax, g }); M.ell(X.SKIN, p(0, 2.9, 7.8), [8, 7.6, 5.6], { ax, g }); both(q => M.ell(X.SKIN, p(q * 10.6, -0.8, 11), [1.5, 2.3, 3], { ax }));
    both(q => { const e = mm(ax, rz(-24 * q)); if (look === 'shut') return M.cone(LASH, p(3 * q, 10.4, 9.4), p(6.6 * q, 9, 9.8), 0.6, 0.4);
      M.ell(WHITE, p(4.9 * q, 8.9, 10.2), [2.9, 1.5, 3.7], { ax: e }); M.ell(IRIS, p(4.7 * q, 9.5, 10), [2.1, 1.4, 3.2], { ax: e }); M.ell(X.EYE, p(4.6 * q, 10.1, 10.2), [1.1, 1.2, 2.1], { ax: e }); M.ell(X.SHINE, p(3.9 * q, 11, 11.8), [0.8, 0.6, 1], { ax: e }); M.cone(LASH, p(2.6 * q, 10.6, 13.2), p(7.4 * q, 8.4, 12.6), 0.65, 0.5); });
    if (look === 'shout') M.ell(LASH, p(0, 10.1, 5.6), [1.7, 1, 1.7], { ax }); else M.box(LASH, p(0, 10.4, 5.8), [1.2, 0.6, 0.25], { ax, rnd: 0.25 });
  }

  // ผม: เรียกของเดิมแล้วเติม หรือปั้นใหม่ทั้งหัวก็ได้   style = spiky part knot long pony bob   hat = โครงหมวกที่ใส่
  // H.hides(hat): 0 เห็นหมด, 1 ซ่อนปอยที่จะทะลุหมวก, 2 ฮู้ด เหลือแค่หน้าม้า, 3 ไม่เห็นผมเลย
  function hair(M, s, style, hat, hero) {
    H.hair(M, s, style, hat); if (H.hides(hat)) return;
    const p = H.headAt(s, true); M.head = true; M.cone(X.HAIR, p(-1, 0, 27.4), p(3.4, 2, 32), 1.5, 0.3);      // ปอยเด้งบนหัว
  }

  // ชุดประจำตัว เห็นตอนช่องนั้นไม่ได้ใส่ของ   k = ช่างตัดเสื้อ (Tailor) ตัวเดียวกับทุกชุดในเกม   sew = ผ้าที่พลิ้วจริง
  const frames = {
    sample_wear: {
      top(k) { k.shirt(SHIRT).sleeve(SHIRT).cuff(X.LEATHER, { at: 5, w: 4, r: 3 }).glove(X.GLOVE).pauldron(X.STEEL, X.GOLD, { only: 1 }).belt(X.LEATHER, X.GOLD); k.ell(SCARF, k.u(0, 0.6, 23.4), [6.6 * k.sx, 6, 2.6], { ax: k.U }); k.cloth('tail', SCARF, { r: [1.8, 2.4] }); k.star(STAR, k.front(0, 18.4, 0.7), 2.6); },
      bottom(k) { k.pants(X.PANTS).hips(X.PANTS).boots(BOOT, { top: 5, cuff: X.LEATHER }).skirt(X.CLOTH, X.GOLD); },
      sew: { top(w) { w.panel('tail', { n: 2, w: 2.4, seg: [5, 5, 5, 5], z: 23, y: -4.8 }); }, bottom(w) { w.ring('skirt', { seg: [4.6, 5] }); } },
    },
  };

  H.design('sample', {
    th: 'ตัวอย่าง', note: 'วิธีเขียนแบบตัวละครครบทุกช่อง',
    body: { head: 1.1, slim: 0.98, tall: 1, leg: 0.84, arm: 0.92, up: 9 }, unit: 1.44,
    line: [0.62, 0.3, 0.18], ink: '#4a2c34',
    colors: (P, { color, hair, ramp, mix }) => ({ [X.SKIN]: ['#e2a583', '#fbd3ae', '#ffe6c9'], [X.HAIR]: ramp(hair, 0.22, 0.24), [X.CLOTH]: color, [IRIS]: mix(color, '#2a1c3a', 0.2), [WHITE]: '#fffaf2', [LASH]: '#3a2430', [STAR]: mix(color, '#ffffff', 0.45), [SCARF]: mix(color, '#fff3d6', 0.12), [SHIRT]: '#efe3cf', [BOOT]: '#7a5240' }),
    head, hair, frames, wear: { top: 'sample_wear', bottom: 'sample_wear' },
    sins: { greed: { hair: 'long' } },
    adds: [{ fn(M, s, hero) { if (H.hides(hero.worn.helmet) > 1) return; const p = H.headAt(s); M.head = true; M.ell(X.GOLD, p(-10.8, 1.6, 7.4), [0.9, 0.9, 1.3]); M.head = false; } }],
  });
})();
