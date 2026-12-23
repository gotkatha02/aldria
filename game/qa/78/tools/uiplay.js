// uiplay.js — เล่นเกมจริงในเบราว์เซอร์ด้วยการแตะปุ่มบนจอเท่านั้น: แตะป้ายภารกิจให้เดินไป กดปุ่มคุย ตอบบทสนทนา เปิด "เดินเอง" ตอนต้องสู้ เปิดสมุดหาภารกิจใหม่
//   นาฬิกาในเกมเร่งได้ (วาดทุก 12 เฟรม) แต่ทุกระบบเดินครบทุกเฟรม     ใช้ใน play7.js (15 นาทีแรก) กับ quests.js (จบภารกิจโซน 1–7)
'use strict';
const Q = require('./lib');
// ของในหน้าเกมที่สคริปต์ใช้   อ่านอย่างเดียว ไม่แตะกติกา
const INPAGE = () => {
  window.__T = 0; const step = __step; window.__step = (n, dt) => { step(n, dt); if (G.W && !G.paused) window.__T += (n || 1) * (dt || 1 / 60); };
  const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden'; }, box = e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: Math.round(r.width), h: Math.round(r.height), t: e.textContent.trim().replace(/\s+/g, ' ').slice(0, 70) }; };
  const top = e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!!t && (t === e || e.contains(t))) return true; window.__cover = t ? (t.id ? '#' + t.id : '') + '.' + t.className + ' ' + t.textContent.trim().slice(0, 30) : 'นอกจอ'; return false; };
  window.__ui = {
    // หน้าที่เปิดอยู่ตอนนี้
    now() { const W = G.W; if (G.cine) return 'cine'; const s = document.querySelector('.aq .full'); if (vis(s)) return s.classList.contains('talk') ? 'talk' : 'page'; if (vis(document.querySelector('.wm'))) return 'card'; if (vis(document.querySelector('#wcabin'))) return 'cabin'; if (vis(document.querySelector('#modal'))) return 'modal'; if (G.UI.cur !== 'play') return G.UI.cur || 'none'; if (!W || !W.world || G.paused) return 'wait'; return W.over ? 'over' : 'play'; },
    tracks() { return [...document.querySelectorAll('.aq .tk')].filter(vis).map(e => Object.assign(box(e), { id: e.dataset.id || 'lead', top: top(e), ready: e.classList.contains('rdy') })); },
    use() { const e = document.querySelector('.ah .use'); return vis(e) && !e.hidden ? Object.assign(box(e), { top: top(e) }) : null; },
    talk() { const e = document.querySelector('.aq .talk'); if (!e) return null; const A = [...e.querySelectorAll('.acts .bt')].filter(vis); if (!A.length) { const b = e.querySelector('.bub').getBoundingClientRect(); return { x: b.x + b.width * 0.6, y: b.y + b.height * 0.55, more: true }; } return { list: A.map(b => Object.assign(box(b), { go: b.classList.contains('go'), ok: b.classList.contains('ok'), top: top(b) })) }; },
    find(re, root) { const e = [...document.querySelectorAll((root || '') + ' button')].find(b => vis(b) && !b.disabled && new RegExp(re).test(b.textContent)); return e ? Object.assign(box(e), { top: top(e) }) : null; },
    // เดินต่อจนถึงหรือมีอะไรเปลี่ยน   คืนเหตุผล
    walk(max) { let idle = 0, t = 0; const W0 = G.W, q0 = JSON.stringify(G.pl.inv.quests && G.pl.inv.quests.on); while (t < max) { __fast1(); t += 1 / 60; const W = G.W; if (!W || W !== W0 || G.paused || W.over) return 'changed'; idle = W.path ? 0 : idle + 1 / 60; if (idle > 0.9) return JSON.stringify(G.pl.inv.quests.on) !== q0 ? 'quest' : 'idle'; } return 'max'; },
    // สู้หรือรอ จนเงื่อนไขเป็นจริง
    run(sec, until) { let t = 0; const W0 = G.W, f = until ? new Function('W', 'return (' + until + ')') : null; while (t < sec) { __fast1(); t += 1 / 60; const W = G.W; if (!W || W !== W0 || G.paused || W.over) return 'changed'; if (f && f(W)) return 'done'; } return 'max'; },
    quest(id) { const s = G.pl.inv.quests, a = s.on[id]; return a ? { i: a.i, n: a.n, fail: !!a.fail } : s.done[id] ? 'done' : null; },
    info() { const W = G.W, p = W && W.player, q = W && W.world && G.world.steps(W.map, p.x, p.z); return { map: W && W.world && W.world.id, at: q && q.map(v => +v.toFixed(1)), hp: p && +(p.hp / p.maxHp).toFixed(2), lv: G.pl.level, gold: Math.round(G.pl.inv.gold), T: Math.round(__T), done: Object.keys(G.pl.inv.quests.done).length, on: Object.keys(G.pl.inv.quests.on), boss: W && W.boss && !W.boss.dead ? W.boss.name : null }; },
  };
  let k = 0; const D = G.drawWorld; window.__fast1 = () => { const skip = ++k % 12; if (skip) G.drawWorld = () => {}; try { __step(1); } finally { G.drawWorld = D; } };
};
async function start(o) {
  const g = await Q.open(Object.assign({ step: true }, o)), log = [], ui = g.ui = {}; g.log = log; g.note = async (t, bad) => { const i = await g.js(() => window.__ui && G.pl && G.W ? __ui.info() : null).catch(() => null), l = { m: i ? +(i.T / 60).toFixed(1) : 0, lv: i && i.lv, map: i && i.map, at: i && i.at, t, bad: !!bad }; log.push(l); if (!o.quiet) console.log(String(l.m).padStart(6) + ' นาที Lv ' + l.lv + ' ' + l.map + (bad ? ' !! ' : ' | ') + t + (bad && l.at ? ' @' + l.at : '')); };
  ui.now = () => g.js(() => __ui.now()); ui.info = () => g.js(() => __ui.info());
  // แตะปุ่ม: ถ้ามีของบังจดเป็นบั๊ก
  ui.tap = async (b, what) => { if (!b) return false; if (b.top === false && /wlate|s16tip/.test(await g.js(() => window.__cover || ''))) await g.wait(260); else if (b.top === false) await g.note(`ปุ่ม "${b.t || what}" มีของบังตอนจะกด: ${await g.js(() => window.__cover)}`, true); await g.press(b.x, b.y); await g.wait(60); return true; };
  // รอจนกลับมาเล่นได้ (เปลี่ยนแมพ โหลดภาพ)
  ui.settle = async (sec = 60) => { const t0 = Date.now(); for (;;) { const s = await ui.now(); if (s === 'cine') await g.js(() => G.cine && G.cine.skip && G.cine.skip()); else if (s !== 'wait' && s !== 'none' && s !== 'over') return s; else if (h > w0(g)) { /* จอตั้ง */ } const r = await g.js(() => { const b = [...document.querySelectorAll('button')].find(b => /เล่นแนวตั้ง/.test(b.textContent) && b.offsetParent); if (!b) return null; const q = b.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; }); if (r) await g.press(r.x, r.y); if (Date.now() - t0 > sec * 1000) { await g.note('ค้างที่สถานะ ' + s + ' เกิน ' + sec + ' วิ', true); return s; } await g.wait(120); } };
  const h = 1, w0 = () => 2;
  g.newGame = async (sin, style) => {
    await g.wait(300); await ui.tap(await g.find('เริ่มเกม|ตัวใหม่')); await g.until(() => G.UI.cur === 'create' || !!document.querySelector('#hud .ah'), 20); await g.wait(500); await g.js(INPAGE);
    if (sin) { const b = await g.js(s => { const e = [...document.querySelectorAll('button')].find(b => b.offsetParent && b.textContent.trim() === s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sin); if (!b) await g.note('หาปุ่มอัศวิน ' + sin + ' ไม่เจอ', true); else await g.press(b.x, b.y); await g.wait(500); } if (style) { const T = await g.js(([s, i]) => G.stylesOf(s)[i].title, [sin, style]), b = await g.js(t => __ui.find(t), T); await ui.tap(b); await g.wait(400); }
    await g.shot('เลือก_' + (sin || '')); await ui.tap(await g.find('เริ่มผจญภัย')); await g.wait(500); await ui.settle(90); await g.js(() => { __T = 0; }); await g.note('เริ่มเล่น');
  };
  // บทสนทนา: แตะอ่านต่อ เลือกปุ่มเหลืองหรือเขียวก่อน   คำถามลองตอบทีละข้อ
  ui.chat = async () => { let k = 0, ask = 0, last = ''; while ((await ui.now()) === 'talk' && k++ < 90) { const b = await g.js(() => __ui.talk()); if (!b) break; if (b.more) { await g.press(b.x, b.y); await g.wait(70); continue; } const L = b.list, y = L.find(q => q.ok) || L.find(q => q.go); if (o.look && L.map(q => q.t).join() !== last) { last = L.map(q => q.t).join(); await g.shot('คุย'); } if (y) await ui.tap(y); else { const T = L.filter(q => !/ลาก่อน|ไว้ก่อน/.test(q.t) && !/Lv \d+$/.test(q.t)); const c = T.length ? T[ask++ % T.length] : L[L.length - 1]; await ui.tap(c); } await g.wait(90); } if (k > 88) await g.note('บทสนทนาไม่จบ', true); };
  ui.card = async () => { const b = await g.js(() => { const e = document.querySelector('.wm .wb.go') || document.querySelector('.wm .wb'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, t: e.textContent.trim() }; }); if (b) { await ui.tap(b); await g.wait(300); } return b; };
  // "เดินเอง" เปิดหรือปิดด้วยปุ่มบนจอ
  ui.hunt = async on => { if ((await g.js(() => !!G.botOn)) === on) return; const b = await g.js(() => { const e = [...document.querySelectorAll('.ah .tg')].find(e => /เดินเอง/.test(e.textContent)); if (!e) return null; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { x: r.x + r.width / 2, y: r.y + r.height / 2, t: 'เดินเอง', top: t === e || e.contains(t) }; }); if (b) await ui.tap(b); else await g.js(v => { G.botOn = v; }, on); };
  // ทำภารกิจ id หนึ่งขั้น: แตะป้าย เดินไป แล้วทำสิ่งที่ปุ่มหรือป้ายบอก   คืนสิ่งที่เกิดขึ้น
  ui.follow = async id => {
    const s = await ui.now(); if (s === 'talk') { await ui.chat(); return 'talk'; } if (s === 'card') { const b = await ui.card(); return 'card ' + (b && b.t); } if (s === 'page' || s === 'modal' || s === 'cabin') { await g.page.keyboard.press('Escape'); await g.wait(250); return 'close'; } if (s !== 'play') { await ui.settle(); return s; }
    const T = await g.js(() => __ui.tracks()), k = T.find(q => q.id === id) || (id ? null : T[0]); if (!k) return 'notrack'; const q0 = await g.js(i => JSON.stringify(__ui.quest(i)), k.id); await ui.tap(k); let r = '';
    for (let n = 0; n < 14; n++) { r = await g.js(() => __ui.walk(90)); if (r === 'changed') { const s2 = await ui.settle(); if (s2 !== 'play') return s2; continue; } if (r === 'max') { await g.note('เดินตามป้าย ' + k.t + ' เกิน 90 วิในแมพเดียว', true); break; } break; }
    const u = await g.js(() => __ui.use()); if (u && /คุยกับ/.test(u.t)) { await ui.tap(u); await g.wait(160); if ((await ui.now()) === 'talk') await ui.chat(); else await g.note('กด "' + u.t + '" แล้วไม่มีบทสนทนา', true); return 'talk'; }
    if (u && /ลานซ้อม/.test(u.t) && /สกิล/.test(k.t)) { await ui.tap(u); if (!(await g.until(() => G.W && G.W.kind === 'dummy' && !G.paused, 40))) await g.note('เข้าลานซ้อมไม่ได้', true); for (let n = 0; n < 8; n++) { await g.js(() => { for (let i = 0; i < 300; i++) __fast1(); }); if ((await g.js(i => JSON.stringify(__ui.quest(i)), k.id)) !== q0 && !/"i":0/.test(await g.js(i => JSON.stringify(__ui.quest(i)), k.id))) break; } if (!g.dummyShot) { g.dummyShot = 1; await g.shot('ลานซ้อม'); } await ui.tap(await g.js(() => __ui.find('กลับเมือง'))); await g.until(() => !!(G.W && G.W.world && !G.paused), 60); await ui.settle(); return 'step'; }
    if (u && /จุดแสง|โชว์สกิล/.test(u.t)) { const i0 = await g.js(i => __ui.quest(i).i, k.id); for (let n = 0; n < 30; n++) { const b = await g.js(() => __ui.use()); if (!b || !/จุดแสง|โชว์สกิล/.test(b.t)) break; await ui.tap(b); await g.js(() => __ui.run(0.8)); if ((await g.js(i => { const q = __ui.quest(i); return q && q.i; }, k.id)) !== i0) break; } }
    const q1 = await g.js(i => JSON.stringify(__ui.quest(i)), k.id); return q1 !== q0 ? 'step' : r;
  };
  // สู้ด้วยปุ่มเดินเองจนขั้นเปลี่ยน หรือครบเวลา
  ui.fight = async (id, sec) => { const q0 = await g.js(i => JSON.stringify(__ui.quest(i)), id), i0 = await g.js(i => { const q = __ui.quest(i); return q && q.i; }, id); await ui.hunt(true); let r = ''; for (let t = 0; t < sec; t += 20) { r = await g.js(([i, v]) => __ui.run(20, `(() => { const q = __ui.quest(${JSON.stringify(i)}); return !q || q === 'done' || q.i !== ${v} || q.fail; })()`), [id, i0]); if (r !== 'max') break; } await ui.hunt(false); return r === 'changed' ? 'changed' : (await g.js(i => JSON.stringify(__ui.quest(i)), id)) !== q0 ? 'step' : 'nothing'; };
  return g;
}
module.exports = { start, Q };
