// hold.js: สะพานชั่วคราวให้อัศวินถืออาวุธทรงใหม่ในหน้าทดสอบ  ตัวจริงคือจุดเสียบ 3 จุดของใบ 26 (hero.js กับ gear.js) มาแล้วลบไฟล์นี้ได้
// AldriaExotics.hold(hero, 'แส้/แส้หางแรคคูน', { rar })   ใส่ null = กลับทรงเดิม
(function () {
  const E = globalThis.AldriaExotics, H = globalThis.AldriaHeroes, W = globalThis.AldriaWeapons;
  E.hold = (hero, id, o) => {
    const q = id && W.one[id], who = E.who[id]; hero.exotic = q ? { q, o: Object.assign({ rar: 1 }, o), kind: who.kind, name: who.name, id: H.DATA.weapons.find(w => w.th === who.kind).id } : null; hero.overlay('exotic', q ? { paint: { weapon: q.paint } } : null);
    if (!hero.exoticBuild) { const build = hero.exoticBuild = hero.build; hero.build = function (P, still) { const x = this.exotic; if (!x || x.id !== this.w.id) return build.call(this, P, still); const old = H.SHAPE[x.id]; let i = 0; H.SHAPE[x.id] = (g, st) => x.q.draw(g, st, { kind: x.kind, name: x.name, rar: x.o.rar, plus: x.o.plus || 0, time: this.time || 0, hand: i++, X: H.MAT }); try { return build.call(this, P, still); } finally { H.SHAPE[x.id] = old; } }; }
    return hero;
  };
})();
