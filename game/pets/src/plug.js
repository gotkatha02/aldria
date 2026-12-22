// plug.js: เสียบสัตว์เลี้ยงเข้าเกมจริง  โหลดหลัง 64_itemui.js  ในเกมมี 4 บรรทัดที่เรียก G.pet: 56_floor (เดิน เก็บ) และ 58_draw (วาด)
(function () {
  'use strict';
  const G = window.G, X = window.AldriaPets; if (!G || !X) return; const UI = G.UI; let p = null, W0 = null, ev = [], at = null, seen = new WeakSet(); const FRONT = 90;
  const inv = () => G.pl && G.pl.inv, scale = () => (G.stageR ? G.stageR.s : 1.2);
  // ตัวที่เลือกอยู่ในเซฟ  เปลี่ยนตัวหรือสีแล้วสร้างใหม่
  function now(W) { const S = inv(), c = S && X.current(S); if (!c) { if (p) { bring(W || W0); p = null; } return null; } if (!p || p.name !== c.name) { if (p) bring(W || W0); p = X.load(c.name, { color: c.color }); warm(); } else if (p.color !== c.color) { p.color = c.color; warm(); } return p; }
  const warm = () => { if (p && typeof document !== 'undefined' && window.AldriaMobs && window.AldriaMobs.PetKit && G.stageR) X.warm(p, scale()); };
  // ของในปากกลับไปอยู่บนพื้นตรงเท้าผู้เล่น เกมจึงเก็บให้ด้วยกติกาเดิม ยอดทองนับที่เดียว
  const give = W => L => { const q = W.player; for (const l of L) { l.x = q.x; l.z = q.z; l.t = Math.max(l.t, 1); l.petNo = true; l.spilt = 0; W.loot.push(l); } if (L.length && !W.safe) G.sfxAt(W, 'pickup', q); };
  const bring = W => { if (p && p.brain && W && W.player) p.brain.drop({ give: give(W) }); };
  const heroOf = W => { const q = W.player; return { x: q.x, y: q.z, vx: q.vx || 0, vy: q.vz || 0, hp: q.maxHp > 0 ? Math.max(0, q.hp / q.maxHp) : 1 }; };
  function step(W, dt) {
    if (!now(W) || !W.map || !W.player) return; if (W !== W0) { W0 = W; seen = new WeakSet(); p.placed = false; if (W.safe) ev.push('town'); }
    if (!W.over) for (const l of W.loot) if (l.item && !seen.has(l)) { seen.add(l); if (l.item.rar >= 3) { ev.push('legend'); at = l; } } if (W.bossDead && !W.petWon) { W.petWon = true; ev.push('win'); } if (W.over && !W.over.win && !W.over.left && !W.petCried) { W.petCried = true; ev.push('death'); }
    const b = W.boss && !W.boss.dead ? W.boss : null, e = ev; ev = [];
    p.update(dt, { hero: heroOf(W), map: W.map, event: e, at, loot: W.over || W.safe ? null : W.loot, take: l => { const i = W.loot.indexOf(l); if (i >= 0) W.loot.splice(i, 1); }, give: give(W), boss: b && { x: b.x, y: b.z } }); at = null;
  }
  G.pet = {
    get p() { return p; }, now, bring,
    tick: step,                                                                                      // ทุกก้าวของเกม
    pick: W => { if (W.over || W.exitT > 0.35) bring(W); },                                          // กำลังออกจากชั้น: ส่งของในปากก่อน
    draw(W, L) { if (!p || W !== W0) return; if (W.over) step(W, W.frameDt || 0); const A = window.AldriaMaps, f = [1, 0.66, 0.33].map(k => k * FRONT).find(q => A.lineClear(W.map, p.x, p.y, p.x, p.y + q, 4)) || 0;      // ตัวเล็ก: อยู่หน้ามอนที่ยืนใกล้กัน จะได้ไม่จมหายในฝูง แต่ไม่ทะลุกำแพง
      L.push({ x: p.x, y: p.y + f, w: 130, h: 120 + f, draw: (g, x, y, s) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); p.draw(g, x, y - f * 0.5 * s, s); g.restore(); } }); },
  };
  const tell = g => { if (!g) return; const d = X.byName.get(g.name), t = (g.isNew ? 'ได้สัตว์เลี้ยง: ' : 'ได้สีใหม่: ') + g.name + (g.isNew ? '' : ' ' + d.colors[g.color][0]); G.sfx(g.isNew ? 'quest' : 'chest'); if (g.isNew && G.banner) G.banner(t, g.first ? 'ตามมาช่วยเก็บทองแล้ว เปลี่ยนตัวได้ในหน้าสัตว์เลี้ยง' : d.joke); else if (G.say) G.say(t); };
  G.listen((what, d) => {
    const S = inv(); if (!S) return; if (what === 'open') { X.open(S); p = null; W0 = null; } else if (what === 'floor' || what === 'town') warm();
    else if (what === 'kill') tell(X.onKill(S, d).got); else if (what === 'clear') tell(X.onClear(S, d.dungeon).got);
  });

  // ------------------------------------------------------------ แท็บ "สัตว์เลี้ยง" ในหน้าเมนู ต่อท้ายแท็บเดิม
  if (!UI || !UI.town || !X.UI) return; const town = UI.town; let mine = false, ui = null;
  UI.town = tab => {
    if (ui) { ui.destroy(); ui = null; } mine = tab === 'pets' || (!tab && mine); town(mine ? 'hero' : tab); const bar = document.querySelector('#town .tabs'); if (!bar || UI.cur !== 'town') return; const b = G.el('button', { class: mine ? 'on' : '', onclick: () => { G.sfx('ui_tap'); UI.town('pets'); } }, 'สัตว์เลี้ยง'), last = [...bar.children].find(x => x.textContent === 'โรงตีเหล็ก'); bar.insertBefore(b, last || null); if (!mine) return;
    for (const x of bar.children) x.classList.toggle('on', x === b); document.querySelector('#town').dataset.tab = 'pets'; const body = document.querySelector('#town .tbody'), box = G.el('div', { class: 'petbox' }); body.replaceChildren(box);
    ui = X.UI.mount(box, { S: G.pl.inv, cleared: G.pl.cleared || 0, town: !!(G.W && G.W.kind === 'town'), mats: G.MATS, sfx: n => G.sfx(n), say: t => UI.toast(t), calm: G.calm, onChange: () => { now(G.W); G.save(); } });
  };
  const close = UI.closePage; if (close) UI.closePage = () => { if (ui) { ui.destroy(); ui = null; } mine = false; close(); };
})();
