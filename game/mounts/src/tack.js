// tack.js: เครื่องอานที่สัตว์หลายตัวใช้ร่วมกัน  ทุกชิ้นวาดในกรอบลำตัว (k.body)   ผ้า S ขอบ T หนัง Q ทอง G
(function (root) {
  const X = root.AldriaMounts, H = root.AldriaHeroes, { mix, add, mix3 } = H.V3, { TAU, sin, cos } = X.U, T = X.Tack = {};
  // ผ้ารองอาน: สองแผ่นห้อยข้างตัว  o = { y กลาง, z สันหลัง, w ครึ่งความกว้างตัวที่อก, dz ห้อยลงเท่าไหร่, r ครึ่งความยาวผ้า, out }
  T.cloth = (k, o) => {
    o = Object.assign({ y: 0, z: 40, w: 10, dz: 13, r: 9, th: 2.4 }, o); const g = k.g(), e = k.g();
    k.both(s => { const n = [s, 0, 0.55], a = [s * o.w * 0.42, o.y, o.z - 0.6], b = [s * (o.w + 0.5), o.y, o.z - o.dz * 0.55], c = [s * (o.w + 0.9), o.y, o.z - o.dz]; const seg = (m, P, R, q) => { k.cap(m, P[0], P[1], R[0], R[1], Object.assign({ clip: [-2, 99] }, q)); k.cap(m, P[1], P[2], R[1], R[2], q); };      // ตัดเฉพาะขอบบนไม่ให้โผล่พ้นสันหลัง
      const low = v => [v[0] - s * 1, v[1], v[2] - 0.5]; seg('T', [low(a), low(b), [c[0] - s * 1, c[1], c[2] - 1.4]], [o.r + 1.1, o.r + 1.1, o.r * 0.9 + 0.9], { g: e, flat: [n, (o.r + 1.1) / (o.th - 0.5)] }); seg('S', [a, b, c], [o.r, o.r, o.r * 0.88], { g, flat: [n, o.r / o.th], pat: o.pat }); });
    k.ell('S', [0, o.y, o.z - 0.4], [o.w * 0.62, o.r, 1.9], { g }); return k;
  };
  // อานหนัง: เบาะ หัวอานกับพนักหลัง   seat = จุดที่นั่ง
  T.saddle = (k, seat, o) => {
    o = Object.assign({ w: 6.6, l: 9.5, horn: 1 }, o); const [x, y, z] = seat, g = k.g(); k.ell('Q', [x, y, z - 1.2], [o.w, o.l, 2.6], { g }); k.both(s => k.cap('Q', [s * o.w * 0.5, y + 0.6, z - 1], [s * (o.w + 2.2), y + 0.8, z - 7], 4.4, 3.4, { g, flat: [[s, 0, 0.5], 2.6] }));
    k.tube('Q', [[-o.w * 0.8, y - o.l + 1.2, z - 0.4], [0, y - o.l + 0.2, z + 2.6], [o.w * 0.8, y - o.l + 1.2, z - 0.4]], [1.7, 2.2, 1.7], { n: 3, g: k.g() }); k.tube('G', [[-o.w * 0.72, y - o.l + 0.9, z + 0.9], [0, y - o.l - 0.2, z + 4], [o.w * 0.72, y - o.l + 0.9, z + 0.9]], [0.7, 0.8, 0.7], { n: 3 });
    if (o.horn) { k.tube('Q', [[-o.w * 0.6, y + o.l - 1.6, z - 0.6], [0, y + o.l - 0.6, z + 1.6], [o.w * 0.6, y + o.l - 1.6, z - 0.6]], [1.4, 1.8, 1.4], { n: 3 }); k.cap('G', [0, y + o.l - 0.4, z + 2.4], [0, y + o.l + 0.4, z + 5], 1.1, 1.5); } return k;
  };
  // โกลน: สายหนังกับห่วงใต้ฝ่าเท้า  foot = จุดเท้าเดียวกับที่ท่านั่งใช้
  T.stirrup = (k, seat, foot) => k.both(s => { const f = [s * foot[0], foot[1] + 1, foot[2] - 3.8]; k.cap('Q', [s * Math.min(foot[0], 8), seat[1] + 1.5, seat[2] - 2], [f[0] - s * 0.4, f[1], f[2] + 5], 0.85, 0.85); k.tube('G', [[f[0] - s * 2.6, f[1], f[2] + 0.6], [f[0] - s * 1.8, f[1], f[2] + 4.6], [f[0], f[1], f[2] + 6.2], [f[0] + s * 1.8, f[1], f[2] + 4.6], [f[0] + s * 2.6, f[1], f[2] + 0.6]], [0.6, 0.6], {}); k.box('G', [f[0], f[1], f[2]], [2.7, 1.7, 0.4], { rnd: 0.3 }); });
  // สายรัดรอบตัว (วงรีรอบแกนหน้าหลัง)
  T.girth = (k, y, zc, w, h, c, r) => k.ell(c || 'Q', [0, y, zc], [w, r || 1.6, h], { clip: [1, -(r || 1.6) * 0.62, (r || 1.6) * 0.62] });
  // บังเหียนจากมือคนขี่ (หรือวางพาดคอถ้าไม่มีคน) ถึงปาก  bits = [จุดขวา, จุดซ้าย] ในกรอบพื้น
  T.reins = (k, s, bits, rest) => { const g = k.g(), o = k.k; for (const [i, n] of [[0, 'r'], [1, 'l']]) { const b = bits[i]; let a; if (s && s.hands && !(s.free === n)) { const h = s.hands[n][0]; a = [h[0] / o, h[1] / o, h[2] / o]; } else a = rest ? rest[i] : null; if (!a) continue; const m = add(mix3(a, b, 0.5), [0, 0, -2.2]); k.tube('Q', [a, m, b], [0.5, 0.5, 0.5], { n: 2, g }); } return k; };
  // ขอบตุ้งติ้งหรือพู่
  T.tassel = (k, p, c, c2, r) => { k.ell(c2 || 'G', p, [r * 0.62, r * 0.62, r * 0.5]); k.cap(c, [p[0], p[1], p[2] - r * 0.5], [p[0], p[1], p[2] - r * 2.3], r * 0.5, r * 0.85); return k; };
  // โคมกระดาษกลม  c = สีโคม
  T.lantern = (k, p, r, c, o) => { o = o || {}; k.ell(c, p, [r, r, r * 1.12], { pat: o.pat }); k.cap('K', [p[0], p[1], p[2] + r * 1.02], [p[0], p[1], p[2] + r * 1.2], r * 0.5); k.cap('K', [p[0], p[1], p[2] - r * 1.02], [p[0], p[1], p[2] - r * 1.2], r * 0.42); if (o.tail) k.cap(o.tail, [p[0], p[1], p[2] - r * 1.4], [p[0], p[1], p[2] - r * 2.3], r * 0.16, r * 0.3); return k; };
})(typeof self !== 'undefined' ? self : globalThis);
