// index.js — ใน node: const Audio = require('game/audio/src')   ในเบราว์เซอร์: โหลดไฟล์ตามลำดับนี้แล้วต่อด้วย player.js จะได้ window.AldriaAudio
module.exports = Object.assign({}, require('./dsp.js'), require('./instruments.js'), require('./sfx.js'), require('./seq.js'), require('./songs.js'), require('./rules.js'));
