// plug.js — เสียบไอคอนเข้ากับส่วนของเกมที่วาดรูปเล็กเองอยู่แล้ว โดยไม่แก้ไฟล์ของส่วนนั้น   โหลดหลัง src/66_hud.js
//   กระเป๋า โรงตีเหล็ก ของตกพื้น: ทอง วัสดุ ตราบอส   แถบบัฟ: สถานะ   ป้ายบนหัวมอน: สถานะและธาตุที่ติดอยู่
(function (root) {
  'use strict';
  const A = root.AldriaIcons, G = root.G; if (!A) return;
  const I = root.AldriaItemIcons, key = k => ['mat:', 'seal:'].map(a => a + k).find(A.has);
  if (I) {
    const old = { small: I.small, mat: I.mat, token: I.token }, put = (g, k, size) => A.draw(g, k, size / 2, size / 2, size);
    I.small = (k, px) => { const q = key(k); return q ? A.canvas(q, px) : old.small(k, px); };
    I.mat = (g, k, size) => (A.has('mat:' + k) ? put(g, 'mat:' + k, size) : old.mat(g, k, size));
    I.token = (g, sin, size) => (A.has('seal:' + sin) ? put(g, 'seal:' + sin, size) : old.token(g, sin, size));
  }
  const hud = G && G.UI && G.UI.screen;
  if (hud && hud.update) { const up = hud.update; hud.update = function (st, dt) { if (st && st.buffs) for (const b of st.buffs) if (!b.icon && A.has('state:' + b.name)) b.icon = A.canvas('state:' + b.name, 60); return up.call(this, st, dt); }; }
  // ป้ายกลมบนหัวมอน: ชื่อรูปกับสีที่เกมใช้ -> สถานะ
  if (G && G.badge) {
    const old = G.badge, RX = { flame: 'ไหม้', drop: 'เปียก', wind: 'โดนลม', bolt: 'ช็อต', rock: 'เปื้อนดิน' }, BY = { orb: 'มึน', lock: 'ใบ้', crack: 'เกราะร้าว', eye: 'คำสาป', cloud: 'ตาบอด', hourglass: 'ช้าลง', flame: 'เผา' }, DROP = { '#a6e85a': 'พิษ', '#ff5a6e': 'เลือดไหล' };
    G.badge = (name, col) => { const el = Object.keys(G.RX_ICON || {}).find(k => G.RX_ICON[k] === name && G.RX_COL[k] === col), n = el ? RX[name] : DROP[col] || BY[name]; return n && A.has('state:' + n) ? A.canvas('state:' + n, 48) : old(name, col); };
  }
})(typeof window !== 'undefined' ? window : globalThis);
