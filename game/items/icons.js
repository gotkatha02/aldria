/* ภาพไอเท็ม: กรอบตามความหายาก ป้าย +บวก ดาวยิ่งใหญ่ วัสดุ ทอง และตราบอส   ตัวชิ้นมาจาก AldriaGear.icon (ชิ้นเดียวกับที่ใส่บนตัว)
 *   AldriaItemIcons.draw(ctx, item, size)          วาดทันที กรอบ + ชิ้น + ป้าย
 *   AldriaItemIcons.paint(canvas, item)            วาดกรอบก่อน ตัวชิ้นตามมาทีละอัน จอไม่ค้างแม้กระเป๋ามีเป็นร้อย
 *   AldriaItemIcons.piece(item, px, then)          canvas ของตัวชิ้นอย่างเดียว ยังไม่เสร็จคืน null แล้วเรียก then() ทีหลัง
 *   AldriaItemIcons.mat(ctx, 'gold' | 'iron' | 'powder' | 'crystal' | 'core', size)    AldriaItemIcons.token(ctx, บาป, size)
 * โหลดหลัง game/heroes และ game/gear   ไม่มีสองตัวนั้นก็ยังวาดกรอบกับป้ายได้
 */
(function (root) {
  'use strict';
  const INK = '#2b1d24', TAU = Math.PI * 2;
  // col = สีหลัก (สีเดียวกับในเกม)  text = สีตัวหนังสือบนกระดาษครีม  hi lo = พื้นกรอบสว่างกับเข้ม
  const RARITY = [
    { col: '#c9c4b8', text: '#6a5760', hi: '#f2ebdd', lo: '#cfc5b4', edge: '#a99c8a' },
    { col: '#5fb0ff', text: '#1d5ea8', hi: '#dcefff', lo: '#86bdf0', edge: '#3a82cf' },
    { col: '#c77dff', text: '#8433bd', hi: '#f0ddff', lo: '#bd8ae6', edge: '#8a46c4' },
    { col: '#ff9a3c', text: '#a94a06', hi: '#fff0c4', lo: '#ffab4e', edge: '#d96a12' },
    { col: '#4fe08a', text: '#0f7443', hi: '#dcffe6', lo: '#62cf93', edge: '#1f9458' },
  ];
  const mk = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
  const poly = (g, p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[0], p[1]); g.closePath(); };
  const starPath = (g, x, y, r, n, inner) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * (inner || 0.46) : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
  // ลายเส้นหมึก: ขีดเส้นก่อนแล้วเทสีทับครึ่งใน เส้นจึงหนาเท่ากันทุกชิ้น
  const ink = (g, fill, w) => { g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = w || 5; g.stroke(); g.fillStyle = fill; g.fill(); };
  const ell = (g, x, y, a, b, r) => { g.beginPath(); g.ellipse(x, y, a, b === undefined ? a : b, r || 0, 0, TAU); };
  const unit = (g, size, f) => { g.save(); g.scale(size / 64, size / 64); f(g); g.restore(); };

  // ---------------- กรอบ: แต่ละระดับต่างกันทั้งสีและทรงมุม จึงแยกออกแม้มองสีไม่ชัด
  function frame(g, rar, size) {
    const R = RARITY[rar] || RARITY[0];
    unit(g, size, () => {
      g.beginPath(); g.roundRect(3, 3, 58, 58, 11); ink(g, R.lo, 5);
      g.save(); g.beginPath(); g.roundRect(3, 3, 58, 58, 11); g.clip();
      const q = g.createRadialGradient(32, 30, 3, 32, 32, 38); q.addColorStop(0, R.hi); q.addColorStop(1, R.lo); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
      if (rar >= 3) { g.fillStyle = 'rgba(255,255,255,.34)'; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.16; g.beginPath(); g.moveTo(32, 32); g.lineTo(32 + Math.cos(a) * 60, 32 + Math.sin(a) * 60); g.lineTo(32 + Math.cos(a + 0.3) * 60, 32 + Math.sin(a + 0.3) * 60); g.fill(); } }
      g.restore();
      g.strokeStyle = R.edge; g.lineWidth = rar ? 2.4 : 1.6; g.beginPath(); g.roundRect(6, 6, 52, 52, 8); g.stroke();
      const corners = f => { for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.save(); g.translate(x * 64, y * 64); g.scale(x ? -1 : 1, y ? -1 : 1); f(); g.restore(); } };
      if (rar === 1) corners(() => { poly(g, [5, 5, 15, 5, 5, 15]); g.fillStyle = R.edge; g.fill(); });
      if (rar === 2) corners(() => { poly(g, [9, 3, 15, 9, 9, 15, 3, 9]); ink(g, R.col, 2.6); });
      if (rar === 3) corners(() => { g.beginPath(); g.moveTo(2, 18); g.quadraticCurveTo(1, 1, 18, 2); g.quadraticCurveTo(11, 6, 10, 10); g.quadraticCurveTo(6, 11, 2, 18); g.closePath(); ink(g, '#ffd24a', 2.8); });
      if (rar === 4) { corners(() => { ell(g, 8.5, 8.5, 4.4); ink(g, '#ffe27a', 2.6); }); starPath(g, 32, 6.5, 7, 5); ink(g, '#ffe27a', 2.8); }
    });
  }

  // ---------------- ป้าย: +บวก มุมขวาล่าง  ดาวยิ่งใหญ่ มุมซ้ายล่าง (จำนวนดาว = จำนวนค่ายิ่งใหญ่)  ล็อก มุมซ้ายบน
  function badges(g, it, size) {
    const stars = (it.aff || []).filter(a => a.g).length;
    unit(g, size, () => {
      if (it.plus) {
        const t = '+' + it.plus, w = it.plus > 9 ? 27 : 21, hot = it.plus >= 10 ? '#cf4540' : it.plus >= 5 ? '#ffd24a' : '#fffdf6';
        g.beginPath(); g.roundRect(62 - w, 45, w, 17, 7); ink(g, hot, 4); g.font = '800 14.5px "Noto Sans Thai",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = it.plus >= 10 ? '#fff' : INK; g.fillText(t, 62 - w / 2, 54.2);
      }
      for (let i = 0; i < stars; i++) { starPath(g, 10 + i * 10.5, 54, 8, 5); ink(g, '#ffe14d', 4); }
      if (it.lock) { g.beginPath(); g.arc(11.5, 9.5, 4.6, Math.PI, 0); g.lineWidth = 5.6; g.strokeStyle = INK; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); g.beginPath(); g.roundRect(4.5, 9.5, 14, 11, 3); ink(g, '#ffd24a', 3.4); }
    });
  }

  // ---------------- ตัวชิ้น
  const lookOf = it => { const G = root.AldriaGear; if (!G) return null; const q = G.look(it); return { slot: q.slot, q }; };
  // ชิ้นที่หน้าตาเหมือนกันใช้ภาพเดียวกัน (look() บอกทุกอย่างที่มีผลกับหน้าตา)
  const keyOf = (it, px) => { const l = lookOf(it); return px + (l ? JSON.stringify(l.q) + (l.slot === 'weapon' ? it.type : l.slot === 'accessory' ? it.rar : '') : it.slot + it.rar); };
  const blank = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 28) if (d[i]) return false; return true; };
  // ชิ้นที่ game/gear ยังไม่ได้ปั้น (เครื่องประดับบางระดับ): จี้เรียบๆ แทนช่องว่าง
  function plain(it, px) {
    const c = mk(px), g = c.getContext('2d'), R = RARITY[it.rar];
    unit(g, px, () => { for (const [w, col] of [[8, INK], [3.4, '#e0b04a']]) { g.beginPath(); g.arc(32, 14, 22, 0.35, Math.PI - 0.35); g.lineWidth = w; g.lineCap = 'round'; g.strokeStyle = col; g.stroke(); } poly(g, [32, 28, 45, 40, 32, 60, 19, 40]); ink(g, R.col, 5); poly(g, [32, 28, 45, 40, 32, 43, 19, 40]); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(); });
    return c;
  }
  const DONE = new Map(), WAIT = new Map(), JOBS = [];
  let busy = 0;
  function make(it, px) {
    const k = keyOf(it, px); if (DONE.has(k)) return DONE.get(k);
    let c = null; const l = lookOf(it);
    if (l) try { c = root.AldriaGear.icon(l.slot, l.q, px, { weapon: it.type && l.slot === 'weapon' ? it.type : 'ดาบ' }); } catch (e) { console.warn('ไอคอน ' + it.name, e); }
    if (c && blank(c)) c = plain(it, px);
    if (DONE.size > 700) DONE.delete(DONE.keys().next().value);
    DONE.set(k, c); return c;
  }
  // ทำทีละอันต่อรอบ ให้จอได้วาดเฟรมคั่นเสมอ
  const pump = () => { busy = 0; const j = JOBS.pop(); if (j) { const c = make(j.it, j.px), fs = WAIT.get(j.k) || []; WAIT.delete(j.k); for (const f of fs) f(c); } if (JOBS.length) busy = setTimeout(pump, 0); };
  function piece(it, px, then) {
    px = Math.round(px); const k = keyOf(it, px); if (DONE.has(k)) return DONE.get(k);
    if (WAIT.has(k)) { if (then) WAIT.get(k).push(then); } else { WAIT.set(k, then ? [then] : []); JOBS.unshift({ it: Object.assign({}, it), px, k }); }
    if (!busy) busy = setTimeout(pump, 0);
    return null;
  }
  // ระหว่างรอชิ้นจริง: ห่อผ้าผูกโบสีตามความหายาก (ใช้กับของบนพื้นด้วย)
  function bundle(g, rar, size) { unit(g, size, () => { g.beginPath(); g.moveTo(14, 50); g.quadraticCurveTo(8, 30, 27, 25); g.lineTo(22, 14); g.quadraticCurveTo(32, 19, 42, 14); g.lineTo(37, 25); g.quadraticCurveTo(56, 30, 50, 50); g.quadraticCurveTo(32, 57, 14, 50); g.closePath(); ink(g, '#d9b98a', 5); g.beginPath(); g.roundRect(24, 22, 16, 6.5, 3); ink(g, RARITY[rar].col, 3.6); }); }
  const inside = (g, c, size) => { const p = size * 0.13; g.imageSmoothingQuality = 'high'; g.drawImage(c, p, p, size - p * 2, size - p * 2); };
  const pxOf = size => Math.max(32, Math.round(size * 0.74));
  function draw(g, it, size, o) {
    const t = g.getTransform ? Math.abs(g.getTransform().a) || 1 : 1, c = make(it, pxOf(size * t));
    if (!o || o.frame !== false) frame(g, it.rar, size);
    if (c) inside(g, c, size); else bundle(g, it.rar, size);
    if (!o || o.badges !== false) badges(g, it, size);
  }
  function paint(cv, it) {
    const g = cv.getContext('2d'), n = cv.width, sig = cv._sig = {}, go = c => { if (cv._sig !== sig) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, n, n); frame(g, it.rar, n); if (c) inside(g, c, n); else if (c === null) bundle(g, it.rar, n); badges(g, it, n); };
    const c = piece(it, pxOf(n), x => go(x)); go(c || undefined);
  }

  // ---------------- วัสดุ
  const MATS = {
    gold(g) { for (const [x, y] of [[23, 45], [42, 47], [32, 33]]) { ell(g, x, y, 14, 11); ink(g, '#f0a92a', 5); ell(g, x, y - 3, 14, 10.5); ink(g, '#ffd24a', 3.4); ell(g, x, y - 3, 8, 5.6); g.strokeStyle = '#c98412'; g.lineWidth = 2.4; g.stroke(); ell(g, x - 5, y - 7, 3.4, 1.8, -0.5); g.fillStyle = '#fff6c8'; g.fill(); } },
    iron(g) {
      poly(g, [8, 46, 20, 28, 40, 33, 50, 50, 30, 57]); ink(g, '#8e99ad', 5); poly(g, [20, 28, 40, 33, 34, 43, 16, 42]); g.fillStyle = '#c3ccda'; g.fill();
      poly(g, [30, 24, 44, 8, 57, 20, 49, 34, 38, 34]); ink(g, '#a9b4c6', 5); poly(g, [44, 8, 57, 20, 45, 21]); g.fillStyle = '#dde4ee'; g.fill();
      for (const [x, y] of [[24, 48], [39, 47], [45, 27]]) { ell(g, x, y, 2.6); g.fillStyle = INK; g.fill(); } poly(g, [12, 20, 20, 16, 22, 23, 15, 26]); ink(g, '#c98a5a', 4);
    },
    powder(g) {
      g.beginPath(); g.moveTo(25, 26); g.quadraticCurveTo(6, 40, 14, 54); g.quadraticCurveTo(32, 62, 50, 54); g.quadraticCurveTo(58, 40, 39, 26); g.closePath(); ink(g, '#8a63c9', 5); g.beginPath(); g.moveTo(18, 47); g.quadraticCurveTo(19, 37, 27, 32); g.strokeStyle = '#c3a3f2'; g.lineWidth = 4; g.stroke();
      ell(g, 32, 21, 14, 7); ink(g, '#e8d6ff', 5); g.beginPath(); g.moveTo(21, 19); g.quadraticCurveTo(32, 3, 43, 19); g.closePath(); ink(g, '#ff9ae0', 4); g.beginPath(); g.roundRect(21, 24, 22, 5.5, 2.6); ink(g, '#ffd24a', 3.6);
      for (const [x, y, r] of [[14, 14, 6], [51, 11, 7], [34, 44, 6]]) { starPath(g, x, y, r, 4, 0.36); ink(g, '#fff3b8', 2.6); }
    },
    crystal(g) {
      const s = (p, a, b) => { poly(g, p); ink(g, a, 5); poly(g, [p[0], p[1], p[2], p[3], (p[0] + p[6]) / 2, p[7], p[8], p[9]]); g.fillStyle = b; g.fill(); };
      s([14, 27, 22, 38, 23, 55, 14, 59, 7, 40], '#4aa6d8', '#9fe2ff'); s([50, 30, 57, 41, 52, 59, 43, 55, 43, 39], '#4aa6d8', '#9fe2ff'); s([32, 5, 43, 21, 41, 52, 32, 59, 21, 21], '#56bfee', '#c5f1ff'); g.beginPath(); g.moveTo(27, 22); g.lineTo(28, 40); g.strokeStyle = '#fff'; g.lineWidth = 3.4; g.stroke();
    },
    core(g) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(32 + Math.cos(a - 0.2) * 19, 32 + Math.sin(a - 0.2) * 19); g.lineTo(32 + Math.cos(a) * 29, 32 + Math.sin(a) * 29); g.lineTo(32 + Math.cos(a + 0.2) * 19, 32 + Math.sin(a + 0.2) * 19); g.closePath(); ink(g, '#ffd24a', 4); } ell(g, 32, 32, 20); ink(g, '#e8641c', 5); ell(g, 32, 32, 15); g.fillStyle = '#ffab3c'; g.fill(); starPath(g, 32, 32, 12, 5); g.fillStyle = '#fff6c8'; g.fill(); ell(g, 23, 21, 4.4, 2.4, -0.7); g.fillStyle = '#ffe0a0'; g.fill(); },
  };
  const mat = (g, k, size) => unit(g, size, MATS[k]);

  // ---------------- ตราบอส: เหรียญขอบหยัก สีบาป มีหน้าบอส
  const eyes = (g, y, d, r) => { for (const s of [-1, 1]) { ell(g, 32 + s * d, y, r); g.fillStyle = INK; g.fill(); } };
  const sleepy = (g, y, d) => { g.strokeStyle = INK; g.lineWidth = 2.4; for (const s of [-1, 1]) { g.beginPath(); g.arc(32 + s * d, y, 3.2, 0.2, Math.PI - 0.2); g.stroke(); } };
  const pair = (g, f) => { for (const s of [-1, 1]) { g.save(); g.translate(32, 0); g.scale(s, 1); f(); g.restore(); } };
  const FACE = {
    'เกียจคร้าน': ['#a9b06a', g => { pair(g, () => { ell(g, 11, 21, 5.4); ink(g, '#8a5a3c', 3.4); }); ell(g, 32, 33, 15.5, 14); ink(g, '#a06a45', 3.6); ell(g, 32, 38.5, 7.4, 5.6); g.fillStyle = '#e6c39a'; g.fill(); ell(g, 32, 36, 2.8, 2); g.fillStyle = INK; g.fill(); sleepy(g, 30, 7); starPath(g, 32, 20, 5.4, 5); ink(g, '#ffd24a', 2.4); }],
    'ตะกละ': ['#7f9a5c', g => { pair(g, () => { poly(g, [7, 22, 17, 14, 16, 27]); ink(g, '#6e4a3c', 3.4); }); ell(g, 32, 32, 15, 14); ink(g, '#8a5c48', 3.6); ell(g, 32, 38, 8.4, 6); ink(g, '#e59a8c', 3); for (const s of [-1, 1]) { ell(g, 32 + s * 3, 38, 1.4, 2); g.fillStyle = INK; g.fill(); } pair(g, () => { g.beginPath(); g.moveTo(8, 43); g.quadraticCurveTo(16, 42, 14.5, 32); g.quadraticCurveTo(11, 37, 7.4, 38); g.closePath(); ink(g, '#fff6e0', 2.6); }); eyes(g, 28, 7, 2.2); }],
    'โลภ': ['#e0ab34', g => { pair(g, () => { ell(g, 9, 22, 6.6); ink(g, '#d9a52c', 3.4); ell(g, 9, 21.5, 3.4); g.fillStyle = '#fff'; g.fill(); ell(g, 9, 22, 1.8, 2.6); g.fillStyle = INK; g.fill(); }); ell(g, 32, 36, 17, 11.5); ink(g, '#f0c040', 3.6); g.beginPath(); g.moveTo(18, 36); g.quadraticCurveTo(32, 45, 46, 36); g.strokeStyle = INK; g.lineWidth = 2.8; g.stroke(); ell(g, 22, 41, 1.6); g.fillStyle = '#b07a14'; g.fill(); ell(g, 43, 41, 1.6); g.fill(); }],
    'ราคะ': ['#e58aa6', g => { pair(g, () => { poly(g, [4, 24, 14, 10, 17, 28]); ink(g, '#f08a4a', 3.4); poly(g, [8, 22, 13, 15, 14, 24]); g.fillStyle = '#7a3a34'; g.fill(); }); poly(g, [15, 27, 32, 20, 49, 27, 42, 39, 32, 48, 22, 39]); ink(g, '#f79a56', 3.6); poly(g, [17, 31, 28, 35, 32, 47, 23, 39]); g.fillStyle = '#fff6e6'; g.fill(); poly(g, [47, 31, 36, 35, 32, 47, 41, 39]); g.fill(); ell(g, 32, 45, 2.4, 1.8); g.fillStyle = INK; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.6; pair(g, () => { g.beginPath(); g.moveTo(4.6, 32); g.lineTo(10.4, 29.4); g.stroke(); }); }],
    'ริษยา': ['#5ea88a', g => { g.beginPath(); g.moveTo(32, 14); g.bezierCurveTo(52, 14, 50, 34, 41, 42); g.quadraticCurveTo(32, 49, 23, 42); g.bezierCurveTo(14, 34, 12, 14, 32, 14); g.closePath(); ink(g, '#5fc08a', 3.6); poly(g, [32, 17, 37, 23, 32, 29, 27, 23]); g.fillStyle = '#2f7f5c'; g.fill(); for (const s of [-1, 1]) { ell(g, 32 + s * 8, 30, 3.6, 3); g.fillStyle = '#ffe14d'; g.fill(); g.beginPath(); g.moveTo(32 + s * 8, 27); g.lineTo(32 + s * 8, 33); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); } g.beginPath(); g.moveTo(32, 42); g.lineTo(32, 49); g.lineTo(28.6, 53); g.moveTo(32, 49); g.lineTo(35.4, 53); g.strokeStyle = '#cf4540'; g.lineWidth = 2.6; g.stroke(); }],
    'โทสะ': ['#c9503c', g => { pair(g, () => { g.beginPath(); g.moveTo(9, 26); g.quadraticCurveTo(22, 25, 19, 10); g.quadraticCurveTo(14, 18, 7, 18); g.closePath(); ink(g, '#fff0d0', 3.2); }); poly(g, [20, 21, 44, 21, 46, 32, 40, 47, 24, 47, 18, 32]); ink(g, '#6b3a40', 3.6); ell(g, 32, 42, 9, 6); ink(g, '#d98a6a', 2.8); for (const s of [-1, 1]) { ell(g, 32 + s * 3.6, 42, 1.6, 2); g.fillStyle = INK; g.fill(); } g.strokeStyle = '#ff9a3c'; g.lineWidth = 3.4; pair(g, () => { g.beginPath(); g.moveTo(4, 31); g.lineTo(10, 28); g.stroke(); }); g.beginPath(); g.moveTo(32, 22); g.lineTo(30, 27); g.lineTo(34, 30); g.strokeStyle = '#ffb04a'; g.lineWidth = 2.4; g.stroke(); }],
    'หยิ่งผยอง': ['#6f7fd0', g => { starPath(g, 32, 32, 20, 11, 0.78); ink(g, '#e08a2c', 3.6); ell(g, 32, 33, 12, 11.5); ink(g, '#ffd27a', 3.2); ell(g, 32, 37.5, 5, 3.8); g.fillStyle = '#fff6e0'; g.fill(); poly(g, [29.4, 34, 34.6, 34, 32, 37]); g.fillStyle = INK; g.fill(); eyes(g, 30.5, 5, 1.9); poly(g, [24, 19, 24, 12, 28.5, 15.4, 32, 10, 35.5, 15.4, 40, 12, 40, 19]); ink(g, '#fff0a8', 2.6); }],
  };
  function token(g, sin, size) {
    const [col, face] = FACE[sin] || ['#c9c4b8', () => {}];
    unit(g, size, () => { starPath(g, 32, 32, 30, 14, 0.9); ink(g, '#e0a53a', 4.4); ell(g, 32, 32, 24); ink(g, col, 2.6); ell(g, 32, 32, 23); g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(24, 18, 22, 12, -0.5, 0, TAU); g.fill(); g.restore(); g.translate(32, 32); g.scale(0.95, 0.95); g.translate(-32, -32.5); face(g); });
  }

  // canvas พร้อมใช้ของวัสดุหรือตรา (ทำครั้งเดียวต่อขนาด)
  const SMALL = new Map();
  function small(kind, px) { px = Math.round(px); const k = kind + px; let c = SMALL.get(k); if (!c) { c = mk(px); const g = c.getContext('2d'); if (MATS[kind]) mat(g, kind, px); else token(g, kind, px); SMALL.set(k, c); } return c; }

  root.AldriaItemIcons = { RARITY, INK, frame, badges, draw, paint, piece, bundle, mat, token, small, starPath, get waiting() { return JOBS.length; } };
})(typeof window !== 'undefined' ? window : globalThis);
