// index.js — ใน node: const Hud = require('game/hud/src')  (กติกาและข้อมูลเท่านั้น)   ในเบราว์เซอร์: โหลด data rules icons hud scenery screens ตามลำดับ
module.exports = Object.assign({}, require('./data.js'), require('./rules.js'), require('./icons.js'));
