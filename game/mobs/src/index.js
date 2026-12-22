// ใช้ใน node (เทสต์ และส่วนกติกาของเกมที่ไม่วาด)
for (const f of ['data', 'moves', 'pen', 'fx', 'boxes', 'art1', 'art2', 'art3', 'art4', 'art5', 'art6', 'art7', 'mobs']) { try { require('./' + f); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } }
module.exports = globalThis.AldriaMobs;
