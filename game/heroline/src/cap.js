// cap.js — หมวกของระบบเดิมบนหัวใหม่: ตัวปั้นเดิมใส่หมวก วาดเฉพาะรูปทรงช่องหมวก แบ่งเป็นส่วนหลังหัว (ก่อนวาดหัว) และส่วนหน้า (หลังวาดหัว)
(function (root) {
  const L = root.AldriaHeroLine, CAPZ = 1.84;      // หัวใหม่ใหญ่กว่าเดิม หมวกจึงขยายตาม
  // รูปทรงบนหัวในมุมนี้ คิดครั้งเดียวใช้ทั้งส่วนหลังและส่วนหน้า   หัวไม่เอนตามตัว จึงใช้ซ้ำได้ทุกท่าที่หันมุมเดียวกัน
  function crown(H, h, p, ca, sa) {
    const id = [ca.toFixed(4), sa.toFixed(4), h.key].join(), was = h.crowns || (h.crowns = new Map()); let q = was.get(id); if (q) return q; const { M, s } = L.doll(H, h, p, ca, sa), V = H.V3, C = L.cam(H, ca, sa), back = q => [C[0] * q[0] + C[3] * q[1] + C[6] * q[2], C[1] * q[0] + C[4] * q[1] + C[7] * q[2], C[2] * q[0] + C[5] * q[1] + C[8] * q[2]], c = V.mv(C, V.add(s.neck, V.mv(s.H, [0, 0, 14.2 * 0.76])));
    L.sift(M, (b, o) => { const t = b[o + 23]; return t === 20 || t === L.SLOT.helmet || t > L.SLOT.weapon && L.onHead(H, s, back([b[o + 28], b[o + 29], b[o + 30]])); }); if (was.size > 40) was.clear();
    was.set(id, q = { b: M.b.slice(0, M.n * 32), n: M.n, far: c[1] + 2.5, x: -c[0] * CAPZ, y: -96.6 + (c[1] * 0.5 + c[2] * Math.sqrt(3) / 2) * CAPZ }); return q;
  }
  L.cap = (H, h, g, p, ca, sa, S, rear) => { const q = crown(H, h, p, ca, sa), M = h.CM || (h.CM = new H.Model()); M.reset(0); let n = 0, some = 0; for (let i = 0; i < q.n; i++) { const o = i * 32, t = q.b[o + 23]; if (t === 20 ? rear : (q.b[o + 29] > q.far) !== rear) continue; M.b.set(q.b.subarray(o, o + 32), n * 32); n++; if (t !== 20) some++; } M.n = n; if (some) L.blit(H, h, g, M, q.x, q.y, S, CAPZ); };
  // กรอบของหมวกเทียบคอ
  L.capEdge = (H, h, p, ca, sa, dx, dy, box) => { const q = crown(H, h, p, ca, sa); return L.edge(q.b, q.n, t => t !== 20, CAPZ, q.x + dx, q.y + dy, box); };
  // ใส่ลง kit ของตัวละคร   hides = หมวกบังผมแค่ไหน 0 ไม่บัง 1 ซ่อนปอยที่ทะลุ 2 เหลือหน้าม้า 3 ไม่เห็นผม
  L.capKit = (H, h, kit, still) => {
    const G = h.look.gear || {}, A = (h.layers.gear || {}).adds || []; kit.hat = !!G.helmet || A.some(a => (a.tag || a.slot) === 'helmet'); kit.hides = H.hides(G.helmet) || (kit.hat ? 1 : 0); kit.top = kit.hat || kit.extra;      // top = มีอะไรต้องวาดบนหัว
    // ท่าของหัวตั้งตรงเสมอ (การเอียงหัวทำที่ผืนผ้าใบใน body.js)
    let flat = null; const pose = P => { if (flat) return flat; const p = still(P), v = p.v.slice(); for (const i of [3, 4, 5, 6, 7, 8, 9, 10]) v[i] = 0; return flat = Object.assign({}, p, { v }); };
    kit.cap = (g, b, S, rear) => L.cap(H, h, g, pose(b.P0 || {}), b.ca, b.sa, S, rear); kit.capRoom = (P, ca, sa, dx, dy, box) => L.capEdge(H, h, pose(P), ca, sa, dx, dy, box);
  };
  L.CAPZ = CAPZ;
})(typeof self !== 'undefined' ? self : globalThis);
