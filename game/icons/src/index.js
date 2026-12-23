// index.js — AldriaIcons: ไอคอนทุกอันของเกม วาดด้วยโค้ด คมทุกขนาด เก็บภาพที่วาดแล้วไว้ใช้ซ้ำ
//   AldriaIcons.draw(ctx, 'gem:ลูกไฟ', x, y, size)      วาดกลางจุด (x, y) กว้าง size
//   AldriaIcons.el('rune:รูนแยก', size)                  <canvas> พร้อมใส่หน้าเว็บ คมตามความละเอียดจอ
//   AldriaIcons.canvas(ชื่อ, พิกเซล)   has(ชื่อ)   list(ชนิด)
// ชนิด: gem เจม  rune รูน  state สถานะ  mat วัสดุ  seal ตราบอส  sin ตราบาป  ui เครื่องหมายของหน้าจอ
(function (root) {
  'use strict';
  const K = root.AldriaIconKit, { Pen } = K, A = (root.AldriaIcons = root.AldriaIcons || {});
  const info = new Map(), KIND = (K.KIND = K.KIND || {});
  // ข้อมูลเจมที่กรอบต้องใช้ (บทบาท ธาตุ รูปแบบ) จากเกม หรือจาก use(รายการ)
  A.use = gems => { for (const g of gems) info.set(g.name, g); return A; };
  const gemOf = n => { if (!info.size && root.G && root.G.GEM) for (const g of root.G.GEM.values()) info.set(g.name, g); return info.get(n); };
  KIND.gem = { has: n => !!K.GEMS[n], list: () => Object.keys(K.GEMS), draw: (p, n) => { const g = gemOf(n) || {}, [f, bg, pat] = K.GEMS[n], t = K.toneOf(g); K.frame(p, K.shapeOf(g), t, bg, pat); f(p, t); } };
  const split = k => { const i = k.indexOf(':'); return i < 0 ? ['gem', k] : [k.slice(0, i), k.slice(i + 1)]; };
  A.has = k => { const [a, n] = split(k); return !!KIND[a] && KIND[a].has(n); };
  A.list = a => KIND[a].list().map(n => a + ':' + n);
  A.kinds = () => Object.keys(KIND);
  // วาดตรงๆ ไม่ผ่านที่เก็บภาพ   px = ขนาดจริงเป็นพิกเซล ใช้ตัดสินว่าต้องลดรายละเอียดไหม
  A.paint = (ctx, k, x, y, size, px) => { const [a, n] = split(k); if (!KIND[a] || !KIND[a].has(n)) return false; const p = new Pen(ctx), q = px || size; p.tiny = q < 60; p.bold = q < 34 ? 1.28 : q < 60 ? 1.14 : 1; ctx.save(); ctx.translate(x, y); ctx.scale(size / 100, size / 100); KIND[a].draw(p, n); ctx.restore(); return true; };
  // เครื่องหมายสีเดียวตามสีที่ส่งมา (แทน G.icon เดิม)
  A.glyph = (ctx, n, x, y, size, col) => { if (!K.GLYPHS || !K.GLYPHS[n]) return false; const m = ctx.getTransform ? ctx.getTransform() : null, q = size * (m ? Math.hypot(m.a, m.b) : 1), h = K.hexOf(col); if (!h) return true; const p = new K.Mono(ctx, h[0]); p.tiny = q < 60; p.bold = q < 34 ? 1.28 : q < 60 ? 1.14 : 1; ctx.save(); ctx.globalAlpha *= h[1]; ctx.translate(x, y); ctx.scale(size / 100, size / 100); K.GLYPHS[n](p); ctx.restore(); return true; };
  // เครื่องหมายเป็นชิ้นหน้าเว็บ ยืดเต็มกล่องที่ใส่   css = ขนาดที่จะเห็นราวๆ ใช้เลือกความคม
  A.glyphEl = (n, col, css) => { if (!K.GLYPHS || !K.GLYPHS[n]) return null; const px = Math.round((css || 34) * Math.min(3, root.devicePixelRatio || 1)), c = document.createElement('canvas'); c.width = c.height = px; A.glyph(c.getContext('2d'), n, px / 2, px / 2, px, col); c.style.width = c.style.height = '100%'; c.setAttribute('aria-hidden', 'true'); return c; };
  // สีที่เกมส่งมา: #rgb #rrggbb rgba(...)   สีเกือบดำคือเงาของรูปเดิม ไม่ต้องวาด (รูปใหม่มีเส้นขอบเอง)
  K.hexOf = c => { let r, g, b, a = 1; const m = /^rgba?\(([^)]+)\)/.exec(c || ''); if (m) { const v = m[1].split(',').map(Number); [r, g, b] = v; a = v[3] === undefined ? 1 : v[3]; } else if (/^#[0-9a-f]{3}$/i.test(c)) [r, g, b] = c.slice(1).split('').map(q => parseInt(q + q, 16)); else if (/^#[0-9a-f]{6}$/i.test(c)) { const n = parseInt(c.slice(1), 16); r = n >> 16; g = n >> 8 & 255; b = n & 255; } else return ['#fff1d2', 1]; return r + g + b < 110 ? null : ['#' + [r, g, b].map(q => Math.round(q).toString(16).padStart(2, '0')).join(''), a]; };
  const CV = new Map();
  A.canvas = (k, px) => { px = Math.max(8, Math.round(px)); const key = k + '|' + px; let c = CV.get(key); if (c) return c; if (!A.has(k)) return null; c = document.createElement('canvas'); c.width = c.height = px; A.paint(c.getContext('2d'), k, px / 2, px / 2, px, px); if (CV.size > 1400) CV.clear(); CV.set(key, c); return c; };
  A.draw = (ctx, k, x, y, size) => { const m = ctx.getTransform ? ctx.getTransform() : null, s = m ? Math.hypot(m.a, m.b) : 1, c = A.canvas(k, size * s); if (!c) return false; ctx.drawImage(c, x - size / 2, y - size / 2, size, size); return true; };
  // ชิ้นหน้าเว็บ: หน้าที่มีเป็นร้อยอันจะวาดทันทีเท่าที่ทันในเฟรมนั้น (6 มิลลิวินาที) ที่เหลือทยอยตามมา จอไม่ค้าง
  const Q = []; let spent = 0, at = -1, busy = false; const now = () => performance.now(), later = f => (root.requestAnimationFrame || setTimeout)(f), put = (c, k) => { const s = A.canvas(k, c.width); if (s) c.getContext('2d').drawImage(s, 0, 0); };
  const pump = () => { const t = now(); let n = 0; while (Q.length && (n++ < 3 || now() - t < 6)) { const [c, k] = Q.shift(); put(c, k); } busy = Q.length > 0; if (busy) later(pump); };
  A.el = (k, css, cls) => {
    if (!A.has(k)) return null; const c = document.createElement('canvas'), px = Math.max(8, Math.round(css * Math.min(3, root.devicePixelRatio || 1))), t = now(); c.width = c.height = px; c.style.width = c.style.height = css + 'px'; c.className = cls || 'art'; c.setAttribute('aria-hidden', 'true');
    if (t - at > 40) { at = t; spent = 0; } if (CV.has(k + '|' + px) || spent < 6 && !Q.length) { put(c, k); spent += now() - t; } else { Q.push([c, k]); if (!busy) { busy = true; later(pump); } } return c;
  };
  A.waiting = () => Q.length;
  if (typeof module !== 'undefined') module.exports = A;
})(typeof window !== 'undefined' ? window : globalThis);
