// game.js: เสียบระบบเซฟเข้าเกมมุมเฉียงของใบ 6  โหลดหลัง 64_itemui.js ก่อน 70_main.js  (ดู README หัวข้อ เสียบเข้าเกม)
(function () {
  'use strict';
  const G = window.G, UI = G.UI, A = window.AldriaSaves, V = G.saves = A.open(A.local(), { sys: G.sys, E: G.E, gemOpen: G.gemOpen }); let warned = 0, page = null, asked = false;
  const later = () => { if (!asked) { asked = true; A.persist(); } };      // ขอที่เก็บถาวรครั้งแรกที่มีของให้เก็บ
  const told = r => { if (!r.ok && UI && UI.toast && Date.now() - warned > 15000) { warned = Date.now(); UI.toast(r.msg); } return r; };
  G.save = () => { const pl = G.pl; if (!pl) return; if (V.live === pl) { told(V.save(pl)); return; } if (pl.id == null) { const r = told(V.create(pl)); if (r.ok) later(); } };
  G.load = () => { const pl = V.pick(); if (pl) later(); return pl; };
  addEventListener('pagehide', () => { if (G.pl) G.save(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && G.pl) G.save(); });
  if (!UI) return;

  const shut = () => { if (!page) return; page.ui.destroy(); page.box.remove(); const f = page.after; page = null; if (f) f(); };
  G.savePage = (tabs, tab, after) => {
    shut(); const box = document.createElement('div'); box.style.cssText = 'position:fixed;inset:0;z-index:60'; document.body.append(box);
    page = { box, after, ui: window.AldriaSavesUI.mount(box, { saves: V, tabs, tab, look: G.lookOfHero, icon: it => G.itemPic(it, 56), sfx: n => G.sfx(n), calm: G.calm, onClose: shut, onPlay: () => { page.after = null; shut(); G.continueGame(); }, onNew: () => { page.after = null; shut(); UI.create(); },
      onChange: () => { if (G.pl && V.live === G.pl) { if (G.rebuilt) G.rebuilt(); G.refreshHero(); } }, onReplace: () => { G.pl = null; G.W = null; page.after = () => UI.title(); } }) };
  };
  UI.title = () => {
    const box = document.querySelector('#title .menu'), L = V.heroes(), h = L.find(q => q.current) || L[0], B = (t, f, c) => G.el('button', { class: c, onclick: f }, t); box.innerHTML = ''; const heroes = t => G.savePage(['heroes', 'backup'], t, () => UI.title());
    if (h) box.append(B('เล่นต่อ · บาป' + h.sin + ' Lv ' + h.level, () => G.continueGame(), 'big primary'), B('ตัวละคร ' + L.length + '/' + V.MAX, () => heroes('heroes'), 'big')); else box.append(B('เริ่มเกม', () => UI.create(), 'big primary'), B('นำเข้าเซฟ', () => heroes('backup'), 'big')); UI.show('title'); if (V.notices.length) UI.toast(V.notices.splice(0).join(' · '));
  };
  // เพนนี: คลังกับโค้ดบิ้ว  ที่อื่นในเมืองเหมือนเดิม
  const use = UI.use; UI.use = () => { const W = G.W, s = W && W.safe && !G.paused ? G.useSpot(W) : null; if (!s || s.type !== 'stash') { use(); return; } G.sfx('ui_open'); G.paused = true; G.savePage(['stash', 'build', 'backup'], 'stash', () => { G.paused = false; if (UI.hud) UI.hud(); }); };
  addEventListener('keydown', e => { if (!page) return; if (e.key === 'Escape') { if (page.box.querySelector('.asv-sheet')) return; shut(); } if (!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) e.stopImmediatePropagation(); }, true);
})();
