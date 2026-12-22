// hold.js: สะพานชั่วคราวให้อัศวินถืออาวุธทรงใหม่ในหน้าทดสอบ  ตัวจริงคือจุดเสียบ 3 จุดของใบ 26 (hero.js กับ gear.js) มาแล้วลบไฟล์นี้ได้
// AldriaExotics.hold(hero, 'แส้/แส้หางแรคคูน', { rar })   ใส่ null = กลับทรงเดิม
(function () {
  const E = globalThis.AldriaExotics, H = globalThis.AldriaHeroes, W = globalThis.AldriaWeapons;
  // ภาพนิ่งแบบไอคอน: { M, pal } ส่งต่อให้ H.renderer().render() หรือ H.raster()
  const POSE = {};
  E.picture = (kind, name, o) => {
    o = o || {}; const id = H.DATA.weapons.find(w => w.th === kind).id, h = POSE[id] || (POSE[id] = new H.Hero({ sin: 'โทสะ', weapon: id })); if (!h.shots) { h.lite = h.forIcon = true; h.face(1.05, true); h.play('ready', { blend: 0 }); const R = h.pose(); h.shots = h.frames(R, h.solve(R, true), h.rot(R), true).map(f => f.st); }
    const M = new H.Model(), q = W.one[kind + '/' + name], P = H.paints('#cf4540', '#b9472f', { weapon: q.paint }), r = h.M.R, cam = v => [0, 1, 2].map(k => r[k] * v[0] + r[3 + k] * v[1] + r[6 + k] * v[2]); M.R = r; M.map = P.maps.weapon; q.draw(H.gripTo(M, [0, 0, 0], cam([0.62, 0.05, 0.78]), cam([0.1, -1, 0.35])), h.shots[0], { kind, name, rar: o.rar === undefined ? 1 : o.rar, time: o.time || 0, hand: 0, X: H.MAT }); return { M, pal: P.pal };
  };
  E.hold = (hero, id, o) => {
    const q = id && W.one[id], who = E.who[id]; hero.exotic = q ? { q, o: Object.assign({ rar: 1 }, o), kind: who.kind, name: who.name, id: H.DATA.weapons.find(w => w.th === who.kind).id } : null; hero.overlay('exotic', q ? { paint: { weapon: q.paint } } : null);
    if (!hero.exoticBuild) { const build = hero.exoticBuild = hero.build; hero.build = function (P, still) { const x = this.exotic; if (!x || x.id !== this.w.id) return build.call(this, P, still); const old = H.SHAPE[x.id]; let i = 0; H.SHAPE[x.id] = (g, st) => x.q.draw(g, st, { kind: x.kind, name: x.name, rar: x.o.rar, plus: x.o.plus || 0, time: this.time || 0, hand: i++, X: H.MAT }); try { return build.call(this, P, still); } finally { H.SHAPE[x.id] = old; } }; }
    return hero;
  };
})();
