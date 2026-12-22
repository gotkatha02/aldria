// index.js — ใช้ใน node: const A = require('game/world/quests/src')  -> AldriaQuests (create, field, connect)
const W = require('../../src/atlas.js'); globalThis.AldriaWorld = globalThis.AldriaWorld || W; if (!W.mob) require('../../src/mobs.js'); if (!W.MOBS || !W.MOBS[1]) require('../../mobs/roster.js');
require('./data.js'); require('./rules.js'); require('./field.js'); require('./game.js'); module.exports = globalThis.AldriaQuests;
