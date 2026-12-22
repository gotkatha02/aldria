// z10 ทุ่งดอกไม้วิญญาณ: คืนม่วงที่ไม่น่ากลัว หญ้าน้ำเงินอมเทา ดอกกระดิ่งเรืองแสง ไฟงานวัดหลากสี
//   ชิ้นภาพอยู่ใน a_nature.js a_props.js a_rides.js a_town.js a_folk.js   ไฟล์นี้คือสีพื้นกับท้องฟ้า
(function (root) {
  const W = root.AldriaWorld, Z = root.AldriaZ10, { tone, ink, fade } = W;
  // ลานกลาง: แฉกสีสลับแผ่จากม้าหมุน วงแหวน และดาวรอบวง
  const star = (p, a, V) => { const { g } = p; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of a.P) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; } const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = (x1 - x0) / 2, k = (y1 - y0) / (x1 - x0), at = (r, t) => [cx + Math.cos(t) * r * R, cy + Math.sin(t) * r * R * k], C = a.star || ['#c8607e', '#ecd6cc', '#6f5cb4', '#ecd6cc'], N = 24;
    for (let i = 0; i < N; i++) { const t0 = i / N * 6.2832, t1 = (i + 1) / N * 6.2832, c = C[i % 4]; for (let j = 0; j < 5; j++) { const r0 = [0.3, 0.46, 0.6, 0.72, 0.83][j], r1 = [0.46, 0.6, 0.72, 0.83, 0.93][j], f = tone(j % 2 ? C[(i + 2) % 4] : c, W.h2(i, j, 5) * 0.12 - 0.09), P = []; for (let m = 0; m <= 3; m++) P.push(at(r1, t0 + (t1 - t0) * m / 3)); for (let m = 3; m >= 0; m--) P.push(at(r0, t0 + (t1 - t0) * m / 3)); if (P.some(q => q[0] > V[0] && q[0] < V[2] && q[1] > V[1] && q[1] < V[3])) p.poly(P, f, 2.4, fade(ink(f, 0.45), 0.55)).seg(P.slice(0, 4).map(q => [q[0], q[1] - 0]), 0.01, f); } }
    for (const [r, w, c] of [[0.3, 12, '#e8c070'], [0.93, 12, '#e8c070'], [0.6, 5, '#f0d8a0']]) { g.beginPath(); g.ellipse(cx, cy, R * r, R * r * k, 0, 0, 7); g.lineWidth = w + 5; g.strokeStyle = '#5a4478'; g.stroke(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); g.lineWidth = w * 0.3; g.strokeStyle = tone(c, 0.45); g.stroke(); } for (let i = 0; i < 12; i++) { const [x, y] = at(0.965, i / 12 * 6.2832 + 0.13); p.at(x, y, [1, 0.6], q => Z.star(q, 0, 0, 13, '#ffd98a', 2.6, '#6a4a5a')); } };
  // เศษกระดาษสี หางตั๋ว และดาวชอล์กบนถนน (ของแบน W.DECAL ไม่ลงบนถนน จึงโปรยเอง)
  const litter = (p, a, V) => W.sprinkle(V, 118, 62, 301, (x, y, r, q) => { p.r = root.AldriaMaps.mulberry32((r * 1e9) | 0); if (r < 0.34) W.DECAL.z10_confetti(p, x, y); else if (r < 0.44) W.DECAL.z10_ticket(p, x, y, q, r * 2); else if (r < 0.475) p.at(x, y, [1, 0.55], z => Z.star(z, 0, 0, 15, null, 3.4, 'rgba(255,246,214,.7)')); else if (r > 0.975) p.ell(x, y, 26, 11, 'rgba(255,154,224,.3)', 0).ell(x + 14, y + 5, 11, 5, 'rgba(255,154,224,.3)', 0); });
  // หิ่งห้อยแบบเดียวกับ FALL.firefly แต่แปะภาพสำเร็จ ไม่สร้างไล่สีใหม่ทุกเฟรม
  W.FALL.z10_firefly = (p, x, y, t, r, c) => { const a = Math.max(0, Math.sin(t * 1.6 + r * 40)); if (a < 0.05) return; p.g.globalAlpha = a; Z.stamp(p, 'fly' + c, [-17, -17, 17, 17], q => q.glowdot(0, 0, 16, c).dot(0, 0, 2.3, '#fffbe0', 0), x, y); p.g.globalAlpha = 1; };
  W.zone(10, { name: 'ทุ่งดอกไม้วิญญาณ', fog: '#2a2050', tint: 'rgba(120,80,220,.07)', dark: 0.42, darkC: '22,12,64', sight: 0.8,
    lands: {
      grass: { fill: '#54788f', dark: '#46608c', light: '#74a2aa', blade: '#8cc0c8', tex: 'z10_night' },
      glade: { fill: '#5f8a9a', dark: '#4c7090', light: '#86b8b8', tex: 'z10_night', thin: true, fringe: '#9cd0d0' },
      dusk: { fill: '#5f679c', dark: '#51548e', light: '#8088b8', tex: 'z10_night', thin: true, blade: '#a0a8dc', fringe: '#98a0d4' },
      blue: { fill: '#456a96', dark: '#3a5688', light: '#5c8cb4', tex: 'z10_bells', style: 'bell', bloom: ['#7ad8ff', '#a6e8ff', '#5cbcf0'], stem: '#2f5078', gap: 25, edge: '#5a86a4', clean: true, fringe: '#7ab4d0' },
      pink: { fill: '#665a98', dark: '#544a8c', light: '#8a78b4', tex: 'z10_bells', style: 'bell', bloom: ['#ff9ae0', '#ffc0ec', '#ee78c4'], stem: '#46407c', gap: 25, edge: '#6a6aa4', clean: true, fringe: '#a498d4' },
      mist: { fill: '#54609c', dark: '#464f8e', light: '#7480b8', tex: 'z10_bells', style: 'bell', bloom: ['#cdb4ff', '#f0e4ff', '#a894f4'], stem: '#3e4480', gap: 25, edge: '#6076a4', clean: true, fringe: '#8c9cd0' },
      frost: { fill: '#9fb4d8', dark: '#8298c4', light: '#d0e0f4', tex: 'snow', thin: true, edge: '#7c94bc', fringe: '#b8d4e8' },
      fern: { fill: '#4c8478', dark: '#3f706e', light: '#6ca68c', tex: 'grass', thin: true, blade: '#86c4a4', fringe: '#7cbc9c' },
      lawn: { fill: '#4f8288', dark: '#427080', light: '#6ca49e', tex: 'grass', thin: true, blade: '#8accc0', fringe: '#8accc0' },
      dirt: { fill: '#8078a4', dark: '#6c6496', light: '#a098bc', tex: 'dirt', edge: '#5c5488', clean: true },
      road: { fill: '#a498c4', dark: '#8c80b2', light: '#c6bcdc', edge: '#6a5e96', tex: 'dirt' },
      plaza: { fill: '#a294c6', pave: 'z10_moon', curb: '#c8b8d4' },
      street: { fill: '#a898c8', pave: 'z10_harl', tiles: ['#ab96c8', '#735fae', '#c98098'], curb: '#e0bc84', over: litter },
      round: { fill: '#b8a4c8', pave: 'tile', curb: '#dcc49c', over: (p, a, V) => { star(p, a, V); litter(p, a, V); } },
      stairs: { fill: '#b4a8cc' }, bridge: { fill: '#8c6c90' }, stone_bridge: { fill: '#a8a0c4' }, planks: { fill: '#94749a' }, cliff: { fill: '#7c74aa', moss: '#5a94a8' },
      water: { fill: '#4462ac', deep: '#2c3c88', light: '#7ea8e4', lip: '#6a6098', shore: '#6a88a4', foam: '#b8dcff', stone: '#9a92bc', detail: (...q) => Z.starWater(...q) },
      pond: { fill: '#3c559e', deep: '#26337a', light: '#6a90d4', lip: '#6a6098', shore: '#6a88a4', foam: '#9cc4f4', stone: '#9a92bc', detail: (...q) => Z.glowWater(...q) },
      stone: '#a49cc0' },
    map: { floor: '#8a90c0', low: '#5a4a80', wall: '#46528c', liquid: '#5c86dc' },
    sprites: Z.S, sky: { fall: 'z10_firefly', colors: ['#7ad8ff', '#ff9ae0', '#ffe08a'], n: 30, speed: [10, -8], sway: 40 } });
})(typeof self !== 'undefined' ? self : this);
