// suit.js — ชุดของระบบเดิมบนตัวใหม่: ตัวปั้นเดิมใส่ชุดตามปกติ แล้วทุกรูปทรงย้ายจากกระดูกเดิมมาเกาะกระดูกของตัวใหม่ (ไหล่ ศอก มือ สะโพก เข่า เท้า คอ จุดเดียวกับที่ตัววาดเองใช้)
// พร้อมอ้วนขึ้นตามความหนาของตัวใหม่ ชุดทุกชุดจึงใส่ได้โดยไม่ต้องแก้ทีละชุด และครึ่งตัวที่ไม่ได้ใส่อะไรใช้ชุดประจำตัวที่วาดเองได้พอดี
(function (root) {
  const L = root.AldriaHeroLine, Z = 1.44, VZ = 0.944, SLOT = { helmet: 1, top: 2, bottom: 3, shield: 4, weapon: 5, accessory: 6, plus: 7, fx: 8, more: 9 };
  // อ้วนขึ้นกี่เท่ารอบแกนกระดูก  อก [ข้าง, ลึก] ไล่จากเอวขึ้นคอ
  const FAT = { arm: 1.22, fore: 1.3, hand: 1.42, thigh: 1.16, shin: 1.34, foot: 1.66, waist: [1.16, 1.2], chest: [1.24, 1.28], neck: [1.26, 1.26] }, HIPIN = 0.55;
  const T = 0, AR = 1, AL = 2, LR = 3, LL = 4, HD = 5;      // ครอบครัวกระดูก: ลำตัว แขนขวา แขนซ้าย ขาขวา ขาซ้าย หัว
  const inv = q => [-q[0] / Z, q[2] / Z, -q[1] / (Z * VZ)];
  let V = null; const near = (p, a, b) => { const d = V.sub(b, a), n = V.dot(d, d) || 1, t = Math.max(0, Math.min(1, V.dot(V.sub(p, a), d) / n)); return V.len(V.sub(p, V.add(a, V.mul(d, t)))); };
  // หมุนทิศ a ไปทิศ b ทางที่สั้นที่สุด
  const turn = (a, b) => { const v = V.cross(a, b), c = V.dot(a, b), k = 1 / (1 + Math.max(c, -0.98)), [x, y, z] = v; return [c + x * x * k, x * y * k - z, x * z * k + y, x * y * k + z, c + y * y * k, y * z * k - x, x * z * k - y, y * z * k + x, c + z * z * k]; };
  // ท่อนกระดูก: จุดบนท่อนเดิม -> ท่อนใหม่  k = ความหนา  ยาวเกินปลายเลื่อนไปตามจริง
  const grow = (r, k, r0) => 1 + (k - 1) * Math.max(0.12, Math.min(1, (r0 * 1.7 - r) / (r0 * 0.7)));      // ของที่หนาอยู่แล้ว (กางเกงพอง แขนเสื้อกว้าง) อ้วนขึ้นน้อยกว่าของบาง
  const bone = (a, b, a2, b2, k, r0) => { const l = V.len(V.sub(b, a)) || 1, l2 = V.len(V.sub(b2, a2)) || 1, u = V.mul(V.sub(b, a), 1 / l), u2 = V.mul(V.sub(b2, a2), 1 / l2), R = turn(u, u2), s = l2 / l; return { a, b, u, R, k, s, r0, at(p) { const d = V.sub(p, a), t = V.dot(d, u), r = V.sub(d, V.mul(u, t)), x = t < 0 ? t * k : t > l ? l2 + (t - l) * k : t * s; return V.add(V.add(a2, V.mul(u2, x)), V.mul(V.mv(R, r), k)); }, size: (h, p, r) => { const c = V.dot(h, u), q = grow(r, k, r0); return Math.sqrt(c * c * s * s + (1 - c * c) * q * q); } }; };
  // กระดูกเดิม s กับท่าของตัวใหม่ P -> ตัวย้ายของแต่ละส่วน
  function rig(s, P) {
    const j = { r: s.arms.find(a => a.sgn > 0), l: s.arms.find(a => a.sgn < 0) }, A2 = i => P.ra[i].map(inv), L2 = i => P.rl[i].map(inv), out = { fam: [], s }, mid = V.mul(V.add(inv(P.rl[0][0]), inv(P.rl[1][0])), 0.5), hip2 = V.add(mid, [0, 0, 1]), R = P.R, nk2 = inv([R.hx + R.lx * 1.13, -84.3 + R.drop + R.dip * 1.13, R.hz + R.lz * 1.13]);
    for (const [f, a, i] of [[AR, j.r, 1], [AL, j.l, 0]]) { const [S2, E2, H2] = A2(i), d = V.unit(V.sub(a.ha, a.el)), d2 = V.unit(V.sub(H2, E2)); out.fam[f] = { segs: [bone(a.sj, a.el, S2, E2, FAT.arm, 3.6), bone(a.el, V.sub(a.ha, V.mul(d, 1.2)), E2, V.sub(H2, V.mul(d2, 1.2)), FAT.fore, 3.1), bone(V.sub(a.ha, V.mul(d, 1.2)), V.add(a.ha, V.mul(d, 1.4)), V.sub(H2, V.mul(d2, 1.6)), V.add(H2, V.mul(d2, 1.9)), FAT.hand, 2.9)], rho: 3.2 }; }
    s.legs.forEach((l, n) => { const i = n ? 0 : 1, q = L2(i), A = V.mm(l.F, V.rx(l.tp)), f = v => V.add(l.an, V.mv(A, v)), hj2 = V.add(mid, V.mul(V.sub(q[0], mid), HIPIN)); out.fam[n ? LL : LR] = { segs: [bone(l.hj, l.kn, hj2, q[1], FAT.thigh, 4), bone(l.kn, l.an, q[1], q[2], FAT.shin, 3.3), bone(f([0, -2.4, -1]), f([0, 6.4, -1.4]), q[4], q[3], FAT.foot, 2.8)], rho: 3.9 }; });
    // ลำตัว: ด้านข้างกับด้านลึกหนาไม่เท่ากัน ใต้สะโพก (กระโปรง ชายเสื้อ) ยาวตามขาใหม่
    const l = V.len(V.sub(s.neck, s.hip)), u = V.mul(V.sub(s.neck, s.hip), 1 / l), l2 = V.len(V.sub(nk2, hip2)), u2 = V.mul(V.sub(nk2, hip2), 1 / l2), Rt = turn(u, u2), side = V.col(s.U, 0), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], fat = t => t < 0.15 ? FAT.waist : t < 0.55 ? mix(FAT.waist, FAT.chest, (t - 0.15) / 0.4) : t < 0.85 ? FAT.chest : FAT.neck;
    const low = (V.len(V.sub(hip2, V.mul(V.add(L2(0)[2], L2(1)[2]), 0.5))) + 2) / (V.len(V.sub(s.hip, V.mul(V.add(s.legs[0].an, s.legs[1].an), 0.5))) + 2);
    out.fam[T] = { a: s.hip, b: s.neck, rho: 7, torso: { u, R: Rt, at(p) { const d = V.sub(p, s.hip), t = V.dot(d, u), r = V.sub(d, V.mul(u, t)), k = fat(t / l), x = V.dot(r, side), q = V.add(V.mul(side, x * k[0]), V.mul(V.sub(r, V.mul(side, x)), k[1])), y = t < 0 ? t * low : t > l ? l2 + (t - l) * 1.1 : t * l2 / l; return V.add(V.add(hip2, V.mul(u2, y)), V.mv(Rt, q)); }, size(h, p) { const t = V.dot(V.sub(p, s.hip), u), k = fat(t / l), a = V.dot(h, u), b = V.dot(h, side), c = Math.max(0, 1 - a * a - b * b), y = t < 0 ? low : l2 / l; return Math.sqrt(a * a * y * y + b * b * k[0] * k[0] + c * k[1] * k[1]); }, r: p => { const k = fat(V.dot(V.sub(p, s.hip), u) / l); return (k[0] + k[1]) / 2; } } };
    // กางเกงและกระโปรงที่คร่อมสองขา: ห้อยตรงจากสะโพก ไม่เอนตามอก
    const bs = out.side = V.col(s.B, 0), kw = FAT.waist, down = d => d < 0 ? low : 1.05; out.pelvis = { R: [1, 0, 0, 0, 1, 0, 0, 0, 1], at(p) { const d = V.sub(p, s.hip), f = [d[0], d[1], 0], x = V.dot(f, bs), q = V.add(V.mul(bs, x * kw[0]), V.mul(V.sub(f, V.mul(bs, x)), kw[1])); return V.add(V.add(hip2, q), [0, 0, d[2] * down(d[2])]); }, size(h, p) { const a = h[2], b = V.dot(h, bs), c = Math.max(0, 1 - a * a - b * b), y = down(p[2] - s.hip[2]); return Math.sqrt(a * a * y * y + b * b * kw[0] * kw[0] + c * kw[1] * kw[1]); }, r: () => (kw[0] + kw[1]) / 2 };
    out.mid = V.mul(V.add(s.legs[0].an, s.legs[1].an), 0.5); return out;
  }
  // ของชิ้นนี้อยู่บนหัวไหม (มงกุฎ ต่างหู วงแหวน ของช่องอื่นที่ลอยรอบหัว) ถ้าใช่ cap.js วาด
  L.onHead = (H, s, c) => { if (H) V = H.V3; return c[2] > s.neck[2] + 1.5 && V.len(V.sub(c, V.add(s.neck, V.mv(s.H, [0, 0, 9])))) < 13; };
  const mid = (b, o) => b[o] === 0 ? [(b[o + 4] + b[o + 7]) / 2, (b[o + 5] + b[o + 8]) / 2, (b[o + 6] + b[o + 9]) / 2] : [b[o + 4], b[o + 5], b[o + 6]];
  // รูปทรงนี้ใกล้ครอบครัวไหนที่สุด (ระยะเทียบความหนา)
  function vote(G, c, tag, armed) {
    if (tag === SLOT.shield) return armed ? AL : T; const f = G.fam, d = k => Math.min(...f[k].segs.map(q => near(c, q.a, q.b))) / f[k].rho, can = tag === SLOT.top ? [AR, AL] : tag === SLOT.bottom ? [LR, LL] : [AR, AL, LR, LL], low = tag === SLOT.bottom; let best = T, m = (low ? Math.min(near(c, G.s.hip, G.mid) / 8, near(c, f[T].a, f[T].b) / 7) : near(c, f[T].a, f[T].b) / f[T].rho); if (tag > SLOT.weapon && L.onHead(null, G.s, c)) return HD;
    for (const k of can) { const q = d(k); if (q < m) { m = q; best = k; } } return best;
  }
  // ย้ายรูปทรงทั้งหมดของ M (แกนตัวละคร ยังไม่หมุนเข้ากล้อง) ไปเกาะตัวใหม่
  L.refitShapes = (H, M, s, P, armed) => {
    V = H.V3; M.arm = new Uint8Array(M.n); const b = M.b, G = rig(s, P), F = new Uint8Array(M.n), group = new Map(); for (let i = 0; i < M.n; i++) { const o = i * 32, tag = b[o + 23]; if (tag < 2 || tag === SLOT.weapon) continue; F[i] = vote(G, mid(b, o), tag, armed); const id = b[o + 2] * 16 + tag; let q = group.get(id); if (!q) group.set(id, q = [0, 0, 0, 0, 0, 0]); q[F[i]]++; }
    // ชิ้นเดียวกันไปด้วยกัน: ผ้าที่คร่อมสองขาหรือสองแขน และชิ้นที่ส่วนใหญ่อยู่บนตัว ใช้ลำตัว
    for (const q of group.values()) { const n = q.reduce((x, y) => x + y, 0), best = q.indexOf(Math.max(...q)); q.to = n < 2 ? -1 : q[LR] && q[LL] || q[AR] && q[AL] || q[T] >= n * 0.4 ? T : best; }
    // ผ้าคลุมของระบบเดิมเป็นท่อนกลมเรียงกัน: ทำให้แบน กว้าง และกลืนกันเป็นผืนเดียว
    for (let i = 0; i < M.n; i++) { const o = i * 32, q = group.get(b[o + 2] * 16 + b[o + 23]); if (q && q.to === T && b[o + 23] === SLOT.top && b[o] === 0 && b[o + 15] > 1 && b[o + 15] < 2.2) q.strip = (q.strip || 0) + 1; }
    for (const q of group.values()) q.cloth = q.strip >= 9;
    for (let i = 0; i < M.n; i++) {
      const o = i * 32, tag = b[o + 23]; if (tag < 2 || tag === SLOT.weapon) continue; const q = group.get(b[o + 2] * 16 + tag), f = q.to >= 0 ? q.to : F[i]; if (f === HD) { b[o + 23] = 10 + tag; continue; }
      const c = mid(b, o), fam = G.fam[f]; let B = f === T && tag === SLOT.bottom ? G.pelvis : fam.torso; M.arm[i] = 0; if (!B) { let m = 1e9; for (const g of fam.segs) { const d = near(c, g.a, g.b); if (d < m) { m = d; B = g; } } if (f === AR || f === AL) M.arm[i] = B === fam.segs[0] ? 0 : f === AL ? 1 : 2; } const put = (k, p) => { b[o + k] = p[0]; b[o + k + 1] = p[1]; b[o + k + 2] = p[2]; }, get = k => [b[o + k], b[o + k + 1], b[o + k + 2]], fat = B.r ? B.r(c) : 0, big = r => fat || grow(r, B.k, B.r0), soft = q.cloth;
      if (b[o] === 0) { const p = get(4), q2 = get(7), l = V.len(V.sub(q2, p)) || 1, p2 = B.at(p), r2 = B.at(q2), e = V.len(V.sub(r2, p2)) / l; put(4, p2); put(7, r2); b[o + 10] *= big(b[o + 10]) * (soft ? 1.28 : 1); b[o + 11] *= big(b[o + 11]) * (soft ? 1.36 : 1); if (b[o + 15]) { let n = V.mv(B.R, get(12)); if (soft) { const d = V.unit(V.sub(r2, p2)); n = V.sub(n, V.mul(d, V.dot(n, d))); if (V.len(n) < 0.3) n = V.cross(d, G.side); n = V.unit(n); b[o + 15] *= 1.75; } put(12, n); } if (b[o + 24] >= 0) { b[o + 25] *= e; b[o + 26] *= e; } }
      else { put(4, B.at(c)); const cut = b[o + 24]; for (let k = 0; k < 3; k++) { const h = get(7 + k * 3); let z = B.size(h, c, b[o + 16 + k]); if (B === G.pelvis && b[o] === 1 && Math.abs(h[2]) < 0.6) { const m = Math.abs(V.dot(h, G.side)) > 0.7 ? 10.6 : 8.8, r = b[o + 16 + k] * z; if (r > m) z *= (m + (r - m) * 0.2) / r; } b[o + 16 + k] *= z; put(7 + k * 3, V.mv(B.R, h)); if (cut === k) { b[o + 25] *= z; b[o + 26] *= z; } } b[o + 19] *= fat || B.k; }
      const w = fat || B.k; b[o + 3] *= w * (soft ? 1.6 : 1); if (b[o + 20]) b[o + 21] *= w;
    } return M;
  };
  // หมุนเข้ากล้อง และคิดกรอบของแต่ละรูปทรงใหม่
  const face = (M, C) => { const b = M.b, rot = (o, k) => { const p = V.mv(C, [b[o + k], b[o + k + 1], b[o + k + 2]]); b[o + k] = p[0]; b[o + k + 1] = p[1]; b[o + k + 2] = p[2]; }; for (let i = 0; i < M.n; i++) { const o = i * 32; rot(o, 4); rot(o, 7); if (b[o] === 0) { if (b[o + 15]) rot(o, 12); } else { rot(o, 10); rot(o, 13); } const c = mid(b, o), r = b[o] === 0 ? Math.hypot(b[o + 7] - b[o + 4], b[o + 8] - b[o + 5], b[o + 9] - b[o + 6]) / 2 + Math.max(b[o + 10], b[o + 11]) + 1 : (b[o] === 1 ? Math.max(b[o + 16], b[o + 17], b[o + 18]) : Math.hypot(b[o + 16], b[o + 17], b[o + 18]) + b[o + 19]) + 1; b[o + 28] = c[0]; b[o + 29] = c[1]; b[o + 30] = c[2]; b[o + 31] = r; } return M; };

  // ตัวปั้นเดิมใส่ชุดครบในท่า p  M = รูปทรงทั้งหมด (ช่องอยู่ที่ b[o + 23]) s = กระดูก   กล้องหมุนตาม ca sa หรือ 'flat' = แกนตัวละคร
  L.doll = (H, h, p, ca, sa) => { const d = h.dir; h.view3 = ca === 'flat' ? ca : [ca, sa]; if (ca === 'flat') h.dir = -Math.PI / 2; for (const n in h.layers) for (const a of h.layers[n].adds || []) { const t = a.tag || a.slot; if (!(t in H.TAGS)) H.TAGS[t] = t === 'fx' ? SLOT.fx : SLOT.more; } try { return { M: h.build(p, true), s: H.solve(p, h.look.sex) }; } finally { h.view3 = null; h.dir = d; } };
  // ท่ายืน เดิน วิ่ง ของตัวใหม่ไม่บิดสะโพกกับไหล่ ชุดจึงใช้ท่าเดียวกัน
  const calm = P => { const p = P.src; if (!/^(idle|walk|run)$/.test(P.clip)) return p; const v = p.v.slice(); for (const i of [3, 4, 5, 7, 8]) v[i] = 0; return Object.assign({}, p, { v }); };
  // รูปทรงของชุดในท่านี้ พร้อมวาด (คิดครั้งเดียวต่อภาพ)
  function worn(H, h, P, ca, sa) { const was = h.suitOf; if (was && was.P === P && was.ca === ca && was.sa === sa) return was; const p = calm(P), { M, s } = L.doll(H, h, p, 'flat'), W = h.SM || (h.SM = new H.Model()); L.refitShapes(H, M, s, P, h.armed); face(M, L.cam(H, ca, sa)); const a = V.mv(L.cam(H, ca, sa), inv([P.R.hx + P.R.lx * 0.6, -66, P.R.hz + P.R.lz * 0.6])); return h.suitOf = { P, ca, sa, n: M.n, b: M.b.slice(0, M.n * 32), arm: M.arm, M: W, deep: a[1] }; }
  // กรอบบนจอของรูปทรงใน b (n ชิ้น) ที่ช่องอยู่ใน ok   ขยาย z เท่า เลื่อน dx dy
  L.edge = (b, n, ok, z, dx, dy, box) => { const put = (o, k, r) => { const x = b[o + k] * z + dx, y = -(b[o + k + 1] * 0.5 + b[o + k + 2] * 0.8660254) * z + dy; r = r * z + 1; if (x - r < box[0]) box[0] = x - r; if (y - r < box[1]) box[1] = y - r; if (x + r > box[2]) box[2] = x + r; if (y + r > box[3]) box[3] = y + r; }; for (let i = 0; i < n; i++) { const o = i * 32; if (!ok(b[o + 23])) continue; if (b[o] === 0) { put(o, 4, b[o + 10]); put(o, 7, b[o + 11]); } else put(o, 28, b[o + 31] - 1); } return box; };
  // มือกับปลายแขนที่กำอาวุธอยู่หน้าตัว วาดทับอาวุธอีกครั้งให้เห็นว่ากำด้ามจริง   who = [0 = มือซ้าย, 1 = มือขวา]
  L.suitHands = (H, h, g, P, ca, sa, S, who) => { const K = worn(H, h, P, ca, sa), M = K.M; M.reset(0); let n = 0; for (let i = 0; i < K.n; i++) if (K.arm[i] && who.includes(K.arm[i] - 1) && K.b[i * 32 + 23] === SLOT.top) { M.b.set(K.b.subarray(i * 32, i * 32 + 32), n * 32); n++; } M.n = n; L.blit(H, h, g, M, 0, 0, S, Z); };
  // วาดเฉพาะช่องใน tags   side: 1 = เฉพาะส่วนที่อยู่หลังตัว (ผ้าคลุม) 2 = ที่เหลือ 0 = ทั้งหมด
  L.suit = (H, h, g, P, ca, sa, S, tags, side) => { const K = worn(H, h, P, ca, sa), M = K.M; M.reset(0); let n = 0; for (let i = 0; i < K.n; i++) { const o = i * 32, t = K.b[o + 23]; if (!tags.includes(t) || side && (K.b[o + 29] > K.deep + 4.6) !== (side === 1)) continue; M.b.set(K.b.subarray(o, o + 32), n * 32); n++; } M.n = n; L.blit(H, h, g, M, 0, 0, S, Z); return n; };
  // ใส่ลง kit ของตัวละคร (เรียกจาก hero.js ทุกครั้งที่เปลี่ยนชุด)   worn = ช่องไหนมีของ  extra = ของติดตัว ดาวโคจร ออร่า
  L.suitKit = (H, h, kit, still) => {
    const G = h.look.gear || {}, A = [].concat(...Object.values(h.layers).map(l => l.adds || [])), has = n => !!G[n] || A.some(a => (a.tag || a.slot) === n); kit.worn = { top: has('top'), bottom: has('bottom'), shield: has('shield') && h.shielded }; kit.suit = kit.worn.top || kit.worn.bottom; kit.extra = kit.worn.shield || A.some(a => !/^(helmet|top|bottom|shield|weapon)$/.test(a.tag || a.slot));
    kit.room = (P, ca, sa, box) => { still(P); const K = worn(H, h, P, ca, sa); return L.edge(K.b, K.n, t => t > 1 && t < 10 && t !== SLOT.weapon, Z, 0, 0, box); };
    kit.hands = (g, P, ca, sa, S, who) => L.suitHands(H, h, g, P, ca, sa, S, who);
    const MORE = [SLOT.shield, SLOT.accessory, SLOT.plus, SLOT.fx, SLOT.more]; kit.wear = (g, P, ca, sa, S, what, side) => { still(P); return L.suit(H, h, g, P, ca, sa, S, what === 'top' ? [SLOT.top, ...MORE] : what === 'bottom' ? [SLOT.bottom] : what === 'more' ? MORE : [SLOT.top, SLOT.bottom, ...MORE], side); };
  };
  Object.assign(L, { FAT, SUITZ: Z, SLOT });
})(typeof self !== 'undefined' ? self : globalThis);
