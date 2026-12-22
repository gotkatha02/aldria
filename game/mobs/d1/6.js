// หมีนายอำเภอหลับใหล เฟส 1: หลับคาเก้าอี้โยก  ตัวอย่างบอส ปั้นขนาดคนแล้วขยาย 2.3 เท่า (มีแค่ idle ใบ 3 ทำต่อ)
(function () {
  const A = globalThis.AldriaMobs, { rx, S, C } = globalThis.AldriaHeroes.V3, SIDES = [1, -1];
  A.add('หมีนายอำเภอหลับใหล', {
    h: 310, r: 100, colors: { fur: '#9a6a45', muzzle: '#dcb98f', hat: '#5d4a58', vest: '#4f6f8f', nose: '#4a3540', wood: '#a8744a', shirt: '#e6d8c0', trousers: '#5f5a70', band: '#b4483c', boot: '#6e4b3a', bubble: '#bfe3ee' }, metal: { gun: '#a5a4b0', badge: '#d9ab45' }, flat: { eye: '#33232d', shard: '#b79cf0', shard2: '#e6dcff' },
    build(M, s, c) {                                                              // เฟส 1: หลับคาเก้าอี้โยก
      const b = A.wave(s.u), sw = 5 * Math.sin(s.u * Math.PI * 2), P = A.pen(M, 2.3, rx(sw), [0, 0, 4]), { cone, ell, box } = P; let g;
      for (const q of SIDES) {
        g = P.grp(); cone(c.wood, [q * 17, -26, 9], [q * 17, -10, 2.4], 2, 2, { g }); cone(c.wood, [q * 17, -10, 2.4], [q * 17, 10, 2.4], 2, 2, { g }); cone(c.wood, [q * 17, 10, 2.4], [q * 17, 27, 9], 2, 2, { g });
        cone(c.wood, [q * 16, -13, 3], [q * 16, -15, 60], 1.9, 1.7); cone(c.wood, [q * 16, 12, 3], [q * 16, 12, 36], 1.9, 1.7); box(c.wood, [q * 18, -1, 37], [2.6, 15, 1.4], { rnd: 2 });
      }
      box(c.wood, [0, -2, 20], [16, 15, 1.4], { rnd: 2 }); for (const x of [-10, -3.4, 3.4, 10]) box(c.wood, [x, -17, 44], [2.2, 1, 22]); box(c.wood, [0, -17.5, 68], [18, 1.6, 4], { rnd: 2.6 });
      g = P.grp(); ell(c.vest, [0, -3, 40], [18.5, 14.5, 19], { g }); ell(c.vest, [0, -5, 57], [16, 12, 12], { g }); g = P.grp(); ell(c.shirt, [0, 5 + b, 38], [13.5, 11 + b, 16.5], { g }); ell(c.shirt, [0, 5, 56], [7, 6, 9], { g });
      for (const q of SIDES) {
        g = P.grp(); cone(c.trousers, [q * 9, 4, 26], [q * 12, 22, 25], 8.5, 7.2, { g }); cone(c.trousers, [q * 12, 22, 25], [q * 13, 25, 9], 7.2, 6, { g }); ell(c.boot, [q * 13, 29, 4.6], [6, 10, 4.6]);
        g = P.grp(); cone(c.shirt, [q * 16, -4, 60], [q * 22, 5, 45], 7, 6.4, { g }); cone(c.shirt, [q * 22, 5, 45], [q * 15, 15, 40], 6.4, 5.6, { g }); ell(c.fur, [q * 11, 18.5, 40], [6.4, 5.6, 5.4]);
      }
      cone(c.gun, [-30, 19.5, 46.5], [8, 20.5, 46], 1.7, 1.7); cone(c.gun, [-30, 22, 45.6], [8, 23, 45], 1.7, 1.7); box(c.wood, [17, 21, 44], [10, 2.2, 3.4], { rnd: 2.4 });
      g = P.grp(); for (let i = 0; i < 5; i++) cone(c.badge, [9.5, 8.6, 57], [9.5 + C(90 + i * 72) * 5, 9.8, 57 + S(90 + i * 72) * 5], 2, 0.3, { g });
      g = P.grp(); ell(c.fur, [0, 1, 78], [16, 13.5, 12.5], { g }); for (const q of SIDES) ell(c.fur, [q * 8.5, 7, 73], [7.5, 6.5, 6.5], { g }); ell(c.muzzle, [0, 14, 73], [7.4, 6, 5.2]); ell(c.nose, [0, 19.6, 76.2], [3.1, 1.8, 2]);
      for (const q of SIDES) { cone(c.eye, [q * 9.6, 13.4, 79], [q * 7, 14.4, 77.9], 0.8, 0.8); cone(c.eye, [q * 7, 14.4, 77.9], [q * 4.6, 14.9, 79], 0.8, 0.8); ell(c.fur, [q * 16.6, -2, 82], [4.6, 3, 5]); ell(c.muzzle, [q * 17.2, -0.2, 82], [2.4, 1.9, 2.8]); }
      const u = 2.4 + b * 3; ell(c.bubble, [4.4, 21 + u * 0.4, 74.5], [u, u, u]); const tip = rx(-13); ell(c.hat, [0, 2, 88.5], [22, 19, 2], { ax: tip }); ell(c.band, [0, 0, 91.4], [12.8, 11.4, 3], { ax: tip }); ell(c.hat, [0, -1, 96], [12, 10.5, 8.5], { ax: tip });
      const big = 1 + (1 - s.hp) * 0.8; g = P.grp(); cone(c.shard, [-19, -3, 62], [-19 - 12 * big, 0, 62 + 17 * big], 4.4, 0.4, { g }); cone(c.shard, [-20, -1, 61], [-20 - 14 * big, 5, 61 + 6 * big], 3.2, 0.3, { g }); cone(c.shard2, [-20, 1.5, 63], [-20 - 7 * big, 3.5, 63 + 10 * big], 1.7, 0.2, { g });
    }
  });
})();
