// ดัน 1 ไร่ร้างชายแดน: บ่ายแก่ๆ ที่ทุกอย่างง่วง หญ้าแห้งสีทอง ข้าวโพดสูงท่วมหัว โรงนาแดง
(function (root) {
  const A = root.AldriaMaps, { iso } = A;
  const G = { g1: '#c2b355', g2: '#b3a44b', g3: '#d3c56a', path: '#e0b777', pathL: '#a97b48', soil: '#9a6a45', soilD: '#7d5236', yard: '#d2a468' };
  const tuft = (p, x, y, s, c) => p.path(`M${x - 9 * s} ${y}Q${x - 8 * s} ${y - 8 * s} ${x - 12 * s} ${y - 14 * s}Q${x - 3 * s} ${y - 10 * s} ${x - 3 * s} ${y - 3 * s}Q${x - 2 * s} ${y - 14 * s} ${x + 1 * s} ${y - 19 * s}Q${x + 4 * s} ${y - 12 * s} ${x + 3 * s} ${y - 3 * s}Q${x + 6 * s} ${y - 11 * s} ${x + 13 * s} ${y - 12 * s}Q${x + 8 * s} ${y - 6 * s} ${x + 9 * s} ${y}Z`, c, 2.5, '#6f6a2c');
  function stalk(p, x, y, h, k) {      // ต้นข้าวโพด
    const lean = p.rr(-6, 6), g = k ? '#7d9a3c' : '#6a8a35', d = '#4d6a2a'; p.path(`M${x - 4} ${y}Q${x - 3 + lean / 2} ${y - h / 2} ${x + lean - 2} ${y - h}L${x + lean + 3} ${y - h}Q${x + 5 + lean / 2} ${y - h / 2} ${x + 4} ${y}Z`, g, 3);
    for (const [f, s] of [[0.28, 1], [0.42, -1], [0.6, 1], [0.76, -1]]) { const by = y - h * f, bx = x + lean * f, L = p.rr(22, 32) * s; p.path(`M${bx} ${by}Q${bx + L * 0.5} ${by - 24} ${bx + L} ${by - 6}Q${bx + L * 0.55} ${by - 12} ${bx} ${by + 9}Z`, s > 0 ? g : d, 3); }
    p.path(`M${x + 4 + lean * 0.5} ${y - h * 0.46}q12 -8 10 -28q-13 2 -14 22z`, '#f4c63d', 3); p.path(`M${x + lean} ${y - h + 2}q-9 -12 -5 -22q3 7 5 8q0 -10 4 -15q2 9 2 14q3 -4 7 -6q0 12 -8 21z`, '#e0b35a', 2.5);
  }
  const corn = { n: 6, sway: 1, box: [-72, -158, 72, 34], draw(p) { const P = [[-20, -8], [18, -12], [-2, 2], [24, 6], [-26, 8], [2, 14]]; P.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => stalk(p, x + p.rr(-5, 5), y, p.rr(92, 122), i % 2)); } };
  // รั้ว: m บิต 1 = ต่อไปทาง +u, 2 = +v, 4 = -u, 8 = -v
  const fence = { n: 3, box: [-60, -84, 60, 34], draw(p, m, n) {
    const W = '#c08a58', D = '#96653c', L = '#dcae7a', rail = (a, b, z) => { const s = [iso(a[0], a[1], z), iso(b[0], b[1], z), iso(b[0], b[1], z - 11), iso(a[0], a[1], z - 11)]; p.poly(s, a[1] === b[1] ? W : D, 3); p.seg([s[0], s[1]], 2, L); };
    for (const z of [50, 28]) { if (m & 8) rail([0, -0.5], [0, 0], z); if (m & 4) rail([-0.5, 0], [0, 0], z); }
    p.shadow(14, 7); p.box(-0.1, -0.1, 0.1, 0.1, 0, n === 2 ? 52 : 64, [L, W, D], 3.5); for (const z of [50, 28]) { if (m & 1) rail([0, 0], [0.5, 0], z - (n === 1 ? 2 : 0)); if (m & 2) rail([0, 0], [0, 0.5], z); } } };
  A.artSet(1, {
    name: 'ไร่ร้างชายแดน', under: '#6b7d33', fog: '#26220f', dark: 0, tint: 'rgba(255,186,92,.10)', shade: 'rgba(84,58,20,.30)',
    map: { floor: '#d8c987', low: '#7a5a34', wall: '#6d8439', liquid: '#5fa3b8' },
    floors: [
      { fill: G.g1, blotch: [G.g2, G.g3], detail(p, r, x, y) { if (r < 0.16) tuft(p, x, y + 6, 0.9, '#d9c95f'); else if (r < 0.2) { p.dot(x, y, 4.5, '#fff2c9', 2, '#8e8238').dot(x, y, 1.7, '#e8a23c', 0); } else if (r < 0.23) p.ell(x, y, 9, 6, '#b9ab93', 3, '#6d6047').ell(x - 2, y - 2, 4, 2, '#dccfb4', 0); } },
      { fill: G.soil, line: '#5b3a28', organic: true, under(p) { for (const v of [-0.33, 0, 0.33]) p.line3([[-0.5, v], [0.5, v]], 7, G.soilD).line3([[-0.5, v - 0.09], [0.5, v - 0.09]], 3, '#b5835a'); }, detail(p, r, x, y) { if (r < 0.07) p.path(`M${x - 13} ${y}q-3 -15 13 -16q16 1 13 16q-13 7 -26 0z`, '#ef8f2f', 3).path(`M${x} ${y - 15}q-7 9 0 18M${x} ${y - 15}q8 9 1 18`, null, 2, '#b45f1d').path(`M${x - 2} ${y - 15}l0 -7l6 -2l-1 9z`, '#6a8a35', 2.5); else if (r < 0.13) p.path(`M${x} ${y}q-10 -3 -13 -11q9 0 13 8q2 -9 11 -11q0 10 -11 14z`, '#8aa544', 2.5); } },
      { fill: G.path, line: G.pathL, organic: true, detail(p, r, x, y) { if (r < 0.1) p.ell(x, y, 7, 4, '#c79a5e', 0).ell(x + 12, y + 5, 4, 2.5, '#c79a5e', 0); else if (r < 0.14) p.ell(x, y, 8, 5.5, '#cbb596', 3, '#7f6443'); } },
      { fill: G.yard, line: G.pathL, organic: true, detail(p, r, x, y) { if (r < 0.2) p.path(`M${x - 12} ${y}l16 -5M${x - 4} ${y + 6}l15 -2M${x + 4} ${y - 8}l9 5`, null, 2.5, '#f1d58d'); } },
    ],
    liquid: { fill: '#5fa3b8', light: '#9ed4dc', lip: 13, lipC: '#8a6a3c' },
    sprites: {
      thick: corn, wall: corn, fence,
      secret: { n: 6, sway: 1, box: corn.box, draw(p) { corn.draw(p); p.path('M-24 0q24 -26 48 -2M-20 -34q22 14 42 -4', null, 5, '#f4c63d'); } },
      barn: { box: [-370, -420, 370, 190], draw(p) {
        const h = 3.35, H = 150, R = 292, red = '#c24a38', redD = '#9c3529', roof = '#6d4a52', roofL = '#8a626a'; p.ell(16, 8, 322, 160, 'rgba(60,30,20,.28)', 0);
        p.quad([-h, h, H], [h, h, H], [h, h, 0], [-h, h, 0], red); for (let i = 1; i < 14; i++) p.line3([[-h + i * h / 7, h, H], [-h + i * h / 7, h, 0]], 2, '#8d2f25');
        p.poly([iso(h, -h, H), iso(h, 0, R), iso(h, h, H), iso(h, h, 0), iso(h, -h, 0)], redD); for (let i = 1; i < 14; i++) { const v = -h + i * h / 7; p.line3([[h, v, H + (R - H) * (1 - Math.abs(v) / h)], [h, v, 0]], 2, '#7a261f'); }
        p.quad([h, -1.3, 0], [h, 1.3, 0], [h, 1.3, 118], [h, -1.3, 118], '#4a2a2a', 5).line3([[h, -1.3, 0], [h, 1.3, 118]], 8, '#f0dcc0').line3([[h, 1.3, 0], [h, -1.3, 118]], 8, '#f0dcc0').line3([[h, -1.3, 0], [h, -1.3, 118], [h, 1.3, 118], [h, 1.3, 0]], 8, '#f0dcc0'); p.quad([h, -0.6, 170], [h, 0.6, 170], [h, 0.6, 218], [h, -0.6, 218], '#3a2024', 5, '#f0dcc0');
        for (const u of [-2, 0.4]) { p.quad([u, h, 50], [u + 1.3, h, 50], [u + 1.3, h, 100], [u, h, 100], '#46292c', 6, '#f0dcc0').line3([[u + 0.65, h, 50], [u + 0.65, h, 100]], 4, '#f0dcc0'); }
        const o = 0.4; p.quad([-h - o, 0, R + 10], [h + o, 0, R + 10], [h + o, h + o, H - 14], [-h - o, h + o, H - 14], roof, 5); for (let i = 1; i < 8; i++) { const f = i / 8; p.line3([[-h - o, (h + o) * f, R + 10 - (R + 24 - H) * f], [h + o, (h + o) * f, R + 10 - (R + 24 - H) * f]], 2.5, '#4d3139'); } p.quad([-2.4, 1.2, 246], [-0.9, 1.2, 246], [-0.9, 2.3, 195], [-2.4, 2.3, 195], '#3d2630', 4);
        p.quad([-h - o, 0, R + 10], [h + o, 0, R + 10], [h + o, -0.5, R - 8], [-h - o, -0.5, R - 8], roofL, 4); p.poly([iso(h + o, -h - o, H - 14), iso(h + o, 0, R + 10), iso(h + o, h + o, H - 14), iso(h + o, h + o, H - 28), iso(h + o, 0, R - 8), iso(h + o, -h - o, H - 28)], '#f0dcc0', 4);
        const q = iso(0, 0, R + 10); p.seg([q, [q[0], q[1] - 44]], 5).path(`M${q[0] - 22} ${q[1] - 40}l34 0l0 -7l12 10l-12 10l0 -7l-34 0z`, '#e2b24a', 3); } },
      hay: { box: [-100, -100, 100, 60], n: 2, draw(p) { p.ell(6, 4, 88, 42, 'rgba(60,40,10,.28)', 0); const c = ['#f0cf74', '#dcb453', '#bf953c']; p.box(-0.85, -0.85, 0.85, 0.85, 0, 46, c); p.box(-0.6, -0.8, 0.7, 0.4, 46, 84, c); for (const v of [-0.4, 0.4]) p.line3([[-0.85, v, 46], [0.85, v, 46], [0.85, v, 0]], 4, '#a9502f'); for (let i = 0; i < 14; i++) { const q = iso(0.85, p.rr(-0.8, 0.8), p.rr(6, 40)); p.seg([q, [q[0] + p.rr(-9, 9), q[1] + p.rr(-3, 6)]], 2, '#a87f2f'); } } },
      scarecrow: { box: [-70, -170, 70, 30], draw(p) { p.shadow(26, 13); p.box(-0.07, -0.07, 0.07, 0.07, 0, 130, ['#a87446', '#8f5f38', '#744a2a']); p.path('M-56 -96L56 -92L56 -82L-56 -86Z', '#8f5f38', 3.5).path('M-46 -100Q-20 -112 0 -108Q22 -112 46 -98L40 -76L22 -80L26 -34L10 -42L0 -32L-10 -42L-24 -34L-20 -80L-42 -78Z', '#5b7f93', 4).path('M-12 -70l16 0l0 16l-16 0z', '#c9674a', 3); p.ell(0, -122, 19, 18, '#e8cf92', 4).path('M-9 -126l7 5M-2 -126l-7 5M4 -126l7 5M11 -126l-7 5', null, 2.5).path('M-8 -113q8 6 16 0', null, 3); p.path('M-38 -132Q0 -122 38 -134Q30 -142 18 -142Q16 -164 0 -160Q-16 -164 -18 -142Q-32 -140 -38 -132Z', '#a5683a', 4).path('M-18 -143Q0 -136 18 -143', null, 5, '#7a2d25'); } },
      prop_wall: { n: 4, box: [-46, -70, 46, 30], draw(p, m, n) { if (n === 0) { p.shadow(24, 12); p.path('M-19 -2L-23 -40Q0 -50 23 -40L19 -2Q0 8 -19 -2Z', '#a8713f', 4).ell(0, -41, 23, 9, '#5d3b22', 4).path('M-22 -28Q0 -18 22 -28M-20 -12Q0 -3 20 -12', null, 4, '#6d6a78'); } else if (n === 1) { p.shadow(26, 13); p.path('M-26 -2q-5 -30 26 -32q31 2 26 32q-26 14 -52 0z', '#f08e2e', 4).path('M0 -33q-15 18 0 38M0 -33q16 18 0 38', null, 3, '#b8601c').path('M-3 -32l-2 -13l9 -4l0 17z', '#6a8a35', 3).path('M-13 -17l8 0M5 -17l8 0', null, 3.5).ell(0, -5, 6, 5, '#5d2a18', 3); } else if (n === 2) { p.shadow(28, 14); p.at(0, -24, 1, q => { q.dot(0, 0, 25, '#b5804c', 4).dot(0, 0, 16, G.g1, 3); for (let i = 0; i < 4; i++) q.seg([[Math.cos(i * 0.785) * 20, Math.sin(i * 0.785) * 20], [-Math.cos(i * 0.785) * 20, -Math.sin(i * 0.785) * 20]], 4, '#8a5a30'); q.dot(0, 0, 6, '#8a5a30', 3); }); } else tuft(p, 0, 6, 1.9, '#d9c95f'); } },
      prop_floor: { n: 3, box: [-34, -40, 34, 24], draw(p, m, n) { if (n === 0) tuft(p, 0, 6, 1.4, '#d9c95f'); else if (n === 1) p.path('M-18 4Q-20 -9 -6 -11Q10 -14 17 -4Q20 6 6 9Q-10 11 -18 4Z', '#bbae98', 3.5).path('M-12 -2Q-4 -10 8 -8', null, 3, '#e2d6bf'); else p.path('M-20 2q18 -12 38 -4', null, 5, '#8a5a30').path('M-2 -5q4 -9 12 -11', null, 4, '#8a5a30'); } },
      prop_lamp: { n: 1, light: '#ffc45e', box: [-34, -120, 34, 26], draw(p) { p.shadow(14, 7); p.box(-0.06, -0.06, 0.06, 0.06, 0, 100, ['#a87446', '#8f5f38', '#744a2a'], 3.5); p.path('M0 -98L22 -98L22 -90', null, 4).path('M12 -88L32 -88L30 -60L14 -60Z', '#ffdc7c', 4).path('M10 -88Q22 -98 34 -88Z', '#6d5560', 3.5).path('M12 -60L32 -60', null, 5); } },
    },
  });
})(typeof self !== 'undefined' ? self : this);
