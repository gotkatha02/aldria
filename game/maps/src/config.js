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
    TOWN: { NAME: 'เมืองรอยดาว', SIZE: 53, GATE_R: 830, GATE_REACH: 90, PIT_REACH: 190, REACH: 125 },      // SIZE ช่องต่อด้าน, GATE_R ระยะประตูจากกลางหลุม, ที่เหลือคือระยะที่เปิดหน้าได้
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
