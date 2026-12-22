// keys_near.js — ประชิดมือเดียวและถือคู่: sword axe mace spear twin dagger sickle knuckle claw   วิธีเขียนอยู่ที่หัวไฟล์ keys.js   ตรวจ: node game/heroline/tools/holds.js check sword,axe,mace,spear,twin,dagger,sickle,knuckle,claw
(function (root) {
  const K = root.AldriaHeroLine.KEYS;

  // ขวาน (ตัวอย่างที่ทำแล้ว): กำด้ามต่ำข้างเอว หัวขวานชี้ขึ้นไปข้างหน้า ไม่บังหน้า ไม่ชี้เข้ากล้อง  ร่าย = ชูขวานสูงข้างหัว
  K.axe = {
    size: 1.22,
    ready: [
      { t: 0.2, R: [44, -38, 16.5], D: [4, 46], e: 0, L: [-30, -22, 15], lean: 11, z: -7.4 },
      { t: 0.2, R: [44, -36, 16.5], D: [4, 50], e: 0, L: [-30, -20, 15], lean: 10, z: -6.6 },
      { t: 0.2, R: [44, -40, 16.5], D: [4, 42], e: 0, L: [-30, -24, 15], lean: 12, z: -8.2 }
    ],
    cast: [
      { t: 0.14, R: [60, -44, 14], D: [70, 10], L: [-24, -30, 14], lean: 18, z: -12 },
      { t: 0.1, R: [84, 30, 19], D: [50, 78], L: [-52, -6, 17], feet: 'wide', lean: 2, z: -4, yaw: -10, tw: 6, s: 1, cape: 34 },
      { t: 0.34, R: [90, 52, 19.6], D: [20, 92], L: [-56, 6, 18], feet: 'wide', lean: -6, z: -3, yaw: -12, tw: 10, fx: 'cast', cape: 46 }
    ],
    channel: [
      { t: 0.6, R: [88, 34, 19], D: [30, 84], L: [-40, -16, 18], feet: 'wide', lean: 4, z: -8.8, yaw: -10, tw: 6, cape: 32 },
      { t: 0.6, R: [88, 38, 19], D: [30, 88], L: [-40, -20, 18], feet: 'wide', lean: 4, z: -7.2, yaw: -10, tw: 6, cape: 48 }
    ]
  };

})(typeof self !== 'undefined' ? self : globalThis);
