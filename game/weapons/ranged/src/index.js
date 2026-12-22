// ใช้ใน node: require('./game/weapons/ranged/src')   ในหน้าเว็บให้ใส่ <script> เรียงตามนี้
const R = ['../data/looks', './lib', './core', './orb', './scepter', './lantern', './bell', './torch', './tome', './lute', './bow', './xbow', './pistol', './shotgun', './boss'];
require('../../../gear/src'); const fs = require('fs'), path = require('path'); for (const f of R) if (fs.existsSync(path.join(__dirname, f + '.js'))) require(f); module.exports = globalThis.AldriaWeapons;
