// z06 บึงหิ่งห้อย: ตัวช่วยวางแมพ ใช้ร่วมกัน 3 แมพ (ทางไม้คดเคี้ยว โคมทุก 8-10 ก้าว ท่าหน้าบันได)
(function (root) {
  const node = typeof module !== 'undefined' && module.exports, W = root.AldriaWorld || require('../../src/build.js');
  W.z06kit = (M, C) => { const { lerp } = W; let lampN = 0; const LAMPS = [], isWater = (x, y) => { const e = M.cell(x, y); return e >= 0 && M.t[e] === 6 && M.kind[e] < 200; }; const at = (P, d) => { for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) return [lerp(a[0], b[0], d / l), lerp(a[1], b[1], d / l), (b[0] - a[0]) / (l || 1), (b[1] - a[1]) / (l || 1)]; d -= l; } return null; };
    return {
      // ทางไม้ตามเส้น  lamp = เว้นโคมกี่ก้าว (0 = ไม่มี)  side = ข้างที่ปักโคม
      walk(P, w, o) { o = Object.assign({ lamp: 9, k: 'lamp', from: 5 }, o); const Q = o.sharp ? P : W.curve(P, false, 0.8); M.deck({ poly: W.ribbon(Q, w, 0, 1) }, Object.assign({ kind: o.kind || 'deck' }, o.deck)); if (o.lamp) for (let d = o.from; ; d += o.lamp) { const q = at(Q, d); if (!q) break; const s = (o.side || (lampN % 2 ? 1 : -1)) * (w / 2 - 0.45); lampN++; LAMPS.push([o.k, q[0] - q[3] * s, q[1] + q[2] * s, lampN, q[3] * s < 0]); } return this; },
      // ท่าไม้หน้าบันไดบ้าน: L = บันไดลงซ้ายล่าง R = ลงขวาล่าง   (dx, dy) = ปลายบันได  ต่อไปถึงจุด to
      land(x, y, side, dx, dy, to, w) { const a = [x + dx, y + dy]; w = w || 3; M.deck({ poly: W.ribbon([[a[0] - (side === 'L' ? -0.7 : 0.7), a[1] - 0.7], a, to], w, 0, 1) }, {}); return this; },
      each(k, L, o) { for (const q of L) M.prop(k, q[0], q[1], Object.assign({}, o, q[2] === undefined ? null : { n: q[2] }, q[3])); return this; },
      // ปักโคมจริงหลังวางพื้นครบ: เอาเฉพาะจุดที่ติดขอบทาง ไม่ขวางกลางสามแยก
      lamps() { for (const [k, x, y, n, flip] of LAMPS) { const e = M.cell(x, y); if (e < 0 || M.t[e] === 6 || M.t[e] === 7) continue; if (![[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].some(([a, b]) => { const c = M.cell(x + a, y + b); return c < 0 || M.t[c] === 6; })) continue; if (M.props.some(p => Math.abs(p.x - x) < 1.4 && Math.abs(p.y - y) < 1.2) || M.warps.some(w => Math.hypot(w.x - x, w.y - y) < 3)) continue; M.prop(k, x, y, { n, flip }); } return this; },
      // เงาแสงบนน้ำใต้โคมทุกดวงที่อยู่ริมน้ำ
      glints() { for (const p of M.props.slice()) { if (!/^(lamp2?|string|stall|bnoodle|bkanom|bferry|bcoffee|bgrill)$/.test(p.k)) continue; for (const [a, b] of p.k === 'string' ? [[-2.6, 2.6], [2.6, 2.6]] : [[p.flip ? -0.5 : 0.5, p.k[0] === 'b' ? 1.4 : 2.2]]) if (isWater(p.x + a, p.y + b) && isWater(p.x + a, p.y + b + 1.6)) M.prop('glint', p.x + a, p.y + b, { n: Math.floor(M.rng() * 4) }); } return this; },
      // โปรยของลอยน้ำ เฉพาะที่น้ำโล่งจริง ไม่ทับเรือ
      wet(k, B, every, o) { for (let y = B[1]; y < B[3]; y += every) for (let x = B[0]; x < B[2]; x += every) { const X = x + M.rng() * every, Y = y + M.rng() * every; if ([[0, 0], [2, 0], [-2, 0], [0, 1.8], [0, -2.4]].every(([a, b]) => isWater(X + a, Y + b)) && !(o && o.skip && o.skip(X, Y)) && !M.props.some(p => Math.abs(p.x - X) < 3.6 && Math.abs(p.y - Y) < 2)) M.prop(Array.isArray(k) ? k[Math.floor(M.rng() * k.length)] : k, X, Y); } return this; },
      isle(c, r, o) { M.island({ c, r }, Object.assign({ h: 0.34, edge: 'cliff', rough: 1.1 }, o)); return this; },
    }; };
  if (node) module.exports = W;
})(typeof self !== 'undefined' ? self : globalThis);
