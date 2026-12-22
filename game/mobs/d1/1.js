// สไลม์ฟางง่วงงุน: ห่มกระสอบใส่หมวกนอน  ตัวอย่างมอนฝูง (ยังเป็นร่าง ใบ 3 ทำต่อ)
(function () {
  const A = globalThis.AldriaMobs, SIDES = [1, -1];
  A.add('สไลม์ฟางง่วงงุน', {
    h: 58, r: 28, colors: { body: '#7fc4b0', sack: '#dcb98f', cap: '#4f6f8f', pom: '#e6d8c0' }, flat: { eye: '#33232d', glow: '#fff3b0' },
    build(M, s, c) {
      const { up: y, hit } = A.beat(s), hop = s.clip === 'walk' ? A.wave(s.u) : 0, b = s.clip === 'idle' ? A.wave(s.u) : 0, flat = s.clip === 'die' ? A.ease(s.u) : hit, tall = 14 + y * 9 + b - hop * 2 - flat * 9, wide = 20 - y * 3 + hop * 2 + flat * 7, z = tall * 0.8;
      let g = M.grp(); M.ell(c.body, [0, 0, z], [wide, wide - 1, tall], { g }); M.ell(c.body, [0, 12 + hop * 3, 4.6], [wide * 0.8, 9, 6], { g });
      M.ell(c.sack, [0, -2, z + 2], [wide + 1.4, wide + 0.6, tall + 0.6], { clip: [2, tall * 0.05, 90] });
      const t = z + tall; g = M.grp(); M.cone(c.cap, [0, 0, t], [9, -4, t + 11], 10, 4.6, { g }); M.cone(c.cap, [9, -4, t + 11], [19, -5, t + 4], 4.6, 1.9, { g }); M.ell(y > 0.5 ? c.glow : c.pom, [20.6, -5, t + 2], [3.8, 3.8, 3.8]);     // ส่วนที่จะตีสว่างตอนง้าง
      for (const q of SIDES) M.cone(c.eye, [q * 10, wide - 3, z + 1.4], [q * 5, wide - 1.4, z + 0.4], 1.1, 1.1); if (tall > 9) M.ell(c.eye, [0, wide - 0.4, z * 0.58], [2.1, 1.6, 1.9 + y * 2.6]);
    }
  });
})();
