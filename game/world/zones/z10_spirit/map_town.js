// ลูมินารี เมืองงานวัดผี: วงกลมรอบม้าหมุน ถนนรัศมี 6 สาย (เหนือ=ชิงช้าสวรรค์ ตะวันออก=ประตูหน้ายิ้ม ใต้=สวนโคมลอย) ถนนวงแหวนเชื่อมเครื่องเล่นทุกอย่าง
(function (root) {
  const node = typeof module !== 'undefined' && module.exports, W = root.AldriaWorld || require('../../src/build.js'), Z = node ? require('./a0_kit.js') : root.AldriaZ10;
  W.plan('z10_town', { seed: 44 }, M => {
    const P = Z.place(M), C = [56, 58], on = (rx, ry, a) => P.polar(C[0], C[1], rx, ry, a), ST = { kind: 'street' };
    M.border('forest', 6, { trees: ['tree', 'tree2', 'willow', 'pine', 'willow2', 'bloom'], edge: 'glowbush', gates: [['e', 76, 13], ['s', 56, 12]] })
      .area('dusk', { c: [56, 58], r: [46, 41] }).area('lawn', { c: [56, 58], r: [24, 21] }, { rough: 0.4 });
    // ถนน: วงแหวน แล้ว 6 สาย แล้วลาน
    const RING = P.ring(C[0], C[1], 34, 29, -90, 270, 40); M.road(RING, 5, ST);
    const SP = { n: [[56, 46], [56, 38], [56, 30]], ne: [on(12, 10.5, -42), on(22, 19, -40), on(34, 29, -38), [90, 34]], e: [[68, 58], [80, 58], [90, 58.4], [95, 60], [96, 66]], s: [[56, 70], [56, 84], [56, 98], [56, 112]], sw: [on(12, 10.5, 140), on(22, 19, 142), on(34, 29, 143), [22, 80]], nw: [on(12, 10.5, 222), on(22, 19, 221), on(34, 29, 220), [24, 38]] };
    for (const k in SP) M.road(SP[k], k === 's' || k === 'e' || k === 'n' ? 6 : 5, ST); M.road([[96, 66], [97, 73], [104, 76], [112, 76]], 6, ST).road([[22, 55], [15, 58]], 4, ST).road([on(34, 29, 40), [90, 84]], 4.4, ST);
    M.plaza({ c: C, r: [14.5, 13.5] }, { kind: 'round', rough: 0 }).plaza({ c: [56, 28.5], r: [13, 6.6] }, { kind: 'street' }).plaza({ c: [23, 38], r: [10, 5.4] }, { kind: 'street' }).plaza({ c: [23, 83], r: [11, 6.4] }, { kind: 'street' }).plaza({ c: [95, 72], r: [8, 4.6] }, { kind: 'street' });
    // ---------------- เครื่องเล่นและตึก
    M.put('carousel', 56, 57.6, 5).put('wheel', 56, 23.4, 6).put('bigtop', 23, 30, 7).put('stage', 21.5, 77, 6)
      .put('haunted', 11.5, 53.5, 6).put('mirror', 92, 29.5, 6).put('wagon', 101, 44, 5).put('skull', 84, 51.5, 3).put('coffin', 90, 80.5, 4).put('forge', 74, 79, 6).put('masks', 38, 79, 5).put('candy', 72, 68, 3)
      .put('tent', 11, 68.5, 4, { n: 1 }).put('tent', 100.5, 57, 4, { n: 0 }).put('tent', 38, 98, 4, { n: 2 }).put('tent', 74, 97.5, 4, { n: 3 }).put('tent', 74.5, 25.5, 4, { n: 2 }).put('tent', 38.5, 25.5, 4, { n: 3 });
    M.prop('smile', 96, 65.4, { tall: true, flip: false }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) M.each({ c: [96 + s * (2.9 + i * 0.7), 65.2], r: 0.7 }, c => { M.keep[c] = 0; M.block(c); }); // ช่องปากโปร่ง
    M.prop('arch', 56, 95, { tall: true, flip: false }); for (const s of [-1, 1]) { M.each({ c: [56 + s * 3.5, 95], r: 0.7 }, c => { M.keep[c] = 0; M.block(c); }); }
    // ซุ้มเกม 8 ซุ้มเรียงโค้งรับลานกลาง เปิดหน้าเข้าหาม้าหมุน
    [-174, -157, -123, -107, -73, -57, -23, -6].forEach((a, i) => { const [x, y] = on(24.5, 19.5, a); M.prop('booth', x, y, { n: [6, 0, 7, 1, 2, 4, 3, 5][i], flip: i < 4, solid: 1.9, tall: true }); });
    // ---------------- แสง
    P.along('lamp', RING, 8.5, 3.4, { skip: [[56, 29, 9], [24, 38, 7], [22, 82, 8], [56, 87, 6], [22, 56, 4], [90, 58, 5]] }); for (const k of ['s']) P.along('lamp', SP[k], 7, 3.9, { skip: [[56, 95, 3.4]] }); for (const a of [20, 65, 115, 160, 200, 250, 290, 340]) { const [x, y] = on(15.6, 14.6, a); if (M.clear(x, y, 0.2, true)) M.prop('lamp', x, y, { solid: true, flip: Math.cos(a * Math.PI / 180) > 0 }); }
    for (const [x, y] of [[88, 69], [103, 71.4], [106, 80.6]]) M.prop('lamp', x, y, { solid: true });
    for (const [k, t] of [['n', 0.5], ['e', 0.3], ['s', 0.28], ['s', 0.55]]) { const L = SP[k], a = L[0], b = L[k === 's' ? 2 : 1 + (k === 'n')], x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; if (k === 'e') P.string(x, y - 4, x, y + 4); else P.string(x - 4.4, y, x + 4.4, y); }
    for (const a of [-40, 142, 221]) { const c = on(25.5, 22, a), n = (a + 90) * Math.PI / 180; P.string(c[0] - Math.cos(n) * 4, c[1] - Math.sin(n) * 4, c[0] + Math.cos(n) * 4, c[1] + Math.sin(n) * 4); }
    for (const a of [10, 62, 118, 172, 200, 250, 292, 338]) { const c = on(34, 29, a), n = Math.atan2(29 * Math.sin(a * Math.PI / 180), 34 * Math.cos(a * Math.PI / 180)); P.string(c[0] - Math.cos(n) * 4, c[1] - Math.sin(n) * 4, c[0] + Math.cos(n) * 4, c[1] + Math.sin(n) * 4); }
    P.string(47, 33.4, 53, 36.4).string(59, 36.4, 65, 33.4).string(14.5, 43, 21, 45.5).string(33, 80, 33, 87).string(100, 80.4, 106.5, 80.8);
    // ---------------- ของตามย่าน
    const put = L => L.forEach(([k, x, y, o]) => M.prop(k, x, y, Object.assign({ solid: 1 }, o)));
    put([['balloons', 50, 47], ['balloons', 62.6, 47.4], ['balloons', 90.4, 75.4], ['balloons', 49.6, 90.4], ['balloons', 47, 27.4], ['cart', 67, 72.4, { n: 0, solid: 1.3 }], ['cart', 44.4, 72.4, { n: 1, solid: 1.3, flip: true }], ['cart', 64.4, 32.8, { n: 2, solid: 1.3 }], ['cart', 16, 43.4, { n: 0, solid: 1.3, flip: true }], ['cart', 82, 66.4, { n: 1, solid: 1.3 }], ['cart', 48.4, 81, { n: 2, solid: 1.3 }],
      ['bench', 45.6, 66.5], ['bench', 66.6, 49.6, { flip: true }], ['bench', 44, 51], ['bench', 63, 69.4, { flip: true }], ['bench', 15, 86.6], ['bench', 20, 88], ['bench', 25.4, 88], ['bench', 30.4, 86.6, { flip: true }], ['bench', 66.6, 28.6, { flip: true }], ['bench', 44.8, 30.4],
      ['prizes', 38.6, 52.4], ['prizes', 74, 51.6], ['prizes', 46, 44.6], ['prizes', 66, 44], ['bin', 51.6, 72], ['bin', 80.6, 62], ['bin', 32, 62.8], ['bin', 61, 33.6], ['barrels', 81.6, 76.6], ['crates', 67.6, 83.4], ['barrels', 33.6, 34], ['crates', 13, 37.8], ['crates', 14.4, 73], ['barrels', 97, 84.4],
      ['hedge', 51.8, 79.2], ['hedge', 60.4, 79.2], ['hedge', 51.6, 101], ['hedge', 60.4, 101], ['hedge', 88.8, 65.4], ['hedge', 103.4, 66.2], ['hedge', 16, 61.4], ['sheets', 97, 91, { solid: 0 }], ['sheets', 46, 17.6, { solid: 0 }], ['board2', 18.6, 60.6, { n: 0, flip: false }], ['board2', 106, 70, { n: 1, flip: false }], ['board2', 47.6, 64, { n: 2, flip: false }], ['picnic', 80, 90, { solid: 0 }], ['picnic', 29, 68, { solid: 0 }], ['bowls', 85.4, 63.4, { solid: 0, flip: false }], ['lostballoon', 80, 17.6, { solid: 0 }], ['spotlight', 11.4, 84], ['spotlight', 32.6, 77.6, { flip: true }], ['sign', 60.8, 86], ['sign', 88.6, 61.8], ['lantree', 28.6, 60, { tall: true }], ['lantree', 84, 40.4, { tall: true }], ['lantree', 46, 96, { tall: true }], ['lantree', 66.4, 93, { tall: true }], ['lantree', 104, 90, { tall: true }], ['lantree', 9, 92, { tall: true }]]);
    for (const a of [-140, -90 + 24, -90 - 24, -40 + 14, 30, 52, 76, 104, 128, 150]) { const [x, y] = on(16.6, 15.6, a); if (M.clear(x, y, 0.6, true)) M.prop('planter', x, y, { solid: 0.8 }); } for (const [x, y] of [[46, 34.6], [66, 34.6], [18, 42.6], [28.6, 42.6], [12.6, 82], [33.8, 83.6], [101, 77.4], [91, 67.6], [52.4, 105], [59.8, 105]]) if (M.clear(x, y, 0.4, true)) M.prop('planter', x, y, { solid: 0.8 });
    // แปลงดอกวิญญาณระหว่างซุ้ม
    M.area('blue', [[31, 64], [37, 62], [40, 68], [36, 71.4], [30, 70]], { open: true }).area('pink', [[74, 62.6], [80, 63], [79, 71], [75, 71.4], [76, 66]], { open: true }).area('mist', [[44, 35], [50, 36.4], [50.4, 39], [44, 38]], { open: true }).area('pink', [[62, 36.4], [68, 35], [68, 38], [62, 39]], { open: true }).area('blue', { c: [46, 87.4 + 6], r: [4.6, 2.4] }, { open: true }).area('pink', { c: [66, 88 + 14], r: [5, 2.6] }, { open: true }).area('blue', { c: [101, 34], r: [5, 3] }, { open: true }).area('mist', { c: [10, 44], r: [3.6, 3] }, { open: true }).area('pink', { c: [84, 92 + 5], r: [6, 3] }, { open: true }).area('mist', { c: [24, 97], r: [7, 3.2] }, { open: true }).area('blue', { c: [60, 14.4], r: [9, 2.6] }, { open: true });
    M.scatter(['bells', 'bells', 'bigbell'], { box: [7, 10, 105, 105] }, { every: 6, gap: 0.8 }).groves({ box: [6, 8, 106, 106] }, { trees: ['willow', 'bloom', 'willow2', 'tree2'], every: 15, n: [1, 3], r: 3.4, gap: 2, under: ['glowbush', 'bells', 'berry'] }).scatter(['glowbush', 'berry', 'stone', 'shroom'], { box: [7, 9, 105, 105] }, { every: 7.5, gap: 1 });
    M.decal('z10_spirit', null, { every: 2.8, patch: 0.45 }).decal('grass', null, { every: 1.7, patch: 0.4 }); // เศษกระดาษสีและหางตั๋วบนลาน
    // ---------------- คนและบริการ
    M.put('comet', 42.5, 60, 4).put('board', 68.6, 63.6, 2);
    M.npc('comet', 45.6, 62.6, { art: 'g_comet', name: 'โบกี้ นายสถานีดาวหาง', hello: 'ขึ้นดาวหางไม่ต้องคาดเข็มขัดครับ ผมก็ไม่คาด แล้วดูผมสิ... อืม คาดดีกว่า' })
      .npc('board', 66.6, 66, { art: 'g_board', name: 'จดจำ คนดูแลกระดาน', hello: 'ผมจดทุกอย่างกันลืม แต่ลืมว่าจดไว้ตรงไหน' })
      .npc('smithy', 78.4, 82.6, { art: 'g_smith', name: 'เปรี้ยง ช่างตีเหล็กไฟฟ้า', hello: 'ถอยนิด ลูกพี่ขดลวดกำลังจาม' })
      .npc('stash', 13.6, 71.6, { art: 'g_porter', name: 'กระเป๋า คนรับฝากของ', hello: 'ฝากมา 200 ปีก็ยังอยู่ครบ รวมทั้งเจ้าของด้วย', title: 'เต็นท์รับฝากของ' })
      .npc('gems', 97.4, 48, { art: 'g_fortune', name: 'มาดามหลับตา หมอดูเจม', hello: 'ฉันเห็นอนาคตของเธอ... เธอกำลังจะซื้อเจม' })
      .npc('shop', 42.4, 82, { art: 'g_mask', name: 'สองหน้า เจ้าของร้านหน้ากาก', hello: 'หน้านี้ยิ้มขาย อีกหน้าก็ยิ้มขาย' })
      .npc('inn', 87.4, 83.6, { art: 'g_maid', name: 'นุ่มนิ่ม เจ้าของโรงแรมโลงนุ่ม', hello: 'บุนวมสามชั้น หลับเป็นตาย แต่ตื่นได้นะคะ รับรอง' });
    const F = [[1, 'g_ring', 'โยนห่วง', 'ห่วงละสามที โยนโดนหัวผมไม่นับ มันทะลุ'], [3, 'g_gun', 'ยิงปืนจุก', 'เล็งเป็ด อย่าเล็งฉัน ถึงจะไม่เจ็บก็เถอะ'], [4, 'g_mole', 'ทุบตุ่น', 'ตุ่นสมัครใจนะ ค่าแรงเป็นไส้เดือนวันละถัง']]; for (const [i, art, game, hello] of F) { const a = [-174, -157, -123, -107, -73, -57, -23, -6][i], [x, y] = on(24.5, 19.5, a), s = i < 4 ? 1 : -1; M.npc('talk', x + s * 3, y + 1.4, { art, name: 'คนคุมซุ้ม' + game, hello }); M.spot('feature', x + s * 1.8, y + 3.4, { name: 'ซุ้ม' + game, game: ['ring', 'cork', 'mole'][F.findIndex(f => f[0] === i)] }); }
    M.npc('talk', 82, 55.6, { art: 'g_ticket', name: 'ตั๋วตั๋ว ผีขายตั๋ว', hello: 'สองใบใช่ไหม คุณกับ... เอ๊ะ ทำไมทุกคนบอกว่าผมตายแล้ว ผมแค่ลางานไม่เป็น' }).spot('feature', 86, 56, { name: 'แลกตั๋วรางวัล', game: 'ticket' })
      .npc('talk', 69.6, 71.4, { art: 'g_candy', name: 'ป้าฟู หญิงขายสายไหม', hello: 'ปั่นจากหมอกตอนตีสาม หวานแล้วไม่ฟันผุ เพราะไม่มีฟัน' })
      .npc('talk', 50.4, 53.6, { art: 'magician', name: 'มหากลหาย นักมายากล', hello: 'ครึ่งบนกลับมาแล้ว ครึ่งล่างยังรับเสียงปรบมืออยู่ที่ไหนสักแห่ง' })
      .npc('talk', 26, 84.8, { art: 'maestro', name: 'วาทยกรกรอบแกรบ', hello: 'เพลงต่อไปชื่อ "เบาถึงกระดูก" ขอเสียงหน่อย' })
      .npc('talk', 60.6, 31, { art: 'human', name: 'แป้ง คนเป็นคนเดียวในงาน', hello: 'หลงมาสามวันแล้ว อย่าบอกทางกลับนะ ยังเล่นไม่ครบเลย' })
      .npc('talk', 52, 30.6, { art: 'g_old', name: 'ลุงหมุนช้า คนคุมชิงช้า', hello: 'กระเช้าที่มีหัวใจน่ะ คู่รักคู่นั้นนั่งมาตั้งแต่คืนแรก ฉันเลยไม่กล้ากดหยุด' })
      .npc('talk', 17, 57.4, { art: 'g_kid2', name: 'ผีเด็กไม่กล้าเข้าบ้าน', hello: 'ในนั้นมีตากระพริบได้ด้วย น่ากลัวกว่าผีอีก หนูเป็นผีหนูรู้' })
      .npc('talk', 27.6, 39.4, { art: 'g_flower', name: 'ช่อฟ้า คนแจกดอกไม้', hello: 'หนึ่งดอกต่อหนึ่งความทรงจำดีๆ รับไปสิ' });
    M.npc('talk', 0, 0, { art: 'g_kid', name: 'ต้นหอม เด็กผีหาลูกโป่ง', hello: 'เห็นลูกโป่งสีส้มไหมครับ มันทำหน้าตกใจอยู่ด้วย', walk: [[62, 40], [70, 58], [62, 71], [48, 70], [44, 56]], speed: 90, rest: 1.4 }).npc('talk', 0, 0, { art: 'dog', name: 'โฮ่ง ฮ่ง แฮ่ง', hello: 'โฮ่ง! (ของฉัน) ฮ่ง! (ของฉัน) แฮ่ง! (ก็ท้องเดียวกันไหม)', walk: [[84, 66], [76, 74], [66, 74.4], [80, 64.6]], speed: 110, rest: 1.8 })
      .npc('talk', 0, 0, { art: 'g_lamp', name: 'คนจุดโคม', walk: [[56, 82], [56, 72.4], [56, 90]], speed: 55, rest: 3 }).npc('talk', 0, 0, { art: 'cat', walk: [[48, 66], [54, 69], [60, 68]], rest: 4 }).npc('talk', 0, 0, { art: 'cat2', walk: [[92, 86], [96, 82], [90, 87.4]], rest: 5 }).npc('talk', 0, 0, { art: 'g_flower', walk: [[24, 48], [23, 62], [30, 76], [23, 62]], speed: 60, rest: 2.4 }).npc('talk', 0, 0, { art: 'g_kid2', walk: [[36, 38], [44, 32], [66, 32], [76, 37]], speed: 95, rest: 1 }).npc('talk', 0, 0, { art: 'g_old', walk: [[88, 48], [90, 60], [86, 72]], speed: 40, rest: 4 });
    M.warp('e', 106.4, 76).warp('s', 56, 106).start(56, 101);
  });
})(typeof self !== 'undefined' ? self : globalThis);
