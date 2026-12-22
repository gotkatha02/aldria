// z02 ป่าเห็ดยักษ์: ใต้ร่มเห็ดสูงเท่าตึก มอสนุ่ม แสงลอดเป็นลำ สปอร์ลอย   ภาพอยู่ใน a1_kit a2_nature a3_homes a4_props a5_folk
(function (root) {
  const W = root.AldriaWorld, Z = W.Z02, { tone, ink, fade } = W;
  W.zone(2, { name: 'ป่าเห็ดยักษ์', fog: '#1d3a34', tint: 'rgba(255,236,170,.05)',
    lands: {
      grass: { fill: '#6fa058', dark: '#4c8258', light: '#97bd64', blade: '#a6cc70', tex: 'z02_moss', gap: 38 },
      sun: { fill: '#8fb85e', dark: '#6fa058', light: '#bcd47c', tex: 'z02_moss', thin: true, blade: '#c4de8a', feather: 60, edge: '#7fac5b' },
      deep: { fill: '#46806a', dark: '#2f5f5a', light: '#5f9a72', tex: 'z02_moss', blade: '#7fb98a', thin: true, feather: 60, edge: '#578f62' },
      litter: { fill: '#8f8450', dark: '#6f7048', light: '#aa9a5c', tex: 'z02_litter', gap: 34, feather: 46, edge: '#7f9054' },
      night: { fill: '#3f7a74', dark: '#27545e', light: '#559486', tex: 'z02_moss', blade: '#7cc4b0', gap: 38 }, nightlit: { fill: '#4f8f92', dark: '#3a7480', light: '#7fc0b8', tex: 'z02_moss', thin: true, blade: '#a8ead8', feather: 60, edge: '#47857f' },
      road: { fill: '#c9a878', dark: '#a98659', light: '#e2c896', edge: '#7d6a42', tex: 'dirt' }, trail: { fill: '#8f8a86', dark: '#6f7078', light: '#aca69c', edge: '#4a5560', tex: 'dirt' },
      plaza: { fill: '#d2c6aa', pave: 'z02_step', curb: '#bdb196', moss: '#74a058' }, wood: { fill: '#dcb67c', pave: 'z02_wood', curb: '#8a6248' }, throne: { fill: '#8a80b4', pave: 'z02_step', curb: '#6f6a9a', moss: '#3f7a74' },
      stairs: { fill: '#c9bda2' }, bridge: { fill: '#a8764a' }, rootbridge: { fill: '#7d5f4a' }, cliff: { fill: '#9a8062', moss: '#6fa058' }, rootcliff: { fill: '#7d6f74', moss: '#3f7a74' },
      water: { fill: '#58b3a6', deep: '#2f7f86', light: '#c2f0dc', lip: '#7a6244', shore: '#8fae6a', stone: '#a79f94', detail(p, x, y, r, q) { if (r < 0.12) p.ell(x, y, 15 + q * 7, 7 + q * 3, '#6fae5a', 2.6, '#2f5f3a').path(`M${x} ${y}l${15 + q * 6} -4l0 6z`, '#3f97a0', 0).ell(x - 4, y - 2, 6, 2, '#9ccf7a', 0); else if (r < 0.15) p.flower(x, y, 1.5, '#ffd9ea', '#ffe27a'); } },
      glow: { fill: '#46b6e0', deep: '#2b62a8', light: '#b4f4ff', foam: '#d6fbff', lip: '#5a5468', shore: '#58b8c4', stone: '#7a8494', fringe: '#7cc4b0', detail(p, x, y, r, q) { if (r < 0.2) { const c = q < 0.5 ? '#b48cff' : '#8fe8ff', w = 12 + q * 22; for (let i = 0; i < 4; i++) p.ell(x + (i % 2 ? 3 : -3), y + i * 7, w * (1 - i * 0.16), 2.3, fade(c, 0.6 - i * 0.1), 0); } else if (r < 0.34) p.path(`M${x} ${y - 6}l1.6 4.4l6 1.6l-6 1.6l-1.6 4.4l-1.6 -4.4l-6 -1.6l6 -1.6z`, '#eaffff', 0); else if (r < 0.4) p.ell(x, y, 13, 6, '#4f8fc0', 2.4, '#1f3f78').ell(x - 3, y - 1.6, 5, 1.8, '#9fdcff', 0); } },
      city: { fill: '#ddd6e2', pave: 'slab', curb: '#c4bccf' }, meadow: { fill: '#8cc05e', dark: '#6fa552', light: '#b4d874', tex: 'grass', blade: '#b8dc7c', feather: 90, edge: '#74a862' }, sand: { fill: '#e2bf82', dark: '#c99f62', light: '#f4dca4', tex: 'sand', feather: 80, edge: '#9a9468', gap: 60 },
      stone: '#a79f94' },
    sprites: {},
    sky: { clouds: 0, rays: 0.3, fall: 'z02_spore', colors: ['#d8ffe0', '#ffe6a8'], n: 22, speed: [9, -7], sway: 34 } }); void Z; void tone; void ink;
})(typeof self !== 'undefined' ? self : this);
