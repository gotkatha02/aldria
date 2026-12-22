// game.js: เสียบระบบเซฟเข้าเกมมุมเฉียงของใบ 6  โหลดหลัง 60_ui.js ก่อน 66_hud.js (หน้านี้ต้องได้ปุ่ม Esc ก่อน)  (ดู README หัวข้อ เสียบเข้าเกม)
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
    page = { box, after, ui: window.AldriaSavesUI.mount(box, { saves: V, tabs, tab, look: G.lookOfHero, icon: it => G.itemPic(it, 56), sfx: n => G.sfx(n), calm: G.calm, onClose: shut, onPlay: () => { page.after = null; shut(); G.UI.screen.hide(); G.continueGame(); }, onNew: () => { page.after = null; shut(); UI.create(); },
      onChange: () => { if (G.pl && V.live === G.pl) { if (G.rebuilt) G.rebuilt(); G.refreshHero(); } }, onReplace: () => { G.pl = null; G.W = null; page.after = () => UI.title(); } }) };
  };
  addEventListener('keydown', e => { if (!page) return; if (e.key === 'Escape') { if (page.box.querySelector('.asv-sheet')) return; shut(); } if (!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) e.stopImmediatePropagation(); }, true);
})();
