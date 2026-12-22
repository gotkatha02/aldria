// plug.js: เสียบสัตว์ขี่เข้าเกมจริง  โหลดหลัง pets/src/plug.js   ในเกมเรียก G.mount 4 จุด: 52_player (คุม ความเร็ว งดตีเอง) และ 58_draw (วาดตัวที่จูง)
// ปุ่ม R หรือปุ่มรูปสัตว์บนจอ = ขึ้นลง   ทุ่งโลกเปิดขี่ได้ ในเมืองจูงเดิน ในดันใช้ไม่ได้
(function () {
  'use strict'; const G = window.G, X = window.AldriaMounts; if (!G || !X || !X.rules) return; const UI = G.UI, Ru = X.rules, HURT_WAIT = 1.5; let m = null, W0 = null, lead = null, gone = [], since = 0, want = false, btn = null, face = '';
  const inv = () => G.pl && G.pl.inv, town = W => !!W && (!!W.safe || !!(W.map && W.map.safe));
  // ใบ 33: แมพโลกเปิดจาก AldriaWorld.load มี map.world อยู่แล้ว จึงขี่ได้เลย  อยากห้ามบางแมพ ใส่ map.noRide = true
  G.canRide = G.canRide || (W => !!(W && W.map && W.map.world && !W.map.noRide && !town(W)));
  const fresh = c => X.make(c.id, { tack: c.tack, name: c.name }), hero = W => W.player && W.player.anim && W.player.anim.h;
  // เครื่องช้าใช้ภาพอัศวินที่เก็บไว้: ให้รู้ว่ากำลังขี่ตัวไหน และวาดเงากับฝุ่นครบ
  function kept(a, on) { if (!a || !a.kept) return; if (!on) { for (const k of ['kept', 'keep', 'shelf']) delete a[k]; a.key = null; return; } const P = Object.getPrototypeOf(a), id = '|' + m.id + m.tack; a.shelf = k => P.shelf.call(a, k) + id; a.keep = (i, c, ...r) => { const h = a.h, q = [m.go, m.run]; h.still_ = true; m.go = /walk|run/.test(c.name) ? 1 : 0; m.run = c.name === 'run' ? 1 : 0; try { return P.keep.call(a, i, c, ...r); } finally { h.still_ = false; [m.go, m.run] = q; } }; a.kept = (g, x, y, s) => { if (m.up < 1 || m.grow !== 1) return false; m.under(g, x, y, s); if (!P.kept.call(a, g, x, y, s)) return false; m.above(g, x, y, s); return true; }; }
  function up(W) { const c = Ru.current(inv()), h = hero(W), p = W.player; if (!c || !h || p.dead || W.over) return false; if (W.t - p.lastHurt < HURT_WAIT) { if (G.say) G.say('เพิ่งโดนตี รอสักครู่'); return false; } m = fresh(c); m.calm = !!G.calm; m.light = h.light; m.ride(h); kept(p.anim, true); since = W.t; p.path = null; G.sfx('dodge'); G.tell && G.tell('mount', { id: c.id, on: true }); return true; }
  // ลงทันที คุมตัวได้เลย ตัวสัตว์วิ่งจากไปเอง
  function down(W, why) { if (!m || !m.h) return; const p = W && W.player; if (p) kept(p.anim, false); m.off(why === 'hit'); if (p && W.map) { gone.push(new X.Leave(m, p.x, p.z)); if (gone.length > 2) gone.shift(); } m = null; if (why !== 'room') G.sfx('puff'); G.tell && G.tell('mount', { on: false, why }); }
  const unlead = W => { if (!lead) return; gone.push(new X.Leave(lead.m, lead.x, lead.y)); lead = null; void W; };
  function toggle(W) { W = W || G.W; if (!W || !W.player || !inv()) return; const p = W.player; if (m && m.h) return down(W, 'key'); if (lead) { unlead(W); return; } const c = Ru.current(inv()); if (!c) { if (G.say) G.say('ยังไม่มีสัตว์ขี่ ไปที่คอกสัตว์ในเมือง'); return; } if (G.canRide(W)) up(W); else if (town(W)) { const d = p.dir + Math.PI; lead = new X.Lead(fresh(c), p.x + Math.cos(d) * 30, p.z + Math.sin(d) * 30, p.dir); lead.m.calm = !!G.calm; lead.m.burst(12); lead.path = [[p.x, p.z]]; } else if (G.say) G.say('ขี่ในดันไม่ได้'); }
  // เปลี่ยนสีหรือตัวในคอกแล้วเห็นผลเลย
  function sync() { const c = inv() && Ru.current(inv()); for (const q of [m, lead && lead.m]) if (q) { if (!c || c.id !== q.id) { if (q === m) down(G.W, 'key'); else unlead(G.W); } else { q.name = c.name; if (q.tack !== c.tack) { q.paint(c.tack); if (q === m && G.W && G.W.player) { kept(G.W.player.anim, false); kept(G.W.player.anim, true); } } } } }
  G.mount = {
    get on() { return !!(m && m.h); }, get m() { return m; }, get lead() { return lead; }, toggle, sync,
    // ต้นทุกก้าวของผู้เล่น
    step(W, dt, inp) {
      if (W !== W0) { if (m && m.h) { const h = m.h; m.off(true); void h; if (W0 && W0.player) kept(W0.player.anim, false); const c = inv() && Ru.current(inv()); m = null; if (c && G.canRide(W) && hero(W)) { m = fresh(c); m.calm = !!G.calm; m.ride(hero(W), { now: true }); kept(W.player.anim, true); since = W.t; } } W0 = W; lead = null; gone = []; }      // ข้ามแมพในทุ่งยังขี่อยู่
      const p = W.player; if (want) { want = false; toggle(W); } if (m && m.h) { if (m.h !== hero(W)) { m.off(true); m = null; } else if (p.dead || W.over || !G.canRide(W)) down(W, 'room'); else if (p.lastHurt > since) down(W, 'hit'); else if ((inp.skill != null && inp.skill >= 0) || inp.dodge) down(W, 'skill'); else if (p.stun > 0 || p.sleep > 0) down(W, 'hit'); }
      if (lead) { if (!town(W) || p.dead) lead = null; else lead.step(dt, p.x, p.z); } if (gone.length) gone = gone.filter(q => q.step(dt));
    },
    k(W) { return m && m.h && G.canRide(W) ? X.SPEED : 1; },
    draw(W, L) {
      const put = (q, rope) => L.push({ x: q.x, y: q.y, w: 420, h: 300, draw: (g, x, y, s) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); q.m.light = hero(W) ? hero(W).light : null; q.m.draw(g, x, y, s); if (rope) { const p = W.player, h = hero(W), a = q.m.halter(); if (h && Math.hypot(p.x - q.x, p.z - q.y) < 260) { const e = h.world(h.solve(h.pose()).hands.l[0], h.rot(h.pose())), hx = x + (p.x - q.x) * s, hy = y + (p.z - q.y) * 0.5 * s; X.rope(g, [hx + e.x * s, hy + (e.y * 0.5 - e.z) * s], [x + a.x * s, y + (a.y * 0.5 - a.z) * s], s); } } g.restore(); } });
      if (lead) put(lead, true); for (const q of gone) put(q); look(W);
    }
  };
  // ------------------------------------------------------------ ปุ่มบนจอ กับปุ่ม R
  function look(W) { if (!btn) { const box = document.getElementById('stage'); if (!box) return; btn = document.createElement('button'); btn.id = 'rideBtn'; btn.type = 'button'; btn.addEventListener('pointerdown', e => e.stopPropagation()); btn.addEventListener('click', () => { want = true; }); box.append(btn); } const c = inv() && Ru.current(inv()), show = !!c && UI.cur === 'play' && (G.canRide(W) || town(W)); if (btn.hidden === show) btn.hidden = !show; if (!show) return; const id = c.id + c.tack; if (id !== face) { face = id; const src = X.UI.pic(X.byId.get(c.id), c.tack, true), cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height; cv.getContext('2d').drawImage(src, 0, 0); btn.replaceChildren(cv); } const on = !!(m && m.h) || !!lead, t = (town(W) ? (on ? 'ส่งกลับคอก' : 'จูงเดิน') : on ? 'ลงจากหลัง' : 'ขึ้นขี่') + ' ' + c.name; btn.classList.toggle('on', on); btn.classList.toggle('town', town(W)); if (btn.title !== t) { btn.title = t; btn.setAttribute('aria-label', t); } }
  window.addEventListener('keydown', e => { if (e.code !== 'KeyR' || e.repeat || e.ctrlKey || e.metaKey || G.cine || !UI || UI.cur !== 'play' || (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName))) return; want = true; });
  G.listen(what => { const S = inv(); if (what === 'open' && S) { Ru.open(S); m = null; lead = null; W0 = null; } });
  // ------------------------------------------------------------ แท็บ "คอกสัตว์" ต่อท้ายแท็บเดิม
  if (!UI || !UI.town || !X.UI) return; const old = UI.town; let mine = false, ui = null;
  UI.town = tab => {
    if (ui) { ui.destroy(); ui = null; } mine = tab === 'mounts' || (!tab && mine); old(mine ? 'hero' : tab); const bar = document.querySelector('#town .tabs'); if (!bar || UI.cur !== 'town') return; const b = G.el('button', { class: mine ? 'on' : '', onclick: () => { G.sfx('ui_tap'); UI.town('mounts'); } }, 'คอกสัตว์'), at = [...bar.children].find(x => x.textContent === 'โรงตีเหล็ก'); bar.insertBefore(b, at || null); if (!mine) return;
    for (const x of bar.children) x.classList.toggle('on', x === b); document.querySelector('#town').dataset.tab = 'mounts'; const body = document.querySelector('#town .tbody'), box = G.el('div', { class: 'mntbox' }); body.replaceChildren(box); const W = G.W, world = W && W.map && W.map.world;
    ui = X.UI.mount(box, { S: inv(), level: G.pl.level, town: town(W), where: world ? W.map.id : undefined, hero: () => G.makeKnight(G.pl).h, sfx: n => G.sfx(n), say: t => UI.toast(t), calm: G.calm, onChange: () => { sync(); G.save(); } });
  };
  const close = UI.closePage; if (close) UI.closePage = () => { if (ui) { ui.destroy(); ui = null; } mine = false; close(); };
})();
