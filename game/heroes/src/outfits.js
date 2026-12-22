// outfits.js: ชุดธีมทั้งหมด ตัดด้วยเครื่องมือใน wear.js   ออกแบบเองทั้งหมด ไม่ใช้สัญลักษณ์ศาสนาหรือตราของเรื่องอื่น
// ชุดหนึ่ง = { name, theme, line คำโปรย, colors สี 12 ช่อง, tints ชุดสีเพิ่ม, hair ผมใต้หมวก (0 เห็นหมด 1 ใต้หมวก 2 ใต้ฮู้ด 3 ไม่เห็น), helmet/top/bottom ตัววาด, sew ผ้าที่จำลองจริง }
(function () {
  const H = globalThis.AldriaHeroes, { add, mul, unit, sub, cross, mm, mv, mix3, cols, rx, ry, rz, S: sin, C: cos } = H.V3, { outfit, arc } = H, [A, B, C, D, E, F, G, X, S, T, Q, L] = [...Array(12).keys()], SKIN = 100, HAIR = 102, WOOD = 113;
  // ผ้าที่ใช้บ่อย
  const cape = (w, q) => w.panel('cape', Object.assign({ n: 6, w: 3, w1: 4.7, seg: [8, 8, 8, 8, 8] }, q)), flap = (w, id, y, q) => { q = Object.assign({ n: 3, w: 3, seg: [5.8, 6], z: 1 }, q); const L = []; for (let i = 0; i < q.n; i++) { const o = i - (q.n - 1) / 2; L.push(w.put(id, q.seg.map(v => v * (q.cut ? q.cut(o) : 1)), { a: s => s.at(o * q.w, y * (6.2 - Math.abs(o) * 0.5), q.z, s.B), d: s => mv(s.B, [0, y * 0.22, -1]), t: s => mv(s.B, [y, 0, 0]), gap: 1.7, flut: o, stiff: 0.02 })); } for (let i = 0; i < q.n - 1; i++) w.tie(L[i], L[i + 1], q.w, q.w * 1.08, 0.5); };

  // ================= อัศวินเจ็ดบาป =================
  outfit('lion', {
    name: 'ราชสีห์ดาวตก', theme: 'sin', line: 'บาปหยิ่งผยอง เกราะขาวทองใต้แผงคอราชสีห์ ผ้าคลุมลายดาวตก', hair: 3,
    colors: { A: '#6d4bb0', B: '#4a3383', C: '#e8b64c', D: '#2e2452', E: '#f5ecd8', F: '#8a5636', G: '#c67f35', X: '#e9a548', S: '#e9e5ea', T: '#e3b04a', Q: '#9c8fb8', L: '#ffe6a0' },
    helmet(k) { k.hd(k => {
      let g = k.g(); arc(13, -150, 150, a => k.cone(G, k.h(sin(a) * 9, -4, 13 + cos(a) * 9), k.h(sin(a) * 19.5, -6.5, 13 + cos(a) * 18.5 - (Math.abs(a) > 100 ? 3 : 0)), 5, 1, { g }));
      g = k.g(); arc(11, -128, 128, a => k.cone(X, k.h(sin(a) * 9, 0, 14 + cos(a) * 9), k.h(sin(a) * 15.6, -1.6, 14 + cos(a) * 15.6), 4.2, 0.9, { g })); k.ell(G, k.h(0, -5, 14), [13, 11, 13.6], { ax: k.Hd }); k.cone(G, k.h(0, -13, 10), k.h(0, -17, -8, 0.8), 8, 2);
      k.ell(S, k.h(0, -1.6, 18.4), [12.4, 12.8, 12], { ax: k.Hd, clip: [2, 1.2, 14] }); k.ears(X, E, { round: 1, x: 9, y: -1, z: 25.4, w: 3.4 }); g = k.g(); k.ell(S, k.h(0, 9.6, 21.6), [5.4, 4.6, 4], { ax: k.Hd, g }); k.ell(D, k.h(0, 14, 22.4), [1.9, 1, 1.3], { ax: k.Hd }); for (const x of [1, -1]) k.ell(L, k.h(x * 6, 8.6, 25), [1.9, 1.2, 1], { ax: mm(k.Hd, ry(x * 18)) }); k.crown(T, undefined, { n: 5, r: [11.4, 11.2], z: 27, h: 5.4, w: 1.6 });
    }); },
    top(k) {
      k.shirt(D).plate(S, T).arms(a => k.cone(D, a.sj, a.el, 3.1 * a.t, 2.8 * a.t)); k.gaunt(S, T).glove(D).pauldron(S, T, { k: 1.22, n: 3 }); k.star(T, k.front(0, 16.4, 0.4), 4.4, null, { n: 8, in: 0.34 }); k.ell(L, k.front(0, 16.4, 1.3), [1.6, 0.9, 1.6], { ax: k.U }); k.cape(A, { pat: [8, C, 7.4, 0.62], trim: E, tr: 2.4 }); k.fur(E);
    },
    bottom(k) { k.pants(D).greaves(S, T, { thigh: 1 }); if (!k.sit) k.skirt(A, T).cloth('tab', E, { r: [2.4, 2.7], flat: 2.2, trim: T, tr: 1.3 }); k.belt(F, T, { bw: 2.6 }); },
    sew: { top(w) { cape(w, { n: 7, w: 2.9, w1: 5, seg: [8.6, 8.6, 8.6, 8.6, 8.4] }); }, bottom(w) { w.ring('skirt', { seg: [5.6, 6] }); flap(w, 'tab', 1, { n: 2, w: 2.6, seg: [7, 7.4], z: 1.8 }); } },
  });
  outfit('serpent', {
    name: 'อสรพิษเชิดหุ่น', theme: 'sin', line: 'บาปริษยา เกราะเกล็ดงูเขียว แม่เบี้ยแผ่เหนือไหล่ ห้อยหุ่นไม้ตัวจิ๋วข้างเอว', hair: 2,
    colors: { A: '#33865a', B: '#1c463f', C: '#8a4fb0', D: '#1d2b2b', E: '#efe3bd', F: '#6a4a34', G: '#5aa66a', X: '#c99b5b', S: '#4f9a78', T: '#d9b04c', Q: '#2f6b58', L: '#f7e06a' },
    helmet(k) { k.hd(k => {
      const n = k.hv([0, 1, 0]); let g = k.g(); k.cone(A, k.h(0, -8, 28), k.h(0, -9, 8), 10, 20, { g, flat: [n, 3.4], pat: [6, B, 6, 0.32] }); k.ell(A, k.h(0, -5.4, 15), [13.4, 11.4, 14.4], { ax: k.Hd, g, clip: [1, -13, 2], pat: [6, B, 6, 0.32] }); k.cone(E, k.h(0, -4.2, 26), k.h(0, -5, 9), 7, 16, { flat: [n, 4.6], pat: [1, X, 4.4, 0.16] }); for (const x of [1, -1]) { k.ell(C, k.h(x * 13.4, -1.6, 13), [3.6, 1, 4.2], { ax: k.Hd }); k.ell(L, k.h(x * 13.4, -0.8, 13), [1.7, 1, 2.2], { ax: k.Hd }); }
      g = k.g(); k.ell(A, k.h(0, -1, 19.6), [12.8, 13, 11.4], { ax: k.Hd, g, clip: [2, 1, 14], pat: [6, B, 5, 0.26] }); k.ell(A, k.h(0, 8.4, 23), [8.6, 8.4, 4.6], { ax: k.Hd, g }); for (const x of [1, -1]) { k.ell(L, k.h(x * 6.4, 10, 26.2), [2.3, 2.2, 2.4], { ax: k.Hd }); k.ell(D, k.h(x * 7, 12, 26.4), [0.6, 0.8, 1.7], { ax: k.Hd }); k.ell(D, k.h(x * 2, 16.4, 23.6), [0.7, 0.5, 0.6], { ax: k.Hd }); k.cone(E, k.h(x * 4.4, 14, 20.4), k.h(x * 4.2, 14.4, 14.6), 1.3, 0.3); }
    }); },
    top(k) {
      k.shirt(D).plate(A, T, { pat: [6, B, 4.6, 0.3] }); k.ell(E, k.u(0, 0.9 + (k.f ? 0.9 : 0), 15.4), [k.cw * 0.54, k.cd + 0.5, 9.6], { ax: k.U, clip: [1, 0, 9], pat: [1, X, 2.7, 0.18] }); k.sleeve(B).gaunt(A, T, { pat: [6, B, 3.8, 0.3] }).glove(D).pauldron(A, T, { k: 1.06, pat: [6, B, 4, 0.3] }).cloth('capeR', B, { r: [2.2, 2.6], pat: [5, C, 6.6, 0.56], trim: C, tr: 1.4 }).cloth('capeL', B, { r: [2.2, 2.6], pat: [5, C, 6.6, 0.56], trim: C, tr: 1.4 });
      k.arms(a => { if (a.sgn > 0) return; const g = k.g(), P = Array.from({ length: 9 }, (_, i) => add(a.up(10.4 - i * 1.5), mv(a.ax, [cos(i * 78 + 200) * 4.9, sin(i * 78 + 200) * 4.9, 0]))); P.push(add(a.pc, k.uv([-1.4, 4, 5.2])), add(a.pc, k.uv([-1.6, 8.4, 5.6]))); k.tube(G, P, arc(11, 0, 1, u => 0.5 + 1.5 * Math.min(1, u * 1.6)), { g, pat: [1, B, 2.6, 0.24] }); const h = P[10]; k.ell(G, h, [2.3, 3, 1.8], { ax: k.U, g }); for (const x of [1, -1]) k.ell(L, add(h, k.uv([x * 1.4, 0.8, 1.3])), 0.75); k.cone(C, add(h, k.uv([0, 2.8, -0.4])), add(h, k.uv([0, 5.4, -1.2])), 0.45, 0.25); });
    },
    bottom(k) { k.pants(D).greaves(A, T, { pat: [6, B, 4, 0.3] }); if (!k.sit) { k.skirt(B, C, { pat: [6, A, 6, 0.4] }); k.strand('thread', T, [0.4, 0.4], { end: (p, d) => { const x = cross(d, [0, 0, 1]), g = k.g(); k.ell(X, add(p, mul(d, 1.8)), 2.2, { g }); k.cone(C, add(p, mul(d, 4.4)), add(p, mul(d, 7)), 1.7, 2.1); for (const y of [1, -1]) { k.cone(X, add(p, add(mul(d, 4.6), [y * 2, 0, 0])), add(p, add(mul(d, 7.4), [y * 3.4, 0, 0])), 0.7, 0.7); k.cone(X, add(p, add(mul(d, 8.6), [y * 0.9, 0, 0])), add(p, add(mul(d, 11.4), [y * 1.2, 0, 0])), 0.8, 0.7); } } }); } k.belt(F, T, { bw: 2 }); },
    sew: { top(w) { for (const x of [1, -1]) w.panel(x > 0 ? 'capeR' : 'capeL', { x: x * 4.2, n: 4, w: 2.6, w1: 3.4, seg: [8, 8, 8, 8, 8], cut: i => [0.5, 0.9, 1.2, 1.3][x > 0 ? i : 3 - i] }); }, bottom(w) { w.ring('skirt', { seg: [5.8, 6] }); w.tail('thread', s => s.at(-7, 3.6, 2.6, s.T), () => [0, 0, -1], [2, 2]); } },
  });
  outfit('bull', {
    name: 'กระทิงลาวา', theme: 'sin', line: 'บาปโทสะ เขาใหญ่โค้งรับไฟ เกราะเหล็กดำแตกลายลาวา ชายผ้าลุกเป็นเปลว', hair: 1,
    colors: { A: '#9a3327', B: '#6e2320', C: '#f08a34', D: '#2c2529', E: '#ead9b8', F: '#4b3630', G: '#c9552d', X: '#3a3136', S: '#4c464e', T: '#c98b3e', Q: '#7d5a4a', L: '#ffb23e' },
    helmet(k) { k.hd(k => {
      k.ell(S, k.h(0, -2, 18.4), [13.2, 13.4, 13], { ax: k.Hd, clip: [2, 0.8, 20], pat: [15, L, 8, 0.36] }); k.ell(S, k.h(0, -4, 14), [13.4, 12.2, 14], { ax: k.Hd, clip: [1, -13, 0.4], pat: [15, L, 8, 0.36] }); k.ell(Q, k.h(0, -2, 18.4), [13.9, 14.1, 13.4], { ax: k.Hd, clip: [2, 0.2, 2.4] });
      const g = k.g(); k.ell(S, k.h(0, 9.4, 21.4), [6, 5.4, 4.4], { ax: k.Hd, g }); for (const x of [1, -1]) { k.ell(D, k.h(x * 2.2, 14.4, 21.6), [0.9, 0.7, 0.8], { ax: k.Hd }); k.ell(L, k.h(x * 6.2, 9.6, 25.2), [2.1, 1.3, 1], { ax: mm(k.Hd, ry(x * 24)) }); k.tube(E, [k.h(x * 11, -2, 23), k.h(x * 18.6, -2.4, 23.6), k.h(x * 24.4, 0, 28.6), k.h(x * 24.6, 2, 36), k.h(x * 21, 3, 41)], [4.4, 4.2, 3.4, 2.2, 0.5], { pat: [1, X, 5, 0.12] }); k.cone(T, k.h(x * 12.6, -2, 23), k.h(x * 14.8, -2.2, 23.2), 5, 4.9); } k.moon(T, k.h(0, 14.8, 19.4), 1.9, k.Hd, { from: 50, to: 310, w: 0.16 });
    }); },
    top(k) {
      k.shirt(D).plate(S, Q, { pat: [15, L, 7.6, 0.34] }).sleeve(D, { r: [3.4, 3, 2.7] }).gaunt(S, Q, { r: [3.7, 3], fin: E, pat: [15, L, 7, 0.32] }).glove(D).pauldron(S, Q, { k: 1.5, n: 2, spike: E, spikes: 2, pat: [15, L, 7, 0.34] }).cape(B, { pat: [12, C, 7, 0.5], hem: 1, tr: 1.6 });
      k.collar(S, { r: 5.6, h: 3.4, open: 74, w: 1.7 });
    },
    bottom(k) { k.pants(D).greaves(S, Q, { thigh: 1, spike: E, pat: [15, L, 7, 0.32] }).legs(l => k.foot(l, X, { toe: 'hoof', sole: null })); if (!k.sit) k.skirt(A, undefined, { pat: [12, C, 6, 0.45], hem: 1 }); k.belt(F, undefined, { w: 1.7 }).coin(L, T, k.t(0, 6.6, 3.2), 3.4, k.T); for (const x of [1, -1]) k.tube(E, [k.t(x * 3, 6.8, 4), k.t(x * 5.6, 6.4, 5), k.t(x * 5.8, 6.2, 7.4)], [0.9, 0.8, 0.25]); },
    sew: { top(w) { cape(w, { n: 6, w: 3, w1: 5 }); }, bottom(w) { w.ring('skirt', { seg: [5.6, 6] }); } },
  });
  outfit('bear', {
    name: 'หมีหลับใหล', theme: 'sin', line: 'บาปเกียจคร้าน ฮู้ดหมีตาปิดสนิท เสื้อนวมอุ่นๆ หมอนใบโปรดมัดติดหลัง', hair: 2,
    colors: { A: '#93663f', B: '#2f4f7c', C: '#f2cf66', D: '#3b2a24', E: '#f3e8d2', F: '#6e4a30', G: '#4c93b0', X: '#d9a878', S: '#b8c6d4', T: '#e2b650', Q: '#8899aa', L: '#fff0b0' },
    helmet(k) { k.hd(k => {
      k.hood(A, X, { tip: 0 }).ears(A, X, { round: 1, x: 10.4, y: -3, z: 25, w: 4.6 }); for (const x of [1, -1]) k.tube(D, arc(4, -62, 62, a => k.h(x * 6.2 + sin(a) * 2.4, 8.6 - Math.abs(x) * 0, 26.4 - cos(a) * 1.5)), [0.62, 0.62]); k.ell(E, k.h(0, 9.2, 25), [4.6, 3.4, 3.2], { ax: k.Hd }); k.ell(D, k.h(0, 12.2, 26.4), [1.9, 1, 1.3], { ax: k.Hd });
      const g = k.g(), w = 1; k.tube(B, [k.h(0, -5, 27), k.h(-2, -9, 34, 0.3), k.h(-7, -13, 37, 0.8), k.h(-13, -15, 33, 1.3), k.h(-16, -15.5, 26, 1.8)], [8.6, 6.2, 4.6, 3, 1.5], { g, pat: [19, C, 7, 0.66] }); k.ell(E, k.h(0, -5, 27.6), [9.8, 9.6, 3.6], { ax: mm(k.Hd, rx(-14)) }); k.ell(E, k.h(-16.4, -15.6, 23.6, 1.9), 3.4);
    }); },
    top(k) {
      k.shirt(G, { pat: [20, B, 5.4, 0.34] }).sleeve(G, { r: [4, 3.9, 3.6], pat: [20, B, 5.4, 0.34] }).cuff(E, { at: 7.4, w: 1.6, r: 3.9 }).glove(A); k.arms(a => { for (const x of [-1, 0, 1]) k.ell(A, add(a.al(12.4), mul(a.ax2.length ? [a.ax2[0], a.ax2[3], a.ax2[6]] : [1, 0, 0], x * 1.5)), 1.15 * a.t); }); k.mantle(B, E, { h: [12.4, 8.8, 10.2], z0: 1.2, pat: [19, C, 7.6, 0.66] }).fur(E, { n: 13, r: 2.5, open: 26 }); k.ell(T, k.front(0, 19.2, 2.2), [1.3, 0.8, 1.3], { ax: k.U });
      const p = k.u(0.4, -10.4, 10.6), ax = mm(k.U, ry(-14)), g = k.g(); k.box(E, p, [6.4, 1.2, 3.8], { ax, rnd: 2.6, g }); for (const x of [1, -1]) for (const z of [1, -1]) k.cone(C, add(p, mv(ax, [x * 8, 0, z * 5.4])), add(p, mv(ax, [x * 10.4, 0, z * 7.4])), 0.9, 1.5); k.moon(C, add(p, mv(ax, [0, -3.7, 0])), 2.8, mm(ax, rz(180)), { rot: 40 }); for (const x of [1, -1]) k.ring(F, arc(10, 0, 324, a => add(p, mv(ax, [x * 5, 4.1 * Math.sign(cos(a)) * Math.abs(cos(a)) ** 0.6, 6.5 * Math.sign(sin(a)) * Math.abs(sin(a)) ** 0.6]))), 1.15);
    },
    bottom(k) { k.baggy(E, [4.7, 4.6, 4, 12], { pat: [2, G, 4.2, 0.36] }).legs(l => { k.cone(E, l.on(12.6), l.on(13.6), 4.5, 4.6); k.foot(l, A, { toe: 'paw', w: 1.3, sole: F }); }); if (!k.sit) k.skirt(G, E, { pat: [20, B, 5.4, 0.34], tr: 1.9 }); k.belt(C, undefined, { w: 0.9 }).knot(C, { y: 6.6, z: 3, k: 0.4 }); },
    sew: { bottom(w) { w.ring('skirt', { seg: [4, 4.2], flare: 0.3 }); } },
  });
  outfit('toad', {
    name: 'คางคกทองคำ', theme: 'sin', line: 'บาปโลภ เกราะเหรียญทองทั้งตัว เสื้อคลุมเศรษฐี สะพายถุงเงินใบใหญ่', hair: 3,
    colors: { A: '#5f8a45', B: '#3f6233', C: '#a8323c', D: '#2b3326', E: '#ead9a6', F: '#7a5632', G: '#7e2430', X: '#b98c52', S: '#e2b444', T: '#eebf4a', Q: '#a97a2c', L: '#ffe48a' },
    helmet(k) { k.hd(k => {
      const g = k.g(); k.ell(A, k.h(0, -2, 19), [14.8, 14.6, 11.8], { ax: k.Hd, clip: [2, -0.4, 14], g, pat: [4, B, 6.6, 0.42] }); k.ell(A, k.h(0, -5, 13), [14, 12.4, 14], { ax: k.Hd, clip: [1, -14, 0.6], g }); k.ell(E, k.h(0, -2, 19), [15.2, 15, 12], { ax: k.Hd, clip: [2, -1.6, 0.8] });
      for (const x of [1, -1]) { k.ell(A, k.h(x * 8.8, 2, 29), [5.4, 5.2, 5.2], { ax: k.Hd, g }); k.ell(T, k.h(x * 9.4, 4.6, 30), [4, 3.8, 3.8], { ax: k.Hd }); k.ell(D, k.h(x * 9.8, 7.6, 30.2), [2.4, 1.2, 1], { ax: k.Hd }); } k.crown(T, L, { n: 5, r: [5.6, 5.4], z: 31.6, h: 4.6, w: 1.2 });
    }); },
    top(k) {
      k.shirt(S, { pat: [6, Q, 4.4, 0.34] }).sleeve(C, { r: [4.2, 4, 3.8] }).cuff(E, { at: 7, w: 2, r: 4 }).glove(A); k.arms(a => k.ell(L, add(a.ha, mul(a.d2, 1.6)), [2.1 * a.t, 2.1 * a.t, 0.9], { ax: a.ax2 })); k.vest(C, { gap: 3, out: 1.1 }).lapel(E, { x: 4.6, z: 10.4, w: 2.2 }).waist(C).cloth('coat', C, { r: [2.6, 3.2], flat: 1.9, trim: T, tr: 1.5 }).pauldron(C, T, { k: 1.05 });
      k.tube(T, [k.u(-3.8, 1.6, 23.4), k.front(-3, 19.4, 1.6), k.front(0, 16.6, 1.8), k.front(3, 19.4, 1.6), k.u(3.8, 1.6, 23.4)], [0.75, 0.75]).coin(L, T, k.front(0, 14.4, 1.9), 3.6); const p = k.u(-1.4, -12.4, 11.6), g = k.g(); k.ell(F, p, [7.4, 6, 7.2], { g }); k.cone(F, add(p, [0, 0, 5]), add(p, [0, 0, 10]), 3, 3.6, { g }); k.cone(T, add(p, [0, 0, 7]), add(p, [0, 0, 8]), 3.4); k.coin(L, T, add(p, k.uv([0.6, -5.6, -0.4])), 3.4, mm(k.U, rz(180)));
    },
    bottom(k) { k.baggy(G, [4.7, 5, 4, 9.6]).legs(l => { k.cone(T, l.on(9.8), l.on(10.8), 4.4, 4.3); k.cone(A, l.on(11), l.low(0.2), 3.2, 3); k.foot(l, A, { toe: 'paw', w: 1.28, len: 0.8, sole: B }); }); const g = k.g(); k.belt(F, undefined, { w: 1.9 }); arc(7, -96, 96, a => k.coin(L, T, k.t(sin(a) * 7.9 * k.sx, cos(a) * 6.6 * k.sy, 3), 1.9, mm(k.T, rz(-a)))); },
    sew: { top(w) { w.ring('coat', { from: 52, to: 308, n: 9, R: [7.6, 6.2], z: 3.4, fr: 'U', seg: [6.4, 6.6, 6.6], flare: 0.24, gap: 1.9 }); } },
  });
  outfit('boar', {
    name: 'หมูป่าเขมือบ', theme: 'sin', line: 'บาปตะกละ หมวกหมูป่าเขี้ยวโง้ง ผ้ากันเปื้อนตาหมากรุก เกราะพุงเป็นปากอ้า พร้อมส้อมยักษ์', hair: 1,
    colors: { A: '#b5703c', B: '#6b3a2a', C: '#d9592e', D: '#33231f', E: '#f4e6c8', F: '#7d5233', G: '#94623f', X: '#e6a08a', S: '#c9c4bd', T: '#dca745', Q: '#8d8079', L: '#ffd98a' },
    helmet(k) { k.hd(k => {
      const g = k.g(); k.ell(A, k.h(0, -2.2, 18.4), [13.4, 13.8, 13], { ax: k.Hd, clip: [2, 0.6, 20], g }); k.ell(A, k.h(0, -4.4, 14), [13.4, 12.4, 14], { ax: k.Hd, clip: [1, -14, 0.8], g }); k.cone(A, k.h(0, 5, 23), k.h(0, 14, 21.6), 7.4, 5, { g }); k.ell(X, k.h(0, 18.2, 21.6), [4.8, 1.8, 3.9], { ax: k.Hd }); k.ears(A, X, { x: 9.6, y: -2, z: 26, h: 7, w: 3.8, out: 4.6 });
      for (const x of [1, -1]) { k.ell(D, k.h(x * 1.8, 19.8, 21.6), [0.8, 0.6, 1.2], { ax: k.Hd }); k.tube(E, [k.h(x * 5.6, 12.6, 18), k.h(x * 10.4, 15, 18), k.h(x * 12, 15.4, 23), k.h(x * 10.6, 15, 27)], [2.1, 2, 1.5, 0.35]); k.ell(L, k.h(x * 6.6, 9.2, 26.8), [1.5, 1.2, 1.1], { ax: k.Hd }); k.cone(D, k.h(x * 3.8, 11, 28.2), k.h(x * 8.8, 8.4, 29.4), 0.7, 0.7); }
      const m = k.g(); arc(7, 40, -118, (a, i) => k.cone(i % 2 ? B : C, k.h(0, -2.4 + sin(a) * 12.4, 18 + cos(a) * 12.4), k.h(0, -2.4 + sin(a - 16) * (20 + (i % 2) * 1.6), 18 + cos(a - 16) * (20 + (i % 2) * 1.6), 0.3), 3.5, 0.5, { flat: [k.hv([1, 0, 0]), 1.5] }));
    }); },
    top(k) {
      k.shirt(E).plate(S, T, { z0: -9, z1: -0.4 }).arms(a => { k.cone(E, a.sj, a.up(8), 3.5 * a.t, 3.7 * a.t); k.cone(SKIN, a.up(8), a.al(3), 2.7 * a.t, 2.5 * a.t); }); k.bandage(E, X, { from: 3, r: [3, 2.7] }).glove(F).puff(B, { r: 4.9, at: 1.4 }); k.arms(a => { const g = k.g(); for (let i = 0; i < 5; i++) k.cone(B, add(a.pc, k.uv([a.sgn * 1.6, sin(i * 72) * 2.4, 1])), add(a.pc, k.uv([a.sgn * (4 + i % 2 * 1.4), sin(i * 72) * 6, 4.4 - i * 1.4])), 2.4, 0.5, { g }); });
      k.ell(C, k.front(0, 11, -0.5), [6.6 * k.sx, 1.7, 3.6], { ax: k.U }); k.ell(D, k.front(0, 11, -0.1), [5.6 * k.sx, 1.8, 2.7], { ax: k.U }); for (const x of [-3.8, -1.3, 1.3, 3.8]) { k.cone(E, k.front(x * k.sx, 13.4 - Math.abs(x) * 0.2, 1.2), k.front(x * k.sx, 11.4, 1.5), 1.15, 0.25); if (Math.abs(x) < 3) k.cone(E, k.front(x * 1.5, 8.8, 1.2), k.front(x * 1.5, 10.8, 1.5), 1.1, 0.25); }
      k.cone(C, k.u(0, 2.6, 22.6), k.front(0, 16, 1.6), 5.6, 2.2, { flat: [k.uv([0, 1, 0.25]), 2.4], pat: [3, E, 2.7, 0.5] }); k.ell(C, k.u(0, 0.6, 23.4), [5.8 * k.sx, 5.2, 2.2], { ax: k.U, pat: [3, E, 2.7, 0.5] }).knot(C, { y: -6.4, z: 21.4, k: 0.5 });
      const a = k.u(-7, -8.4, 6), b = k.u(6.8, -8.8, 27), d = unit(sub(b, a)), sd = unit(cross(d, k.uv([0, 1, 0]))), g = k.g(); k.cone(F, a, b, 1, 1); k.cone(S, add(b, mul(sd, -3)), add(b, mul(sd, 3)), 1, 1, { g }); for (const x of [-3, 0, 3]) k.cone(S, add(b, mul(sd, x)), add(add(b, mul(sd, x)), mul(d, 7)), 0.95, 0.45, { g });
    },
    bottom(k) { k.baggy(B, [4.8, 5, 4.2, 9]).boots(F, { top: 8.6, cuff: G, cw: 2.4, r: [3.6, 3.1] }); if (!k.sit) k.cloth('apron', E, { pat: [3, C, 4, 0.5], gap: 3.4, trim: E, r: [2.6, 2.9], flat: 1.8 }); k.belt(F, T, { w: 1.6, bw: 2.4 }); if (!k.sit) k.cone(X, k.b(-7.4, 3.4, 1), k.b(-8, 3.8, -5), 2, 2.4).cone(E, k.b(-8, 3.8, -5), k.b(-8.4, 4, -8.6), 0.9, 1.2); },
    sew: { bottom(w) { flap(w, 'apron', 1, { n: 5, w: 3.2, seg: [6, 6.4], z: 1.2 }); } },
  });
  outfit('fox', {
    name: 'จิ้งจอกเริงหมอก', theme: 'sin', line: 'บาปราคะ ผ้าไหมสีกุหลาบ หน้ากากจิ้งจอกเอียงข้าง สามหางฟูพลิ้วตามจังหวะก้าว', hair: 0,
    colors: { A: '#d8678f', B: '#8a2f55', C: '#c23a5e', D: '#40202f', E: '#f7ece2', F: '#7a4a42', G: '#f2b8c6', X: '#f0a9bd', S: '#efe4e6', T: '#e2b45a', Q: '#c08a9a', L: '#ffd6e2' },
    helmet(k) { k.hd(k => {
      k.ears(E, X, { x: 7.6, y: -1.6, z: 26.4, h: 9.6, w: 4.4, out: 2.8 }); const f = mm(k.Hd, mm(rz(-52), rx(8))), p = k.h(11.4, 4.4, 20.4), at = (x, y, z) => add(p, mul(mv(f, [x, y, z]), H.HEAD)), g = k.g(), n = mv(f, [0, 1, 0]); k.ell(E, p, [6.2, 2, 6], { ax: f, g }); k.cone(E, at(0, 0.6, -2), at(0, 3.4, -5), 3.4, 1.6, { g }); for (const x of [1, -1]) { k.cone(E, at(x * 3.8, 0, 4), at(x * 5.6, -0.4, 10.4), 2.5, 0.4, { g, flat: [n, 1.7] }); k.cone(C, at(x * 4, 0.8, 5), at(x * 5.2, 0.4, 8.6), 1.2, 0.3, { flat: [n, 1.7] }); k.cone(D, at(x * 1.6, 2, 0.4), at(x * 4.4, 1.4, 1.8), 0.6, 0.35); k.cone(C, at(x * 3, 2, -1.8), at(x * 5.4, 0.9, -1), 0.6, 0.3); } k.ell(D, at(0, 4.4, -5.2), 0.8); k.ell(C, at(0, 2.2, 3.2), [0.8, 0.5, 1.6], { ax: f });
      k.flower(X, T, k.h(-10.6, 3.4, 21.4), 5, mm(k.Hd, rz(62))); k.cone(T, k.h(-10.8, 2, 17.6), k.h(-11.4, 2, 12.4, 0.5), 0.7, 0.9);
    }); },
    top(k) {
      k.kimono(A, E, D, { pat: [11, G, 8, 0.6] }).wide(A, E, { pat: [11, G, 8, 0.6] }).glove(SKIN); k.heart(C, k.front(0, 14, 1.2), 4); k.ell(L, k.front(1.1, 15.2, 2.7), [0.9, 0.5, 0.7], { ax: k.U }); k.cape(G, { r: [1.8, 2.2], flat: 1.6, trim: null }); k.fur(E, { n: 13, r: 2.3, R: [9.6, 6.4], z: 20.8, open: 40 });
    },
    bottom(k) { k.pants(E).boots(B, { top: 3, cuff: T }); if (!k.sit) { k.cloth('petal', B, { r: [3.1, 3.6], flat: 2.6, ring: true, trim: E, tr: 1.3 }); k.skirt(X, null, { r: [3.2, 4.5], flat: 2.5, pat: [11, E, 7, 0.55] }); } k.strand('tail', (j, n) => j >= n - 1 ? E : X, [1.8, 3.8, 5.2, 5.6, 4.6, 0.7]); k.obi(C, T, { z: 4.4, w: 2.6 }); },
    sew: {
      top(w) { w.sleeves({ seg: [5.6, 6] }); w.panel('cape', { n: 4, w: 3, w1: 3.6, seg: [6, 6, 6, 6], y: -5, gv: 0.55, cut: i => [1.1, 0.9, 1, 1.15][i] }); },
      bottom(w) { w.ring('petal', { seg: [7.4, 7.6], flare: 0.2 }); w.ring('skirt', { n: 9, seg: [4.6, 4.8], flare: 0.34, wide: 1.3, k: 0.12 }); for (const x of [-1, 0, 1]) w.tail('tail', s => s.at(x * 2.6, -5.6, 0.6, s.B), s => mv(s.B, [x * 0.6, -1, 0.1]), [5, 5.6, 5.8, 5.8, 5.4], { gv: 0.1, stiff: 0.03, form: s => arc(6, 0, 1, u => s.at(x * (2.6 + 17 * u), -5.6 - 15 * u + 2 * u * u, 0.6 - 7 * u + (x ? 14 : 21) * u * u, s.B)), flut: x }); },
    },
  });

  // ================= นักเวท =================
  const stars = [8, C, 7.4, 0.58];
  outfit('starmage', {
    name: 'จอมเวทดาวตก', theme: 'mage', line: 'หมวกทรงสูงปลายพับ เสื้อคลุมท้องฟ้ากลางคืน ดาวเคราะห์ดวงน้อยโคจรรอบตัว', hair: 1,
    colors: { A: '#33448c', B: '#212c61', C: '#f0c75a', D: '#1a2148', E: '#f2ecdc', F: '#7a5238', G: '#8a78d0', X: '#e58a6a', S: '#c9d2e6', T: '#e6b84e', Q: '#8f9ac0', L: '#ffe9a6' },
    helmet(k) { k.hd(k => {
      const g = k.g(); k.brim(A, { r: [21.5, 20], z: 20.6, th: 1.8, pat: stars }); k.tube(A, [k.h(0, -2, 22), k.h(0, -3, 32), k.h(1, -6, 41, 0.4), k.h(4, -13, 48, 0.9), k.h(8, -21, 46, 1.6), k.h(9, -25, 39, 2)], [12.6, 9.2, 6, 4, 2.4, 0.7], { g, pat: stars }); k.ell(T, k.h(0, -2.2, 23.8), [13, 13, 9], { ax: k.Hd, clip: [2, -1.8, 1.7] }); k.moon(L, k.h(0, 11.6, 24.4), 4, k.Hd, { from: -120, to: 120, rot: 130, w: 0.4 }); k.star(L, k.h(9, -25, 35, 2), 4.4, k.Hd, { in: 0.46 });
    }); },
    top(k) {
      k.shirt(B).wide(A, T, { pat: stars }).glove(E).cape(A, { pat: stars, trim: T, tr: 1.5 }).mantle(B, T, { z0: 0.8 }).collar(B, { r: 5.2, h: 4.6, open: 62, w: 1.6 }); k.star(L, k.u(0, 8 + (k.f ? 0.8 : 0), 19.6), 3.2); for (let i = 0; i < 3; i++) k.ell(T, k.front(0, 13 - i * 2.8, 0.4), 0.85);
      for (let i = 0; i < 3; i++) { const a = i * 120 + k.time * 40, p = k.t(sin(a) * 21, cos(a) * 21, 14 + 3 * sin(a + 60) + i); k.ell([L, X, G][i], p, [2.1, 3, 2.6][i]); if (i === 1) k.ell(T, p, [5, 5, 0.7], { ax: rx(20) }); }
    },
    bottom(k) { k.pants(B).boots(F, { toe: 'point', cuff: T, top: 7 }); if (!k.sit) k.skirt(A, T, { pat: stars }); k.belt(F, T, { bw: 2 }).pouch(F, 5, 6.6, 2.4, 1).bottle(L, -6.2, 3.6, 0.6, 0.9); },
    sew: { top(w) { cape(w, { w1: 4.8 }); w.sleeves(); }, bottom(w) { w.ring('skirt', { n: 13, seg: [8.4, 8.6, 8.6], flare: 0.2 }); } },
  });
  outfit('witch', {
    name: 'แม่มดหม้อยา', theme: 'mage', line: 'หมวกปีกกว้างมีเห็ดขึ้น เข็มขัดขวดยาสี่สี ถุงเท้าลายทางกับรองเท้าปลายงอน', hair: 1,
    colors: { A: '#6a478f', B: '#452d63', C: '#ef8f3a', D: '#2c2138', E: '#f3e9d6', F: '#5f4030', G: '#7db04a', X: '#d2483f', S: '#cfd3da', T: '#e8b44a', Q: '#8f86a0', L: '#c8f06a' },
    helmet(k) { k.hd(k => {
      k.brim(A, { r: [23, 21.5], z: 20.4, th: 1.7 }); const g = k.g(); k.tube(A, [k.h(0, -2, 22), k.h(0.4, -3, 28), k.h(-1, -4, 33, 0.3), k.h(2, -5, 38, 0.5), k.h(-2, -8, 43, 0.8), k.h(-9, -11, 44, 1.2), k.h(-13.6, -12, 38, 1.7)], [12.4, 9.8, 8.6, 6, 4.4, 2.8, 1], { g }); k.ell(C, k.h(0, -2.2, 24), [12.9, 12.9, 9], { ax: k.Hd, clip: [2, -2, 1.9] }); k.box(T, k.h(0, 10.6, 24), [2.6, 0.7, 2.4], { ax: mm(k.Hd, rx(8)) }); k.box(C, k.h(0, 11.2, 24), [1.4, 0.6, 1.2], { ax: mm(k.Hd, rx(8)) });
      const p = k.h(-13.8, -12, 34.4, 1.8); for (const x of [-1, 0, 1]) k.ell(C, add(p, k.hv([x * 1.5, 0, 0])), [2.3, 2.7, 2.7], { ax: k.Hd }); k.cone(G, add(p, [0, 0, 1.8]), add(p, [0, 0, 3.2]), 0.7, 0.5);
      for (const [x, y, r] of [[13.6, 5, 3.4], [16.4, 0, 2.4], [10.2, 8.6, 2.2]]) { k.cone(E, k.h(x, y, 20.8), k.h(x * 1.02, y, 21.6 + r), r * 0.42, r * 0.38); k.ell(X, k.h(x * 1.02, y, 21.8 + r), [r, r, r * 0.8], { ax: k.Hd, clip: [2, -0.6, 9], pat: [4, E, r * 0.9, 0.5] }); }
    }); },
    top(k) {
      k.shirt(E).plate(A, B, { z1: 1.4 }); for (let i = 0; i < 3; i++) for (const x of [1, -1]) k.cone(T, k.front(x * 1.5, 14.6 - i * 2.4, 0.6), k.front(-x * 1.5, 13 - i * 2.4, 0.6), 0.45, 0.45); k.puff(G, { r: 4.9, at: 2.8 }).sleeve(A, { r: [3, 2.7, 2.5] }).cuff(C, { at: 7, w: 1.6, r: 3.1 }).glove(D); k.mantle(B, undefined, { h: [11.6, 7.9, 9.8], z0: 2.4, pat: [9, G, 5.4, 0.3], z: 15.4 }).collar(B, { r: 5, h: 5, open: 66, w: 1.7 }); k.ell(L, k.front(0, 20.6, 2.6), [1.7, 1, 1.9], { ax: k.U }).cape(B, { trim: null, r: [2.2, 3.2] });
      k.sash(F, 1, { r: 1.3, o: 1.1 }); for (const [x, z, c] of [[2.4, 17.6, L], [-0.8, 14.2, X], [-3.4, 11, G]]) { const p = k.front(x * k.sx, z, 2.4); k.ell(c, p, [1.4, 1.2, 1.6], { ax: k.U }); k.cone(WOOD, add(p, k.uv([0, 0, 1.3])), add(p, k.uv([0, 0, 2.5])), 0.65, 0.65); }
    },
    bottom(k) { k.pants(E, [4, 3.1, 2.7], { pat: [1, G, 4, 0.5] }).boots(D, { toe: 'point', cuff: A, top: 9.6, r: [3.3, 2.8], heel: 1 }); if (!k.sit) k.cloth('petti', E, { r: [3, 3.5], flat: 2.6, ring: true, trim: null }).skirt(A, undefined, { pat: [9, C, 5.6, 0.36], hem: 1 }); k.belt(F, T, { bw: 2.4 }).bottle(X, 6.6, 3.8, 0.4, 1).bottle(L, -6.8, 3.2, 0.2, 1.15).pouch(F, F, -3.4, -6.8, 1.8, 1.2); },
    sew: { top(w) { cape(w, { n: 6, w1: 4.6, seg: [7.6, 7.6, 7.6, 7.6, 7.6], cut: i => [1.2, 0.5, 1.1, 0.7, 1.3, 0.6][i] }); }, bottom(w) { w.ring('petti', { seg: [7.6, 7.8], flare: 0.24 }); w.ring('skirt', { seg: [5.6, 6], flare: 0.36 }); } },
  });
  outfit('frost', {
    name: 'จ้าวเหมันต์คริสตัล', theme: 'mage', line: 'มงกุฎผลึกน้ำแข็ง ปีกคริสตัลลอยหลังไหล่ ผ้าคลุมหิมะชายฟันปลาขอบขนฟู', hair: 0,
    colors: { A: '#bfe0f2', B: '#6fa6cf', C: '#4a7fb5', D: '#35557f', E: '#f7fafc', F: '#6d84a6', G: '#a6b8e8', X: '#8fd0ea', S: '#d3ecf7', T: '#b9c9dc', Q: '#7fbfe0', L: '#e2fbff' },
    helmet(k) { k.hd(k => {
      k.crown(T, L, { n: 5, r: [12.6, 12.4], z: 21.6, h: 4, w: 1.3 }); const n = k.hv([0, 1, 0]); arc(7, -78, 78, (a, i) => { const l = [8, 12, 15, 20, 15, 12, 8][i]; k.cone(i % 2 ? Q : S, k.h(sin(a) * 9.4, -7.4, 19 + cos(a) * 8), k.h(sin(a) * (9.4 + l), -9, 19 + cos(a) * (8 + l)), i === 3 ? 3.4 : 2.9, 0.4, { flat: [n, 1.5] }); });
    }); },
    top(k) {
      const n = k.uv([0, 1, 0]); k.kimono(A, E, B).wide(A, E, { pat: [8, E, 5.4, 0.5] }).glove(D).pauldron(S, Q, { k: 1.05 }); k.arms(a => { [[2.4, 4, 5], [3.6, 0, 7.4], [2.4, -4, 5.6]].forEach(([x, y, l], i) => k.cone(i === 1 ? S : Q, add(a.pc, k.uv([a.sgn * x * 0.5, y * 0.5, 1.6])), add(a.pc, k.uv([a.sgn * (x + l * 0.6), y, 2.4 + l])), 2, 0.35)); });
      k.cape(X, { pat: [9, E, 7, 0.4], hem: 1, tr: 2.4 }); k.fur(E, { n: 15, r: 3.1, R: [9.2, 6.6], open: 24 }); k.ell(L, k.front(0, 18.6, 1.4), [1.9, 1.1, 2.6], { ax: k.U }).ell(T, k.front(0, 18.6, 0.8), [2.7, 1, 3.4], { ax: k.U });
      for (const x of [1, -1]) for (let i = 0; i < 3; i++) { const b = 1.4 * Math.sin(k.time * 1.7 + i * 0.9 + x), p = k.u(x * (12 + i * 3.6), -10.4 - i * 0.6, 24 - i * 6.4 + b), q = k.u(x * (25 - i * 3.4), -13, 33.4 - i * 12 + b * 1.6), g = k.g(); k.cone([S, Q, S][i], mix3(p, q, 0.38), q, 2.5 - i * 0.3, 0.35, { g, flat: [n, 1.7] }); k.cone([S, Q, S][i], mix3(p, q, 0.38), p, 2.5 - i * 0.3, 0.4, { g, flat: [n, 1.7] }); }
    },
    bottom(k) { k.pants(D).boots(C, { top: 4, cuff: E, cw: 2 }); if (!k.sit) { k.skirt(A, undefined, { pat: [9, C, 6, 0.42], hem: 1 }).cloth('tab', E, { r: [2.4, 2.8], flat: 2, trim: B, tr: 1.4, pat: [8, X, 5.4, 0.6] }); } k.belt(T, L, { w: 1.1, bw: 1.6 }); },
    sew: { top(w) { cape(w, { n: 7, w: 2.9, w1: 5.2, seg: [8.6, 8.6, 8.6, 8.6, 8.4] }); w.sleeves({ seg: [5.4, 6] }); }, bottom(w) { w.ring('skirt', { n: 13, seg: [8.4, 8.6, 8.8], flare: 0.2 }); flap(w, 'tab', 1, { n: 2, w: 2.6, seg: [7.6, 7.8, 5], z: 1.8 }); } },
  });
  outfit('phoenix', {
    name: 'เวทนกไฟอมตะ', theme: 'mage', line: 'เสื้อคลุมขนนกสามชั้น แขนเสื้อเป็นปีก หางขนนกยาวห้าเส้นปลายเรืองแสง', hair: 0,
    colors: { A: '#c8402f', B: '#8d2730', C: '#f08c32', D: '#4a1f28', E: '#fbe9c6', F: '#7a4030', G: '#e2622e', X: '#f7c04a', S: '#f0cf86', T: '#eab244', Q: '#d9793a', L: '#ffe07a' },
    helmet(k) { k.hd(k => {
      k.crown(T, L, { n: 3, r: [12.6, 12.4], z: 21.4, h: 4.4, w: 1.6 }); const n = k.hv([0, 1, 0]), g = [[0, 24, X], [-26, 20, C], [26, 20, C], [-50, 15, A], [50, 15, A]]; for (const [a, l, c] of g) { const p = k.h(sin(a) * 7, -8, 24 + cos(a) * 5), q = k.h(sin(a) * (7 + l), -13 - l * 0.24, 24 + cos(a) * (5 + l), 0.7); k.leaf(c, p, q, 3.1, n, { mid: 0.6 }); k.ell(L, mix3(p, q, 0.68), [1.2, 1, 1.7], { ax: mm(k.Hd, ry(a)) }); } for (const x of [1, -1]) k.leaf(C, k.h(x * 11.4, 0, 17), k.h(x * 15.6, -6, 5, 0.8), 2, k.hv([x, 0.4, 0]));
    }); },
    top(k) {
      const n = k.uv([0, 1, 0.3]); k.kimono(A, T, E).wide(A, undefined, { pat: [16, G, 5, 0.4], hem: [12, X, 5.4, 0.5] }).glove(B); k.arms(a => { for (let i = 0; i < 3; i++) k.leaf([C, X, G][i], a.al(1 + i * 2.6), add(a.al(-2 + i * 2.4), add(k.uv([a.sgn * 3.4, -5.4, 0]), [0, 0, -2 + i])), 1.7, a.n); });
      for (let i = 0; i < 5; i++) k.strand('plume' + i, (j, m) => j >= m - 2 ? X : j > 1 ? C : A, [2.2, 3.2, 3.7, 4, 4.3, 1], { flat: 1.9, soft: 1 }).on('plume' + i, 0, 4, (p, f) => { k.ell(A, add(p, mv(f, [0, 0.6, 0])), [2.7, 1.8, 3], { ax: f }); k.ell(L, add(p, mv(f, [0, 1.4, 0])), [1.5, 1.5, 1.8], { ax: f }); });
      const row = (c, m, r, l, z, R) => { const g = k.g(); arc(m, 0, 360 - 360 / m, a => { const d = [sin(a), cos(a)]; k.leaf(c, k.u(d[0] * R[0] * k.sx, d[1] * R[1], z), k.u(d[0] * (R[0] + l * 0.62) * k.sx, d[1] * (R[1] + l * 0.5), z - l * 0.82), r, k.uv([d[0], d[1], 0.6]), { g, flat: 1.8 }); }); }; row(B, 12, 3, 11, 20.6, [6.6, 5]); row(G, 11, 2.8, 8.6, 22, [6, 4.6]); row(X, 10, 2.5, 5.6, 23.2, [5.2, 4]);
      k.coin(L, T, k.u(0, 8.6 + (k.f ? 0.8 : 0), 20), 2.7);
    },
    bottom(k) { k.pants(D).boots(T, { top: 6, r: [3.3, 2.8], pat: [16, Q, 3.8, 0.3], cuff: X, sole: B }); if (!k.sit) k.skirt(A, undefined, { pat: [12, X, 6, 0.42], hem: 1 }); k.belt(T, L, { w: 1.3 }); },
    sew: { top(w) { w.sleeves({ seg: [6, 6.6] }); for (let i = 0; i < 5; i++) w.tail('plume' + i, s => s.at((i - 2) * 2.2, -5.4, 20, s.U), s => mv(s.U, [(i - 2) * 0.2, -0.5, -0.9]), [8.2, 8.4, 8.4, 8.4 - (i % 2) * 2, 7 - (i % 2) * 2], { gv: 0.7, dr: 1.2, back: true, gap: 1.6 + (i % 2) * 2.4, flut: i, t: s => mv(s.U, [1, 0, 0]) }); }, bottom(w) { w.ring('skirt', { n: 12, seg: [7.4, 7.6, 7.6], flare: 0.22 }); } },
  });
  outfit('grave', {
    name: 'จ้าวสุสานกระดูก', theme: 'mage', line: 'ฮู้ดลึกสวมมงกุฎกระดูก ไหล่กะโหลกยิ้ม ชายผ้าขาดวิ่น ตะเกียงวิญญาณสีเขียว', hair: 2,
    colors: { A: '#46555c', B: '#2e3a42', C: '#7fae8e', D: '#20282e', E: '#ece3cb', F: '#5a4a40', G: '#5f7078', X: '#c9bfa2', S: '#aab4b8', T: '#8fa58c', Q: '#6b7a7d', L: '#96ffcb' },
    helmet(k) { k.hd(k => {
      k.hood(A, B, { tip: 1.4, deep: 1.6 }); const n = k.hv([0, 1, 0]); arc(5, -56, 56, (a, i) => k.tube(E, [k.h(sin(a) * 11, 2, 15.4 + cos(a) * 12), k.h(sin(a) * 16, 0, 16.4 + cos(a) * 18), k.h(sin(a) * (17.4 + (i === 2 ? 0 : 1)), 2, 17 + cos(a) * (22.6 + (i === 2 ? 4 : 0)))], [2.2, 1.5, 0.4])); k.skull(E, D, k.h(0, 8.4, 28.6), 4.4, k.Hd); for (const x of [1, -1]) k.ell(L, k.h(x * 1.7, 12, 28.4), [0.8, 0.5, 0.8], { ax: k.Hd });
    }); },
    top(k) {
      k.shirt(D); const g = k.g(); for (let i = 0; i < 4; i++) { const z = 19.4 - i * 2.9, w = (5.6 - i * 0.35) * k.sx; for (const x of [1, -1]) k.tube(E, [k.front(x * 0.5, z, 0.7), k.front(x * w * 0.6, z - 0.4, 0.8), k.front(x * w, z + 0.9, 0.6)], [1.05, 0.95, 0.5], { g }); } k.tube(E, [k.front(0, 20.4, 0.9), k.front(0, 10, 0.9)], [1.2, 0.9], { g });
      k.wide(A, null === 0 ? E : undefined, { r: [3.6, 4.4] }).glove(E); k.arms(a => { for (const x of [-1, 0, 1]) k.cone(E, add(a.ha, mul(a.d2, 1.6)), add(a.ha, add(mul(a.d2, 4.2), mul([a.ax2[0], a.ax2[3], a.ax2[6]], x * 1.7))), 0.8, 0.5); k.skull(E, D, add(a.pc, k.uv([a.sgn * 1.2, 0.8, 1])), 4.7 * a.t, mm(k.U, rz(-a.sgn * 34))); }); k.cape(A, { trim: null, r: [2.2, 3.2] }).mantle(B, undefined, { h: [11, 7.8, 10], z0: 3.4 }).collar(B, { r: 5.6, h: 3.6, open: 60 });
    },
    bottom(k) { k.pants(D).boots(D, { top: 4 }).legs(l => { k.cone(E, add(l.on(5), mul(l.y, 2.2)), add(l.low(1.6), mul(l.y, 1.9)), 1.3, 1); k.ell(E, add(l.kn, mul(l.y, 2.4)), [2.3, 1.5, 2.2], { ax: l.knee }); }); if (!k.sit) k.cloth('rag', B, { r: [3, 3.4], flat: 2.2, ring: true, trim: null }).skirt(A, null, { r: [3.1, 4.4] }); k.belt(F, undefined, { w: 1.2 }); arc(5, -64, 64, a => k.cone(E, k.t(sin(a) * 7.8 * k.sx - 1.1, cos(a) * 6.6, 3.2), k.t(sin(a) * 7.8 * k.sx + 1.1, cos(a) * 6.6, 3.2), 0.95)); k.strand('lamp', Q, [0.45, 0.45], { end: (p, d) => { const at = l => add(p, mul(d, l)); k.cone(Q, at(0.4), at(1.4), 1.1, 2.4); k.ell(L, at(4.4), [2.5, 2.5, 2.9]); for (let i = 0; i < 4; i++) { const o = [cos(i * 90 + 45) * 2.7, sin(i * 90 + 45) * 2.7, 0]; k.cone(Q, add(at(1.8), o), add(at(7), o), 0.45); } k.cone(Q, at(7), at(7.6), 3, 2.6, { flat: [[0, 0, 1], 2] }); } }); },
    sew: { top(w) { cape(w, { n: 7, w: 2.7, w1: 4.6, cut: i => [1.2, 0.4, 1.1, 0.6, 1.3, 0.3, 1][i] }); w.sleeves({ seg: [5.4, 6.4] }); }, bottom(w) { const c = i => [1, 0.8, 1.1, 0.72, 1.02, 0.86, 1.14, 0.76, 1, 0.84, 1.08, 0.7][i]; w.ring('rag', { n: 12, seg: [8, 8.4, 8.4], flare: 0.16, cut: i => c((i + 5) % 12) }); w.ring('skirt', { n: 12, seg: [6.8, 7, 7], flare: 0.24, cut: c }); w.tail('lamp', s => s.at(7.6 * s.sx, 3.4, 3, s.T), () => [0, 0, -1], [3, 3]); } },
  });
  outfit('grove', {
    name: 'ผู้พิทักษ์พงไพร', theme: 'mage', line: 'เขากวางผลิใบ ผ้าคลุมใบไม้เปลี่ยนสี อกเปลือกไม้มีเห็ดขึ้น เดินผ่านแล้วป่าทักทาย', hair: 0,
    colors: { A: '#6f9446', B: '#486b38', C: '#d98a3a', D: '#33402a', E: '#f0e6c8', F: '#80593a', G: '#9db857', X: '#c9563a', S: '#b9a57c', T: '#d9b25a', Q: '#8f7a55', L: '#e6f79a' },
    helmet(k) { k.hd(k => {
      const g = k.g(); arc(14, 0, 334, (a, i) => k.leaf([A, G, B, C][i % 4], k.h(sin(a) * 11.4, -2 + cos(a) * 11.6, 20.4), k.h(sin(a + 24) * 15, -2 + cos(a + 24) * 15.2, 23.4 + (i % 2) * 1.6), 2.5, k.hv([sin(a), cos(a), 0.8]), { flat: 1.7 }));
      for (const x of [1, -1]) { const q = { g: k.g() }; k.tube(F, [k.h(x * 6, -2, 25), k.h(x * 9.4, -4, 32), k.h(x * 15, -5, 37), k.h(x * 17, -3, 44)], [2, 1.7, 1.4, 0.5], q); k.tube(F, [k.h(x * 9.4, -4, 32), k.h(x * 8, -2, 39)], [1.4, 0.5], q); k.tube(F, [k.h(x * 15, -5, 37), k.h(x * 21, -5, 40)], [1.3, 0.5], q); k.leaf(G, k.h(x * 17, -3, 43), k.h(x * 21, -2, 46), 1.5, k.hv([0, 1, 0])); k.leaf(C, k.h(x * 9, -3.6, 33), k.h(x * 4.6, -2.4, 35.6), 1.4, k.hv([0, 1, 0])); }
      k.flower(E, T, k.h(0, 11.6, 22.6), 3.4, mm(k.Hd, rx(10)));
    }); },
    top(k) {
      k.shirt(B).plate(F, undefined, { pat: [2, D, 2.8, 0.16] }).sleeve(A, { r: [3.3, 3, 2.7] }).glove(F); k.arms(a => { const e = [a.ax2[0], a.ax2[3], a.ax2[6]]; k.tube(B, Array.from({ length: 7 }, (_, i) => add(a.al(i * 1.6), add(mul(e, cos(i * 95) * 2.9), mul(a.n, sin(i * 95) * 2.9)))), [0.75, 0.75]); k.leaf(G, a.al(3), add(a.al(0), add(k.uv([a.sgn * 4, 0, 0]), [0, 0, 3])), 1.5, a.n); }); k.cape(B, { trim: null, r: [2.3, 3.5], pat: [16, A, 6, 0.45] });
      const row = (cs, m, r, l, z, R) => { arc(m, 0, 360 - 360 / m, (a, i) => { const d = [sin(a), cos(a)]; k.leaf(cs[i % cs.length], k.u(d[0] * R[0] * k.sx, d[1] * R[1], z), k.u(d[0] * (R[0] + l * 0.68) * k.sx, d[1] * (R[1] + l * 0.55), z - l * 0.78), r, k.uv([d[0], d[1], 0.6]), { flat: 1.8 }); }); }; row([B, A], 11, 3.1, 10.4, 21, [6.4, 4.8]); row([G, C, A], 10, 2.7, 7, 23, [5.2, 4]);
      const m = k.u(-8.8 * k.sx, 2.4, 22.6); k.cone(E, m, add(m, k.uv([-0.6, 0.4, 3.4])), 1, 0.9); k.ell(X, add(m, k.uv([-0.7, 0.5, 4])), [2.9, 2.9, 2.2], { ax: k.U, clip: [2, -0.5, 4], pat: [4, E, 2.4, 0.5] }); k.ell(L, k.front(0, 15, 0.6), [1.5, 1, 1.9], { ax: k.U });
    },
    bottom(k) { k.pants(D).boots(F, { top: 5, cuff: A, cw: 1.6, pat: [2, D, 3, 0.16] }); if (!k.sit) k.strand('leaf', (j, n, z) => [A, G, B, C][z % 4], [2.6, 3.9, 0.5], { flat: 2 }); k.pelvis(D).belt(F, undefined, { w: 1.1 }); arc(7, -90, 90, (a, i) => k.leaf([G, A][i % 2], k.t(sin(a) * 7.6 * k.sx, cos(a) * 6.4, 3.2), k.t(sin(a + 14) * 9.4 * k.sx, cos(a + 14) * 8, 1), 1.4, k.tv([sin(a), cos(a), 0]))); },
    sew: { top(w) { cape(w, { n: 6, w: 3, w1: 5, cut: i => [1.1, 0.7, 1.2, 0.8, 1.1, 0.7][i] }); }, bottom(w) { w.ring('leaf', { n: 11, seg: [6.4, 7.4], flare: 0.34, wide: 1.6, k: 0.06, cut: i => i % 2 ? 0.82 : 1.06 }); } },
  });
  outfit('clock', {
    name: 'ผู้รักษาเวลา', theme: 'mage', line: 'หมวกใบจิ๋วติดแว่นช่าง เสื้อหางยาว นาฬิกาเรือนใหญ่ลอยหลังไหล่ เข็มเดินจริง', hair: 0,
    colors: { A: '#855a3c', B: '#5a3b2a', C: '#3f8f8a', D: '#2e2522', E: '#f4e9d0', F: '#6b4430', G: '#a88a5e', X: '#c9553f', S: '#d9c9a0', T: '#d9a441', Q: '#b07a3a', L: '#bff5ee' },
    helmet(k) { k.hd(k => {
      const f = mm(k.Hd, mm(ry(14), rx(-4))), p = k.h(4.6, 0, 27.6), at = (x, y, z) => add(p, mul(mv(f, [x, y, z]), H.HEAD)), g = k.g(); k.ell(B, p, [11.6, 11, 1.5], { ax: f, g }); k.cone(B, at(0, 0, 3), at(0, 0, 8), 6.4, 7, { g, flat: [mv(f, [0, 0, 1]), 1] }); k.ell(C, at(0, 0, 3.4), [7.2, 7.2, 6], { ax: f, clip: [2, -1.7, 1.7] }); for (const x of [1, -1]) { k.ell(T, at(x * 3.6, 7, 4), [3.3, 1.5, 3.3], { ax: f }); k.ell(L, at(x * 3.6, 8, 4), [2.3, 1.3, 2.3], { ax: f }); } k.gear(T, Q, at(7.4, -1, 5.4), 3.6, mm(f, rz(-90)), k.time * 24);
    }); },
    top(k) {
      k.shirt(E).vest(G, { gap: 0.2, pat: [2, F, 2.8, 0.2] }).sleeve(A, { r: [3.5, 3.1, 3] }).cuff(T, { at: 6.8, w: 1, r: 3.4 }).cuff(E, { at: 8, w: 1.4, r: 3 }).glove(E).lapel(B, { x: 4.4, z: 11, w: 2.4 }); k.vest(A, { gap: 4, out: 1.2 }); for (let i = 0; i < 3; i++) k.ell(T, k.front(0, 15.4 - i * 2.7, 1.2), 0.75); k.ell(X, k.u(0, 3.6 + (k.f ? 0.8 : 0), 22), [2.8, 2.2, 2], { ax: k.U }).cone(X, k.u(0, 5.4, 21.6), k.front(0, 17.4, 1.8), 1.9, 0.9);
      k.cape(A, { trim: T, tr: 1.1, id: 1 }); k.arms(a => k.gear(T, Q, add(a.pc, k.uv([a.sgn * 2, 0, 2.6])), 4.8, mm(k.U, mm(rz(-a.sgn * 62), rx(28))), a.sgn * k.time * 30));
      const c = k.u(0, -13.4, 17), f = mm(k.U, rz(180)), at = (a, r, y) => add(c, mv(f, [sin(a) * r, y || 0, cos(a) * r])); k.ell(T, c, [11.4, 1.5, 11.4], { ax: f }); k.ell(E, at(0, 0, 0.7), [9.6, 1.4, 9.6], { ax: f }); for (let i = 0; i < 12; i++) k.cone(i % 3 ? G : B, at(i * 30, 7.6, 1.7), at(i * 30, i % 3 ? 8.4 : 6.2, 1.9), 0.55); k.cone(D, c, at(0, 0, 2.4), 0.9); k.cone(D, at(0, 0, 2.2), at(k.time * 30, 6.8, 2.2), 0.6, 0.4); k.cone(X, at(0, 0, 2.3), at(k.time * 2.5 + 300, 4.6, 2.3), 0.8, 0.5); k.ell(T, at(0, 0, 2.7), 1.1);
    },
    bottom(k) { k.pants(D, null, { pat: [2, G, 3.2, 0.16] }).boots(F, { top: 6, cuff: T, heel: 1 }).legs(l => { for (let i = 0; i < 2; i++) k.ell(T, add(l.on(8 + i * 3), add(mul(l.y, 1.6), mul(cross(l.y, l.z), l.sgn * 2.8))), 0.7); }); k.hips(D).belt(F, T, { bw: 2 }); k.tube(T, [k.t(1.4, 6.6, 3), k.t(4, 7.2, 0.4), k.t(6.4, 5.4, 1.4)], [0.5, 0.5]).coin(E, T, k.t(6.6, 5.4, -0.6), 2.1, mm(k.T, rz(-40))); },
    sew: { top(w) { cape(w, { n: 6, w: 2.5, w1: 3.2, seg: [6.6, 6.6, 6.6, 6.6, 6.6], cut: i => [1.3, 1, 0.5, 0.5, 1, 1.3][i] }); } },
  });

  // ================= ซามูไร =================
  const lames = (k, c, trim) => [[14.6, 14.8], [11, 16.2], [7.2, 17.4]].forEach(([z, r]) => { k.ell(c, k.h(0, -7.4, z), [r, r * 0.84, 9], { ax: k.Hd, clip: [2, -1.7, 1.7] }); k.ell(trim, k.h(0, -7.4, z - 1.9), [r + 0.3, r * 0.84 + 0.3, 9], { ax: k.Hd, clip: [2, -0.5, 0.5] }); });
  const dome = (k, c, trim, pat) => { k.ell(c, k.h(0, -2.2, 18.6), [13.6, 13.8, 13.2], { ax: k.Hd, clip: [2, 1.4, 20], pat }); k.ell(trim, k.h(0, -2.2, 18.6), [14.2, 14.4, 13.6], { ax: k.Hd, clip: [2, 0.4, 2.6] }); };
  outfit('crimson', {
    name: 'ขุนพลชาดเพลิง', theme: 'samurai', line: 'เกราะแดงชาดร้อยเชือกดำ หมวกจันทร์เสี้ยวทอง ธงศึกคู่ปักหลังโบกตามลม', hair: 1,
    colors: { A: '#b3382f', B: '#2e2a33', C: '#e6b04a', D: '#231f28', E: '#f1e6d2', F: '#6b4030', G: '#7a221f', X: '#d9783a', S: '#4a4552', T: '#e2ab43', Q: '#c0453a', L: '#ffb45c' },
    helmet(k) { k.hd(k => { lames(k, A, T); dome(k, S, T, [2, D, 4, 0.12]); k.moon(T, k.h(0, 12.4, 34), 13, k.Hd, { from: 62, to: 298, w: 0.2 }); k.ell(L, k.h(0, 13, 22.4), [2.6, 1.5, 2.6], { ax: k.Hd }).cone(T, k.h(0, -2.4, 30.6), k.h(0, -2.4, 34), 2, 1.2); }); },
    top(k) {
      k.shirt(B).plate(A, T, { pat: [1, D, 4, 0.14] }).moon(T, k.front(0, 16.4, 0.6), 3.6, null, { from: -120, to: 120, rot: 40 }).sleeve(B, { r: [3.3, 3.5, 2.8] }).gaunt(A, T, { r: [3.2, 2.7] }).glove(D).sode(T, A, T, { n: 5, w: 5, h: 1.3 }); for (const x of [1, -1]) k.tube(E, [k.u(x * 4, -1.6, 24.4), k.u(x * 3, 4, 22), k.u(0, 5.6 + (k.f ? 1 : 0), 20.4)], [1.4, 1.1]);
      for (const x of [1, -1]) { k.cone(F, k.u(x * 2, -7.4, 8), k.u(x * 8.8, -10.4, 45), 0.85, 0.75); k.cone(T, k.u(x * 8.8, -10.4, 45), k.u(x * 9.2, -10.5, 47), 1.2, 0.4); k.cone(F, k.u(x * 8.4, -10.4, 44), k.u(x * 16.4, -10.4, 44.6), 0.6, 0.6); k.cloth(x > 0 ? 'flagR' : 'flagL', A, { r: [2, 2.2], flat: 1.7, pat: [1, C, 20, 0.12], trim: null }); }
    },
    bottom(k) { k.hakama(B, { pat: [2, G, 5, 0.18] }).legs(l => { k.cone(A, l.on(9.4), l.low(1.4), 3.4, 3); k.cone(T, l.on(12.4), l.on(13), 3.6, 3.5); }).sandal(E, F, A); if (!k.sit) k.cloth('plates', A, { r: [3, 3.4], flat: 2, ring: true, pat: [1, D, 3.6, 0.16], trim: T, tr: 1.1 }); k.obi(E, T, { z: 3.6, w: 1.9 }).knot(E, { z: 3.6, k: 0.62 }); },
    sew: {
      top(w) { for (const x of [1, -1]) { const L = []; for (let i = 0; i < 3; i++) L.push(w.put(x > 0 ? 'flagR' : 'flagL', [5.4, 5.4, 5.4, 5.2 - (i === 1 ? 2.6 : 0)], { a: s => s.at(x * (10 + i * 2.7), -10.4, 44.2, s.U), d: s => mv(s.U, [0, -0.06, -1]), t: s => mv(s.U, [1, 0, 0]), stiff: 0.015, gap: 1.2, torso: true, flut: i * 0.7 + x })); for (let i = 0; i < 2; i++) w.tie(L[i], L[i + 1], 2.7, 2.7, 0.5); } },
      bottom(w) { w.ring('plates', { n: 12, R: [8, 6.8], z: 0.6, seg: [4.8, 5], flare: 0.26, stiff: 0.09 }); },
    },
  });
  outfit('ronin', {
    name: 'โรนินทางหมอก', theme: 'samurai', line: 'หมวกสานบังแดด ฮาโอริขาดลมกับผ้าพันคอแดง น้ำเต้าคู่ใจห้อยสะเอว', hair: 1,
    colors: { A: '#4d6483', B: '#33455e', C: '#b24a3a', D: '#262f3d', E: '#ece4d2', F: '#7a5a3c', G: '#8fa0b0', X: '#d8bd7c', S: '#aab2ba', T: '#c9a35a', Q: '#7b8794', L: '#f5e3a8' },
    helmet(k) { k.hd(k => { const a = mm(k.Hd, rx(4)); k.ell(X, k.h(0, -1.4, 19.6), [22, 21, 12.4], { ax: a, clip: [2, 0, 14], pat: [2, F, 6, 0.1] }); k.ell(F, k.h(0, -1.4, 19.6), [22.5, 21.5, 12.6], { ax: a, clip: [2, -0.7, 0.9] }); k.ell(T, k.h(0, -1.4, 19.6), [22.2, 21.2, 12.6], { ax: a, clip: [2, 6.4, 7.6] }); k.ell(F, k.h(0, -1.4, 31.6), [3.6, 3.6, 1.7], { ax: a }); for (const x of [1, -1]) k.tube(C, [k.h(x * 11, 1, 19), k.h(x * 9.4, 4.4, 6), k.h(x * 2.4, 7.6, -0.4)], [0.65, 0.65]); k.cone(X, k.h(1.6, 10.4, 5.2), k.h(8.4, 16, 3.6), 0.5, 0.4); k.leaf(G, k.h(8, 15.6, 3.6), k.h(11.4, 18.4, 3.4), 0.9, k.hv([0, 0, 1])); }); },
    top(k) {
      k.kimono(A, E, D).wide(A, D, { only: 1 }).arms(a => { if (a.sgn < 0) { k.cone(A, a.sj, a.up(8.6), 3.5 * a.t, 3.9 * a.t); } }).bandage(E, G, { only: -1, from: -2, r: [2.9, 2.5] }).glove(SKIN).vest(B, { gap: 3.4, out: 1 }).waist(B).cloth('coat', B, { r: [2.6, 3.3], flat: 1.9, trim: null }).lapel(D, { x: 4.4, z: 10, w: 1.9 });
      k.collar(C, { r: 5.4, h: 1.2, w: 2.5, open: 0, z: 22.4 }).strand('scarf', C, [2.5, 3, 3, 2.8, 2.2], { flat: 1.4 });
    },
    bottom(k) { k.hakama(B, { pat: [2, D, 4.2, 0.16] }).wrap(E, G).sandal(E, X, C).obi(E, C, { z: 4, w: 2.2 }); const p = k.t(-8.4 * k.sx, -3.4, 0.4), g = k.g(); k.ell(F, p, [3.5, 3.5, 3.4], { g }).ell(F, add(p, [0, 0, 4.6]), [2.3, 2.3, 2.2], { g }).cone(X, add(p, [0, 0, 6.6]), add(p, [0, 0, 8]), 0.9, 0.8).cone(C, add(p, [0, 0, 2.6]), add(p, [0, 0, 3]), 2, 2).cone(C, add(p, [0, 0, 2.8]), k.t(-6.6 * k.sx, -1, 5), 0.5, 0.5); },
    sew: { top(w) { w.ring('coat', { from: 50, to: 310, n: 9, R: [7.8, 6.2], z: 3.6, fr: 'U', seg: [6.2, 6.4, 6.4], flare: 0.24, gap: 1.9, cut: i => [1.1, 0.86, 1.16, 0.9, 1.04, 0.84, 1.18, 0.88, 1.06][i] }); w.sleeves({ seg: [5.4, 6] }); for (const x of [1, -1]) w.tail('scarf', s => s.at(x * 1.8, -5.2, 22.8, s.U), s => mv(s.U, [x * 0.16, -0.7, -0.6]), [5.6, 6, 6, 5.6 + x], { gv: 0.55, dr: 1.4, back: true, flut: x }); } },
  });
  outfit('sakura', {
    name: 'ซากุระพันกลีบ', theme: 'samurai', line: 'กิโมโนลายดอกแขนยาวลากพื้น โบว์หลังใบใหญ่ ปิ่นดอกไม้ กลีบซากุระโปรยตามตัว', hair: 0,
    colors: { A: '#f0b3c4', B: '#c94f73', C: '#a62f55', D: '#5a2238', E: '#fdf3ee', F: '#8a4a3c', G: '#e88aa6', X: '#f7d3dc', S: '#e9dfe2', T: '#e2b65c', Q: '#c99aa8', L: '#ffdfe8' },
    helmet(k) { k.hd(k => {
      const s1 = mm(k.Hd, mm(rz(-62), rx(20))); k.flower(E, T, k.h(11, 2.4, 22.4), 6, s1).flower(G, T, k.h(9.4, -5, 26), 4.4, mm(k.Hd, mm(rz(-80), rx(40)))).flower(B, T, k.h(8, 8.4, 24.6), 3.8, mm(k.Hd, mm(rz(-34), rx(24)))); for (const [x, y, z, a, b, c] of [[-9, -4, 24, -18, -9, 31], [-8, -6, 26, -14, -13, 34]]) { k.cone(T, k.h(x, y, z), k.h(a, b, c), 1.2, 1.1); k.ell(C, k.h(a, b, c), 2.6); }
      const g = k.g(), n = k.hv([0, 1, 0]); for (const x of [1, -1]) k.tube(C, [k.h(x * 1, -14, 17), k.h(x * 7, -16, 21), k.h(x * 9, -16, 15), k.h(x * 1, -14.6, 15.6)], [1.6, 3, 2.6, 1.4], { g, flat: [n, 1.6] }); k.ell(B, k.h(0, -15.6, 16.6), [2.4, 2, 2.6], { ax: k.Hd });
    }); k.strand('pin', T, [0.45, 0.45], {}); for (const j of [1, 2, 3]) k.on('pin', 0, j, (p, f) => k.flower(j === 3 ? B : E, T, p, 1.9, mm(f, rz(-60)))); k.strand('rib', C, [1.6, 2.2, 2.2, 2.2, 1.8], { flat: 1.4 }); },
    top(k) {
      k.kimono(A, B, E, { pat: [11, E, 8.4, 0.62] }).wide(A, C, { pat: [11, E, 8.4, 0.62], r: [3.7, 4.6] }).glove(SKIN).collar(E, { r: 4.8, h: 2, w: 1.4, open: 76, z: 23.4 });
      for (let i = 0; i < 5; i++) { const u = (k.time * 0.16 + i * 0.41) % 1, a = i * 141 + u * 150; k.ell(i % 2 ? X : G, k.t(sin(a) * (17 + i % 3 * 3), cos(a) * (16 + i % 2 * 4), 32 - u * 56), [2.6, 1.8, 0.9], { ax: mm(rz(a), rx(u * 500 + i * 40)) }); }
    },
    bottom(k) { k.pants(E, [3.8, 2.9, 2.5]).legs(l => { k.foot(l, E, { sole: null }); k.box(F, l.a([0, 1.4, -3]), [2.5, 4.4, 0.4], { ax: l.A, rnd: 0.3 }); for (const y of [-0.8, 3]) k.box(F, l.a([0, y, -4]), [2.4, 0.6, 0.6], { ax: l.A, rnd: 0.2 }); for (const x of [1, -1]) k.cone(C, l.a([x * 2, -0.4, 0.2]), l.a([x * 0.4, 4.2, 0.8]), 0.6); });
      if (!k.sit) { k.skirt(A, undefined, { pat: [10, B, 7, 0.34], hem: 1 }); for (const [i, j, r] of [[0, 1.7, 3], [2, 1.2, 2.4], [4, 1.9, 2.8], [7, 1.6, 2.6], [9, 2, 2.4], [11, 1.3, 2.8], [12, 2.1, 2.3]]) k.on('skirt', i, j, (p, f) => k.flower(E, T, add(p, mv(f, [0, 1.5, 0])), r, f)); } k.obi(C, T, { z: 5, w: 3.6, pat: [5, T, 4, 0.36] }).knot(B, { z: 6.4, k: 1.3, y: -7.8 }); k.cloth('bow', B, { r: [2.2, 2.6], flat: 1.5, trim: T, tr: 1.2 }); },
    sew: { helmet(w) { w.tail('pin', s => H.Sew.head(s, 12.6, 1.6, 18), () => [0, 0, -1], [3.2, 3.2, 3.2], { gv: 0.9 }); for (const x of [1, -1]) w.tail('rib', s => H.Sew.head(s, x * 1.4, -15.4, 14.6), s => mv(s.H, [x * 0.16, -0.3, -1]), [5.4, 5.6, 5.6, 5.4], { gv: 0.6, dr: 1.3, back: true, flut: x }); }, top(w) { w.sleeves({ seg: [7.6, 8.4], at: [1.6, 5, 8.2] }); }, bottom(w) { w.ring('skirt', { n: 13, seg: [9, 9.2, 9.2], flare: 0.2 }); w.flap('bow', 180, { n: 2, w: 3, z: 8, R: [6, 8.4], seg: [6.4, 6.6, 6.4] }); } },
  });
  outfit('oni', {
    name: 'อสูรเขาคู่', theme: 'samurai', line: 'แผงผมขาวฟูถึงเอว เขาแดงสองข้าง หน้ากากเขี้ยวครึ่งหน้า ผ้าเตี่ยวลายเสือ', hair: 3,
    colors: { A: '#a7362f', B: '#343248', C: '#d9543a', D: '#22202c', E: '#f2ebdc', F: '#8a5a38', G: '#5a5672', X: '#eaa64a', S: '#7f7d90', T: '#d9a648', Q: '#55526a', L: '#ffd55a' },
    helmet(k) { k.hd(k => {
      const g = k.g(); k.ell(E, k.h(0, -3, 16.8), [12.6, 12, 12], { ax: k.Hd, clip: [2, -8, 20], g }); for (const [x, y, z, a, b, c, r] of [[-6, 6, 25, -8, 11.6, 16, 3], [-2, 7.4, 26, -3.4, 12.4, 17.6, 3], [2.4, 7.4, 26, 2, 12.4, 18, 3], [6.4, 6, 25, 7.6, 11, 16.4, 3], [-4, 3, 27, -8, 3, 34, 4], [4, 2, 27, 7, 1, 35, 4], [0, -4, 28, -1, -8, 36, 4.4], [-9, -2, 24, -17, -5, 29, 4.4], [9, -2, 24, 17, -5, 28, 4.4], [-10, -5, 17, -19, -10, 16, 4.6], [10, -5, 17, 19, -10, 15, 4.6], [-9.6, -4, 11, -16, -8, 3, 4.4], [9.6, -4, 11, 16, -8, 3, 4.4], [-6, -11, 21, -11, -21, 25, 4.8], [6, -11, 21, 11, -21, 24, 4.8], [10.4, 1, 18, 12.6, 3, 5, 3], [-10.4, 1, 18, -12.6, 3, 5, 3]]) k.cone(E, k.h(x, y, z), k.h(a, b, c, c < 8 ? 0.6 : 0), r, 0.4, { g });
      for (const x of [1, -1]) k.tube(C, [k.h(x * 6, 6.6, 25), k.h(x * 9.6, 8.6, 31.4), k.h(x * 9.4, 10.4, 37.6), k.h(x * 7, 11, 42)], [2.9, 2.5, 1.8, 0.4], { pat: [1, D, 5, 0.1] }); k.veil(A, { z: 6 }); k.ell(D, k.h(0, 10.4, 4.4), [5.2, 1.6, 1.7], { ax: k.Hd }); for (const x of [-1, 1]) { k.cone(E, k.h(x * 4, 10.8, 3.2), k.h(x * 4.6, 11.4, 9), 1.15, 0.3); k.cone(E, k.h(x * 1.4, 11.8, 5.8), k.h(x * 1.4, 12, 3.2), 0.9, 0.3); k.cone(T, k.h(x * 8.8, 5, 7), k.h(x * 11, -1, 11), 1, 0.8); }
    }); k.strand('mane', E, [4.6, 5.2, 4.8, 3.8, 0.7], {}); },
    top(k) {
      k.kimono(B, T, D).sleeve(B, { r: [3.5, 3.1, 2.8] }).gaunt(D, T, { fin: E, r: [3.4, 2.9] }).glove(D); k.arms(a => { for (const x of [-1, 0, 1]) k.cone(E, add(a.ha, mul(a.d2, 1.8)), add(a.ha, add(mul(a.d2, 5), mul([a.ax2[0], a.ax2[3], a.ax2[6]], x * 1.9))), 0.8, 0.25); }); k.pauldron(D, T, { k: 1.2, n: 2, only: -1, spike: E, spikes: 2 });
      k.arms(a => { if (a.sgn < 0) return; const f = mm(k.U, mm(rz(-46), rx(18))), p = add(a.pc, k.uv([1.4, 1, 0.8])), at = (x, y, z) => add(p, mv(f, [x, y, z])), g = k.g(); k.ell(A, p, [6, 5.4, 5.8], { ax: f, g }); k.ell(A, at(0, 4.4, -1), [2, 1.8, 1.6], { ax: f, g }); k.ell(D, at(0, 4, -3.4), [3.8, 2.4, 1.7], { ax: f }); for (const x of [1, -1]) { k.ell(L, at(x * 2.6, 4.4, 1.6), [1.4, 1, 0.9], { ax: mm(f, ry(-x * 20)) }); k.cone(D, at(x * 1, 5.2, 2.4), at(x * 4.4, 4, 4), 0.8, 0.6); k.cone(E, at(x * 2.4, 5.6, -3.8), at(x * 2.8, 6, -0.8), 0.8, 0.25); k.tube(T, [at(x * 3.4, 1, 4.4), at(x * 5.4, 1.4, 7.4), at(x * 4.8, 2.4, 10.4)], [1.5, 1.2, 0.3]); } });
      k.sash(X, -1, { r: 2, pat: [1, F, 2.6, 0.24] });
    },
    bottom(k) { k.hakama(D, { hem: [12, C, 5, 0.4] }).wrap(B, G).sandal(E, F, C); if (!k.sit) k.skirt(X, null, { pat: [18, D, 5, 0.62], r: [3.1, 4.2] }); k.belt(X, undefined, { w: 2, r: 0.8, pat: [2, F, 2.8, 0.24] }).ell(X, k.t(0, 7.6, 3), [2.8, 2, 2.6], { ax: k.T, pat: [2, F, 1.6, 0.3] }).strand('rope', X, [1.2, 1.2], { end: (p, d) => k.cone(C, p, add(p, mul(d, 4)), 1.4, 2.1), pat: [1, F, 2.4, 0.26] }); },
    sew: { helmet(w) { for (const x of [-1, 0, 1]) w.tail('mane', s => H.Sew.head(s, x * 6, -10, 9), s => mv(s.H, [x * 0.24, -0.7, -1]), [6.4, 6.8, 6.8, 6.4], { back: true, gap: 3.4, flut: x }); }, bottom(w) { w.ring('skirt', { n: 10, seg: [5.4, 5.8], flare: 0.28, cut: i => [1.1, 0.8, 1.05, 0.86, 1.14, 0.78, 1.08, 0.84, 1.12, 0.8][i] }); for (const x of [1, -1]) w.tail('rope', s => s.at(x * 1.6, 7.6, 2, s.T), s => mv(s.T, [x * 0.2, 0.1, -1]), [3.6, 3.8], { gap: 2.4, flut: x }); } },
  });
  outfit('wave', {
    name: 'คลื่นครามสมุทร', theme: 'samurai', line: 'คลื่นยักษ์ม้วนอยู่บนหมวก ไหล่เปลือกหอยมุก ชายฮาโอริลายฟองคลื่น', hair: 1,
    colors: { A: '#2f6b9e', B: '#234a75', C: '#6fb7d2', D: '#1b2f4a', E: '#f6f5ee', F: '#7d5f48', G: '#f0c9b8', X: '#9fd4e0', S: '#5f86a8', T: '#d9b45c', Q: '#3f6488', L: '#dff6fb' },
    helmet(k) { k.hd(k => {
      lames(k, A, E); dome(k, S, T, [2, Q, 4.4, 0.12]); const n = k.hv([0, 1, 0]), P = [[-12, 11, 21], [-9.4, 12.6, 29], [-3, 13.4, 35.6], [5, 13.6, 37], [11, 13.6, 33], [11, 13.6, 27.4], [6.4, 13.6, 26], [5, 13.6, 29.6]].map(q => k.h(...q)); k.tube(A, P, [2.6, 4.4, 5, 4.4, 3.4, 2.4, 1.6, 0.6], { flat: [n, 1.8] }); const g = k.g(); [[-12.6, 28, 2.2], [-10, 34, 2.4], [-5, 39, 2.6], [1.6, 41.6, 2.6], [8, 40.4, 2.5], [13.4, 36, 2.4], [15, 30, 2]].forEach(([x, z, r]) => k.ell(E, k.h(x, 13, z), r, { g })); k.tube(C, P.slice(1, 6).map((p, i) => add(p, mul(n, 1.9 * H.HEAD))), [0.7, 0.9, 0.9, 0.8, 0.5]); k.ell(L, k.h(17, 12, 24), 1.4); k.ell(L, k.h(-15, 11, 24), 1.1);
    }); },
    top(k) {
      k.shirt(D).plate(A, T, { pat: [6, X, 5, 0.26] }).wide(E, A, { hem: [10, C, 5.4, 0.3], r: [3.5, 4.2] }).glove(D).vest(B, { gap: 3.8, out: 1 }).lapel(E, { x: 4.6, z: 10, w: 1.7 }).waist(B).cloth('coat', B, { r: [2.7, 3.3], flat: 1.9, pat: [10, E, 6.4, 0.34], hem: 1 });
      k.arms(a => { const f = mm(k.U, mm(rz(-a.sgn * 70), rx(26))), p = add(a.pc, k.uv([a.sgn * 0.6, 0, -1.6])), g = k.g(), n = mv(f, [0, 1, 0]); arc(5, -64, 64, t => k.cone(G, p, add(p, mv(f, [sin(t) * 7.6 * a.t, 1.2, cos(t) * 7.6 * a.t])), 1.6, 2.4, { g, flat: [n, 1.5], pat: [1, E, 3.2, 0.4] })); k.ell(L, add(p, mv(f, [0, 2, -0.4])), 1.7); }); const g = k.g(); arc(9, -78, 78, a => k.ell(E, k.u(sin(a) * 6 * k.sx, 1 + cos(a) * (5.4 + (k.f ? 1 : 0)), 22 - 3.4 * cos(a)), 1.25, { g })); k.ell(L, k.u(0, 7.4 + (k.f ? 1 : 0), 16.8), [1.7, 1.2, 2.2], { ax: k.U });
    },
    bottom(k) { k.hakama(A, { hem: [10, E, 5, 0.34] }).wrap(E, C).sandal(E, F, T); if (!k.sit) { k.cloth('flap', E, { pat: [6, C, 5, 0.3], trim: T, tr: 1.1, r: [2.6, 2.9], flat: 2 }); } k.obi(E, T, { z: 4, w: 2.4 }).knot(X, { z: 4, k: 0.66 }); },
    sew: { top(w) { w.ring('coat', { from: 52, to: 308, n: 9, R: [7.8, 6.2], z: 3.6, fr: 'U', seg: [6.8, 7, 7], flare: 0.22, gap: 1.9 }); w.sleeves({ seg: [5.6, 6.2] }); }, bottom(w) { w.flap('flap', 0, { n: 3, w: 3, seg: [6.4, 6.8] }); } },
  });
  outfit('dragon', {
    name: 'มังกรทองเหนือเมฆ', theme: 'samurai', line: 'เขามังกรทอง หนวดพลิ้วได้จริง เกราะเกล็ดทองใต้เสื้อคลุมงาช้าง ปลายผ้าหยก', hair: 1,
    colors: { A: '#f1e8d3', B: '#c9b892', C: '#3f9a80', D: '#3b3427', E: '#fbf6ea', F: '#7a5436', G: '#5fb89a', X: '#c8523c', S: '#e6bb56', T: '#dba63e', Q: '#a87a2c', L: '#aef0d2' },
    helmet(k) { k.hd(k => {
      dome(k, S, C, [6, Q, 5, 0.3]); k.ell(S, k.h(0, -4.2, 14), [13.6, 12.4, 14], { ax: k.Hd, clip: [1, -14, -0.6], pat: [6, Q, 5, 0.3] }); const g = k.g(); k.ell(S, k.h(0, 9.6, 22.4), [6.6, 6.2, 4.2], { ax: k.Hd, g }); k.ell(S, k.h(0, 14.4, 23.6), [3.6, 2.2, 2.4], { ax: k.Hd, g });
      for (const x of [1, -1]) { k.ell(D, k.h(x * 1.6, 16.4, 24), [0.8, 0.5, 0.6], { ax: k.Hd }); k.ell(L, k.h(x * 6.6, 9.6, 26.2), [2.2, 1.5, 1.3], { ax: mm(k.Hd, ry(x * 22)) }); k.cone(C, k.h(x * 3.4, 10.4, 28), k.h(x * 9.6, 6.6, 30), 1.1, 0.7); const q = { g: k.g() }; k.tube(T, [k.h(x * 6.4, -3, 27), k.h(x * 9.4, -10, 33), k.h(x * 12, -18, 36), k.h(x * 12, -26, 41)], [2.6, 2.2, 1.7, 0.4], q); k.tube(T, [k.h(x * 9.8, -11, 33.4), k.h(x * 15, -12, 38)], [1.6, 0.4], q); k.leaf(G, k.h(x * 11.6, -1, 17), k.h(x * 20, -8, 21), 3, k.hv([x * 0.5, 1, 0])); k.leaf(C, k.h(x * 11, -2, 13), k.h(x * 18, -8, 12), 2.6, k.hv([x * 0.5, 1, 0])); k.cone(E, k.h(x * 3.8, 13, 20), k.h(x * 3.6, 13.4, 16.4), 1, 0.3); }
      const m = k.g(); arc(5, 14, -110, a => k.leaf(G, k.h(0, -2.4 + sin(a) * 12, 18.6 + cos(a) * 12), k.h(0, -5 + sin(a - 20) * 20, 18.6 + cos(a - 20) * 20, 0.4), 3, k.hv([1, 0, 0]), { g: m, flat: 1.6 }));
    }); k.strand('whisk', C, [1.05, 1, 0.9, 0.8, 0.5], {}); },
    top(k) {
      k.shirt(D).plate(S, C, { pat: [6, Q, 4.6, 0.32] }).sleeve(A, { r: [3.5, 3.2, 3] }).gaunt(S, C, { pat: [6, Q, 3.8, 0.3] }).glove(D).vest(A, { gap: 3.4, out: 1 }).lapel(C, { x: 4.4, z: 9.6, w: 1.8 }).cape(A, { pat: [10, G, 7.4, 0.36], hem: 1, tr: 1.8 }).pauldron(C, T, { k: 1.18, n: 3, only: -1 }); k.coin(L, T, k.front(0, 17, 0.6), 2.7);
      k.arms(a => { if (a.sgn < 0) return; const f = mm(k.U, mm(rz(-40), rx(-6))), p = add(a.pc, k.uv([1, 0.6, 1])), at = (x, y, z) => add(p, mv(f, [x, y, z])), g = k.g(); k.ell(S, p, [4.8, 5.4, 4.8], { ax: f, g, pat: [6, Q, 3.6, 0.3] }); k.ell(S, at(0, 5.6, -0.4), [3, 3.6, 2.4], { ax: f, g }); k.ell(D, at(0, 6.4, -2.2), [2.6, 3, 0.8], { ax: f }); for (const x of [1, -1]) { k.ell(L, at(x * 2.6, 4.4, 2.4), [1, 1.1, 0.9], { ax: f }); k.cone(E, at(x * 2, 7.6, -1.4), at(x * 2.1, 8, -3.6), 0.7, 0.2); k.tube(T, [at(x * 2.4, 0, 4), at(x * 3.6, -3.6, 6.6), at(x * 3.4, -7, 8.4)], [1.2, 0.9, 0.25]); k.leaf(C, at(x * 4, -0.6, 0), at(x * 7.4, -4.4, 1.4), 1.7, mv(f, [x, 0.6, 0])); } });
    },
    bottom(k) { k.hakama(A, { pat: [5, B, 6, 0.3], hem: [10, C, 5, 0.34] }).legs(l => k.cone(S, l.on(9.6), l.low(1.2), 3.3, 2.9)).sandal(E, F, C); if (!k.sit) { k.cloth('plates', S, { r: [3, 3.4], flat: 2, ring: true, pat: [6, Q, 4.6, 0.32], trim: C, tr: 1.2 }); k.strand('tassel', C, [0.6, 0.6], { end: (p, d) => { k.ell(L, p, 1.3); k.cone(C, add(p, mul(d, 1)), add(p, mul(d, 5)), 1.1, 1.9); } }); } k.obi(C, T, { z: 3.8, w: 2.2 }); },
    sew: { helmet(w) { for (const x of [1, -1]) w.tail('whisk', s => H.Sew.head(s, x * 5, 14.4, 21), s => mv(s.H, [x * 0.9, 0.1, -0.5]), [5, 5, 5, 4.6], { gv: 0.3, dr: 1.3, flut: x * 2, stiff: 0.045, form: s => [[5, 14.4, 21], [10.6, 17, 20.4], [15.4, 16.8, 17], [18, 15, 11.6], [18.6, 13, 5]].map(q => H.Sew.head(s, x * q[0], q[1], q[2])) }); }, top(w) { cape(w, { n: 7, w: 2.8, w1: 5, seg: [8.8, 8.8, 8.8, 8.8, 8.6] }); }, bottom(w) { w.ring('plates', { n: 12, R: [8, 6.8], z: 0.6, seg: [4.8, 5], flare: 0.26, stiff: 0.08 }); w.tail('tassel', s => s.at(-3.6, 7, 3, s.T), () => [0, 0, -1], [3.6, 3.6], { gap: 2.4 }); } },
  });

  // ================= นินจา (ห้าเผ่าตามห้าอาชีพในเกม) =================
  outfit('bolt', {
    name: 'สายฟ้าสังหาร', theme: 'ninja', line: 'เผ่าสายฟ้า ครีบหูทรงสายฟ้าสีทอง ผ้าปิดปาก ผ้าพันคอสองหางพุ่งตามความเร็ว', hair: 0,
    colors: { A: '#2c4d78', B: '#1f3252', C: '#f4d24c', D: '#17233a', E: '#e8edf2', F: '#5a4638', G: '#4d7fb5', X: '#8fc3e6', S: '#8fa3b8', T: '#f0c640', Q: '#5f7791', L: '#fff0a0' },
    helmet(k) { k.hd(k => { k.veil(A, { pat: [7, C, 6, 0.2] }); for (const x of [1, -1]) { const n = k.hv([x * 0.5, 1, 0]); k.ell(B, k.h(x * 11.6, -0.4, 12), [2.6, 4.4, 4.8], { ax: k.Hd }); k.tube(T, [k.h(x * 12.4, 0, 12), k.h(x * 17.4, -4, 20.6), k.h(x * 14.8, -5.6, 21.8), k.h(x * 22.4, -11, 33)], [2.6, 3, 2.8, 0.4], { flat: [n, 1.8] }); k.tube(T, [k.h(x * 12.4, -1, 10), k.h(x * 17, -6, 12.6), k.h(x * 15.6, -7, 13.4), k.h(x * 21, -12, 18)], [1.7, 2, 1.8, 0.3], { flat: [n, 1.8] }); } }); },
    top(k) {
      k.shirt(B).vest(A, { pat: [7, C, 7, 0.17], gap: 0.6 }).sleeve(B, { r: [3.1, 2.7, 2.4] }).bandage(E, X, { from: 1.6 }).cuff(T, { at: 0.8, w: 1.2, r: 3.1 }).glove(D).pauldron(A, T, { k: 0.98, n: 2 }).sash(F, -1, { r: 1.2 }).collar(C, { r: 5, h: 2.6, w: 2.4, open: 0, z: 22.4 }).strand('scarf', C, [2.4, 3.1, 3.3, 3.2, 3, 0.6], { flat: 1.4, pat: [7, G, 7, 0.16] });
    },
    bottom(k) { k.baggy(B, [4.6, 4.4, 3.4, 8]).wrap(E, X, { from: 7 }).legs(l => k.cone(T, l.on(6.4), l.on(7.4), 3.5, 3.5)).sandal(D, F, T); if (!k.sit) k.cloth('front', A, { r: [2.7, 2.9], flat: 1.8, pat: [7, C, 7, 0.18], trim: T, tr: 1 }).cloth('back', A, { r: [2.7, 2.9], flat: 1.8, pat: [7, C, 7, 0.18], trim: T, tr: 1 }); k.belt(C, S, { w: 1.6 }).pouch(F, F, 6.4, -2.4, 1.6, 1.1); },
    sew: { top(w) { for (const x of [1, -1]) w.tail('scarf', s => s.at(x * 2.4, -5, 23, s.U), s => mv(s.U, [x * 0.2, -0.7, -0.6]), [6, 6.4, 6.8, 6.8, 6], { gv: 0.55, dr: 1.4, back: true, flut: x }); }, bottom(w) { w.flap('front', 0, { n: 2, seg: [6, 6.4] }).flap('back', 180, { n: 2, seg: [6, 6.4] }); } },
  });
  outfit('shade', {
    name: 'กองทัพเงา', theme: 'ninja', line: 'เผ่าเงา ฮู้ดนกฮูกตาเรืองแสง ผ้าคลุมขนนกบินไร้เสียง ผ้าพันคอสีม่วงสองหาง', hair: 2,
    colors: { A: '#453d68', B: '#2f2a49', C: '#a07be6', D: '#211f33', E: '#e6e0f2', F: '#5a4756', G: '#6d619c', X: '#8064c4', S: '#b8b6cc', T: '#d6b06a', Q: '#565075', L: '#e2c4ff' },
    helmet(k) { k.hd(k => {
      k.hood(A, B, { tip: 0, pat: [16, G, 6, 0.3] }).veil(B); const n = k.hv([0, 1, 0]); for (const x of [1, -1]) { k.ell(E, k.h(x * 5.8, 8, 27.4), [5, 2.6, 5], { ax: mm(k.Hd, mm(rz(-x * 20), rx(-24))) }); k.ell(L, k.h(x * 5.6, 10, 28), [3.1, 2, 3.1], { ax: mm(k.Hd, mm(rz(-x * 20), rx(-24))) }); k.ell(D, k.h(x * 5.4, 11.6, 28.4), [1.4, 1, 1.5], { ax: k.Hd }); for (const [a, b, c, q, e] of [[6, 30, 15, 38, A], [9, 27, 18, 32.6, G]]) k.leaf(e, k.h(x * a, 3, b), k.h(x * c, -1, q), 2.6, n, { flat: 1.6 }); } k.cone(T, k.h(0, 11, 26.4), k.h(0, 14, 22.6), 2, 0.5);
    }); },
    top(k) {
      const row = (cs, m, rr, l, z, R) => arc(m, 0, 360 - 360 / m, (a, i) => { const d = [sin(a), cos(a)]; k.leaf(cs[i % cs.length], k.u(d[0] * R[0] * k.sx, d[1] * R[1], z), k.u(d[0] * (R[0] + l * 0.68) * k.sx, d[1] * (R[1] + l * 0.55), z - l * 0.78), rr, k.uv([d[0], d[1], 0.6]), { flat: 1.8 }); });
      k.shirt(D).plate(B, Q, { z0: -6 }).sleeve(A, { r: [3.2, 2.8, 2.6] }).gaunt(D, C, { r: [3.1, 2.7] }).glove(D); k.arms(a => { for (let i = 0; i < 3; i++) k.leaf([G, C, G][i], add(a.al(2 + i * 2.4), mul(a.n, -1.6)), add(a.al(-3.4 + i * 2.6), mul(a.n, -6)), 1.6, k.uv([1, 0, 0]), { flat: 1.7 }); });
      k.cape(A, { trim: null, r: [2.3, 3.5], pat: [16, G, 6.6, 0.34] }); row([B, A], 11, 3, 9.6, 21, [6.4, 4.8]); row([G, X], 10, 2.5, 6, 23, [5.2, 4]); k.collar(C, { r: 5, h: 2.2, w: 2.2, open: 0, z: 22.8 }).ell(L, k.u(0, 8.4 + (k.f ? 0.8 : 0), 20.6), [1.7, 1.1, 1.7], { ax: k.U }).strand('scarf', C, [2.2, 2.7, 2.8, 2.7, 2.5, 0.5], { flat: 1.4 });
    },
    bottom(k) { k.baggy(D, [4.5, 4, 3.2, 8]).wrap(Q, D, { from: 7.4 }).legs(l => k.cone(C, l.on(6.8), l.on(7.8), 3.4, 3.3)).sandal(D, F, C); if (!k.sit) k.cloth('front', A, { r: [2.7, 2.9], flat: 1.8, trim: C, tr: 1, pat: [16, G, 5.4, 0.34] }); k.belt(X, S, { w: 1.5 }).pouch(F, F, 6.2, -3, 1.4, 1.1); for (let i = 0; i < 3; i++) { const p = k.t(-6.6 * k.sx, 2.4 - i * 2.3, 2.6); k.cone(S, p, add(p, k.tv([-0.8, 0, -5])), 0.95, 0.4); k.cone(D, p, add(p, k.tv([0.3, 0, 2.4])), 0.8, 0.8); } },
    sew: { top(w) { cape(w, { n: 7, w: 2.8, w1: 5.2, cut: i => [1.3, 0.8, 1.15, 0.7, 1.15, 0.8, 1.3][i], gv: 0.9 }); for (const x of [1, -1]) w.tail('scarf', s => s.at(x * 2.2, -6, 23, s.U), s => mv(s.U, [x * 0.3, -0.8, -0.5]), [6.4, 6.8, 7, 7, 6.6], { gv: 0.42, dr: 1.5, back: true, gap: 3.6, flut: x }); }, bottom(w) { w.flap('front', 0, { n: 2, seg: [6, 6.4], cut: i => [1.12, 0.86][i] }); } },
  });
  outfit('elements', {
    name: 'จ้าวธาตุ', theme: 'ninja', line: 'เผ่าสี่ธาตุ ชายผ้าสี่ทิศสี่สี ลูกแก้วไฟ น้ำ ลม ดิน ลอยหลังไหล่', hair: 0,
    colors: { A: '#ece2c8', B: '#c8b48a', C: '#7fb562', D: '#4a3f38', E: '#faf4e4', F: '#7a5a42', G: '#4a90c4', X: '#e0683a', S: '#cfc6b0', T: '#d9aa48', Q: '#a8763f', L: '#fff0a8' },
    helmet(k) { k.hd(k => {
      k.ell(T, k.h(0, -2.6, 19.4), [12.9, 12.8, 12], { ax: k.Hd, clip: [2, -1.2, 1.4] }); k.ell(L, k.h(0, 11.2, 20), [2.2, 1.4, 2.6], { ax: k.Hd }); const n = k.hv([0, 1, 0]); k.leaf(X, k.h(10.6, -1, 20), k.h(17, -3, 34), 3.6, n, { mid: 0.35, flat: 1.6 }); k.leaf(L, k.h(11.4, 1, 20.6), k.h(15.4, -0.6, 28.4), 1.9, n, { mid: 0.35, flat: 1.6 }); k.leaf(X, k.h(8.6, -1, 21), k.h(9.6, -3, 30), 2.2, n, { flat: 1.6 }); k.leaf(G, k.h(-10.6, -1, 20), k.h(-17, -3, 34), 3.6, n, { mid: 0.35, flat: 1.6 }); k.leaf(E, k.h(-11.4, 1, 20.6), k.h(-15.4, -0.6, 28.4), 1.9, n, { mid: 0.35, flat: 1.6 }); k.leaf(G, k.h(-8.6, -1, 21), k.h(-9.6, -3, 30), 2.2, n, { flat: 1.6 });
    }); k.strand('rib', (j, m, z) => z ? C : B, [1.5, 2, 2.1, 2, 0.5], { flat: 1.4 }); },
    top(k) {
      k.kimono(A, T, D); k.arms(a => { const g = k.g(), c = a.sgn > 0 ? X : G; k.cone(c, a.sj, a.el, 3.5 * a.t, 3.2 * a.t, { g }); k.cone(c, a.el, a.al(6.6), 3.2 * a.t, 3.4 * a.t, { g }); k.cone(T, a.al(6.2), a.al(7.4), 3.7 * a.t, 3.7 * a.t); k.cone(E, a.al(7), a.al(10), 2.7 * a.t, 2.5 * a.t, { pat: [1, B, 2, 0.22] }); }); k.glove(D).pauldron(A, T, { k: 1.02 });
      [[14, 27, X], [-14, 27, G], [18.4, 14, C], [-18.4, 14, Q]].forEach(([x, z, m], i) => { const b = 1.5 * Math.sin(k.time * 1.6 + i * 1.7), p = k.u(x, -9, z + b), n = k.uv([0, 1, 0]); k.ell(m, p, 3.9); if (m === X) for (const [q, l] of [[-1.8, 6], [0.4, 9], [2.2, 5.4]]) k.leaf(L, add(p, k.uv([q, 0, 1.6])), add(p, k.uv([q * 1.2, 0, l])), 1.4, n, { flat: 1.5, mid: 0.3 }); if (m === G) k.moon(E, add(p, k.uv([0, 3.4, 0])), 2, null, { from: -80, to: 80, rot: 60, w: 0.3 }).ell(E, p, [6, 6, 0.8], { ax: rx(24) }); if (m === C) for (const j of [0, 180]) k.moon(E, p, 6, null, { from: -58, to: 58, rot: j + k.time * 70, w: 0.22 }); if (m === Q) for (const j of [1, -1]) k.leaf(C, add(p, k.uv([0, 0.6, 3])), add(p, k.uv([j * 4.6, 0.6, 8])), 1.9, n, { flat: 1.6 }); });
    },
    bottom(k) { k.baggy(E, [4.6, 4.6, 3.8, 9]).wrap(B, D, { from: 8 }).legs(l => k.cone(T, l.on(7.6), l.on(8.8), 3.8, 3.7)).sandal(D, F, T); if (!k.sit) { k.cloth('fire', X, { r: [2.8, 3.1], flat: 1.9, pat: [12, L, 5, 0.3], hem: 1 }).cloth('water', G, { r: [2.8, 3.1], flat: 1.9, pat: [10, E, 5, 0.26], hem: 1 }).cloth('wind', C, { r: [2.8, 3.1], flat: 1.9, trim: E, tr: 1 }).cloth('earth', Q, { r: [2.8, 3.1], flat: 1.9, trim: F, tr: 1 }); } k.obi(A, undefined, { z: 3.8, w: 2.2 }); const c = k.t(0, 6.9, 3.8), f = mm(k.T, ry(45)); k.box(T, c, [3.4, 0.4, 3.4], { ax: f, rnd: 0.4 }); [[1.5, 1.5, X], [1.5, -1.5, C], [-1.5, 1.5, G], [-1.5, -1.5, Q]].forEach(([x, z, m]) => k.box(m, add(c, mv(f, [x, 0.6, z])), [1, 0.5, 1], { ax: f, rnd: 0.3 })); },
    sew: { helmet(w) { for (const x of [1, -1]) w.tail('rib', s => H.Sew.head(s, x * 3, -14.6, 18), s => mv(s.H, [x * 0.2, -0.8, -0.6]), [6, 6.4, 6.4, 6], { gv: 0.5, dr: 1.4, back: true, gap: 2.6, flut: x }); }, bottom(w) { w.flap('fire', 0, { seg: [7, 7.2] }).flap('water', 180, { seg: [7, 7.2] }).flap('wind', 90, { n: 2, seg: [6, 6.2] }).flap('earth', -90, { n: 2, seg: [6, 6.2] }); } },
  });
  outfit('moth', {
    name: 'จ้าวมายา', theme: 'ninja', line: 'เผ่ามายา หนวดผีเสื้อกลางคืน ปีกลายดวงตากางตอนวิ่ง คอปกขนฟูนุ่ม', hair: 0,
    colors: { A: '#cdb9e4', B: '#8f79b8', C: '#7a4f9e', D: '#3a2c50', E: '#f8f1e6', F: '#8a6a78', G: '#e8cfe0', X: '#eab0a0', S: '#d6cfe4', T: '#d9b56a', Q: '#a898c4', L: '#ffe9b0' },
    helmet(k) { k.hd(k => {
      const n = k.hv([0, 1, 0]); for (const x of [1, -1]) { const P = [[3.6, 7.6, 25], [7, 8.6, 32], [13, 7, 38.6], [21.6, 4, 40]].map(q => k.h(x * q[0], q[1], q[2])); k.tube(E, P, [1.2, 3.4, 3.8, 0.8], { flat: [n, 2], pat: [1, X, 2.6, 0.3] }); k.tube(T, P.map(p => add(p, mul(n, 1.6))), [0.9, 0.9, 0.8, 0.5]); k.ell(C, k.h(x * 6.6, 8.4, 21.8), [4, 3, 4], { ax: mm(k.Hd, rz(-x * 24)) }); k.ell(L, k.h(x * 6, 11.2, 23), [1.2, 0.8, 1.2], { ax: k.Hd }); } k.ell(E, k.h(0, 9.4, 23), [2.7, 2.6, 3.4], { ax: k.Hd }); k.veil(B, { z: 5.6 });
    }); },
    top(k) {
      k.kimono(A, T, D).sleeve(A, { r: [3.4, 3.3, 3.5] }).cuff(E, { at: 7, w: 1.8, r: 3.9 }).glove(D); for (const [id, x] of [['wingR', 1], ['wingL', -1]]) { k.cloth(id, A, { r: [2.6, 3.4], flat: 1.7, trim: C, tr: 1.7, pat: [1, G, 13, 0.4], gap: 0 }); for (const [i, j, R] of [[2, 2.5, 3.7], [3, 3.9, 2.3]]) k.on(id, x > 0 ? i : 4 - i, j, (p, f) => { [[C, 1, 0.9], [L, 0.72, 1.3], [D, 0.42, 1.7], [E, 0.14, 2.1]].forEach(([c, r, y]) => k.ell(c, add(p, mv(f, [r < 0.2 ? R * 0.16 : 0, y, r < 0.2 ? R * 0.16 : 0])), [R * r, 1, R * r], { ax: f })); }); }
      k.fur(E, { n: 15, r: 3.9, R: [8.8, 6.4], open: 18, z: 22.6 }); k.coin(L, T, k.front(0, 15.6, 0.8), 2);
    },
    bottom(k) { k.pants(B, null, { pat: [1, A, 4.4, 0.4] }).boots(D, { top: 5, cuff: E, cw: 2 }); if (!k.sit) k.cloth('under', C, { r: [3, 3.4], flat: 2.6, ring: true, trim: null }).skirt(A, null, { r: [3.1, 4.3], pat: [4, E, 4.4, 0.4] }); k.belt(T, L, { w: 1.2 }); },
    sew: { top(w) { for (const x of [1, -1]) w.panel(x > 0 ? 'wingR' : 'wingL', { x: x * 4.8, n: 5, w: 2.2, w1: 7, y: -5, z: 21.4, drop: 0.3, seg: [6.8, 7.2, 7.4, 7.4, 6], fan: i => x * [0.06, 0.24, 0.44, 0.66, 0.92][x > 0 ? i : 4 - i], cut: i => [0.5, 0.9, 1.2, 1.1, 0.5][x > 0 ? i : 4 - i], gv: 0.6, stiff: 0.05, gap: 2 }); }, bottom(w) { w.ring('under', { seg: [6.4, 6.8], flare: 0.24 }); w.ring('skirt', { seg: [4.6, 5], flare: 0.36 }); } },
  });
  outfit('fist', {
    name: 'เทพยุทธ์', theme: 'ninja', line: 'เผ่าหมัดเปล่า เสื้อแขนกุดผ่าข้าง ไหล่สิงโตทองคำราม เชือกคาดเอวเส้นโต ผ้าพันแขน', hair: 0,
    colors: { A: '#23645a', B: '#174840', C: '#d9573f', D: '#1c2f2c', E: '#f0e8d4', F: '#6a4b38', G: '#e8c47a', X: '#d9b878', S: '#9fb5ae', T: '#dfae45', Q: '#b27f33', L: '#ffe28a' },
    helmet(k) { k.hd(k => {
      k.ell(T, k.h(0, -2.6, 19.4), [12.9, 12.8, 12], { ax: k.Hd, clip: [2, -1, 1.2] }); const n = k.hv([0, 1, 0]); for (const x of [1, -1]) { k.moon(T, k.h(x * 3.4, 11.2, 23.6), 2.7, k.Hd, { from: -150, to: 100, rot: x > 0 ? 40 : 10, w: 0.36 }); k.ell(C, k.h(x * 11.8, 0.6, 17), [1.9, 2.1, 2.1], { ax: k.Hd }); } k.ell(L, k.h(0, 11.4, 20.4), [1.9, 1.3, 1.9], { ax: k.Hd });
    }); k.strand('rib', C, [1.4, 1.9, 2, 2, 0.6], { flat: 1.4 }).strand('ear', C, [0.6, 0.6], { end: (p, d) => k.cone(C, p, add(p, mul(d, 4)), 0.9, 1.8) }); },
    top(k) {
      k.shirt(A, { pat: [5, B, 5, 0.4] }); const n = k.uv([0, 1, 0.1]); k.tube(T, [k.u(0.4, 5.4, 22.4), k.front(3.2 * k.sx, 19.6, 0.7), k.front(4.6 * k.sx, 15, 0.7), k.t(5.4 * k.sx, 3.4, 6)], [1.1, 1.1], { flat: [n, 1.4] }); for (const [x, z] of [[2.4, 20.4], [4.2, 17], [4.8, 13]]) { k.cone(G, k.front((x - 1.6) * k.sx, z, 1), k.front((x + 1.2) * k.sx, z, 1), 0.75, 0.75); k.ell(G, k.front(x * k.sx, z, 1.4), 1.1); } k.collar(A, { r: 4.6, h: 2.4, w: 1.5, open: 24, z: 22.8 }).ell(T, k.u(0, 0.4, 25), [4.6, 4.2, 1], { ax: k.U });
      k.arms(a => { k.cone(SKIN, a.sj, a.el, 2.9 * a.t, 2.7 * a.t); k.cone(A, a.sj, a.up(2.4), 3.6 * a.t, 3.5 * a.t); k.cone(E, a.up(8.4), a.al(8.6), 2.8 * a.t, 2.6 * a.t, { pat: [1, X, 2, 0.22] }); }); k.bandage(E, X, { from: 0, r: [2.95, 2.6] }).cuff(C, { at: 8.2, w: 0.9, r: 3 }).glove(F);
      k.arms(a => { if (a.sgn < 0) return; const f = mm(k.U, mm(rz(-44), rx(8))), p = add(a.pc, k.uv([1.4, 0.8, 0.8])), at = (x, y, z) => add(p, mv(f, [x, y, z])), g = k.g(); k.ell(T, p, [5.6, 5, 5.2], { ax: f, g }); k.ell(T, at(0, 4.4, -1), [3.2, 2.2, 2], { ax: f, g }); k.ell(D, at(0, 4.8, -3), [3.2, 2, 1.5], { ax: f }); k.ell(D, at(0, 6.6, 0), [1.3, 0.7, 0.8], { ax: f }); for (const x of [1, -1]) { k.ell(E, at(x * 2.5, 4, 1.6), [1.3, 0.9, 1.1], { ax: f }); k.ell(D, at(x * 2.4, 4.8, 1.5), [0.55, 0.5, 0.6], { ax: f }); k.cone(E, at(x * 1.9, 6.2, -2.2), at(x * 1.9, 6.4, -4.2), 0.7, 0.25); k.cone(Q, at(x * 1, 4.8, 3), at(x * 3.8, 3.8, 4), 0.8, 0.7); } const c = k.g(); arc(7, -120, 120, t => k.ell(Q, at(sin(t) * 5.4, -0.6, cos(t) * 5 + 0.4), [1.7, 1.8, 1.7], { g: c })); });
    },
    bottom(k) { k.baggy(E, [4.8, 5.4, 4.6, 10]).legs(l => { k.cone(C, l.on(9.8), l.on(11), 4.6, 4.2); k.cone(A, l.on(10.6), l.low(0.2), 3.1, 2.8, { pat: [1, B, 2.4, 0.24] }); k.foot(l, D, { sole: E }); }); if (!k.sit) k.cloth('front', A, { r: [2.7, 3], flat: 1.9, trim: T, tr: 1.3 }).cloth('back', A, { r: [2.7, 3], flat: 1.9, trim: T, tr: 1.3, pat: [5, B, 5, 0.4] }); k.belt(X, undefined, { w: 2.1, r: 0.9, pat: [2, F, 3, 0.2] }).knot(X, { y: 7.8, z: 3, k: 0.4 }).strand('rope', X, [1.2, 1.2], { end: (p, d) => k.cone(C, p, add(p, mul(d, 4.4)), 1.4, 2.2), pat: [1, F, 2.4, 0.24] }); },
    sew: { helmet(w) { for (const x of [1, -1]) { w.tail('rib', s => H.Sew.head(s, x * 2, -14.8, 18), s => mv(s.H, [x * 0.2, -0.8, -0.6]), [6, 6.2, 6.2, 5.6], { gv: 0.5, dr: 1.4, back: true, gap: 2, flut: x }); w.tail('ear', s => H.Sew.head(s, x * 12, 0.6, 15), () => [0, 0, -1], [3], {}); } }, bottom(w) { w.flap('front', 0, { seg: [7, 7.4] }).flap('back', 180, { n: 4, seg: [7.4, 7.8, 6] }); for (const x of [1, -1]) w.tail('rope', s => s.at(x * 1.4, 8, 2.4, s.T), s => mv(s.T, [x * 0.2, 0.1, -1]), [3.4, 3.6], { gap: 3, flut: x }); } },
  });

  outfit('ermine', {
    name: 'หิมะเงียบ', theme: 'ninja', line: 'นินจาพรางหิมะ ฮู้ดเพียงพอนขาว หางปลายดำ ดาวน้ำแข็งหกแฉกอันยักษ์สะพายหลัง', hair: 2,
    colors: { A: '#eef3f6', B: '#b9d3e4', C: '#5f95bd', D: '#2b3b52', E: '#fbfdfd', F: '#6b7f93', G: '#d3e3ee', X: '#e0909a', S: '#cfe6f2', T: '#a9bccb', Q: '#7fb2d4', L: '#dff8ff' },
    helmet(k) { k.hd(k => { const p = [17, G, 7, 0.6]; k.hood(A, E, { tip: 0, pat: p }).ears(A, X, { round: 1, x: 8.8, y: -2, z: 26, w: 3.3 }).veil(C); k.ell(E, k.h(0, 8.6, 26), [4.4, 3.4, 3], { ax: k.Hd }); k.ell(D, k.h(0, 11.8, 27), [1.5, 0.9, 1.1], { ax: k.Hd }); for (const x of [1, -1]) k.ell(D, k.h(x * 5.6, 7.4, 28), [1.3, 1, 1.5], { ax: k.Hd }); }); },
    top(k) {
      const p = [17, G, 7, 0.6]; k.kimono(A, C, D, { pat: p }).sleeve(A, { r: [3.4, 3, 2.7], pat: p }).gaunt(C, S, { r: [3.1, 2.7] }).glove(D).pauldron(A, B, { k: 1.02, pat: p }); k.fur(E, { n: 14, r: 2.7, open: 30 }).strand('scarf', B, [2.2, 2.8, 3, 2.9, 2.6, 0.6], { flat: 1.4 });
      const c = k.u(0.4, -9.4, 13), f = mm(k.U, mm(rz(180), ry(15))), at = (a, l) => add(c, mv(f, [sin(a) * l, 0, cos(a) * l])), g = k.g(), n = mv(f, [0, 1, 0]); for (let i = 0; i < 6; i++) { const a = i * 60; k.cone(S, c, at(a, 12.6), 2.4, 0.35, { g, flat: [n, 1.7] }); for (const y of [1, -1]) k.cone(S, at(a, 6), add(at(a, 6), mv(f, [sin(a + y * 52) * 4, 0, cos(a + y * 52) * 4])), 1.1, 0.4, { g, flat: [n, 1.5] }); } k.ell(L, add(c, mul(n, 1.6)), [2.3, 1, 2.3], { ax: f }); k.sash(F, 1, { r: 1.1 });
    },
    bottom(k) { k.baggy(A, [4.6, 4.4, 3.6, 8], { pat: [17, G, 7, 0.6] }).legs(l => k.cone(E, l.on(6.4), l.on(8.6), 4, 4)).wrap(B, C, { from: 8 }).sandal(D, F, C); if (!k.sit) k.cloth('front', A, { r: [2.7, 2.9], flat: 1.8, trim: C, tr: 1.1, pat: [17, G, 7, 0.6] }).strand('tail', (j, m) => j >= m - 1 ? D : E, [1.4, 2, 2.4, 2.6, 2.7, 0.6]); k.belt(C, S, { w: 1.6 }).pouch(F, D, 6.4, -2.4, 1.6, 1.1); },
    sew: { top(w) { for (const x of [1, -1]) w.tail('scarf', s => s.at(x * 2.2, -5.6, 22.8, s.U), s => mv(s.U, [x * 0.24, -0.8, -0.5]), [5.6, 6, 6.2, 6, 5.4], { gv: 0.5, dr: 1.4, back: true, gap: 4, flut: x }); }, bottom(w) { w.flap('front', 0, { seg: [6, 6.4] }); w.tail('tail', s => s.at(0, -5.8, 0, s.B), s => mv(s.B, [0.2, -1, 0]), [5.4, 5.6, 5.6, 5.6, 5.4], { gv: 0.12, stiff: 0.03, form: s => arc(6, 0, 1, u => s.at(9 * u * u, -5.8 - 14 * u, -7 * Math.sin(u * 3.1) + 9 * u * u, s.B)) }); } },
  });
  outfit('gecko', {
    name: 'กิ้งก่าพรางตัว', theme: 'ninja', line: 'นินจาเปลี่ยนสี หมวกหงอนตากลอกได้ หางม้วนเป็นวง ผ้าพันคอคือลิ้นยาวเฟื้อย', hair: 2,
    colors: { A: '#4fa38a', B: '#2f6f78', C: '#e2607a', D: '#24404a', E: '#eef0d2', F: '#6a5a44', G: '#a6cf6a', X: '#e8a94a', S: '#9fc4b8', T: '#e9c65a', Q: '#5e9c94', L: '#fff2a0' },
    helmet(k) { k.hd(k => {
      const p = [1, G, 7, 0.34]; k.hood(A, B, { tip: 0, pat: p }).veil(B); const g = k.g(); k.tube(A, [k.h(0, 6, 26), k.h(0, -4, 31), k.h(0, -14, 36), k.h(0, -20, 34)], [6, 6.4, 3.6, 0.8], { g, flat: [k.hv([1, 0, 0]), 1.8], pat: [1, X, 5, 0.3] }); for (let i = 0; i < 5; i++) k.cone(T, k.h(0, 4 - i * 5, 31 + i * 1.7 - (i > 3 ? 1 : 0)), k.h(0, 2.4 - i * 5.4, 35.4 + i * 1.6 - (i > 3 ? 1.6 : 0)), 1.6, 0.35);
      for (const x of [1, -1]) { const r = 22 * Math.sin(k.time * 1.3 + x), f = mm(k.Hd, mm(rz(-x * (42 + r)), rx(10))), c = k.h(x * 9.4, 6.4, 24); k.ell(G, c, [4.8, 4.8, 4.8], { ax: f, pat: [1, A, 2.6, 0.4] }); k.ell(E, add(c, mul(mv(f, [0, 3.2, 0]), H.HEAD)), [2.7, 2.4, 2.7], { ax: f }); k.ell(D, add(c, mul(mv(f, [0, 5, 0]), H.HEAD)), [1.2, 1, 1.4], { ax: f }); }
    }); },
    top(k) { const p = [1, G, 8, 0.36]; k.shirt(D).vest(A, { gap: 0.8, pat: p }).sleeve(A, { r: [3.3, 2.9, 2.6], pat: p }).bandage(E, X, { from: 1 }).cuff(X, { at: 0.2, w: 1.3, r: 3.2 }).glove(B).pauldron(B, X, { k: 1 }).cape(A, { pat: [1, X, 9, 0.3], trim: null, r: [2.3, 3.3] }).collar(C, { r: 5.1, h: 2.4, w: 2.4, open: 0, z: 22.4 }).strand('tongue', C, [2.2, 2.2, 2, 1.9, 1.9], { end: p => k.ell(C, p, 3.4) }); },
    bottom(k) {
      k.baggy(B, [4.6, 4.4, 3.4, 8]).wrap(E, X, { from: 7.4 }).legs(l => k.foot(l, A, { toe: 'paw', w: 1.12, sole: B })); if (!k.sit) k.cloth('front', A, { r: [2.7, 2.9], flat: 1.8, trim: X, tr: 1.1, pat: [1, G, 8, 0.36] }); k.belt(X, S, { w: 1.6 }).pouch(F, F, 6.4, -2.4, 1.6, 1.1);
      const w = 5 * Math.sin(k.time * 1.6), P = [k.b(0, -4, -1), k.b(1, -9, -3)], c = [3.4, -15.4, 3.4]; for (let i = 0; i <= 13; i++) { const a = 215 - i * 44 + w, r = 7.4 * (1 - i / 16); P.push(k.b(c[0] + i * 0.12, c[1] + cos(a) * r, c[2] + sin(a) * r)); } k.tube(A, P, arc(P.length, 2.9, 0.8, v => v), { pat: [1, X, 4.6, 0.36] });
    },
    sew: { top(w) { cape(w, { n: 6, w: 2.8, w1: 4.8, seg: [6.4, 6.4, 6.4, 6.4, 6.4], cut: i => [1.2, 0.7, 1.15, 0.75, 1.1, 0.8][i] }); w.tail('tongue', s => s.at(4, -3.6, 23, s.U), s => mv(s.U, [0.4, -0.7, -0.6]), [6.4, 6.8, 7, 7], { gv: 0.5, dr: 1.3, gap: 3.4 }); }, bottom(w) { w.flap('front', 0, { n: 2, seg: [6, 6.4] }); } },
  });

  // ================= คาวบอย =================
  const hat = (k, c, band, q) => { q = Object.assign({ r: [20.6, 18.8], curl: 34, h: 0 }, q); k.brim(c, q); const g = k.g(), a = mm(k.Hd, rx(4)); k.ell(c, k.h(0, -2, 26 + q.h), [11.8, 12.2, 8 + q.h], { ax: a, g, pat: q.pat }); for (const x of [1, -1]) k.ell(c, k.h(x * 4.5, -2, 31.6 + q.h * 1.6), [5.6, 9.4, 4.8], { ax: a, g, pat: q.pat }); k.ell(band, k.h(0, -2, 24.6), [12.6, 13, 9], { ax: a, clip: [2, -1.6, 1.8] }); };
  const spurs = (k, c) => k.legs(l => { k.ell(c, l.a([0, -5, -0.6]), [0.9, 1.9, 1.9], { ax: l.A }); k.cone(c, l.a([2.6, -1, -0.4]), l.a([0, -4.6, -0.6]), 0.75, 0.7); k.cone(c, l.a([-2.6, -1, -0.4]), l.a([0, -4.6, -0.6]), 0.75, 0.7); });
  const holster = (k, sgn, c, grip) => { k.box(c, k.b(sgn * 8.8 * k.sx, 0.4, -4.6), [1.2, 2.1, 4.2], { ax: k.B, rnd: 0.7 }); k.cone(grip, k.b(sgn * 9 * k.sx, 0.6, -0.6), k.b(sgn * 9.2 * k.sx, -1.6, 2.2), 1.25, 1.1); };
  const coat = (w, q) => w.ring('coat', Object.assign({ from: 50, to: 310, n: 10, R: [7.8, 6.2], z: 3.6, fr: 'U', seg: [6.8, 7, 7, 6.4], flare: 0.22, gap: 1.9 }, q));
  outfit('sheriff', {
    name: 'นายอำเภอดาวเหนือ', theme: 'cowboy', line: 'โค้ตฝุ่นยาวถึงเข่า ดาวเงินกลางอก ผ้าพันคอแดง เดือยบูตดังกริ๊ง', hair: 1,
    colors: { A: '#b98a55', B: '#7a5234', C: '#b8402f', D: '#4b3426', E: '#f3ead8', F: '#8a5a38', G: '#5d7f9b', X: '#d9b27a', S: '#dfe3e8', T: '#e3b24c', Q: '#a4a8b2', L: '#fff0b8' },
    helmet(k) { k.hd(k => { hat(k, A, D); k.star(S, k.h(0, 11.8, 25.8), 4, k.Hd); }); },
    top(k) {
      k.shirt(E).vest(B, { gap: 1.2 }); for (let i = 0; i < 3; i++) k.ell(T, k.front(0.9, 15 - i * 2.8, 1.1), 0.85); k.sleeve(A, { r: [3.7, 3.3, 3.2] }).cuff(B, { at: 6.4, w: 2.4, r: 3.6 }).glove(F).vest(A, { gap: 4.6, out: 1.3 }).lapel(B, { x: 5, z: 11, w: 2.1 }).waist(A).cloth('coat', A, { r: [2.7, 3.4], flat: 1.9, trim: B, tr: 1.4 }).mantle(A, B, { h: [11.4, 7.8, 9.6], z0: 4.2 });
      k.ell(C, k.u(0, 1, 23.4), [5.7 * k.sx, 5.4, 2.6], { ax: k.U }).cone(C, k.u(0, 5, 23), k.u(0, 8 + (k.f ? 1.2 : 0), 16.6), 3.4, 0.5, { flat: [k.uv([0, 1, 0]), 2], pat: [4, E, 3, 0.4] }).star(S, k.front(-5 * k.sx, 15.4, 2.2), 3.6);
    },
    bottom(k) { k.pants(G).hips(G).boots(F, { top: 6.4, cuff: B, heel: 1, toe: 'point', r: [3.6, 3] }); spurs(k, T); k.belt(D, T, { bw: 2.6 }); k.tube(F, [k.b(-6.8, 3, 4), k.b(0, 7, 2.2), k.b(7.6, 2.4, -1)], [1.3, 1.3]); holster(k, 1, F, D); },
    sew: { top(w) { coat(w); } },
  });
  outfit('bandit', {
    name: 'จอมโจรทะเลทราย', theme: 'cowboy', line: 'หมวกปีกกว้างร้อยหินฟ้า ปอนโชทอลายทะเลทราย ผ้าปิดหน้า สายกระสุนไขว้', hair: 1,
    colors: { A: '#b95c35', B: '#7c3b2a', C: '#3fa39a', D: '#3d2a24', E: '#f3e3c3', F: '#7d5238', G: '#6e5a48', X: '#e8b45c', S: '#cfc4b0', T: '#dca745', Q: '#a07a4a', L: '#7fe3d4' },
    helmet(k) { k.hd(k => { hat(k, A, C, { r: [23, 21.4], curl: 24, h: 0.6 }); k.ring(E, arc(16, 0, 337, a => k.h(sin(a) * 22.6, -1.4 + cos(a) * 21, 21.4 - 1.2 * cos(a))), 1); k.ell(L, k.h(0, 11.6, 25), [2, 1.2, 1.7], { ax: k.Hd }); for (const x of [1, -1]) k.ell(L, k.h(x * 7, 8.8, 25), [1.5, 1.1, 1.3], { ax: k.Hd }); k.veil(B, { pat: [4, E, 3.2, 0.42] }); }); },
    top(k) {
      k.shirt(E).sleeve(E, { r: [3.3, 2.9, 2.6] }).cuff(F, { at: 5.6, w: 3, r: 3.2 }).glove(D); for (const x of [1, -1]) k.sash(F, x, { r: 1.5, o: x > 0 ? 1 : 1.5, half: x < 0, each: P => { for (let i = 0; i < 4; i++) { const p = mix3(P[1], P[3], 0.1 + i * 0.27); k.cone(T, add(p, k.uv([0, 1, 1])), add(p, k.uv([0, 1, -1])), 0.65, 0.55); } } });
      k.cloth('poncho', A, { r: [2.7, 3.6], flat: 1.9, ring: true, pat: [14, E, 11, 0.62], trim: C, tr: 1.4, gap: 4.4 }).collar(A, { r: 5.6, h: 2.6, w: 2.4, open: 0, z: 22 });
    },
    bottom(k) { k.pants(G).hips(G).legs(l => { const o = mul(l.n, 0.9), q = { g: k.g(), pat: [2, D, 4, 0.12] }; k.cone(F, add(l.th(6), o), add(l.kn, o), 4.4, 4, q); k.cone(F, add(l.kn, o), add(l.on(8), o), 4, 4.2, q); }).boots(D, { top: 8, cuff: B, heel: 1, toe: 'point', r: [3.4, 2.9] }); spurs(k, S); k.belt(D, C, { bw: 2.6, w: 1.5 }); holster(k, 1, F, D); holster(k, -1, F, D); },
    sew: { top(w) { w.ring('poncho', { n: 13, R: [8.6, 6], z: 22.2, fr: 'U', seg: [6, 6, 5.6], flare: 0.9, stiff: 0.03, arms: true, torso: true, gap: 1.8, wide: 2.3, k: 0.35, cut: (i, a) => 0.86 + 0.3 * Math.abs(cos(a)) ** 3 }); } },
  });
  outfit('midnight', {
    name: 'มือปืนเที่ยงคืน', theme: 'cowboy', line: 'โค้ตดำยาวพลิ้วซับลายจันทร์ บ่าขนนกเงิน หมวกเสียบขนนกเส้นยาว เข็มขัดไขว้คู่', hair: 1,
    colors: { A: '#33364a', B: '#5f73ad', C: '#c3ccdf', D: '#20222f', E: '#eeeef4', F: '#4a3a3c', G: '#43496a', X: '#8396cc', S: '#d5d9e3', T: '#c9b37a', Q: '#8d93a8', L: '#dfe8ff' },
    helmet(k) { k.hd(k => { hat(k, A, B, { r: [21.6, 19.8], curl: 16 }); k.moon(S, k.h(0, 12.2, 26.4), 3.4, k.Hd, { from: -120, to: 120, rot: 125, w: 0.4 }); const n = k.hv([0.9, 0.2, 0.3]); k.leaf(C, k.h(-11, -2, 25), k.h(-17, -19, 40, 0.8), 3, n, { mid: 0.55, flat: 1.8 }); k.leaf(B, k.h(-11.4, 0, 25), k.h(-19, -14, 34, 0.6), 2.2, n, { mid: 0.5, flat: 1.8 }); }); },
    top(k) {
      k.shirt(G).vest(D, { gap: 0.8 }); for (let i = 0; i < 3; i++) k.ell(S, k.front(0.8, 15 - i * 2.8, 1.1), 0.85); k.sleeve(A, { r: [3.7, 3.3, 3.2] }).cuff(B, { at: 6.2, w: 2.6, r: 3.7 }).glove(D).vest(A, { gap: 4.4, out: 1.3 }).lapel(B, { x: 5, z: 10, w: 2.2 }).waist(A).cloth('coat', A, { r: [2.7, 3.4], flat: 1.9, trim: B, tr: 1.7, pat: [19, X, 8, 0.6] });
      k.arms(a => { const o = k.uv([a.sgn, 0, 0]); [[B, 7.6, 2.7, 0], [C, 5.4, 2.4, 1.2], [E, 3.6, 2, 2.2]].forEach(([c, l, r, z]) => { for (const y of [-1, 0, 1]) k.leaf(c, add(a.pc, k.uv([a.sgn * 0.6, y * 2.2, 1.6 + z * 0.7])), add(a.pc, k.uv([a.sgn * (3 + l * 0.42), y * (3 + l * 0.32), 1 + z - l * 0.9])), r, k.uv([a.sgn, y * 0.5, 0.7]), { flat: 1.8 }); }); });
      k.collar(A, { r: 5.8, h: 5, open: 58, w: 1.8 }).ell(X, k.u(0, 2, 22.8), [5 * k.sx, 5, 2.2], { ax: k.U });
    },
    bottom(k) { k.pants(D).hips(D).boots(F, { top: 7, cuff: S, cw: 0.9, heel: 1, toe: 'point', r: [3.5, 2.9] }); spurs(k, S); for (const x of [1, -1]) k.tube(F, [k.t(-x * 6.6 * k.sx, 2.4, 4.4), k.b(0, 7 + (x > 0 ? 0 : 0.6), 2.4), k.b(x * 7.6 * k.sx, 2.4, -1)], [1.3, 1.3]); k.belt(D, S, { bw: 2.4 }); holster(k, 1, F, S); holster(k, -1, F, S); },
    sew: { top(w) { coat(w, { seg: [7.4, 7.8, 7.8, 7.4] }); } },
  });
  outfit('miner', {
    name: 'นักขุดทองเสี่ยงโชค', theme: 'cowboy', line: 'หมวกติดไฟส่องถ้ำ เอี๊ยมยีนส์ เสื้อลายสก็อต เป้หลังมีอีเต้อ กระทะร่อนทอง ตะเกียง', hair: 1,
    colors: { A: '#54779c', B: '#3b5674', C: '#bf4a38', D: '#33303a', E: '#f1e4c9', F: '#8a5f3c', G: '#a87b4e', X: '#7d2f2a', S: '#b9bdc4', T: '#e2b23f', Q: '#8c8f98', L: '#ffeb9a' },
    helmet(k) { k.hd(k => { const g = k.g(); k.ell(G, k.h(0, -2.2, 19), [13.8, 14, 12.4], { ax: k.Hd, clip: [2, 0.6, 20], g }); k.ell(F, k.h(0, -1, 19.6), [15.6, 16.6, 6], { ax: k.Hd, clip: [2, -0.6, 1.2] }); k.cone(F, k.h(0, 11, 25), k.h(0, -13, 26), 1.6, 1.6, { flat: [k.hv([0, 0, 1]), 1] }); k.tube(F, arc(6, 60, -66, a => k.h(0, -2.2 + sin(a) * 14, 19 + cos(a) * 12.6)), [1.7, 1.7]); k.cone(Q, k.h(0, 8.6, 25.6), k.h(0, 12, 26.2), 4, 4.6); k.ell(L, k.h(0, 14.4, 26.5), [3.7, 3.6, 3.7], { ax: k.Hd }); }); },
    top(k) {
      const plaid = { pat: [13, X, 3.8, 0.7] }; k.shirt(C, plaid).sleeve(C, { r: [3.5, 3.2, 3], to: 4, pat: plaid.pat }).cuff(E, { at: 3, w: 1.4, r: 3.4 }).arms(a => k.cone(SKIN, a.al(4), a.al(9), 2.4 * a.t, 2.2 * a.t)).glove(F); const g = k.g(); k.ell(A, k.u(0, 0.8 + (k.f ? 0.9 : 0), 13.6), [k.cw * 0.7, k.cd + 0.4, 8.4], { ax: k.U, clip: [2, -9, 4.4], g }); for (const x of [1, -1]) { k.tube(A, [k.front(x * 3.6 * k.sx, 16.6, 0.6), k.front(x * 4 * k.sx, 20.4, 0.7), k.u(x * 4 * k.sx, -1.4, 24.2), k.back(x * 2.4 * k.sx, 18, 0.6), k.back(0, 11, 0.6)], [1.4, 1.4], { flat: [k.uv([0, 1, 0]), 1.6] }); k.ell(T, k.front(x * 3.6 * k.sx, 17, 1.6), 1.2); } k.box(B, k.front(0, 13.4, 0.8), [2.2, 0.5, 1.7], { ax: k.U, rnd: 0.4 }); k.ell(E, k.u(0, 1, 23.4), [5.4 * k.sx, 5, 2.2], { ax: k.U, pat: [4, C, 3, 0.4] });
      const p = k.u(0, -10.4, 14), at = (x, y, z) => k.u(x, -10.4 + y, 14 + z); k.box(F, p, [5.4, 2.8, 6], { ax: k.U, rnd: 1.4 }).box(G, at(0, -0.6, 4.4), [5.6, 3, 2], { ax: k.U, rnd: 1.2 }); k.box(T, at(0, -4.9, 2.4), [0.9, 0.4, 1.2], { ax: k.U }); k.cone(C, at(-7, 0, 9.6), at(7, 0, 9.6), 2.9, 2.9, { pat: plaid.pat }); k.ell(S, at(8.4, -1.4, -1.6), [1, 5, 5], { ax: k.U }).ell(Q, at(9.2, -1.4, -1.6), [0.8, 3.6, 3.6], { ax: k.U }); const a = at(-5, -3, -8), b = at(3.6, -3.6, 22), d = unit(sub(b, a)), sd = unit(cross(d, k.uv([0, 1, 0]))); k.cone(WOOD, a, b, 1.1, 1.1); const h = k.g(); for (const x of [1, -1]) k.tube(S, [add(b, mul(d, -2)), add(b, add(mul(sd, x * 5), mul(d, -2.6))), add(b, add(mul(sd, x * 9), mul(d, -5.4)))], [1.7, 1.4, 0.4], { g: h });
      k.strand('lamp', Q, [0.45, 0.45], { end: (q, v) => { const f = l => add(q, mul(v, l)); k.cone(T, f(0.4), f(1.2), 1.2, 2.2); k.cone(L, f(1.8), f(4.8), 1.9, 2.1); k.cone(T, f(5.4), f(6.2), 2.4, 2.2); } });
    },
    bottom(k) { k.baggy(A, [4.6, 4, 3.6, 11.6]).legs(l => { k.cone(E, l.on(11.4), l.on(13), 4, 4.1); k.box(B, add(l.kn, mul(l.y, 3.4)), [1.9, 0.6, 1.9], { ax: l.knee, rnd: 0.4 }); }).boots(F, { top: 12.4, r: [3.2, 2.9], heel: 1 }).belt(F, T, { w: 1.5, bw: 2 }).pouch(G, F, 6.4, 3, 0.6, 1.25).pouch(G, F, -6.6, 2.8, 0.6, 1.1); for (const [x, z] of [[-6.8, 2.6], [-5.4, 3.2]]) k.ell(T, k.t(x, 4.2, z), 1); },
    sew: { top(w) { w.tail('lamp', s => s.at(-7.4 * s.sx, -9.6, 9, s.U), () => [0, 0, -1], [3], {}); } },
  });
  outfit('rodeo', {
    name: 'ดาวเด่นโรดีโอ', theme: 'cowboy', line: 'หมวกขาวแต้มกุหลาบ แขนเสื้อพู่ระย้า ชั้พส์ลายวัว บ่วงบาศพร้อมเหวี่ยง', hair: 1,
    colors: { A: '#faf5ea', B: '#d9cdb8', C: '#c23a58', D: '#3d2f33', E: '#fffaf0', F: '#a8683c', G: '#4c78a8', X: '#3b8fb0', S: '#e6e6ea', T: '#e8b84a', Q: '#c0a070', L: '#ffe9a8' },
    helmet(k) { k.hd(k => { hat(k, A, C, { curl: 38 }); const f = mm(k.Hd, mm(rz(-38), rx(14))), p = k.h(8, 9.4, 25.6), n = mv(f, [0, 1, 0]); k.leaf(G, p, add(p, mv(f, [5, 0, 1.6])), 1.7, n); k.leaf(G, p, add(p, mv(f, [-4, 0, -2.4])), 1.7, n); k.ell(C, p, [3.4, 1.8, 3.4], { ax: f }); k.moon(E, add(p, mv(f, [0, 1.7, 0])), 1.5, f, { from: -130, to: 130, w: 0.34 }); k.star(T, k.h(0, 12, 25.4), 2.6, k.Hd); }); },
    top(k) {
      k.shirt(A).ell(C, k.u(0, 0.3, 16.2), [k.cw + 0.35, k.cd + 0.35 + (k.f ? 0.5 : 0), 9.9], { ax: k.U, clip: [2, 2.6, 10], pat: [8, E, 5, 0.6] }); for (let i = 0; i < 4; i++) k.ell(T, k.front(0, 18 - i * 2.8, 0.9), 0.8); k.sleeve(A, { r: [3.4, 3, 2.7] }).cuff(C, { at: 6, w: 3, r: 3.2, pat: [8, E, 4, 0.7] }).glove(F).strand('fringeR', C, [0.85, 0.8, 0.6]).strand('fringeL', C, [0.85, 0.8, 0.6]).strand('yoke', C, [0.85, 0.8, 0.6]); k.ell(X, k.u(0, 1, 23.4), [5.6 * k.sx, 5.2, 2.5], { ax: k.U }).cone(X, k.u(0, 5, 23), k.u(0, 7.8 + (k.f ? 1.2 : 0), 17.6), 3, 0.5, { flat: [k.uv([0, 1, 0]), 2], pat: [4, E, 2.8, 0.42] });
    },
    bottom(k) { k.pants(G).hips(G).legs(l => { const o = mul(l.n, 0.7), q = { g: k.g(), pat: [17, D, 5.4, 0.72] }; k.cone(E, add(l.th(4), o), add(l.kn, o), 4.8, 4.5, q); k.cone(E, add(l.kn, o), add(l.on(11), o), 4.5, 5.2, Object.assign({ clip: [-6, 11.4] }, q)); }).boots(C, { top: 9, heel: 1, toe: 'point', r: [3.4, 2.9] }).legs(l => k.star(T, add(l.on(12.6), mul(l.y, 3.4)), 1.9, l.knee)); spurs(k, T); k.belt(F, undefined, { w: 1.6 }).coin(L, T, k.t(0, 6.8, 3.2), 3.3, k.T); const p = k.b(-9.4 * k.sx, 0.6, -2.4), f = mm(k.B, rz(80)); for (const r of [4.6, 3.6]) k.ring(Q, arc(10, 0, 324, a => add(p, mv(f, [sin(a) * r, (r - 4) * 0.8, cos(a) * r * 1.2]))), 0.8); },
    sew: { top(w) { for (const x of [1, -1]) for (let i = 0; i < 6; i++) { const u = i / 5, arm = s => s.arms.find(q => q.sgn === x); w.tail(x > 0 ? 'fringeR' : 'fringeL', s => { const a = arm(s), p = u < 0.5 ? add(a.sj, mul(sub(a.el, a.sj), 0.24 + u * 1.5)) : add(a.el, mul(sub(a.ha, a.el), (u - 0.5) * 1.1)); return add(p, mv(s.U, [x * 2.2, -1.6, 0])); }, s => mv(s.U, [x * 0.55, -0.35, -0.8]), [3, 2.8], { gap: 0.4, flut: i, stiff: 0.12, gv: 0.6 }); } for (let i = 0; i < 7; i++) w.tail('yoke', s => s.at((i - 3) * 1.9 * s.sx, -5.4 + Math.abs(i - 3) * 0.4, 18.6, s.U), s => mv(s.U, [0, -0.1, -1]), [2.8, 2.6], { gap: 0.4, flut: i }); } },
  });
  outfit('undertaker', {
    name: 'สัปเหร่อแดนร้าง', theme: 'cowboy', line: 'หมวกทรงปล่องไฟ ผ้าปิดหน้าลายฟัน โค้ตหางขาด แบกโลงไม้ใบน้อยไว้ข้างหลัง', hair: 1,
    colors: { A: '#4a4f54', B: '#33373c', C: '#7fc9a0', D: '#25272b', E: '#ece6d4', F: '#7b5a40', G: '#63696e', X: '#5a4230', S: '#c7ccd0', T: '#b59a5e', Q: '#8a9196', L: '#a6ffcc' },
    helmet(k) { k.hd(k => { const g = k.g(), a = rx(3); k.brim(B, { r: [17.4, 16.4], z: 21 }); k.cone(B, k.h(0, -2.2, 24), k.h(0.8, -4.4, 42, 0.3), 11.2, 12.4, { g, flat: [k.hv([0, 0.1, 1]), 1.6] }); k.ell(B, k.h(0, -2, 24), [12, 12.2, 9], { ax: k.Hd, g }); k.ell(C, k.h(0, -2.2, 26), [12.9, 13.1, 11], { ax: k.Hd, clip: [2, -2, 2] }); k.skull(E, D, k.h(0, 11.4, 27), 3, k.Hd); k.leaf(E, k.h(11, -3, 27), k.h(16.4, -9, 41, 0.6), 2.2, k.hv([0.4, 1, 0]), { mid: 0.55 }); k.veil(D); for (let i = -2; i <= 2; i++) k.box(E, k.h(i * 2.5, 11.2 - Math.abs(i) * 0.9, 5.4), [0.85, 0.5, 1.5], { ax: mm(k.Hd, rz(-i * 13)), rnd: 0.3 }); }); },
    top(k) {
      k.shirt(E).vest(B, { gap: 0.4, pat: [2, G, 2.8, 0.16] }); for (let i = 0; i < 3; i++) k.ell(C, k.front(0.8, 15 - i * 2.8, 1.1), 0.8); k.sleeve(A, { r: [3.6, 3.2, 3.2] }).cuff(E, { at: 7, w: 1.6, r: 3.1 }).glove(D).vest(A, { gap: 4.4, out: 1.3 }).lapel(D, { x: 5, z: 10, w: 2.2 }).waist(A).cloth('coat', A, { r: [2.7, 3.4], flat: 1.9, trim: null }).collar(A, { r: 5.7, h: 4.2, open: 60, w: 1.8 }); k.cone(C, k.u(0, 5.4 + (k.f ? 0.8 : 0), 22), k.front(0, 15, 1.8), 1.7, 1.2, { flat: [k.uv([0, 1, 0]), 2] });
      const f = mm(k.U, mm(rx(4), ry(-13))), c = k.u(0.6, -12, 16.4), at = (x, y, z) => add(c, mv(f, [x, y, z])), n = mv(f, [0, 1, 0]); for (const [m, s, y] of [[X, 1, 0], [F, 0.84, -1]]) { const g = k.g(); k.cone(m, at(0, y, 6 * s + 1), at(0, y, 12.6 * s), 7.6 * s, 4.4 * s, { g, flat: [n, 3.4], pat: m === F ? [2, X, 5, 0.1] : undefined }); k.cone(m, at(0, y, 6 * s + 1), at(0, y, -11.4 * s), 7.6 * s, 4.2 * s, { g, flat: [n, 3.4], pat: m === F ? [2, X, 5, 0.1] : undefined }); } k.skull(E, D, at(0, -2.8, 7), 2.9, mm(f, rz(180))); for (const z of [-2, -7.4]) k.cone(T, at(-5.4 + z * -0.16, -2.7, z), at(5.4 + z * 0.16, -2.7, z), 0.85); for (const x of [1, -1]) k.tube(F, [k.u(x * 4.6 * k.sx, -3, 24), k.u(x * 5 * k.sx, 3.4, 23), k.front(x * 5.4 * k.sx, 15, 1.7), k.t(x * 6.8 * k.sx, 0, 7)], [1.2, 1.2], { flat: [k.uv([0, 1, 0]), 1.6] });
    },
    bottom(k) { k.pants(B, null, { pat: [2, Q, 3, 0.16] }).hips(B).boots(D, { top: 7, cuff: G, heel: 1, toe: 'point', r: [3.4, 2.9] }); spurs(k, S); k.belt(D, S, { bw: 2.2 }).pouch(X, D, 6.6, 2.6, 0.8, 1.1); k.tube(S, [k.t(-2, 6.8, 3), k.t(-4.6, 7, 0.2), k.t(-6.6, 4.4, 2)], [0.55, 0.55]); k.coin(L, S, k.t(-6.8, 4.6, 0.2), 1.9, mm(k.T, rz(46))); },
    sew: { top(w) { coat(w, { n: 11, cut: i => [1.1, 0.8, 1.16, 0.84, 1.08, 0.76, 1.12, 0.86, 1.18, 0.8, 1.04][i], seg: [6.8, 7, 7, 6.6] }); } },
  });

  // ================= นักผจญภัย =================
  outfit('captain', {
    name: 'กัปตันเรือดาว', theme: 'quest', line: 'หมวกสามมุมขอบทอง โค้ตกรมท่าอินทรธนูพู่ ผ้าคาดเอวแดง นกแก้วเกาะไหล่คอยบ่น', hair: 1,
    colors: { A: '#2f4468', B: '#223350', C: '#c2423d', D: '#262b3a', E: '#f6efdf', F: '#7a4e34', G: '#4fa06a', X: '#f0a63e', S: '#d9dde4', T: '#e2b148', Q: '#a9864a', L: '#ffeeb0' },
    helmet(k) { k.hd(k => {
      const a = mm(k.Hd, rx(3)), g = k.g(); k.ell(A, k.h(0, -2, 24), [12.4, 12.6, 9.4], { ax: a, g }); for (const t of [0, 122, -122]) { const d = [sin(t + 180), cos(t + 180)], f = mm(a, mm(rz(-(t + 180)), rx(16))), P = [[-14, 6.6, 0], [-8, 11.6, 5], [0, 13.6, 8.6], [8, 11.6, 5], [14, 6.6, 0]].map(q => add(k.h(0, -1.6, 21.6), mul(mv(f, q), H.HEAD))), n = mv(f, [0, 1, 0]); k.tube(A, P, [1.6, 4.6, 6.2, 4.6, 1.6], { flat: [n, 2.6] }); k.tube(T, P.map((p, i) => add(p, mul(mv(f, [[-1, -0.5, 0, 0.5, 1][i] * 1.6, 0.2, [1.6, 4.4, 6, 4.4, 1.6][i]]), H.HEAD))), [1, 1.1]); }
      k.star(L, k.h(0, -16.6, 28), 3.6, mm(k.Hd, rz(180))); k.leaf(E, k.h(-10, 4, 27), k.h(-19, -14, 38, 0.8), 3.4, k.hv([0.6, 0.4, 0.6]), { mid: 0.6, flat: 1.8 }); k.star(L, k.h(0, 13.4, 28.4), 3.2, k.Hd);
    }); },
    top(k) {
      k.shirt(E).vest(C, { gap: 1 }).sleeve(A, { r: [3.7, 3.4, 3.4] }).cuff(T, { at: 5.8, w: 0.8, r: 3.8 }).cuff(B, { at: 6.6, w: 2.4, r: 4 }).glove(F).vest(A, { gap: 4.4, out: 1.3 }).lapel(T, { x: 5, z: 10.4, w: 1.3 }).waist(A).cloth('coat', A, { r: [2.7, 3.4], flat: 1.9, trim: T, tr: 1.3 }); for (const x of [1, -1]) for (let i = 0; i < 3; i++) k.ell(T, k.front(x * 1.6, 15 - i * 2.8, 1.1), 0.8);
      k.ell(E, k.u(0, 4 + (k.f ? 0.8 : 0), 22.4), [2.8, 2, 2], { ax: k.U }).cone(E, k.u(0, 5.6, 21.6), k.front(0, 17, 1.7), 2.3, 1.7, { pat: [1, S, 2.2, 0.2] }); k.arms(a => { k.ell(T, add(a.pc, k.uv([a.sgn * 0.6, 0, 1.6])), [4.4 * a.t, 4.4 * a.t, 1.7], { ax: mm(k.U, ry(a.sgn * 22)) }); const g = k.g(); for (let i = 0; i < 6; i++) { const t = -75 + i * 30, d = [cos(t) * a.sgn, sin(t)], p = add(a.pc, k.uv([a.sgn * 0.8 + d[0] * 3.8, d[1] * 3.8, 1])); k.cone(T, p, add(p, k.uv([d[0] * 0.8, d[1] * 0.6, -3.6])), 0.95, 0.8, { g }); } });
      const p = k.u(-9.6 * k.sx, 0, 25.4), h = Math.sin(k.time * 2.4) * 8, f = mm(k.U, mm(rz(16 + h), rx(-8))), at = (x, y, z) => add(p, mv(f, [x, y, z])), g = k.g(); k.ell(G, p, [2.7, 2.8, 4], { ax: f, g }); k.ell(G, at(0, 1, 5), [2.5, 2.5, 2.5], { ax: f, g }); k.leaf(C, at(0, -1.4, -2), at(0, -4.4, -10), 1.6, mv(f, [0, 1, 0.3])); for (const x of [1, -1]) { k.leaf(X, at(x * 2, 0, 2), at(x * 3, -2.4, -5), 1.6, mv(f, [x, 0, 0])); k.ell(E, at(x * 1.6, 2.2, 5.4), 0.9); k.ell(D, at(x * 1.8, 2.8, 5.5), 0.5); } k.cone(X, at(0, 3, 5), at(0, 4.6, 3.4), 1.2, 0.4); k.leaf(C, at(0, 0, 7), at(0, -2.4, 10.4), 1, mv(f, [1, 0, 0]));
    },
    bottom(k) { k.pants(E, [4.4, 3.4, 2.9]).hips(E).boots(D, { top: 5.4, cuff: F, cw: 2.6, heel: 1, r: [3.5, 2.9] }).obi(C, undefined, { z: 3.6, w: 2 }).strand('sash', C, [1.8, 2.3, 2.3], { flat: 1.5, end: (p, d) => k.cone(T, p, add(p, mul(d, 2.6)), 1, 1.6) }).belt(F, T, { z: 3.2, w: 0.9, r: 0.7, bw: 2.2 }); k.coin(L, T, k.t(-5, 5.6, -0.4), 2.2, mm(k.T, rz(40))); },
    sew: { top(w) { coat(w, { seg: [7, 7.4, 7.4, 6.4] }); }, bottom(w) { for (const x of [0, 1]) w.tail('sash', s => s.at(6.4 * s.sx, 3.4 + x, 3, s.T), s => mv(s.T, [0.2, 0.1 + x * 0.2, -1]), [5.4, 5.8 - x * 2], { gap: 2, flut: x }); } },
  });
  outfit('pilot', {
    name: 'นักบินฟากฟ้า', theme: 'quest', line: 'หมวกหนังแว่นลม แจ็กเก็ตขนแกะ ผ้าพันคอขาวยาว ใบพัดหลังหมุนจริงพร้อมปีกผ้าใบ', hair: 2,
    colors: { A: '#9a6238', B: '#6e4328', C: '#c84a3a', D: '#3a2a24', E: '#f6eeda', F: '#7d5232', G: '#a89668', X: '#5f9fc0', S: '#cfd3d6', T: '#d9aa4c', Q: '#9aa0a4', L: '#cdf2fb' },
    helmet(k) { k.hd(k => { const g = k.g(); k.ell(A, k.h(0, -2.4, 16.6), [12.9, 12.7, 13], { ax: k.Hd, clip: [2, 3.4, 20], g }); k.ell(A, k.h(0, -4, 14.6), [13, 12, 14], { ax: k.Hd, clip: [1, -13, 2.4], g }); for (const x of [1, -1]) { k.ell(A, k.h(x * 10.6, 1.4, 8), [2.4, 4.4, 6.4], { ax: k.Hd, g }); k.ell(B, k.h(x * 12, 0.6, 11), [1.9, 3, 3], { ax: k.Hd }); k.cone(F, k.h(x * 10, 3.6, 3), k.h(x * 6, 5.4, -2.4), 1, 0.9); k.ell(T, k.h(x * 5.3, 9.6, 22), [4.9, 2.6, 4.3], { ax: mm(k.Hd, rz(-x * 22)) }); k.ell(L, k.h(x * 5.6, 11.4, 22.2), [3.6, 1.9, 3], { ax: mm(k.Hd, rz(-x * 22)) }); } k.cone(E, k.h(0, 10.6, 20), k.h(0, -14, 24), 1.7, 1.7, { flat: [k.hv([0, 0, 1]), 0.9] }); k.ell(D, k.h(0, -2.2, 21), [13.4, 13.3, 9], { ax: k.Hd, clip: [2, -1.1, 1.1] }); }); },
    top(k) {
      k.shirt(A).sleeve(A, { r: [3.9, 3.6, 3.3] }).cuff(E, { at: 7, w: 1.8, r: 3.6 }).glove(D); k.belt(E, undefined, { z: 5.8, w: 1.6, r: 1.1 }); k.cone(E, k.front(0, 20, 0.6), k.t(0, 5.4 * k.sy, 7.4), 0.8, 0.8); k.star(T, k.front(-4 * k.sx, 16.4, 0.8), 2.4); k.fur(E, { n: 13, r: 3, R: [8, 6], open: 22, z: 22.8 }).strand('scarf', E, [2.1, 2.8, 2.9, 2.9, 2.8, 2.6], { flat: 1.4, pat: [1, C, 30, 0.13] }).collar(E, { r: 4.8, h: 1.6, w: 2.1, open: 0, z: 23.6 });
      const c = k.u(0, -9.4, 14), f = mm(k.U, rz(180)), n = k.uv([0, 1, 0]); k.box(F, k.u(0, -8, 14), [4.2, 1.8, 5.4], { ax: k.U, rnd: 1 }); for (const x of [1, -1]) { const g = k.g(), P = [k.u(x * 3.6, -8.8, 18.6), k.u(x * 12, -11, 22.6), k.u(x * 21, -13, 22), k.u(x * 17, -12.4, 15.4), k.u(x * 11, -11, 11.4), k.u(x * 3.6, -9, 10.6)]; k.tube(E, [P[0], P[1], P[2]], [3.6, 4.2, 1.2], { g, flat: [n, 3.6], pat: [2, C, 9, 0.2] }); k.tube(E, [P[5], P[4], P[3]], [3.4, 4.2, 1.6], { g, flat: [n, 3.6] }); k.tube(F, [P[0], P[2]], [1, 0.8]); k.tube(F, [P[0], P[3]], [0.9, 0.7]); } k.cone(T, c, add(c, mv(f, [0, 3.4, 0])), 1.7, 1.4); const a = k.time * 420, q = add(c, mv(f, [0, 3.2, 0])), m = mm(f, ry(a)); for (const x of [1, -1]) k.leaf(C, q, add(q, mv(m, [x * 9.6, 0, 0])), 1.9, mv(m, [0, 1, 0.4]), { mid: 0.7 }); k.ell(T, add(q, mv(f, [0, 1.2, 0])), 1.7);
    },
    bottom(k) { k.pants(G, [4.9, 3.8, 2.9]).hips(G).boots(F, { top: 5, cuff: B, r: [3.5, 2.9], heel: 1 }).belt(B, T, { bw: 2.2 }).pouch(F, B, 6.4, 3, 0.8, 1.15); if (!k.sit) k.box(E, k.b(-5.4, 5.8, -5), [2, 0.6, 2.6], { ax: mm(k.B, rz(20)), rnd: 0.3 }); },
    sew: { top(w) { for (const x of [1, -1]) w.tail('scarf', s => s.at(x * 2.6, -5.4, 23.6, s.U), s => mv(s.U, [x * 0.5, -0.8, -0.3]), [5.6, 6, 6, 6, 5 + x], { gv: 0.4, dr: 1.5, back: true, gap: 5, flut: x }); } },
  });
  outfit('bee', {
    name: 'ผึ้งน้อย', theme: 'quest', line: 'ชุดขนฟูลายดำเหลือง ปีกใสสี่กลีบกระพือตลอดเวลา สะพายโถน้ำผึ้งติดตัว', hair: 2,
    colors: { A: '#f2bf43', B: '#453129', C: '#f7dd8a', D: '#33251f', E: '#fdf6e0', F: '#a86a34', G: '#f0953a', X: '#e8747c', S: '#dfeef2', T: '#e8a92f', Q: '#b9d5de', L: '#fff0a8' },
    helmet(k) { k.hd(k => { k.hood(A, E, { tip: 0, pat: [1, B, 10, 0.4] }); for (const x of [1, -1]) { k.tube(D, [k.h(x * 4, 3, 28), k.h(x * 7, 6, 36), k.h(x * 12, 9, 39)], [1.1, 1, 1]); k.ell(A, k.h(x * 12.6, 9.4, 39.4), 2.9); k.ell(D, k.h(x * 6.6, 6.8, 26.8), [3.2, 2.4, 3.6], { ax: mm(k.Hd, rz(-x * 22)) }); k.ell(E, k.h(x * 6.2, 8.8, 28.2), [1.1, 0.8, 1.1], { ax: k.Hd }); k.ell(X, k.h(x * 9.6, 5.6, 22.4), [1.8, 1, 1.2], { ax: mm(k.Hd, rz(-x * 40)) }); } }); },
    top(k) {
      k.shirt(A, { pat: [1, B, 5.6, 0.42] }).puff(E, { r: 4.4, at: 2 }).sleeve(B, { r: [3, 2.8, 2.6] }).cuff(E, { at: 7, w: 1.8, r: 3.3 }).glove(D).fur(E, { n: 14, r: 3.6, R: [8.6, 6.4], open: 16, z: 22.4 }).flower(G, L, k.front(-1.6, 17.4, 2.2), 3);
      const n = k.uv([0, 1, 0.2]), b = 20 * Math.sin(k.time * 34); for (const x of [1, -1]) for (const [a, l, r, y] of [[38, 21, 5.4, 0], [-8, 15, 4.2, 1]]) { const t = a + b * (y ? 0.6 : 1) * 0.6, p = k.u(x * 2.4, -6.6, 18.6 - y * 3), q = add(p, k.uv([x * l * cos(t), -5 - y, l * sin(t)])); k.leaf(S, p, q, r, n, { mid: 0.66, flat: 3, root: 0.3 }); k.tube(Q, [p, mix3(p, q, 0.72)], [0.8, 0.6]); }
    },
    bottom(k) {
      k.pants(B, [3.9, 3, 2.6]).boots(A, { top: 7, cuff: E, cw: 1.8, sole: D }); if (!k.sit) k.skirt(A, E, { pat: [1, B, 6.4, 0.44], tr: 1.8 }); k.belt(F, T, { w: 1.1 }).ell(B, k.b(0, -8.6, -2.4), [3.4, 3.8, 3.2], { ax: k.B }).cone(D, k.b(0, -11.6, -3), k.b(0, -17, -4.6), 1.6, 0.3); const p = k.t(7.6 * k.sx, 3.6, -1), g = k.g(); k.ell(F, p, [3.2, 3.2, 3], { g }).cone(F, add(p, [0, 0, 2]), add(p, [0, 0, 3.4]), 2.2, 2.4, { g }).ell(L, add(p, [0, 0, 3.8]), [2.2, 2.2, 1.2]).cone(L, add(p, [1.2, 1.8, 3]), add(p, [1.6, 2.6, -0.4]), 0.8, 1);
    },
    sew: { bottom(w) { w.ring('skirt', { seg: [5.2, 5.4], flare: 0.4 }); } },
  });
  outfit('shroom', {
    name: 'เห็ดพราย', theme: 'quest', line: 'หมวกเห็ดใบยักษ์จุดขาว คอระบายลูกไม้ สปอร์เรืองแสงลอยรอบตัวเวลาเดิน', hair: 1,
    colors: { A: '#cf4a42', B: '#97332f', C: '#f3e4c4', D: '#5a3a34', E: '#fff8e8', F: '#a9805a', G: '#86a85a', X: '#e8a08a', S: '#e6ddc8', T: '#e2b45a', Q: '#bfa680', L: '#c9ffb0' },
    helmet(k) { k.hd(k => {
      const a = mm(k.Hd, mm(rx(4), ry(-5))), p = k.h(0, -1.6, 21.4), at = (x, y, z) => add(p, mul(mv(a, [x, y, z]), H.HEAD)); k.ell(C, k.h(0, -1.6, 21.6), [21.4, 20.4, 3], { ax: a, pat: [2, Q, 3.4, 0.24] }); k.ell(A, p, [23.4, 22.4, 17.4], { ax: a, clip: [2, 0.6, 20] }); k.ell(B, p, [23.8, 22.8, 17.6], { ax: a, clip: [2, -0.6, 1.4] }); for (const [t, z, r] of [[20, 7, 4.2], [80, 8.4, 3.4], [135, 6.6, 4], [200, 8.6, 3.7], [262, 7, 4.2], [322, 8.8, 3.3], [50, 14.4, 3.1], [170, 14.8, 3.3], [290, 14.6, 3]]) { const w = Math.sqrt(1 - (z / 17.4) ** 2), q = at(sin(t) * 23.4 * w, cos(t) * 22.4 * w, z), n = unit(mv(a, [sin(t) * w / 23.4, cos(t) * w / 22.4, z / 302])), x = unit(cross(n, [0, 0.1, 1])); k.ell(E, q, [r, 1, r], { ax: cols(x, n, cross(x, n)) }); } k.cone(E, at(0, 0, 15.6), at(0, 0, 17.6), 3, 2.6);
    }); },
    top(k) {
      k.shirt(C, { pat: [2, S, 3.4, 0.3] }).puff(A, { r: 4.9, at: 2.6, pat: [4, E, 4.4, 0.52] }).sleeve(C, { r: [2.9, 2.7, 2.5] }).cuff(A, { at: 7, w: 1.7, r: 3.1 }).glove(C); k.cloth('frill', C, { r: [2.6, 3], flat: 2, ring: true, trim: E, tr: 1.3, pat: [2, Q, 3, 0.16], gap: 4.4 }).collar(E, { r: 4.9, h: 1.6, w: 1.5, open: 0, z: 23.4 }); k.ell(T, k.u(0, 8.8 + (k.f ? 1 : 0), 21), [1.6, 1, 1.6], { ax: k.U });
      for (let i = 0; i < 5; i++) { const u = (k.time * 0.12 + i * 0.23) % 1, a = i * 137 + k.time * 26; k.ell(i % 2 ? L : T, k.t(sin(a) * (15 + i * 1.4), cos(a) * (15 + i * 1.2), -22 + u * 46), 1.5 + 0.7 * sin(u * 180)); }
    },
    bottom(k) { k.pants(C, [3.9, 3, 2.6]).boots(D, { top: 6, cuff: G, cw: 1.6, toe: 'point' }); if (!k.sit) { k.cloth('petti', E, { r: [3, 3.4], flat: 2.6, ring: true, trim: null }).skirt(A, E, { pat: [4, E, 7, 0.5], tr: 1.4 }); } k.belt(G, T, { w: 1.2 }); for (const [x, y, s] of [[-6.6, 3.6, 1], [-8, 1.4, 0.75]]) { const p = k.t(x * k.sx, y, 1); k.cone(E, p, add(p, [0, 0, 2.6 * s]), 0.95, 0.85); k.ell(X, add(p, [0, 0, 3 * s]), [2.3 * s, 2.3 * s, 1.7 * s], { clip: [2, -0.4, 3] }); } },
    sew: { top(w) { w.ring('frill', { n: 12, R: [7.4, 5.6], z: 22.4, fr: 'U', seg: [4.4, 4], flare: 0.95, stiff: 0.06, torso: true, gap: 2, wide: 1.9 }); }, bottom(w) { w.ring('petti', { seg: [6.2, 6.4], flare: 0.34 }); w.ring('skirt', { seg: [4.8, 5], flare: 0.52, stiff: 0.07 }); } },
  });
  outfit('frog', {
    name: 'กันฝนกบ', theme: 'quest', line: 'เสื้อกันฝนกบเขียวใส บูตเหลืองลุยแอ่งน้ำ สะพายร่มใบบัวไว้รอฝนตก', hair: 2,
    colors: { A: '#77b85c', B: '#4d8a45', C: '#f2c84b', D: '#2f3a2a', E: '#f7f5e2', F: '#8a6a44', G: '#a8d684', X: '#ef9a9a', S: '#d6e6e6', T: '#e6b84a', Q: '#7fb0b8', L: '#d8f6ff' },
    helmet(k) { k.hd(k => { k.hood(A, G, { tip: 0 }); for (const x of [1, -1]) { k.ell(A, k.h(x * 7.6, 3, 29), [4.6, 4.4, 4.6], { ax: k.Hd }); k.ell(E, k.h(x * 7.9, 5.8, 29.8), [3.2, 2.4, 3.2], { ax: k.Hd }); k.ell(D, k.h(x * 7.8, 7.8, 30), [1.5, 1, 1.9], { ax: k.Hd }); k.ell(X, k.h(x * 9.6, 5.4, 22.8), [1.9, 1, 1.2], { ax: mm(k.Hd, rz(-x * 40)) }); } k.tube(D, arc(5, -60, 60, a => k.h(sin(a) * 4.4, 8.2, 27.4 - cos(a) * 1.8)), [0.65, 0.65]); }); },
    top(k) {
      k.shirt(A).sleeve(A, { r: [3.7, 3.6, 3.7], to: 8 }).cuff(G, { at: 7.4, w: 1.2, r: 3.9 }).glove(E).cone(G, k.front(0, 21, 0.4), k.t(0, 5.6 * k.sy, 6), 1.1, 1.1); for (let i = 0; i < 3; i++) k.ell(C, k.front(0, 18 - i * 3.8, 1.2), 1.4); k.mantle(A, G, { h: [11.8, 8.2, 9.8], z0: 3 });
      const c = k.u(0.6, -9.6, 21), a = k.u(-4.4, -8.6, -4), f = mm(k.U, mm(rz(180), mm(rx(62), ry(-10)))), g = k.g(); k.tube(B, [a, k.u(-1.4, -9.4, 9), c], [1.1, 1]); k.tube(B, [a, add(a, k.uv([-2, 0, -3])), add(a, k.uv([-4.6, 0, -1.6]))], [1.1, 1]); k.ell(B, c, [12, 11.4, 2], { ax: f, g, pat: [2, G, 6, 0.1] }); k.ell(L, add(c, mv(f, [4, 4, 2])), [1.6, 1.5, 0.8], { ax: f }); k.ell(L, add(c, mv(f, [-3.6, -4.6, 2.2])), [1.2, 1.1, 0.7], { ax: f });
    },
    bottom(k) { k.pants(E, [4, 3.1, 2.8]).boots(C, { top: 5, cuff: T, cw: 1.4, r: [3.8, 3.2], w: 1.12, sole: F }); if (!k.sit) k.skirt(A, G, { tr: 1.5 }); k.belt(A, undefined, { w: 2.4 }).pouch(C, T, 6.2, 3.4, 1.2, 1.1); },
    sew: { bottom(w) { w.ring('skirt', { seg: [5.6, 6], flare: 0.36 }); } },
  });

  // สีเพิ่มอีกชุดละ 2 แบบ: ชื่อสี แล้วตามด้วยช่องสี+รหัสสี ช่องที่ไม่เขียนใช้สีเดิม
  const TINTS = `lion|รัตติกาล A2f3558 Cc9d2e6 D1f2338 Edfe3ee F4a3f4c G5a5f7c X8b90ad S8f95ab Tc3cad9 Q5d6480 Lcfe6ff|อรุณทอง Ac2473f Cffd97a D5a2626 Efff3da Gb5651f Xf0b04a Sf0d9a0 Tc98f2e Qc9a15a
serpent|งูทะเล A3b7fa6 B1f3f5c Ce0a24a Ee6efe6 G6ab0cc X8fb4c4 S6fa6c4 Q3b6684 Lffd76a|งูขาวพันปี Addd9d2 B6f6a7c Cc2506a D3a3442 Efbe9df Gf0ece4 Xd9a99a Td8b76a Lff9aa8
bull|น้ำแข็งคราม A2f5f96 B24466f C7fc4ee G4a8fc4 Taeb9c8 Q6d87a0 L9fe6ff|พิษมรกต A3f6b3a B2d4f33 Ca6d65a G7fae3f T9aa05a Q6a7a52 Lc8ff6a
bear|หมีขั้วโลก Ae9edf0 B3c4a86 Cf7d98a D333a48 F9aa6b0 G6f7fb8 Xf0c4c0|หมีน้ำผึ้ง Ad99a4a B7d3040 Cffe08a F9a6230 Gc9655a Xf3cf8f
toad|คางคกน้ำเงิน A3f7fae B2a4f7a C4b3a7a Ee8c86a G33285a|คางคกอำพัน Ac98a4a B8f5a32 C2f7a68 Eefe0b8 G22564c
boar|หมูป่าหิมะ Ad9d4cc B6d7486 C4c8fb8 F7d7a80 Ga8a4a4 Xeeb8b0|หมูป่ารัตติกาล A51454f B352c36 Cb03a4a F5f4a48 G6d5c60 Xc98a90
fox|จิ้งจอกคราม A5f7fc4 B37417d C3f63b8 D262a4a Gc3d2f0 Xa9c0ea Ld6e6ff|จิ้งจอกเพลิง Ae08a4a B8a3f2a Cc8402f D41241c Gf6cfa0 Xf0a35c Lffe0b8
starmage|รุ่งอรุณ Ac9657f B7d3a5c Cffe09a D4a2440 Efff2e4 Gf0a35c X7ab0d8 Te8bf6a|ป่าราตรี A2f6e62 B1d463f Ce8e2a0 D17332e G9fcf7a Xd98a5a
witch|ฟักทอง Ad97a2e B8a4420 C6a478f D33242a G5c566c|น้ำยาคราม A3a5f9a B263f6c Ce0607a D1e2a44 G7fc4c0
frost|น้ำแข็งกุหลาบ Af3cfdc Bd98aa8 Cb35a84 D6d3458 Ge8b6e0 Xf0a9c6 Sfae0ea Td8b9c8 Qe59aba Lfff0f6|ขั้วโลกมืด A5b6b9a B39466f C2c3558 D1f2642 Ee6ecf6 X4a5c94 Sa9c0ea T8f9cc0 Q6f8fd0 Lcfe0ff
phoenix|นกไฟคราม A2f62b0 B243f7a C4fb0d8 D1e2a4a Eeaf6f6 G3f8acb Xa6ecec Sd6e4ee Tc3ccd8 Q8aa0b8 Ld8fffb|นกยูงหยก A2f7d5c B1f5248 C8fc04a D1c3a34 G4fa05a Xe3dc6a Tdcb24e Lfff3a0
grave|สุสานแดง A5f3f46 B402a32 Cc26a5a D2a1c22 G7a525a Q80686a Lffb08a|กระดูกขาว Ad9d4c6 Ba39c90 D54505a Efffaf0 F7d6f62 Gbdb5a6 Q8f8c90 La6d8ff
grove|ฤดูใบไม้ร่วง Ad98a3a Ba4502c Cc9392f D4f3226 Gf0b84a Xe8d0a0 Lfff0a0|ป่าซากุระ Ae39ab4 Ba85a7c Cf7d9e2 D54324a F7a5a50 Gf2bccb X7fae5a
clock|กรมท่าเงิน A3f5577 B2b3a55 Cc0574a F4a4450 G7d8ca6 Xd8a24a Tc6ced8 Q8c97a8|ไวน์แดง A7d3542 B552530 Cd8b45a Gb08a7a Xe6d9b8 Tdfae55
crimson|ขุนพลคราม A2f5fa0 B262b3c Cdfe5ee G2a3f6c X7ab0d8 Tc9ced8 Q3f74bc Lb8e6ff|ขุนพลดำทอง A3a3640 B8a2f2a D1f1c24 Gc9973f S2d2a33 Te6b84e Q57505e Lffdf8a
ronin|โรนินดินแดง A8f4a3c B5f332e C3f6f7d D33211f Gb09484|โรนินหิมะ Adfe2e0 B8a96a4 C3f62a0 D454d5a Efbf8f0 G9fb0c0 Xc9b48a
sakura|วิสทีเรีย Ab9a6dc B7a5fb0 C54408c D33264f G9a84cc Xddd0f0|ใบเมเปิล Af0b878 Bcf5a34 C9a3026 D4f231c Ge88a4a Xf7d9a8
oni|อสูรคราม A2f6aa0 B3a3347 C4fa8d8 D1e2430 Ee6eef2 X9fc4d8 La6f0ff|อสูรหยก A3f8a5c B2f3f3a C8fcf5a D1c2a26 Ef0ead0 Xe8d06a Leaff8a
wave|ทะเลโพล้เพล้ Ad9785a B8a3f52 Cf0b08a D4a2434 Gf7dcc8 Xf6cfa0 Sb8706a Q8a4f56|น้ำลึก A2f7f7a B1e5454 C7fd0b8 D17393c Gf0d8a8 Xa6e0cc S5a948e Q3a6b68
dragon|มังกรดำ A3b3a48 B5a586c Cb03a3a D221f2a Eb8b4c6 Gd0594a S8f8a9c Td9a84a Q545064 Lffb08a|มังกรคราม Ae8eef2 Bb0c4d4 C2f62a0 D2a3448 G5a9ad0 S8fc0e0 Q4a7aa8 Lcfeaff
bolt|สายฟ้าม่วง A5a3f8c B38285c Ce6a0f0 D241a3c G8a68c0 Xc8a8e8 Tdca0ec Lffe0ff|สายฟ้าแดง A8a2f33 B3a2a30 Cf6b23c D261c22 Gc05040 Xe8a090 Tf0a030
shade|นกฮูกหิมะ Adfe3ea B8f98ac C6a8fd0 D3a4256 Effffff Gb4bdce X8aa0cc Lffe08a|นกฮูกเปลือกไม้ A8a6444 B5a4030 Cd98a3a D36281f Ef3e6cc Gb08a5e Xa06a3c Lffe28a
elements|ราตรี A4a4a66 B33334a D24243a E6a6a88 Tc9c3a8|รุ่งสาง Af3d9d0 Bd0a090 D5a3f44 Efff4ee Td98a5a
moth|ผีเสื้อพระจันทร์ Abfe3c8 B6fae94 C3f8a7a D264a48 Ge3f3cf Xf0d98a Q9cc8b0|ผีเสื้อเพลิง Af0b070 Bb0603c Ca8322c D43221f Gf7d9a0 Xe8704a
fist|แดงชาด Aa8322e B7a2422 C2f4a70 D331c1c|ครามดำ A33435f B232f46 Ce0a03c D171d2a Ee6e6e0
ermine|คืนไร้จันทร์ A3b4254 B596684 C8a4f9a D1d212c Edfe5ee G2e3444 Xc88aa8|กุหลาบหิมะ Af8e6ea Be2a9b8 Cb85a7a D4a2a3a Gf0cfd8 Xd9607c Sf0d8e0 Qd98aa4 Lfff0f4
gecko|ตะวันตกดิน Ae0784a B8a3f5c C5fa8c8 D4a2438 Gf6c45a Xb04a7a|น้ำทะเล A4a7fd0 B2f4a90 Cf0a03c D1f2c54 G7fd8d0 Xe88ac0
sheriff|ดำเงิน A4a4a52 B2e2e36 C3f6fa8 D222228 F5a4640 G6d7684|ทุ่งหญ้า A8a9a5f B5c6a3f Ce0a03c D3c3a28 Ga88a64
bandit|โอเอซิส A3a7f86 B28525c Ce0863c Lffd08a|คืนทะเลทราย A4b3f6c B33294c Cd9a24a Ee6dcf0 Lffe6a0
midnight|กุหลาบดำ A3b2a33 Bb04a5e Cf0c4c8 G5a333f Xd9687c Se8cfd0 Lffdfe2|จันทร์เต็มดวง Ae6e8ee B8a94b8 C5f6a90 D3a4056 Gb8bfd2 X9fabd0
miner|ถ้ำคริสตัล A5f5a8c B433f68 C4fa0a8 F5f5560 G8a8696 X2f6a74 Lbff6ff|เหมืองทอง A7d6a3c B584a2a Ce0a83c Gc98a3c Xa86f24
rodeo|ฟ้าใส Af6f8fa C3b7fc4 Ge0c08a Xe0705a|ราตรีดาวตก A3a3450 B2a2640 Ce0a03c Efff3da G5a4f80 Xc04a6c
undertaker|แดงเลือดหมู A5a343c B3c242c Cd8a05a D261a1f G7a5058 Lffd8a0|ผ้าขาว Acfd3cf B8f9792 C5a8f7a D3c4442 F9a7a58 Ga9b2ac La6ffe0
captain|โจรสลัดแดง A8a2c30 B5f1f26 C2f3a50|ทะเลใต้ Ae8e2d2 Bb8ac92 C2f7f9a D4a4038 Efffaf0 Td9a03c
pilot|กองบินคราม A4a6288 B33455f Ce0a03c F5a5560 G8a92a0|ขั้วโลก Ad9d4c8 Ba39a88 C3f8fb0 D4a4640 F8a7f70 Gb8b4a6
bee|ผึ้งฟ้า A7fb8e6 B2f3f66 Cc3e0f6 D222c48 Gf0a03c T5f98d0|ผึ้งกุหลาบ Af0a0b8 B6a3a54 Cfbd6e0 D45283a Gf6d05a Te07a98
shroom|เห็ดเรืองแสง A3f7fc4 B2a5490 D33405a G5fa8a0 X9fd8f0 La6f6ff|เห็ดน้ำตาล Aa8703f B74492a Efbeed0 G8a9a5a Xd9a878
frog|กบลูกศรฟ้า A4a8fd8 B2f5fa0 Cf08a3c G8fd0f0|กบมะเขือเทศ Ae0653c C4a9ab0 Gf6a66a`;
  for (const l of TINTS.split('\n')) { const [id, ...t] = l.split('|'); H.WEAR[id].tints = t.map(q => { const [name, ...c] = q.split(/ (?=[A-Z][0-9a-f]{6})/), o = { name }; for (const v of c) o[v[0]] = '#' + v.slice(1).trim(); return o; }); }
  // ฮีโร่กับอาวุธที่เข้าชุด ใช้ตอนโชว์
  const BY = { ermine: 'หยิ่งผยอง claw', gecko: 'โลภ dagger', captain: 'โลภ sword', pilot: 'ตะกละ pistol', bee: 'ริษยา spear', shroom: 'เกียจคร้าน bell', frog: 'เกียจคร้าน lute', lion: 'หยิ่งผยอง gsword', serpent: 'ริษยา puppet', bull: 'โทสะ gaxe', bear: 'เกียจคร้าน lantern', toad: 'โลภ pistol', boar: 'ตะกละ hammer', fox: 'ราคะ bow', starmage: 'โลภ scepter', witch: 'ราคะ tome', frost: 'หยิ่งผยอง orb', phoenix: 'โทสะ torch', grave: 'เกียจคร้าน scythe', grove: 'ริษยา staff', clock: 'ตะกละ tome', crimson: 'โทสะ halberd', ronin: 'หยิ่งผยอง sword', sakura: 'ราคะ sword', oni: 'โทสะ mace', wave: 'เกียจคร้าน spear', dragon: 'หยิ่งผยอง halberd', bolt: 'ตะกละ dagger', shade: 'ริษยา sickle', elements: 'โลภ star', moth: 'ราคะ thread', fist: 'โทสะ knuckle', sheriff: 'โลภ pistol', bandit: 'โทสะ shotgun', midnight: 'หยิ่งผยอง pistol', miner: 'ตะกละ axe', rodeo: 'ราคะ whip', undertaker: 'เกียจคร้าน shotgun' };
  for (const id in BY) H.WEAR[id].by = BY[id].split(' '); H.THEMES = { sin: 'อัศวินเจ็ดบาป', mage: 'นักเวท', samurai: 'ซามูไร', ninja: 'นินจา', cowboy: 'คาวบอย', quest: 'นักผจญภัย' };
})();
