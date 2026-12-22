/* ระบบไอเท็มและคราฟต์ของ Aldria: ดรอป สร้างไอเท็ม โรงตีเหล็ก ใส่ของ เทียบของ เซฟ
 * ใช้ได้ทั้งในเบราว์เซอร์ (window.AldriaItems) และ Node (require) ไม่แตะ DOM
 *   const sys = AldriaItems.create(data, config, engine)    engine ใส่เมื่อจะใช้ stats / compare
 *   const S = sys.newGame('seed', { weapon: 'ดาบ', lv: 1 }) S เป็น JSON ล้วน
 * ทุกคำสั่งที่แก้ S คืน { ok: true, ... } หรือ { ok: false, code, msg } ถ้าไม่สำเร็จ S ไม่เปลี่ยนเลย
 */
(function (root) {
  'use strict';

  const W = 'อาวุธ', H = 'หมวก', T = 'เสื้อ', B = 'กางเกง (รวมรองเท้า)', A = 'เครื่องประดับ', O = 'มือรอง: โล่';
  const SLOTS = [W, H, T, B, A, O];
  const KINDS = ['normal', 'elite', 'miniboss', 'boss'];

  function create(D, C, engine) {
    const AFF = new Map(D.affixes.map(a => [a.key, a]));
    const PWR = new Map(D.powers.map(p => [p.name, p]));
    const SET = new Map(D.sets.map(s => [s.name, s]));
    const SET_BY_SIN = new Map(D.sets.map(s => [s.sin, s]));
    const CASTER = new Set(D.caster);
    const LINES = Object.keys(D.armour), TYPES = Object.keys(D.tempo);
    const EPIC = 2, LEGEND = 3, SETPIECE = 4;
    const SET_SLOTS = [W, H, A];                 // ลำดับเดียวกับ set.pieces

    const err = (code, msg, more) => Object.assign({ ok: false, code, msg }, more);
    const int = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
    const tierAt = L => C.TIER_LEVELS.filter(x => L >= x).length;
    const bandAt = L => C.BANDS.find(b => L <= b.to);
    const usesShield = w => D.shieldWeapons.includes(w);
    const full = (key, L) => { const a = AFF.get(key); return a.lv1 + (a.lv99 - a.lv1) * (L - 1) / 98; };
    const affixPool = (slot, type) => D.affixes.filter(a => a.slots.includes(slot) &&
      (a.only == null || a.only === (CASTER.has(type) ? 'อาวุธร่าย' : 'อาวุธกายภาพ')));
    const powerPool = slot => D.powers.filter(p => p.slots.includes(slot) && !p.lord);      // พลังของเจ้าถิ่น (design/world) ได้จากเจ้าถิ่นเท่านั้น
    const typesFor = slot => (slot === W ? TYPES : (slot === H || slot === O) ? [null] : LINES);

    // ------------------------------------------------------------ สุ่มด้วย seed (mulberry32 สถานะเก็บใน S.rng)
    function hashSeed(seed) {
      let h = 2166136261;
      for (const ch of String(seed)) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
      return h >>> 0;
    }
    const rngOf = S => () => {
      S.rng = (S.rng + 0x6D2B79F5) >>> 0;
      let t = S.rng;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const pick = (r, list) => list[Math.floor(r() * list.length)];
    const countOf = (r, x) => Math.floor(x) + (r() < x % 1 ? 1 : 0);
    function pickWeighted(r, weights) {
      let x = r() * weights.reduce((a, b) => a + b, 0);
      for (let i = 0; i < weights.length; i++) { x -= weights[i]; if (x < 0) return i; }
      return weights.findLastIndex(w => w > 0);
    }

    // ------------------------------------------------------------ สร้างไอเท็ม
    function rollAffix(r, slot, type, taken, greater) {
      const a = pick(r, affixPool(slot, type).filter(x => !taken.includes(x.key)));
      const out = { k: a.key, q: Math.round((C.ROLL_MIN + r() * (1 - C.ROLL_MIN)) * 100) / 100 };
      if (greater && r() < C.GREATER_CHANCE) { out.q = C.GREATER_ROLL; out.g = 1; }
      if (a.key === 'res') out.el = pick(r, D.elements);
      return out;
    }

    const armourSet = (line, L) => D.armour[line].filter(s => s.lv <= L).pop();
    // หมวกของแต่ละดัน (ดัน 1–7) หน้าตาอยู่ใน game/hats  ชื่อที่มี 2 ใบในข้อมูลอยู่ได้ 2 ดัน  เพิ่มหมวกใหม่ต้องใส่ที่นี่ด้วย ไม่งั้นไม่ดรอป
    const HATS = [
      'หมวกฟาง|หมวกฟางแว่นกันแดด|หมวกฟางปีกกว้างผูกริบบิ้น|งอบสายลม|หมวกหุ่นไล่กาเจ้าทุ่ง|บีนนี่หูแมว|บีนนี่หูหมี|หมวกไหมพรมกะลาสี|หมวกลูกเจี๊ยบ|หมวกเป็ด|หมวกแกะขนฟู|หมวกขนแกะปิดหู|ฮู้ดเขาแกะ|หมวกกระต่าย|ฮู้ดกระต่ายหูตก|ฮู้ดแมวดำ|ฮู้ดแมวขาว|ฮู้ดแมวสามสี|แมวดำหลับบนหัว|หมวกอีกา|หมวกฟักทอง|หมวกสตรอว์เบอร์รี|เบเร่ต์สตรอว์เบอร์รี|หมวกไข่ดาว|ฮู้ดไข่ดาว|ฮู้ดกล่องนมสตรอว์เบอร์รี|ฮู้ดกล่องนมชาเขียว|ฮู้ดกล่องนมเมลอน|ฮู้ดกล่องนมเผือก|ฮู้ดกล่องนมองุ่น|หมวกบักเก็ตลายดอก|ที่ปิดหูปุยนุ่ม|มงกุฎดอกไม้|หมวกเหล็ก|หมวกเต็นท์สนาม|หมวกนอน|หมวกนอนไฟฉายคาดหัว|หมวกหม้อสนาม|หมวกมุ้งกันยุง|กองไฟจิ๋วบนหัว|หมวกใบพัด|รังนกกับลูกนก|ต้นอ่อนงอกบนหัว',
      'ฮู้ดเรนเจอร์|ฮู้ดใบไม้นักธนู|หมวกเห็ด|ฮู้ดเห็ดน้อย|หมวกเห็ดพิทักษ์ค่าย|ฮู้ดเห็ดม่วงรากดำ|หมวกกบ|หมวกแพนด้า|ฮู้ดหมีน้อย|หัวหมีหัวหน้าเผ่า|หมวกพยัคฆ์|หมวกกวาง|บีนนี่เขากวาง|หมวกหมาป่า|ฮู้ดหัวหมาป่า|ฮู้ดหนังพรานขนนก|หมวกทหารพรานปีกพับ|ฮู้ดพุ่มไม้|ที่คาดผมเถาวัลย์|หมวกตอไม้|หมวกลูกสน|หมวกเชฟ|หม้อต้มซุปเป็นหมวก|หมวกพุดดิ้งคาราเมล|ฮู้ดพุดดิ้งคาราเมล|ฮู้ดกล้วยช็อกโกแลต|โหลหิ่งห้อย|สไลม์บนหัว|นกฮูกน้อยบนหัว|ฮู้ดตั๊กแตน|หมวกกาสะ|ผ้าคาดหัวนักพรต|ผ้าโพกหัวนักสู้|หูฟังไม้ใบไม้|ฮู้ดเขียวป่ารากดำ|ฮู้ดกิ่งไม้ตาเดียว|หมวกปีกกว้างเถารากดำ|มงกุฎราชาพงไพร|หมวกรากเจ้าตะกละ|เขารากจ้าวแพะ|หมวกหัวมังกรรากดำ',
      'หมวกนักสำรวจ|หมวกปีกกว้างมือปืน|หมวกคาวบอยราตรี|หมวกนักล่าค่าหัว|หมวกแก๊ปโคมเล็ก|หมวกเหมืองไฟฉายร้าว|หมวกกัปตันโคมทองเหลือง|หมวกแก๊ปกัปตันด่าน|หมวกตะเกียงผู้บุกเบิก|หมวกตะเกียงนักสำรวจ|หมวกเทียนละลาย|หมวกปีกแสงเทียน|หมวกกรวยจราจร|ที่คาดผมกระบองเพชร|หมวกนักบินหนัง|หมวกหนังแว่นทองเหลือง|หมวกนิวส์บอยดำ|หมวกแก๊ปกลับหลังลายเขี้ยว|หมวกทรงสูงจอมโจรสุภาพบุรุษ|ผ้าคาดหัวเหล็กสลักเขี้ยว|ฮู้ดไดโนชมพู|ฮู้ดไดโนดำ|หมวกอัศวินพู่แดง|หมวกเหล็กยามประตู|หมวกปราการ|หมวกเกราะเขาทอง|หมวกเขาเหล็กนักรบเหนือ|หมวกเกราะหงอนแดง|หมวกครีบใบมีด|หมวกครีบใบมีด (ถอดหน้ากาก)|หมวกเกราะโกเลมทอง|หมวกกะโหลกแมมมอธ',
      'หูจิ้งจอกกับปิ่นกระดิ่ง|ที่คาดผมหูจิ้งจอก|หมวกจิ้งจอก|หมวกจิ้งจอกเงา|หน้ากากจิ้งจอกเอียงข้าง|หมวกซูชิแซลมอน|ฮู้ดกุ้งเทมปุระ|ฮู้ดฉลาม|ฮู้ดฉลามใส่แว่นดำน้ำ|หมวกแมงกะพรุนกันแดด|หมวกกัปตันเป็ดเหลือง|หมวกปูเสฉวนเตียงผ้าใบ|หมวกเพนกวิน|หมวกเพนกวินแว่นดำ|แว่นดำน้ำท่อหายใจเป็ด|หมวกใบบัวหยดน้ำ|หมวกกระทง|หมวกกระทงทอง|หมวกกระทงเงิน|ผ้าคาดหัวนินจา|ผ้าคาดหัวจันทร์เสี้ยว|ผ้าคาดหัวจ้าวเงา|ผ้าคลุมหัวนินจาดำ|เบเร่ต์หน่วยพรานเงา|ผ้าคลุมหัวดวงไฟ|ฮู้ดแหลมคนเลี้ยงภูต|โบว์ใหญ่|หมวกกะลาสี|หมวกแอกโซลอเติล|หมวกกัปตันโจรสลัด|หมวกกัปตันผีปลาหมึก|เมฆฝนจิ๋ว|หนวดผีเสื้อราตรี|เขายูนิคอร์นสายรุ้ง|หมวกขนนกนักกวี|หมวกเกราะจันทร์เสี้ยว|หมวกเกราะไฮดราสามหัว',
      'หมวกนักเวท|หมวกพ่อมด|หนังสือเวทครอบหัว|หมวกแซนต้าแดง|หมวกแซนต้าดาวเงิน|บีนนี่แซนต้าแว่นหิมะ|หมวกแซนต้ากำมะหยี่ทอง|หมวกนักบินแซนต้า|หมวกแซนตี้ฮอลลี่|หมวกแซนตี้หูกระต่าย|หมวกแซนตี้ลายลูกกวาด|ฮู้ดกวางเรนเดียร์|เบเรต์แซนตี้ดาวทอง|หมวกแซนต้าเขี้ยวอสูร|หมวกแซนต้าตะปูสนิม|หมวกทรงสูงนักเชิดหุ่น|หมวกทรงสูงจ้าวโรงหุ่น|หมวกทรงสูงคนเชิดหุ่น|ฮู้ดนักเชิดหุ่นเงา|หมวกสามเหลี่ยมวาทยกร|หมวกปาร์ตี้ลายจุด|มงกุฎกระดาษวันเกิด|หมวกทรงสูงจิ๋ว|ฮู้ดนักฆ่า|ฮู้ดนักฆ่าเงา|หมวกยมทูต|ฮู้ดยมทูต|ฮู้ดยมทูตกะโหลกแพะ|หน้ากากกะโหลกแพะ|ฮู้ดมงกุฎกะโหลกเงิน|มงกุฎนางพญาแมงมุม|หมวกเกราะหูหมาป่า|มงกุฎวงโคจร',
      'หมวกโอนิ|เขาปีศาจน้อย|หมวกหัวมังกร|มงกุฎเขามังกร|หมวกปลายเปลว|ฮู้ดมงกุฎเปลวทอง|มงกุฎเขาไฟผี|ผ้าคาดหัวเพลิงแดง|หมวกเขาวิญญาณ|หมวกเขาจันทร์เลือด|หมวกเกราะเขาโลหิต|หมวกเกราะเขาดำ|หมวกเกราะเขาแพะดำ|หมวกเขาอัศวินถ่านคุ|หมวกพ่อมดเขานรก|หมวกหมาป่าออบซิเดียน|หัวหมาป่าจันทร์เลือด|มงกุฎเหล็กดำนักรบ|มงกุฎกางเขนเขาอสูร|มงกุฎเขาอสูร|มงกุฎขนนกไฟ|มงกุฎจ้าวพายุ|เขาม้าฝันร้าย|เขาจอมมาร|เขาจ้าวแพะปีศาจ|มงกุฎดอกไม้จอมมาร|หมวกมังกร|หมวกเขาเบอร์เซิร์กเกอร์|เขาแครมปัส|ฮู้ดหัวหมาป่า',
      'หมวกแห่งแสง|หมวกนักบวช|หมวกไมเตอร์|หมวกปีกพาลาดิน|หมวกเกราะปีกเงิน|หมวกพ่อมดจันทรา|หมวกแม่มดจันทร์เต็มดวง|หมวกผลึกน้ำแข็ง|มงกุฎน้ำแข็ง|มงกุฎราชินีหิมะ|ฮู้ดเขาน้ำแข็ง|หมวกหัวมังกรเหมันต์|หมวกขนสัตว์ผลึกน้ำแข็ง|หมวกขนหมาป่าหิมะ|ฮู้ดหัวหมาป่าขาว|ฮู้ดเสือดาวหิมะ|รัดเกล้าดารา|มงกุฎดาวผ้าคลุมขาว|ผ้าคลุมหัวพราวดาว|หมวกเศษดาวปิดตา|หมวกเศษดาว (เปิดหน้ากาก)|หมวกหนังหมาป่าดาวดับ|หมวกหมาป่าดาวหาง|หมวกขนนกดาราจักร|หมวกวาฬดารา|มงกุฎจันทร์เสี้ยว|รัศมีจันทร์เสี้ยว|ฮู้ดพรานจันทร์|ฮู้ดจันทรคราส|ฮู้ดคราส|มงกุฎรัศมีตะวัน|มงกุฎเงินเส้นบาง|มงกุฎคริสตัลลอย|มงกุฎปริซึม|รัดเกล้าปริซึม|ผ้าคลุมแก้วรุ้ง|มงกุฎเนตรสุญญากาศ|ฮู้ดวงแหวนสุญญากาศ|หน้ากากเนตรสุญญากาศ|มงกุฎราชามิติมืด|หมวกนักเวท|มงกุฎวงโคจร'
    ].map(s => s.split('|'));
    const dungeonAt = L => D.dungeons.find(d => L <= d.lv[1]).no;
    // d = เลขดัน  สุ่ม r ครั้งเดียวเสมอ ตัวเลขของไอเท็มจาก seed เดิมจึงไม่เปลี่ยน
    function nameFor(r, slot, type, L, set, d) {
      if (set) {
        const n = SET.get(set).pieces[SET_SLOTS.indexOf(slot)];
        return slot === W ? n.replace(/^อาวุธ/, type) : n;
      }
      if (slot === T || slot === B || slot === A) return armourSet(type, L)[slot].name;
      if (slot === H) return pick(r, HATS[d - 1]);
      if (slot === W) { const [lo, hi] = D.dungeons.find(x => x.no === d).lv; return pick(r, D.weaponNames[type].filter(x => x[0] >= lo && x[0] <= hi))[1]; }
      return pick(r, D.shieldNames.filter(x => x[0] <= L).slice(-C.NAME_CHOICES))[1];
    }

    // o: { slot, type, lv, rar, set?, greater?, d? } type = ประเภทอาวุธหรือสายเกราะ (หมวกและโล่เป็น null)
    // d = เลขดันที่ดรอป เก็บใน it.d ใช้เลือกหน้าตา  ของที่ไม่ได้มาจากดัน (ร้าน หลอม ตรา) ไม่ส่งมา ใช้ดันตามเลเวลแทน
    function makeItem(r, o) {
      const d = o.d || dungeonAt(o.lv), it = { slot: o.slot, type: o.type || null, name: '', lv: o.lv, rar: o.rar, d, aff: [], pow: null, set: o.set || null, plus: 0 };
      it.name = nameFor(r, o.slot, o.type, o.lv, o.set, d);
      for (let i = 0; i < C.AFFIX_COUNT[o.rar]; i++) it.aff.push(rollAffix(r, o.slot, o.type, it.aff.map(a => a.k), o.greater));
      if (o.rar === LEGEND) it.pow = [pick(r, powerPool(o.slot)).name, tierAt(o.lv)];
      return it;
    }

    // สุ่มประเภท: ส่วนหนึ่งเป็นของที่ผู้เล่นใช้อยู่ ที่เหลือสุ่มจากประเภทอื่น
    function rollType(r, slot, held) {
      const all = typesFor(slot), mine = slot === W ? held : D.armourLine[held];
      if (all.length === 1) return null;
      return r() < C.HELD_TYPE_SHARE ? mine : pick(r, all.filter(t => t !== mine));
    }
    function rollGear(r, o) {
      const slot = pick(r, SLOTS.filter(s => s !== O || usesShield(o.held)));
      return makeItem(r, Object.assign({ slot, type: rollType(r, slot, o.held) }, o));
    }

    // ค่าของค่าสุ่ม 1 ค่า และคุณภาพเทียบค่าเต็มของเลเวลไอเท็ม
    const quality = a => a.q * (1 + C.PLUS_AFFIX * (a.b || 0));
    const affixValue = (it, a) => full(a.k, it.lv) * quality(a);
    const itemQuality = it => (it.aff.length ? it.aff.reduce((s, a) => s + quality(a), 0) / it.aff.length : null);

    // ค่าพื้นฐานรวมตีบวก
    function baseStats(it) {
      const L = it.lv, k = 1 + C.PLUS_BASE * it.plus;
      let b;
      if (it.slot === W) b = { [CASTER.has(it.type) ? 'matk' : 'atk']: D.power[L - 1] / (1 + 0.05 * Math.floor(L / 10)) * D.tempo[it.type] };
      else if (it.slot === H) b = { def: 2 + L / 6, mdef: 1 + L / 8 };
      else if (it.slot === O) b = { def: 4 + L / 4, block: 10 };
      else b = armourSet(it.type, L)[it.slot].stats;
      const out = {};
      for (const s in b) out[s] = b[s] * k;
      return out;
    }

    // ตรวจไอเท็ม 1 ชิ้น คืนรายการปัญหา (ใช้ตอนโหลดเซฟและในเทสต์)
    function checkItem(it) {
      const bad = [];
      if (!it || typeof it !== 'object') return ['ไม่ใช่ไอเท็ม'];
      if (!SLOTS.includes(it.slot)) return ['ช่องไม่ถูกต้อง'];
      if (!typesFor(it.slot).includes(it.type)) return ['ประเภทไม่ตรงช่อง'];
      if (!int(it.lv, 1, 99) || !int(it.rar, 0, 4) || !Array.isArray(it.aff)) return ['เลเวล ความหายาก หรือค่าสุ่มผิดรูปแบบ'];
      if (typeof it.name !== 'string') bad.push('ไม่มีชื่อ');
      if (!int(it.plus, 0, C.MAX_PLUS[it.rar])) bad.push('ตีบวกเกินขั้น');
      if (it.aff.length > C.AFFIX_COUNT[it.rar]) bad.push('ค่าสุ่มเกินจำนวน');
      const pool = affixPool(it.slot, it.type).map(a => a.key);
      const lineOk = a => a && pool.includes(a.k) && (a.g ? a.q === C.GREATER_ROLL : a.q >= C.ROLL_MIN && a.q <= 1) &&
        (a.k !== 'res' || D.elements.includes(a.el));
      if (!it.aff.every(lineOk)) return bad.concat('ค่าสุ่มผิดช่องหรือเกินช่วง');
      if (new Set(it.aff.map(a => a.k)).size !== it.aff.length) bad.push('ค่าสุ่มซ้ำ');
      if (it.aff.some(a => a.b != null && !int(a.b, 1, 2)) ||
        it.aff.reduce((s, a) => s + (a.b || 0), 0) > C.PLUS_AFFIX_AT.filter(p => it.plus >= p).length) bad.push('ค่าที่เพิ่มจากตีบวกเกินจำนวน');
      if ((it.rar === LEGEND) !== Boolean(it.pow)) bad.push('ตำนานต้องมีพลัง 1 อัน และระดับอื่นต้องไม่มี');
      if (it.pow && !(PWR.has(it.pow[0]) && PWR.get(it.pow[0]).slots.includes(it.slot) && int(it.pow[1], 0, tierAt(it.lv)))) bad.push('พลังตำนานผิดช่องหรือผิดขั้น');
      if ((it.rar === SETPIECE) !== Boolean(it.set) || (it.set && !(SET.has(it.set) && SET_SLOTS.includes(it.slot)))) bad.push('ชิ้นส่วนเซ็ตไม่ถูกต้อง');
      if (it.rr && !(int(it.rr.i, 0, it.aff.length - 1) && int(it.rr.n, 1, 1e9))) bad.push('ข้อมูลเปลี่ยนค่าไม่ถูกต้อง');
      if (it.offer && !(it.rr && Array.isArray(it.offer) && it.offer.length && it.offer.every(lineOk))) bad.push('ค่าที่เสนอไม่ถูกต้อง');
      return bad;
    }

    // ------------------------------------------------------------ เกม 1 เซฟ
    function newGame(seed, player) {
      const S = { v: 1, rng: hashSeed(seed == null ? 'aldria' : seed), nextId: 1, gold: 0, mats: {}, tokens: {}, codex: {},
        bag: [], equip: {}, auto: 0, maxDiff: 0, player: { lv: 1, weapon: 'ดาบ' } };
      for (const m in C.MATS) S.mats[m] = 0;
      for (const s of D.sets) S.tokens[s.sin] = 0;
      for (const s of SLOTS) S.equip[s] = null;
      if (player) setPlayer(S, player);
      return S;
    }
    function setPlayer(S, p) {
      if (p.weapon != null && !TYPES.includes(p.weapon)) return err('type', 'ไม่รู้จักประเภทอาวุธ');
      if (p.lv != null && !int(p.lv, 1, 99)) return err('level', 'เลเวลต้องเป็น 1–99');
      if (p.weapon != null) S.player.weapon = p.weapon;
      if (p.lv != null) S.player.lv = p.lv;
      return { ok: true };
    }
    const put = (S, it) => { it.id = S.nextId++; S.bag.push(it); return it; };
    const save = S => JSON.stringify(S);
    function load(text) {
      let S;
      try { S = JSON.parse(text); } catch (e) { throw new Error('เซฟไม่ใช่ JSON'); }
      if (!S || S.v !== 1) throw new Error('เซฟคนละเวอร์ชัน');
      const count = x => Number.isFinite(x) && x >= 0;
      const bad = m => { throw new Error('เซฟเสียหาย: ' + m); };
      const obj = x => x && typeof x === 'object' && !Array.isArray(x);
      if (!Array.isArray(S.bag) || ![S.equip, S.mats, S.tokens, S.codex, S.player].every(obj)) bad('ข้อมูลไม่ครบ');
      if (!int(S.rng, 0, 4294967295) || !count(S.gold) || !int(S.nextId, 1, Number.MAX_SAFE_INTEGER) || !int(S.auto, 0, 4) ||
        !int(S.maxDiff, 0, C.DIFFICULTY.length - 1)) bad('ตัวเลขหลัก');
      if (!Object.keys(C.MATS).every(m => count(S.mats[m])) || !D.sets.every(s => count(S.tokens[s.sin]))) bad('วัสดุหรือตราบอส');
      if (!TYPES.includes(S.player.weapon) || !int(S.player.lv, 1, 99)) bad('ผู้เล่น');
      if (!Object.entries(S.codex).every(([n, t]) => PWR.has(n) && int(t, 0, 2))) bad('สมุดพลัง');
      if (Object.keys(S.equip).some(s => !SLOTS.includes(s))) bad('ช่องใส่ของ');
      const ids = new Set();
      const see = it => {
        const p = checkItem(it);
        if (p.length) bad(p[0]);
        if (!int(it.id, 1, S.nextId - 1) || ids.has(it.id)) bad('รหัสไอเท็มซ้ำ');
        ids.add(it.id);
      };
      S.bag.forEach(see);
      for (const s of SLOTS) { S.equip[s] = S.equip[s] || null; if (S.equip[s]) { see(S.equip[s]); if (S.equip[s].slot !== s) bad('ใส่ของผิดช่อง'); } }
      return S;
    }

    // ------------------------------------------------------------ ดรอป
    const sinOfLevel = L => D.dungeons.find(d => L <= d.lv[1]).sin;
    const diffIndex = d => (d == null ? 0 : typeof d === 'number' ? d : C.DIFFICULTY.indexOf(d));

    // mon: { kind, level, difficulty, sin } คืน { items, gold, tokens } ไม่แก้กระเป๋า
    // sin คือบาปของดัน ใช้หาว่าบอสตัวไหน (ถ้าไม่ส่ง เดาจากเลเวล ซึ่งใช้ไม่ได้ที่ทรมานเพราะทุกดันเลเวล 99)
    function rollDrop(S, mon) {
      const diff = diffIndex(mon.difficulty), L = mon.level;
      if (!KINDS.includes(mon.kind) || !int(L, 1, 99) || !int(diff, 0, C.DIFFICULTY.length - 1) || (mon.sin && !SET_BY_SIN.has(mon.sin)))
        throw new Error('มอนไม่ถูกต้อง: ' + JSON.stringify(mon));
      const r = rngOf(S), band = bandAt(L), greater = diff >= C.GREATER_FROM, held = S.player.weapon, d = mon.sin ? D.dungeons.find(x => x.sin === mon.sin).no : dungeonAt(L);      // d ส่งต่อให้ makeItem
      const out = { items: [], gold: 0, tokens: {} };
      const add = (n, rar) => { for (let i = countOf(r, n * C.DROP_MULT); i > 0; i--) out.items.push(rollGear(r, { lv: L, rar: rar(), greater, held, d })); };
      out.gold = countOf(r, band.gold * C.GOLD_BY_KIND[mon.kind] * (1 - C.GOLD_SPREAD + 2 * C.GOLD_SPREAD * r()));
      if (mon.kind === 'normal') add(C.NORMAL_DROP * C.DROP_BY_DIFFICULTY[diff], () => pickWeighted(r, band.rarity));
      else if (mon.kind === 'elite') add(C.ELITE_DROP, () => pickWeighted(r, band.rarity));
      else if (mon.kind === 'miniboss') add(1, () => pickWeighted(r, band.rarity.map((x, i) => (i < C.MINIBOSS_MIN_RARITY ? 0 : x))));
      else {
        const set = SET_BY_SIN.get(mon.sin || sinOfLevel(L));
        add(1, () => (r() < C.BOSS_LEGENDARY ? LEGEND : EPIC));
        const piece = (chance, slot) => {
          for (let i = countOf(r, chance * C.DROP_MULT); i > 0; i--) {
            const s = slot();
            out.items.push(makeItem(r, { slot: s, type: rollType(r, s, held), lv: L, rar: SETPIECE, set: set.name, greater, d }));
          }
        };
        piece(C.BOSS_SET_HAT_OR_ACC, () => pick(r, [H, A]));
        piece(C.BOSS_SET_WEAPON, () => W);
        out.tokens[set.sin] = C.TOKENS_BY_DIFFICULTY[diff];
      }
      return out;
    }

    // เก็บของเข้ากระเป๋า ย่อยอัตโนมัติถ้าตั้งไว้
    function collect(S, loot) {
      const kept = [], salvaged = [], gain = {};
      S.gold += loot.gold;
      for (const s in loot.tokens) S.tokens[s] += loot.tokens[s];
      for (const it of loot.items) {
        if (it.rar < S.auto) { salvaged.push(it); addGain(gain, scrap(S, it)); } else kept.push(put(S, it));
      }
      return { ok: true, items: kept, salvaged, gain, gold: loot.gold, tokens: loot.tokens };
    }

    // ฆ่ามอน n ตัว: สุ่มดรอปแล้วเก็บ คืนผลรวม (mon เป็นฟังก์ชันได้ ถ้าแต่ละตัวไม่เหมือนกัน)
    function kill(S, mon, n) {
      const sum = { items: [], gold: 0, tokens: {} };
      for (let i = 0; i < (n == null ? 1 : n); i++) {
        const m = typeof mon === 'function' ? mon(i) : mon, d = rollDrop(S, m);
        S.maxDiff = Math.max(S.maxDiff, diffIndex(m.difficulty));
        sum.gold += d.gold;
        for (const it of d.items) sum.items.push(it);
        addGain(sum.tokens, d.tokens);
      }
      return collect(S, sum);
    }

    // มอนของดัน: เลเวลตามความยาก (ยาก +3 สูงสุด 99, ทรมาน 99 ทุกดัน) มอนทั่วไปสุ่มเลเวลในช่วงของดัน
    function monsterOf(S, dungeonNo, kind, difficulty) {
      const diff = diffIndex(difficulty), dun = D.dungeons.find(d => d.no === dungeonNo);
      const lv = pick(rngOf(S), D.monsters.filter(m => m.dungeon === dungeonNo && m.kind === kind)).level;
      const L = lv[0] === lv[1] ? lv[0] : lv[0] + Math.floor(rngOf(S)() * (lv[1] - lv[0] + 1));
      return { kind, sin: dun.sin, difficulty: diff, level: diff >= 2 ? 99 : Math.min(99, L + (diff ? 3 : 0)) };
    }

    // ------------------------------------------------------------ ราคาและการจ่าย
    function addGain(sum, g) { for (const k in g) sum[k] = (sum[k] || 0) + g[k]; return sum; }
    // วัสดุแพงขึ้นตามจำนวนของดรอป เวลาตีบวกจึงเท่าเดิม
    const mats = c => { const out = {}; for (const m in c) out[m] = Math.ceil(c[m] * Math.max(1, C.DROP_MULT)); return out; };
    function missing(S, cost) {
      const out = [];
      for (const k in cost) {
        const have = k === 'gold' ? S.gold : k === 'token' ? S.tokens[cost.token.sin] : S.mats[k];
        const need = k === 'token' ? cost.token.n : cost[k];
        if (have < need) out.push((k === 'gold' ? 'ทอง' : k === 'token' ? 'ตรา' + cost.token.sin : C.MATS[k]) + ' ' + (need - have).toLocaleString('en-US'));
      }
      return out;
    }
    function pay(S, cost) {
      for (const k in cost) {
        if (k === 'gold') S.gold -= cost.gold;
        else if (k === 'token') S.tokens[cost.token.sin] -= cost.token.n;
        else S.mats[k] -= cost[k];
      }
    }
    const short = (S, cost) => { const m = missing(S, cost); return m.length ? err('poor', 'ขาด ' + m.join(', '), { missing: m }) : null; };

    const costs = {
      upgrade: it => (it.plus >= C.MAX_PLUS[it.rar] ? null : Object.assign(mats(C.UPGRADE[it.plus]), { gold: it.lv * C.UPGRADE_GOLD * (it.plus + 1) })),
      reroll: it => mats({ [C.REROLL.mat]: Math.min(C.REROLL.max, C.REROLL.first + C.REROLL.step * (it.rr ? it.rr.n : 0)) }),
      fuse: its => ({ gold: Math.min(...its.map(i => i.lv)) * C.FUSE_GOLD }),
      imprint: it => Object.assign(mats(C.IMPRINT), { gold: it.lv * C.IMPRINT_GOLD }),
      shop: () => mats(C.SHOP),
      exchange: (sin, slot) => ({ token: { sin, n: C.TOKEN_PRICE[slot] } }),
    };

    // ------------------------------------------------------------ โรงตีเหล็ก
    const worn = (S, id) => SLOTS.map(s => S.equip[s]).find(x => x && x.id === id) || null;
    const find = (S, id) => S.bag.find(x => x.id === id) || worn(S, id);
    const NONE = () => err('none', 'ไม่พบไอเท็มนี้');
    // ของที่จะหายไปจากคำสั่ง ต้องอยู่ในกระเป๋าและไม่ล็อก
    function consumable(S, id) {
      const it = find(S, id);
      if (!it) return NONE();
      if (worn(S, id)) return err('worn', it.name + ' ใส่อยู่ ถอดก่อน');
      if (it.lock) return err('locked', it.name + ' ล็อกอยู่');
      return null;
    }
    const removeIds = (S, ids) => { S.bag = S.bag.filter(x => !ids.includes(x.id)); };

    function scrap(S, it) {
      if (it.rar === SETPIECE) {
        const sin = SET.get(it.set).sin;
        S.tokens[sin] += C.SALVAGE_SET_TOKENS;
        return { [sin]: C.SALVAGE_SET_TOKENS };
      }
      addGain(S.mats, C.SALVAGE[it.rar]);
      if (it.pow) S.codex[it.pow[0]] = Math.max(it.pow[1], S.codex[it.pow[0]] == null ? 0 : S.codex[it.pow[0]]);
      return C.SALVAGE[it.rar];
    }
    function salvage(S, ids) {
      ids = [...new Set([].concat(ids))];
      if (!ids.length) return NONE();
      for (const id of ids) { const e = consumable(S, id); if (e) return e; }
      const gain = {};
      for (const it of S.bag.filter(x => ids.includes(x.id))) addGain(gain, scrap(S, it));
      removeIds(S, ids);
      return { ok: true, count: ids.length, gain };
    }
    // ย่อยทุกชิ้นในกระเป๋าที่ความหายากต่ำกว่า below (ข้ามของที่ล็อก)
    function salvageBelow(S, below) {
      const ids = S.bag.filter(x => x.rar < below && !x.lock).map(x => x.id);
      return ids.length ? salvage(S, ids) : err('empty', 'ไม่มีของที่ย่อยได้');
    }
    function setAuto(S, below) {
      if (!int(below, 0, 4)) return err('rarity', 'ระดับไม่ถูกต้อง');
      S.auto = below;
      return { ok: true };
    }
    function setLock(S, id, on) {
      const it = find(S, id);
      if (!it) return NONE();
      if (on) it.lock = true; else delete it.lock;
      return { ok: true, item: it };
    }

    // affix = ลำดับค่าสุ่มที่จะเพิ่ม 25% ต้องส่งเมื่อขึ้น +5 และ +10
    function upgrade(S, id, affix) {
      const it = find(S, id);
      if (!it) return NONE();
      const cost = costs.upgrade(it);
      if (!cost) return err('max', 'ตีบวกสูงสุดแล้ว');
      const boost = C.PLUS_AFFIX_AT.includes(it.plus + 1) && it.aff.length > 0;
      if (boost && !int(affix, 0, it.aff.length - 1)) return err('choose', 'เลือกค่าสุ่มที่จะเพิ่ม 25%');
      const e = short(S, cost);
      if (e) return e;
      pay(S, cost);
      it.plus++;
      if (boost) it.aff[affix].b = (it.aff[affix].b || 0) + 1;
      return { ok: true, item: it, cost };
    }

    // จ่ายแล้วได้ค่าให้เลือก เก็บไว้ใน it.offer จนกว่าจะเรียก rerollPick
    function reroll(S, id, i) {
      const it = find(S, id);
      if (!it) return NONE();
      if (it.offer) return err('pending', 'เลือกค่าที่เสนอไว้ก่อน');
      if (!int(i, 0, it.aff.length - 1)) return err('affix', 'ไม่มีค่าสุ่มให้เปลี่ยน');
      if (it.rr && it.rr.i !== i) return err('slot', 'เปลี่ยนได้เฉพาะค่าที่เลือกไว้ครั้งแรก');
      const cost = costs.reroll(it), e = short(S, cost);
      if (e) return e;
      pay(S, cost);
      const r = rngOf(S), taken = it.aff.filter((_, j) => j !== i).map(a => a.k), offer = [];
      for (let n = 0; n < C.REROLL.choices; n++) offer.push(rollAffix(r, it.slot, it.type, taken.concat(offer.map(a => a.k)), S.maxDiff >= C.GREATER_FROM));
      it.rr = { i, n: (it.rr ? it.rr.n : 0) + 1 };
      it.offer = offer;
      return { ok: true, item: it, offer, cost };
    }
    // choice = ลำดับในค่าที่เสนอ หรือ -1 เพื่อเก็บค่าเดิม ส่วนที่เพิ่มจากตีบวกติดกับช่องค่าสุ่ม ไม่หาย
    function rerollPick(S, id, choice) {
      const it = find(S, id);
      if (!it) return NONE();
      if (!it.offer) return err('offer', 'ยังไม่มีค่าที่เสนอ');
      if (!int(choice, -1, it.offer.length - 1)) return err('choose', 'เลือกค่าที่เสนอหรือเก็บค่าเดิม');
      if (choice >= 0) {
        const b = it.aff[it.rr.i].b;
        it.aff[it.rr.i] = Object.assign({}, it.offer[choice], b ? { b } : null);
      }
      delete it.offer;
      return { ok: true, item: it };
    }

    function fuse(S, ids) {
      ids = [...new Set(ids)];
      if (ids.length !== C.FUSE_COUNT) return err('count', 'เลือกไอเท็ม ' + C.FUSE_COUNT + ' ชิ้น');
      for (const id of ids) { const e = consumable(S, id); if (e) return e; }
      const its = ids.map(id => find(S, id)), a = its[0];
      if (!its.every(x => x.slot === a.slot && x.rar === a.rar)) return err('mix', 'ต้องเป็นช่องและระดับเดียวกัน');
      if (a.rar >= LEGEND) return err('top', 'ตำนานและชิ้นส่วนเซ็ตบอสหลอมต่อไม่ได้');
      const cost = costs.fuse(its), e = short(S, cost);
      if (e) return e;
      pay(S, cost);
      removeIds(S, ids);
      const mine = a.slot === W ? S.player.weapon : D.armourLine[S.player.weapon];
      const type = its.every(x => x.type === a.type) ? a.type : mine;
      const item = put(S, makeItem(rngOf(S), { slot: a.slot, type, lv: Math.min(...its.map(x => x.lv)), rar: a.rar + 1, greater: S.maxDiff >= C.GREATER_FROM }));
      return { ok: true, item, cost };
    }

    // พลังในสมุดที่สลักลงชิ้นนี้ได้ พร้อมขั้นที่จะได้
    const imprintable = (S, it) => (it.rar !== EPIC && it.rar !== LEGEND ? [] : powerPool(it.slot).filter(p => S.codex[p.name] != null)
      .map(p => ({ name: p.name, tier: Math.min(S.codex[p.name], tierAt(it.lv)) })));
    function imprint(S, id, power) {
      const it = find(S, id);
      if (!it) return NONE();
      if (it.rar !== EPIC && it.rar !== LEGEND) return err('rarity', 'สลักได้เฉพาะอีพิคและตำนาน');
      if (S.codex[power] == null) return err('codex', 'ยังไม่มีพลังนี้ในสมุด');
      const p = imprintable(S, it).find(x => x.name === power);
      if (!p) return err('slot', 'พลังนี้ใส่ช่องนี้ไม่ได้');
      if (it.pow && it.pow[0] === p.name && it.pow[1] >= p.tier) return err('same', 'ชิ้นนี้มีพลังนี้อยู่แล้ว');
      const cost = costs.imprint(it), e = short(S, cost);
      if (e) return e;
      pay(S, cost);
      it.rar = LEGEND;
      it.pow = [p.name, p.tier];
      return { ok: true, item: it, cost };
    }

    const typeError = (slot, type) => (typesFor(slot).includes(type == null ? null : type) ? null : err('type', 'เลือกประเภทให้ตรงช่อง'));
    function shop(S, slot, type) {
      if (!SLOTS.includes(slot)) return err('slot', 'ไม่มีช่องนี้');
      const cost = costs.shop(), e = typeError(slot, type) || short(S, cost);
      if (e) return e;
      pay(S, cost);
      const r = rngOf(S);
      const item = put(S, makeItem(r, { slot, type, lv: S.player.lv, rar: r() < C.SHOP_LEGENDARY ? LEGEND : EPIC, greater: S.maxDiff >= C.GREATER_FROM }));
      return { ok: true, item, cost };
    }
    // type: ประเภทอาวุธ หรือสายเกราะของเครื่องประดับ (หมวกไม่ต้องส่ง)
    function exchange(S, sin, slot, type) {
      const set = SET_BY_SIN.get(sin);
      if (!set || !SET_SLOTS.includes(slot)) return err('slot', 'เซ็ตบอสมีแค่อาวุธ หมวก และเครื่องประดับ');
      const cost = costs.exchange(sin, slot), e = typeError(slot, type) || short(S, cost);
      if (e) return e;
      pay(S, cost);
      const item = put(S, makeItem(rngOf(S), { slot, type, lv: S.player.lv, rar: SETPIECE, set: set.name, greater: S.maxDiff >= C.GREATER_FROM }));
      return { ok: true, item, cost };
    }

    // ------------------------------------------------------------ ใส่ของ
    // ช่องใส่ของหลังใส่ it ลงไป (โล่หลุดเองเมื่อเปลี่ยนไปถืออาวุธที่ใช้โล่ไม่ได้)
    function wearing(S, it) {
      const eq = Object.assign({}, S.equip, { [it.slot]: it });
      if (it.slot === W && eq[O] && !usesShield(it.type)) eq[O] = null;
      return eq;
    }
    function canEquip(S, it) {
      const w = S.equip[W] ? S.equip[W].type : S.player.weapon;
      return it.slot === O && !usesShield(w) ? err('shield', 'โล่ใช้ได้กับ ' + D.shieldWeapons.join(' ')) : null;
    }
    function equip(S, id) {
      const it = S.bag.find(x => x.id === id);
      if (!it) return NONE();
      const e = canEquip(S, it);
      if (e) return e;
      const eq = wearing(S, it), off = SLOTS.map(s => S.equip[s]).filter(x => x && eq[x.slot] !== x);
      S.bag = S.bag.filter(x => x !== it).concat(off);
      S.equip = eq;
      if (it.slot === W) S.player.weapon = it.type;
      return { ok: true, item: it, off };
    }
    function unequip(S, slot) {
      const it = S.equip[slot];
      if (!it) return NONE();
      S.equip[slot] = null;
      S.bag.push(it);
      return { ok: true, item: it };
    }

    // ------------------------------------------------------------ ส่งเข้า engine และเทียบของ
    // เซ็ตที่ใส่: [ชื่อ, จำนวนชิ้น, ขั้นของชิ้นที่ต่ำที่สุด] หรือ null
    function setOf(eq) {
      for (const s of D.sets) {
        const its = SET_SLOTS.map(k => eq[k]).filter(x => x && x.set === s.name);
        if (its.length >= 2) return [s.name, its.length, Math.min(...its.map(x => tierAt(x.lv)))];
      }
      return null;
    }
    // รูปแบบ items ที่ engine.js รับ (โบนัส 3 ชิ้นเข้า set เมื่อครบ 3 ชิ้นเท่านั้น)
    function toEngine(eq) {
      const slots = {}, best = {};
      for (const s of SLOTS) {
        const it = eq[s];
        slots[s] = { aff: it ? it.aff.map(a => [a.k, affixValue(it, a)].concat(a.el || [])) : [], pow: null };
        if (it && it.pow && !(best[it.pow[0]] && best[it.pow[0]][1] >= it.pow[1])) best[it.pow[0]] = [s, it.pow[1]];
      }
      for (const n in best) slots[best[n][0]].pow = [n, best[n][1]];       // พลังซ้ำนับชิ้นที่ขั้นสูงกว่า
      const set = setOf(eq);
      return { slots, set: set && set[1] === 3 ? [set[0], set[2]] : null, shield: Boolean(eq[O]) };
    }

    function needEngine() { if (!engine) throw new Error('ต้องส่ง engine (design/planner/engine.js) ให้ create ก่อน'); return engine; }
    const memo = new Map();
    function evaluate(cfg) {
      const key = JSON.stringify(cfg);
      if (!memo.has(key)) {
        if (memo.size > 500) memo.clear();
        const r = engine.evaluate(cfg);
        memo.set(key, r ? [r.st_b, r.pk_b] : [0, 0]);
      }
      return memo.get(key);
    }

    // ค่าจริงของตัวละครจากของที่ใส่ build = { sin, gems, runes, nodes, asc, notables } แบบ cfg ของ engine
    function stats(S, build, eq) {
      const E = needEngine();
      eq = eq || S.equip;
      const L = S.player.lv, weapon = eq[W] ? eq[W].type : S.player.weapon, items = toEngine(eq);
      const gems = build.gems.filter(g => E.gemFitsWeapon(E.GEM.get(g), weapon, items.shield));
      const cfg = Object.assign({}, build, { title: 'item', weapon, level: L, gems, items });

      const b = {};
      for (const s of SLOTS) if (eq[s]) addGain(b, baseStats(eq[s]));
      const v = k => b[k] || 0;
      // ดาเมจ: engine ใช้ ATK มาตรฐานของเลเวล จึงคูณด้วย ATK จริงเทียบมาตรฐาน และเติมคริกับ SP จากเกราะจริง
      const ratio = (v('atk') + v('matk')) / D.tempo[weapon] / E.powerAt(L);
      const extra = [['crit', v('crit')], ['max_sp', v('int') + 100 * v('sp') / (150 + 2.5 * L)]];
      const dmgItems = Object.assign({}, items, { slots: Object.assign({}, items.slots, { [W]: { aff: items.slots[W].aff.concat(extra), pow: items.slots[W].pow } }) });
      const [st, pk] = ratio ? evaluate(Object.assign({}, cfg, { items: dmgItems })) : [0, 0];
      const unit = E.mainDps(L) / E.C.DMAIN * ratio;

      // ป้องกัน: เอาเกราะ หมวก และโล่มาตรฐานของ engine ออก แล้วใส่ค่าจริงแทน
      const set = setOf(eq);
      const d = E.defence(Object.assign({}, cfg, { items: Object.assign({}, items, { shield: false, set: set && [set[0], set[2]] }) }), L);
      const std = E.D.armour[E.armourLine(weapon)][L - 1], s0 = k => std[k] || 0, PL = E.D.survival.PLAYER;
      d.def_ += v('def') - s0('def') - (2 + L / 6);
      d.mdef += v('mdef') - s0('mdef') - (1 + L / 8);
      d.flee += v('flee') - s0('flee') + 2 * (v('agi') - s0('agi'));
      d.hit += v('hit') - s0('hit') + 2 * (v('dex') - s0('dex'));
      d.hp_pct += (v('vit') - s0('vit')) / 100;
      d.hp_flat = v('hp');
      d.block = Math.min(PL.block_cap, d.block + v('block') / 100);
      d.max_hp = (PL.hp_base[0] + PL.hp_base[1] * L + d.hp_flat) * (1 + d.hp_pct);
      const f = E.fullDefence(cfg, L, d);
      const magic = D.elements.reduce((s, el) => s + E.takenMagic(f, L, el), 0) / D.elements.length;
      const dodge = Math.min(PL.dodge_cap, 1 - (1 - E.dodgeOf(f.flee, L)) * (1 - f.dodge_extra));
      const heal = Math.max(0, E.onhitPs(f, 1) + f.regen + f.heal + f.kill_heal * C.EHP_KILLS_PER_S);
      const ehp = f.max_hp * (1 + heal * C.EHP_SECONDS) / ((E.takenPhys(f, L) + magic) / 2 * f.less * (1 - C.EHP_DODGE * dodge));
      return { weapon, dps_st: unit * st, dps_pk: unit * pk, dps: st && pk ? 2 * unit / (1 / st + 1 / pk) : 0, ehp,
        hp: f.max_hp, def: f.def_, mdef: f.mdef, flee: f.flee, hit: f.hit, block: f.block, dr: f.dr,
        move: v('move') + SLOTS.reduce((s, k) => s + (eq[k] ? eq[k].aff.filter(a => a.k === 'move').reduce((x, a) => x + affixValue(eq[k], a), 0) : 0), 0),
        set, lostGems: build.gems.filter(g => !gems.includes(g)) };
    }

    // เทียบชิ้นนี้กับชิ้นที่ใส่ในช่องเดียวกัน arrow: 'up' (เขียว) 'down' 'same' หรือ null เมื่อใส่ไม่ได้
    function compare(S, it, build) {
      const e = canEquip(S, it);
      if (e) return Object.assign(e, { arrow: null });
      const now = stats(S, build), then = stats(S, build, wearing(S, it));
      const rel = (a, b) => (a > 0 ? b / a : b > 0 ? Infinity : 1);
      const dps = rel(now.dps, then.dps), ehp = rel(now.ehp, then.ehp), score = dps * ehp;
      return { ok: true, arrow: score > 1 + C.ARROW_MIN ? 'up' : score < 1 - C.ARROW_MIN ? 'down' : 'same',
        dps: dps - 1, ehp: ehp - 1, score: score - 1, now, then, lostGems: then.lostGems.filter(g => !now.lostGems.includes(g)),
        dropsShield: Boolean(S.equip[O] && it.slot === W && !usesShield(it.type)) };
    }

    // ------------------------------------------------------------ ข้อความบนการ์ด (ไม่มี HTML)
    const num = x => String(Number(x.toFixed(Math.abs(x) < 1 ? 2 : 1)));
    const BASE_TEXT = { atk: 'ATK X', matk: 'MATK X', def: 'DEF +X', mdef: 'MDEF +X', hp: 'HP +X', sp: 'SP +X', flee: 'FLEE +X', hit: 'HIT +X',
      block: 'บล็อก X%', crit: 'คริติคอล +X%', move: 'ความเร็วเคลื่อนที่ +X%' };
    const CONVERT = { vit: ['HP สูงสุด +X%', 1], agi: ['FLEE +X', 2], dex: ['HIT +X', 2], int: ['SP สูงสุด +X%', 1] };
    const baseText = it => Object.entries(baseStats(it)).map(([k, v]) => (CONVERT[k] ? CONVERT[k][0].replace('X', num(v * CONVERT[k][1])) : BASE_TEXT[k].replace('X', num(v))));
    function affixText(it, a) {
      const t = AFF.get(a.k).text.replace('ธาตุที่สุ่มได้ 1 ธาตุ', 'ธาตุ' + (a.el || ''));
      return t.replace('X', num(affixValue(it, a)));
    }
    const TIER = ['I', 'II', 'III'];
    function describe(it) {
      const q = itemQuality(it), s = it.set && SET.get(it.set), t = tierAt(it.lv);
      return { title: it.name + (it.plus ? ' +' + it.plus : ''), rarity: C.RARITY[it.rar], sub: [it.slot, it.type, 'Lv ' + it.lv].filter(Boolean).join(' · '),
        quality: q == null ? null : Math.round(q * 100), base: baseText(it),
        affixes: it.aff.map(a => ({ text: affixText(it, a), quality: Math.round(quality(a) * 100), greater: Boolean(a.g), boost: a.b || 0 })),
        power: it.pow ? { name: it.pow[0], tier: TIER[it.pow[1]], text: PWR.get(it.pow[0]).tiers[it.pow[1]] } : null,
        set: s ? { name: s.name, two: s.two, three: s.three[t], tier: TIER[t] } : null };
    }

    return { D, C, HATS, SLOTS, SET_SLOTS, SLOT: { w: W, h: H, t: T, b: B, a: A, s: O }, TYPES, LINES, TIER, rngOf, tierAt, affixPool, powerPool, typesFor, usesShield,
      makeItem, checkItem, affixFull: full, affixValue, affixText, itemQuality, baseStats, describe,
      newGame, setPlayer, put, save, load, rollDrop, collect, kill, monsterOf,
      costs, missing, find, salvage, salvageBelow, setAuto, setLock, upgrade, reroll, rerollPick, fuse, imprintable, imprint, shop, exchange,
      canEquip, equip, unequip, setOf, toEngine, stats, compare };
  }

  const api = { create };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AldriaItems = api;
})(typeof window !== 'undefined' ? window : globalThis);
