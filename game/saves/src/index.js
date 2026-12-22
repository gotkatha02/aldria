// ใช้ใน node: const AldriaSaves = require('./game/saves/src')      โหลดข้อมูลไอเท็มและเครื่องคิดให้ด้วย
const root = typeof window !== 'undefined' ? window : globalThis, D = '../../../design/planner/', I = '../../items/';
if (!root.ALDRIA_DATA) { const had = 'window' in globalThis; if (!had) globalThis.window = globalThis; require(D + 'data.js'); if (!had) delete globalThis.window; }
root.AldriaEngine = root.AldriaEngine || require(D + 'engine.js'); root.AldriaItemsData = root.AldriaItemsData || require(I + 'data.js'); root.AldriaItemsConfig = root.AldriaItemsConfig || require(I + 'config.js'); root.AldriaItems = root.AldriaItems || require(I + 'items.js');
for (const f of ['pack', 'old', 'build', 'saves']) require('./' + f + '.js'); module.exports = root.AldriaSaves;
