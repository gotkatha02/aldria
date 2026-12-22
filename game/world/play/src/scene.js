// scene.js — ของที่วาดทับฉากโลกเปิด: ม่านวงกลมตอนข้ามแมพ ป้ายเหนือประตูกับปากทางดัน ประกายจุดเก็บของ หีบที่เปิดแล้ว
// ลูกศรชี้ของที่ปุ่มใช้อยู่ และฟองคำพูดของคน (DOM ตัวหนังสือจึงคมและตัดบรรทัดเอง)
(function () {
  'use strict'; const G = window.G, X = G && G.world, UI = G && G.UI, K = window.AldriaHudKit; if (!X || !UI || !K || typeof document === 'undefined') return;
  const INK = '#21161f', PAPER = '#fff1d2', SUN = '#ffc23d', el = G.el, ease = t => t * t * (3 - 2 * t), stage = document.getElementById('stage');

  // ------------------------------------------------------------ ม่านวงกลม: ปิดเข้าหาตัวละคร เปิดออกที่แมพใหม่ ข้างละ 0.2 วิ
  const I = X.iris = { k: 1, to: 1, at: 0, done: null, get dark() { return I.k <= 0 && I.to === 0; } };
  const run = to => new Promise(ok => { if (I.done) I.done(); I.from = I.k; I.to = to; I.at = performance.now(); I.done = ok; document.body.classList.toggle('wdark', to === 0); });
  X.close = () => run(0); X.open = () => run(1); X.clearIris = () => { I.k = I.to = 1; if (I.done) { const f = I.done; I.done = null; f(); } document.body.classList.remove('wdark'); };
  function curtain(W) {
    if (I.k === I.to && I.k === 1) return; const R = G.stageR, g = R.g, w = R.cv.width, h = R.cv.height, u = Math.min(1, (performance.now() - I.at) / (X.C.FADE * 500)); I.k = I.from + (I.to - I.from) * u; const p = W.player, x = p.x * R.s + R.ox, y = p.z * 0.5 * R.s + R.oy - 58 * R.s, far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)), e = ease(I.k), r = far * e * e;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; if (G.calm) { g.globalAlpha = 1 - e; g.fillStyle = '#1b1020'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; } else { g.beginPath(); g.rect(0, 0, w, h); if (r > 1) g.arc(x, y, r, 0, 7, true); g.fillStyle = '#1b1020'; g.fill('evenodd'); if (r > 2) { const l = 5 * R.dpr; g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = l * 1.9; g.strokeStyle = INK; g.stroke(); g.lineWidth = l * 0.62; g.strokeStyle = SUN; g.stroke(); } }
    if (u >= 1) { I.k = I.to; const f = I.done; I.done = null; if (f) f(); }
  }

  // ------------------------------------------------------------ ฟองคำพูด   say(คน, ข้อความ, วินาที)
  const wrap = el('div', { id: 'wsay' }); stage.append(wrap); let talk = [];
  X.speak = (n, text, sec, o) => { talk = talk.filter(q => { if (q.n !== n) return true; q.el.remove(); return false; }); while (talk.length > 2) talk.shift().el.remove(); const who = o && o.name === false ? null : (n.name || '').trim(), e = el('div', { class: 'wsb' + (o && o.small ? ' small' : '') }, who ? el('b', {}, who) : null, el('span', {}, text)); wrap.append(e); talk.push({ n, el: e, until: performance.now() + (sec || Math.min(7, 2.6 + text.length * 0.055)) * 1000, W: G.W }); return e; };
  X.hush = () => { for (const q of talk) q.el.remove(); talk = []; };
  function bubbles(W) {
    if (!talk.length) return; const R = G.stageR, z = R.zoom, now = performance.now(); talk = talk.filter(q => { if (q.W !== W) { q.el.remove(); return false; } if (now > q.until) { if (!q.out) { q.out = now; q.el.classList.add('out'); } if (now > q.out + 220) { q.el.remove(); return false; } } return true; });
    for (const q of talk) { const at = q.n.now || q.n, sp = R.sprites.get(q.n.art || 'npc_' + q.n.role, q.n.n || 0, 0), up = sp ? sp.up : 150, x = (at.x * R.s + R.ox) / R.dpr, y = ((at.y * 0.5 - up - 26) * R.s + R.oy) / R.dpr, w = q.w || (q.w = q.el.offsetWidth), h = q.h || (q.h = q.el.offsetHeight), X0 = Math.max(w / 2 + 8, Math.min(innerWidth - w / 2 - 8, x)), Y = Math.max(h + 10, y); q.el.style.transform = `translate(${(X0 - w / 2).toFixed(1)}px,${(Y - h).toFixed(1)}px)`; q.el.style.setProperty('--tail', Math.max(14, Math.min(w - 14, x - X0 + w / 2)).toFixed(1) + 'px'); } void z;
  }

  // ------------------------------------------------------------ ป้ายในฉาก
  const words = new Map(); function word(g, t, x, y, size, color) {      // ตัวหนังสือขอบหมึก อบไว้ใช้ซ้ำ
    const R = G.stageR, z = Math.max(10, Math.round(size * R.dpr)), id = t + '|' + z + color; let c = words.get(id); if (!c) { if (words.size > 90) words.clear(); c = document.createElement('canvas'); let q = c.getContext('2d'); const f = '600 ' + z + 'px Mitr, "Noto Sans Thai", sans-serif'; q.font = f; c.width = Math.ceil(q.measureText(t).width + z * 0.7); c.height = Math.ceil(z * 1.8); q = c.getContext('2d'); q.font = f; q.textAlign = 'center'; q.lineJoin = 'round'; q.lineWidth = z * 0.34; q.strokeStyle = 'rgba(33,22,31,.95)'; q.strokeText(t, c.width / 2, z * 1.22); q.fillStyle = color; q.fillText(t, c.width / 2, z * 1.22); words.set(id, c); } g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - z * 1.22)); return c;
  }
  const spark = (g, x, y, r, a) => { g.globalAlpha = a; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r * 0.8, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r * 0.8, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); g.globalAlpha = 1; };
  X.signs = [];      // ใบอื่นวาดเพิ่มในฉากได้: G.world.signs.push((g, W, toScreen, dpr) => {})
  function signs(W, t) {
    const R = G.stageR, g = R.g, D = R.dpr, s = R.s, p = W.player, map = W.map, w = R.cv.width, h = R.cv.height, at = (x, y, up) => [x * s + R.ox, (y * 0.5 - (up || 0)) * s + R.oy], seen = (q, m) => q[0] > -m && q[1] > -m && q[0] < w + m && q[1] < h + m; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; const bob = Math.sin(t * 3) * 3 * D;
    for (const e of map.warps) {
      const a = at(e.x, e.y); if (!seen(a, 160 * D)) continue; const near = Math.abs(e.x - p.x) + Math.abs(e.y - p.z) < 900, high = e.open && X.tooHigh(W.pl, e); if (!near && !high) continue;
      const top = a[1] - (e.open ? 66 : 84) * s; if (near) { word(g, e.title || e.name, a[0], top - 19 * D, 16, e.open ? PAPER : '#d8cfe4'); word(g, e.open ? (e.town ? 'เมือง · ปลอดภัย' : X.lvText(e.lv)) : 'ยังไม่เปิด', a[0], top, 13.5, e.open ? X.danger(e.lv, e.town) : '#cfc6da'); }
      if (high) { const y = top - (near ? 58 : 20) * D + bob, z = 38 * D, c = X.badge('skull', z, '#ff6a5c'); g.drawImage(c, a[0] - c.width / 2, y - c.height / 2); }
    }
    for (const q of map.spots) {
      if (q.type === 'dungeon' && map.world) { const a = at(q.x, q.y, 0); if (!seen(a, 200 * D) || Math.abs(q.x - p.x) + Math.abs(q.y - p.z) > 1000) continue; word(g, q.title || q.name, a[0], a[1] + 30 * D, 15, q.locked ? '#d8cfe4' : PAPER); word(g, q.locked ? 'เปิดที่ Lv ' + X.C.FARM_LEVEL : 'ดันฟาร์ม · ระดับตามคุณ', a[0], a[1] + 49 * D, 13, q.locked ? '#ffb98a' : '#ffe08a'); if (q.locked) { const c = X.badge('lock', 36 * D, '#d9c6b4'); g.drawImage(c, a[0] - 25 * s - c.width / 2, a[1] - 196 * s + bob - c.height / 2); } continue; }
      if ((q.type === 'dungeon' || q.type === 'pit') && map.city && q.locked && Math.abs(q.x - p.x) + Math.abs(q.y - p.z) < 620) { const a = at(q.x, q.y); if (seen(a, 160 * D)) word(g, 'เปิดที่ Lv ' + X.C.FARM_LEVEL, a[0], q.type === 'pit' ? a[1] - 176 * s : a[1] + 58 * s + 20 * D, 12.5, '#ffb98a'); continue; }
      if (!q.gather) continue; const a = at(q.x, q.y); if (!seen(a, 90 * D)) continue; if (q.state) continue; const far = Math.hypot(q.x - p.x, (q.y - p.z)), c0 = q.gather === 'chest' ? '#ffe27a' : q.gather === 'fish' ? '#e6fbff' : '#fff6c8'; g.fillStyle = c0; for (let i = 0; i < 3; i++) { const f = (t * 0.55 + i / 3 + q.id * 0.37) % 1, b = i * 2.1 + q.id; spark(g, a[0] + Math.cos(b) * 34 * s, a[1] - (26 + f * 46) * s, (5 + 3 * Math.sin(i * 7)) * D * Math.sin(f * Math.PI), Math.sin(f * Math.PI)); }
      if (far < 460) { const c = X.badge(q.gather, 27 * D, PAPER); g.globalAlpha = Math.min(1, (460 - far) / 120); g.drawImage(c, a[0] - c.width / 2, a[1] - 96 * s + bob - c.height / 2); g.globalAlpha = 1; }
    }
    // ปุ่มกำลังหมายถึงใคร
    const u = W.useAt; if (u && !W.over && !G.paused && u.type !== 'dungeon' && u.type !== 'pit' && !u.gather) { const n = u.npc || map.npcs.find(q => q.spot === u.id), q = n ? n.now || n : u, sp = n && R.sprites.get(n.art || 'npc_' + n.role, n.n || 0, 0), a = at(q.x, q.y, (sp ? sp.up : 60) + 30); if (!talk.some(b => b.n === n)) { const z = 8 * D, y = a[1] + Math.sin(t * 5) * 3 * D; g.beginPath(); g.moveTo(a[0] - z, y - z); g.lineTo(a[0] + z, y - z); g.lineTo(a[0], y + z * 0.5); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 5 * D; g.strokeStyle = INK; g.stroke(); g.fillStyle = SUN; g.fill(); } }
    for (const f of X.signs) try { f(g, W, at, D); } catch (e) { console.warn(e); } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  }

  // ------------------------------------------------------------ ของที่เรียงหน้าหลังกับตัวละคร: หีบที่เปิดแล้ว ทับหีบปิดในแผ่นพื้น   ใบอื่นเติมได้ที่ G.world.things.push(W => [{ x, y, w, h, draw(g, sx, sy, s) }])
  X.things = [W => W.map.spots.filter(q => q.gather === 'chest' && q.state && W.map.world).map(q => ({ x: q.x - 44.8, y: q.y - 70.4 + 0.5, w: 130, h: 110, draw: (g, x, y) => { const o = G.stageR.sprites.get('chest_open', 0, 0); if (o) g.drawImage(o.img, x - o.X, y - o.Y); } }))];
  let kept = null, keptAt = 0; X.thingsOf = W => { const now = performance.now(); if (!kept || kept.W !== W || now > keptAt) { let L = []; for (const f of X.things) try { L = L.concat(f(W) || []); } catch (e) { console.warn(e); } kept = { W, L }; keptAt = now + 250; } return kept.L; };

  // ------------------------------------------------------------ ต่อท้ายการวาดของเกม
  const draw = G.drawWorld; let clock = 0; G.drawWorld = (W, dt, real) => {
    if (I.dark && W.world) { const R = G.stageR, g = R.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1b1020'; g.fillRect(0, 0, R.cv.width, R.cv.height); R.last = 0; if (I.done) { const f = I.done; I.done = null; f(); } return; }      // มืดสนิท: ไม่วาดโลก เวลาทั้งหมดให้งานเตรียมแมพ
    draw(W, dt, real); if (!W.world) { if (talk.length) X.hush(); if (I.k < 1) curtain(W); return; } clock += Math.min(real || 0, 0.1);
    const R = G.stageR; for (const n of W.map.npcs) if (n.walk) { const e = R.ents.get(n); if (e) { const q = n.now || (n.now = {}); q.x = e.x; q.y = e.y * 2; } } signs(W, clock); bubbles(W); if (I.k < 1 || I.to < 1) curtain(W);
  };
})();
