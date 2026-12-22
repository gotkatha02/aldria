// ลงทะเบียนโซน: สีพื้น ท้องฟ้า แล้วรวมชิ้นภาพจาก art_*.js   ไฟล์นี้ต้องโหลดท้ายสุดของชุดภาพ
(function (root) {
  const W = root.AldriaWorld, Z = W.z05, C = Z.C, { tone } = W, LEAF = Z.LEAF;
  W.zone(5, {
    name: 'หุบเขาใบไม้แดง', fog: '#3a1f1c',
    lands: {
      // มอสเขียวหม่นอมทอง ต้นไม้แดงจึงลอยขึ้นมา
      grass: { fill: '#a9a85a', dark: '#8d9450', light: '#c6b965', tex: 'z05_moss', blade: '#c3bd68', edge: '#7f8444' },
      moss: { fill: '#8fa35a', dark: '#728a4c', light: '#a9b868', tex: 'moss', blade: '#adbd6c', fringe: '#a0b062', thin: true },
      leaves: { fill: '#c97a42', dark: '#b0603a', light: '#dd9a50', tex: 'z05_leaves', gap: 26, bloom: LEAF, edge: '#a97a48', fringe: '#c9b45e', feather: 30, clean: true },
      gold: { fill: '#dcae52', dark: '#c8923f', light: '#ecc76c', tex: 'z05_leaves', gap: 27, bloom: [C.gold, '#f8d878', C.orange, '#e0a03a'], edge: '#b99a50', fringe: '#d8c264', feather: 30, clean: true },
      wine: { fill: '#b4584a', dark: '#96434a', light: '#c97458', tex: 'z05_leaves', gap: 26, bloom: [C.wine, C.maple, '#8f2f48', C.rust], edge: '#96684a', fringe: '#b9a058', feather: 30, clean: true },
      snow: { fill: '#e6e9ee', dark: '#ccd5e2', light: '#fbfcff', tex: 'snow', edge: '#c9c9b0', feather: 34 },
      lavender: { fill: '#9aa060', dark: '#868f58', light: '#b0b26c', tex: 'blooms', gap: 21, bloom: ['#a98ad6', '#c3a5e6', '#8f74c4'], style: 'lavender', row: 24, stem: '#6f8a50', edge: '#8f9058' },
      rot: { fill: '#6d6a4e', dark: '#565540', light: '#827c58', tex: 'moss', blade: '#8a8a58', fringe: '#7d7c50', edge: '#7a7848' },
      road: { fill: '#d8b98a', edge: '#a07f58', tex: 'dirt', fringe: '#c3bd68' },
      plaza: { fill: '#b3a59a', pave: 'cobble', curb: '#c9bcae', fringe: '#b4b260' },
      flag: { fill: '#bdb0a2', pave: 'z05_flag', gapC: '#929058', curb: null, edge: '#85864a', fringe: '#b4b260' },
      deckwood: { fill: '#a87450', pave: 'plank', curb: C.wood, fringe: null },
      cliff: { fill: '#a08a80', moss: '#9a9a50', blade: '#c3bd68' },
      wall: { fill: '#a89a90', moss: '#8f9a56', blade: '#c3bd68' },
      // น้ำแร่ขุ่นเขียวนม   ธารน้ำใสของทุ่ง
      water: { fill: '#5fb0b4', deep: '#3f8c9c', light: '#a6dcd4', lip: '#8f7a68', shore: '#8f8a50', foam: '#f4fffa', stone: C.stone, detail: (p, x, y, r, q) => { if (r < 0.2) p.ell(x, y, 6.4, 3, LEAF[Math.floor(q * 5)], 1.6, 'rgba(60,20,20,.4)', r * 30); } },
      spa: { fill: '#b4e2d2', deep: '#93cfc0', light: '#e6f9ee', lip: '#9a8a80', bank: 14, shore: '#a09a78', foam: '#ffffff', stone: C.stone, fringe: null, detail: (p, x, y, r, q) => { if (r < 0.09) p.ell(x, y, 6, 2.8, LEAF[Math.floor(q * 5)], 1.6, 'rgba(60,20,20,.35)', r * 60); else if (r < 0.3) p.ell(x, y, 10 + q * 12, 4 + q * 4, 'rgba(255,255,255,.3)', 0); } },
      // หุบลึกมีธารอยู่ก้นเหว
      gorge: { fill: '#4f8f9a', deep: '#2f5f78', light: '#7fc0c0', lip: '#7a6468', bank: 84, shore: '#8f8a50', foam: '#dff6f0', stone: C.stone },
      stairs: { fill: '#c0b2a4' }, bridge: { fill: '#c24a38' }, brown: { fill: '#9a6a4c' }, stone: '#a89a90',
    },
    sprites: Z.S,
    sky: { clouds: 0.1, wind: [14, 5], fall: 'leaf', colors: [C.maple, C.orange, C.gold], n: 24, speed: [22, 34], sway: 34, tint: 'rgba(255,150,60,.055)' },
  }); void tone;
})(typeof self !== 'undefined' ? self : this);
