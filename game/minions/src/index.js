// ใช้ใน node: require('./game/minions/src')  คืน AldriaMinions (โหลดปากกาและท่าของ game/mobs ให้ด้วย ไม่วาด)
require('../../mobs/src'); for (const f of ['art', 'minions', 'field', 'game']) require('./' + f + '.js'); module.exports = globalThis.AldriaMinions;
