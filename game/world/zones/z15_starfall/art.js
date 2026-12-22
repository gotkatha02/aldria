// z15 ชายขอบดาวตก — ชุดภาพของโซน: สีพื้น ท้องฟ้า ดาวตก   ชิ้นภาพอยู่ใน a1_nature.js a2_town.js a3_folk.js (รวมกันใน Z.S)
(function (root) {
  const W = root.AldriaWorld, Z = W.z15, { h2, fade } = W, V1 = '#7d6cc4', ROAD = '#cfc0ea';
  // ดาวตกพาดฟ้า: คาบละราว 7 วินาที ตำแหน่งเดาไม่ได้แต่ได้ภาพเดิมทุกเครื่อง
  const meteor = (p, V, t) => { const { g } = p, w = V.x1 - V.x0, h = V.y1 - V.y0; for (let k = 0; k < 2; k++) { const T = 7.4 + k * 4.1, n = Math.floor(t / T + k * 0.5), f = (t / T + k * 0.5 - n) * T / 1.15; if (f > 1) continue; const x0 = V.x0 + w * (0.35 + h2(n, k, 77) * 0.75), y0 = V.y0 - 30 + h * h2(n, k, 78) * 0.35, L = 420 + h2(n, k, 79) * 260, x = x0 - L * 1.7 * f, y = y0 + L * 0.8 * f, a = Math.sin(Math.PI * Math.min(1, f * 1.05)), c = h2(n, k, 80) < 0.5 ? '#ffe9b0' : '#cfe8ff', q = g.createLinearGradient(x, y, x + 260, y - 122); q.addColorStop(0, fade('#ffffff', 0.95)); q.addColorStop(0.25, fade(c, 0.6)); q.addColorStop(1, fade(c, 0)); g.globalAlpha = a; g.fillStyle = q; g.beginPath(); g.moveTo(x - 4, y + 5); g.lineTo(x + 260, y - 122); g.lineTo(x - 1, y - 5); g.closePath(); g.fill(); p.glowdot(x, y, 26, c); Z.spark(p, x, y, 13, '#ffffff'); g.globalAlpha = 1; } };
  W.zone(15, { name: 'ชายขอบดาวตก', fog: '#130d38', tint: 'rgba(150,120,255,.05)', dark: 0.2, darkC: '20,10,60', sight: 1.5,
    liquid: { fill: '#2b1f6e', light: 'rgba(0,0,0,0)', lip: 14, lipC: '#5d4d9c' }, map: { floor: '#a596dd', low: '#5d4d9c', wall: '#7a6ac0', liquid: '#20164e' },
    lands: {
      grass: { fill: V1, dark: '#6352a6', light: '#a192e0', blade: '#b9a8f4', tex: 'z15_moss' },
      plate: { fill: V1, dark: '#6352a6', light: '#a192e0', blade: '#b9a8f4', tex: 'z15_plates', lit: 0.68 },      // แผ่นดินแตก ร่องทองเยอะ
      camp: { fill: '#8576c8', dark: '#6b5ab0', light: '#a99be6', blade: '#c3b4f8', tex: 'z15_plates', lit: 0.5, gx: 380, gy: 170 },      // พื้นแคมป์ แผ่นใหญ่ ร่องทองห่าง
      edge: { fill: '#6f62bc', dark: '#54469a', light: '#9a90e4', blade: '#a8b4ff', tex: 'z15_plates', lit: 0.58, gx: 340, gy: 150, crack: '#ffc4ee' },      // ปลายฟ้า ร่องชมพู
      moss: { fill: '#6f8fd0', dark: '#5670b8', light: '#a4c4f0', blade: '#b4e0ff', tex: 'z15_moss', fringe: '#a9d6ff', edge: '#6a7cc8', thin: true },
      rose: { fill: '#a678cc', dark: '#875ab0', light: '#d2a4ea', blade: '#f0bff4', tex: 'z15_moss', fringe: '#ecb8f4', edge: '#9068c0', thin: true },
      snow: { fill: '#e4ebfb', dark: '#bccbec', light: '#ffffff', blade: '#ffffff', tex: 'snow', edge: '#b4bfe6', fringe: '#f6faff', gap: 52, clean: true },
      cloud: { fill: '#cfe0fa', dark: '#a4bdea', light: '#ffffff', blade: '#ffffff', tex: 'snow', edge: '#9fb2e6', fringe: '#ffffff', gap: 60, clean: true },
      glow: { fill: '#d48ad2', dark: '#a866bc', light: '#ffcfe8', tex: 'z15_dust', edge: '#b070c8', feather: 40, fringe: null, thin: true },
      cloth: { fill: '#5149b4', tex: 'z15_cloth', over: Z.hem, edge: '#ffd97a', fringe: null },
      road: { fill: ROAD, dark: '#b9a7dc', light: '#ece2fc', edge: '#6d5cb0', tex: 'z15_dust', fringe: '#b9a8f4' },
      plaza: { fill: '#c2b5e6', pave: 'slab', curb: '#e6c98a' }, starmap: { fill: '#5a57b4', pave: 'z15_sky', curb: '#ffd97a', fringe: null }, deckwood: { fill: '#8f74b8' },
      light: Z.light, slabs: Z.slabs, stairs: { fill: '#c4b6ea' }, bridge: { fill: '#a893d8' }, cliff: { fill: '#5f4f9e', vein: '#ffd97a', top: V1, blade: '#b9a8f4' },
      water: { fill: '#7fc4ff', deep: '#4a6ed8', light: '#eafcff', lip: '#6a5aa8', shore: '#a9b8f4', bank: 14, foam: '#ffffff', detail(p, x, y, r, q) { if (r < 0.4) Z.spark(p, x, y, 4 + q * 6, '#ffffff'); } },
      space: Z.space, stone: '#a99bd6' },
    sprites: Z.S,
    sky: { fall: 'star', colors: ['#ffffff', '#ffe08a', '#ffffff', '#bfe0ff'], n: 22, speed: [-14, 10], sway: 14, extra: meteor } });
})(typeof self !== 'undefined' ? self : this);
