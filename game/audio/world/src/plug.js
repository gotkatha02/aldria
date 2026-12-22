// plug.js — เสียบเสียงโลกเปิดเข้าเกมจริง โหลดหลัง src/65_sfx.js   ดูแมพและตำแหน่งผู้เล่นเองทุกรอบเช็ก ใบ 33 จึงไม่ต้องเรียกอะไรเพิ่ม
// ทำงานเฉพาะแมพโลกเปิด (map.world) ในดันและเมืองเดิมเพลงยังเป็นไปตาม G.song เหมือนเดิม
(function () {
  'use strict';
  const G = window.G, A = window.AldriaAudio; if (!G || !A || !A.zone || !G.listen) return; const P = A._in, STRIDE = 88, RIDE = 150;
  let W0 = null, up = false, px = 0, pz = 0, go = 0, left = false;
  const world = () => { const W = G.W; return W && W.map && W.map.world && W.player ? W : null; };
  // เจ้าถิ่นที่ยังไม่ตายอยู่ใกล้พอที่จะสู้กัน
  const boss = (W, p) => !!G.enemiesIn && G.enemiesIn(W, e => e.field && !e.dead && Math.hypot(e.x - p.x, e.z - p.z) < (up ? 1500 : 760)).length > 0;
  P.onTick.push(() => {
    const W = world(); if (!W) { if (W0) { W0 = null; up = false; A.zone(null); } return; } const p = W.player, id = W.map.id, b = !W.safe && !W.over && boss(W, p); if (W !== W0) { W0 = W; px = p.x; pz = p.z; go = 0; } up = b; if (W.over && !W.over.win) { A.hear(p.x, p.z); return; }
    const song = A.zoneSong(id, b); if (P.want !== song) G.song(song); const st = A.zoneState(); if (st.id !== id || st.boss !== b) A.zone(id, { map: W.map, boss: b }); A.hear(p.x, p.z);
  });
  // ก้าวเท้าตามระยะที่เดินจริง วิ่งเร็วก็ก้าวถี่ขึ้นเอง   ขี่สัตว์อยู่: ใบ 58 ตั้ง W.player.mount = เลขโซนของสัตว์ตัวนั้น หรือ 'hoof' 'paw' 'wheel' 'float'
  const walk = () => { requestAnimationFrame(walk); const W = world(); if (!W || W !== W0 || G.paused) return; const p = W.player, d = Math.hypot(p.x - px, p.z - pz); px = p.x; pz = p.z; if (d > 120 || p.dodgeT > 0) { go = 0; return; } if (d < .2) { go = Math.max(go - 4, 0); return; } go += d; const m = p.mount, on = m != null && m !== false; if (go < (on ? RIDE : STRIDE)) return; go = 0; left = !left; const o = { x: left ? -.09 : .09 }; if (on) A.ride(m === true ? 'hoof' : m, o); else A.step(null, o); };
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(walk);
  G.listen((what, d) => {
    if (!world() && what !== 'warp') return;
    if (what === 'warp') G.sfx('gate'); else if (what === 'gather') G.sfx({ ore: 'gather_ore', wood: 'gather_wood', herb: 'gather_herb', fish: 'fish_catch' }[d.kind] || 'pickup'); else if (what === 'fieldBoss') G.sfx(d.up ? 'field_boss' : 'field_down'); else if (what === 'spot' && d.type === 'chest') G.sfx(d.kind === 'gold' || d.kind === 'boss' ? 'chest_gold' : 'chest_wild');
  });
})();
