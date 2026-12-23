// rules.js — ตัวเล่นภารกิจ กระดานค่าหัว ชิ้นส่วนมอน และตั๋ว   ไม่แตะ DOM ใช้ได้ทั้งในเบราว์เซอร์และ node
//   const Q = AldriaQuests.create({ data, world: AldriaWorld, need: เลเวล => XP, level: () => เลเวลผู้เล่น, day: () => '2026-12-22', rng })
//   ความคืบหน้าทั้งหมดอยู่ใน S.quests ก้อนเดียว (S = ตัวละครหรือกระเป๋าที่เกมเซฟอยู่แล้ว)
//   คุยกับคน:  Q.topics(S, 'z01.tawin') -> [{ id, kind, title }]   Q.open(S, who, topic) -> { lines, then, options, reward }   Q.act(S, topic, เลขตัวเลือก) -> { news, lines, reward }
//   เหตุการณ์:  Q.on(S, ชื่อ, ข้อมูล) -> news   (ชื่อเดียวกับ G.listen: kill gather skill upgrade spot map และ view pick arrive ที่ field.js เป็นคนบอก)
//   เวลา:      Q.tick(S, วินาที) -> news
//   news = [{ kind: step | count | ready | fail | note | part | zone | bounty, ... }]  รางวัลคืนเป็น { xp, gold, mats, tickets } ให้ผู้เรียกจ่ายเอง
(function (root) {
  'use strict';
  const RULE = {
    TRACK: 3,                                            // ติดตามที่มุมจอพร้อมกันได้กี่อัน
    PART: { normal: 0.25, elite: 0.7, miniboss: 1 },     // โอกาสดรอปชิ้นส่วน ถ้าภารกิจกำลังตามหาชิ้นนั้น คูณ WANTED
    WANTED: 1.8, LUCK: { normal: 8, elite: 3, miniboss: 1 }, LUCK_WANTED: { normal: 4, elite: 2, miniboss: 1 },      // ฆ่ากี่ตัวแล้วต้องได้แน่
    XP: { story: [0.22, 0.28, 0.36], side: 0.16, hunt: 0.05, nick: 0.08, boss: 0.15 },      // สัดส่วนของ XP ที่ใช้อัปหนึ่งเลเวลที่เลเวลของภารกิจ  รวมหกอันได้ราวหนึ่งเลเวลครึ่งต่อโซน
    GOLD: { story: [80, 110, 160], side: 60, hunt: 30, nick: 45, boss: 90 },                // เท่ากับทองจากมอนทั่วไปกี่ตัว
    TICKET: { hunt: 1, nick: 2, boss: 4 },
    PRICE: { normal: 5, elite: 8, miniboss: 14, title: 15, hat: 40 },
    MATS: [['iron', 'เศษเหล็ก', 12, 1], ['powder', 'ผงเวท', 6, 2], ['crystal', 'ผลึก', 2, 5], ['core', 'แก่นตำนาน', 1, 20]],      // ชื่อเดียวกับ game/items/config.js
    ALL_TITLE: 'ผู้รู้จักมอนทุกตัวเป็นการส่วนตัว',
  };
  const BAND = [[20, 2.6], [40, 4.7], [60, 7.3], [80, 13.8], [99, 17.1]], goldAt = lv => BAND.find(b => lv <= b[0])[1];      // ทองต่อมอนหนึ่งตัว จาก game/items/config.js
  const needAt = L => Math.round((3 + 0.9 * L) * 1.4 * 6000 / 14 * Math.min(1.08, 0.3 + 0.1 * L));                          // สูตรเดียวกับ G.xpNeed ใช้เมื่อไม่ได้ส่ง need มา
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v), int = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0), id2 = n => 'z' + String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  function create(o) {
    o = o || {}; const D = o.data || root.AldriaQuestData, W = o.world || root.AldriaWorld, need = o.need || needAt, level = o.level || (() => 99), day = o.day || today, rng = o.rng || Math.random;
    const LIST = [], BY = {}, PEOPLE = {}, PART = {}, names = {}, short = {};
    for (const z in D.zones) { const Z = D.zones[z]; for (const k in Z.people) PEOPLE[id2(z) + '.' + k] = Object.assign({ id: id2(z) + '.' + k, zone: +z }, Z.people[k]); for (const q of Z.quests) { LIST.push(q); BY[q.id] = q; } for (const m of W.MOBS[z] || []) PART[m.part] = { name: m.part, mob: m.name, kind: m.kind, zone: +z, line: (Z.board.parts || {})[m.part] || '' }; }
    const pid = (q, k) => id2(q.zone) + '.' + k, place = (q, k) => D.zones[q.zone].places[k], item = (q, k) => D.zones[q.zone].items[k], maps = m => m.at.split(' ').map(f => id2(m.zone) + '_' + f);
    const nameOf = w => names[w] || (PEOPLE[w] || {}).name || '', shortOf = w => short[w] || (PEOPLE[w] || {}).short || '';

    // ---------------- ที่เก็บ
    const fresh = () => ({ v: 1, done: {}, on: {}, parts: {}, seen: {}, luck: {}, zones: {}, titles: [], title: '', hats: {}, tickets: 0, track: [], board: { on: {}, done: {} } });
    const own = S => S.quests && S.quests.v === 1 ? S.quests : (S.quests = fresh());
    // เปิดเซฟ: ตัดของที่ไม่รู้จัก ซ่อมตัวเลขที่พัง ของที่ใช้ได้อยู่ครบ
    function open(S) {
      const a = isObj(S.quests) ? S.quests : {}, b = fresh(); for (const k in isObj(a.done) ? a.done : {}) if (BY[k]) b.done[k] = 1;
      for (const k in isObj(a.on) ? a.on : {}) { const q = BY[k], s = a.on[k]; if (!q || b.done[k] || !isObj(s)) continue; const i = Math.min(q.steps.length, int(s.i)), st = q.steps[i]; b.on[k] = { i, n: Math.min(int(s.n), st && st.n ? st.n : 1), got: int(s.got) }; if (st && st.limit && st.k !== 'kill' && !s.fail) Object.assign(b.on[k], { left: Number.isFinite(s.left) ? Math.max(1, Math.min(st.limit, s.left)) : st.limit }); if (s.fail) b.on[k].fail = s.fail === 'time' || s.fail === 'kill' || s.fail === 'skill' ? s.fail : 'time'; }
      for (const f of ['parts', 'luck']) for (const k in isObj(a[f]) ? a[f] : {}) if (PART[k] && int(a[f][k])) b[f][k] = int(a[f][k]); for (const k in isObj(a.seen) ? a.seen : {}) if (PART[k]) b.seen[k] = 1; for (const k in b.parts) b.seen[k] = 1;
      if (Array.isArray(a.titles)) b.titles = [...new Set(a.titles.filter(t => typeof t === 'string' && t))]; if (b.titles.includes(a.title)) b.title = a.title; for (const k in isObj(a.hats) ? a.hats : {}) if (D.zones[k]) b.hats[k] = 1; for (const k in isObj(a.zones) ? a.zones : {}) if (D.zones[k]) b.zones[k] = 1; b.tickets = int(a.tickets); if (Array.isArray(a.track)) b.track = a.track.filter(k => b.on[k]).slice(0, RULE.TRACK);
      const B = isObj(a.board) ? a.board : {}; for (const k in isObj(B.done) ? B.done : {}) if (k.startsWith(day())) b.board.done[k] = 1; for (const k in isObj(B.on) ? B.on : {}) { const c = B.on[k]; if (isObj(c) && W.mob(c.mob) && c.n > 0 && ['hunt', 'nick', 'boss'].includes(c.type) && typeof c.why === 'string') b.board.on[k] = Object.assign(card(k, +c.zone || 0, c.type, c.mob, int(c.n), c.nick || '', c.why, int(c.lv) || 1), { c: Math.min(int(c.c), int(c.n)) }); }
      S.quests = b; checkZones(b, []); return b;
    }

    // ---------------- รางวัล
    function reward(q) { const i = q.kind === 'story' ? +q.id.slice(-1) - 1 : -1, share = i < 0 ? RULE.XP.side : RULE.XP.story[i], g = i < 0 ? RULE.GOLD.side : RULE.GOLD.story[i], r = { xp: Math.round(need(q.lv) * share), gold: Math.round(goldAt(q.lv) * g), mats: { iron: 4 + Math.floor(q.lv / 8) }, tickets: 0 }; if (i >= 1 || q.lv >= 40) r.mats.powder = 2 + Math.floor(q.lv / 20); if (i === 2) r.mats.crystal = 1 + Math.floor(q.lv / 25); if (q.gives) r.title = q.gives; return r; }
    const prize = (type, lv) => ({ xp: Math.round(need(lv) * RULE.XP[type]), gold: Math.round(goldAt(lv) * RULE.GOLD[type]), mats: {}, tickets: RULE.TICKET[type] });

    // ---------------- ภารกิจ
    const prev = q => (q.kind === 'story' && q.id.slice(-1) !== '1' ? q.id.slice(0, -1) + (+q.id.slice(-1) - 1) : null), step = (s, id) => BY[id].steps[s.on[id].i];
    function state(S, id) { const s = own(S), q = BY[id]; if (s.done[id]) return 'done'; if (s.on[id]) return s.on[id].fail ? 'fail' : s.on[id].i >= q.steps.length ? 'ready' : 'on'; const p = prev(q); return p && !s.done[p] ? 'locked' : level() < q.lv ? 'low' : 'new'; }
    const lack = (s, q, st) => st.part ? Math.max(0, st.n - (s.parts[st.part] || 0)) : 0;
    // เริ่มขั้นปัจจุบัน ขั้นที่เงื่อนไขครบอยู่แล้ว (มีชิ้นส่วนพอ) ผ่านทันที
    function begin(s, id, news) { const q = BY[id], a = s.on[id]; for (;;) { const st = q.steps[a.i]; a.n = 0; a.got = 0; delete a.left; delete a.fail; if (!st) { news.push({ kind: 'ready', id }); return; } if (st.limit && st.k !== 'kill') a.left = st.limit; if (st.k === 'part' && !lack(s, q, st)) { a.i++; continue; } news.push({ kind: 'step', id, text: st.text }); return; } }
    function next(s, id, news, quiet) { const st = step(s, id); if (st.say && !quiet) news.push({ kind: 'note', id, lines: say(BY[id], st.say) }); s.on[id].i++; begin(s, id, news); }
    const say = (q, L) => (L || []).map(([w, t]) => ({ who: w ? pid(q, w) : '', text: t }));
    function count(s, id, add, news) { const a = s.on[id], st = step(s, id); a.n = Math.min(st.n || 1, a.n + add); if (a.n >= (st.n || 1)) next(s, id, news); else news.push({ kind: 'count', id, n: a.n, need: st.n, text: st.text }); }
    function fail(s, id, why, news) { const a = s.on[id], st = step(s, id); if (st.k === 'kill') { a.n = 0; delete a.left; news.push({ kind: 'fail', id, why, again: true }); } else { a.fail = why; delete a.left; news.push({ kind: 'fail', id, why, who: pid(BY[id], BY[id].who) }); } }
    const live = (s, k) => Object.keys(s.on).filter(id => !s.on[id].fail && step(s, id) && (!k || step(s, id).k === k));

    // ---------------- คุยกับคน
    const ORDER = { ready: 0, step: 1, fail: 2, new: 3, on: 4, low: 5 };
    function topics(S, who) {
      const s = own(S), out = [], P = PEOPLE[who]; if (!P) return out;
      for (const q of D.zones[P.zone].quests) { const st = state(S, q.id), mine = pid(q, q.who) === who; if (st === 'done' || st === 'locked') continue; if (st === 'on') { const c = step(s, q.id); if (c.who && c.k !== 'escort' && pid(q, c.who) === who) { out.push({ id: q.id, kind: 'step', title: q.title, text: c.text }); continue; } if (mine) out.push({ id: q.id, kind: 'on', title: q.title, text: c.text }); continue; } if (mine && (st !== 'low' || q.lv <= level() + 4)) out.push({ id: q.id, kind: st, title: q.title, lv: q.lv }); }
      return out.sort((a, b) => ORDER[a.kind] - ORDER[b.kind]);
    }
    // เครื่องหมายเหนือหัวคน: '?' ส่งได้หรือถึงขั้นที่ต้องคุย  '!' มีงานใหม่  '…' ทำค้างอยู่
    const mark = (S, who) => { const t = topics(S, who)[0]; return !t ? '' : t.kind === 'ready' || t.kind === 'step' ? '?' : t.kind === 'new' || t.kind === 'fail' ? '!' : t.kind === 'on' ? '…' : ''; };
    const FAIL = { time: 'ไม่ทันเวลา ไม่เป็นไร ลองใหม่ได้เลย', kill: 'มีการต่อสู้ระหว่างทาง ภารกิจนี้ต้องไปแบบสงบ ลองใหม่ได้เลย', skill: 'เผลอใช้สกิลไปแล้ว ภารกิจนี้ห้ามใช้ ลองใหม่ได้เลย' };
    function openTopic(S, who, t) {
      const s = own(S), q = BY[t.id || t]; if (!q) return null; const st = state(S, q.id), base = { quest: q, who, topic: q.id };
      if (st === 'new') return Object.assign(base, { lines: say(q, q.offer), then: 'accept', ok: q.ok || 'รับภารกิจ', reward: reward(q), steps: q.steps.map(c => c.text) });
      if (st === 'low') return Object.assign(base, { lines: [{ who: '', text: `ภารกิจ "${q.title}" รับได้ที่เลเวล ${q.lv}` }], then: 'none' }); if (st === 'fail') return Object.assign(base, { lines: [{ who: '', text: FAIL[s.on[q.id].fail] }], then: 'retry', ok: 'ลองใหม่' });
      if (st === 'ready') return Object.assign(base, { lines: say(q, q.end), then: 'claim', ok: 'รับรางวัล', reward: reward(q) });
      if (st === 'on') { const c = step(s, q.id); if (c.who && c.k !== 'escort' && pid(q, c.who) === who) { const miss = c.k === 'give' ? lack(s, q, c) : 0; if (miss) return Object.assign(base, { lines: [{ who: '', text: `ยังขาด${c.part} อีก ${miss} ชิ้น (ดรอปจาก${PART[c.part].mob})` }], then: 'none' }); return Object.assign(base, { lines: say(q, c.say), then: c.k === 'ask' ? 'ask' : 'next', options: c.options ? c.options.map(v => v.t) : null, give: c.k === 'give' ? { name: c.part || item(q, c.item).name, n: c.n } : null }); } return Object.assign(base, { lines: [{ who: pid(q, q.who), text: q.remind }], then: 'none', text: c.text }); }
      return null;
    }
    function act(S, id, pick) {
      const s = own(S), q = BY[id], st = q && state(S, id), news = []; if (!q) return { ok: false, news };
      if (st === 'new') { s.on[id] = { i: 0, n: 0, got: 0 }; if (s.track.length < RULE.TRACK || q.line === 'main') s.track = s.track.concat(id).slice(-RULE.TRACK); begin(s, id, news); return { ok: true, news }; } if (st === 'fail') { begin(s, id, news); return { ok: true, news }; }
      if (st === 'ready') { const r = reward(q); delete s.on[id]; s.done[id] = 1; s.track = s.track.filter(k => k !== id); if (r.title && !s.titles.includes(r.title)) { s.titles.push(r.title); if (!s.title) s.title = r.title; } return { ok: true, news, reward: r, done: id, story: q.kind === 'story' && id.endsWith('3') ? q.zone : null }; }
      if (st !== 'on') return { ok: false, news }; const c = step(s, id); if (!['talk', 'give', 'ask'].includes(c.k)) return { ok: false, news };
      if (c.k === 'give') { if (lack(s, q, c)) return { ok: false, news }; if (c.part) { s.parts[c.part] -= c.n; if (!s.parts[c.part]) delete s.parts[c.part]; } }
      if (c.k === 'ask') { const v = c.options[pick]; if (!v) return { ok: false, news }; const lines = say(q, [[c.who, v.r]]); if (v.no) return { ok: true, news, lines, again: true }; next(s, id, news, true); return { ok: true, news, lines }; } next(s, id, news, true); return { ok: true, news };
    }
    function drop(S, id) { const s = own(S); if (!s.on[id]) return false; delete s.on[id]; s.track = s.track.filter(k => k !== id); return true; }
    function track(S, id) { const s = own(S); if (s.track.includes(id)) s.track = s.track.filter(k => k !== id); else if (s.on[id]) s.track = s.track.concat(id).slice(-RULE.TRACK); return s.track; }

    // ---------------- เหตุการณ์ในเกม
    function on(S, what, d) {
      const s = own(S), news = []; d = d || {};
      if (what === 'kill') { const m = W.mob(d.name); for (const id of live(s)) if (step(s, id).no === 'kill') fail(s, id, 'kill', news); if (m) { dropPart(s, m, news); for (const id of live(s)) { const c = step(s, id); if ((c.k === 'kill' || c.k === 'boss') && c.mob === d.name) { if (c.limit && s.on[id].left === undefined) s.on[id].left = c.limit; count(s, id, 1, news); } } hunted(s, m, d, news); } }
      else if (what === 'skill') { for (const id of live(s)) { const c = step(s, id); if (c.no === 'skill') fail(s, id, 'skill', news); else if (c.k === 'skill' && (!d.map || d.map === c.map)) count(s, id, 1, news); } }
      else if (what === 'gather') { for (const id of live(s, 'gather')) { const c = step(s, id); if (c.kind === d.kind && (!c.map || !d.map || d.map === c.map)) count(s, id, 1, news); } }
      else if (what === 'upgrade') for (const id of live(s, 'upgrade')) count(s, id, 1, news); else if (what === 'spot' && d.type === 'chest') for (const id of live(s, 'chest')) count(s, id, 1, news); else if (what === 'map') for (const id of live(s, 'go')) { if (step(s, id).map === d.id) next(s, id, news); }
      else if (what === 'view' && s.on[d.quest] && live(s, 'view').includes(d.quest)) next(s, d.quest, news); else if (what === 'arrive' && live(s, 'escort').includes(d.quest)) next(s, d.quest, news);
      else if (what === 'pick' && live(s, 'find').includes(d.quest)) { const a = s.on[d.quest], b = 1 << d.i; if (!(a.got & b)) { a.got |= b; count(s, d.quest, 1, news); } }
      return news;
    }
    function tick(S, dt) { const s = own(S), news = []; for (const id in s.on) { const a = s.on[id]; if (a.left === undefined || a.fail) continue; a.left -= dt; if (a.left <= 0) fail(s, id, 'time', news); } return news; }

    // ---------------- ชิ้นส่วนมอน
    const wants = (s, part) => live(s).some(id => { const c = step(s, id); return c.part === part && (s.parts[part] || 0) < c.n; });
    function dropPart(s, m, news) { const w = wants(s, m.part), k = PART[m.part].kind, n = s.luck[m.part] = (s.luck[m.part] || 0) + 1; if (n < (w ? RULE.LUCK_WANTED : RULE.LUCK)[k] && rng() >= RULE.PART[k] * (w ? RULE.WANTED : 1)) return; delete s.luck[m.part]; gain(s, m.part, news); }
    function gain(s, part, news) { const first = !s.seen[part]; s.parts[part] = (s.parts[part] || 0) + 1; s.seen[part] = 1; news.push({ kind: 'part', name: part, n: s.parts[part], first }); for (const id of live(s, 'part')) { const c = step(s, id); if (c.part !== part) continue; s.on[id].n = Math.min(c.n, s.parts[part]); if (!lack(s, BY[id], c)) next(s, id, news); else news.push({ kind: 'count', id, n: s.on[id].n, need: c.n, text: c.text }); } if (first) checkZones(s, news); }
    function checkZones(s, news) { let all = 0; for (const z in D.zones) { const L = W.MOBS[z] || []; if (!L.length) continue; if (!L.every(m => s.seen[m.part])) continue; all++; const B = D.zones[z].board; if (!s.titles.includes(B.title)) s.titles.push(B.title); s.hats[z] = 1; if (!s.zones[z]) { s.zones[z] = 1; news.push({ kind: 'zone', zone: +z, title: B.title, hat: B.hat.name }); } } if (all === 15 && !s.titles.includes(RULE.ALL_TITLE)) { s.titles.push(RULE.ALL_TITLE); news.push({ kind: 'zone', zone: 0, title: RULE.ALL_TITLE, hat: '' }); } }

    // ---------------- กระดานล่าค่าหัว: 3 ใบต่อวันต่อเมือง วันเดียวกันเมืองเดียวกันได้ใบเดิมเสมอ
    const KIND = { hunt: 'ล่าฝูง', nick: 'ตัวซุ่ม', boss: 'เจ้าถิ่น' };
    function card(key, zone, type, mob, n, nick, why, lv) { const m = W.mob(mob); return { key, zone, src: m.zone, type, label: KIND[type], mob, n, nick, why, lv, maps: type === 'boss' ? [id2(m.zone) + '_f2'] : maps(m), reward: prize(type, lv) }; }
    // เมืองหลวงไม่มีมอน กระดานจึงรวมใบจากโซนที่เลเวลผู้เล่นไหว
    const near = () => { const L = W.ZONES.filter(z => z.n && z.lv[0] <= level() + 1); return L.slice(-3).map(z => z.n); };
    function board(S, zone) {
      const s = own(S), t = day(), src = zone ? [zone, zone, zone] : (L => [0, 1, 2].map(i => L[hash(t + 'c' + i) % L.length]))(near()), out = [];
      ['hunt', 'nick', 'boss'].forEach((type, i) => { const key = t + '|' + zone + '|' + i; if (s.board.on[key]) { out.push(Object.assign({ state: s.board.on[key].c >= s.board.on[key].n ? 'ready' : 'on' }, s.board.on[key])); return; } const z = src[i], B = D.zones[z].board, h = hash(key + z), L = type === 'hunt' ? B.hunt : type === 'nick' ? B.nick : B.boss, v = L[h % L.length], boss = W.MOBS[z].find(m => m.kind === 'miniboss'), el = W.MOBS[z].find(m => m.kind === 'elite'); let c;
        if (type === 'hunt') { const m = W.mob(v.mob); c = card(key, zone, type, v.mob, v.n + (h >>> 8) % 3 * 2, '', v.why[(h >>> 4) % v.why.length], m.lv[1]); } else if (type === 'nick') c = card(key, zone, type, el.name, 1, v.name, v.why, el.lv[1]); else c = card(key, zone, type, boss.name, 1, '', v, boss.lv[1]); c.state = s.board.done[key] ? 'done' : 'new'; out.push(c); });
      return out;
    }
    // ใบที่รับไว้ทั้งหมด รวมใบเมื่อวานที่ยังทำไม่เสร็จ (ไม่หมดอายุ)
    const cards = S => Object.values(own(S).board.on).map(c => Object.assign({ state: c.c >= c.n ? 'ready' : 'on' }, c));
    function takeCard(S, c) { const s = own(S); if (s.board.on[c.key] || s.board.done[c.key]) return false; const { state: _, ...rest } = c; s.board.on[c.key] = Object.assign(rest, { c: 0 }); return true; }
    function claimCard(S, key) { const s = own(S), c = s.board.on[key]; if (!c || c.c < c.n) return null; delete s.board.on[key]; for (const k in s.board.done) if (!k.startsWith(day())) delete s.board.done[k]; s.board.done[key] = 1; s.tickets += c.reward.tickets; return c.reward; }
    const dropCard = (S, key) => delete own(S).board.on[key];
    function hunted(s, m, d, news) { for (const k in s.board.on) { const c = s.board.on[k]; if (c.mob !== m.name || c.c >= c.n || (c.type === 'nick' && d.nick !== undefined && d.nick !== c.nick)) continue; c.c++; news.push({ kind: 'bounty', key: k, n: c.c, need: c.n, name: c.nick || c.mob, ready: c.c >= c.n }); } }
    // ตัวซุ่มที่มีชื่อเล่นในแมพนี้: เกมติดป้ายชื่อเล่นให้ตัวแรกที่ชื่อ mob
    const wanted = (S, map) => cards(S).filter(c => c.type === 'nick' && c.state === 'on' && c.maps.includes(map)).map(c => ({ mob: c.mob, nick: c.nick, key: c.key }));

    // ---------------- แลกตั๋ว
    function goods(S, zone) { const s = own(S), B = D.zones[zone].board, town = W.ZONES[zone].town.split(' ')[0], out = []; for (const m of W.MOBS[zone] || []) out.push({ id: 'part:' + m.part, kind: 'part', name: m.part, sub: s.seen[m.part] ? 'มี ' + (s.parts[m.part] || 0) : 'ยังไม่มีในสมุด', cost: RULE.PRICE[m.kind] }); for (const [k, n, q, c] of RULE.MATS) out.push({ id: 'mat:' + k, kind: 'mat', mat: k, n: q, name: n, sub: '× ' + q, cost: c });
      const t = zone ? 'นักล่าแห่ง' + town : B.title; out.push({ id: 'title', kind: 'title', name: t, sub: 'ฉายา', cost: RULE.PRICE.title, have: s.titles.includes(t) }); if (!zone) out.push({ id: 'hat', kind: 'hat', name: B.hat.name, sub: 'หมวกแต่งตัว', cost: RULE.PRICE.hat, have: !!s.hats[0] }); return out; }
    function buy(S, zone, id) { const s = own(S), g = goods(S, zone).find(q => q.id === id), news = []; if (!g || g.have || s.tickets < g.cost) return { ok: false, news }; s.tickets -= g.cost; if (g.kind === 'part') gain(s, g.name, news); else if (g.kind === 'title') s.titles.push(g.name); else if (g.kind === 'hat') s.hats[0] = 1; return { ok: true, news, good: g, mats: g.kind === 'mat' ? { [g.mat]: g.n } : null }; }

    // ---------------- ข้อมูลให้หน้าจอ
    function view(S, id) { const s = own(S), q = BY[id], st = state(S, id), a = s.on[id], c = a && q.steps[a.i]; return { id, quest: q, state: st, title: q.title, zone: q.zone, lv: q.lv, kind: q.kind, who: pid(q, q.who), at: a ? a.i : st === 'done' ? q.steps.length : 0, steps: q.steps.map(v => v.text), n: a ? a.n : 0, need: (c && c.n) || 1, left: a && a.left, limit: c && c.limit, text: st === 'ready' ? 'กลับไปหา' + shortOf(pid(q, q.who)) : st === 'fail' ? 'กลับไปหา' + shortOf(pid(q, q.who)) + 'เพื่อลองใหม่' : c ? c.text : '', reward: reward(q), step: c || null }; }
    const tracked = S => own(S).track.map(id => view(S, id));
    function book(S) { const s = own(S); return W.ZONES.filter(z => z.n).map(z => ({ zone: z.n, name: z.name, title: D.zones[z.n].board.title, hat: D.zones[z.n].board.hat, done: !!s.zones[z.n], parts: W.MOBS[z.n].map(m => Object.assign({ have: s.parts[m.part] || 0, seen: !!s.seen[m.part] }, PART[m.part])) })); }
    function setTitle(S, t) { const s = own(S); if (!t || s.titles.includes(t)) s.title = t || ''; return s.title; }
    // ผูกคนของเรากับคนที่โซนวางไว้บนแมพจริง (จับจากชื่อ) แล้วใช้ชื่อของโซน   คืนคนที่ยังไม่มีบนแมพ ให้เกมวางเพิ่มเอง
    function bind(map) {
      const mine = Object.values(PEOPLE).filter(p => p.map === map.id), used = new Set(), out = []; for (const p of mine) { const re = new RegExp(p.match), n = (map.npcs || []).find(v => v.name && !used.has(v) && v.quester === p.id) || (map.npcs || []).find(v => v.name && !used.has(v) && re.test(v.name)); if (n) { used.add(n); n.quester = p.id; names[p.id] = n.name; const a = n.name.split(' ')[0]; if (a !== p.short && a.length <= 14 && n.name.includes(' ')) short[p.id] = a; } out.push({ id: p.id, npc: n || null, at: p.at }); } return out; }
    return { RULE, D, W, LIST, BY, PEOPLE, PART, create, open, own, state, topics, mark, openTopic, act, drop, track, tracked, on, tick, view, reward, board, cards, takeCard, claimCard, dropCard, wanted, goods, buy, book, setTitle, bind, nameOf, shortOf, pid, place, item, step: (S, id) => own(S).on[id] && step(own(S), id) || null, live: S => live(own(S)), day, maps };
  }
  const API = root.AldriaQuests = Object.assign(root.AldriaQuests || {}, { create, RULE }); if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof self !== 'undefined' ? self : globalThis);
