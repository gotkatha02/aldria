// suit.js — ชุดของระบบเดิมบนตัวใหม่: ให้ตัวปั้นเดิมใส่ชุดในสัดส่วนที่ปรับให้ใกล้ตัวใหม่ แล้ววาดเฉพาะรูปทรงของช่องเสื้อ กางเกง โล่ และปีกบวก
(function (root) {
  const L = root.AldriaHeroLine, FIT = { leg: 0.8, tall: 1.2, arm: 0.9 }, Z = 1.44, SLOT = { helmet: 1, top: 2, bottom: 3, shield: 4, weapon: 5, accessory: 6, plus: 7 };
  // ตัวปั้นเดิมในสัดส่วน FIT: M = รูปทรงทั้งหมด (ช่องอยู่ที่ b[o + 23]) s = กระดูก
  L.doll = (H, h, p, ca, sa) => { H.fitBody(FIT); h.view3 = [ca, sa]; try { const M = h.build(p, true); return { M, s: H.solve(p, h.look.sex) }; } finally { h.view3 = null; H.fitBody(); } };
  L.suit = (H, h, g, p, ca, sa, S) => { const { M } = L.doll(H, h, p, ca, sa); L.sift(M, (b, o) => { const t = b[o + 23]; return t === SLOT.top || t === SLOT.bottom || t === SLOT.shield || t === SLOT.plus; }); L.blit(H, h, g, M, 0, 0, S, Z); };
  // มือของชุดอยู่คนละที่กับมือของตัววาดเอง: เลื่อนอาวุธตาม
  L.regrip = (H, h, p, W) => { const a = H.solve(p, h.look.sex); H.fitBody(FIT); let b; try { b = H.solve(p, h.look.sex); } finally { H.fitBody(); } const m = h.w.main, o = m === 'r' ? 'l' : 'r'; return W.map(w => { if (w.at !== 'hand') return w; const n = h.w.carry === 'worn' ? (w.i ? 'l' : 'r') : w.i ? o : m, u = L.cv(a.hands[n][0]), q = b.hands[n][0], v = [-q[0] * Z, -q[2] * Z * 0.944, q[1] * Z]; return Object.assign({}, w, { o: w.o.map((x, i) => x + v[i] - u[i]) }); }); };
  // ใส่ลง kit ของตัวละคร (เรียกจาก hero.js ทุกครั้งที่เปลี่ยนชุด)   worn = { top, bottom } ช่องไหนมีของ
  L.suitKit = (H, h, kit, still) => {
    const G = h.look.gear || {}, A = (h.layers.gear || {}).adds || [], has = n => !!G[n] || A.some(a => a.slot === n); kit.worn = { top: has('top'), bottom: has('bottom'), shield: has('shield') }; kit.suit = kit.worn.top || kit.worn.bottom;
    kit.regrip = P => L.regrip(H, h, still(P), P.W || []); kit.wear = (g, P, ca, sa, S) => L.suit(H, h, g, still(P), ca, sa, S);
  };
  Object.assign(L, { FIT, SUITZ: Z, SLOT });
})(typeof self !== 'undefined' ? self : globalThis);
