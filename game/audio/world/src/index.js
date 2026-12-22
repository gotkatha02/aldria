// index.js — ใน node: const A = require('game/audio/world/src')  ได้ทุกอย่างของ game/audio/src บวกเพลงและเสียงของโลกเปิด
// ลำดับโหลดในเบราว์เซอร์อยู่ใน FILES (ใช้ร่วมกันทั้งหน้าทดลอง เทสต์ และเกม)
const FILES = ['src/dsp', 'src/instruments', 'world/src/instruments', 'src/sfx', 'world/src/sfx', 'src/seq', 'src/songs', 'world/src/songs_a', 'world/src/songs_b', 'world/src/levels', 'world/src/zones', 'src/rules', 'src/player', 'world/src/live'];
const base = ['instruments', 'sfx'].map(f => require(`./${f}.js`)), Q = require('./zones.js');
module.exports = Object.assign({}, require('../../src'), { FILES, world: Q }); void base;
