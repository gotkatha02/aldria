// index.js: สำหรับ node   const E = require('./game/weapons/exotics/src')
const fs = require('fs'), path = require('path'); require('../../../gear/src'); for (const f of ['kit', 'index', 'themes']) { const p = path.join(__dirname, '../../src', f + '.js'); if (f !== 'index' && fs.existsSync(p)) require(p); }
for (const f of ['data', 'fit', 'kit_temp', 'pen', 'themes', 'scythe', 'sickle', 'claw', 'knuckle', 'staff', 'whip', 'star', 'thread', 'puppet', 'boss', 'hold']) { const p = path.join(__dirname, f + '.js'); if (fs.existsSync(p)) require(p); } module.exports = globalThis.AldriaExotics;
