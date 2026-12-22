// 40_art.js — how big each monster of game/mobs stands on the map (radius for hits, height for bars and numbers), and the
// helpers a boss calls that have no picture of their own yet: they borrow another monster's (order 9 draws them).
'use strict';
(function () {
  const M = G.lib('AldriaMobs', '../mobs/src');
  const LOOK = { 'หมีรองนายอำเภอ': ['หมีนายอำเภอหลับใหล', 0.4], 'ลูกหมูป่า': ['หมูป่ายักษ์ตะกละ', 0.26], 'หุ่นงูน้อย': ['อัศวินงูเชิดหุ่น', 0.34] };
  const DATA = new Map(M.DATA.map(d => [d.name, d]));
  G.lookOf = (name, size) => { const l = LOOK[name] || [name, 1]; return { name: l[0], size: l[1] * (size || 1) }; };
  G.bodyOf = (name, size, elite) => {
    const l = G.lookOf(name, size), D = M.DEFS[l.name], d = DATA.get(l.name); if (!D || !d) return { r: 20, h: 60, fly: 0 };
    const k = l.size * M.SIZE[d.kind] * (elite && d.kind === 'normal' ? 1.25 : 1);
    return { r: D.w * 0.62 * k, h: (D.h + (D.fly || 0)) * k, fly: (D.fly || 0) * k };
  };
  // colours of the seven dungeons for menus: sky, far, accent
  G.THEMES = { 1: ['#e8a860', '#6d4a2c'], 2: ['#7fae6a', '#24402e'], 3: ['#e0b04a', '#4a321e'], 4: ['#a9a6c8', '#33304e'], 5: ['#8f86c8', '#2a2344'], 6: ['#ff7a4a', '#4a1620'], 7: ['#8fb0ff', '#1f2350'] };
})();
