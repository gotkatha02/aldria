// z07 ทุ่งน้ำแข็งแสงเหนือ: หัวค่ำสีน้ำเงิน หิมะเงาฟ้า น้ำแข็งสะท้อนแสงเหนือเขียวม่วง ไฟหน้าต่างอุ่น   ภาพแยกอยู่ใน a1_land a2_nature a3_homes a4_marks a5_props a6_folk
(function (root) {
  const W = root.AldriaWorld, Z = W.z07;
  W.zone(7, { name: 'ทุ่งน้ำแข็งแสงเหนือ', fog: '#1d2c52', tint: 'rgba(52,96,214,.1)', dark: 0.2, darkC: '16,24,70', over: Z.over,
    lands: {
      grass: { fill: '#cfdff2', dark: '#9ab8dd', light: '#eef4fb', blade: '#d6e6f6', tex: 'z07_snow', gap: 56 },
      ice: { fill: '#a8dcf0', dark: '#78b9dd', light: '#d2f1fa', edge: '#eef6fd', tex: 'z07_ice', gap: 50, clean: true },
      deepice: { fill: '#86c4e4', dark: '#5798c8', light: '#b8e4f4', edge: '#e6f2fb', tex: 'z07_ice', gap: 50, clean: true },
      drift: { fill: '#dfeaf7', dark: '#b9cfe6', light: '#f6faff', edge: '#dce8f5', tex: 'z07_snow', gap: 40, thin: true, feather: 34 },
      isle: { fill: '#d6e4f4', dark: '#a6c1e2', light: '#f2f7fd', edge: '#ffffff', tex: 'z07_snow', gap: 44 },
      leaf: { fill: '#d9c3b4', dark: '#c08c72', light: '#f0e2d6', edge: '#e2d6d2', tex: 'z07_snow', thin: true, feather: 40 },
      dusk: { fill: '#a49fd0', dark: '#7a70b4', light: '#cfcaec', edge: '#c3c6e6', tex: 'z07_star', feather: 40, clean: true },
      road: { fill: '#b3c3dc', dark: '#90a6ca', light: '#d3dff0', edge: '#7f98c0', tex: 'z07_track', fringe: null },
      plaza: { fill: '#97a5c4', pave: 'cobble', curb: '#e4eef9', fringe: null }, wood: { fill: '#a8764c', pave: 'plank', curb: null, fringe: null }, stairs: { fill: '#b4c0d8' }, bridge: { fill: '#a26c42' }, deck: { fill: '#a26c42' },
      cliff: { fill: '#8795b8', moss: '#e6eff9', vein: '#a8e4f6', top: '#dfeaf7' }, water: { fill: '#5fa6d0', deep: '#2f6da4', light: '#c9eefa', lip: '#8ea4c4', shore: '#f0f6fd', foam: '#f4fcff', detail: Z.floe }, stone: '#a2aec8' },
    sprites: {},
    sky: { clouds: 0.1, wind: [12, 4], fall: 'snow', colors: ['#ffffff', '#eaf3ff', '#d6e6fb'], n: 60, speed: [14, 34], sway: 18, extra: Z.aurora } });
})(typeof self !== 'undefined' ? self : this);
