// ใช้ใน node: const AldriaScenes = require('./game/scenes/src')   ต้องโหลดแมพ มอน และอัศวินด้วย เพราะฉากเรียกใช้ทั้งสามอย่าง
const g = globalThis; g.AldriaMaps = g.AldriaMaps || require('../../maps/src'); g.AldriaMobs = g.AldriaMobs || require('../../mobs/src'); g.AldriaHeroes = g.AldriaHeroes || require('../../heroes/src');
for (const f of ['text', 'kit', 'stage', 'bosses', 'scenes', 'gates', 'story']) require('./' + f + '.js');
module.exports = g.AldriaScenes;
