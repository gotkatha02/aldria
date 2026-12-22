// z04 ทะเลทรายนาฬิกาทราย: บ่ายแก่ แดดส้ม เงายาว ทรายเป็นลอน   ชิ้นภาพอยู่ในไฟล์ a1–a6_*.js (โหลดก่อนไฟล์นี้) ไฟล์นี้มีสี พื้น และท้องฟ้า
(function (root) {
  const W = root.AldriaWorld, S = W.z04, C = S.C;
  W.zone(4, { name: 'ทะเลทรายนาฬิกาทราย', fog: '#4a3024', tint: 'rgba(255,168,84,.09)', shade: 'rgba(80,40,60,.2)', map: { floor: '#efd59a', low: '#a8703c', wall: '#c98f4e', liquid: '#46b8c8' }, liquid: { fill: C.water, light: '#e6fbff', lip: 14, lipC: '#b98a5c' },
    lands: {
      grass: { fill: C.sand, dark: '#dcae66', light: '#f8e2a8', tex: 'z04_sand', blade: '#c9b262', gap: 46 },
      hot: { fill: '#e8b870', dark: '#cf9450', light: '#f6d796', tex: 'z04_sand', edge: '#e6c07a', feather: 60, thin: false },
      pale: { fill: '#f4dca4', dark: '#e6c380', light: '#fff0c8', tex: 'z04_sand', edge: '#f0d598', feather: 60 },
      earth: { fill: '#dfb479', dark: '#c99658', light: '#f2d5a0', tex: 'z04_earth', edge: '#e4be80', feather: 40 },
      crack: { fill: '#d9b48a', dark: '#c29468', light: '#ecd0a4', tex: 'z04_crack', edge: '#cfa070', feather: 26, clean: true, gap: 52 },
      oasis: { fill: '#a3bd5c', dark: '#7f9f48', light: '#c9d87c', tex: 'grass', blade: '#c4d874', edge: '#c9b868', fringe: '#b4cc66', feather: 34 },
      field: { fill: '#b98452', dark: '#9a6a3e', light: '#d8a870', edge: '#8a5f3a', tex: 'dirt', clean: true },
      meadow: { fill: '#b7cf6c', dark: '#93b556', light: '#d8e890', tex: 'grass', thin: true, blade: '#cbe080', edge: '#d0c878', fringe: '#c4dc7c', feather: 44 },
      moss: { fill: '#a8b06a', dark: '#8a9a56', light: '#c9cc8a', tex: 'moss', edge: '#ccb878', fringe: '#b4c474', feather: 44 },
      road: { fill: '#f2dcaa', dark: '#dcb878', light: '#fff0cc', edge: '#b98850', tex: 'dirt', fringe: '#cfb266' },
      plaza: { fill: '#e2bd88', pave: 'z04_bone', curb: '#e8cfa0', fringe: '#cfb266' },
      star: { fill: '#f6e2b8', pave: 'z04_star', curb: '#e8c45a', fringe: null },
      avenue: { fill: '#d6b88c', pave: 'z04_avenue', curb: '#d9bd92', fringe: '#cfb266' },
      stairs: { fill: '#e2c498' }, bridge: { fill: '#b07a48' }, deck: { fill: '#c08a56' },
      cliff: { fill: '#dba064', top: C.sand, blade: '#c9a24e', vein: '#f0c890' }, terrace: { fill: '#dcae78', top: '#dfb479', blade: '#b4c066', vein: '#3fa0a8' },
      water: { fill: C.water, deep: '#2a86a6', light: '#b8f2e8', lip: '#b98a5c', shore: '#e8d08c', fringe: '#8fb858', stone: '#dcb98a', bank: 18 },
      quick: { fill: '#d8a65c', deep: '#b87a3e', light: '#f2d698', lip: '#c08a4c', shore: '#e0b468', foam: '#fbe9bc', fringe: null, bank: 12 },
      sandfall: { fill: '#e0ac60', deep: '#a8683a', light: '#fbe4a8' }, stone: '#dcb98a' },
    sprites: S.sprites || {},
    sky: { clouds: 0, fall: ['dust', 'z04_drift', 'dust'], colors: ['#f3dca0', '#fff0c8'], n: 20, speed: [90, 10], sway: 10, top: 'rgba(255,150,70,.2)' } });
})(typeof self !== 'undefined' ? self : this);
