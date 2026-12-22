// sins.js — หน้าตาของอัศวินเจ็ดบาป: สี ผม ตา และชิ้นชุดของแต่ละคน   สีบาป เพศ และอาวุธประจำตัวตรงกับ AldriaHeroes.SINS
// ช่องชุด: chest ตัวเสื้อ · skirt ชายเสื้อ · sh เกราะไหล่ [ซ้ายจอ, ขวาจอ] · arm ปลอกแขน · leg ขา · back ของข้างหลัง · neck คอ · ex ของติดตัว
(function (root) {
  const L = root.AldriaHeroLine;
  L.SINS = {
    wrath: { hair: '#b0582f', style: 'spiky', skin: '#f0c8a4', c: '#bd4038', c2: '#5b2a35', trim: '#e0ab55', steel: '#d3cfd0', under: '#453842', leather: '#6d4a38', eye: '#c2562c', star: '#ff6a4a',
      look: 'fierce', chest: 'plate', skirt: 'plate', sh: ['plate', 'plate'], arm: 'steel', leg: 'steel', back: 'torn', neck: 'collar', ex: ['scar'] },
    pride: { hair: '#dcdcf0', style: 'long', skin: '#f5d6bd', c: '#7a63bd', c2: '#40376a', trim: '#e6c070', steel: '#e2e0ee', under: '#3b3452', leather: '#5f4a58', eye: '#7a5fd0', star: '#c3a4ff',
      look: 'proud', chest: 'plate', skirt: 'coat', sh: ['plate', 'plate'], arm: 'steel', leg: 'steel', back: 'royal', neck: 'fur', ex: ['circlet'] },
    lust: { fem: true, hair: '#9c4a68', style: 'wave', skin: '#f7d3bc', c: '#d65a88', c2: '#7c3259', trim: '#f0c078', steel: '#f0e2e6', under: '#54304a', leather: '#7e4650', eye: '#c2407a', star: '#ff8ec0',
      look: 'sweet', chest: 'corset', skirt: 'ruffle', sh: ['puff', 'puff'], arm: 'glove', leg: 'heel', back: 'bow', neck: 'ribbon', ex: ['flower'] },
    sloth: { hair: '#c39a6b', style: 'part', skin: '#f2cfae', c: '#4a9dbb', c2: '#2f5a7c', trim: '#f1d38a', steel: '#e6e2d8', under: '#46506e', leather: '#7d5f4a', eye: '#3f8fb0', star: '#7fe4ff',
      look: 'sleepy', chest: 'wrap', skirt: 'robe', sh: ['none', 'none'], arm: 'wide', leg: 'boot', back: 'quilt', neck: 'none', ex: ['mask', 'pillow'] },
    gluttony: { hair: '#7c4a30', style: 'fluff', skin: '#e8b78c', c: '#dc8236', c2: '#8a4526', trim: '#f3cf7c', steel: '#cfccc8', under: '#5a4636', leather: '#93603c', eye: '#9a5a22', star: '#ffb14e',
      look: 'merry', chest: 'apron', skirt: 'zig', sh: ['plate', 'none'], arm: 'leather', leg: 'puffy', back: 'pot', neck: 'scarf', ex: ['band', 'spoon'] },
    greed: { fem: true, hair: '#efc25e', style: 'pony', skin: '#f3cba6', c: '#d2a62c', c2: '#5d4530', trim: '#ffe08a', steel: '#f4ead2', under: '#3f3a44', leather: '#6b4632', eye: '#c08a18', star: '#ffe15a',
      look: 'sly', chest: 'vest', skirt: 'coat', sh: ['none', 'plate'], arm: 'leather', leg: 'boot', back: 'half', neck: 'jabot', ex: ['coins', 'purse'] },
    envy: { fem: true, hair: '#3a7a68', style: 'bob', skin: '#eccbb4', c: '#3f9a5c', c2: '#24483f', trim: '#cfc27a', steel: '#b9c4bc', under: '#2f3b3c', leather: '#4c4a3c', eye: '#3fae5a', star: '#8dff9c',
      look: 'side', chest: 'leather', skirt: 'zig', sh: ['none', 'none'], arm: 'wrap', leg: 'wrap', back: 'hood', neck: 'mask', ex: ['pin'] }
  };
  // ทรงผมที่เรียกด้วย set({ hair }) ของระบบเดิม 6 ทรง -> ทรงของชุดนี้
  L.HAIR = { spiky: 'spiky', part: 'part', knot: 'fluff', long: 'long', pony: 'pony', bob: 'bob' };
  // look ของระบบเดิม -> หน้าตาที่วาด   สีหรือผมที่ผู้เล่นตั้งเองมาก่อนเสมอ
  L.lookOf = (look, S) => {
    const d = S[look.sin] || {}, q = Object.assign({}, L.SINS[d.id] || L.SINS.wrath, { id: d.id }); if (look.sex && look.sex !== d.sex) q.fem = look.sex === 'f'; if (look.hair && look.hair !== d.hair) q.style = L.HAIR[look.hair] || q.style; if (look.hairColor && look.hairColor !== d.hairColor) q.hair = look.hairColor;
    if (look.color && look.color !== d.color) { q.c = look.color; q.c2 = L.M.mix(look.color, '#2b1b4d', 0.5); q.star = L.M.mix(look.color, '#ffffff', 0.4); } return q;
  };
})(typeof self !== 'undefined' ? self : globalThis);
