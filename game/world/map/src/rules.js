// rules.js — กติกาของแผนที่โลก ไม่แตะ DOM รันใน node ได้: เคยไปโซนไหนแล้ว ค่าดาวหาง เวลาเจ้าถิ่น เส้นทางโค้ง กล้อง และผังจอ
(function (root) {
  const node = typeof module !== 'undefined' && module.exports, W = node ? require('../../src/atlas.js') : root.AldriaWorld;
  const M = root.AldriaWorldMap = root.AldriaWorldMap || {}, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const ZONES = W.ZONES, SEA = [12, 13, 15];                                     // โซนที่ไม่ได้อยู่บนแผ่นดินใหญ่

  // ---------------- โซนกับแมพ
  // รับได้ทั้งเลขโซน id แมพ ('z05_f2') และวัตถุ { map } หรือ { zone }
  const zoneOf = q => { if (q === null || q === undefined) return null; if (typeof q === 'number') return ZONES[q] ? q : null; if (typeof q === 'object') return zoneOf(q.map !== undefined ? q.map : q.zone); const m = W.MAPS[q]; if (m) return m.zone; const k = /^z(\d\d)/.exec(q); return k && ZONES[+k[1]] ? +k[1] : null; };
  const townOf = z => z ? ZONES[z].id + '_town' : 'z00_city';
  // seen = รายการ (หรือ Set หรือ {id: true}) ของแมพที่เคยเข้า   ใส่เลขโซนได้ = เคยไปทั้งโซนรวมเมือง
  const seenSet = seen => { const S = new Set(), add = q => { if (typeof q === 'number') { if (ZONES[q]) ZONES[q].maps.forEach(m => S.add(m)); } else if (W.MAPS[q]) S.add(q); }; if (!seen) return S; if (typeof seen[Symbol.iterator] === 'function') for (const q of seen) add(q); else for (const k in seen) if (seen[k]) add(k); return S; };
  const zoneSeen = (S, z) => ZONES[z].maps.some(m => S.has(m));
  const NEAR = ZONES.map(() => new Set()); for (const [a, b] of W.LINKS) { const m = W.MAPS[a.split('.')[0]].zone, n = W.MAPS[b.split('.')[0]].zone; if (m !== n) { NEAR[m].add(n); NEAR[n].add(m); } }
  const roads = []; NEAR.forEach((s, m) => { for (const n of s) if (m < n) roads.push([m, n]); });
  // ทางเดินจากโซนหนึ่งไปอีกโซน ผ่านโซนเลเวลต่ำก่อน   คืนรายการเลขโซน
  const route = (a, b) => { const D = ZONES.map(() => Infinity), P = [], left = new Set(ZONES.map(z => z.n)); D[a] = 0; while (left.size) { let c = -1; for (const n of left) if (c < 0 || D[n] < D[c]) c = n; left.delete(c); if (c === b || D[c] === Infinity) break; for (const n of NEAR[c]) { const k = D[c] + 10 + (n === b ? 0 : ZONES[n].n ? ZONES[n].lv[0] : 1); if (k < D[n]) { D[n] = k; P[n] = c; } } } if (D[b] === Infinity) return []; const R = [b]; while (R[0] !== a) R.unshift(P[R[0]]); return R; };
  const label = z => ZONES[z].n ? `Lv ${ZONES[z].lv[0]}–${ZONES[z].lv[1]}` : 'เมืองหลวง';
  // เทียบเลเวลผู้เล่น: easy สบาย  fit กำลังดี  hard ยาก  deadly เกิน 8 เลเวล (เกณฑ์เดียวกับป้ายหัวกะโหลกที่ประตู)
  const danger = (z, lv) => { if (!z || !lv) return null; const [a, b] = ZONES[z].lv; return lv > b + 3 ? 'easy' : lv >= a - 1 ? 'fit' : lv >= a - 8 ? 'hard' : 'deadly'; };

  // ---------------- สถานีดาวหาง
  // ค่าโดยสาร: ระยะบนแผนที่ (0-100) × เลเวลเมืองปลายทาง   กลับเมืองหลวงถูกเสมอ ผู้เล่นใหม่จ่ายไหว และไม่มีใครติดอยู่ไกลบ้าน
  const FARE = { base: 20, step: 1.6, home: 0.5 }, dist = (a, b) => Math.hypot(ZONES[a].at[0] - ZONES[b].at[0], ZONES[a].at[1] - ZONES[b].at[1]);
  const fare = (a, b) => { if (a === null || a === b) return 0; const lv = Math.max(ZONES[a].n ? ZONES[a].lv[0] : 1, ZONES[b].n ? ZONES[b].lv[0] : 1), v = (FARE.base + dist(a, b) * FARE.step) * (1 + lv / 14) * (b ? 1 : FARE.home); return Math.round(v / 5) * 5; };
  // ไปเมืองนี้ได้ไหม   { ok, why, price }
  const canFly = (from, to, S, gold) => { const price = fare(from, to); if (from === to) return { ok: false, why: 'here', price: 0 }; if (!S.has(townOf(to))) return { ok: false, why: 'unseen', price }; if (gold !== undefined && gold !== null && gold < price) return { ok: false, why: 'gold', price, need: price - gold }; return { ok: true, price }; };

  // ---------------- เจ้าถิ่น   v = วินาทีที่เหลือ, true หรือ 0 = เกิดแล้ว, { at: เวลาแบบ Date.now() }
  const bossLeft = (v, now) => { if (v === null || v === undefined) return null; if (v === true) return 0; if (typeof v === 'object') return v.up ? 0 : v.at ? Math.max(0, (v.at - now) / 1000) : null; return Math.max(0, +v || 0); };
  const bossText = s => s === null ? null : s <= 0 ? 'ออกมาแล้ว' : s < 60 ? `เกิดอีก ${Math.ceil(s)} วินาที` : `เกิดอีก ${Math.ceil(s / 60)} นาที`;

  // ---------------- ภารกิจ: { name, zone หรือ map, goal, n, need, done }
  const questsAt = (Q, z) => (Q || []).filter(q => zoneOf(q) === z);

  // ---------------- ดาวหาง: โค้งขึ้นไปเหนือเส้นตรง   t 0..1 → [x, y, มุมหัว]
  const arc = (a, b, t, lift) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), side = Math.max(0, 1 - Math.abs(b[0] - a[0]) / (d * 0.6 + 1)) * Math.min(260, d * 0.5) * (b[1] < a[1] ? 1 : -1), c = [(a[0] + b[0]) / 2 + side, Math.min(a[1], b[1]) - (lift === undefined ? Math.abs(b[0] - a[0]) * 0.35 + 60 : lift)], u = 1 - t, x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], y = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]; return [x, y, Math.atan2(2 * u * (c[1] - a[1]) + 2 * t * (b[1] - c[1]), 2 * u * (c[0] - a[0]) + 2 * t * (b[0] - c[0]))]; };
  const FLY = 1.6, FLYT = { rise: 0.22, land: 1.3 };                              // วินาที: ออกตัว ลงถึงพื้น

  // ---------------- ผังแผนที่ตามรูปจอ: จอตั้งแผนที่สูง จอนอนแผนที่กว้าง โซนจึงไม่เบียดกันทั้งสองแบบ
  const AREA = 3.1e6, layout = (vw, vh) => { const asp = clamp(Math.round(vw / vh * 20) / 20, 0.45, 2.5), w = Math.round(Math.sqrt(AREA * asp)), h = Math.round(AREA / w), mx = 128, mt = asp > 1.2 ? 185 : 250, mb = asp > 1.2 ? 118 : 190; return { asp, w, h, at: q => [mx + (q[0] - 8) / 83 * (w - mx * 2), mt + (q[1] - 6) / 78 * (h - mt - mb)], id: asp.toFixed(2) }; };
  // กล้อง: s = พิกเซลจอต่อหน่วยแผนที่  x y = จุดกลางจอบนแผนที่   ลากเลยขอบได้นิดเดียว
  // I = ขอบจอที่ถูกเมนูบัง { t, r, b, l }   แผนที่ทั้งใบพอดีกับส่วนที่เหลือ
  const NO = { t: 0, r: 0, b: 0, l: 0 }, fit = (L, vw, vh, I) => { I = I || NO; return Math.min((vw - I.l - I.r) / L.w, (vh - I.t - I.b) / L.h); }, ZOOM = 4.2;
  // J = ส่วนที่การ์ดบังเพิ่ม เลื่อนได้ไกลขึ้นโดยไม่เปลี่ยนซูมต่ำสุด
  const hold = (c, L, vw, vh, I, J) => { I = I || NO; const f = fit(L, vw, vh, I), s = clamp(c.s, f, f * ZOOM); if (J) I = { t: I.t, l: I.l, r: Math.max(I.r, J.r), b: Math.max(I.b, J.b) }; const ex = (I.l - I.r) / 2 / s, ey = (I.t - I.b) / 2 / s, hw = (vw - I.l - I.r) / 2 / s, hh = (vh - I.t - I.b) / 2 / s, k = 24 / s, one = (v, h, w) => h * 2 >= w - 1 ? w / 2 : clamp(v, h - k, w - h + k); return { s, x: one(c.x + ex, hw, L.w) - ex, y: one(c.y + ey, hh, L.h) - ey }; };
  // ซูมโดยให้จุด (px, py) บนจออยู่ที่เดิม
  const zoomAt = (c, k, px, py, vw, vh) => { const wx = c.x + (px - vw / 2) / c.s, wy = c.y + (py - vh / 2) / c.s, s = c.s * k; return { s, x: wx - (px - vw / 2) / s, y: wy - (py - vh / 2) / s }; };
  // โซนที่แตะโดน: ใกล้สุดในวงรี (วงขั้นต่ำ 24 พิกเซลจอ ใหญ่พอสำหรับนิ้ว)
  const hit = (L, c, vw, vh, px, py, R) => { let best = null, bd = 1; for (const z of ZONES) { const [x, y] = L.at(z.at), sx = (x - c.x) * c.s + vw / 2, sy = (y - 34 - c.y) * c.s + vh / 2, r = R && R[z.n]; if (r && px >= r[0] - 4 && px <= r[2] + 4 && py >= r[1] - 4 && py <= r[3] + 4) return z.n; const d = Math.hypot((px - sx) / Math.max(24, 112 * c.s), (py - sy) / Math.max(24, 100 * c.s)); if (d < bd) { bd = d; best = z.n; } } return best; };
  // วางป้ายชื่อไม่ให้ทับกัน   B = [{ x, y (กลางบน), w, h, k: ลำดับความสำคัญ }]  ขยับขึ้นลงทีละนิด แล้วค่อยขยับข้าง
  const place = (B, vw, vh, pad, x0) => { const P = B.map((b, i) => ({ i, x: b.x, y: b.y, w: b.w, h: b.h })), g = pad === undefined ? 3 : pad; for (const q of P) if (vw) q.x = clamp(q.x, (x0 || 0) + q.w / 2 + 4, vw - q.w / 2 - 4); for (let n = 0; n < 60; n++) { let moved = false; if (vw) for (const q of P) q.y = Math.min(q.y, vh - q.h - 1); for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j], ox = (a.w + b.w) / 2 + g - Math.abs(a.x - b.x), oy = (a.y < b.y ? a.y + a.h - b.y : b.y + b.h - a.y) + g; if (ox <= 0 || oy <= 0) continue; moved = true; if (oy <= ox * 1.6) { const d = (oy / 2 + 0.2) * (a.y < b.y || (a.y === b.y && i < j) ? 1 : -1); a.y -= d; b.y += d; } else { const d = (ox / 2 + 0.2) * (a.x <= b.x ? 1 : -1); a.x -= d; b.x += d; } } if (!moved) break; } return P; };

  Object.assign(M, { R: { ZONES, SEA, roads, near: NEAR, zoneOf, townOf, seenSet, zoneSeen, route, label, danger, FARE, dist, fare, canFly, bossLeft, bossText, questsAt, arc, FLY, FLYT, layout, fit, ZOOM, hold, zoomAt, hit, place, clamp, lerp } });
  if (node) module.exports = M;
})(typeof self !== 'undefined' ? self : globalThis);
