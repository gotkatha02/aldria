// index.js — ใน node: const AldriaMaps = require('game/maps/src')   ในเบราว์เซอร์: โหลดไฟล์ตามลำดับนี้แล้วใช้ window.AldriaMaps
module.exports = Object.assign({}, require('./config.js'), require('./grid.js'), require('./data.js'), require('./town.js'), require('./gen.js'), require('./nav.js'), require('./spots.js'), require('./pit.js'));
