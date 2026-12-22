// wardrobe.js: กติกาของตู้เสื้อผ้า  ชิ้นส่วนมอน ทำชุด สมุดหน้าตา สลับหน้าตา ย้อมสี และปลดล็อกชุดแต่งตัว  ไม่แตะ DOM
//   const W = AldriaWardrobe.create(sys)     sys จาก AldriaItems.create   โหลดหลัง game/gear และ powers parts dyes
//   W.open(S) หลังโหลดเซฟ   W.onKill / onLoot / onClear / onPit / onSkill ตามเหตุการณ์ในเกม   ทุกอย่างอยู่ใน S.wardrobe (JSON ล้วน)
// คำสั่งคืน { ok: true, ... } หรือ { ok: false, code, msg } ถ้าไม่สำเร็จ S ไม่เปลี่ยนเลย   news = ของที่เพิ่งปลดล็อก [{ kind: look | dye | costume, name, slot }]
(function (root) {
  'use strict';

  // ---------------- ตัวเลขทั้งหมด แก้ที่นี่ที่เดียว
  const RULE = {
    PER_RUN: 7,                 // มอนทั่วไปแต่ละชนิดให้ชิ้นส่วนราวกี่ชิ้น เมื่อกวาดหมดทั้งดัน 1 รอบ (3 ชั้น)
    SPREAD: 0.4,                // ระยะห่างระหว่างชิ้น แกว่งจากค่าเฉลี่ยได้เท่านี้ จึงไม่มีวันดวงซวยยาว
    ELITE: 1,                   // อีลิทให้ทุกตัว (รอบละราว 6 ตัว)
    NEED: { normal: 4, elite: 4 },     // ชิ้นส่วนต่อเสื้อผ้า 1 ชิ้น ใช้ 2 ชนิด  กวาดราว 6 ใน 10 ของดันก็พอทำ 1 ชิ้น
    CRAFT_GOLD: 40, LOOK_GOLD: 5, DYE_GOLD: 3,      // x เลเวลผู้เล่น  ต่อชิ้นที่ทำ / ต่อช่องที่เปลี่ยน
    SKILL: 1000, KILL: 500, BOSS: 5, CLEAR: 5,      // จำนวนที่ใช้ปลดล็อกชุดแต่งตัว
    PIT: 50, TORMENT: 2,        // หลุมดาวตกระดับนี้ได้สีขาวดาว  จบดัน 7 ที่ความยากลำดับนี้ขึ้นไป (ทรมาน I) ได้สีดำสนิท
  };
  // มอนทั่วไปต่อดัน 1 รอบ วัดจาก AldriaMaps.generate เฉลี่ย 6 รอบ (เทสต์ข้อ 3 วัดซ้ำ)  part = ชื่อชิ้นส่วน
  const PARTS = {
    'สไลม์ฟางง่วงงุน': [843, 'วุ้นฟางงัวเงีย'], 'ฟักทองหาวนอน': [176, 'เปลือกฟักทองขี้เซา'], 'อีกาขโมยข้าวโพด': [477, 'ขนนกหัวขโมย'], 'หุ่นไล่กาคาวบอย': [0, 'ผ้าปะหุ่นไล่กา'],
    'ทากพิษตะกละ': [912, 'เมือกม่วงเหนียวหนึบ'], 'หนอนรากหิวโหย': [218, 'ปล้องหนอนราก'], 'สปอร์ไผ่เน่า': [371, 'ผงสปอร์ไผ่'], 'ดอกแม่พิษกินคน': [0, 'กลีบดอกช่างงับ'],
    'มดดินปืน': [633, 'หนวดชนวน'], 'คนงานเหมืองผีทอง': [537, 'เศษทองผีสิง'], 'งูหางกระดิ่งทอง': [342, 'กระดิ่งหางงู'], 'โกเลมทองคำ': [0, 'ก้อนทองโกเลม'],
    'แมงกะพรุนโคมแดง': [807, 'หนวดโคมแดง'], 'กัปปะหนองหมอก': [436, 'เกล็ดกระดองกัปปะ'], 'ภูตหมอกเงา': [258, 'ไอหมอกม้วน'], 'เกอิชาหน้ากากจิ้งจอก': [0, 'เศษหน้ากากจิ้งจอก'],
    'หุ่นสปริงระเบิด': [713, 'สปริงเด้งดึ๋ง'], 'หุ่นอัศวินไร้หน้า': [578, 'แผ่นเกราะหุ่น'], 'หุ่นช่างซ่อม': [217, 'น็อตช่างซ่อม'], 'ร่างเงาหมาป่า': [0, 'ขนเงาหมาป่า'],
    'ก้อนแมกมาแตกตัว': [920, 'เปลือกแมกมา'], 'โอนิพ่นลาวา': [389, 'ผ้าลายเสือโอนิ'], 'หนอนลาวา': [202, 'หนังหนอนลาวา'], 'โกเลมลาวาคลั่ง': [0, 'แกนหินลาวา'],
    'ระฆังจิ๋วระเบิด': [622, 'ลูกตุ้มระฆังจิ๋ว'], 'อัศวินระฆังกลวง': [541, 'แผ่นระฆังกลวง'], 'ผลึกดาวมีชีวิต': [337, 'ผลึกดาวดุ๊กดิ๊ก'], 'ผู้เฝ้าพื้นแก้ว': [0, 'เศษพื้นแก้ว'],
  };
  // ชุดแต่งตัวของใบ 1: เงื่อนไขปลดล็อก  hero = จบเกมด้วยบาปนั้น  skill = ใช้สกิลสายนั้นครบ  kill / boss / clear = จำนวนครั้ง  look = สมุดหน้าตาครบกี่ชิ้น  craft = ทำชุดเองกี่ชิ้น
  // ชุดที่ไม่อยู่ในนี้ใช้ unlock ที่เขียนไว้ในชุด: SETS[ชื่อ].unlock = ['skill', 'นินจา', 2000] (ตัวเลขไม่ใส่ก็ได้)  ไม่มีอีกก็ใช้ตาม theme ใน THEME
  const COSTUME = {
    'ราชาในกรอบทอง': ['hero', 'หยิ่งผยอง'], 'อัศวินร้อยเนตร': ['hero', 'ริษยา'], 'โทสะขาดโซ่': ['hero', 'โทสะ'], 'อัศวินรังนก': ['hero', 'เกียจคร้าน'], 'อัศวินหีบสมบัติ': ['hero', 'โลภ'], 'อัศวินเค้กหลายชั้น': ['hero', 'ตะกละ'], 'อัศวินกลีบกุหลาบ': ['hero', 'ราคะ'],
    'แม่มดหม้อยา': ['skill', 'วอร์ล็อกตะเกียง'], 'วิหคเพลิงหางยาว': ['skill', 'จอมเวทไฟ'], 'เจ้าสุสานกระดูกยิ้ม': ['skill', 'ยมทูต'], 'ผู้พิทักษ์เฟิร์นพันปี': ['skill', 'เรนเจอร์'], 'เวทหิมะหกแฉก': ['skill', 'จอมเวทน้ำแข็ง'], 'จิตรกรมหาเวท': ['skill', 'จอมเวท'], 'จอมกลไพ่ลอย': ['skill', 'นักเชิดหุ่น'], 'ผู้พลิกนาฬิกาทราย': ['skill', 'อาร์คเมจ'],
    'ขุนพลธงจันทร์เสี้ยว': ['skill', 'ซามูไร · Moonblade'], 'โรนินม่านหมอก': ['skill', 'ซามูไรลม · Tempest Ronin'], 'ซากุระพันกลีบ': ['clear', 'ตะกละ'], 'คาบูกิแผงผมแดง': ['skill', 'ซามูไรเลือด · Crimson Ronin'], 'คลื่นครามสมุทร': ['boss', 'ราคะ'], 'มังกรทองเหนือเมฆ': ['skill', 'อัศวินมังกร'],
    'นินจาครีบสายฟ้า': ['skill', 'นักฆ่า'], 'นินจานกฮูกเงา': ['skill', 'ร่างแยก'], 'นินจาสี่ธาตุ': ['skill', 'คาถาธาตุ'], 'นินจาผีเสื้อมายา': ['skill', 'มายา'], 'นินจาหมัดสิงโตเชิด': ['skill', 'กระบวนท่า'], 'นินจาหิมะเงียบ': ['skill', 'ลอบสังหาร'], 'นินจากิ้งก่าเปลี่ยนสี': ['skill', 'นินจา'],
    'นักล่าค่าหัวใบประกาศ': ['boss', 'เกียจคร้าน'], 'จอมโจรปอนโช': ['skill', 'โจร'], 'มือปืนเที่ยงคืน': ['skill', 'มือปืน'], 'หมอยาเร่ตู้ร้อยขวด': ['skill', 'บิชอป'], 'ดาวเด่นโรดีโอ': ['clear', 'เกียจคร้าน'], 'สัปเหร่อแบกโลง': ['kill', 'คนงานเหมืองผีทอง'],
  };
  const THEME = { sin: ['hero', null], mage: ['skill', 'จอมเวท'], samurai: ['skill', 'ซามูไร · Moonblade'], ninja: ['skill', 'นินจา'], cowboy: ['skill', 'มือปืน'], quest: ['look', 20], job: ['look', 20] };

  const SLOTS = ['helmet', 'top', 'bottom', 'shield', 'weapon', 'accessory'], NAME = { helmet: 'หมวก', top: 'เสื้อ', bottom: 'กางเกง', shield: 'โล่', weapon: 'อาวุธ', accessory: 'เครื่องประดับ' }, CRAFTED = ['helmet', 'top', 'bottom'], CH = ['metal', 'trim', 'cloth'], CH_TH = { metal: 'โลหะ', trim: 'ขอบ', cloth: 'ผ้า' };
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x), has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), err = (code, msg, more) => Object.assign({ ok: false, code, msg }, more), num = n => n.toLocaleString('en-US');
  const fresh = () => ({ v: 1, parts: {}, luck: {}, looks: {}, dyes: {}, costumes: {}, worn: {}, done: { clear: {}, boss: {}, mini: {}, hero: {}, skill: {}, kill: {}, craft: 0, torment: 0, pit: 0 } });

  function create(sys, gear) {
    const G = gear || root.AldriaGear, { SETS, DYES, CRAFT, AREA, BOSS } = G, D = sys.D, C = sys.C, SLOT_OF = {}; for (const th in G.SLOT_TH) SLOT_OF[G.SLOT_TH[th]] = th;
    const DUN = D.dungeons, sinNo = sin => { const d = DUN.find(q => q.sin === sin); return d ? d.no : 0; }, MON = new Map(D.monsters.map(m => [m.name, m])), LAST = DUN[DUN.length - 1].sin, bossSet = sin => BOSS[D.sets.find(s => s.sin === sin).name];
    const ALIAS = {}; for (const n in CRAFT) for (const s in CRAFT[n].names) ALIAS[SLOT_OF[s] + '/' + CRAFT[n].names[s]] = n;      // ของที่ทำเอง: ชื่อไอเท็ม -> ชุด
    const known = (slot, set) => typeof set === 'string' && !!SETS[set] && !!SETS[set][slot], isDye = d => typeof d === 'string' && has(DYES, d), craftNo = n => MON.get(CRAFT[n].from[0]).dungeon, costumes = () => Object.keys(SETS).filter(n => SETS[n].costume);
    // อ่านอย่างเดียว: เซฟเก่าที่ยังไม่มีตู้ เห็นเป็นตู้เปล่าโดยเซฟไม่เปลี่ยน   ส่วน own() สร้างให้จริง ใช้เฉพาะตอนที่คำสั่งสำเร็จแล้ว
    const view = S => isObj(S.wardrobe) && S.wardrobe.v === 1 ? S.wardrobe : clean(S.wardrobe), own = S => (S.wardrobe = view(S));

    // เซฟที่ขาดช่องหรือมีค่าแปลก เก็บส่วนที่ใช้ได้ไว้
    function clean(w) {
      const o = fresh(); if (!isObj(w)) return o; const count = (from, to, ok) => { if (isObj(from)) for (const k in from) if (ok(k) && Number.isFinite(from[k]) && from[k] > 0) to[k] = Math.floor(from[k]); }, flag = (from, to, ok) => { if (isObj(from)) for (const k in from) if (from[k] && ok(k)) to[k] = 1; }, any = () => true;
      count(w.parts, o.parts, k => has(PARTS, k)); count(w.luck, o.luck, k => has(PARTS, k)); flag(w.dyes, o.dyes, isDye); flag(w.costumes, o.costumes, any); if (isObj(w.looks)) for (const s of SLOTS) if (isObj(w.looks[s])) flag(w.looks[s], o.looks[s] = {}, any);
      const d = isObj(w.done) ? w.done : {}; for (const k in o.done) if (isObj(o.done[k])) count(d[k], o.done[k], any); else if (Number.isFinite(d[k]) && d[k] > 0) o.done[k] = Math.floor(d[k]);
      if (isObj(w.worn)) for (const s of SLOTS) { const p = isObj(w.worn[s]) && tidy(w.worn[s], s); if (p) o.worn[s] = p; } return o;
    }
    // รูปแบบที่ gear อ่าน: { set, tint, dye: { metal, trim, cloth }, hide }  tint = ชุดสีที่มากับชุดแต่งตัว (ฟรี)  ไม่มีอะไรเลย = null
    function tidy(p, slot) { const o = {}; if (known(slot, p.set)) o.set = p.set; if (o.set && Number.isInteger(p.tint) && p.tint > 0 && p.tint <= (SETS[o.set].tints || []).length) o.tint = p.tint; const d = typeof p.dye === 'string' ? { metal: p.dye, trim: p.dye, cloth: p.dye } : p.dye, e = {}; if (isObj(d)) for (const c of CH) if (isDye(d[c])) e[c] = d[c]; if (Object.keys(e).length) o.dye = e; if (p.hide === true && slot === 'helmet') o.hide = true; return Object.keys(o).length ? o : null; }

    // เรียกหลัง sys.load ทุกครั้ง: ทำเซฟให้ครบรูป และจดหน้าตาของที่มีอยู่แล้ว (เซฟเก่าได้หน้าตาของที่ถืออยู่ทันที)
    function open(S) { S.wardrobe = clean(S.wardrobe); return { ok: true, news: collect(S, S.bag.concat(Object.values(S.equip).filter(Boolean))) }; }

    // ---------------- สมุดหน้าตา
    const setOf = it => { const q = G.look(it); return { slot: q.slot, set: ALIAS[q.set] || q.set }; };
    function collect(S, items) { const news = []; for (const it of items || []) { const { slot, set } = setOf(it); if (!known(slot, set)) continue; const w = own(S), L = w.looks[slot] || (w.looks[slot] = {}); if (!L[set]) { L[set] = 1; news.push({ kind: 'look', slot, name: set }); } } return news.length ? news.concat(unlock(S)) : news; }
    // ผลของ sys.kill หรือ sys.collect: รวมชิ้นที่ย่อยอัตโนมัติด้วย เพราะเคยเก็บแล้ว
    const onLoot = (S, r) => ({ ok: true, news: collect(S, (r.items || []).concat(r.salvaged || [])) });
    const owns = (w, slot, set) => SETS[set] && SETS[set].costume ? !!w.costumes[set] : !!(w.looks[slot] && w.looks[slot][set]);
    // เสื้อกับกางเกงของแต่ละดันดรอปแยก 4 สายเกราะ ชื่อ "ดัน/สาย" ช่องอื่นใช้ชื่อดันเฉยๆ  คืนเลขดันของของที่ดรอปได้จริง, 0 = ไม่ใช่ของดรอป, -1 = ไม่มีทางดรอปในช่องนี้
    const lineOf = n => { const i = n.indexOf('/'); return i > 0 ? AREA.indexOf(n.slice(0, i)) + 1 : 0; }, CUT = slot => slot === 'top' || slot === 'bottom';
    // หมวกดรอปมีหน้าตาของตัวเองทุกชื่อ ("หมวก/ชื่อ") แต่ละดันมีคนละใบ  หมวกประจำดันแบบเดิมจึงไม่ดรอปแล้ว
    const hatNo = n => n.startsWith('หมวก/') ? (sys.HATS || []).findIndex(l => l.includes(n.slice(5))) + 1 : 0, named = Object.keys(SETS).some(n => hatNo(n));
    const dropNo = (slot, n) => { if (slot === 'helmet' && named && (hatNo(n) || AREA.includes(n))) return hatNo(n) || -1; const l = lineOf(n), a = AREA.indexOf(n) + 1; if (l) return CUT(slot) ? l : -1; return a && CUT(slot) && Object.keys(SETS).some(m => lineOf(m) === a) ? -1 : a; };
    // หน้าตาทั้งหมดของช่องนี้ { set, from: drop boss craft costume other, no: ดัน, have, how }
    function looks(S, slot) {
      const w = view(S), out = []; for (const n of Object.keys(SETS)) { if (!known(slot, n)) continue; const P = SETS[n], a = dropNo(slot, n); if (a < 0) continue; const b = DUN.find(d => bossSet(d.sin) === n), have = owns(w, slot, n); let from = 'other', no = P.d || 0, how = 'เก็บชิ้นนี้ให้ได้สักครั้ง';
        if (P.costume) { from = 'costume'; const g = goal(n); how = g.text + ' (' + num(Math.min(g.need, g.got(w))) + '/' + num(g.need) + ')'; } else if (CRAFT[n]) { from = 'craft'; no = craftNo(n); how = 'ทำจากชิ้นส่วนมอนดัน ' + no; } else if (a) { from = 'drop'; no = a; how = 'ดรอปที่ดัน ' + a; } else if (b) { from = 'boss'; no = b.no; how = 'ดรอปจากบอสดัน ' + b.no + ' หรือแลกตรา'; } else if (n === 'เหล็ก') continue;
        out.push({ set: n, label: n.replace(/^[^/]+\//, ''), from, no, have, how, theme: P.theme }); }
      const rank = { drop: 0, boss: 1, craft: 2, other: 3, costume: 4 }; return out.sort((x, y) => rank[x.from] - rank[y.from] || x.no - y.no);
    }
    // สะสมครบกี่เปอร์เซ็นต์  no = เลขดัน (ไม่ใส่ = ทั้งเกม ไม่รวมชุดแต่งตัว)
    function progress(S, no) { let have = 0, total = 0; for (const s of SLOTS) for (const q of looks(S, s)) if (q.from !== 'costume' && (no ? q.no === no : true)) { total++; if (q.have) have++; } return { have, total, pct: total ? Math.floor(have / total * 100) : 0 }; }

    // ---------------- เหตุการณ์จากเกม
    const bump = (o, k, n) => { o[k] = (o[k] || 0) + (n || 1); };
    // mon = { name, kind, sin }  คืน parts = ชิ้นส่วนที่ดรอป { ชื่อมอน: จำนวน }
    function onKill(S, mon) {
      const m = MON.get(mon.name), kind = mon.kind || m && m.kind, sin = mon.sin || m && DUN[m.dungeon - 1].sin, out = {}; if (!sinNo(sin)) return { ok: true, parts: out, news: [] }; const w = own(S);
      if (has(PARTS, mon.name)) { const run = PARTS[mon.name][0]; if (!run) out[mon.name] = RULE.ELITE; else { const next = () => Math.max(1, Math.round(run / RULE.PER_RUN * (1 + RULE.SPREAD * (2 * sys.rngOf(S)() - 1)))), left = (w.luck[mon.name] || next()) - 1; if (left < 1) { out[mon.name] = 1; w.luck[mon.name] = next(); } else w.luck[mon.name] = left; } if (out[mon.name]) bump(w.parts, mon.name, out[mon.name]); bump(w.done.kill, mon.name); }
      if (kind === 'boss' || kind === 'miniboss') bump(w.done[kind === 'boss' ? 'boss' : 'mini'], sin); return { ok: true, parts: out, news: kind === 'boss' || kind === 'miniboss' || w.done.kill[mon.name] % 100 === 0 ? unlock(S) : [] };
    }
    // จบดัน  hero = บาปของอัศวินที่เล่นอยู่  difficulty = ชื่อหรือลำดับ
    function onClear(S, o) { if (!sinNo(o.sin)) return err('sin', 'ไม่รู้จักดันนี้'); const w = own(S), d = typeof o.difficulty === 'number' ? o.difficulty : Math.max(0, C.DIFFICULTY.indexOf(o.difficulty)); bump(w.done.clear, o.sin); if (o.sin === LAST) { if (sinNo(o.hero)) bump(w.done.hero, o.hero); if (d >= RULE.TORMENT) w.done.torment = 1; } return { ok: true, news: unlock(S) }; }
    function onPit(S, level) { if (!(level > 0)) return err('level', 'ระดับไม่ถูกต้อง'); const w = own(S); w.done.pit = Math.max(w.done.pit, Math.floor(level)); return { ok: true, news: unlock(S) }; }
    // gem = เจมจาก design/skills (อ่าน from_class กับ ninja_school) หรือชื่อสาย   เรียกทุกครั้งที่กดสกิล หรือรวมมาเป็นก้อนก็ได้
    function onSkill(S, gem, n) { n = n === undefined ? 1 : n; const L = typeof gem === 'string' ? [gem] : isObj(gem) ? [gem.from_class, gem.ninja_school].filter(Boolean) : []; if (!L.length || !(n > 0)) return err('skill', 'ไม่รู้จักสายสกิล'); const w = own(S); let hit = false; for (const l of new Set(L)) { const a = w.done.skill[l] || 0; w.done.skill[l] = a + n; if (Math.floor(a / 100) !== Math.floor((a + n) / 100)) hit = true; } return { ok: true, news: hit ? unlock(S) : [] }; }

    // ---------------- ปลดล็อกสีกับชุดแต่งตัว
    const place = sin => { const d = DUN[sinNo(sin) - 1]; return d ? 'ดัน ' + d.no + ' ' + d.name : ''; }, foe = (sin, kind) => (D.monsters.find(m => m.dungeon === sinNo(sin) && m.kind === kind) || {}).name;
    function goal(n) {
      const P = SETS[n], [k, v, c] = P.unlock || COSTUME[n] || (P.theme === 'sin' && P.sin ? ['hero', P.sin] : THEME[P.theme] || THEME.quest);
      if (k === 'hero') return { need: 1, got: w => v ? w.done.hero[v] || 0 : Object.keys(w.done.hero).length, text: v ? 'จบดัน 7 ด้วยอัศวินบาป' + v : 'จบดัน 7 ด้วยอัศวินคนไหนก็ได้' }; if (k === 'skill') return { need: c || RULE.SKILL, got: w => w.done.skill[v] || 0, text: 'ใช้สกิลสาย' + v.split(' · ')[0] };
      if (k === 'kill') return { need: c || RULE.KILL, got: w => w.done.kill[v] || 0, text: 'ล้ม' + v }; if (k === 'boss') return { need: c || RULE.BOSS, got: w => w.done.boss[v] || 0, text: 'ชนะ' + foe(v, 'boss') }; if (k === 'clear') return { need: c || RULE.CLEAR, got: w => w.done.clear[v] || 0, text: 'จบ' + place(v) }; if (k === 'craft') return { need: v, got: w => w.done.craft, text: 'ทำชุดจากชิ้นส่วนมอน' };
      return { need: v, got: w => SLOTS.reduce((s, q) => s + Object.keys(w.looks[q] || {}).length, 0), text: 'เก็บหน้าตาลงสมุด' };
    }
    const endDyes = Object.keys(DYES).filter(d => DYES[d].got[0] === 'end'), dyeOk = (w, d) => { const [k, v] = DYES[d].got; return k !== 'end' ? !!w.done[k][v] : v === 'ทรมาน' ? !!w.done.torment : v === 'หลุมดาวตก' ? w.done.pit >= RULE.PIT : Object.keys(DYES).every(q => q === d || w.dyes[q]); };
    const dyeHow = d => { const [k, v] = DYES[d].got; return k === 'clear' ? 'จบ' + place(v) : k === 'boss' ? 'ชนะ' + foe(v, 'boss') : k === 'mini' ? 'ชนะ' + foe(v, 'miniboss') : v === 'ทรมาน' ? 'จบดัน 7 ที่ความยาก' + C.DIFFICULTY[RULE.TORMENT] + 'ขึ้นไป' : v === 'หลุมดาวตก' ? 'ผ่านหลุมดาวตกระดับ ' + RULE.PIT : 'มีสีอื่นครบ ' + (Object.keys(DYES).length - 1) + ' สี'; };
    function unlock(S) { const w = own(S), news = [], order = Object.keys(DYES).filter(d => !endDyes.includes(d)).concat(endDyes.filter(d => DYES[d].got[1] !== 'ครบสี'), endDyes.filter(d => DYES[d].got[1] === 'ครบสี')); for (const d of order) if (!w.dyes[d] && dyeOk(w, d)) { w.dyes[d] = 1; news.push({ kind: 'dye', name: d }); } for (const n of costumes()) if (!w.costumes[n]) { const g = goal(n); if (g.got(w) >= g.need) { w.costumes[n] = 1; news.push({ kind: 'costume', name: n }); } } return news; }
    const dyes = S => { const w = view(S); return Object.keys(DYES).map(d => ({ name: d, metal: DYES[d].metal, trim: DYES[d].trim, cloth: DYES[d].cloth, have: !!w.dyes[d], how: dyeHow(d) })); };

    // ---------------- ทำชุดจากชิ้นส่วนมอน
    const recipe = n => CRAFT[n].from.map(m => ({ name: m, part: PARTS[m][1], need: RULE.NEED[MON.get(m).kind], no: MON.get(m).dungeon, kind: MON.get(m).kind })), craftCost = S => S.player.lv * RULE.CRAFT_GOLD;
    // รายการสูตรของทั้งเกม พร้อมของที่มีและที่ขาด
    function recipes(S) { const w = view(S), gold = craftCost(S); return Object.keys(CRAFT).sort((a, b) => craftNo(a) - craftNo(b)).map(n => { const need = recipe(n).map(q => Object.assign(q, { have: w.parts[q.name] || 0 })); return { set: n, no: craftNo(n), sin: DUN[craftNo(n) - 1].sin, place: DUN[craftNo(n) - 1].name, need, gold, ok: S.gold >= gold && need.every(q => q.have >= q.need), slots: CRAFTED.map(s => ({ slot: s, name: CRAFT[n].names[s], have: owns(w, s, n) })) }; }); }
    // type = สายเกราะของเสื้อกับกางเกง (ไม่ใส่ = สายของอาวุธที่ถือ)  ได้อีพิคเลเวลเท่าผู้เล่น สุ่มค่าด้วย makeItem ตัวเดียวกับของดรอป  ร้านเลือกประเภทแรงกว่าเพราะมีโอกาสเป็นตำนาน
    function craft(S, set, slot, type) {
      if (typeof set !== 'string' || !has(CRAFT, set)) return err('recipe', 'ไม่มีสูตรนี้'); if (!CRAFTED.includes(slot)) return err('slot', 'ทำได้เฉพาะหมวก เสื้อ และกางเกง'); const th = SLOT_OF[slot], line = slot === 'helmet' ? null : type === undefined || type === null ? D.armourLine[S.player.weapon] : type; if (!sys.typesFor(th).includes(line) || slot === 'helmet' && type) return err('type', slot === 'helmet' ? 'หมวกไม่มีสายเกราะ' : 'ไม่รู้จักสายเกราะนี้');
      const w = view(S), need = recipe(set), gold = craftCost(S), miss = need.filter(q => (w.parts[q.name] || 0) < q.need).map(q => q.part + ' ' + (q.need - (w.parts[q.name] || 0))); if (S.gold < gold) miss.push('ทอง ' + num(gold - S.gold)); if (miss.length) return err('poor', 'ขาด ' + miss.join(', '), { missing: miss });
      const o = own(S); S.gold -= gold; for (const q of need) { o.parts[q.name] -= q.need; if (!o.parts[q.name]) delete o.parts[q.name]; } const it = sys.makeItem(sys.rngOf(S), { slot: th, type: line, lv: S.player.lv, rar: 2, greater: S.maxDiff >= C.GREATER_FROM }); it.name = CRAFT[set].names[slot]; it.d = craftNo(set); sys.put(S, it); o.done.craft++; const news = collect(S, [it]); return { ok: true, item: it, gold, news: news.concat(unlock(S)) };
    }

    // ---------------- สลับหน้าตาและย้อมสี
    const same = (a, b) => JSON.stringify(a || null) === JSON.stringify(b || null), merge = (now, ch, slot) => { const p = Object.assign({}, now); if ('set' in ch && ch.set !== p.set) delete p.tint; for (const k of ['set', 'tint', 'hide']) if (k in ch) p[k] = ch[k]; if ('dye' in ch) { const d = ch.dye; p.dye = !d ? null : typeof d === 'string' ? d : Object.assign({}, now && now.dye, d); } return tidy(p, slot); };
    // draft = { ช่อง: { set, dye: { metal, trim, cloth } หรือชื่อสีเดียว, hide } }  ใส่เฉพาะที่เปลี่ยน  null = กลับแบบเดิม (ฟรี)   ทองคิดเฉพาะช่องที่ได้หน้าตาหรือสีใหม่
    function check(S, draft) {
      if (!isObj(draft)) return err('draft', 'ยังไม่ได้เลือกอะไร'); const w = view(S), next = Object.assign({}, w.worn); let gold = 0;
      for (const s of Object.keys(draft)) {
        if (!SLOTS.includes(s)) return err('slot', 'ไม่มีช่องนี้'); const ch = draft[s] === null ? { set: null, dye: null, hide: false } : draft[s]; if (!isObj(ch)) return err('draft', 'รูปแบบไม่ถูกต้อง');
        if (ch.set) { if (!known(s, ch.set)) return err('look', NAME[s] + 'ไม่มีหน้าตานี้'); if (!owns(w, s, ch.set)) return err('locked', 'ยังไม่ปลดล็อก ' + ch.set.replace(/^[^/]+\//, '')); } else if (ch.set !== undefined && ch.set !== null) return err('look', 'รูปแบบไม่ถูกต้อง');
        if (ch.dye) { const D1 = typeof ch.dye === 'string' ? { metal: ch.dye } : ch.dye; if (!isObj(D1)) return err('dye', 'รูปแบบไม่ถูกต้อง'); for (const c in D1) { if (!CH.includes(c)) return err('dye', 'ย้อมได้แค่โลหะ ขอบ และผ้า'); if (D1[c] === null) continue; if (!isDye(D1[c])) return err('dye', 'ไม่รู้จักสีนี้'); if (!w.dyes[D1[c]]) return err('locked', 'ยังไม่ปลดล็อกสี' + D1[c]); } } const base = 'set' in ch ? ch.set : (w.worn[s] || {}).set; if (ch.tint && !(Number.isInteger(ch.tint) && ch.tint > 0 && base && ch.tint <= (SETS[base].tints || []).length)) return err('tint', 'ชุดนี้ไม่มีสีนี้'); if (ch.hide && s !== 'helmet') return err('hide', 'ซ่อนได้เฉพาะหมวก'); if (ch.hide !== undefined && typeof ch.hide !== 'boolean') return err('hide', 'รูปแบบไม่ถูกต้อง');
        const a = w.worn[s] || {}, b = merge(a, ch, s) || {}; if (b.set && b.set !== a.set) gold += S.player.lv * RULE.LOOK_GOLD; if (b.dye && !same(b.dye, a.dye) && CH.some(c => b.dye[c] && b.dye[c] !== (a.dye || {})[c])) gold += S.player.lv * RULE.DYE_GOLD; if (Object.keys(b).length) next[s] = b; else delete next[s];
      }
      return { ok: true, gold, worn: next, changed: !SLOTS.every(s => same(next[s], w.worn[s])) };
    }
    function apply(S, draft) { const r = check(S, draft); if (!r.ok) return r; if (S.gold < r.gold) return err('poor', 'ขาด ทอง ' + num(r.gold - S.gold), { missing: ['ทอง ' + num(r.gold - S.gold)] }); if (r.changed) { const w = own(S); S.gold -= r.gold; w.worn = JSON.parse(JSON.stringify(r.worn)); } return r; }
    const setLook = (S, slot, set) => apply(S, { [slot]: { set: set || null } }), setDye = (S, slot, dye) => apply(S, { [slot]: { dye: dye || null } }), hideHat = (S, on) => apply(S, { helmet: { hide: !!on } }), reset = (S, slot) => apply(S, slot ? { [slot]: null } : Object.fromEntries(SLOTS.map(s => [s, null])));
    // หน้าตาที่จะเห็น ถ้าใช้ draft นี้ (ยังไม่จ่าย ยังไม่บันทึก)  ส่งต่อให้ AldriaGear.wear ได้เลย
    const preview = (S, draft) => { const r = check(S, draft || {}); return G.from(Object.assign({}, S, { wardrobe: { worn: r.ok ? r.worn : view(S).worn } })); };

    return { RULE, PARTS, SLOTS, NAME, CH, CH_TH, open, view, collect, onLoot, onKill, onClear, onPit, onSkill, looks, progress, dyes, costumes, goal, recipes, recipe, craftCost, craft, check, apply, setLook, setDye, hideHat, reset, preview, owns: (S, slot, set) => owns(view(S), slot, set) };
  }
  root.AldriaWardrobe = { create, RULE, PARTS, COSTUME }; if (typeof module !== 'undefined' && module.exports) module.exports = root.AldriaWardrobe;
})(typeof window !== 'undefined' ? window : globalThis);
