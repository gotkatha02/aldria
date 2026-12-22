// ใช้ใน node: const AldriaMounts = require('./game/mounts/src')     ปั้นรูปและคิดท่าได้ครบ (วาดลงภาพด้วย AldriaHeroes.raster)
if (!globalThis.AldriaHeroes || !globalThis.AldriaHeroes.Hero) require('../../heroes/src'); const fs = require('fs'), path = require('path');
for (const f of ['kit', 'data', 'mount', 'tack', 'art1', 'art2', 'art3', 'art4', 'rules', 'brain']) if (fs.existsSync(path.join(__dirname, f + '.js'))) require('./' + f + '.js'); module.exports = globalThis.AldriaMounts;
