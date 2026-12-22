// config.js — ค่าคงที่ทั้งหมดของระบบแมพ ปรับที่นี่ที่เดียว (หน่วยเป็นพิกเซลโลก เว้นแต่เขียนว่า "ช่อง")
(function (root) {
  const CONFIG = {
    // --- พิกัด ---
    TILE: 64,              // ขนาดช่อง
    Y_SCALE: 0.5,          // sx = x, sy = y * 0.5 - z (เท่ากับ VFXTL.K)

    // --- ชั้น ---
    MAP: 120,              // ช่องต่อด้าน
    MARGIN: 4,             // ขอบแมพที่ห้ามเดิน (ช่อง)
    WALK_MIN: 0.33, WALK_MAX: 0.47,   // สัดส่วนช่องเดินได้ที่ยอมรับ (เป้า 0.40)
    CORRIDOR: 5,           // ทางเดินกว้างอย่างน้อยกี่ช่อง (เลขคี่)
    FLOORS: 3,

    // --- มอน ---
    MONSTERS: 500,         // ต่อชั้น
    GROUPS: [35, 37],      // กลุ่มต่อชั้น
    SPREAD: 5,             // ยิ่งมากกลุ่มยิ่งกระจายห่างกัน (และเดินไกลขึ้น)
    SAFE_RADIUS: 900,      // ไม่มีมอนใกล้จุดเกิดกว่านี้
    ELITES: [0, 3, 3],     // อีลิทต่อชั้น 1 2 3 (ชั้น 3 มีมินิบอสเพิ่มอีก 1)
    MON_GAP: 46,           // ระยะระหว่างมอนในกลุ่ม
    MON_RADIUS: 18,        // มอนต้องห่างกำแพงอย่างน้อยเท่านี้
    MOD_LIMITS: { groups: [0.25, 3], groupSize: [0.25, 3], elites: [0, 12], mapSize: [0.75, 1.5] },

    // --- จุดว่าง (ต่อชั้น) ---
    SPOTS: { chest: [4, 6], shrine: [2, 3], event: [2, 3] },
    SECRETS: { 5: [1, 2], other: [0, 1] },
    SPOT_REACH: 95,        // เข้าใกล้จุดในดันเท่านี้แล้วใช้ได้

    // --- หีบ ศาล เหตุการณ์ (กติกาอยู่ใน spots.js) ---
    // rolls = สุ่มของด้วย rollDrop ของระบบไอเท็มกี่ครั้ง แบบมอนชนิดไหน   hold = ต้องยืนใกล้กี่วินาที   time = เวลาจำกัด (วินาที)
    // win, lose, prize = รางวัล: ได้หีบชนิดไหนกี่ใบ และ bless = พรศาลสุ่มกี่อย่าง
    CHESTS: {
      wood: { name: 'หีบไม้', weight: 90, hold: 0, guards: 0, rolls: { normal: 10 } },
      iron: { name: 'หีบเหล็ก', weight: 8, hold: 1.2, guards: 0, rolls: { miniboss: 1 } },
      star: { name: 'หีบดาวตก', weight: 2, hold: 2.5, guards: 10, rolls: { miniboss: 1, elite: 2 } },
    },
    SECRET_CHEST: { iron: 75, star: 25 },      // หีบในห้องลับไม่เป็นหีบไม้
    // set = สิ่งที่เกมปรับให้ผู้เล่นระหว่างมีบัฟ (คำอธิบายใน README) ที่เหลือ spots.js คิดให้เป็น hits, pull, allies
    SHRINES: {
      blast: { name: 'ศาลดอกไม้ไฟ', text: 'ศัตรูที่ตายระเบิดใส่พวกรอบตัว ต้อนฝูงให้ชิดกันก่อนแล้วค่อยฆ่า', time: 30, color: '#ff8a3c', set: {}, delay: 0.35, r: 170, pct: 0.35 },
      dash: { name: 'ศาลสายลม', text: 'หลบได้ไม่ต้องรอ และฟันทุกตัวที่พุ่งผ่าน', time: 25, color: '#5fe0c0', set: { dodgeCd: 0.15, dodgeHit: 1.5 } },
      pull: { name: 'ศาลวังวน', text: 'ดูดศัตรูรอบตัวเข้ามาทุก 3 วินาที ยืนกลางฝูงแล้วใช้สกิลวง', time: 25, color: '#b07bff', set: {}, every: 3, r: 440, speed: 620 },
      raise: { name: 'ศาลปลุกวิญญาณ', text: 'ศัตรูที่ตายลุกขึ้นมาสู้ให้คุณ', time: 30, color: '#7fe8a0', set: {}, max: 8, live: 12 },
      frenzy: { name: 'ศาลหิวโหย', text: 'เร็วขึ้นมากแต่ไม่ฟื้นเลือด ฆ่าต่อเนื่องเพื่อต่อเวลา', time: 10, color: '#ff5a6a', set: { move: 1.3, attackSpeed: 1.3, noRegen: true }, perKill: 0.6, cap: 14, most: 60 },
      giant: { name: 'ศาลยักษ์', text: 'ตัวใหญ่ วงสกิลกว้าง ไม่มีอะไรหยุดได้ แต่กลิ้งหลบไม่ได้', time: 25, color: '#ffc93c', set: { size: 1.5, area: 1.4, move: 0.88, noDodge: true, noStun: true } },
    },
    EVENTS: {
      cursed: { name: 'หีบต้องสาป', goal: 'ฆ่าให้หมดทั้ง 3 คลื่นก่อนหมดเวลา', time: 32, waves: [10, 12, 14], next: 2, win: { iron: 1 }, lose: { wood: 1 } },
      horde: { name: 'ฝูงบุก', goal: 'ฆ่าให้มากที่สุดใน 30 วินาที', time: 30, every: 2.2, pack: 8, alive: 36, grades: [20, 45, 75], prize: [{ wood: 1 }, { wood: 3 }, { iron: 1 }] },
      captive: { name: 'คนติดกับ', goal: 'ฆ่าผู้คุมก่อนเชือกขาด แล้วเข้าไปแก้มัด', time: 12, perKill: 1, waves: [10, 10], next: 3, free: 14, hold: 1.2, win: { wood: 2, bless: 1 } },
      golden: { name: 'ล่าตัวทอง', goal: 'ฆ่าตัวทองก่อนมันหนีลงรู', time: 26, hp: 4, speed: 1.5, run: 1.8, rest: 1.1, trail: 1.2, from: [280, 460], win: { iron: 1, wood: 1 } },
      lanterns: { name: 'ตะเกียงดับ', goal: 'วิ่งไปจุดตะเกียงให้ครบก่อนความมืดกลืน', count: 4, near: [300, 720], hold: 0.5, slack: 1.7, pack: 6, r: 240, pct: 1, dark: 0.5, win: { wood: 2, bless: 1 } },
      stars: { name: 'ฝนดาว', goal: 'หลบดาวตก แล้วเก็บเศษดาวให้ทัน', time: 20, every: 1, fall: 1.1, r: 95, hurt: 0.12, pct: 0.5, stay: 5, near: 340, grades: [4, 8, 12], prize: [{ wood: 1 }, { wood: 2 }, { wood: 2, bless: 1 }] },
      duel: { name: 'ท้าดวล', goal: 'ล้มอีลิทโดยไม่ออกจากวงไฟ', time: 45, r: 380, out: 2.5, mods: 1, win: { iron: 1 } },
      wager: { name: 'แท่นเดิมพัน', goal: 'เดินไปเลือกเดิมพันหนึ่งอย่าง', time: 25, hold: 0.7, gap: 190, blood: 0.35, bloodWin: { bless: 2 }, foes: 2, foeTime: 60, foesWin: { star: 1 }, luckWin: { iron: 1 }, luckFoes: 16, luckTime: 30, luckLose: { wood: 1 } },
    },
    HIT_BIG: 0.12,         // อีลิท มินิบอส บอส โดนแรงระเบิดของศาลและเหตุการณ์แค่ 12% ของที่มอนทั่วไปโดน ไม่อย่างนั้นยืนให้ลูกน้องระเบิดก็ชนะ
    SPAWN: { WAIT: 0.6, NEAR: 230, FAR: 520, GAP: 46 },      // มอนจากเหตุการณ์: โผล่กี่วินาทีก่อนขยับ เกิดห่างผู้เล่นเท่าไร (ระยะเดิน)

    // --- หน้าตาดันฝันร้าย: generate({ look: [...] }) เปลี่ยนแค่ภาพ ผังและมอนเท่าเดิม (ภาพอยู่ใน art/looks.js) ---
    LOOKS: ['fire', 'ice', 'poison', 'storm', 'dark', 'mist', 'blood', 'gold', 'star', 'spirit'],

    // --- ห้องบอส ---
    ARENA: 64,             // ช่องต่อด้านของแมพห้องบอส
    ARENA_MIN: 2000,       // ลานกว้างอย่างน้อย
    MIST_RADIUS: 500,      // ดัน 4: มองเห็นแค่นี้
    PILLAR_HITS: 2,        // ดัน 6: เสาพังเมื่อโดนครบ
    BELL_RADIUS: 130,      // ดัน 7: รัศมีที่หลบใต้ระฆังได้

    // --- ผู้เล่น ---
    PLAYER_HEIGHT: 120, PLAYER_SPEED: 240, PLAYER_RADIUS: 22,
    SECRET_OPEN: 170,      // เดินใกล้ผนังลับเท่านี้แล้วเปิด

    // --- หมอก แสง กล้อง ---
    FOG_RADIUS: 17,        // ช่องที่สำรวจรอบตัว
    FOG_WALL: 2,           // เห็นลึกเข้าไปในกำแพงกี่ช่อง
    LIGHT_RADIUS: 620,     // วงสว่างรอบตัวในดันใต้ดิน
    VIEW_MIN: 760, VIEW_MAX: 1250,   // ด้านสั้นและด้านยาวของจอเห็นไม่เกินเท่านี้ (ซูมตามด้านที่ถึงก่อน)
    BOSS_ZOOM: 0.8,        // ห้องบอสถอยกล้องออกให้เห็นตัวบอสทั้งตัว
    WALL_FADE: 0.22,       // กำแพงที่บังตัวละครจางเหลือเท่านี้

    // --- เมือง ---
    TOWN: { NAME: 'เมืองรอยดาว', SIZE: 53, GATE_R: 830, GATE_GAP: 285, GATE_REACH: 90, PIT_REACH: 190, REACH: 125 },      // SIZE ช่องต่อด้าน, GATE_R ระยะประตูจากกลางหลุม GATE_GAP ระยะระหว่างประตู, ที่เหลือคือระยะที่เปิดหน้าได้
    SIN_COLOR: { 'เกียจคร้าน': '#2f8fe3', 'ตะกละ': '#f07420', 'โลภ': '#f2ae1f', 'ราคะ': '#ee4f92', 'ริษยา': '#1fa866', 'โทสะ': '#e2302a', 'หยิ่งผยอง': '#7d4ff0' },      // ชุดเดียวกับ G.SIN ของเกม

    // --- หลุมดาวตก ---
    PIT: { KILL_GOAL: 900, TIME: 15 * 60, POINTS: { normal: 1, elite: 15, miniboss: 30 }, ELITES: 2, KINDS: 4 },

    // --- บอตจับเวลา ---
    BOT: { FIGHT: 3.5, REACH: 200 },
  };
  // ชนิดช่อง
  const T = { VOID: 0, FLOOR: 1, BRIDGE: 2, SECRET: 3, WALL: 4, FENCE: 5, LIQUID: 6, BUILDING: 7, THICK: 8, PILLAR: 9 };
  const isWalk = t => t >= 1 && t <= 3;               // เดินได้
  const isLow = t => t === T.FENCE || t === T.LIQUID;  // เดินไม่ได้ แต่มองและยิงข้ามได้
  // ช่องของแมพหมุน 45 องศาจากแกนโลก กำแพงจึงวิ่งทแยงจอ
  const K = CONFIG.TILE * Math.SQRT1_2;
  const toWorld = (u, v) => ({ x: (u - v) * K, y: (u + v) * K });
  const toGrid = (x, y) => ({ u: (x + y) / (2 * K), v: (y - x) / (2 * K) });
  const toScreen = (x, y, z) => ({ sx: x, sy: y * CONFIG.Y_SCALE - (z || 0) });
  const fromScreen = (sx, sy) => ({ x: sx, y: sy / CONFIG.Y_SCALE });
  const api = { CONFIG, T, isWalk, isLow, toWorld, toGrid, toScreen, fromScreen, K };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AldriaMaps = Object.assign(root.AldriaMaps || {}, api);
})(typeof self !== 'undefined' ? self : this);
