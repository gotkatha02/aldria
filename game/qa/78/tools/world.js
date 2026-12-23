// world.js — เกมจริงทั้งโลกเปิดใน node พร้อมภารกิจ เรื่องหลัก ของป่า สัตว์ขี่ (ต่อจาก game/world/play/test/world.js)
//   const { G, X, Q, link } = require('./world');  G.step() = เล่นหนึ่งก้าวด้วยบอตของโลกเปิด
'use strict';
const path = require('path'), at = (...p) => path.join(path.resolve(__dirname, '../../../..'), ...p);
const G = require(at('game/world/play/test/world.js')), X = G.world; require(at('game/world/gather/src')); require(at('game/world/quests/src')); globalThis.AldriaStoryData = globalThis.AldriaStoryData || undefined;
require(at('design/story/src/data.js')); const Story = require(at('design/story/src/story.js')); (globalThis.AldriaStory || Story).install();
const M = require(at('game/mounts/src/index.js')); const link = globalThis.AldriaQuests.connect(G), Q = link.Q; X.onLoad.push(map => { if (map.world) link.enter(map); }); for (const id in X.K.maps) if (X.K.maps[id].tuned) link.enter(X.K.maps[id]);
link.where = () => { const W = G.W; if (!W || !W.world) return null; const [x, y] = X.steps(W.map, W.player.x, W.player.z); return { x, y }; };
G.heroFigure = null;      // ใน node ไม่มีตัวละครให้วาด (ไฟล์สัตว์ขี่ดึงตัวปั้นอัศวินมาด้วย)
module.exports = { G, X, Q, link, S: () => G.pl.inv, K: X.K, A: globalThis.AldriaMaps, M, Story: globalThis.AldriaStory || Story };
