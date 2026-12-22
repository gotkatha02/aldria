// อาร์คานัม เมืองสถาบันเวท: ผังมหาวิทยาลัยสมมาตรรอบแกน x = 60
//   เหนือ: หอสมุดบนเนินบันไดกว้าง · กลาง: ลานสี่เหลี่ยมมีสนามหญ้า 4 แปลงกับคริสตัลแม่ · ตะวันออก: สวนวงกต · ใต้: ลานดวลกับหอพัก 4 บ้าน
(function (root) {
  const W = root.AldriaWorld || require('../../src/build.js');
  const CX = 60, CY = 67, ring = (x, y, rx, ry, n, a0, a1) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 || 0) + ((a1 === undefined ? Math.PI * 2 : a1) - (a0 || 0)) * i / n; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
  W.plan('z11_town', { seed: 45, size: [120, 128] }, M => {
    const both = (fn, d, y) => { fn(CX - d, y, -1); fn(CX + d, y, 1); }, sharp = (x0, y0, x1, y1, k) => M.plaza({ box: [x0, y0, x1, y1] }, { kind: k || 'plaza' });
    M.border('forest', 7, { trees: ['z11_olive', 'z11_cypress', 'z11_jaca', 'z11_olive', 'z11_gold', 'z11_cypress'], edge: 'z11_lavbush', gates: [['w', CY, 13], ['s', CX, 13], ['e', 89, 13]] });
    // ---------------- พื้น: เนินหอสมุด ลานเรียน ถนน
    M.cliff([[8, 38], [24, 40.4], [42, 41.6], [60, 42], [78, 41.6], [96, 40.4], [112, 38]], { h: 1.1, rough: 0.2 }).stairs(CX, 42, 15, { h: 1.1 });
    M.area('glow', { c: [60, 22], r: [44, 13] }).area('meadow', { c: [24, 104], r: [18, 12] }).area('meadow', { c: [98, 104], r: [18, 12] }).area('glow', { c: [46, 67], r: [9, 11] }).area('glow', { c: [74, 67], r: [9, 11] });
    const lav = (k, a, b, c, d) => both((x, y, s) => M.area(k, [[x + s * a, y + b], [x + s * c, y + b - 0.6], [x + s * c, y + d], [x + s * a, y + d + 0.6]], { open: true, rough: 0.3 }), 0, 0);
    lav('lavA', 13, 13, 24, 18.6); lav('lavD', 13, 19.4, 24, 24.6); lav('gold', 38, 34.6, 48.6, 37.4);
    M.road([[14, 108.6], [36, 109.4], [60, 110], [84, 109.4], [110, 108]], 3.8, { kind: 'gravel' }).road([[13, 89], [10, 98], [14, 108.6]], 3.2, { kind: 'gravel' }).road([[42, 55], [34, 52], [22, 50.6]], 3, { kind: 'gravel' }).road([[36, 67], [35.6, 78], [36, 89]], 3.2, { kind: 'gravel' }).road([[24.6, 67], [24, 78], [24, 89]], 2.8, { kind: 'gravel' }).road([[41, 100], [44, 96], [46, 90]], 2.8, { kind: 'gravel' }).road([[80, 100], [77, 96], [75, 90]], 2.8, { kind: 'gravel' });
    M.plaza({ c: [CX, 34.5], r: [17, 6] }, { rough: 0.05 }).road([[CX - 34, 32], [CX - 24, 31.4], [CX - 12, 33]], 3.6, { kind: 'slab' }).road([[CX + 34, 33], [CX + 24, 31.6], [CX + 12, 33]], 3.6, { kind: 'slab' }).plaza({ c: [28, 31.6], r: [5.4, 3.6] }, { kind: 'slab' }).plaza({ c: [92, 33.4], r: [7, 4] }, { kind: 'slab' });
    sharp(CX - 5.5, 38, CX + 5.5, 41); sharp(CX - 6.5, 46, CX + 6.5, 55);
    sharp(40, 54, 80, 58.4); sharp(40, 75.6, 80, 80); sharp(40, 54, 44.4, 80); sharp(75.6, 54, 80, 80); sharp(44, 65, 76, 69); sharp(57.6, 58, 62.4, 76); M.plaza({ c: [CX, CY], r: [8.6, 8] }, { rough: 0.05 });
    sharp(CX - 3.4, 79.6, CX + 3.4, 130); M.road([[0, CY], [20, CY], [41, CY]], 6, { kind: 'plaza', rough: 0 }); sharp(79, 65, 86, 69);
    M.road([[9, 89], [34, 89], [60, 89.4], [88, 89], [120, 89]], 4.8, { kind: 'slab', rough: 0.1 }).road([[78, 55.6], [92, 53.6], [109, 53.4]], 3.8, { kind: 'slab' });
    // ลานดวลเวท: พื้นก้างปลา วงทองสองชั้น ดาวแปดแฉก
    M.plaza({ c: [CX, 100], r: [10.6, 8.6] }, { rough: 0 }).plaza({ c: [CX, 100], r: [9.2, 7.4] }, { kind: 'duel', rough: 0 }).line('z11_gold', ring(CX, 100, 8, 6.4, 40), { w: 6 }).line('z11_gold', ring(CX, 100, 3, 2.4, 24), { w: 5 }); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; M.line('z11_gold', [[CX + Math.cos(a) * 3, 100 + Math.sin(a) * 2.4], [CX + Math.cos(a) * 8, 100 + Math.sin(a) * 6.4]], { w: i % 2 ? 3 : 5, c: i % 2 ? '#e8c8ff' : '#ffd27a' }); }
    M.line('z11_gold', ring(CX, CY, 6.6, 6.2, 48), { w: 5 }).line('stars', ring(CX, 34.5, 13, 4.4, 40, 0.1, Math.PI - 0.1), { c: '#c9a4ff', every: 9, size: 9 });

    // ---------------- ตึก
    M.put('z11_lib', CX, 26, 9).put('z11_obs', 27, 24.4, 5).put('z11_aula', 92, 24.6, 7).put('z11_hall', 42, 48.6, 7).put('z11_exam', 78, 48.4, 6);
    M.put('z11_inn', 30, 58, 6).put('z11_hat', 16, 58.4, 5).put('z11_lab', 30, 80.4, 6).put('z11_mess', 14.6, 80.4, 7).put('z11_forge', 92, 47.4, 5).put('z11_green', 105, 46.6, 6);
    M.put('z11_candle', 40, 101.4, 5).put('z11_ink', 25, 101.4, 5).put('z11_bell', 80, 101.4, 5).put('z11_compass', 94, 101.4, 5).put('z11_stable', 107, 100, 6).put('comet', 47, 85, 4).put('board', 72, 84.4, 2);
    M.prop('z11_beam', CX, CY - 0.05, { n: 0, flip: false }).prop('z11_mother', CX, CY, { solid: 4.1 }).prop('z11_arch', CX, 119.4); for (const y of [CY - 4.4, CY + 4.6]) M.prop('z11_pillar', 9.4, y, { solid: 0.9 });
    for (const [x, y] of [[CX - 2.65, 119.4], [CX + 2.65, 119.4]]) M.each({ c: [x, y], r: 0.5 }, c => { M.keep[c] = 0; M.block(c); });

    // ---------------- สวนวงกต 5 x 5 ช่อง ช่องละ 4.8 ก้าว เข้าจากฝั่งลาน กลางวงกตมีหีบ
    const X0 = 85, Y0 = 55, S = 4.8, N = 5, open = new Set(), go = (...L) => { for (let i = 0; i + 1 < L.length; i++) open.add(L[i] + '|' + L[i + 1]).add(L[i + 1] + '|' + L[i]); };
    go('0,2', '0,1', '0,0', '1,0', '2,0', '3,0', '4,0', '4,1', '4,2', '4,3', '3,3', '2,3', '2,2'); go('0,2', '0,3', '0,4', '1,4', '2,4', '3,4', '4,4'); go('1,0', '1,1', '2,1', '3,1', '3,2'); go('0,3', '1,3', '1,2');
    M.area('gravelg', { box: [X0, Y0, X0 + S * N, Y0 + S * N] }, { open: true });
    for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++) { const x = X0 + c * S, y = Y0 + r * S; if (r > 0 && r < N && open.has(`${c},${r - 1}|${c},${r}`)) continue; M.fence('z11_hedge', [[x, y], [x + S, y]], { sharp: true }); }
    for (let c = 0; c <= N; c++) for (let r = 0; r < N; r++) { const x = X0 + c * S, y = Y0 + r * S; if (c === 0 && r === 2) continue; if (c > 0 && c < N && open.has(`${c - 1},${r}|${c},${r}`)) continue; M.fence('z11_hedge', [[x, y], [x, y + S]], { sharp: true }); }
    // หัวมุม: เฉพาะปลายแนวกับจุดที่แนวพุ่มหักหรือชนกัน
    const wallH = (a, b) => a >= 0 && a < N && b >= 0 && b <= N && (b === 0 || b === N || !open.has(`${a},${b - 1}|${a},${b}`)), wallV = (a, b) => b >= 0 && b < N && a >= 0 && a <= N && !(a === 0 && b === 2) && (a === 0 || a === N || !open.has(`${a - 1},${b}|${a},${b}`));
    for (let r = 0; r <= N; r++) for (let c = 0; c <= N; c++) { const l = wallH(c - 1, r), e = wallH(c, r), u = wallV(c, r - 1), d = wallV(c, r), k = l + e + u + d; if (!k || (k === 2 && ((l && e) || (u && d)))) continue; M.prop('z11_post', X0 + c * S, Y0 + r * S + 0.12, { n: c === 0 || c === N || r === 0 || r === N ? 1 : 0, flip: false, solid: 0.6 }); }
    const cell = (c, r) => [X0 + (c + 0.5) * S, Y0 + (r + 0.5) * S]; M.node('chest', ...cell(2, 2)); M.prop('z11_statue', cell(4, 4)[0] + 0.6, cell(4, 4)[1], { solid: 0.9 }).prop('z11_topiary', cell(3, 2)[0], cell(3, 2)[1], { n: 2, solid: true }).prop('z11_magic', cell(1, 2)[0], cell(1, 2)[1] - 0.6, { n: 1 }).prop('z11_magic', cell(0, 0)[0] - 1, cell(0, 0)[1] - 0.8, { n: 2 }).prop('z11_magic', cell(4, 0)[0] + 1, cell(4, 0)[1] - 0.8, { n: 0 }).prop('z11_books', cell(2, 4)[0], cell(2, 4)[1] - 0.7, { n: 0 }).decal('z11_petal', { box: [X0, Y0, X0 + S * N, Y0 + S * N] }, { every: 2, any: true }).decal('z11_prints', { box: [X0, Y0 + S * 3, X0 + S * 3, Y0 + S * 5] }, { every: 3, any: true });
    M.prop('z11_topiary', 83.4, 64, { n: 1, solid: true }).prop('z11_topiary', 83.4, 70.2, { n: 1, solid: true });

    // ---------------- เนินหอสมุด
    both((x, y, s) => M.prop('z11_topiary', x, y, { n: 2, solid: true, flip: s > 0 }), 9.4, 36.8); both((x, y, s) => M.prop('z11_banner', x, y, { n: s < 0 ? 0 : 1, flip: false }), 8.8, 41.2); both((x, y, s) => M.prop('z11_banner', x, y, { n: s < 0 ? 2 : 3, flip: false }), 8.8, 48.6);
    both((x, y) => M.prop('z11_lampc', x, y), 14.6, 37.6); both((x, y) => M.prop('z11_planter', x, y, { solid: true }), 12.2, 38.8); both((x, y, s) => M.prop('z11_bench', x, y, { flip: s > 0 }), 14.4, 32.6); both((x, y) => M.prop('z11_cypress', x, y, { solid: true, tall: true }), 26.4, 21); both((x, y) => M.prop('z11_cypress', x, y, { solid: true, tall: true }), 26.4, 26.6);
    both((x, y, s) => M.fence('z11_hedge2', s < 0 ? [[x - 11.6, y], [x, y]] : [[x, y], [x + 11.6, y]], { sharp: true }), 12.6, 26);
    M.prop('z11_scope', 22, 30.4, { solid: true }).prop('z11_globe', 33, 29.6, { solid: true }).prop('z11_desk', 20, 31.4, { n: 1, solid: 0.8 }).prop('z11_books', 24.6, 35.6, { n: 2 }).prop('z11_books', 52.4, 34.4, { n: 4 }).prop('z11_books', 68.6, 34.6, { n: 2 }).prop('z11_lectern', 98.6, 34.6, { solid: true }).prop('z11_lampc', 84, 34.4).prop('z11_lampc', 100, 32).prop('z11_chalk', 104, 30.4, { n: 1, solid: true });
    for (const x of [15, 19, 101, 105]) M.prop('z11_jaca', x, 27 + (x % 3), { solid: true, tall: true });

    // ---------------- ลานเรียน: สนามหญ้า 4 แปลง มีที่ปิกนิก โต๊ะเรียน กระดานดำ
    for (const [x, y] of [[46, 60.4], [54, 60.4], [66, 60.4], [74, 60.4], [46, 73.6], [54, 73.6], [66, 73.6], [74, 73.6]]) M.prop('z11_lavbush', x + 0.2, y);
    for (const [x, y, k] of [[47.2, 62, 'z11_gold'], [73, 62, 'z11_blush'], [47, 72.6, 'z11_blush'], [73.2, 72.4, 'z11_gold']]) M.prop(k, x, y, { solid: true, tall: true });
    M.prop('z11_desk', 52, 61.6, { n: 0, solid: 0.8 }).prop('z11_books', 49.6, 63.6, { n: 3 }).prop('z11_chalk', 69, 60.8, { n: 0, solid: true }).prop('z11_bench', 67, 63.2, { solid: true }).prop('z11_bench', 70.6, 63.4, { solid: true }).prop('z11_books', 51.4, 74, { n: 1 }).prop('z11_globe', 69.4, 74, { solid: true }).prop('z11_papers', 66.4, 74.2, { n: 1, solid: true }).prop('z11_cauldron', 53.4, 71.4, { solid: true });
    for (const [x, y] of [[44.9, 58.9], [75.2, 58.9], [44.9, 75.4], [75.2, 75.4], [56.8, 58.9], [63.2, 58.9], [56.8, 75.4], [63.2, 75.4]]) M.prop('z11_lamp', x, y);
    for (const [x, y, f] of [[41.2, 61.6, 0], [41.2, 72.4, 0], [79, 61.4, 1], [79, 72.6, 1]]) M.prop('z11_bench', x, y, { flip: !!f });
    for (const [x, y] of [[41, 55.2], [79, 55.2], [41, 79.2], [79, 79.2]]) M.prop('z11_planter', x, y, { solid: true });
    M.prop('z11_stall', 50.6, 82.2, { solid: 1.6 }).prop('z11_stall2', 68.4, 82.4, { solid: 1.6, flip: true });

    // ---------------- ถนนตะวันตก: ธง 4 บ้าน ร้านหมวก โรงแรม ห้องทดลอง โรงอาหาร
    [[13.4, 0], [22.6, 1], [33, 2], [38.2, 3]].forEach(([x, n]) => { M.prop('z11_banner', x, 63.2, { n, flip: false }).prop('z11_banner', x, 71.2, { n: 3 - n, flip: false }); });
    M.prop('z11_rack', 21.4, 59.6, { solid: true }).prop('z11_crates', 8.8, 60.8, { solid: true }).prop('z11_barrels', 35.6, 62.8, { solid: true }).prop('z11_wash', 24, 53.6, { solid: true }).prop('z11_well', 14, 49.6, { solid: 1.1 }).prop('z11_cauldron', 38.6, 82.6, { solid: true }).prop('z11_spill', 39.6, 84.2).prop('z11_barrels', 25.2, 85.8, { solid: true }).prop('z11_sacks', 21.4, 86).prop('z11_crates', 8.6, 86.2, { solid: true }).prop('z11_bowl', 23, 86.8).prop('z11_bench', 19.4, 71.6).prop('z11_chalk', 26.8, 72.4, { n: 2, solid: true });
    // ---------------- เหนือวงกต: โรงหล่อไม้เท้า เรือนกระจก
    M.prop('z11_mid', 86.4, 51.2, { n: 0, solid: true }).prop('z11_small', 96.2, 51.4, { n: 2 }).prop('z11_barrels', 97.4, 49.8, { solid: true }).prop('z11_magic', 99.4, 51.6, { n: 1 }).prop('z11_magic', 111, 50.8, { n: 2 }).prop('z11_magic', 110.6, 52, { n: 0 }).prop('z11_sacks', 100.6, 51.2);
    // ---------------- ใต้: หอพัก ลานดวล คอกไม้กวาด แปลงสมุนไพร
    both((x, y) => M.prop('z11_dummy', x, y, { solid: true, n: 0 }), 11.6, 97); both((x, y, s) => M.prop('z11_bench', x, y, { flip: s > 0 }), 11.4, 103); both((x, y) => M.prop('z11_lampo', x, y), 6, 92); both((x, y) => M.prop('z11_lampo', x, y), 5.4, 108); both((x, y) => M.prop('z11_topiary', x, y, { n: 0, solid: true }), 5.2, 113.6); both((x, y, s) => M.prop('z11_banner', x, y, { n: s < 0 ? 0 : 3, flip: false }), 5, 117.4);
    [[40, 0], [25, 1], [80, 2], [94, 3]].forEach(([x, n]) => M.prop('z11_banner', x - 5.2, 106, { n, flip: false }).prop('z11_planter', x + 4.6, 105.4, { solid: true }).prop('z11_books', x + 0.4, 107.2, { n: n % 5 }));
    M.prop('z11_wash', 32.4, 95, { solid: true }).prop('z11_wash', 87, 95, { solid: true }).prop('z11_rack', 101, 106.4, { solid: true }).prop('z11_rack', 112, 106, { solid: true }).prop('z11_hay', 101.4, 95).prop('z11_sign', 65.4, 86.6).prop('z11_sign', 16.6, 71.6, { flip: true }).prop('z11_bowl', 73.4, 106).prop('z11_papers', 82.2, 57.2, { n: 0, solid: true }).prop('z11_sign', 110.8, 85.4);
    M.area('dirtbed', { box: [11.6, 93, 19.4, 105] }, { open: true }).fence('z11_hedge2', [[11.6, 93], [19.4, 93], [19.4, 105], [11.6, 105]], { sharp: true, closed: true, gaps: [[11.6, 99, 3.4]] }); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) M.prop(j % 2 ? 'z11_lav' : 'z11_magic', 13.2 + i * 1.7, 95 + j * 2.2, { n: j % 2 ? i + j : (i + j) % 3, flip: false });
    for (let x = 12; x < 112; x += 8.4) if (Math.abs(x - 60) > 8) M.prop('z11_lamp', x, 91.9); for (const x of [25.6, 36.6]) M.prop('z11_lamp', x, 63); for (const [x, y] of [[88, 85.6], [100, 85.6], [83, 56.6], [98, 55.4 - 4]]) M.prop('z11_lamp', x, y);
    // ประตูตะวันออก: หินลอยกับผลึกเริ่มโผล่ บอกว่าทางข้างหน้าคือฟ้า
    for (const [x, y, k, n] of [[108, 84.4, 'z11_mid', 0], [113, 83.2, 'z11_small', 3], [107, 93.6, 'z11_small', 1], [114, 94.8, 'z11_mid', 4], [117, 84, 'z11_big', 0]]) M.prop(k, x, y, { n, solid: true });

    // ---------------- ต้นไม้ ดอกไม้ กระดาษปลิว
    M.groves({ box: [8, 42, 37, 53] }, { trees: ['z11_jaca', 'z11_olive', 'z11_blush'], under: ['z11_lavbush', 'z11_rose'], every: 13, n: [1, 2], gap: 1.6 }).groves({ box: [8, 9, 112, 36] }, { trees: ['z11_olive', 'z11_blush', 'z11_gold'], under: ['z11_lavbush', 'z11_rose', 'z11_lav'], every: 14, n: [1, 3], gap: 1.6 }); for (const b of [[8, 91, 44, 124], [76, 91, 112, 124], [80, 82, 106, 87]]) M.groves({ box: b }, { trees: ['z11_olive', 'z11_jaca', 'z11_gold', 'z11_blush'], under: ['z11_lavbush', 'z11_rose', 'z11_bush'], every: 12, n: [1, 2], gap: 1.7 });
    M.scatter(['z11_lav', 'z11_lavbush', 'z11_rose', 'z11_bush', 'z11_lav'], { box: [8, 8, 112, 124] }, { every: 5.4, gap: 1 }).scatter(['z11_small', 'z11_stone'], { box: [8, 8, 112, 124] }, { every: 15, gap: 1.2 });
    M.decal('z11_paper', { box: [38, 50, 82, 94] }, { every: 4, patch: 0.5 }).decal('z11_petal', null, { every: 2.4, patch: 0.4 }).decal('z11_wild', null, { every: 2.8, patch: 0.52 }).decal('flowers', null, { every: 2.4, patch: 0.5, colors: ['#ffffff', '#ffe09a', '#f6c4dc'] }).decal('grass', null, { every: 1.9, patch: 0.4 }).decal('pebbles', null, { every: 7, color: '#d8c6d4' });

    // เติมที่โล่ง: จุดไหนห่างจากของทุกชิ้นเกิน 4.4 ก้าว วางกอดอกไม้หรือผลึกเล็กหนึ่งชิ้น
    { const P = M.props.map(p => [p.x, p.y]), K = ['z11_lav', 'z11_lav', 'z11_lavbush', 'z11_rose', 'z11_small', 'z11_stone']; for (let y = 9; y < M.h - 9; y += 2.3) for (let x = 9; x < M.w - 9; x += 2.3) { const X = x + M.rng() * 1.4, Y = y + M.rng() * 1.4; if (!M.clear(X, Y, 1.1) || P.some(q => Math.abs(q[0] - X) < 4.4 && Math.hypot(q[0] - X, q[1] - Y) < 4.4)) continue; P.push([X, Y]); M.prop(K[Math.floor(M.rng() * K.length)], X, Y); } }

    // ---------------- คนประจำจุด
    M.npc('comet', 50.2, 88 - 1.4, { art: 'z11_comet', name: 'ซีเรีย นายสถานีดาวหาง', hello: 'ไปเมืองไหนคะ ห้ามนั่งไปหนีสอบนะ เมื่อเช้ามีสามคนแล้ว' })
      .npc('board', 73.8, 86, { art: 'z11_boardp', name: 'ปิ๊ป คนติดประกาศ', hello: 'ใบนี้หาหนังสือหาย ใบนี้หนังสือเป็นคนมาติดเอง' })
      .npc('smithy', 90, 52.2, { art: 'z11_smith', name: 'โกรมา ช่างหล่อไม้เท้า', hello: 'ค้อนตี คริสตัลร้อง ถ้าร้องเพี้ยนฉันตีใหม่ให้' })
      .npc('gems', 53.2, 85, { art: 'z11_gem', name: 'ไอริส ผู้ฟังคริสตัล', hello: 'ชู่ว์ เม็ดนี้กำลังร้องท่อนโปรดอยู่' })
      .npc('stash', 51.6, 55.2, { art: 'z11_stash', name: 'ลุงกุญแจ คนเฝ้าล็อกเกอร์', hello: 'ล็อกเกอร์เจ็ดสิบสองอย่าเปิดนะ มันยังไม่เรียนจบ' })
      .npc('shop', 19.2, 63.7, { art: 'z11_shop', name: 'มาดามบริม ร้านหมวกกับไม้เท้า', hello: 'ลองใบนี้สิ ใบก่อนหน้ามันกัดลูกค้า เลยลดราคา' })
      .npc('inn', 27, 63.6, { art: 'z11_inn1', name: 'ป้าลินิน บ้านพักศิษย์เก่า', hello: 'จบไปสี่สิบปีแล้วยังฝันว่าลืมส่งการบ้าน มา นอนเถอะ' })
      .npc('talk', 82.6, 55, { art: 'z11_exam1', name: 'อาจารย์เวอร์มา ผู้คุมสอบ', hello: 'ห้องสอบเวทเปิดเร็วๆ นี้ เตรียมคำตอบ หรือเตรียมไม้เท้า เลือกเอา' }).spot('feature', 80.6, 56.4, { name: 'ห้องสอบเวท' })
      .npc('talk', 56.6, 35.4, { art: 'z11_dean', name: 'อธิการแม็กนัส', hello: 'ยาเพิ่มส่วนสูง ฉันอ่านสูตรกลับหัว ไม่ขำนะ' })
      .npc('talk', 50, 71.8, { art: 'z11_sleeper', name: 'นักเรียนที่บอกว่าขอพักตาห้านาที', hello: 'คร่อก... คำตอบคือ... สี่สิบสอง... คร่อก' })
      .npc('talk', 65.6, 61.6, { art: 'z11_rival1', name: 'คอร์วิน ที่หนึ่งของชั้น', hello: 'ที่นั่งแถวหน้าเป็นของฉัน ฉันมาจองตั้งแต่เมื่อวาน' })
      .npc('talk', 68.6, 65 - 0.9, { art: 'z11_rival2', name: 'เบรียร์ ที่หนึ่งของชั้นเหมือนกัน', hello: 'ฉันจองตั้งแต่เมื่อวานซืน มีลายเซ็นเก้าอี้เป็นพยาน' })
      .npc('talk', 53.4, 43 + 5.6, { art: 'z11_guard', name: 'ยามคริสตัล', hello: 'กรุณา... งดเสียง... กริ๊ง' }).npc('talk', 66.6, 48.6, { art: 'z11_guard', name: 'ยามคริสตัลตัวน้อง', hello: 'พี่เขาพูดได้สี่คำ ผมพูดได้เยอะกว่า' })
      .npc('talk', 19.4, 86.2, { art: 'z11_cook', name: 'แม่ครัวบัตเตอร์', hello: 'วันนี้ซุปอะไรเหรอ ใส่ไปแล้วจำไม่ได้เหมือนกัน แต่มันยิ้มให้' })
      .npc('talk', 72.2, 106.8, { art: 'z11_frog', name: 'กบ (เคยเป็นรุ่นพี่)', hello: 'อ๊บ ปีสี่แล้ว อ๊บ เหลือสอบแก้วิชาแปลงร่าง' })
      .npc('talk', 102, 52.6, { art: 'z11_farmer', name: 'ครูใบเตย วิชาพืชเวท', hello: 'อย่าจ้องดอกบนหลังคานะ มันขี้อาย เดี๋ยวกัด' })
      .npc('talk', 103.4, 105.8, { art: 'z11_s4', name: 'เด็กเลี้ยงไม้กวาด', hello: 'คอกที่สามว่าง เพราะตัวนั้นบินไปเที่ยวเอง' })
      .npc('talk', 32, 72.4, { art: 'z11_s2', name: 'ผู้ช่วยแล็บคิ้วไหม้', hello: 'รูนั้นไม่ใช่ฝีมือผมนะ รูถัดไปต่างหาก' })
      .npc('talk', 23.6, 32.6, { art: 'z11_owlet', name: 'นกฮูกส่งการบ้าน', hello: 'ฮูก (ยื่นกระดาษเปียกให้ มีรอยจิก)' })
      .npc('talk', 94.6, 36.4, { art: 'z11_bard', name: 'อาจารย์ฮาร์ปา', hello: 'คริสตัลที่หุบใต้เมืองร้องเสียงกลางได้ดีกว่านักเรียนฉันอีก' });
    // ---------------- คนเดินไปมา หนังสือวิ่งหนีบรรณารักษ์
    M.npc('talk', 0, 0, { art: 'z11_runbook', name: 'หนังสือเกินกำหนด', walk: [[42.6, 57], [77.6, 57], [77.6, 77.6], [42.6, 77.6]], rest: 0, speed: 150 }).npc('talk', 0, 0, { art: 'z11_librarian', name: 'บรรณารักษ์', walk: [[42.4, 72], [42.4, 57.4], [77.4, 57.4], [77.4, 77.8], [42.4, 77.8]], rest: 0.1, speed: 146 })
      .npc('talk', 0, 0, { art: 'z11_s1', walk: [[14, 67.6], [30, 68], [40, 66.4]], rest: 1.6, speed: 84 }).npc('talk', 0, 0, { art: 'z11_s3', walk: [[60, 84], [60, 93], [66, 89]], rest: 1.2, speed: 80 }).npc('talk', 0, 0, { art: 'z11_s5', walk: [[30, 89.4], [48, 89.6], [38, 89]], rest: 3, speed: 46 }).npc('talk', 0, 0, { art: 'z11_catb', walk: [[21, 86.6], [26, 88], [18, 88]], rest: 4 }).npc('talk', 0, 0, { art: 'z11_catw', walk: [[70, 79], [64, 78], [72, 77]], rest: 5 }).npc('talk', 0, 0, { art: 'z11_s4', walk: [[86, 89.4], [104, 88.6], [94, 90]], rest: 1.4, speed: 90 });
    M.warp('w', 5, CY).warp('s', CX, 122.6).warp('e', 115, 89).start(20, CY);
    // ของสุ่มที่ยืนบังหน้าคนหรือประตูบ้าน เอาออก แล้วคืนช่องนั้นให้เดินได้
    { const see = M.npcs.filter(q => !q.walk).map(q => [q.x, q.y]).concat([[18, 62], [27.4, 62], [32.6, 85], [18.4, 85.6], [42.6, 105.4], [25, 106], [82, 105.4], [96, 105.6], [94, 51.4], [92, 31], [27, 29], [107.6, 51], [110, 104]]), big = /olive|jaca|gold|blush|cypress/, low = /bush|rose|lav$|small|mid|rock|stone/, ground = M.t[M.cell(...M.at0)]; M.props = M.props.filter(p => { const t = big.test(p.k), hit = (t || low.test(p.k)) && see.some(q => Math.abs(p.x - q[0]) < (t ? 2.2 : 1.7) && p.y - q[1] > -0.8 && p.y - q[1] < (t ? 8.6 : 2.6)); if (hit && p.solid && M.cell(p.x, p.y) >= 0) M.t[M.cell(p.x, p.y)] = ground; return !hit; }); }
  });
})(typeof self !== 'undefined' ? self : globalThis);
