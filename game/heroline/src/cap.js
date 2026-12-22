// cap.js — หมวกของระบบเดิมบนหัวใหม่: ตัวปั้นเดิมใส่หมวก วาดเฉพาะรูปทรงช่องหมวก แบ่งเป็นส่วนหลังหัว (ก่อนวาดหัว) และส่วนหน้า (หลังวาดหัว)
(function (root) {
  const L = root.AldriaHeroLine, CAPZ = 1.84;      // หัวใหม่ใหญ่กว่าเดิม หมวกจึงขยายตาม
  L.cap = (H, h, g, p, ca, sa, S, rear) => { const { M, s } = L.doll(H, h, p, ca, sa), V = H.V3, c = V.mv(L.cam(H, ca, sa), V.add(s.neck, V.mv(s.H, [0, 0, 14.2 * 0.76]))); L.sift(M, (b, o) => { const t = b[o + 23]; return (t === L.SLOT.helmet) && (b[o + 29] > c[1] + 2.5) === rear; }); L.blit(H, h, g, M, -c[0] * CAPZ, -96.6 + (c[1] * 0.5 + c[2] * Math.sqrt(3) / 2) * CAPZ, S, CAPZ); };
  // ใส่ลง kit ของตัวละคร   hides = หมวกบังผมแค่ไหน 0 ไม่บัง 1 ซ่อนปอยที่ทะลุ 2 เหลือหน้าม้า 3 ไม่เห็นผม
  L.capKit = (H, h, kit, still) => {
    const G = h.look.gear || {}, A = (h.layers.gear || {}).adds || []; kit.hat = !!G.helmet || A.some(a => a.slot === 'helmet'); kit.hides = H.hides(G.helmet) || (kit.hat ? 1 : 0);
    kit.cap = (g, b, S, rear) => { const p = still(b.P0 || {}), q = Object.assign({}, p, { v: p.v.slice() }); for (const i of [3, 4, 5, 6, 7, 8, 9, 10]) q.v[i] = 0; L.cap(H, h, g, q, b.ca, b.sa, S, rear); };
  };
  L.CAPZ = CAPZ;
})(typeof self !== 'undefined' ? self : globalThis);
