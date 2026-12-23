// friends.js — ระบบของใบอื่นในโลกเปิด: แผนที่โลกกับดาวหาง (55) ภารกิจ กระดานค่าหัว สมุด (57) เก็บของป่า ตกปลา ครัว (59) และเสียงกับรางวัลของสัตว์ขี่ (58)
//   โค้ดของระบบเหล่านี้หลับอยู่ในหน้าเกม (data-nap ใน index.dev.html) ตื่นตอนหน้าแรกว่าง หรือตอนจะใช้ครั้งแรก
(function () {
  'use strict'; const G = window.G, X = G && G.world, UI = G && G.UI, A = window.AldriaMaps, F = window.AldriaFiles; if (!X || !X.pages || !X.users || typeof document === 'undefined') return;
  const app = document.getElementById('app'), stage = document.getElementById('stage'), el = G.el, P = X.pages, B = X.baker, hud = UI.screen, nameOf = id => (X.infoOf(id) || {}).name || id, sfx = n => G.sfx(n);
  const on = () => (G.W && G.W.world && !G.W.gone ? G.W : null), inv = () => G.pl && G.pl.inv, need = k => { if (F && F.need) F.need(k); };
  // หน้าของใบอื่นเปิดทับเกม: เกมหยุดรอ ปิดแล้วเล่นต่อ
  let open = 0; X.busy = () => open > 0; const hold = () => { const was = G.paused; open++; G.paused = true; P.signOff(); X.hush(); let done = false; return () => { if (done) return; done = true; open--; if (!was) G.paused = false; }; };

  // ------------------------------------------------------------ เดินไปเอง: แตะป้ายภารกิจหรือแผนที่ ข้ามแมพให้ด้วย ขยับคันโยกเมื่อไรหยุดเมื่อนั้น   q = { map, to: W => ({ x, y }), more: W => ยังมีที่ต่อไปไหม }
  let trip = null; X.walkTo = q => { trip = q ? Object.assign({ tries: 0, W: null }, q) : null; };
  function leg(W) {
    const p = W.player, q = trip; q.W = W; let t = null; if (q.map === W.world.id) t = q.to(W); else { const way = X.wayTo(W.world.id, q.map); t = way && way[0] && W.map.warps.find(g => g.key === way[0].key); } if (!t) { trip = null; return; }
    q.x = t.x; q.y = t.y; const L = X.pathTo(W, t.x, t.y); if (!L.length) { trip = null; return; } W.path = L; W.goTo = { x: t.x, z: t.y }; W.stuck = 0;
  }
  X.ticks.push(W => {
    if (!trip || G.paused) return; const p = W.player; if (trip.W !== W) { if (W.t > 0.35) leg(W); return; } if (W.path) return; if (G.dd(p.x, p.z, trip.x, trip.y) < (trip.map === W.world.id ? 150 : 90)) { if (trip.map !== W.world.id) return; if (trip.more && trip.more(W)) leg(W); else trip = null; return; }
    if (W.stuck > 24 && trip.tries++ < 3) leg(W); else trip = null;      // ติดมุม ลองหาทางใหม่   ผู้เล่นขยับเอง เลิก
  });

  // ============================================================ ภารกิจ (AldriaQuests)
  let link = null, page = null, Q = null; const tracked = () => Q.own(inv()).track;
  // เรื่องที่คนนี้มีให้คุยตอนนี้   ฟังจบแล้วจำไว้ที่ n.heard ปุ่มจึงกลับเป็นของร้าน จนกว่าจะมีเรื่องใหม่หรือถึงเวลาส่ง
  let talking = null; const says = n => Q.topics(inv(), n.quester).map(t => t.id + t.kind + ((Q.own(inv()).on[t.id] || {}).i || 0)).join();
  // ไม่ได้ทำเรื่องหลักอยู่ ป้ายแถวแรกกับลูกศรบอกอันถัดไปเสมอ: ไปหาใคร หรือไปสู้ที่ไหนจนเลเวลถึง
  function lead() {
    const S = inv(), m = Q && Q.main && S ? Q.main(S) : null, lv = S ? G.pl.level : 1, M = window.AldriaWorld.MAPS; if (!m || (m.state !== 'new' && m.state !== 'low')) return null;
    if (m.state === 'new') { const v = Q.view(S, m.id), map = Q.PEOPLE[v.who].map; return { id: m.id, state: 'new', title: v.title, text: `ไปหา${Q.shortOf(v.who)}ที่${nameOf(map)}`, map, who: v.who }; }
    const L = Object.keys(M).filter(k => M[k].kind === 'field'), map = L.find(k => M[k].lv[0] <= lv && lv <= M[k].lv[1]) || L[L.length - 1]; return { id: m.id, state: 'low', title: 'เรื่องหลักต่อที่ Lv ' + m.lv, text: 'สู้มอนที่' + nameOf(map), map };
  }
  function quests() {
    if (link) return link; need('quests'); const K = window.AldriaQuests, U = window.AldriaQuestsUI; if (!K || !K.connect || !U) return null; if (window.AldriaStory && window.AldriaStory.install) window.AldriaStory.install(); link = K.connect(G);      // เรื่องหลักกับภารกิจของใบ 16 เข้าไปอยู่ในสมุดเดียวกัน
    Q = link.Q; let free = null;
    link.where = () => { const W = on(); if (!W) return null; const [x, y] = X.steps(W.map, W.player.x, W.player.z); return { x, y }; };
    // หน้าคนในกล่องคุย ใช้ภาพที่โซนวาดไว้
    const sprite = who => { const W = on(), n = W && W.map.npcs.find(v => v.quester === who && v.art), s = n && ((A.ART[W.map.art] || {}).sprites || {})[n.art]; return s && s.draw ? s : null; };
    page = U.mount(stage, { link, sprite, sfx, onOpen: () => { if (!free) free = hold(); stage.classList.add('wtalk'); }, onClose: () => { stage.classList.remove('wtalk'); if (talking) talking.heard = says(talking); talking = null; if (free) { free(); free = null; } marksAt = 0; }, onTrack: go, lead });
    G.listen((what, d) => { if (what === 'questNews') page.news(link.news()); else if (what === 'quest' && d.state === 'done' && d.story != null) horse(d.story); }); X.onLoad.push(map => { if (map.world) link.enter(map); }); for (const id in window.AldriaWorld.maps) { const m = window.AldriaWorld.maps[id]; if (m.tuned) link.enter(m); } return link;
  }
  // จบเรื่องของเมืองไหน ได้สัตว์ขี่ของเมืองนั้น
  function horse(zone) { const M = window.AldriaMounts, d = M && M.DATA.find(q => q.zone === zone), r = d && inv() && M.rules.grant(inv(), d.id); if (r && r.ok) { G.save(); setTimeout(() => UI.say('ได้สัตว์ขี่: ' + d.name, 'ออกไปในทุ่งแล้วกดปุ่มรูปสัตว์ (R) เพื่อขึ้นขี่'), 2600); } }

  // ที่หมายของภารกิจที่ติดตามอยู่ เป็นจุดบนแมพนี้
  const near = (W, L) => { const p = W.player; let b = null, d = 1e9; for (const q of L) { const k = G.dd(q.x, q.y, p.x, p.z); if (k < d) { d = k; b = q; } } return b && { x: b.x, y: b.y }; };
  const DUN = { clear: 1, mob: 1, shrine: 1, loot: 1, pit: 1 }, dunOf = m => { const st = Q.step(inv(), m.quest); if (!st || m.kind !== 'map' || !DUN[st.k]) return null; const no = st.dungeon || (Q.BY[m.quest].steps.find(v => v.dungeon) || {}).dungeon || 0; return { no, pit: st.k === 'pit', name: st.k === 'pit' ? 'หลุมดาวตก' : 'ประตู' + G.dunInfo(no).name }; };      // ภารกิจท้ายเกมที่ทำในดัน: พาไปหน้าประตูที่ลานหลุมดาว
  const lordOf = (W, m) => { const q = m.kind === 'mob' && X.lordList(G.pl).find(v => v.name === m.name); return q && !q.up ? q : null; }, mins = s => Math.max(1, Math.ceil(s / 60)) + ' นาที';
  // ขอบลานของเจ้าถิ่นฝั่งที่เรามา: ยืนรอตรงนี้ มันกลับมาให้เห็นได้โดยไม่ทับตัว
  const edge = (map, g, p) => { if (G.dd(p.x, p.z, g.hx, g.hy) < 480) return { x: p.x, y: p.z }; const a = Math.atan2(p.z - g.hy, p.x - g.hx); for (const r of [390, 350, 430]) for (let i = 0; i < 9; i++) { const t = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.35, x = g.hx + Math.cos(t) * r, y = g.hy + Math.sin(t) * r; if (A.walkable(map, x, y)) return { x, y }; } return { x: g.hx, y: g.hy }; };
  const pack = W => near(W, W.map.monsters.filter(v => !v.dead && v.kind === 'normal').map(v => (v.e ? { x: v.e.x, y: v.e.z } : v)));      // ฝูงที่ใกล้สุด: ที่หมายตอนเรื่องหลักรอเลเวล
  function point(W, m) {
    const map = W.map, step = Q.step(inv(), m.quest) || {}; if (m.kind === 'gate') { const q = map.warps.find(v => v.key === m.gate); return q && { x: q.x, y: q.y }; } if (m.kind === 'person') { const q = map.npcs.find(v => v.quester === m.who); if (q) { const n = (q.role !== 'talk' && map.spots.find(v => v.id === q.spot)) || q.now || q; return { x: n.x, y: n.y }; } }
    if (step.k === 'skill' && m.kind === 'map' && map.safe) { const who = Q.view(inv(), m.quest).who, n = /ลานซ้อม/.test(step.text) ? map.spots.find(v => v.type === 'training') : map.npcs.find(v => v.quester === who), a = n && (n.now || n); return a ? { x: a.x, y: a.y + 60 } : null; }      // ร่ายสกิลโชว์ตรงหน้าคนที่ขอ
    { const d = dunOf(m), q = d && map.spots.find(v => (d.pit ? v.type === 'pit' : v.type === 'dungeon' && v.dungeon === d.no)); if (d) return q ? { x: q.x, y: q.y } : null; }
    if (m.kind === 'pack') return pack(W); if (m.kind === 'mob') { const den = map.lords && map.lords.find(g => map.monsters[g.first].name === m.name); return near(W, map.monsters.filter(v => !v.dead && v.name === m.name).map(v => (v.e ? { x: v.e.x, y: v.e.z } : v))) || (den ? edge(map, den, W.player) : null); } if (m.kind === 'map') return near(W, map.spots.filter(v => v.gather && !v.state && (step.k === 'chest' ? v.gather === 'chest' : v.gather === step.kind))); if (m.kind === 'service') { const q = map.npcs.find(v => v.role === 'smithy'); if (q) return { x: q.x, y: q.y }; } return m.x != null && map.at ? map.at(m.x, m.y) : null;
  }
  let marksAt = 0, marksW = null, marks = []; function look(W) {      // ทุกครึ่งวินาทีพอ
    const t = performance.now(); if (marksW === W && t < marksAt) return marks; marksW = W; marksAt = t + 500; marks = []; if (!link || !W.map.world) return marks; const S = inv();
    for (const n of W.map.npcs) if (n.quester) { const k = link.F.mates.some(m => m.who === n.quester) ? '' : Q.topics(S, n.quester).map(q => q.id + q.kind).join(); if (n.news !== k) { n.news = k; n.heard = ''; n.mark = k ? Q.mark(S, n.quester) : ''; } }      // มีเรื่องใหม่จริงๆ ต้องได้คุยอีก แม้เครื่องหมายจะหน้าตาเดิม
    const next = lead(), way = next && next.map !== W.world.id ? X.wayTo(W.world.id, next.map) : null, to = !next ? null : way ? { kind: 'gate', gate: way[0].key, name: nameOf(next.map) } : next.who ? { kind: 'person', who: next.who, name: Q.shortOf(next.who) } : link.F.marks(W.world.id, tracked()).length ? null : { kind: 'pack', name: 'มอน' };
    for (const m of (to ? [Object.assign({ quest: next.id }, to)] : []).concat(link.F.marks(W.world.id, tracked()))) { const at = point(W, m), dun = dunOf(m), gone = lordOf(W, m); if (at) marks.push(Object.assign({ at }, m, dun ? { name: dun.name } : gone ? { name: 'กลับมาอีก ' + mins(gone.left) } : null)); } return marks;
  }
  X.marksFrom.push(W => { const seen = new Set(); return look(W).filter(m => !seen.has(m.quest) && seen.add(m.quest)).map(m => ({ x: m.at.x, y: m.at.y, name: m.name, icon: 'quest', color: '#7a4a12' })); });
  const FLAT = { view: 1, goal: 1, item: 1 }; let time = 0;
  // วงบนพื้น ของลอย คนที่เดินตาม และเครื่องหมายบนหัว
  X.floor.push((g, W, at, s) => { for (const m of look(W)) if (FLAT[m.kind]) page.ground(g, m, ...at(m.at.x, m.at.y), s, time); });
  X.things.push(W => {
    if (!link || !W.map.world) return []; const L = look(W).filter(m => FLAT[m.kind]).map(m => ({ x: m.at.x, y: m.at.y, w: 120, h: 150, draw: (g, x, y, s) => page.float(g, m, x, y, s, time) })), body = window.AldriaQuests.body;
    for (const n of W.map.npcs) if (n.quester && !n.art && !link.F.mates.some(m => m.who === n.quester)) L.push({ x: n.x, y: n.y, w: 150, h: 190, draw: (g, x, y, s) => { const b = body(n.quester, s); if (b) g.drawImage(b.c, Math.round(x - b.ox), Math.round(y - b.oy)); } });
    for (const m of link.F.mates) if (m.map === W.world.id) { const q = W.map.at(m.x, m.y), hop = m.vx || m.vy ? Math.abs(Math.sin(time * 9)) * 9 : 0; L.push({ x: q.x, y: q.y, w: 150, h: 190, draw: (g, x, y, s) => { const b = body(m.who, s); if (!b) return; g.save(); g.fillStyle = 'rgba(25,12,30,.3)'; g.beginPath(); g.ellipse(x, y, 26 * s, 12 * s, 0, 0, 7); g.fill(); g.translate(Math.round(x), Math.round(y - hop * s)); if (m.vx < -0.2) g.scale(-1, 1); g.drawImage(b.c, -b.ox, -b.oy); g.restore(); } }); } return L;
  });
  X.signs.push((g, W, at) => { if (!link) return; look(W); const s = G.stageR.s, w = G.stageR.cv.width, h = G.stageR.cv.height; for (const n of W.map.npcs) if (n.mark) { const q = n.now || n, [x, y] = at(q.x, q.y); if (x > -60 && y > -60 && x < w + 60 && y < h + 280 * s) page.head(g, x, y, s, n.mark, time + n.id); } });
  X.ticks.push((W, real) => { time += Math.min(0.1, real); if (!link) return; const off = UI.cur !== 'play' || !W.map.world || !!hud.screen || P.isOpen(); const lord = !!(W.boss && !W.boss.dead); if (lord !== stage.classList.contains('wlord')) stage.classList.toggle('wlord', lord); if (page.root.hidden !== off) page.root.hidden = off; if (off) return; if (!G.paused) link.update(Math.min(0.1, real)); page.tick(real); });
  const beat = UI.hudTick; UI.hudTick = real => { beat(real); if (page && !page.root.hidden && !on()) page.root.hidden = true; };      // ลานซ้อมกับดัน: ไม่มีป้ายภารกิจทับจอ
  // หีบหรือของป่าในแมพนี้หมดแล้ว: ไปทุ่งที่ใกล้ที่สุดซึ่งเลเวลไม่เกินตัว
  const other = (W, m) => { const st = Q.step(inv(), m.quest) || {}, R = X.routes(W.world.id), far = id => { let n = 0; while (R[id]) { n++; id = R[id].from; } return n; }; if (m.kind !== 'map' || m.map !== W.world.id || st.map || !/chest|gather/.test(st.k) || point(W, m)) return null; return Object.keys(X.K.MAPS).filter(id => /_f\d$/.test(id) && id !== W.world.id && X.has(id) && X.K.MAPS[id].lv[0] <= G.pl.level + 2 && R[id]).sort((a, b) => far(a) - far(b))[0] || null; };
  // แตะป้ายติดตาม หรือ "ไปที่หมาย" ในสมุด: เดินไปหาที่หมายเอง
  function go(id) {
    const W = on(), first = lead(); if (!W || G.paused) return; if (first && first.id === id && first.state === 'low') { sfx('ui_tap'); X.walkTo({ map: first.map, to: pack }); UI.say('กำลังเดินไป' + (first.map === W.world.id ? 'หามอน' : nameOf(first.map)), 'ขยับคันโยกเมื่อไรก็หยุด'); return; }
    const S = inv(), v = Q.view(S, id), who = v.state === 'new' ? { kind: 'person', map: Q.PEOPLE[v.who].map, who: v.who, name: Q.shortOf(v.who), quest: id } : null, L = who ? [who] : link.F.goals(id), here = L.filter(m => m.map === W.world.id), some = here.find(q => point(W, q)), m = some || L.find(q => q.map !== W.world.id) || here[0]; if (!m) return; sfx('ui_tap'); if ((Q.step(S, id) || {}).k === 'skill' && glow(W)) { shine(W); return; } const next = other(W, m); if (next) { UI.say('ในแมพนี้หมดแล้ว', 'กำลังเดินไป' + nameOf(next)); X.walkTo({ map: next, to: w => point(w, Object.assign({}, m, { map: next })) }); return; } if (m.map === W.world.id && !some) { UI.say(v.title, 'แถวนี้ยังไม่มี' + m.name + ' อีกสักครู่กลับมา'); return; }
    X.walkTo({ map: m.map, to: w => { const all = (who ? [who] : link.F.goals(id)).filter(q => q.map === w.world.id).map(q => point(w, q)).filter(Boolean); return near(w, all); }, more: w => !who && link.F.goals(id).some(q => q.kind === 'item' && q.map === w.world.id) }); const gone = lordOf(W, m), dun = dunOf(m), way = m.map === W.world.id ? [] : X.wayTo(W.world.id, m.map) || [], town = X.townOf((X.infoOf(m.map) || {}).zone); if (gone) UI.say(m.name + 'ยังไม่กลับมา', 'อีกราว ' + mins(gone.left) + ' ไปรอที่ลานของมันได้'); else UI.say('กำลังเดินไป' + (m.map === W.world.id ? '' : nameOf(m.map) + ' หา') + (dun ? dun.name : m.name), way.length > 3 && X.save(G.pl).seen[town] ? 'ไกล ' + way.length + ' แมพ นั่งดาวหางจากสถานีในเมืองเร็วกว่า' : 'ขยับคันโยกเมื่อไรก็หยุด');
  }

  // ============================================================ แผนที่โลกกับสถานีดาวหาง (AldriaWorldMap)
  // ภารกิจในรูปที่แผนที่ใช้
  const jobs = W => (link ? Q.live(inv()).map(id => { const v = Q.view(inv(), id), g = link.F.goals(id)[0] || {}, at = g.map === W.world.id && W.map.world ? point(W, g) : null; return Object.assign({ map: g.map || Q.PEOPLE[v.who].map, name: v.title, goal: v.text, n: v.n, need: v.need > 1 ? v.need : 0, done: v.state === 'ready' }, at ? { x: at.x, y: at.y } : null); }).concat((n => (n ? [{ map: n.map, name: n.title, goal: n.text, n: 0, need: 0 }] : []))(lead())) : []);
  const chart = W => { const pl = G.pl, p = W.player, lords = {}; for (const q of X.lordList(pl)) if (X.has(q.map)) lords[q.zone] = q.left; return { el: app, at: { map: W.world.id, x: p.x, y: p.z, a: p.dir }, map: W.map, seen: X.save(pl).seen, quests: jobs(W), bosses: lords, level: pl.level, gold: pl.inv.gold, found: W.map.spots.map(s => s.id), calm: !!G.calm, onSound: sfx }; };
  let fresh = null; G.listen((what, d) => { if (what === 'map' && d.first && d.zone) { const w = X.save(G.pl), ids = window.AldriaWorld.ZONES[d.zone].maps; if (ids.filter(k => w.seen[k]).length === 1) fresh = d.zone; } });      // โซนใหม่: หมอกบนแผนที่แหวกให้เห็นตอนเปิดครั้งหน้า
  X.openMap = tab => { const W = on(); if (!W || open || W.over || G.paused) return; need('map'); const M = window.AldriaWorldMap; if (!M) return; const free = hold(); picture(W.map, M); M.open(Object.assign(chart(W), { tab, reveal: tab ? undefined : fresh, onWalk: q => { trip = null; W.path = q.path; W.goTo = { x: q.x, z: q.y }; W.stuck = 0; }, onClose: free })); if (!tab) fresh = null; };
  // ภาพย่อของแมพ: ขึ้นทันทีจากภาพที่มุมจอใช้อยู่ แล้วช่างหลังบ้านวาดของจริงมาแทนทีละแผ่นจากใกล้ตัวออกไป
  function picture(map, M) {
    const t = M.thumb(map); if (!t || t.done || t.w33) return; t.w33 = true; const b = X.miniBase(map), q = b.P / 64, k = t.k, W = on(), CH = 512; t.g.drawImage(b.cv, (b.x - t.x0) * k, (b.y / 2 - t.y0) * k, b.cv.width / q * k, b.cv.height / q * k); if (!B.on) return;
    const own = t.step.bind(t); let late = 0; t.step = (...a) => (late ? own(...a) : t.done); const L = []; for (let y = Math.floor(t.y0 / CH); y * CH < t.y0 + t.h; y++) for (let x = Math.floor(t.x0 / CH); x * CH < t.x0 + t.w; x++) L.push([x, y, Math.hypot(x * CH + 256 - W.player.x, y * CH + 256 - W.player.z / 2)]); L.sort((a, c) => a[2] - c[2]); t.all = L.length;
    t.from.then(async () => { const pump = async () => { while (L.length && !t.done) { const [x, y] = L.shift(); t.g.drawImage(await B.thumb(map.id, k, x, y), Math.round((x * CH - t.x0) * k), Math.round((y * CH - t.y0) * k)); t.n++; } }; try { await Promise.all([pump(), pump()]); if (!t.done) t.finish(); } catch (e) { late = 1; } });
  }
  function comet(W) {
    need('map'); const M = window.AldriaWorldMap, free = hold(), c = chart(W); M.station(Object.assign(c, { at: { map: W.world.id }, onDepart: id => { sfx('comet_ride'); B.prepare(id, { spot: 'comet' }).catch(() => {}); }, onTravel: id => { const r = X.ride(id); free(); if (r.ok) X.go(id, { spot: 'comet', from: W.world.id, dark: true }); else UI.say(r.msg); }, onClose: q => { if (!q.travelled) free(); } }));
  }

  // ============================================================ ขุด ตัด เก็บ ตกปลา ครัว (AldriaGather)
  let work = null, kit = null; const TOOL = { ore: 'combo3', wood: 'combo2', herb: 'cast' };
  X.onGather = (W, s) => {
    need('gather'); const R = window.AldriaGather, p = W.player; if (s.gather === 'fish') { cabin(['fish'], s); return; } const a = R.at(s, G.pl); if (!a.ok) { UI.say('ยังไม่ขึ้นใหม่', 'อีกราว ' + Math.ceil((a.left || 60) / 60) + ' นาที'); return; }
    W.path = W.goTo = trip = null; G.turn(p, Math.atan2(s.y - p.z, s.x - p.x)); p.anim.play('idle_gd'); work = { W, s, a, x: p.x, z: p.z, hurt: p.lastHurt, n: 0 }; sfx('ui_tap');
  };
  // ภารกิจที่ขอให้ใช้สกิลกลางเมือง (จุดแสงให้วงดนตรี ปลุกเวท พ่นไฟแบบมังกร): ในเมืองสู้ไม่ได้ จึงมีปุ่มให้โชว์ท่าร่ายแทน ขึ้นเฉพาะตอนมีภารกิจแบบนี้
  const SHOW = 'ร่ายสกิลโชว์';
  let lit = 0, litW = null; const glow = W => { if (!link || !W.safe || !W.map.world) return null; for (const id of Q.live(inv())) { const st = Q.step(inv(), id); if (st && st.k === 'skill' && st.map === W.world.id && !/ลานซ้อม/.test(st.text)) return st; } return null; };
  function shine(W) { const p = W.player, g = p.mainGem, c = g && G.gemCol ? G.gemCol(g) : '#ffe27a'; if (litW === W && W.t < lit) return; litW = W; lit = W.t + 0.7; W.path = W.goTo = trip = null; if (p.anim.playFit) p.anim.playFit('cast', 0.6, {}); G.later(W, 0.25, () => { G.ring(W, p.x, p.z, 170, c, 0.5, 9); G.burst(W, p.x, p.z, 90, c, 26, 300, 0.9); G.burst(W, p.x, p.z, 120, '#fff6d8', 12, 180, 0.8); sfx('gather_ok'); }); G.tell('skill', { gem: g, name: g ? g.name : '', manual: true }); }
  X.press = () => { const W0 = on(); if (!work && W0 && dark(W0, G.spotHere(W0)) && glow(W0)) { shine(W0); return true; } if (!work) return false; const h = work.a.press(); if (h && !work.told) { work.told = true; const p = work.W.player; G.floatText(work.W, p.x, p.z, p.h + 26, h === 'perfect' ? 'พอดีเป๊ะ!' : h === 'good' ? 'เกือบแล้ว' : 'พลาดจังหวะ', h === 'perfect' ? '#ffe27a' : h === 'good' ? '#c8f0a0' : '#d9c6b4', h === 'perfect' ? 25 : 20); sfx(h === 'perfect' ? 'gather_ok' : 'ui_tap'); } return true; };
  X.ticks.push((W, real) => {
    if (!work) return; const { a, s } = work, p = W.player; if (work.W !== W || W.over || p.lastHurt > work.hurt || Math.hypot(p.x - work.x, p.z - work.z) > 16) { a.cancel(); work = null; return; } if (G.paused) return;
    if ((work.beat = (work.beat || 0) - real) <= 0) { work.beat = 0.56; if (p.anim.playFit) p.anim.playFit(TOOL[s.gather], 0.5, {}); G.burst(W, s.x, s.y, 34, s.gather === 'ore' ? '#e8eef8' : s.gather === 'wood' ? '#d8a86a' : '#b8e88a', 7, 190, 0.45); if (work.n++) sfx({ ore: 'gather_ore', wood: 'gather_wood', herb: 'gather_herb' }[s.gather]); }      // หนึ่งจังหวะ = หนึ่งที
    const r = a.update(Math.min(0.1, real)); if (!a.done) return; work = null; X.regrow(W); if (!r) return; G.burst(W, s.x, s.y, 50, '#fff0a8', 18, 230, 0.7); hud.loot({ name: r.name, n: r.n, rar: r.first ? 2 : 1, color: '#d8f0a8', icon: window.AldriaGatherIcons.canvas(r.id, 56) }); G.save();
  });
  X.signs.push((g, W, at, D) => { if (!work || work.W !== W) return; const { a, s } = work, [x, y] = at(s.x, s.y, 46); window.AldriaGatherPlay.ring(g, x, y, Math.max(G.stageR.s, 0.95 * D), a); });
  // หน้าเต็มจอของใบ 59: tabs เลือกจาก fish cook book
  function cabin(tabs, spot) {
    if (kit) return; need('gather'); const W = on(), free = hold(), knight = tabs.includes('fish') ? G.makeKnight(G.pl) : null; if (knight) knight.h.gatherWear = G.lookOfHero(G.pl).worn || {};
    const box = el('div', { id: 'wcabin' }); app.append(box); const end = () => { if (!kit) return; removeEventListener('keydown', esc, true); kit.destroy(); kit = null; box.remove(); sfx('ui_close'); free(); if (on()) X.regrow(on()); G.save(); eat(); }, esc = e => { if (e.key === 'Escape' && !box.querySelector('.ag-sheet')) { e.preventDefault(); e.stopImmediatePropagation(); end(); } else if (!/^(Tab|Enter| |Escape|Arrow)/.test(e.key)) e.stopPropagation(); }; addEventListener('keydown', esc, true); sfx('ui_open');
    kit = window.AldriaGatherUI.mount(box, { player: G.pl, hero: knight && knight.h, zone: Math.max(1, W ? W.world.zone : 1), spot, tab: tabs[0], tabs, onClose: end, onChange: () => { eat(); G.save(); }, onGold: n => { inv().gold += n; }, sound: sfx });
  }
  X.cabin = cabin;

  // ------------------------------------------------------------ อาหารที่กินอยู่: ค่าเป็น % จาก AldriaGather.buff มาเป็นผลในการสู้จริง
  let food = null; const pct = k => ((food && food.mods[k]) || 0) / 100; function eat() { const R = window.AldriaGather, b = R && G.pl ? R.buff(G.pl) : null, was = food; food = b; const W = on() || (G.W && G.W.player ? G.W : null); if (W && (was && was.id) !== (b && b.id)) { const p = W.player, k = p.hp / p.maxHp; G.setupFight(W, p, p.st); p.hp = p.maxHp * k; } return b; }
  const setup = G.setupFight; G.setupFight = (W, p, st) => {
    setup(W, p, st); p.maxHp *= 1 + pct('hp'); p.num.thorns += pct('thorn'); p.buffs = p.buffs.filter(b => !b.food); if (!food) return; const dps = (1 + pct('dmg')) * (1 + pct('aspd')) * (1 + pct('crit') * 0.7) * (1 + pct('critd') * 0.22) * (1 + pct('aura') * 0.3);
    p.buffs.push({ name: food.name, food: true, m: dps, less: 1 - (1 - pct('dr')) * (1 - pct('dodge')) * (1 - pct('res') * 0.6), move: pct('move'), leech: pct('leech'), spRegen: pct('cost') + pct('sp'), until: W.t + food.left });
  };
  const mult = G.heroMult; G.heroMult = (W, e) => mult(W, e) * (food && food.mods.boss && e.kind !== 'normal' ? 1 + pct('boss') : 1); const heal = G.healPlayer; if (heal) G.healPlayer = (W, n, ...r) => heal(W, n * (1 + pct('heal')), ...r);
  const slay = G.killEnemy; G.killEnemy = (W, e, o) => { if (food && e.xp && !e.dead) e.xp = Math.round(e.xp * (1 + pct('exp'))); return slay(W, e, o); }; const drop = G.dropAt; G.dropAt = (W, ...r) => { const n = W.loot ? W.loot.length : 0, out = drop(W, ...r); if (food && food.mods.gold) for (const l of W.loot.slice(n)) if (l.gold) l.gold = Math.round(l.gold * (1 + pct('gold'))); return out; };
  let bite = 0; X.ticks.push((W, real) => { if (food && food.mods.cdr && !G.paused) { const p = W.player; for (const k in p.cds) if (p.cds[k] > 0) p.cds[k] -= real * pct('cdr'); } if ((bite -= real) <= 0) { bite = 1; eat(); } });

  // ============================================================ คนกับสถานที่: ใครมีเครื่องหมาย ! หรือ ? คุยก่อน   รอบถัดไปใช้บริการตามปกติ
  const FEAT = [[/ซุป|ก๋วยเตี๋ยว|ครัว|ขนม/, () => cabin(['cook', 'book'])], [/เรือเหาะ|รถราง/, comet], [/โรงประกอบ/, () => UI.town('smith')], [/ตกปลา/, () => cabin(['fish'])], [/น้ำพุร้อน/, W => { const p = W.player; p.hp = p.maxHp; p.sp = p.num.pools.sp.usable; sfx('heal'); UI.say('สบายตัว', 'แช่น้ำพุร้อนแล้วฟื้นเต็ม'); }], [/หลุมดาว/, () => UI.say('ลานหลุมดาว', 'ปากทางดันทั้ง 7 เปิดที่เลเวล ' + X.C.FARM_LEVEL)]], asks = n => n && n.quester && (n.mark === '?' || (n.mark === '!' && n.heard !== says(n)));      // ? = รอเราอยู่ คุยได้เสมอ   ! = เรื่องใหม่ ตอบ "ไว้ก่อน" แล้วใช้ร้านได้
  const dark = (W, s) => !s || s.type === 'feature' || (s.type === 'talk' && !asks(X.whoAt(W, s)));      // ตรงนี้ไม่มีอะไรต้องกด ปุ่มเป็นของภารกิจโชว์สกิลได้
  X.hint = (W, s) => { if (work) return { label: 'กดตอนวงทับกัน', key: 'E' }; if (dark(W, s)) { if (glow(W)) return { label: SHOW, key: 'E' }; if (!s) return null; } const n = X.whoAt(W, s); return asks(n) ? { label: 'คุยกับ' + Q.shortOf(n.quester), key: 'E' } : null; };
  X.users.push((W, q) => {
    const n = q.npc, s = q.spot; if (link && n && n.quester) { if (asks(n) || q.type === 'talk') { talking = n; page.here = W.world.zone; page.talk(n.quester, { hello: n.hello }); return true; } n.heard = ''; }      // ใช้บริการแล้ว กดอีกทีได้คุยอีก คนที่ตอบ "ไว้ก่อน" จึงกลับมารับได้
    if (q.type === 'board' && link) { page.here = W.world.zone; page.board(W.world.zone); return true; } if (q.type === 'comet') { comet(W); return true; }
    if (q.type === 'inn') { P.card({ cls: 'inn', icon: 'inn', title: s.name && s.name !== 'โรงแรม' && !/พัก/.test(s.name) ? s.name : 'โรงแรม', sub: n && n.hello ? n.hello : 'ห้องว่าง ผ้าห่มอุ่น', body: [], buttons: [['เข้าครัว', () => { P.close(); cabin(['cook', 'book']); }], ['นอนพัก ฟื้นเต็ม', () => { P.close(); X.sleep(W, s, n); }, 'go']] }); return true; }
    if (q.type === 'feature') { const f = FEAT.find(v => v[0].test(s.name)); if (f) f[1](W); else UI.say(s.name, 'ยังไม่เปิดให้ใช้'); return true; } return false;
  });
  // เข้าเมืองครั้งแรก คนในเมืองสอนทำอาหาร 2 อย่าง
  G.listen((what, d) => { if (what !== 'map' || !d.town || !G.pl) return; need('gather'); const R = window.AldriaGather, L = R ? R.learn(G.pl, d.zone) : []; if (L.length && (d.zone || G.pl.level > 1)) setTimeout(() => { if (on()) UI.say('ได้สูตรใหม่ ' + L.length + ' อย่าง', L.map(id => R.item(id).name).join(' · ')); }, 7000); });

  // ------------------------------------------------------------ สัตว์ขี่: เสียงฝีเท้าของแต่ละตัว
  X.ticks.push(W => { const M = G.mount, m = M && M.on ? M.m : null; W.player.mount = m ? (window.AldriaMounts.byId.get(m.id) || {}).zone : null; }); G.listen((what, d) => { if (what === 'mount' && d.why !== 'room') sfx(d.on ? 'mount_up' : 'mount_off'); });

  // ============================================================ ปุ่ม: แถบล่างในเมือง และหน้าหยุดเกม
  const bars = UI.hud; UI.hud = () => { bars(); const W = on(), bar = document.querySelector('.ah .pages'); if (!W || !bar || !link || bar.querySelector('[data-q33]')) return; const b = bar.lastElementChild.cloneNode(true); b.dataset.q33 = 1; b.firstChild.innerHTML = window.AldriaHudKit.icon('quest', '#ffc23d'); b.lastChild.textContent = 'ภารกิจ'; b.addEventListener('click', () => { page.here = W.world.zone; page.journal(); }); bar.insertBefore(b, bar.lastElementChild); };
  const show = hud.show; hud.show = (n, o) => { const W = on(); if (n !== 'pause' || !W || !o || !o.pages) return show(n, o); const act = { quest33: () => page.journal(), wild33: () => cabin(['book']), map33: () => X.openMap() }, base = o.onPage, keep = o.pages.filter(q => q.id !== 'help'), help = o.pages.filter(q => q.id === 'help'); o.pages = keep.concat(link ? [{ id: 'quest33', label: 'ภารกิจ', icon: 'quest' }] : [], [{ id: 'wild33', label: 'ของป่า', icon: 'herb' }, { id: 'map33', label: 'แผนที่โลก', icon: 'map' }], help); o.onPage = id => { if (!act[id]) return base(id); G.pause(false); act[id](); }; return show(n, o); };

  // ------------------------------------------------------------ ปลุก: ก่อนออกเดินทางครั้งแรก หรือทีละไฟล์ตอนหน้าแรกว่าง
  X.first.push(() => { quests(); need('gather'); eat(); }); const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 260 }) : f => setTimeout(f, 90); const wake = L => { if (!F || !F.step || !L.length) return; if (F.step(L[0])) idle(() => wake(L)); else wake(L.slice(1)); }, boot = G.boot; G.boot = async () => { await boot(); if (F && F.when) await F.when(); setTimeout(() => idle(() => wake(['quests', 'gather', 'map'])), 1200); };
  addEventListener('keydown', e => { if (!page || !page.screen) return; if (!/^(Tab|Enter| |Escape|Arrow)/.test(e.key)) e.stopPropagation(); }, true);
})();
