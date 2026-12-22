// keys_near.js — ประชิดมือเดียวและถือคู่: sword axe mace spear twin dagger sickle knuckle claw   วิธีเขียนอยู่ที่หัวไฟล์ keys.js   ตรวจ: node game/heroline/tools/holds.js check sword,axe,mace,spear,twin,dagger,sickle,knuckle,claw
(function (root) {
  const K = root.AldriaHeroLine.KEYS;
  // ---- ตัวช่วยเขียนท่า
  // ช่องเสริม ส่งผ่าน st เพราะระบบร้อยเส้นโค้งให้ค่าตัวเลขใน st เอง:  bs เอียงลำตัวไปขวา  bt เอียงสะโพก  br เอียงคอ  bn เงยหน้า   เท้าขวา r / ซ้าย l: fr fl ไปหน้า  hr hl ยกสูง  pr pl งอปลายเท้า  fw กางสองข้าง
  const RIG = { bt: [4], bs: [7], br: [10], bn: [9], fr: [19], fl: [24], hr: [20], hl: [25], pr: [21], pl: [26], fw: [18, 23] }, rig = p => { for (const n in RIG) if (p.st && p.st[n]) for (const i of RIG[n]) p.v[i] += p.st[n]; };
  const D2 = Math.PI / 180, S = a => Math.sin(a * D2), C = a => Math.cos(a * D2), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sph = (a, e) => [S(a) * C(e), C(a) * C(e), S(e)], mix = (a, b, k) => a + (b - a) * k, r1 = v => Math.round(v * 10) / 10, near = (a, b) => b + ((((a - b) % 360) + 540) % 360) - 180;
  // กรอบอาวุธ = [ทิศที่ชี้, ทิศคม]  <->  [az, el, e]
  const frame = (a, e, q) => { const d = sph(a, e), s = [C(a), -S(a), 0], n = cross(s, d); return [d, s.map((v, i) => v * S(q) - n[i] * C(q))]; }, angle = (d, v, a0) => { const a = near(Math.atan2(d[0], d[1]) / D2, a0), s = [C(a), -S(a), 0], n = cross(s, d); return [r1(a), r1(Math.asin(Math.max(-1, Math.min(1, d[2]))) / D2), v ? r1(Math.atan2(dot(v, s), -dot(v, n)) / D2) : 0]; };
  // คมนำหน้า: คีย์ที่ไม่ได้บอก e ให้คมหันไปทางที่จะฟาด (ก่อนโดน) หรือทางที่เพิ่งวิ่งมา (หลังโดน)
  const lead = (K, d, e) => { const at = K.map(k => sph(k[d][0], k[d][1])), h = Math.max(0, K.findIndex(k => k.s || k.ls || k.fx)); return K.map((k, i) => { if (k[e] !== undefined) return k; const p = at[i], g = i < h ? at[h].map((v, j) => v - p[j]) : p.map((v, j) => v - at[Math.max(0, i - 1)][j]), c = dot(g, p); return Object.assign({ [e]: angle(p, g.map((v, j) => v - p[j] * c), k[d][0])[2] }, k); }); };
  // วงฟัน: วงกลมเอียงที่ผ่านทิศ (az, el) ตรงกลาง  roll = ฝั่งขวาสูงกว่าฝั่งซ้ายกี่องศา   ทาง -1 = ฟันไปซ้าย +1 = ฟันไปขวา  คมนำหน้าเสมอ
  // rows = [[วินาที, มุมมือ, มุมอาวุธ, ระยะมือ, { ช่องอื่น }], ...]   มุม + = ฝั่งขวา 0 = ตรงกลาง   q = 'L' = มือซ้าย
  const cut = (az, el, roll, way, rows, q) => { const f = sph(az, el), s = [C(az), -S(az), 0], u = cross(s, f), r = s.map((v, i) => v * C(roll) + u[i] * S(roll)), at = (t, w) => f.map((v, i) => w ? (r[i] * C(t) - v * S(t)) * way : v * C(t) + r[i] * S(t)), N = q === 'L' ? ['L', 'LD', 'le'] : ['R', 'D', 'e']; let h0 = rows[0][1] > 0 ? 90 : -90, w0 = h0; return lead(rows.map(([t, h, w, d, o]) => { const H = angle(at(h), null, h0), W = angle(at(w), at(w, 1), w0); h0 = H[0]; w0 = W[0]; return Object.assign({ t, [N[0]]: [H[0], H[1], d], [N[1]]: [W[0], W[1]] }, o && o[N[1]] ? {} : { [N[2]]: W[2] }, o); }), N[1], N[2]); };
  const both = (A, B) => A.map((k, i) => Object.assign({}, k, B[i]));   // มือขวา + มือซ้าย
  // แทรกคีย์กลางทางตอนเหวี่ยงเร็ว (s ls) ทิศและคมหมุนบนทรงกลม ปลายอาวุธจึงวิ่งเป็นวง ไม่หักมุม   เวลารวมและจังหวะโดนเท่าเดิมทุกบิต
  const turn = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(sph(a[0], a[1]), sph(b[0], b[1]))))) / D2, BASE = { lean: 9, z: -6.6, y: 0, x: 0, air: 0, turn: 0 };
  const spin = (A, B, k) => { const c = A.map((a, i) => cross(a, B[i])).concat([cross(cross(...A), cross(...B))]).reduce((p, q) => p.map((v, i) => v + q[i])), l = Math.hypot(...c) || 1, n = c.map(v => v / l), t = Math.atan2(l / 2, (dot(A[0], B[0]) + dot(A[1], B[1]) + dot(cross(...A), cross(...B)) - 1) / 2) / D2 * k; return A.map(a => { const x = cross(n, a), d = dot(n, a); return a.map((v, i) => v * C(t) + x[i] * S(t) + n[i] * d * (1 - C(t))); }); };
  const between = (A, B, k, kb) => {
    const o = {}; for (const n in B) { const a = A[n] === undefined ? BASE[n] : A[n]; if (/^(fx|t|cape|feet)$/.test(n)) continue; if (n === 'st') { o.st = Object.assign({}, B.st); for (const q in B.st) if (typeof B.st[q] === 'number') o.st[q] = mix((A.st || {})[q] || 0, B.st[q], kb); } else o[n] = typeof a === 'number' && typeof B[n] === 'number' && !/^(s|ls|e|le)$/.test(n) ? mix(a, B[n], kb) : B[n]; } if (A.feet) o.feet = A.feet; else delete o.feet; for (const q in A.st) if (typeof A.st[q] === 'number' && (!o.st || o.st[q] === undefined)) (o.st = o.st || {})[q] = mix(A.st[q], 0, kb);
    for (const [h, d, e] of [['R', 'D', 'e'], ['L', 'LD', 'le']]) { if (Array.isArray(A[h]) && Array.isArray(B[h])) { const p = angle(spin([sph(A[h][0], A[h][1]), sph(A[h][0], A[h][1] + 90)], [sph(B[h][0], B[h][1]), sph(B[h][0], B[h][1] + 90)], k)[0], null, mix(A[h][0], B[h][0], k)); o[h] = [p[0], p[1], r1(mix(A[h][2], B[h][2], k))]; } if (A[d] && B[d]) { const g = x => x[e] !== undefined ? x[e] : e === 'le' ? -(x.e || 0) : 0, F = spin(frame(A[d][0], A[d][1], g(A)), frame(B[d][0], B[d][1], g(B)), k), p = angle(F[0], F[1], mix(A[d][0], B[d][0], k)); o[d] = [p[0], p[1]]; o[e] = p[2]; } } return o;
  };
  // lead < 1 = ลำตัวหมุนนำ อาวุธตามหลัง (ของหนัก)   T = เวลาของคีย์เดิม ใส่เมื่อแบ่งคีย์เอง ผลรวมจะได้ตรงกันเป๊ะ
  const arc = (K, lead, T0) => { let S = 0, T = 0; const out = [], put = (k, to) => { const t = to - T; T += t; out.push(Object.assign({}, k, { t })); }; K.forEach((k, i) => { const p = K[i - 1], a = S, hit = k.fx ? a + Math.min(0.05, k.t) : T0 && i === K.length - 1 ? T0.reduce((x, y) => x + y, 0) : a + k.t, w = p && (k.s === 1 || k.ls === 1) ? Math.max(turn(p.D, k.D), k.LD && p.LD ? turn(p.LD, k.LD) : 0) : 0, n = w > 105 ? 2 : w > 42 ? 1 : 0, ease = p && (p.s || p.ls) ? x => x : x => Math.pow(x, 1.25); S = T0 && i === K.length - 1 ? T0.reduce((x, y) => x + y, 0) : S + k.t; for (let j = 1; j <= n; j++) put(between(p, k, ease(j / (n + 1)), Math.pow(j / (n + 1), lead || 1)), a + (hit - a) * j / (n + 1)); put(k, n ? hit : S); if (n && hit < S - 1e-9) { const r = Object.assign({}, k); delete r.fx; put(r, S); } }); return out; };
  // ตั้งการ์ด: ท่าเดียวหายใจเข้าออก  dy = มือขยับ  dd = ปลายอาวุธขยับ
  const guard = (k, dy, dd) => [0, 1, -1].map(q => { const o = Object.assign({ t: 0.2 }, k, { z: (k.z || -7) + q * 0.8 }), up = (a, d) => [a[0], a[1] + q * d, ...a.slice(2)]; o.R = up(k.R, dy); if (Array.isArray(k.L)) o.L = up(k.L, dy * 0.8); o.D = up(k.D, dd); if (k.LD) o.LD = up(k.LD, dd); return o; });

  // ขวาน: ง้างรอข้างหัวไหล่ขวา หัวขวานเอียงออกเห็นทุกทิศ มือซ้ายยื่นคุมระยะ   คอมโบ: จามเฉียงลง → เหวี่ยงขวางกลับทั้งตัว → กระโดดจามกลางหัว   ตัวนำ ขวานตาม โดนแล้วจมค้าง
  K.axe = {
    size: 1.22, pose: rig,
    ready: guard({ R: [97, -8, 17.8], D: [124, 54], e: 0, L: [-40, -10, 18], yaw: -36, tw: -10, lean: 9, z: -9, st: { bs: 5 } }, 1.6, 3),
    moves: [
      arc(cut(-20, -10, 70, -1, [
        [0.099, 92, 104, 18, { R: [108, 18, 18], D: [122, 52], L: [-34, -8, 17.6], lean: 1, z: -8, yaw: -44, tw: -18, st: { bs: 8 } }],
        [0.14300000000000002, 112, 132, 19.4, { R: [124, 40, 19.4], D: [136, 50], L: [-12, 4, 18.4], lean: -9, z: -3, y: -2, yaw: -56, tw: -28, st: { bs: 13 } }],
        [0.05, 84, 108, 19.6, { L: [-60, -10, 17], feet: 'pass_', lean: 8, z: -5, y: 2.4, yaw: -30, tw: -6, st: { bs: 5 } }],
        [0.06, -6, -12, 20, { L: [-116, 10, 18], feet: 'lungeR', lean: 25, z: -13, y: 4, yaw: 2, tw: 18, s: 1, fx: 'hit', st: { bs: -5 } }],
        [0.198, -24, -40, 19, { L: [-118, 32, 19], feet: 'lungeR', lean: 30, z: -18, y: 4, yaw: 9, tw: 26, st: { bs: -8 } }]
      ]), 0.65),
      arc(cut(0, -10, -12, 1, [
        [0.1035, -58, -70, 16.5, { R: [-46, -38, 17], D: [-64, -20], L: [-104, -26, 16], lean: 19, z: -14, yaw: 12, tw: 28, st: { bs: -8 } }],
        [0.1265, -82, -116, 16.5, { R: [-80, 10, 16.8], D: [-110, 52], L: [-74, -40, 15], lean: 8, z: -11, y: -2, yaw: 20, tw: 38, st: { bs: -10 } }],
        [0.05, 2, -8, 20, { L: [-84, -12, 17], feet: 'lungeL', lean: 15, z: -10, y: 4, yaw: -4, tw: 6, s: 1, fx: 'hit', st: { bs: 0 } }],
        [0.06, 62, 58, 20, { L: [-100, -6, 18], feet: 'lungeL', lean: 11, z: -9, y: 5, yaw: -28, tw: -18, s: 1, st: { bs: 6 } }],
        [0.161, 92, 112, 19, { L: [-96, 0, 18.4], feet: 'lungeL', lean: 7, z: -10, y: 5, yaw: -44, tw: -32, st: { bs: 11 } }]
      ]), 0.65),
      arc(cut(-16, -4, 88, -1, [
        [0.108, 70, 60, 16.5, { R: [104, -18, 17], D: [134, 20], L: [-70, -34, 16], feet: 'close', lean: 19, z: -17, yaw: -34, tw: -14, st: { bs: 7 } }],
        [0.156, 108, 122, 20, { R: [128, 46, 20], D: [136, 54], L: [-24, 34, 18.6], feet: 'air', lean: -14, z: 0, air: 13, yaw: -36, tw: -20, st: { bs: 9, bn: 4 } }],
        [0.05, 96, 114, 20.2, { R: [92, 60, 20.2], D: [118, 62], L: [-44, 10, 18], feet: 'air', lean: 4, z: -2, y: 2.4, air: 6.5, yaw: -18, tw: -4, st: { bs: 4 } }],
        [0.06, -14, -22, 20.2, { L: [-112, 24, 19], feet: 'lungeR', lean: 30, z: -17, y: 4, yaw: 2, tw: 16, s: 1, fx: 'heavy', st: { bs: -2, fw: 1.5 } }],
        [0.216, -28, -46, 19.2, { L: [-114, 44, 19.6], feet: 'lungeR', lean: 36, z: -21, y: 4, yaw: 6, tw: 20, st: { bs: -4, fw: 2 } }]
      ]), 0.65)
    ],
    cast: [
      { t: 0.14, R: [60, -44, 14], D: [70, 10], L: [-24, -30, 14], lean: 18, z: -12 },
      { t: 0.1, R: [114, 30, 19], D: [104, 74], e: 0, L: [-56, -4, 17.6], feet: 'wide', lean: 2, z: -4, yaw: -14, tw: 0, s: 1, cape: 34 },
      { t: 0.34, R: [124, 46, 19.8], D: [112, 78], e: 0, L: [-62, 8, 18.4], feet: 'wide', lean: -7, z: -3, yaw: -16, tw: -2, fx: 'cast', cape: 48 }
    ],
    channel: [
      { t: 0.6, R: [112, 22, 19], D: [104, 78], e: 0, L: [-36, -10, 18.4], feet: 'wide', lean: 5, z: -9.4, yaw: -14, tw: 0, cape: 32 },
      { t: 0.6, R: [112, 26, 19], D: [104, 82], e: 0, L: [-36, -6, 18.4], feet: 'wide', lean: 4, z: -7.8, yaw: -14, tw: 0, cape: 48 }
    ],
    hold: { a: [-38, 25], f: [-20, 17], D: [145, -14, 0], s: 0.2, b: 4, lean: 4, w: { a: [-14, 20], f: [4, 12], D: [148, -36, 0] } }
  };
  // ดาบ: ด้ามต่ำข้างเอว ปลายเฉียงขึ้นหน้า มือซ้ายกางคุมระยะ   คอมโบ: ฟันขวางกว้างไปซ้าย → ย่อแล้วตวัดจากเอวซ้ายขึ้นฟ้า → ถอยศอกแล้วแทงสุดตัว
  K.sword = {
    size: 1.12, pose: rig,
    ready: guard({ R: [48, -46, 18.6], D: [-40, 38], L: [-98, -16, 18.4], yaw: -32, tw: -4, lean: 10, z: -8, st: { bs: 3 } }, 1.6, 3),
    moves: [
      arc(cut(0, -13, 6, -1, [
        [0.09, 88, 108, 18, { L: [-46, -16, 17], lean: 4, z: -7, yaw: -44, tw: -16, st: { bs: 4 } }],
        [0.11, 122, 150, 19.4, { L: [-14, -8, 18], lean: -2, z: -9, y: -3, yaw: -56, tw: -28, st: { bs: 9 } }],
        [0.05, 6, 6, 20, { L: [-94, -16, 16.5], feet: 'lungeL', lean: 16, z: -10, y: 5, yaw: -8, tw: 8, s: 1, fx: 'hit', st: { bs: 0 } }],
        [0.06, -46, -60, 18.8, { L: [-116, -22, 16.6], feet: 'lungeL', lean: 20, z: -11.6, y: 6, yaw: 8, tw: 26, s: 1, st: { bs: -7 } }],
        [0.14, -60, -90, 17.4, { R: [-54, -36, 17.4], D: [-66, -40], L: [-122, -14, 16.6], feet: 'lungeL', lean: 18, z: -12, y: 6, yaw: 12, tw: 30, st: { bs: -9 } }]
      ])),
      arc(cut(-22, -6, 66, 1, [
        [0.09, -66, -62, 16.8, { L: [-104, -26, 16], feet: 'pass_', lean: 18, z: -13.5, y: 1, yaw: 10, tw: 27, st: { bs: -9 } }],
        [0.11, -74, -74, 16.4, { L: [-92, -34, 15], feet: 'pass_', lean: 19, z: -16.5, y: -2, yaw: 13, tw: 31, st: { bs: -11 } }],
        [0.05, 2, -2, 20, { L: [-100, -14, 16], feet: 'lungeR', lean: 10, z: -8, y: 4, yaw: -4, tw: 6, s: 1, fx: 'hit', st: { bs: 0 } }],
        [0.06, 60, 66, 20.2, { R: [46, 14, 20.4], L: [-112, -26, 17], feet: 'lungeR', lean: -3, z: -3, y: 5, yaw: -24, tw: -14, s: 1, st: { bs: 7 } }],
        [0.14, 84, 98, 20, { R: [126, 42, 20], D: [116, 58], L: [-110, -34, 17], feet: 'lungeR', lean: -9, z: -3.4, y: 5, yaw: -34, tw: -24, st: { bs: 10 } }]
      ])),
      [
        { t: 0.1, R: [100, 4, 15], D: [-10, -4], L: [-22, -4, 19], feet: 'close', lean: -3, z: -9, y: -4, yaw: -60, tw: -26, st: { bs: 5 } },
        { t: 0.05, R: [-8, -2, 20.6], D: [-8, -6], L: [-142, -8, 18.8], feet: 'lungeR', lean: 24, z: -11, y: 7, yaw: 10, tw: 26, s: 2, fx: 'hit', st: { fl: -5, fr: 3 } },
        { t: 0.09, R: [-8, -3, 20.6], D: [-8, -7], L: [-146, -12, 18.8], feet: 'lungeR', lean: 27, z: -12, y: 8, yaw: 12, tw: 29, st: { fl: -6, fr: 4 } },
        { t: 0.09, R: [34, -34, 17.6], D: [-26, 16], L: [-106, -14, 17.6], feet: 'lungeR', lean: 12, z: -8.4, y: 3, yaw: -18, tw: 2 }
      ]
    ],
    cast: [
      { t: 0.14, R: [72, -46, 15], D: [70, -16], L: [-22, -28, 14], lean: 17, z: -13 },
      { t: 0.1, R: [122, 30, 19.6], D: [96, 74], L: [-58, -2, 18], feet: 'wide', lean: 0, z: -4, yaw: -14, tw: 0, s: 1, cape: 34 },
      { t: 0.34, R: [127, 45, 20], D: [108, 79], L: [-64, 8, 18.6], feet: 'wide', lean: -7, z: -2, yaw: -16, tw: -2, fx: 'cast', cape: 50 }
    ],
    channel: [
      { t: 0.6, R: [114, 20, 19.2], D: [96, 80], L: [-34, -10, 18.6], feet: 'wide', lean: 5, z: -9, yaw: -14, tw: 0, cape: 32 },
      { t: 0.6, R: [114, 24, 19.2], D: [96, 84], L: [-34, -6, 18.6], feet: 'wide', lean: 4, z: -7.4, yaw: -14, tw: 0, cape: 48 }
    ],
    hold: { a: [-38, 25], f: [-20, 17], D: [144, -12, 0], s: 0.2, b: 4, lean: 4, w: { a: [-14, 20], f: [4, 12], D: [146, -36, 0] } }
  };
  // กระบอง: พาดบ่าขวา หัวโผล่หลังไหล่ กำปั้นซ้ายนำ   คอมโบ: หวดเสยจากขวาไปซ้าย → ย่อแล้วเสยคางเต็มตัว → ยกเท้าง้างเหนือหัวแล้วกระทืบทุบพื้น   ลำตัวหมุนก่อน กระบองตาม
  K.mace = {
    size: 1.16, pose: rig,
    ready: guard({ R: [76, 6, 15], D: [156, 31], e: 0, L: [-42, -16, 17.6], yaw: -32, tw: -6, lean: 8, z: -9, st: { bs: 5 } }, 1.4, 2.4),
    moves: [
      arc(cut(0, -8, -14, -1, [
        [0.0945, 96, 128, 17.6, { L: [-30, -10, 17.8], lean: 6, z: -10, yaw: -48, tw: -20, st: { bs: 8 } }],
        [0.1155, 120, 158, 19, { L: [-10, -4, 18.4], lean: 1, z: -13, y: -2, yaw: -60, tw: -32, st: { bs: 12 } }],
        [0.05, 10, 16, 19.8, { L: [-92, -18, 16.4], feet: 'lungeL', lean: 15, z: -10, y: 4, yaw: 4, tw: 16, s: 1, fx: 'hit', st: { bs: 0 } }],
        [0.06, -44, -56, 19, { L: [-116, -26, 16.6], feet: 'lungeL', lean: 12, z: -8, y: 5, yaw: 16, tw: 30, s: 1, st: { bs: -7 } }],
        [0.14700000000000002, -60, -86, 17.8, { R: [-52, 2, 18], D: [-68, 24], L: [-124, -20, 16.6], feet: 'lungeL', lean: 8, z: -8, y: 5, yaw: 20, tw: 36, st: { bs: -10 } }]
      ]), 0.6),
      arc(cut(-14, 0, 80, 1, [
        [0.126, -74, -82, 17, { L: [-70, -20, 15], lean: 21, z: -19, y: -1, yaw: 12, tw: 28, st: { bs: -8 } }],
        [0.05, -2, 0, 20, { L: [-100, -34, 15], feet: 'lungeR', lean: 6, z: -6, y: 3, yaw: -4, tw: 4, s: 1, fx: 'hit', st: { bs: 0 } }],
        [0.07, 64, 66, 20.2, { R: [62, 34, 20.2], L: [-104, -44, 16], feet: 'lungeR', lean: -9, z: 1, y: 4, yaw: -26, tw: -14, s: 1, st: { bs: 6, bn: 4 } }],
        [0.1575, 88, 98, 20, { R: [128, 42, 20], D: [122, 62], L: [-96, -48, 16], feet: 'lungeR', lean: -11, z: 0, y: 4, yaw: -36, tw: -22, st: { bs: 9, bn: 4 } }]
      ]), 0.6),
      arc(cut(-14, -5, 88, -1, [
        [0.11249999999999999, 92, 100, 19, { R: [122, 40, 19.4], D: [130, 58], L: [-34, 16, 18], feet: 'close', lean: -6, z: -8, yaw: -44, tw: -18, st: { bs: 8, hr: 5, fr: 4 } }],
        [0.1625, 112, 130, 20, { R: [128, 44, 20.2], D: [142, 46], L: [-16, 30, 18.8], feet: 'close', lean: -15, z: -2, y: -1, yaw: -54, tw: -28, st: { bs: 13, hr: 11, fr: 9, pr: 12, bn: 4 } }],
        [0.05, 98, 118, 20.2, { L: [-48, 6, 18], feet: 'pass_', lean: 5, z: -4, y: 2.4, yaw: -26, tw: -6, st: { bs: 5, hr: 7, fr: 6 } }],
        [0.06, -16, -26, 20, { L: [-112, 24, 19], feet: 'lungeR', lean: 32, z: -18, y: 4, yaw: 4, tw: 18, s: 1, fx: 'shock', st: { bs: -3, fw: 2 } }],
        [0.22499999999999998, -26, -42, 19.4, { L: [-114, 40, 19.6], feet: 'lungeR', lean: 37, z: -22, y: 4, yaw: 8, tw: 23, st: { bs: -5, fw: 2.5 } }]
      ]), 0.6)
    ],
    cast: [
      { t: 0.14, R: [66, -46, 14.6], D: [90, -30], L: [-24, -30, 14], lean: 18, z: -13 },
      { t: 0.1, R: [118, 30, 19.2], D: [106, 74], e: 0, L: [-56, -4, 17.6], feet: 'wide', lean: 2, z: -4, yaw: -14, tw: 0, s: 1, cape: 34 },
      { t: 0.34, R: [126, 45, 20], D: [112, 78], e: 0, L: [-62, 8, 18.4], feet: 'wide', lean: -7, z: -3, yaw: -16, tw: -2, fx: 'cast', cape: 48 }
    ],
    channel: [
      { t: 0.6, R: [114, 20, 19], D: [104, 78], e: 0, L: [-36, -10, 18.4], feet: 'wide', lean: 5, z: -9.4, yaw: -14, tw: 0, cape: 32 },
      { t: 0.6, R: [114, 24, 19], D: [104, 82], e: 0, L: [-36, -6, 18.4], feet: 'wide', lean: 4, z: -7.8, yaw: -14, tw: 0, cape: 48 }
    ],
    hold: { a: [-36, 26], f: [-18, 18], D: [146, -20, 0], s: 0.2, b: 5, lean: 4, w: { a: [16, 26], f: [128, 6], D: [160, 30, 0], s: 0.12, b: 3 } }
  };
  // หอก: ด้ามเฉียงแนบข้างตัว ปลายต่ำ หางโผล่เหนือไหล่ มือซ้ายวัดระยะ เดินแบกตั้งข้างตัว วิ่งลดปลายพุ่งนำ   คอมโบ: แทงตรงสุดตัว → ย่อแล้วแทงเสยสูง → ควงรอบตัวแล้วกวาดกว้างจบ
  K.spear = {
    size: 1.08, pose: rig,
    ready: guard({ R: [92, 8, 17.4], D: [-24, -29], e: 0, L: [-46, -10, 18.4], yaw: -38, tw: -9, lean: 10, z: -9, st: { bs: 2 } }, 1.4, 2.4),
    moves: [
      [
        { t: 0.09000000000000001, R: [138, -4, 16.4], D: [-14, -10], L: [-18, -4, 19], feet: 'rdy', lean: -5, z: -9, y: -3, yaw: -64, tw: -32, st: { bs: 6 } },
        { t: 0.05, R: [-6, -6, 20.6], D: [-8, -9], L: [-140, -6, 18.6], feet: 'lungeL', lean: 23, z: -11.6, y: 6, yaw: 8, tw: 24, s: 2, fx: 'hit', st: { fr: -6, fl: 3 } },
        { t: 0.09, R: [-6, -7, 20.6], D: [-8, -10], L: [-144, -10, 18.6], feet: 'lungeL', lean: 26, z: -12.6, y: 7, yaw: 10, tw: 27, st: { fr: -7, fl: 4 } },
        { t: 0.081, R: [96, -26, 16.6], D: [-20, 2], L: [-66, -16, 17.6], feet: 'lungeL', lean: 14, z: -13, y: 2, yaw: -30, tw: -12, st: { bs: 3 } }
      ],
      [
        { t: 0.07500000000000001, R: [130, -38, 16.8], D: [-14, 20], L: [-20, 10, 18.8], feet: 'pass_', lean: 12, z: -18, y: -2, yaw: -58, tw: -28, st: { bs: 8 } },
        { t: 0.05, R: [-12, 23, 20.6], D: [-15, 28], L: [-132, -36, 18], feet: 'lungeR', lean: 14, z: -5, y: 7, yaw: 6, tw: 22, s: 2, fx: 'hit', st: { fl: -6, fr: 2, bn: 4 } },
        { t: 0.09, R: [-12, 24, 20.6], D: [-15, 30], L: [-136, -40, 18], feet: 'lungeR', lean: 14, z: -4, y: 8, yaw: 9, tw: 26, st: { fl: -7, fr: 3, bn: 5 } },
        { t: 0.0675, R: [102, 2, 16.6], D: [-10, 14], L: [-80, -22, 17.4], feet: 'lungeR', lean: 6, z: -8, y: 2, yaw: -34, tw: -14, st: { bs: 4 } }
      ],
      arc([
        { t: 0.06, R: [100, 8, 17.6], D: [40, 72], e: -90, L: [-50, -12, 18], feet: 'close', lean: 7, z: -11, y: -1, yaw: -46, tw: -20, turn: 0, st: { bs: 6 } },
        { t: 0.06, R: [112, 4, 19], D: [128, 6], e: -90, L: [-24, -8, 18.6], feet: 'close', lean: 6, z: -15, y: -1, yaw: -58, tw: -30, turn: 0, st: { bs: 9 } },
        { t: 0.055, R: [52, 0, 20.4], D: [64, -8], e: -90, L: [-134, 10, 19], feet: 'wide', lean: 13, z: -10, turn: 64, yaw: -14, tw: -2, s: 1, fx: 'hit', cape: 52, st: { bs: 2 } },
        { t: 0.055, R: [38, 2, 20.4], D: [44, -4], e: -90, L: [-138, 14, 19], feet: 'close', lean: 11, z: -7, turn: 139, yaw: -12, tw: 0, s: 1, cape: 56 },
        { t: 0.055, R: [20, 0, 20.4], D: [24, -5], e: -90, L: [-140, 14, 19], feet: 'wide', lean: 13, z: -9, turn: 209, yaw: -12, tw: 0, s: 1, fx: 'hit', cape: 56 },
        { t: 0.055, R: [2, -5, 20.4], D: [2, -10], e: -90, L: [-134, 18, 19], feet: 'close', lean: 15, z: -12, turn: 279, yaw: -10, tw: 4, s: 1, cape: 52 },
        { t: 0.065, R: [-22, -14, 20.2], D: [-26, -18], e: -90, L: [-132, 26, 19], feet: 'close', lean: 18, z: -14, y: 0.6, turn: 336, yaw: 2, tw: 16, s: 1, cape: 48, st: { bs: -3 } },
        { t: 0.105, R: [-36, -19, 19.8], D: [-46, -22], e: -90, L: [-128, 32, 19], feet: 'lungeL', lean: 22, z: -17, y: 1, turn: 360, yaw: 9, tw: 27, st: { fr: -6, fl: 3, bs: -5 } }
      ], 1, [0.12, 0.055, 0.055, 0.055, 0.055, 0.17])
    ],
    cast: [
      { t: 0.14, R: [70, -42, 15], D: [80, -20], L: [-24, -30, 14], lean: 17, z: -13 },
      { t: 0.1, R: [118, 28, 19.2], D: [104, 76], e: 0, L: [-56, -4, 17.6], feet: 'wide', lean: 1, z: -4, yaw: -14, tw: 0, s: 1, cape: 34 },
      { t: 0.34, R: [127, 44, 20], D: [112, 81], e: 0, L: [-62, 8, 18.4], feet: 'wide', lean: -7, z: -2, yaw: -16, tw: -2, fx: 'cast', cape: 50 }
    ],
    channel: [
      { t: 0.6, R: [112, -6, 19], D: [104, 82], e: 0, L: [-34, -8, 18.6], feet: 'wide', lean: 5, z: -9, yaw: -14, tw: 0, cape: 32 },
      { t: 0.6, R: [112, -2, 19], D: [104, 85], e: 0, L: [-34, -4, 18.6], feet: 'wide', lean: 4, z: -7.4, yaw: -14, tw: 0, cape: 48 }
    ],
    hold: { a: [-30, 21], f: [44, 9], D: [-16, -15, 0], s: 0.14, b: 3, lean: 5, w: { a: [-16, 26], f: [76, 14], D: [148, 66, 0], s: 0.12 } }
  };

})(typeof self !== 'undefined' ? self : globalThis);
