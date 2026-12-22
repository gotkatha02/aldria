/* ค่าคงที่ทั้งหมดของระบบไอเท็ม แก้ตัวเลขที่ไฟล์นี้ที่เดียว */
(function (root) {
  'use strict';
  const CONFIG = {
    // ---------- จาก GDD หัวข้อ 6
    RARITY: ['ธรรมดา', 'หายาก', 'อีพิค', 'ตำนาน', 'ชิ้นส่วนเซ็ตบอส'],   // item.rar คือลำดับในรายการนี้
    AFFIX_COUNT: [0, 1, 2, 3, 2],
    MAX_PLUS: [3, 5, 8, 10, 10],
    DIFFICULTY: ['ปกติ', 'ยาก', 'ทรมาน I', 'ทรมาน II', 'ทรมาน III', 'ทรมาน IV'],
    DROP_BY_DIFFICULTY: [1, 1.25, 1.5, 1.75, 2, 2.5],     // คูณจำนวนอุปกรณ์ที่มอนทั่วไปดรอป
    TOKENS_BY_DIFFICULTY: [1, 1, 2, 2, 3, 3],
    NORMAL_DROP: 0.005,
    // เลเวลสูงสุดของช่วง, % ธรรมดา หายาก อีพิค ตำนาน, ทองต่อมอนทั่วไป 1 ตัว
    BANDS: [
      { to: 20, rarity: [70.5, 18.9, 10.6, 0], gold: 2.6 },
      { to: 40, rarity: [59.8, 30.3, 9.2, 0.8], gold: 4.7 },
      { to: 60, rarity: [60.4, 28.4, 10.8, 0.4], gold: 7.3 },
      { to: 80, rarity: [57.1, 30.8, 11.0, 1.1], gold: 13.8 },
      { to: 99, rarity: [49.5, 29.7, 20.2, 0.6], gold: 17.1 },
    ],
    BOSS_LEGENDARY: 0.20,
    BOSS_SET_HAT_OR_ACC: 0.01,
    BOSS_SET_WEAPON: 0.005,
    ROLL_MIN: 0.5,
    GREATER_CHANCE: 0.03, GREATER_ROLL: 1.5, GREATER_FROM: 2,   // เริ่มที่ทรมาน I
    TIER_LEVELS: [35, 70],                                       // เลเวลที่ได้ขั้น II และ III
    PLUS_BASE: 0.05,
    PLUS_AFFIX_AT: [5, 10], PLUS_AFFIX: 0.25,
    MATS: { iron: 'เศษเหล็ก', powder: 'ผงเวท', crystal: 'ผลึก', core: 'แก่นตำนาน' },
    SALVAGE: [{ iron: 2 }, { iron: 2, powder: 1 }, { powder: 2, crystal: 1 }, { crystal: 2, core: 1 }],
    SALVAGE_SET_TOKENS: 3,
    UPGRADE: [{ iron: 5 }, { iron: 10 }, { iron: 15 }, { powder: 5 }, { powder: 8 }, { powder: 12 },
      { crystal: 3 }, { crystal: 5 }, { crystal: 8 }, { core: 2 }],
    UPGRADE_GOLD: 10,            // x เลเวลไอเท็ม x ขั้น
    REROLL: { mat: 'powder', first: 3, step: 1, max: 10, choices: 2 },
    FUSE_COUNT: 3, FUSE_GOLD: 50,
    IMPRINT: { core: 1 }, IMPRINT_GOLD: 100,
    SHOP: { crystal: 5 }, SHOP_LEGENDARY: 0.20,
    TOKEN_PRICE: { 'อาวุธ': 50, 'หมวก': 25, 'เครื่องประดับ': 25 },

    // ---------- ค่าตั้งต้นที่ผู้สั่งงานกำหนด (GDD ไม่ได้เขียน)
    ELITE_DROP: 0.25,
    MINIBOSS_MIN_RARITY: 1,
    HELD_TYPE_SHARE: 0.60,       // ของดรอปที่เป็นประเภทอาวุธ (และสายเกราะ) ของผู้เล่น
    DROP_MULT: 1,                // มากกว่า 1: ของดรอปทุกแหล่งและราคาวัสดุคราฟต์เพิ่มตามกัน

    // ---------- ค่าที่เลือกเอง เหตุผลอยู่ใน README
    GOLD_BY_KIND: { normal: 1, elite: 5, miniboss: 20, boss: 50 },
    GOLD_SPREAD: 0.2,
    NAME_CHOICES: 3,             // สุ่มชื่อจากกี่ชื่อที่เลเวลใกล้ที่สุด
    EHP_SECONDS: 10,             // การฟื้นเลือดกี่วินาทีที่นับเป็นความทนทาน
    EHP_DODGE: 0.5,              // การหลบใช้ได้กับดาเมจราวครึ่งหนึ่ง (ท่าที่มีวงเตือนหลบไม่ได้)
    EHP_KILLS_PER_S: 0.5,
    ARROW_MIN: 0.005,            // ต่างกันไม่ถึง 0.5% ถือว่าเท่ากัน
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = CONFIG;
  else root.AldriaItemsConfig = CONFIG;
})(typeof window !== 'undefined' ? window : globalThis);
