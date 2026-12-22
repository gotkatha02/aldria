// kit_temp.js: ตัวชั่วคราวตาม weapons.md ใช้เมื่อยังไม่มี game/weapons/src/kit.js ของใบ 26   มีของจริงแล้วไฟล์นี้ไม่ทำอะไร ลบได้
(function () {
  const W = globalThis.AldriaWeapons = globalThis.AldriaWeapons || { fam: {}, head: {}, one: {} };
  W.family = W.family || ((name, paint) => { W.fam[name] = paint; });
  W.shape = W.shape || ((kind, family, draw) => { (W.head[kind] = W.head[kind] || {})[family] = draw; });
  W.only = W.only || ((kind, name, paint, draw) => { W.one[kind + '/' + name] = { paint, draw }; });
  W.find = W.find || ((kind, name) => W.one[kind + '/' + name] || null);
})();
