// z08 หุบผาเครื่องจักร: บ่ายแดดจัดในหุบผาแดง ไอน้ำพุ่ง ทองแดงเงา   ชิ้นภาพอยู่ใน a1_kit a2_nature a3_homes a4_marks a5_props a6_folk
(function (root) {
  const W = root.AldriaWorld, { S, C } = W.z08;
  W.zone(8, { name: 'หุบผาเครื่องจักร', fog: '#3f2630', tint: 'rgba(255,176,96,.07)',
    lands: {
      grass: { fill: '#dfb084', dark: '#cc9468', light: '#f0cda0', tex: 'z08_canyon', blade: '#a3ae7c', gap: 50 },
      sage: { fill: '#c3bb8c', dark: '#a5a877', light: '#dcd3a6', blade: '#8fa673', tex: 'grass', thin: true, fringe: '#9fae78', edge: '#cdb488' },
      red: { fill: '#cc8b60', dark: '#b8734c', light: '#dfa67a', tex: 'rocky', edge: '#c07c54', clean: true },
      soot: { fill: '#b59a8a', dark: '#96807a', light: '#cdb5a2', tex: 'dirt', edge: '#b08c78', clean: true },
      garden: { fill: '#9a7258', dark: '#825c48', light: '#b38a6c', tex: 'dirt', edge: '#7f8f5c', fringe: '#8fa673', clean: true },
      road: { fill: '#f0d6ac', dark: '#dcb988', light: '#fdebca', edge: '#b07c54', tex: 'dirt', fringe: '#a3ae7c' },
      plaza: { fill: '#e6d8c2', pave: 'z08_sett', curb: '#8fb0a2', alt: '#d3a684', fringe: '#a3ae7c' },
      slab: { fill: '#d9cfc4', pave: 'slab', curb: C.bra, fringe: null },
      plate: { fill: '#8fa09c', pave: 'z08_plate', curb: '#6d6a7c', fringe: null },
      stairs: { fill: '#d8c8b2' }, steel: { fill: '#8fa09c' }, bridge: { fill: '#b07c54' }, deck: { fill: '#a87a5c' }, dock: { fill: '#8fa09c', pave: 'z08_plate' },
      cliff: { fill: '#b5683f', vein: '#e3b487', moss: '#7fb09c', top: '#e4b88c', blade: '#a3ae7c' },
      water: { fill: '#5fb0a8', deep: '#2f7a82', light: '#bfeadb', lip: '#a8603e', shore: '#d8a878' },
      oil: { fill: '#5a4a70', deep: '#2f2740', light: '#8a78a8', lip: '#6a4a4a', shore: '#9a7a6c', foam: '#b8a0d0', bank: 16, fringe: null, detail(p, x, y, r, q) { if (r < 0.26) { const k = ['rgba(120,232,206,.42)', 'rgba(255,140,200,.4)', 'rgba(255,224,120,.4)', 'rgba(120,176,255,.42)'], a = r * 20; for (let i = 0; i < 4; i++) p.ell(x, y, 54 + q * 34 - i * 11, 18 + q * 11 - i * 3.6, null, 5, k[(i + Math.floor(a)) % 4], (r - 0.13) * 1.2); } } },
      stone: '#c98a62' },
    sprites: S,
    sky: { clouds: 0.12, wind: [18, 5], fall: ['ember', 'z08_steam', 'ember'], colors: ['#ffb45c', '#fff', '#ff8a4c'], n: 12, speed: [22, -16], sway: 20 } });
})(typeof self !== 'undefined' ? self : this);
