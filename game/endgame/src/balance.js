// สร้างโดย tools/sim_mods.js sim_power.js และ sim_guard.js ห้ามแก้มือ
// REWARD = ของเฉพาะดันที่เพิ่มของแต่ละม็อด   NORM = [HP, ดาเมจ] ให้ทุกดันยากใกล้กันที่เลเวล 99 (NORM0 = จากสูตร ก่อนเกลาด้วยผลเล่นจริง)   GUARD = [HP, ดาเมจ] ของผู้เฝ้าหลุม
(function (root) {
  const api = {
 "REWARD": {},
 "NORM": {
  "1": {
   "normal": [0.579, 2.843],
   "elite": [1.489, 1.899],
   "miniboss": [1.508, 1.484],
   "boss": [0.911, 1.033]
  },
  "2": {
   "normal": [0.569, 2.204],
   "elite": [1.36, 1.307],
   "miniboss": [1.337, 1.035],
   "boss": [0.685, 1.314]
  },
  "3": {
   "normal": [0.859, 1.368],
   "elite": [1.212, 1.09],
   "miniboss": [1.175, 1.079],
   "boss": [0.648, 1.265]
  },
  "4": {
   "normal": [0.613, 1.999],
   "elite": [1.189, 0.849],
   "miniboss": [1.223, 1.102],
   "boss": [0.651, 1.222]
  },
  "5": {
   "normal": [0.926, 1.179],
   "elite": [1.027, 0.791],
   "miniboss": [1.059, 0.874],
   "boss": [0.626, 1.027]
  },
  "6": {
   "normal": [0.627, 0.718],
   "elite": [0.837, 0.429],
   "miniboss": [1.017, 0.575],
   "boss": [0.469, 0.994]
  },
  "7": {
   "normal": [1, 0.698],
   "elite": [1, 0.698],
   "miniboss": [1, 0.698],
   "boss": [0.475, 1]
  }
 },
 "GUARD": {},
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
