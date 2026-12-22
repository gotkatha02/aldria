// art.js — ชิ้นภาพที่ระบบโลกเปิดใช้เอง: ประตูที่ยังไม่เปิด คนชี้ทาง และของที่เติมให้เมืองหลวงชั่วคราว (เมืองเดิม) จนกว่าใบ 34 จะรวมเข้ามา
// ลงทะเบียนเป็นของกลาง (AldriaMaps.common) ทุกโซนจึงมีโดยไม่ต้องประกาศ   โหลดหลัง world/art/base.js
(function (root) {
  const A = root.AldriaMaps, W = root.AldriaWorld, { tone, ink, fade } = W, { iso } = A;
  const guard = o => W.folk(Object.assign({ skin: '#f0c49a', hair: '#7a4a34', style: 'short', wear: 'armor', c: '#4a63b0', c2: '#ffd766', legs: '#3f4468', hold: 'flag', scarf: '#ffd766' }, o));
  A.common({
    // ประตูที่ปลายทางยังไม่มี: วงแสงดับ มีแผงไม้ไขว้กับแม่กุญแจ
    warp_shut: { box: [-116, -112, 116, 62], draw(p) {
      const w = '#a8713f', l = ink(w, 0.62), G = '#ffd15a'; p.ell(0, 0, 92, 46, 'rgba(60,54,84,.2)', 0).ell(0, 0, 84, 42, null, 5, 'rgba(150,146,176,.75)').ell(0, 0, 66, 33, 'rgba(92,86,120,.22)', 3, 'rgba(150,146,176,.5)');
      for (const s of [-1, 1]) p.seg([[s * 62, 8], [s * 62, -66]], 18, l).seg([[s * 62, 8], [s * 62, -66]], 11, w).seg([[s * 62 - 3, 6], [s * 62 - 3, -64]], 3, tone(w, 0.4));
      for (const [a, b] of [[-58, -20], [-22, -56]]) p.path(`M-76 ${a}L78 ${b}L78 ${b + 15}L-76 ${a + 15}Z`, tone(w, 0.1), 5, l).seg([[-70, a + 4], [72, b + 4]], 2.6, tone(w, 0.42));
      p.path('M-9 -46Q-9 -62 0 -62Q9 -62 9 -46', null, 9, ink(G, 0.6)).path('M-9 -46Q-9 -62 0 -62Q9 -62 9 -46', null, 4.4, '#dfe4ee').path('M-16 -48L16 -48L14 -20Q0 -14 -14 -20Z', G, 5, ink(G, 0.6)).path('M-12 -45L-2 -45L-4 -21Q-10 -21 -11 -23Z', tone(G, 0.6), 0).dot(0, -36, 4, '#5a3a14', 0).path('M-2 -35l4 0l2 10l-8 0z', '#5a3a14', 0); } },
    way_guide: guard({}),
    // หีบที่เปิดแล้ว วางทับหีบปิดในแผ่นพื้น
    chest_open: { box: [-60, -96, 60, 36], draw(p) {
      const w = '#b0703a', l = ink(w, 0.62), G = '#ffd15a'; W.box3(p, -0.66, -0.46, 0.66, 0.46, 0, 27, w, 5); const T = [iso(-0.6, -0.4, 27), iso(0.6, -0.4, 27), iso(0.6, 0.4, 27), iso(-0.6, 0.4, 27)]; p.poly(T, '#3a2230', 4, l); for (const [x, y] of [[-14, -26], [4, -30], [18, -26], [-2, -22]]) p.ell(x, y, 7, 4.6, G, 2.6, ink(G, 0.6)).ell(x - 2, y - 1.4, 2.4, 1.4, tone(G, 0.7), 0);
      p.poly([iso(-0.66, -0.46, 28), iso(0.66, -0.46, 28), iso(0.66, -0.62, 70), iso(-0.66, -0.62, 70)], tone(w, 0.14), 5, l).poly([iso(0.66, -0.46, 28), iso(0.66, -0.62, 70), iso(0.66, -0.86, 66), iso(0.66, -0.7, 26)], tone(w, -0.2), 5, l); for (const u of [-0.45, 0.45]) p.line3([[u, 0.47, 2], [u, 0.47, 26]], 6, G).line3([[u, -0.45, 30], [u, -0.61, 68]], 6, G); } },
    // เมืองหลวงชั่วคราว: โรงแรม และคนประจำจุดที่เมืองเดิมไม่มี
    comet: W.SPRITES.comet, board: W.SPRITES.board, warp: W.SPRITES.warp,
    inn: W.home({ w: 6, d: 5, h: 188, wall: { kind: 'timber', c: '#f8ead0', beam: '#7a4a34' }, roof: { kind: 'gable', c: '#7a5ac8', h: 140, rows: 8 }, L: [['win', 0.25, 48, { box: ['#ff8fb0', '#ffffff'] }], ['win', 0.75, 48, { box: ['#ffd95a', '#ff8fb0'] }], ['win', 0.25, 124], ['win', 0.75, 124]], R: [['door', 0.5], ['lamp', 0.2, 96], ['lamp', 0.8, 96], ['win', 0.5, 130, { kind: 'round', w: 40, h: 40 }]], chimney: [0.4, -0.5] }),
    npc_inn: W.folk({ skin: '#f2c9a2', hair: '#b8a8b0', style: 'bun', wear: 'dress', c: '#a8568f', c2: '#fff1de', glasses: true, hold: 'lantern' }),
    npc_comet: W.folk({ skin: '#e8b894', hair: '#3f3460', style: 'bob', wear: 'coat', c: '#4a5fc0', c2: '#ffd766', hat: 'cap', hatC: '#4a5fc0', hold: 'flag' }),
    npc_board: W.folk({ skin: '#f6d2b0', hair: '#c98a4a', style: 'short', wear: 'apron', c: '#5a8a5f', c2: '#f3e3c2', glasses: true, hold: 'book' }),
  }); void fade;
})(typeof self !== 'undefined' ? self : this);
