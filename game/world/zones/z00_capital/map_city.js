// นครรอยดาว: ผังวงแหวน   วงใน = ลานหลุมดาว  วงกลาง = คลอง  วงนอก = 4 ย่าน (เหนือ ปราสาท · ตะวันออก ตลาด · ใต้ บ้านคนกับสถานี · ตะวันตก ย่านช่าง)
(function (root) {
  const W = root.AldriaWorld || require('../../src/build.js'), T = (root.AldriaMaps || require('../../../maps/src')).T, TAU = Math.PI * 2, X = 85, Y = 78;
  const on = (r, a) => [X + Math.cos(a) * r, Y + Math.sin(a) * r], deg = d => d * Math.PI / 180, at = (r, d) => on(r, deg(d)), arc = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => at(r, a + (b - a) * i / n));
  W.plan('z00_city', { seed: 34 }, M => {
    const line = (k, P, o) => { M.land.lines.push(Object.assign({ k, C: P }, o)); return M; }, stop = (q, t) => M.each(q, c => { M.t[c] = t || T.LIQUID; M.kind[c] = 254; M.keep[c] = M.keep[c] || 1; });      // stop = เดินไม่ได้แต่มองข้ามได้ ใต้ของที่วาดเอง
    // บ้านติดกันเป็นแถว  dir 'u' = ลงขวา (หน้าบ้านหันซ้ายล่าง ใช้แบบ …l)  'v' = ลงซ้าย (หันขวาล่าง ใช้แบบ …r)
    const row = (dir, x, y, L) => { let [a, b] = M.uv(x, y); a = Math.round(a - 2.5); b = Math.round(b - 2.5); for (const [k, n] of L) { if (k) { const q = M.xy(a + 2.5, b + 2.5); M.put(k + (dir === 'u' ? 'l' : 'r'), q[0], q[1], 5, { n }); } if (dir === 'u') a += 5; else b += 5; } };
    const each = (k, L, o) => { L.forEach((q, i) => M.prop(k, q[0], q[1], Object.assign({ solid: true }, q[2] === undefined ? null : { n: q[2] }, o))); };
    const block = (x0, y0, x1, y1) => M.each({ box: [x0, y0, x1, y1] }, c => { M.t[c] = T.BUILDING; });

    // ================ ขอบแมพ: นอกกำแพงเป็นป่าของโซนข้างๆ
    M.each({ box: [0, 0, 170, 150] }, (c, x, y) => { if (x < 3 || x > 167 || y < 3 || y > 147) M.block(c); });
    M.area('meadow', { c: [85, 145], r: [30, 7] }).area('meadow', { c: [150, 30], r: [16, 14] }).area('leaf', { c: [34, 6], r: [22, 9] }).area('moss', { c: [4, 80], r: [8, 22] }).area('marsh', { c: [165, 80], r: [9, 22] });

    // ================ เนินปราสาทสองชั้น
    M.cliff([[62, 4], [61.5, 14], [65, 22.5], [73, 29], [85, 31], [97, 29], [105, 22.5], [108.5, 14], [108, 4]], { h: 0.9, rough: 0.2, top: '#a6d46c' }).cliff([[67, 4], [66.5, 12.6], [70, 18.6], [77, 22.4], [85, 23.4], [93, 22.4], [100, 18.6], [103.5, 12.6], [103, 4]], { h: 0.9, rough: 0.2, top: '#a6d46c' });
    M.area('lawn', { poly: [[63, 4], [62.6, 14], [66, 22], [74, 28.4], [85, 30.4], [96, 28.4], [104, 22], [107.4, 14], [107, 4]] });

    // ================ คลองวงแหวนและลานดาว
    M.water({ poly: arc(37, 0, 360, 150).concat(arc(31, 360, 0, 130)) }, { kind: 'canal' });
    M.plaza({ poly: arc(31, 0, 360, 120).slice(0, -1) }, { kind: 'star', C: [[X, Y]] });
    for (let i = 0; i < 12; i++) { const q = at(18.6, i * 30 + 15); line('z00_sign', [[q[0] - 3, q[1] - 3], [q[0] + 3, q[1] + 3]], { sign: i }); }
    line('z00_crater', [[X - 23, Y - 23], [X + 23, Y + 23]]);

    // ================ ถนน: วงแหวน แล้วออกไปแต่ละย่าน
    for (const k of [0, 1]) M.road(arc(40.35, k * 180 + 60, k * 180 + 249, 76), 5.4, { kind: 'ring', rough: 0 });
    M.road([[85, 118], [85, 134], [85, 150]], 7, { kind: 'plaza', rough: 0 }).road([[44, 78], [28, 78], [14, 78], [0, 79.5]], 5.2, { kind: 'plaza', rough: 0.05 }).road([[126, 77.4], [138, 77], [152, 76.2], [170, 76]], 5.2, { kind: 'plaza', rough: 0.05 }).road([[57.4, 50], [48, 42], [40, 31], [34.4, 20], [34, 10], [34, 0]], 5, { kind: 'plaza', rough: 0.05 });
    M.road([[112.6, 50], [118, 46], [124, 45]], 4.6, { kind: 'plaza', rough: 0.05 }).road([[130, 44], [133, 36], [128, 26]], 3.4, { kind: 'plaza', rough: 0.08 }).road([[129, 46], [138, 58.4], [146, 60], [146, 74]], 4, { kind: 'plaza', rough: 0.05 }).road([[128, 26], [118, 30], [113, 36]], 3, { kind: 'plaza', rough: 0.08 }).road([[126.6, 23], [141, 37]], 3.6, { kind: 'plaza', rough: 0.05 });      // ตะวันออกเฉียงเหนือ
    M.road([[113.4, 106.4], [118.6, 110.4], [134, 125.4]], 4.2, { kind: 'plaza', rough: 0.05 }).road([[134, 125], [142, 118.6], [153, 108]], 3.8, { kind: 'plaza', rough: 0.05 }).road([[153, 108], [151, 96], [147, 80]], 3.6, { kind: 'market', rough: 0.08 });      // ตะวันออกเฉียงใต้
    M.road([[56.8, 106.6], [50, 112], [38, 122], [30, 130]], 4.2, { kind: 'plaza', rough: 0.05 }).road([[26, 80], [26, 96], [34, 104], [46, 112]], 3.6, { kind: 'craft', rough: 0.08 }).road([[34, 72], [40, 76]], 4, { kind: 'craft', rough: 0.05 }).road([[34, 44], [44, 40]], 3.4, { kind: 'plaza', rough: 0.05 }).road([[26, 76], [21, 66], [22, 54], [30, 46]], 3.2, { kind: 'craft', rough: 0.08 });      // ตะวันตก
    // ลานของแต่ละย่าน
    M.plaza({ c: [139, 66], r: [11, 7.6] }, { kind: 'market' }).plaza({ c: [139.6, 90], r: [12, 9] }, { kind: 'market' }).plaza({ c: [34, 69], r: [7.6, 4.6] }, { kind: 'craft' }).plaza({ c: [36, 92], r: [5, 3.4] }, { kind: 'craft' }).plaza({ c: [24, 95], r: [5, 3] }, { kind: 'craft' });
    M.plaza({ c: [85, 127], r: [10.4, 7] }, { kind: 'royal' }).plaza({ c: [97.4, 131.6], r: [7.6, 4.4] }, { kind: 'royal' }).plaza({ c: [60, 130], r: [9, 5.4] }, { kind: 'plaza' }).plaza({ c: [124, 42.4], r: [8.4, 7.4] }, { kind: 'royal' }).plaza({ c: [143, 57], r: [5.6, 4] }, { kind: 'plaza' }).plaza({ c: [33, 43.4], r: [6, 3.6] }, { kind: 'plaza' });
    M.area('sand', { c: [22, 108], r: [9.6, 7] }, { open: true, rough: 0.4 });

    line('z00_quay', arc(37, 0, 360, 460), { side: 1 }); line('z00_quay', arc(31, 0, 360, 380), { side: -1 });
    // สะพานหินสี่ทิศ
    for (const [d, w] of [[-90, 12], [90, 9], [180, 8], [0, 8]]) { const p = at(30.2, d), q = at(38, d); line('z00_bridge', [p, q], { w }); M.along([p, q], w / 2 - 0.3, c => { M.t[c] = T.BRIDGE; M.keep[c] = 2; }); }
    // บันไดวังและลานวัง
    M.road([[85, 40], [85, 35]], 12, { kind: 'royal', rough: 0 }).plaza({ poly: [[68, 25.2], [77, 26.8], [93, 26.8], [102, 25.2], [97, 28.6], [85, 30.6], [73, 28.6]] }, { kind: 'royal', rough: 0 }).plaza({ poly: [[69.4, 17.4], [100.6, 17.4], [97, 20.4], [92, 22], [85, 23], [78, 22], [73, 20.4]] }, { kind: 'royal', rough: 0 });
    M.stairs(85, 31, 12, { h: 0.9 }).stairs(85, 23.4, 12, { h: 0.9 });
    line('z00_carpet', [[85, 17.8], [85, 22.8]], { w: 3 });

    // หลุมดาว: ขอบกันตก บันไดลงเหนือกับใต้
    const gapA = [[-90, 11], [90, 11]], inGap = d => gapA.some(([g, w]) => Math.abs(((d - g + 540) % 360) - 180) < w);
    M.each({ c: [X, Y], r: 14.6 }, (c, x, y) => { const r = Math.hypot(x - X, y - Y), d = Math.atan2(y - Y, x - X) * 180 / Math.PI, up = y < Y ? 1.7 * Math.min(1, (Y - y) / 9) : 0; if (r > 12.5 - up && r < 13.5 && !inGap(d)) { M.t[c] = T.LIQUID; M.kind[c] = 254; } if (Math.hypot(x - X, y - Y - 0.8) < 5.9) { M.t[c] = T.LIQUID; M.kind[c] = 254; } });
    line('z00_steps', [[X, 65.4], [X, 68.2]], { w: 5, north: true }); line('z00_steps', [[X, 89.4], [X, 92]], { w: 5 });

    // ================ ของเด่น
    M.prop('core', X, Y + 0.9);
    M.prop('castle', 85, 17.6).prop('castle_w', 76.3, 17.5).prop('castle_e', 93.7, 17.5).prop('castle_f', 85, 17.7); block(71.6, 6, 98.4, 17.6);
    M.put('startower', 124, 40, 4);
    for (let i = 0; i < 7; i++) { const q = at(24.2, 200 + i * 23.33); M.gate(i + 1, q[0], q[1]); }
    M.spot('pit', X, 85.6, { name: 'หลุมดาวตก' }).spot('feature', X, 94.6, { name: 'ลานหลุมดาว' });

    // ================ ตึก
    M.put('smithy', 27.4, 62.6, 8).put('gemshop', 36, 87.6, 5).put('vault', 24, 89.6, 6).put('chapel', 26, 35.6, 9).put('library', 136.6, 49, 8).put('inn', 70, 125.6, 9).put('station', 107, 126.4, 9).put('guild', 47.4, 121, 8).put('glasshouse', 53.6, 22, 6).put('comet', 96.6, 129.6, 4).put('board', 57.4, 126, 2);
    row('u', 122.4, 103.6, [['ha', 0], ['hb', 1], ['hc', 2], ['hd', 3]]); row('v', 149, 99.4, [['hc', 1], ['ha', 2], ['hd', 0]]); row('u', 131.6, 19.6, [['hd', 1], ['ha', 3], ['hb', 0], ['hc', 3]]); row('v', 27.6, 18.8, [['ha', 1], ['hb', 3]]); row('v', 36.4, 50, [['hc', 0], ['hd', 2]]);
    row('v', 38, 128.6, [['hb', 2]]); row('u', 17.6, 121, [['hc', 3], ['ha', 0], ['hd', 1]]); row('v', 135, 59, [['ha', 2]]);

    // ================ กำแพงเมืองและซุ้มประตู
    M.prop('gate_f', 85, 137).prop('gate_f', 34, 14.6).prop('gate_l', 152, 76.2).prop('gate_r', 14, 78.2); for (const [x, y] of [[80.7, 136.4], [89.3, 136.4], [29.7, 14], [38.3, 14]]) block(x - 1.5, y - 1.3, x + 1.5, y + 1.1); for (const [x, y] of [[148.8, 73], [155.2, 79.4], [10.8, 81.4], [17.2, 75]]) M.each({ poly: [[x - 2, y], [x, y - 2], [x + 2, y], [x, y + 2]] }, c => { M.t[c] = T.BUILDING; });
    const wall = P => M.fence('wall', P, { len: 2.4, sharp: true });
    wall([[91, 136.6], [139, 136.6]]); wall([[139, 136.6], [155.4, 121]].reverse()); wall([[155.4, 81.6], [155.4, 121]]); wall([[79, 136.6], [29, 136.6]]); wall([[10.6, 120], [29, 136.6]]); wall([[10.6, 83.4], [10.6, 120]]);
    wall([[17.4, 19], [17.4, 73]]); wall([[17.4, 19], [22, 14.4], [28, 14.4]]); wall([[40, 14.4], [61, 14.4]]); wall([[109, 14.4], [144, 14.4]]); wall([[144, 14.4], [148.6, 19]]); wall([[148.6, 19], [148.6, 71]]);
    [[58, 136.4, 0], [112, 136.4, 0], [139.4, 135.8, 1], [155.2, 120.4, 0], [155.2, 100, 1], [29, 135.8, 1], [10.8, 119.4, 0], [10.8, 101, 1], [17.6, 46, 0], [17.8, 18.6, 1], [50, 14.2, 0], [61.4, 14.4, 1], [108.8, 14.4, 1], [126, 14.2, 0], [148.2, 18.4, 1], [148.4, 44, 0]].forEach(([x, y, k]) => M.prop(k ? 'wtower2' : 'wtower', x, y + 0.6, { solid: 1.5, tall: true }));

    M.warp('s', 85, 144.5).warp('w', 5.5, 79.2).warp('n', 34, 5.5).warp('e', 164.5, 76).start(85, 86.4);
  });
})(typeof self !== 'undefined' ? self : globalThis);
