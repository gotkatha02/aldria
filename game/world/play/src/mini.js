// mini.js — แผนที่ย่อของแมพใหญ่: มุมจอเห็นรอบตัว กดแล้วเห็นทั้งแมพพร้อมชื่อประตูกับคน   ภาพพื้นมาจาก AldriaWorld.miniature (art.js)
// ของบนแผนที่: ประตู คนให้บริการ เจ้าถิ่น ฝูงที่ตื่นอยู่ จุดเก็บของที่อยู่ใกล้ และที่หมายภารกิจจาก G.world.marks
(function () {
  'use strict'; const G = window.G, X = G && G.world, A = window.AldriaMaps, W = window.AldriaWorld, K = window.AldriaHudKit; if (!X || !A || !K || typeof document === 'undefined') return;
  const INK = '#21161f', PAPER = '#fff1d2', SUN = '#ffc23d', S = 64;

  // ------------------------------------------------------------ ไอคอนลายเส้นชุดเดียวกับหน้าจอเกม (48 × 48)
  Object.assign(K.ICONS, {
    smithy: [['M5 15H33C33 21 38 22 44 22V27C36 27 31 29 30 33H35V41H13V33H18C17 28 12 25 5 23Z', '#b9c1d2'], ['M30 6L41 11L38 16L27 11Z', '#c98a4a', 2.6]], stash: [['M7 21C7 12 12 9 24 9C36 9 41 12 41 21V39H7Z', '#c98a4a'], ['M7 22H41', '', 2.8], ['M19 18H29V29H19Z', SUN, 2.6]],
    gems: [['M14 9H34L43 20L24 42L5 20Z', '#8fd3ff'], ['M5 20H43M18 20L24 42L30 20M14 9L18 20L24 9L30 20L34 9', '', 2]], shop: [['M8 22H40V42H8Z', PAPER], ['M6 8H42L46 22H2Z', '#e8604a'], ['M15 8L13 22M24 8V22M33 8L35 22', '', 2.4], ['M19 42V30H29V42', '#c98a4a', 2.6]],
    inn: [['M5 10V41', '', 5], ['M5 26H43V36H5Z', '#8f7ad0'], ['M43 26V41', '', 5], [ 'M9 20H20V26H9Z', PAPER, 2.6]], tree: [['M20 44V30H28V44Z', '#b9783f'], ['M24 4C35 4 43 11 43 20C43 29 35 34 24 34C13 34 5 29 5 20C5 11 13 4 24 4Z', '#8ccb62'], ['M15 19L24 12L33 19M24 12V26', '', 2.4]],
    training: [['M24 6A18 18 0 1 1 23.9 6Z', PAPER], ['M24 13A11 11 0 1 1 23.9 13Z', '#e0484a', 2.4], ['M24 19A5 5 0 1 1 23.9 19Z', PAPER, 2.2]], board: [['M9 34V45M39 34V45', '', 5], ['M5 8H43V36H5Z', '#c98f55'], ['M11 13H22V26H11Z', PAPER, 2.2], ['M27 15H37V30H27Z', '#ffe08a', 2.2]],
    comet: [['M44 4L22 18M45 14L28 25M34 3L16 15', '', 4], ['M18 18L22.5 26L31 27L25 33.5L26.5 42L18 38L9.5 42L11 33.5L5 27L13.5 26Z', SUN]], ward: [['M24 6C28 6 29 11 24 13V17L43 32H5L24 17', PAPER], ['M9 32H39V40H9Z', '#d9608f', 2.8]], stable: [['M12 42V22A12 13 0 0 1 36 22V42H28V24A4 5 0 0 0 20 24V42Z', '#b9c1d2']],
    talk: [['M6 8H42V32H25L14 43V32H6Z', PAPER], ['M15 20H16M24 20H25M33 20H34', '', 5]], ore: [['M6 20C14 8 34 6 43 13C34 14 26 17 21 25Z', '#b9c1d2'], ['M20 20L36 43', '', 5.4, '#b9783f']], wood: [['M9 22L31 11L42 19V28L20 40L9 32Z', '#b98452'], ['M14 27A5 6 0 1 1 13.9 27Z', '#f0d8a8', 2.4]], herb: [['M24 44C24 30 24 24 24 18', '', 3.4], ['M24 30C10 30 7 20 8 11C19 12 24 19 24 30Z', '#8ccb62'], ['M24 24C24 12 31 6 41 5C42 16 36 24 24 24Z', '#b8e07a']],
    fish: [['M4 24C12 12 28 11 36 24C28 37 12 36 4 24Z', '#8fd3ff'], ['M34 24L45 14V34Z', '#8fd3ff'], ['M13 22H14', '', 4.6]], chest: [['M6 22C6 13 11 10 24 10C37 10 42 13 42 22V38H6Z', '#c98a4a'], ['M6 23H42', '', 2.8], ['M20 19H28V29H20Z', SUN, 2.4]], quest: [['M24 5L41 24L24 43L7 24Z', SUN], ['M24 13V26M24 33V34', '', 5]], lord: [['M7 36L4 14L15 23L24 8L33 23L44 14L41 36Z', '#ff9a3c'], ['M8 41H40', '', 5]],
    gate: [['M10 44V22A14 14 0 0 1 38 22V44', '#7fe3d8'], ['M24 20V36M17 29L24 36L31 29', '', 3.6]], farm: [['M8 44V20A16 16 0 0 1 40 20V44Z', '#9a86c8'], ['M17 44V24A7 7 0 0 1 31 24V44Z', INK, 2.4]],
  });
  const path = new Map(); X.icon = (g, name, x, y, size, color) => { let L = path.get(name); if (!L) path.set(name, L = (K.ICONS[name] || K.ICONS.meteor).map(([d, f, w, line]) => [new Path2D(d), f, w === undefined ? 3 : w, line])); const k = size / 48; g.save(); g.translate(x - size / 2, y - size / 2); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; for (const [p, f, w, line] of L) { if (line) { g.lineWidth = w + 4; g.strokeStyle = INK; g.stroke(p); } if (f) { g.fillStyle = f === '*' ? color || PAPER : f; g.fill(p); } if (w) { g.lineWidth = w; g.strokeStyle = line || INK; g.stroke(p); } } g.restore(); };
  // ป้ายกลมมีไอคอน ใช้ทั้งบนแผนที่และเหนือของในฉาก   อบไว้ตามขนาด
  const badges = new Map(); X.badge = (name, size, back) => { const z = Math.max(8, Math.round(size)), id = name + z + back; let c = badges.get(id); if (!c) { if (badges.size > 160) badges.clear(); c = document.createElement('canvas'); c.width = c.height = z + 4; const g = c.getContext('2d'), r = z / 2; g.translate(r + 2, r + 2); g.beginPath(); g.arc(0, 0, r - 1, 0, 7); g.fillStyle = back || PAPER; g.fill(); g.lineWidth = Math.max(1.6, z * 0.1); g.strokeStyle = INK; g.stroke(); X.icon(g, name, 0, 0, z * 0.68); badges.set(id, c); } return c; };

  // สีบอกความยากเทียบกับผู้เล่น ใช้ทุกที่ที่มีเลเวลของแมพ
  X.danger = (lv, town) => { const d = lv[0] - (G.pl ? G.pl.level : 1); return town ? '#9fe0ff' : d > X.C.SKULL ? '#ff6a5c' : d > 4 ? '#ffa04a' : d > 1 ? '#ffe07a' : '#a8e87a'; };
  X.lvText = lv => 'Lv ' + lv[0] + (lv[1] > lv[0] ? '–' + lv[1] : '');

  // ------------------------------------------------------------ ภาพพื้นของแต่ละแมพ จำไว้ 4 แมพ
  const base = new Map(), PX = 6; X.miniBase = (map, img) => { let b = base.get(map.id); if (b && b.map === map) return b; b = img ? { cv: img.cv, P: img.P, x: img.x, y: img.y, map } : Object.assign(W.miniature(map, PX), { map }); base.delete(map.id); base.set(map.id, b); while (base.size > 4) base.delete(base.keys().next().value); return b; };
  X.hasMini = map => { const b = base.get(map.id); return !!b && b.map === map; };

  class WorldMini {
    constructor(map) { this.map = map; this.b = null; this.t = 0; }
    // half = ครึ่งความกว้างเป็นช่อง (ค่าเดิมของเกม) ใช้แค่แยกมุมจอกับเต็มจอ
    draw(g, w, h, x, z, half, alpha, dots) {
      const W1 = G.W, map = this.map; if (!W1 || W1.map !== map) return; const b = this.b || (this.b = X.miniBase(map)), big = alpha < 1 || w > 700, dpr = w / (big ? innerWidth : 130), full = [map.size[0] * S, map.size[1] * S], org = map.org;
      // k = พิกเซลต่อหน่วยโลก   มุมจอ: ครึ่งกว้าง 1500 หน่วย (สองเท่าของที่จอเห็น)   เต็มจอ: พอดีทั้งแมพ
      const k = big ? Math.min(w * 0.94 / full[0], h * 0.84 / (full[1] / 2)) : w / 3000, cx = big ? org.x + full[0] / 2 : x, cy = big ? (org.y + full[1] / 2) / 2 : z / 2, oy = big ? -h * 0.015 : 0, at = (px, pz) => [w / 2 + (px - cx) * k, h / 2 + oy + (pz / 2 - cy) * k], q = b.P / S; g.save(); if (!big) { g.fillStyle = 'rgba(27,16,32,.35)'; g.fillRect(0, 0, w, h); }
      g.imageSmoothingEnabled = true; g.globalAlpha = big ? 0.96 : 0.94; const [bx, by] = at(b.x, b.y); g.drawImage(b.cv, bx, by, b.cv.width / q * k, b.cv.height / q * k); g.globalAlpha = 1;
      const u = (big ? Math.min(1.25, Math.max(0.9, innerHeight / 420)) : 1) * dpr, inside = (a, c, m) => a > -m && c > -m && a < w + m && c < h + m, put = (name, p, size, back) => { const c = X.badge(name, size * u, back); g.drawImage(c, p[0] - c.width / 2, p[1] - c.height / 2); }, dot = (p, r, c) => { g.beginPath(); g.arc(p[0], p[1], r * u, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 1.4 * u; g.strokeStyle = INK; g.stroke(); };
      const texts = [], word = (t, p, c, size, dy) => { if (big) texts.push([t, p[0], p[1] + dy * u, c, size * u]); };
      if (big) for (const s of map.spots) if (s.gather && s.type !== 'dungeon' && !s.state) { const p = at(s.x, s.y); dot(p, 2.4, s.gather === 'chest' ? '#ffd34e' : '#d8f0a8'); }
      if (!big) for (const s of map.spots) if (s.gather && !s.state && Math.abs(s.x - x) < 900 && Math.abs(s.y - z) < 1300) { const p = at(s.x, s.y); if (inside(p[0], p[1], 9)) dot(p, 2, s.gather === 'chest' ? '#ffd34e' : '#d8f0a8'); }
      if (W1.asleep) for (const o of W1.asleep) if (o.on && !o.g.dead) { const p = at(o.g.x, o.g.y); if (inside(p[0], p[1], 9)) dot(p, o.g.kind === 'elite' ? 3.4 : 2.6, o.g.kind === 'elite' ? '#7dc4ff' : '#ff6a5c'); }
      for (const o of W1.lords || []) if (!o.g.dead) { const p = at(o.g.x, o.g.y); if (big || inside(p[0], p[1], 14)) { put('lord', p, big ? 19 : 16, '#5a2438'); word(map.monsters[o.g.first].name, p, '#ffb98a', 12.5, 22); } }
      for (const s of map.spots) if (s.type === 'dungeon' || s.type === 'pit') { const p = at(s.x, s.y); if (big || inside(p[0], p[1], 12)) put(s.locked ? 'lock' : 'farm', p, big ? 16 : 13, s.locked ? '#8d8398' : '#d9ccf5'); if (big && map.world) word(s.name, p, '#d9ccf5', 12, 19); }
      for (const n of map.npcs) { const v = n.now || n; if (n.mark === '!' || n.mark === '?') { const p = at(v.x, v.y); if (inside(p[0], p[1], 14)) put('quest', p, 15, '#ffe08a'); continue; } if (n.role === 'talk') { const p = at(v.x, v.y); if (inside(p[0], p[1], 6)) dot(p, 2, PAPER); continue; } const p = at(n.x, n.y); if (big || inside(p[0], p[1], 12)) put(K.ICONS[n.role] ? n.role : 'talk', p, big ? 19 : 15, '#ffe9b0'); }
      for (const e of map.warps) { let p = at(e.x, e.y); const m = 11 * u; if (!big && !inside(p[0], p[1], -m)) continue; put(e.open ? 'gate' : 'lock', p, big ? 20 : 16, e.open ? '#234a5a' : '#8d8398'); if (big) { word(e.title || e.name, p, '#fff1d2', 13.5, e.key === 's' ? -26 : 24); word(e.open ? (e.town ? 'เมือง' : X.lvText(e.lv)) : 'ยังไม่เปิด', p, e.open ? X.danger(e.lv, e.town) : '#b9b0c4', 12, e.key === 's' ? -12 : 38); } }
      for (const q of X.marksOf(W1)) { const p = at(q.x, q.y); if (big || inside(p[0], p[1], 14)) { put(q.icon || 'quest', p, big ? 21 : 17, q.color || '#4a2a5a'); if (q.name && !q.gate) word(q.name, p, '#ffe08a', 12.5, 24); } }
      // ผู้เล่น: ลูกศรชี้ทางที่หัน
      { const [a, c] = at(x, z), d = W1.player ? W1.player.dir : 0, r = (big ? 9 : 7.5) * u; g.save(); g.translate(a, c); g.beginPath(); g.arc(0, 0, r * 1.5, 0, 7); g.fillStyle = 'rgba(88,224,127,.28)'; g.fill(); g.rotate(Math.atan2(Math.sin(d) * 0.72, Math.cos(d))); g.beginPath(); g.moveTo(r, 0); g.lineTo(-r * 0.75, -r * 0.78); g.lineTo(-r * 0.34, 0); g.lineTo(-r * 0.75, r * 0.78); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 3.4 * u; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#7bf09a'; g.fill(); g.restore(); }
      if (big) { g.textAlign = 'center'; g.lineJoin = 'round'; for (const [t, a, c, col, size] of texts) { g.font = '600 ' + size + 'px Mitr, "Noto Sans Thai", sans-serif'; const m = g.measureText(t).width / 2 + 5 * u, X0 = Math.max(m, Math.min(w - m, a)), Y = Math.max(size * 1.2, Math.min(h - size * 0.4, c)); g.lineWidth = size * 0.32; g.strokeStyle = 'rgba(27,16,32,.92)'; g.strokeText(t, X0, Y); g.fillStyle = col; g.fillText(t, X0, Y); } g.font = '600 ' + 19 * u + 'px Mitr, "Noto Sans Thai", sans-serif'; const T = map.name; g.lineWidth = 6 * u; g.strokeStyle = 'rgba(27,16,32,.92)'; g.strokeText(T, w / 2, 27 * u); g.fillStyle = '#ffe08a'; g.fillText(T, w / 2, 27 * u); }
      g.restore(); void dots; void half;
    }
  }
  // ตัววาดของเกมเรียก new AldriaMaps.Minimap(map, fog): แมพโลกเปิดได้ของไฟล์นี้ แมพดันได้ของเดิม
  const Old = A.Minimap; A.Minimap = function (map, fog) { return map && map.id && X.has(map.id) && map.org ? new WorldMini(map) : new Old(map, fog); }; A.Minimap.prototype = Old.prototype;

  // ------------------------------------------------------------ ที่หมายบนแผนที่และลูกศร   ใบอื่นเติมเองได้สองทาง
  //   G.world.marks = [{ map, x, y (พิกัดโลก), name, icon, color }]  หรือ G.world.marksFrom.push(W => [...])   แมพอื่น = ชี้ประตูที่ต้องออก
  X.marksFrom = []; let kept = null;
  X.marksOf = W1 => {
    if (kept && kept.W === W1 && kept.t > performance.now()) return kept.L; const id = W1.world.id, L = []; let all = X.marks.slice(); for (const f of X.marksFrom) try { all = all.concat(f(W1) || []); } catch (e) { console.warn(e); }
    for (const m of all) { if (!m) continue; if (!m.map || m.map === id) { L.push(m); continue; } const way = X.wayTo(id, m.map), g = way && way[0] && W1.map.warps.find(q => q.key === way[0].key); if (g && !L.some(q => q.gate === g)) L.push({ x: g.x, y: g.y, name: m.name, icon: m.icon, color: m.color, gate: g }); } kept = { W: W1, t: performance.now() + 400, L }; return L;
  };
})();
