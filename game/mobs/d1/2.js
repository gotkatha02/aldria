// ฟักทองหาวนอน: เถาเป็นแขนขา ไฟเทียนในปาก  ตัวอย่างมอนทั่วไปที่ใช้ปากกาขยาย (ยังเป็นร่าง ใบ 3 ทำต่อ)
(function () {
  const A = globalThis.AldriaMobs, { ry, S, C } = globalThis.AldriaHeroes.V3, SIDES = [1, -1];
  A.add('ฟักทองหาวนอน', {
    h: 90, r: 44, colors: { skin: '#e2873a', skin2: '#c9702c', vine: '#6f8f4a' }, flat: { hole: '#33232d', fire: '#ffd97a' },
    build(M, s, c) {
      const { up: y, hit: slam } = A.beat(s), step = s.clip === 'walk' ? Math.sin(s.u * Math.PI * 2) : 0, b = s.clip === 'idle' ? A.wave(s.u) : 0, z = 22 + y * 9 + Math.abs(step) * 2 - slam * 5, P = A.pen(M, 1.32); let g;
      for (let i = 0; i < 8; i++) P.ell(i % 2 ? c.skin : c.skin2, [C(i * 45 + 22.5) * 11, S(i * 45 + 22.5) * 11, z], [12 + slam * 2, 12 + slam * 2, 17.5 + b * 0.6 - slam * 2]);
      P.cone(c.vine, [0, 0, z + 15], [4, -3, z + 27], 3.6, 2.2); P.cone(c.vine, [4, -3, z + 27], [11, 0, z + 28], 2.2, 0.7); P.ell(c.vine, [-8, 3, z + 17.5], [8.4, 4.8, 1.4], { ax: ry(18) });
      P.ell(c.hole, [0, 20, z - 3], [7 + y * 2 + b, 4.8, 6.4 + 3.6 * y + b]); P.ell(c.fire, [0, 22, z - 6 - y], [4.5 + y * 2.4, 3.6, 3.4 + y * 2.6]);
      for (const q of SIDES) {
        P.cone(c.hole, [q * 12.6, 17, z + 7.6], [q * 7, 21, z + 6.2], 1.1, 1.1);
        g = P.grp(); P.cone(c.vine, [q * 20, 6, z - 6], [q * 28, 11 + q * step * 5, z - 1 + 12 * y], 2.8, 2.4, { g }); P.cone(c.vine, [q * 28, 11 + q * step * 5, z - 1 + 12 * y], [q * (30 - y * 6), 18 + q * step * 6, z - 13 + 26 * y], 2.4, 3.4, { g });
        P.cone(c.vine, [q * 8, 3, z - 14], [q * 10, 7 - q * step * 9, 2.4 + y * 5 + Math.max(0, q * step) * 5], 2.8, 3.6);
      }
    }
  });
})();
