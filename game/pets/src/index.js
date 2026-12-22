// ใช้ใน node: const AldriaPets = require('./game/pets/src')     กติกาและการเดิน (ไม่วาด)  ถ้าจะเดินบนแมพ ให้ตั้ง globalThis.AldriaMaps = require('../../maps/src')
for (const f of ['data', 'pets', 'brain', 'rules']) require('./' + f + '.js'); module.exports = globalThis.AldriaPets;
