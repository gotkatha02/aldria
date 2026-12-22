// story.js — เรียกบทตามชื่อบอสหรือชื่อคน และทำให้ภารกิจของใบ 16 เล่นได้ในตัวเล่นภารกิจของใบ 57   ไม่แตะ DOM   โหลดต่อจาก src/data.js
//   AldriaStory.boss('หมีนายอำเภอหลับใหล', 'intro', { met, n }) -> [บรรทัด]      ช่วง: intro phase2 phase3 low die win   met = เคยเจอกี่ครั้ง  n = สู้ครั้งที่เท่าไร (สลับบรรทัด)
//   AldriaStory.hello('เพนนี คนเฝ้าคลัง', S, { sin, cleared, pit }) -> บรรทัดเดียว      S = G.pl.inv  จำว่าพูดข่าวไหนไปแล้วใน S.story
//   AldriaStory.flavor('พายุสายฟ้า') -> คำบรรยายของพลังตำนาน เซ็ต ชุดชิ้นส่วน ดัน หรือโซน      AldriaStory.tip(rng) -> คำแนะนำหน้าโหลด
//   AldriaStory.install()      เรียกครั้งเดียวหลังโหลด AldriaQuests (rules field game) ก่อน AldriaQuests.connect(G)
(function (root) {
  'use strict';
  const DATA = root.AldriaStoryData || (typeof require === 'function' ? require('./data.js') : null), T = DATA.story, QD = DATA.quests, BOSS = Object.keys(T.boss).sort((a, b) => T.boss[a].no - T.boss[b].no), CITY = Object.keys(T.people);
  const id2 = n => 'z' + String(n).padStart(2, '0'), at = (L, n) => L[((n || 0) % L.length + L.length) % L.length];

  // ---------------- บทบอส
  function boss(name, when, o) { o = o || {}; const b = T.boss[name]; if (!b) return []; if (when === 'intro') return o.met ? [at(b.again, o.met - 1)] : b.intro; const L = b[when]; return !L ? [] : when === 'die' ? L : [at(L, o.n)]; }

  // ---------------- คนในเมือง: เล่าข่าวใหม่ก่อน แล้วค่อยวนบททั่วไป
  const beaten = c => (Array.isArray(c) ? c.map(v => typeof v === 'number' ? BOSS[v - 1] : v) : BOSS.slice(0, c || 0)).filter(b => T.boss[b]);
  // จบไปกี่บทแล้ว  -1 = ยังไม่ได้เริ่มเรื่อง
  function chapter(S) { const d = (S && S.quests && S.quests.done) || {}; let n = d[QD.order.main[0]] ? 0 : -1; for (const c of QD.chapters) { if (!c.quests.every(q => d[q])) break; n = c.no; } return n; }
  // peek = ดูว่าจะพูดอะไรโดยยังไม่จำ  told = พูดไปแล้วจริง ค่อยจำ  hello = ทั้งสองอย่างในทีเดียว
  function peek(name, S, o) {
    const p = T.people[name]; if (!p) return null; o = o || {}; S = S || {}; const m = S.story && typeof S.story === 'object' ? S.story : {}, said = m.said || {}, turn = (m.turn || {})[p.key] || 0, d = (S.quests && S.quests.done) || {}, ch = chapter(S), home = !!d['late-8'];
    const news = beaten(o.cleared).flatMap(b => p.boss[b].map((t, i) => [p.key + 'b' + T.boss[b].no + i, t])), c = p.chapter.filter(c => c.after <= ch).pop(), now = home ? p.all.map((t, i) => [p.key + 'a' + i, t]) : c ? c.say.map((t, i) => [p.key + 'c' + c.after + i, t]) : []; news.push(...now); if (o.pit || d['late-9']) news.push(...p.pit.map((t, i) => [p.key + 'p' + i, t]));
    const fresh = news.filter(([k]) => !said[k]).pop(); if (fresh) return { who: p.key, text: fresh[1], news: fresh[0] };
    const L = p.hello.concat((o.sin && p.sin[o.sin]) || [], now.map(v => v[1])); return { who: p.key, text: L[turn % L.length], news: null };
  }
  function told(S, v) { if (!S || !v) return; const m = S.story && typeof S.story === 'object' ? S.story : (S.story = {}); if (v.news) (m.said || (m.said = {}))[v.news] = 1; else { const t = m.turn || (m.turn = {}); t[v.who] = (t[v.who] || 0) + 1; } }
  function hello(name, S, o) { const v = peek(name, S = S || {}, o); told(S, v); return v ? v.text : ''; }
  const flavor = n => T.powers[n] || T.sets[n] || T.partSets[n] || T.dungeons[n] || T.zones[n] || '', tip = r => typeof r === 'number' ? at(T.tips, r) : T.tips[Math.floor((r || Math.random)() * T.tips.length)];

  // ================= ภารกิจ: ใส่ในข้อมูลของใบ 57 แล้วเพิ่มสิ่งที่ตัวเล่นยังไม่มี (ต่อคิวข้ามโซน รางวัลเฉพาะ ขั้นของดัน) =================
  const ALL = QD.order.main.concat(QD.order.end, QD.order.city), LATE = { clear: 1, mob: 1, shrine: 1, loot: 1, pit: 1 }, RAR = { 'อีพิค': 2, 'ตำนาน': 3 };
  // จุดที่ชื่อตรงกับของใบ 57 ใช้พิกัดของเขา (เขาตามแก้ให้ตรงแมพ)  ที่เหลือขึ้นต้นด้วย s_ กันชนกัน
  function join(D) {
    if (D.story16) return D; D.story16 = true;
    for (const z in QD.zones) { const A = QD.zones[z], B = D.zones[z] || (D.zones[z] = { people: {}, places: {}, items: {}, quests: [], board: { title: '', hat: { name: '', line: '' }, parts: {}, hunt: [], nick: [], boss: [] } }), P = {};
      for (const k in A.people) if (!B.people[k]) B.people[k] = A.people[k]; for (const k in A.places) { const same = B.places[k] && B.places[k].name === A.places[k].name; P[k] = same ? k : 's_' + k; if (!same) B.places[P[k]] = A.places[k]; } for (const k in A.items) B.items['s_' + k] = A.items[k];
      B.quests = A.quests.map(q => { const c = JSON.parse(JSON.stringify(q)); c.kind = q.line; for (const st of c.steps) { if (st.at) st.at = st.at.map(k => P[k]); if (st.item) st.item = 's_' + st.item; } return c; }).concat(B.quests); }
    return D;
  }
  function extend(Q) {
    if (Q.story16) return Q; const R = Q.RULE, o = { state: Q.state, view: Q.view, topics: Q.topics, mark: Q.mark, open: Q.openTopic, act: Q.act, on: Q.on, book: Q.book, reward: Q.reward }, full = {}, mine = id => (Q.BY[id] && ALL.includes(id) ? Q.BY[id] : null), done = S => Q.own(S).done, free = (S, q) => !q.after || q.after.split(' ').every(a => done(S)[a]);
    for (const z in Q.D.zones) full[z] = Q.D.zones[z].quests;
    // เรื่องหลักโผล่ทีละอัน อันที่ยังไม่ถึงคิวไม่ขึ้นในสมุดและบนหัวคน
    const show = S => { for (const z in full) Q.D.zones[z].quests = full[z].filter(q => !mine(q.id) || done(S)[q.id] || Q.own(S).on[q.id] || free(S, q)); };
    function reward(q) { if (!mine(q.id)) return o.reward(q); const r = o.reward(q), p = q.pay; r.xp = Math.round(r.xp / R.XP.side * p.xp); r.gold = Math.round(r.gold / R.GOLD.side * p.gold); r.mats = Object.assign({}, r.mats); for (const k of ['iron', 'powder', 'crystal', 'core']) if (p[k]) r.mats[k] = p[k]; return r; }
    const state = (S, id) => { const q = mine(id); return q && !done(S)[id] && !Q.own(S).on[id] && !free(S, q) ? 'locked' : o.state(S, id); };
    // ---------- ขั้นของดัน
    const say = (q, L) => (L || []).map(([w, t]) => ({ who: w ? Q.pid(q, w) : '', text: t }));
    function next(S, id, news) { const a = Q.own(S).on[id], q = Q.BY[id], st = q.steps[a.i]; if (st.say) news.push({ kind: 'note', id, lines: say(q, st.say) }); a.i++; a.n = 0; a.got = 0; delete a.left; delete a.fell; const n = q.steps[a.i]; if (!n) news.push({ kind: 'ready', id }); else { if (n.limit && n.k !== 'kill') a.left = n.limit; news.push({ kind: 'step', id, text: n.text }); } }
    function count(S, id, add, news) { const a = Q.own(S).on[id], st = Q.step(S, id); a.n = Math.min(st.n || 1, (a.n || 0) + add); if (a.n >= (st.n || 1)) next(S, id, news); else news.push({ kind: 'count', id, n: a.n, need: st.n, text: st.text }); }
    function late(S, what, d) {
      const news = []; d = d || {}; for (const id of Q.live(S)) { const st = Q.step(S, id), a = Q.own(S).on[id]; if (!st || !LATE[st.k]) continue;
        if (st.k === 'clear') { if (what === 'floor' && d.floor === 1) delete a.fell; else if (what === 'death' && st.no === 'death' && d.dungeon === st.dungeon) a.fell = 1; else if (what === 'clear' && d.dungeon === st.dungeon && (d.difficulty || 0) >= (st.difficulty || 0)) { const slow = st.within && d.time > st.within; if (slow || a.fell) { delete a.fell; news.push({ kind: 'fail', id, why: slow ? 'time' : 'death', again: true }); } else count(S, id, 1, news); } }
        else if (st.k === 'mob' && what === 'kill' && d.name === st.foe) count(S, id, 1, news); else if (st.k === 'shrine' && what === 'spot' && d.type === 'shrine') count(S, id, 1, news); else if (st.k === 'pit' && what === 'pit' && d.pit >= st.tier) count(S, id, 1, news);
        else if (st.k === 'loot' && what === 'loot') { const n = (d.items || []).filter(i => i && i.rar >= RAR[st.rar]).length; if (n) count(S, id, n, news); } }
      return news;
    }
    return Object.assign(Q, { story16: true, reward, state, late,
      view(S, id) { const v = o.view(S, id), q = mine(id); if (q) { v.state = state(S, id); v.reward = reward(q); } return v; },
      topics(S, who) { show(S); return o.topics(S, who); }, mark(S, who) { show(S); return o.mark(S, who); }, book(S) { show(S); return o.book(S); },
      openTopic(S, who, t) { const v = o.open(S, who, t); if (v && v.reward) v.reward = reward(v.quest); return v; },
      act(S, id, pick) { if (state(S, id) === 'locked') return { ok: false, news: [] }; const r = o.act(S, id, pick); if (r.reward) r.reward = reward(Q.BY[id]); return r; },
      on(S, what, d) { return o.on(S, what, d).concat(late(S, what, d)); },
      // เรื่องหลักถึงไหนแล้ว: { id, quest, state, zone, lv } อันถัดไป  null = จบเรื่องหลักแล้ว
      main(S) { const id = QD.order.main.find(k => !done(S)[k]); return id ? { id, quest: Q.BY[id], state: state(S, id), zone: Q.BY[id].zone, lv: Q.BY[id].lv } : null; } });
  }
  function install(A) {
    A = A || root.AldriaQuests; if (!A || A.story16) return A; A.story16 = true; const create = A.create, connect = A.connect;
    A.create = o => { const D = (o && o.data) || root.AldriaQuestData; join(D); return extend(create(Object.assign({}, o, { data: D }))); };
    // เหตุการณ์ของดันที่ตัวต่อของใบ 57 ยังไม่ได้ส่งให้
    if (connect) A.connect = (G, o) => { const link = connect(G, o), news = link.news, mine = [], Q = link.Q; link.news = () => news().concat(mine.splice(0)); G.listen((what, d) => { if (!['clear', 'loot', 'pit', 'death', 'floor'].includes(what) || !G.pl || !G.pl.inv) return; const L = Q.late(G.pl.inv, what, d); if (L.length) { mine.push(...L); G.tell('questNews', { news: L }); } }); return link; };
    faces(A); return A;
  }
  // หน้าของคนเมืองหลวงเมื่อไปอยู่เมืองอื่น ใช้ภาพชุดเดียวกับเมืองหลัก (game/maps/art/town.js)
  function faces(A, M) { A = A || root.AldriaQuests; M = M || root.AldriaMaps; const SP = M && M.ART && M.ART.town && M.ART.town.sprites; if (!A || !A.FACES || !SP) return 0; let n = 0; for (const z in QD.zones) for (const k in QD.zones[z].people) { const p = QD.zones[z].people[k], id = id2(z) + '.' + k; if (p.look && SP[p.look] && !A.FACES[id]) { A.FACES[id] = Object.assign({ crop: [-54, -120, 108] }, SP[p.look]); n++; } } return n; }

  const API = root.AldriaStory = { data: T, quests: QD, BOSS, CITY, scenes: T.scenes, boss, hello, peek, told, chapter, flavor, tip, join, extend, install, faces }; if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof self !== 'undefined' ? self : globalThis);
