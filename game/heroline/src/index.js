// node: require('./game/heroline/src')  ท่าและเวลาใช้ได้โดยไม่ต้องมีจอ
require('../../heroes/src'); for (const f of ['pen', 'sins', 'pose', 'gear', 'suit', 'suit_fix', 'cap', 'cap_fix', 'keys', 'keys_near', 'keys_two', 'keys_far', 'keys_magic', 'acts', 'body', 'head', 'hero', 'ride']) require('./' + f + '.js'); module.exports = globalThis.AldriaHeroLine;
