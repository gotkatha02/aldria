// index.js: สำหรับ node   const AldriaHeroes = require('./game/heroes/src')
for (const f of ['data', 'model', 'weapons', 'moves', 'render', 'hero', 'wear', 'outfits']) require('./' + f + '.js');
module.exports = globalThis.AldriaHeroes;
