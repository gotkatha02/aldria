// saves.js: ตัวละคร 12 ตัว ของที่ใช้ร่วมกัน คลัง และสำรองเซฟ  ไม่แตะ DOM รันใน node ได้
//   const V = AldriaSaves.open(store)      store = localStorage หรือ { get, set, del, keys } (set เก็บไม่ได้ต้อง throw)
//        ตัวเลือก: { sys, E } ของเกมถ้ามีอยู่แล้ว  gemOpen(pl, เจม) ถ้าเกมเปิดเจมก่อนเลเวล
//   const pl = V.pick(id);  ...เล่น แก้ pl ตามปกติ...  V.save(pl)      pl หน้าตาเดียวกับ G.pl ของเกม (ของอยู่ใน pl.inv)
// คำสั่งคืน { ok: true, ... } หรือ { ok: false, code, msg }  ถ้าไม่สำเร็จ ข้อมูลไม่เปลี่ยน
//
// ในเครื่องเก็บเป็นชิ้น: ตัวละครละชิ้น ของร่วม และคลัง  ชิ้นเดิมไม่ถูกเขียนทับ แต่เขียนชิ้นใหม่ให้ครบก่อน แล้วค่อยเขียนสารบัญที่ชี้ไปหา
// สารบัญมี 2 ช่อง (.a .b) เขียนสลับกัน ปิดเกมหรือไฟดับจังหวะไหน สารบัญที่ดีล่าสุดก็ยังชี้ไปชิ้นที่ครบเสมอ
// ชุดสำรองคือสารบัญเก่าที่จำไว้ ตัวที่ไม่ได้เล่นจึงไม่กินที่เพิ่ม
(function (root) {
  'use strict';
  const KEY = 'aldria_saves', OLD = 'aldria_save', MAX = 12, TABS = 6, CELLS = 48, KEEP = 5, GAP = 20 * 60e3;       // สำรองห่างกันอย่างน้อย 20 นาที
  const COLORS = ['#e0b040', '#d9608f', '#4aa3bf', '#4aa364', '#cf4540', '#8d6bd1', '#df8338', '#a8a29a'], TAB_NAME = ['อาวุธ', 'ชุดเกราะ', 'เครื่องประดับ', 'ตำนาน', 'เซ็ตบอส', 'อื่นๆ'];
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x), arr = x => (Array.isArray(x) ? x : []), num = v => (Number.isFinite(v) && v > 0 ? v : 0), int = (v, a, b) => Math.max(a, Math.min(b, Math.floor(Number.isFinite(v) ? v : a))), clone = x => JSON.parse(JSON.stringify(x));
  const err = (code, msg, more) => Object.assign({ ok: false, code, msg }, more), parse = t => { try { return JSON.parse(t); } catch (e) { return null; } };
  const { crc, pack, unpack, fromV1, buildCode, readBuild, applyBuild } = root.AldriaSaves;

  const wrap = s => (!s ? memory() : typeof s.getItem !== 'function' ? s : { get: k => s.getItem(k), set: (k, v) => s.setItem(k, v), del: k => s.removeItem(k), keys: () => { const L = []; for (let i = 0; i < s.length; i++) L.push(s.key(i)); return L; } });
  function memory(m) { m = m || new Map(); return { map: m, get: k => (m.has(k) ? m.get(k) : null), set: (k, v) => { m.set(k, String(v)); }, del: k => { m.delete(k); }, keys: () => [...m.keys()] }; }

  function open(store0, o) {
    o = o || {}; const store = wrap(store0), now = o.now || Date.now, E = o.E || root.AldriaEngine.create(root.ALDRIA_DATA), sys = o.sys || root.AldriaItems.create(root.AldriaItemsData, root.AldriaItemsConfig, E), good = it => !!it && !sys.checkItem(it).length;
    const heroes = new Map(), dirty = new Set(), notices = [];       // notices: เรื่องที่ควรบอกผู้เล่น เช่น กู้จากชุดสำรอง
    let shared, stash, cur = null, next = 1, live = null, askKey = null;
    let H = null, seen = [null, null], slot = 0;                      // สารบัญล่าสุด  ข้อความใน .a .b ที่เรารู้จัก  ช่องที่เขียนล่าสุด

    // ================================================================ ทำข้อมูลให้ครบรูป (เซฟเก่า เซฟขาดช่อง หรือค่าแปลก)  ของที่ผิดกติกาไม่ทิ้ง ย้ายไป held แล้วลองใหม่ทุกครั้งที่เปิด
    function fixShared(s) {
      s = isObj(s) ? s : {}; const out = Object.assign({}, s, { v: 1, gold: num(s.gold), mats: {}, tokens: {}, codex: {}, wardrobe: isObj(s.wardrobe) ? s.wardrobe : null, more: isObj(s.more) ? s.more : {} });
      for (const k in sys.C.MATS) out.mats[k] = num((s.mats || {})[k]); for (const q of sys.D.sets) out.tokens[q.sin] = num((s.tokens || {})[q.sin]); for (const k in isObj(s.codex) ? s.codex : {}) if (E.PWR.has(k)) out.codex[k] = int(s.codex[k], 0, 2); return out;
    }
    function fixStash(s) {
      s = isObj(s) ? s : {}; const out = { v: 1, next: 1, tabs: [], held: [] }, over = [], T = arr(s.tabs);
      for (let i = 0; i < TABS; i++) { const t = isObj(T[i]) ? T[i] : {}; out.tabs.push({ name: tabName(t.name) || TAB_NAME[i], color: COLORS.includes(t.color) ? t.color : COLORS[i], items: [] }); for (const it of arr(t.items)) if (!good(it)) { if (it) out.held.push(it); } else (out.tabs[i].items.length < CELLS ? out.tabs[i].items : over).push(it); }
      for (const it of arr(s.held).concat(over)) { const t = good(it) && out.tabs.find(q => q.items.length < CELLS); (t ? t.items : out.held).push(it); }
      const ids = new Set(); out.next = int(s.next, 1, 9e15); const L = out.tabs.flatMap(t => t.items); for (const it of L) { if (!Number.isSafeInteger(it.id) || it.id < 1 || ids.has(it.id)) it.id = 0; ids.add(it.id); out.next = Math.max(out.next, it.id + 1); } for (const it of L) if (!it.id) it.id = out.next++; return out;
    }
    const tabName = n => String(n == null ? '' : n).replace(/\s+/g, ' ').trim().slice(0, 16);
    function fixHero(h, id) {
      if (!isObj(h) || !E.SIN.has(h.sin)) return null; const S = isObj(h.inv) ? h.inv : {}, st = isObj(h.stats) ? h.stats : {}, lv = int(h.level, 1, 99);
      const out = Object.assign({ style: '', kit: null, autoBuild: true, created: now() }, h, { id, v: 2, level: lv, xp: num(h.xp), gems: arr(h.gems), runes: isObj(h.runes) ? h.runes : {}, nodes: arr(h.nodes), notables: arr(h.notables), asc: h.asc || null, cleared: int(h.cleared, 0, 7), stats: Object.assign({ runs: 0, deaths: 0, kills: 0, bosses: 0, time: 0 }, st) });
      for (const k in out.stats) if (typeof out.stats[k] === 'number' || out.stats[k] == null) out.stats[k] = num(out.stats[k]);
      const inv = Object.assign({}, S, { v: 1, rng: int(S.rng, 0, 4294967295), nextId: int(S.nextId, 1, 9e15), auto: int(S.auto, 0, 4), maxDiff: int(S.maxDiff, 0, sys.C.DIFFICULTY.length - 1), player: { lv, weapon: isObj(S.player) && sys.TYPES.includes(S.player.weapon) ? S.player.weapon : 'ดาบ' }, bag: [], equip: {}, worn: isObj(S.worn) ? S.worn : {} }), held = [], ids = new Set(), eq = isObj(S.equip) ? S.equip : {};
      const see = it => { if (!Number.isInteger(it.id) || it.id < 1 || ids.has(it.id)) it.id = 0; else ids.add(it.id); return it; };
      for (const s of sys.SLOTS) { const it = eq[s]; inv.equip[s] = null; if (!it) continue; if (!good(it)) held.push(it); else if (it.slot === s) inv.equip[s] = see(it); else inv.bag.push(see(it)); }
      for (const it of arr(S.bag).concat(arr(h.held))) if (good(it)) inv.bag.push(see(it)); else if (it) held.push(it);
      const all = inv.bag.concat(Object.values(inv.equip).filter(Boolean)); inv.nextId = Math.max(inv.nextId, 1 + all.reduce((m, it) => Math.max(m, it.id), 0)); for (const it of all) if (!it.id) it.id = inv.nextId++;
      if (inv.equip[sys.SLOT.w]) inv.player.weapon = inv.equip[sys.SLOT.w].type; delete inv.gold; delete inv.mats; delete inv.tokens; delete inv.codex; delete inv.wardrobe;
      if (held.length) out.held = held; else delete out.held; out.inv = inv; return out;
    }

    // ================================================================ ตัวที่กำลังเล่น: ของร่วมถูกใส่เข้าไปใน pl.inv ตอนหยิบ และแยกกลับตอนเซฟ  ชุดที่ใส่อวดอยู่ (wardrobe.worn) เป็นของรายตัว
    function compose(h) { const { worn, ...inv } = clone(h.inv), s = clone(shared), S = Object.assign(inv, { gold: s.gold, mats: s.mats, tokens: s.tokens, codex: s.codex }); if (s.wardrobe || Object.keys(worn).length) S.wardrobe = Object.assign(s.wardrobe || {}, { worn }); return Object.assign({}, clone(Object.assign({}, h, { inv: null })), { inv: S }); }
    function absorb() {
      if (!live) return; const { gold, mats, tokens, codex, wardrobe, ...inv } = live.inv, w = isObj(wardrobe) ? wardrobe : null; Object.assign(shared, { gold, mats, tokens, codex }); inv.worn = (w && w.worn) || {}; if (w) { const { worn, ...rest } = w; shared.wardrobe = Object.keys(rest).length ? rest : null; }
      heroes.set(live.id, Object.assign({}, live, { inv })); dirty.add('h' + live.id).add('shared');
    }
    // เทของร่วมของตัวที่เพิ่งเข้ามา (ตัวใหม่ หรือเซฟเก่า) รวมกับของกลาง
    function pour(S) { shared.gold += num(S.gold); for (const k in shared.mats) shared.mats[k] += num((S.mats || {})[k]); for (const k in shared.tokens) shared.tokens[k] += num((S.tokens || {})[k]); for (const k in S.codex || {}) if (E.PWR.has(k)) shared.codex[k] = Math.max(shared.codex[k] || 0, int(S.codex[k], 0, 2)); if (isObj(S.wardrobe)) { const { worn, ...rest } = S.wardrobe; S.worn = isObj(worn) ? worn : {}; if (!shared.wardrobe && Object.keys(rest).length) shared.wardrobe = rest; } }

    // ================================================================ ลงเครื่อง
    const docOf = name => (name === 'shared' ? shared : name === 'stash' ? stash : heroes.get(+name.slice(1))), names = () => ['shared', 'stash', ...[...heroes.keys()].map(id => 'h' + id)];
    const headKey = i => KEY + (i ? '.b' : '.a'), readHead = t => { const i = t ? t.indexOf(':') : -1, h = i > 0 && crc(t.slice(i + 1)) === t.slice(0, i) ? parse(t.slice(i + 1)) : null; return isObj(h) && isObj(h.rec) ? h : null; };
    const refs = h => (h ? [h, ...h.backups].flatMap(b => Object.values(b.rec).map(r => r[0])) : []);
    const readRec = r => { const t = r && store.get(r[0]); return t != null && crc(t) === r[1] ? parse(t) : null; };
    const other = () => readHead(seen[1 - slot]);
    function sweep(list) { const keep = new Set(refs(H).concat(refs(other()))); for (const k of list) if (!keep.has(k)) store.del(k); }
    function writeHead(h) { const i = 1 - slot, gone = refs(readHead(seen[i])), t = JSON.stringify(h), s = crc(t) + ':' + t; store.set(headKey(i), s); seen[i] = s; slot = i; H = h; sweep(gone); }
    const mark = (h, why) => { const L = h.backups.concat({ at: Math.max(now(), 1 + (h.backups.length ? h.backups[h.backups.length - 1].at : 0)), why, cur: h.cur, next: h.next, rec: h.rec, info: h.info }); while (L.length > KEEP) { let i = 0; for (let k = 0; k < L.length - 3; k++) if (day(L[k].at) === day(L[k + 1].at)) { i = k; break; } L.splice(i, 1); } return L; };      // 3 ชุดล่าสุดอยู่เสมอ ที่เก่ากว่านั้นเก็บวันละชุดก่อน
    const day = t => new Date(t).toDateString(), info = () => ({ heroes: [...heroes.values()].map(h => [h.sin, h.level]), stash: count() }), count = () => stash.tabs.reduce((n, t) => n + t.items.length, 0);

    // why = ชื่อชุดสำรองที่บังคับเก็บก่อนเขียนทับ
    function commit(why) {
      if (seen.some((t, i) => store.get(headKey(i)) !== t)) return err('stale', 'เกมเปิดอยู่อีกหน้าต่าง และหน้านั้นเซฟไปแล้ว โหลดหน้านี้ใหม่เพื่อเล่นต่อ');
      for (;;) {
        const made = [];
        try {
          const seq = (H ? H.seq : 0) + 1, rec = {}; let change = !H || H.cur !== cur || H.next !== next;
          for (const n of names()) {
            const was = H && H.rec[n]; if (was && !dirty.has(n)) { rec[n] = was; continue; }
            const t = JSON.stringify(docOf(n)), c = crc(t); if (was && was[1] === c && was[2] === t.length) { rec[n] = was; continue; }
            const k = KEY + '.r' + seq.toString(36) + '.' + n; made.push(k); store.set(k, t); rec[n] = [k, c, t.length]; change = true;
          }
          if (H && Object.keys(H.rec).some(n => !rec[n])) change = true; if (!change && !why) { dirty.clear(); return { ok: true }; }
          const last = H && H.backups[H.backups.length - 1], due = H && (why || !last || now() - last.at >= GAP);
          writeHead({ v: 1, seq, at: now(), cur, next, rec, info: info(), backups: H ? (due ? mark(H, why || 'อัตโนมัติ') : H.backups) : [] }); dirty.clear(); return { ok: true };
        } catch (e) {                                                // ที่เต็ม: ลบของที่เพิ่งเขียน แล้วทิ้งชุดสำรองเก่าสุดทีละชุดจนพอ
          for (const k of made) store.del(k); if (!H || !H.backups.length) return err('full', 'ที่เก็บในเครื่องเต็ม เซฟครั้งนี้ยังไม่ลงเครื่อง ส่งออกเป็นไฟล์เก็บไว้ก่อน');
          try { const h = Object.assign({}, H, { backups: H.backups.slice(1) }); writeHead(Object.assign({}, h, { seq: h.seq + 1 })); writeHead(Object.assign({}, h, { seq: h.seq + 2 })); } catch (x) { return err('full', 'ที่เก็บในเครื่องเต็ม เซฟครั้งนี้ยังไม่ลงเครื่อง ส่งออกเป็นไฟล์เก็บไว้ก่อน'); }
        }
      }
    }
    // ทำ fn แล้วเซฟ ถ้าเซฟไม่ลงให้กลับเป็นเหมือนเดิมทั้งในความจำ
    function change(fn, why) {
      absorb(); const was = { shared: JSON.stringify(shared), stash: JSON.stringify(stash), heroes: new Map(heroes), cur, next, live, S: live && { bag: live.inv.bag.slice(), nextId: live.inv.nextId } }; const r = fn(); if (r.ok) { absorb(); const c = commit(why); if (c.ok) return r; Object.assign(r, c); }
      shared = JSON.parse(was.shared); stash = JSON.parse(was.stash); heroes.clear(); for (const [k, v] of was.heroes) heroes.set(k, v); cur = was.cur; next = was.next; live = was.live; if (live) Object.assign(live.inv, was.S); for (const n of names()) dirty.add(n); return r;
    }

    // ================================================================ เปิดเซฟ
    function fill(rec, more, say, read) {                             // อ่านทุกชิ้นตาม rec  ชิ้นที่เสียหาจากสารบัญสำรองใน more
      heroes.clear(); live = null; const get = n => { let d = (read || (() => readRec(rec[n])))(n); if (d) return d; for (const h of more) if ((d = readRec(h.rec[n]))) { say.push(n === 'shared' ? 'ทองและวัสดุ' : n === 'stash' ? 'คลัง' : 'ตัวละครบาป' + d.sin); dirty.add(n); return d; } say.push(null); return null; };
      shared = fixShared(get('shared')); stash = fixStash(get('stash')); for (const n of Object.keys(rec)) if (n[0] === 'h') { const h = fixHero(get(n), +n.slice(1)); if (h) heroes.set(h.id, h); }
    }
    const whole = h => Object.values(h.rec).every(r => readRec(r));
    function start() {
      seen = [store.get(headKey(0)), store.get(headKey(1))]; const heads = seen.map((t, i) => ({ h: readHead(t), i })).filter(q => q.h).sort((a, b) => b.h.seq - a.h.seq);
      if (heads.some(q => q.h.v > 1)) throw new Error('เซฟในเครื่องมาจากเกมรุ่นใหม่กว่า อัปเดตเกมก่อน');
      const recs = store.keys().filter(k => k.startsWith(KEY + '.r')); let best = heads.find(q => whole(q.h)) || heads[0];
      if (!best && recs.length) {                                    // สารบัญเสียทั้งคู่: เก็บชิ้นล่าสุดของแต่ละชื่อที่ยังอ่านได้
        const rec = {}, at = {}; for (const k of recs) { const m = /\.r([0-9a-z]+)\.(\w+)$/.exec(k), t = m && store.get(k), q = m ? parseInt(m[1], 36) : 0; if (m && isObj(parse(t)) && !(at[m[2]] >= q)) { at[m[2]] = q; rec[m[2]] = [k, crc(t), t.length]; } }
        const ids = Object.keys(rec).filter(n => n[0] === 'h').map(n => +n.slice(1)); if (ids.length) { best = { h: { v: 1, seq: Math.max(...Object.values(at)) + 1, at: now(), cur: Math.max(...ids), next: Math.max(...ids) + 1, rec, backups: [], info: null }, i: 0 }; notices.push('สารบัญเซฟเสียหาย กู้ตัวละครกลับมาได้ ' + ids.length + ' ตัว'); }
      }
      if (best) {
        H = best.h; H.backups = arr(H.backups).filter(b => isObj(b) && isObj(b.rec)); slot = best.i; cur = H.cur; next = H.next; const say = []; fill(H.rec, heads.filter(q => q !== best).map(q => q.h).concat(H.backups.slice().reverse()), say);
        if (say.length) { const ok = say.filter(Boolean); if (ok.length) notices.push('กู้จากชุดสำรอง: ' + ok.join(', ')); if (say.length > ok.length) notices.push('มีข้อมูล ' + (say.length - ok.length) + ' ส่วนที่เสียหายจนกู้ไม่ได้'); commit(); }
        if (!heroes.has(cur)) cur = heroes.size ? [...heroes.keys()].pop() : null; const keep = new Set(refs(H).concat(refs(other()))); if (!say.includes(null)) for (const k of recs) if (!keep.has(k)) try { store.del(k); } catch (e) { /* เก็บกวาดรอบหน้า */ } return;
      }
      shared = fixShared(); stash = fixStash(); legacy();
    }
    // เซฟเดียวแบบเดิมกลายเป็นตัวที่ 1  ของเดิมไม่ถูกลบ เก็บไว้เป็นสำรองอีกชั้น
    function legacy() {
      const raw = [store.get(OLD), store.get(OLD + '_v1')].filter(t => t && t !== 'null'), s = raw.map(parse).find(x => isObj(x) && x.sin); if (!s) { if (raw.length) notices.push('เซฟเดิมในเครื่องอ่านไม่ได้ ยังไม่ได้ลบทิ้ง'); return; }
      let h = null; try { h = s.v > 2 ? null : isObj(s.inv) ? s : fromV1(sys, E, s); } catch (e) { h = null; } if (!h || !E.SIN.has(h.sin)) { notices.push('เซฟเดิมในเครื่องเปิดไม่ได้ ยังไม่ได้ลบทิ้ง'); return; }
      h = clone(h); pour(isObj(h.inv) ? h.inv : {}); const done = fixHero(h, next); heroes.set(next, done); cur = next++; const r = commit(); if (!r.ok) notices.push(r.msg);
    }

    // ================================================================ ตัวละคร
    const figure = h => ({ sin: h.sin, level: h.level, inv: { equip: h.inv.equip, player: h.inv.player, wardrobe: { worn: h.inv.worn } } });      // พอสำหรับวาดตัว (G.lookOfHero, AldriaGear.from)
    const list = () => { absorb(); return [...heroes.values()].map(h => ({ id: h.id, sin: h.sin, style: h.style, level: h.level, cleared: h.cleared, pitBest: num(h.pitBest), time: h.stats.time, last: h.last || h.created, weapon: h.inv.player.weapon, items: h.inv.bag.length + Object.values(h.inv.equip).filter(Boolean).length, current: h.id === cur, pl: figure(h) })).sort((a, b) => b.last - a.last || b.id - a.id); };
    function pick(id) { if (id == null) id = cur; if (live && live.id === id) return live; if (!heroes.has(id)) return null; absorb(); const h = Object.assign({}, heroes.get(id), { last: now() }); heroes.set(id, h); dirty.add('h' + id); cur = id; live = compose(h); commit(); return live; }
    // pl = ตัวใหม่ที่ใส่ของเริ่มต้นแล้ว (G.blankHero)  กลายเป็นตัวที่กำลังเล่นทันที ใช้ pl เดิมต่อได้เลย
    function create(pl) {
      if (heroes.size >= MAX) return err('many', 'มีครบ ' + MAX + ' ตัวแล้ว ลบตัวที่ไม่เล่นก่อน'); if (!isObj(pl) || !E.SIN.has(pl.sin)) return err('sin', 'ไม่รู้จักบาปนี้');
      const inv = pl.inv, r = change(() => { const h = clone(pl); if (!isObj(h.inv)) h.inv = {}; pour(h.inv); const id = next++, f = fixHero(h, id); f.last = now(); heroes.set(id, f); dirty.add('h' + id).add('shared'); cur = id; live = null; return { ok: true, id }; });
      if (r.ok) { const full = compose(heroes.get(r.id)); live = Object.assign(pl, full, { inv: isObj(inv) ? Object.assign(inv, full.inv) : full.inv }); r.pl = live; } return r;
    }
    // ลบ 2 ชั้น: ครั้งแรกคืนกุญแจกับสิ่งที่จะหาย ครั้งที่สองส่งกุญแจกลับมา  ก่อนลบเก็บชุดสำรองให้เสมอ
    function remove(id, key) {
      const h = list().find(q => q.id === id); if (!h) return err('none', 'ไม่พบตัวละครนี้'); if (!key || key !== askKey) { askKey = id + '-' + Math.random().toString(36).slice(2); return err('confirm', 'ลบบาป' + h.sin + ' Lv ' + h.level + ' พร้อมของ ' + h.items + ' ชิ้น', { key: askKey, hero: h }); }
      if (key.split('-')[0] !== String(id)) return err('none', 'ไม่พบตัวละครนี้'); askKey = null; return change(() => { if (live && live.id === id) live = null; heroes.delete(id); if (cur === id) { const q = [...heroes.values()].sort((a, b) => (b.last || 0) - (a.last || 0))[0]; cur = q ? q.id : null; } return { ok: true }; }, 'ก่อนลบบาป' + h.sin + ' Lv ' + h.level);
    }
    function save(pl) { if (!live) return err('none', 'ยังไม่ได้เลือกตัวละคร'); if (pl && pl !== live) return err('old', 'ตัวนี้ไม่ใช่ตัวที่กำลังเล่น'); absorb(); return commit(); }

    // ================================================================ คลัง
    const tab = i => stash.tabs[i], where = id => { for (let i = 0; i < TABS; i++) { const it = tab(i).items.find(x => x.id === id); if (it) return { i, it }; } return null; }, NEED = () => err('none', 'เลือกตัวละครก่อน'), okTab = i => Number.isInteger(i) && i >= 0 && i < TABS, NOTAB = () => err('tab', 'ไม่มีแท็บนี้');
    const room = i => (tab(i).items.length < CELLS ? i : [0, 1, 2, 3, 4, 5].find(k => tab(k).items.length < CELLS)), many = x => [...new Set([].concat(x))], text = new WeakMap(), plus = n => n.toLocaleString('en-US');
    const wordsOf = it => { const k = it.plus + '|' + it.rar + '|' + JSON.stringify(it.aff), c = text.get(it); if (c && c[0] === k) return c[1]; const d = sys.describe(it), t = [d.title, d.rarity, d.sub, ...d.affixes.map(a => a.text), d.power ? d.power.name + ' ' + d.power.text : '', d.set ? d.set.name : ''].join(' ').toLowerCase(); text.set(it, [k, t]); return t; };
    const match = (it, q) => String(q || '').toLowerCase().split(/\s+/).filter(Boolean).every(w => wordsOf(it).includes(w));
    const ORDER = { rarity: (a, b) => b.rar - a.rar || b.lv - a.lv, level: (a, b) => b.lv - a.lv || b.rar - a.rar, slot: (a, b) => sys.SLOTS.indexOf(a.slot) - sys.SLOTS.indexOf(b.slot) || b.rar - a.rar || b.lv - a.lv, name: (a, b) => a.name.localeCompare(b.name, 'th') || b.lv - a.lv };
    const S = () => live.inv, touch = r => { dirty.add('stash'); return r; };
    const stashApi = {
      TABS, CELLS, COLORS, get tabs() { return stash.tabs; }, get count() { return count(); }, find: id => { const w = where(id); return w && w.it; }, match,
      // จากกระเป๋าเข้าคลัง  ids = รหัสเดียวหรือหลายรหัส  แท็บเต็มไปแท็บถัดไปที่ว่างเอง  คืน moved กับ left (ที่ไม่มีที่ให้)
      put(ids, i) {
        if (!live) return NEED(); if (!okTab(i)) return NOTAB(); ids = many(ids); const its = ids.map(id => S().bag.find(x => x.id === id)); if (!ids.length || its.some(x => !x)) return err('none', S().bag.length && its.some(x => !x) ? 'ของที่ใส่อยู่ต้องถอดก่อน' : 'ไม่มีของให้เก็บ'); if (room(i) === undefined) return err('full', 'คลังเต็ม ' + TABS * CELLS + ' ชิ้นแล้ว');
        return change(() => { const to = {}, gone = new Set(); for (const it of its) { const k = room(i); if (k === undefined) break; tab(k).items.push(Object.assign({}, it, { id: stash.next++ })); to[k] = (to[k] || 0) + 1; gone.add(it); } live.inv.bag = S().bag.filter(x => !gone.has(x)); return touch({ ok: true, moved: gone.size, left: its.length - gone.size, to }); });
      },
      putAll: (i, q) => (live ? stashApi.put(S().bag.filter(it => match(it, q)).map(it => it.id), i) : NEED()),
      take(ids) { if (!live) return NEED(); ids = many(ids); const L = ids.map(where); if (!ids.length || L.some(x => !x)) return err('none', 'ไม่มีของให้หยิบ'); return change(() => { const got = []; for (const { i, it } of L) { tab(i).items = tab(i).items.filter(x => x !== it); got.push(sys.put(S(), Object.assign({}, it))); } return touch({ ok: true, moved: got.length, items: got }); }); },
      takeAll: (i, q) => (okTab(i) ? stashApi.take(tab(i).items.filter(it => match(it, q)).map(it => it.id)) : NOTAB()),
      move(ids, i) { if (!okTab(i)) return NOTAB(); const L = many(ids).map(where); if (!L.length || L.some(x => !x)) return err('none', 'ไม่พบไอเท็มนี้'); const go = L.filter(x => x.i !== i); if (tab(i).items.length + go.length > CELLS) return err('full', 'แท็บ ' + tab(i).name + ' ที่ไม่พอ'); return change(() => { for (const { i: a, it } of go) { tab(a).items = tab(a).items.filter(x => x !== it); tab(i).items.push(it); } return touch({ ok: true, moved: go.length }); }); },
      setTab(i, q) { if (!okTab(i)) return NOTAB(); const n = q.name === undefined ? tab(i).name : tabName(q.name); if (!n) return err('name', 'ตั้งชื่อแท็บก่อน'); if (q.color !== undefined && !COLORS.includes(q.color)) return err('color', 'ไม่มีสีนี้'); return change(() => { tab(i).name = n; if (q.color) tab(i).color = q.color; return touch({ ok: true }); }); },
      sort(i, by) { if (!okTab(i)) return NOTAB(); const f = ORDER[by || 'rarity']; if (!f) return err('sort', 'เรียงแบบนี้ไม่ได้'); return change(() => { tab(i).items = tab(i).items.slice().sort(f); return touch({ ok: true }); }); },
      // ล็อก = ห้ามย่อยและห้ามใช้หลอม (กติกาเดียวกับ sys.setLock) ติดไปกับของเมื่อหยิบออก
      lock(id, on) { const w = where(id); if (!w) return err('none', 'ไม่พบไอเท็มนี้'); return change(() => { const it = where(id).it; if (on) it.lock = true; else delete it.lock; return touch({ ok: true, item: it }); }); },
      // ค้นทุกแท็บ: ชื่อ ประเภท ค่าสุ่ม พลัง เซ็ต  หลายคำ = ต้องมีครบ
      search: q => stash.tabs.flatMap((t, i) => t.items.filter(it => match(it, q)).map(item => ({ tab: i, item }))),
    };

    // ================================================================ สำรอง ส่งออก นำเข้า
    const summary = b => ({ at: b.at, why: b.why, heroes: b.info ? b.info.heroes.map(([sin, level]) => ({ sin, level })) : [], stash: b.info ? b.info.stash : 0 }), backups = () => (H ? H.backups.map(summary).reverse() : []);
    function restore(at) {
      const b = H && H.backups.find(q => q.at === at); if (!b) return err('none', 'ไม่พบชุดสำรองนี้'); if (!whole(b)) return err('bad', 'ชุดสำรองนี้เสียหาย เลือกชุดอื่น'); const kept = {}; for (const n in b.rec) kept[n] = readRec(b.rec[n]); const r = change(() => ({ ok: true })); if (!r.ok) return r;      // อ่านออกมาก่อน เพราะการเซฟอาจดันชุดนี้ตกไป
      return change(() => { fill(b.rec, [], [], n => kept[n]); cur = heroes.has(b.cur) ? b.cur : [...heroes.keys()].pop() || null; next = Math.max(next, b.next); for (const n of names()) dirty.add(n); return { ok: true }; }, 'ก่อนย้อนเซฟ');
    }
    const exportAll = () => { absorb(); return pack({ v: 1, at: now(), cur, next, heroes: [...heroes.values()], shared, stash }); };
    function peek(t) {                                               // อ่านดูก่อนโดยยังไม่เปลี่ยนอะไร
      let d; try { d = unpack(t); } catch (e) { return err('bad', e.message); } if (!isObj(d) || !Array.isArray(d.heroes)) return err('bad', 'ไม่ใช่เซฟของ Aldria'); if (d.v > 1) return err('new', 'เซฟนี้มาจากเกมรุ่นใหม่กว่า อัปเดตเกมก่อน'); if (d.heroes.length > MAX) return err('bad', 'เซฟนี้มีตัวละครเกิน ' + MAX + ' ตัว');
      const ids = new Set(), L = []; for (const h of d.heroes) { const id = Number.isSafeInteger(h && h.id) && h.id > 0 && !ids.has(h.id) ? h.id : 1 + Math.max(0, ...ids), f = fixHero(h, id); if (!f) return err('bad', 'ตัวละครในเซฟนี้เสียหาย'); ids.add(id); L.push(f); }
      const st = fixStash(d.stash), sh = fixShared(d.shared); return { ok: true, at: num(d.at), heroes: L.map(h => ({ sin: h.sin, level: h.level })), stash: st.tabs.reduce((n, q) => n + q.items.length, 0), gold: sh.gold, data: { heroes: L, shared: sh, stash: st, cur: d.cur, next: Math.max(int(d.next, 1, 9e15), 1 + Math.max(0, ...ids)) } };
    }
    // แทนที่ทั้งหมด  ของเดิมในเครื่องเก็บเป็นชุดสำรองก่อน
    function importAll(t) {
      const p = peek(t); if (!p.ok) return p; const d = p.data, r = change(() => ({ ok: true })); if (!r.ok) return r;
      return change(() => { live = null; heroes.clear(); for (const h of d.heroes) heroes.set(h.id, h); shared = d.shared; stash = d.stash; next = d.next; cur = heroes.has(d.cur) ? d.cur : [...heroes.keys()].pop() || null; for (const n of names()) dirty.add(n); return { ok: true, heroes: p.heroes, stash: p.stash }; }, 'ก่อนนำเข้า');
    }

    start();
    return { MAX, sys, E, notices, heroes: list, pick, create, remove, save, get current() { return cur; }, get live() { return live; }, get shared() { absorb(); return shared; }, stash: stashApi, backups, restore, exportAll, peek, importAll,
      buildCode: () => (live ? buildCode(live, live.inv.player.weapon) : null), readBuild: t => readBuild(E, t), applyBuild(t) { if (!live) return NEED(); const b = readBuild(E, t); if (!b.ok) return b; const k = ['gems', 'runes', 'nodes', 'asc', 'notables', 'autoBuild', 'kit'], was = {}; for (const q of k) was[q] = live[q]; const r = applyBuild(E, live, b.build, o.gemOpen); if (!r.ok) return r; const c = save(); if (!c.ok) { Object.assign(live, was); return c; } return r; } };
  }
  root.AldriaSaves = Object.assign(root.AldriaSaves || {}, { open, memory, KEY, MAX, COLORS });
})(typeof window !== 'undefined' ? window : globalThis);
