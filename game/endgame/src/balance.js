// สร้างโดย tools/sim_mods.js sim_power.js และ sim_guard.js ห้ามแก้มือ
// REWARD = ของเฉพาะดันที่เพิ่มของแต่ละม็อด   NORM = [HP, ดาเมจ] ให้ทุกดันยากใกล้กันที่เลเวล 99 (NORM0 = จากสูตร ก่อนเกลาด้วยผลเล่นจริง)   GUARD = [HP, ดาเมจ] ของผู้เฝ้าหลุม
(function (root) {
  const api = {
 "REWARD": {
  "crowd": 0.05,
  "many": 0.14,
  "thick": 0.11,
  "sharp": 0.05,
  "swift": 0.05,
  "quick": 0.05,
  "wound": 0.05,
  "ears": 0.05,
  "fog": 0.11,
  "boom": 0.05,
  "lava": 0.07,
  "grudge": 0.12,
  "spread": 0.06,
  "gang": 0.2,
  "rot": 0.12,
  "rise": 0.11,
  "hail": 0.19,
  "bolt": 0.2,
  "guest": 0.21,
  "twins": 0.12,
  "masks": 0.25,
  "jinx": 0.07,
  "temper": 0.11,
  "double": 0.16,
  "norest": 0.29,
  "duo": 0.18,
  "sea": 0.2,
  "blackout": 0.2,
  "meteor": 0.31,
  "giant": 0.25,
  "court": 0.5,
  "stalker": 0.26,
  "brutal": 0.11,
  "iron": 0.34
 },
 "NORM": {
  "1": {
   "normal": [0.579, 3.599],
   "elite": [1.489, 2.405],
   "miniboss": [1.508, 1.878],
   "boss": [0.892, 1.073]
  },
  "2": {
   "normal": [0.569, 2.344],
   "elite": [1.36, 1.39],
   "miniboss": [1.337, 1.102],
   "boss": [0.681, 1.117]
  },
  "3": {
   "normal": [0.859, 1.238],
   "elite": [1.212, 0.987],
   "miniboss": [1.175, 0.977],
   "boss": [0.667, 1.265]
  },
  "4": {
   "normal": [0.613, 1.479],
   "elite": [1.189, 0.628],
   "miniboss": [1.223, 0.816],
   "boss": [0.69, 1.222]
  },
  "5": {
   "normal": [0.926, 1.477],
   "elite": [1.027, 0.992],
   "miniboss": [1.059, 1.095],
   "boss": [0.647, 0.979]
  },
  "6": {
   "normal": [0.627, 0.758],
   "elite": [0.837, 0.454],
   "miniboss": [1.017, 0.606],
   "boss": [0.525, 0.519]
  },
  "7": {
   "normal": [1, 0.603],
   "elite": [1, 0.603],
   "miniboss": [1, 0.603],
   "boss": [0.488, 0.601]
  }
 },
 "GUARD": {
  "คุณยายกวาดดาว": [0.653, 0.895],
  "ทวนเข็ม ผู้เฝ้าเมื่อวาน": [0.656, 0.772],
  "วาฬกลืนฟ้า": [0.665, 0.874]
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
