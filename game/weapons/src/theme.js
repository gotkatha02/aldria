// theme.js: ชุดเลเวล 98 (20 ทรง × 4 ธีม) ใช้ร่วมกันทั้งสามใบ
//   W.series(ชนิด, ชื่อหน้าคำว่าธีม, (p, c) => { ปั้นทรงหลักด้วยสี c.main c.light c.trim c.grip c.core }, { L: ปลายอยู่ที่ x เท่าไร, head: กลางหัวอยู่ที่ x, w: ครึ่งกว้างของหัว })
//   ได้ครบ 4 ชื่อ ธีมเลือกสีให้ แล้วแต่งทับ  ของที่แต่งเกาะตาม L head w จึงใช้กับชนิดไหนก็ได้
(function () {
  const W = globalThis.AldriaWeapons, q = W.parts, S = a => Math.sin(a * Math.PI / 180), C = a => Math.cos(a * Math.PI / 180);
  const T = W.theme = {
    // หลอดไฟราวไล่ดวง ลูกโป่ง ธงแดงขาว
    'งานวัดผี': { c: { main: '#d8404a', light: '#fff4e4', trim: '~#f0c04a', grip: '#fff4e4', core: '#f0c04a' }, add(p, o) {
      const { L, head: h, w } = o, on = p.k.time ? Math.floor(p.k.time * 4) : 0, B = ['!#ffe14a', '!#7ae8ff', '!#ff9ad8', '!#a8f07a']; if (!o.lite) q.rope(p, '#d8404a', -3, 3, 1.4);
      for (let i = 0; i < (o.lite ? 4 : 7); i++) { const x = h + (L - h - 2) * i / (o.lite ? 3.6 : 6.4), y = i % 2 ? 2.6 : -2.6; p.ball((i + on) % 3 ? B[i % 4] : '!#ffffff', x, y, 1.25); }
      for (const [y, c, l] of [[-1, '#5ac0e8', 10], [1, '#f4c23a', 8]]) { const s = p.w(1.6, 0.8, y); p.l('#fff4e4', [h - 3, y * w * 0.4, h, y * (w + 2.6)], 0.5); p.ball(c, h + 2 + s, y * (w + 3.4) + s * 0.4, 2.7, 2.3); p.d('!#ffffff', h + 3 + s, y * (w + 3.4) - 0.8, 0.6); }
      q.star(p.at(h, 0), '~#f0c04a', 3.6, 5, 0);
    } },
    // ปะการัง เพรียง หนวดหมึก ฟอง
    'ใต้สมุทร': { c: { main: '#3a8aa0', light: '#a8f0e0', trim: '~#c8a45a', grip: '#8a5f4a', core: '#f0e8f8' }, add(p, o) {
      const { L, head: h, w } = o; for (const s of [1, -1]) { q.tent(p.at(h - 2, s * w * 0.5), '#b86a9a', '#f4c8dc', s > 0 ? [0, 0, -2, 4, 2, 7 + p.w(2, 0.6), 5, 5] : [0, 0, 3, -4, -1, -7 - p.w(2, 0.6), -4, -5.4], 1.9); }
      const c = p.at(h + (L - h) * 0.42, 1.4, 48); for (const [a, l] of [[0, 6], [34, 4.6], [-32, 4.8]]) c.c('#f07a5a', 0, 0, C(a) * l, S(a) * l, 1.1, 0.9);
      for (const [t, y, r] of [[0.2, -2, 1.5], [0.34, -2.4, 1.1], [0.66, -1.6, 1.3]].slice(o.lite ? 2 : 0)) { const x = h + (L - h) * t; p.ball('#e8e0d0', x, y, r); p.d('!#33232d', x, y, r * 0.4); }
      for (let i = 0; i < (o.lite ? 1 : 3); i++) p.ball('!#d8fbff', h + 4 + p.lp(3, i / 3) * (L - h), (i - 1) * 4.6, 1.1);
    } },
    // หล่อด้วยขี้ผึ้ง มีไส้ติดไฟที่ปลาย หยดย้อย
    'เทียนไข': { c: { main: '#f2dfb8', light: '#fff8e4', trim: '#d8a45a', grip: '#c89048', core: '#ffc87a' }, add(p, o) {
      const { L, head: h, w } = o; for (const [t, s, l] of [[0.12, 1, 6], [0.3, -1, 5], [0.46, 1, 4.4], [0.62, -1, 4]].slice(o.lite ? 2 : 0)) { const x = h + (L - h) * t, d = p.lp(4, t) * 1.6; p.l('#f2dfb8', [x, s * 1.4, x - 1.4, s * (2.4 + l * 0.4), x - 2.4 - d, s * (1.8 + l * 0.7)], [1.5, 1, 1.6]); }
      q.flame(p.at(L - 1.4, 0), 2); for (const s of [1, -1]) { p.c('#f2dfb8', h - 1, s * w * 0.8, h + 3, s * w * 0.9, 1.7, 1.5); if (!o.lite) q.flame(p.at(h + 4, s * w * 0.9), 1.3); }
    } },
    // กระจกสีแตกเป็นเสี่ยง ลอยต่อกัน
    'กระจกแตก': { c: { main: '#7a6ad8', light: '#c8f0ff', trim: '~#4a4458', grip: '#4a4458', core: '#ff8ab0' }, add(p, o) {
      const { L, head: h, w } = o, G = ['#f06a8a', '#5ac8e8', '#ffd05a', '#8ae0a0', '#b08af0'], m = p.w(2, 0.7) + (p.st.lit || 0) * 0.3; const N = o.lite ? 5 : 8; for (let i = 0; i < N; i++) { const t = i / N, x = h - 3 + (L - h) * t, s = i % 2 ? 1 : -1, y = s * ((1 - t) * w * 0.62 + 2.4 + m * (0.4 + t)); q.shard(p.at(x, y, s * (18 + i * 21 % 40)), 6.4 - t * 2.4, 1.8, G[i % 5]); }
      for (const [t, a] of [[0.15, 50], [0.4, -44], [0.66, 40]].slice(o.lite ? 2 : 0)) p.at(h + (L - h) * t, 0, a).c('#33232d', -3, 0, 3, 0, 0.5, 0.3);
    } }
  };
  W.series = (kind, stem, draw, o) => { for (const n in T) W.art(kind, stem + n, p => { draw(p, T[n].c); p.q.n += 4; T[n].add(p, o); }); };
})();
