// สร้างโดย tools/sim_mods.js sim_power.js และ sim_guard.js ห้ามแก้มือ
// REWARD = ของเฉพาะดันที่เพิ่มของแต่ละม็อด   NORM = [HP, ดาเมจ] ให้ทุกดันยากใกล้กันที่เลเวล 99 (NORM0 = จากสูตร ก่อนเกลาด้วยผลเล่นจริง)   GUARD = [HP, ดาเมจ] ของผู้เฝ้าหลุม
(function (root) {
  const api = {
 "REWARD": {
  "crowd": 0.05,
  "many": 0.08,
  "thick": 0.07,
  "sharp": 0.05,
  "swift": 0.06,
  "quick": 0.05,
  "wound": 0.05,
  "ears": 0.05,
  "fog": 0.05,
  "boom": 0.05,
  "lava": 0.05,
  "grudge": 0.06,
  "spread": 0.05,
  "gang": 0.14,
  "rot": 0.06,
  "rise": 0.07,
  "hail": 0.12,
  "bolt": 0.19,
  "guest": 0.15,
  "twins": 0.1,
  "masks": 0.17,
  "jinx": 0.11,
  "temper": 0.05,
  "double": 0.13,
  "norest": 0.15,
  "duo": 0.12,
  "meteor": 0.23,
  "giant": 0.33,
  "sea": 0.12,
  "court": 0.39,
  "stalker": 0.28,
  "brutal": 0.33,
  "iron": 0.34,
  "blackout": 0.07
 },
 "NORM": {
  "1": {
   "normal": [0.579, 2.827],
   "elite": [1.489, 1.889],
   "miniboss": [1.508, 1.476],
   "boss": [0.891, 0.953]
  },
  "2": {
   "normal": [0.569, 2.896],
   "elite": [1.36, 1.716],
   "miniboss": [1.337, 1.362],
   "boss": [0.67, 1.314]
  },
  "3": {
   "normal": [0.859, 1.13],
   "elite": [1.212, 0.901],
   "miniboss": [1.175, 0.891],
   "boss": [0.666, 1.265]
  },
  "4": {
   "normal": [0.613, 1.181],
   "elite": [1.189, 0.501],
   "miniboss": [1.223, 0.651],
   "boss": [0.69, 1.222]
  },
  "5": {
   "normal": [0.926, 1.321],
   "elite": [1.027, 0.888],
   "miniboss": [1.059, 0.979],
   "boss": [0.644, 1.027]
  },
  "6": {
   "normal": [0.627, 0.736],
   "elite": [0.837, 0.44],
   "miniboss": [1.017, 0.59],
   "boss": [0.493, 0.5]
  },
  "7": {
   "normal": [1, 0.536],
   "elite": [1, 0.536],
   "miniboss": [1, 0.536],
   "boss": [0.479, 0.803]
  }
 },
 "GUARD": {
  "คุณยายกวาดดาว": [0.647, 0.787],
  "ทวนเข็ม ผู้เฝ้าเมื่อวาน": [0.66, 0.793],
  "วาฬกลืนฟ้า": [0.683, 0.904]
 },
 "NORM0": {
  "1": {
   "normal": [0.579, 4.195],
   "elite": [1.489, 2.802],
   "miniboss": [1.508, 2.19],
   "boss": [1.63, 2.224]
  },
  "2": {
   "normal": [0.569, 3.821],
   "elite": [1.36, 2.264],
   "miniboss": [1.337, 1.796],
   "boss": [1.443, 1.314]
  },
  "3": {
   "normal": [0.859, 1.742],
   "elite": [1.212, 1.389],
   "miniboss": [1.175, 1.374],
   "boss": [1.298, 1.265]
  },
  "4": {
   "normal": [0.613, 2.305],
   "elite": [1.189, 0.978],
   "miniboss": [1.223, 1.271],
   "boss": [1.367, 1.222]
  },
  "5": {
   "normal": [0.926, 1.344],
   "elite": [1.027, 0.903],
   "miniboss": [1.059, 0.996],
   "boss": [1.161, 1.027]
  },
  "6": {
   "normal": [0.627, 1.325],
   "elite": [0.837, 0.793],
   "miniboss": [1.017, 1.06],
   "boss": [1.13, 0.994]
  },
  "7": {
   "normal": [1, 1],
   "elite": [1, 1],
   "miniboss": [1, 1],
   "boss": [1, 1]
  }
 }
};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AldriaEndgameBalance = api;
})(typeof self !== 'undefined' ? self : globalThis);
