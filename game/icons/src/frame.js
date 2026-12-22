// frame.js — กรอบ: ทรงบอกบทบาทของเจม สีขอบบอกธาตุ (เจมไม่มีธาตุใช้สีของบทบาท) พื้นในกรอบเปลี่ยนตามเรื่องของภาพได้
(function (root) {
  'use strict';
  const K = root.AldriaIconKit, { soft, C, poly, mix, rgba, P2, INK, TAU } = K;
  // rim ขอบ  b1 b0 พื้นสว่าง-เข้ม   a b c = สีของแสงและพลังในภาพ อ่อนไปเข้ม
  const T = K.TONE = {
    'กายภาพ': { rim: '#ef6f80', b1: '#c4485b', b0: '#692039', a: '#fff1e2', b: '#ffc2ae', c: '#e2566a' }, 'ไฟ': { rim: '#ff9d45', b1: '#c74a22', b0: '#5f1c22', a: '#fff0a0', b: '#ffb52e', c: '#f0561f' }, 'น้ำ': { rim: '#69c4f7', b1: '#2c7cc4', b0: '#173a72', a: '#e6faff', b: '#8edcf8', c: '#3fa2e6' },
    'ลม': { rim: '#62deb0', b1: '#23896f', b0: '#0f4243', a: '#eafff3', b: '#93f2c6', c: '#37bd8f' }, 'แสง': { rim: '#ffdd66', b1: '#cf9128', b0: '#6e4119', a: '#fffbe2', b: '#ffe67e', c: '#f4b231' }, 'มืด': { rim: '#a988f5', b1: '#5d3ea2', b0: '#26164a', a: '#f0e2ff', b: '#c194fa', c: '#8250d8' },
    'พิษ': { rim: '#b6e35c', b1: '#5a872c', b0: '#26401f', a: '#f1ffbf', b: '#b2e24e', c: '#6fab30' }, 'ดิน': { rim: '#dfac6e', b1: '#8f5e37', b0: '#472b20', a: '#f9e4c0', b: '#dbab6e', c: '#a77240' },
    aura: { rim: '#b7a4ff', b1: '#6a58b4', b0: '#322655', a: '#f3eeff', b: '#cdbcff', c: '#8f77e8' }, buff: { rim: '#ff94bd', b1: '#b84a7c', b0: '#5a2045', a: '#fff0f6', b: '#ffc0d8', c: '#ef6b9f' }, shield: { rim: '#8fbdf0', b1: '#4672ab', b0: '#223a63', a: '#eef7ff', b: '#b4d6f8', c: '#5f97d8' },
    curse: { rim: '#d678dc', b1: '#7f3a92', b0: '#3a1a4c', a: '#fde6ff', b: '#e6a0ee', c: '#b04fc0' }, util: { rim: '#6fd6d0', b1: '#2f8488', b0: '#184450', a: '#e6fffb', b: '#a2efe6', c: '#40b3b0' }, heal: { rim: '#94e8a4', b1: '#3f9160', b0: '#1c4a3c', a: '#f2ffee', b: '#b9f5bd', c: '#59c87c' },
    summon: { rim: '#edb56a', b1: '#9a6234', b0: '#4b2b26', a: '#fff1d6', b: '#f4cd92', c: '#cf8c46' }, move: { rim: '#97dcfa', b1: '#3f86ac', b0: '#1d4566', a: '#f0fbff', b: '#bfeaff', c: '#5cb4dc' }, control: { rim: '#b9c4e8', b1: '#5c6794', b0: '#2b3054', a: '#f2f5ff', b: '#ced7f4', c: '#8a97c8' }, trap: { rim: '#dfac6e', b1: '#8f5e37', b0: '#472b20', a: '#f9e4c0', b: '#dbab6e', c: '#a77240' },
    night: { b1: '#3c4f93', b0: '#171d44' }, blood: { b1: '#a32c3c', b0: '#42101f' }, dusk: { b1: '#8a4a86', b0: '#33184a' }, jade: { b1: '#2f8a6a', b0: '#123f3d' }, sky: { b1: '#4f93c4', b0: '#1f4a7c' }, steel: { b1: '#65718f', b0: '#2c3148' }, ember: { b1: '#b3522c', b0: '#4c1c26' }, plum: { b1: '#6f3f86', b0: '#2d1644' }, gold: { b1: '#c08a2c', b0: '#5c3418' }, storm: { b1: '#3f6f8c', b0: '#182c4c' }, leaf: { b1: '#5b8f3a', b0: '#244423' }, ash: { b1: '#5a4f66', b0: '#231c2f' },
  };
  // ---------------- ทรงกรอบ 12 แบบ
  const ring = f => { const L = []; for (let i = 0; i < 72; i++) { const a = i / 72 * TAU - Math.PI / 2, r = f(a, i); L.push(Math.cos(a) * r, Math.sin(a) * r); } return poly(L); };
  const S = K.SHAPES = {
    attack: k => soft([-45 * k, -45 * k, 45 * k, -45 * k, 45 * k, 45 * k, -45 * k, 45 * k], 14 * k),
    area: k => C(0, 0, 46.5 * k),
    aura: k => ring(a => (44.6 + 2.9 * Math.cos(a * 10)) * k),
    buff: k => soft([0, -50 * k, 46 * k, -19 * k, 43 * k, 45 * k, -43 * k, 45 * k, -46 * k, -19 * k], 13 * k),
    shield: k => { const q = v => Math.round(v * k * 100) / 100; return `M0 ${q(-47)}C${q(12)} ${q(-39)} ${q(28)} ${q(-38)} ${q(44)} ${q(-40)}V${q(2)}C${q(44)} ${q(27)} ${q(22)} ${q(41)} 0 ${q(49)}C${q(-22)} ${q(41)} ${q(-44)} ${q(27)} ${q(-44)} ${q(2)}V${q(-40)}C${q(-28)} ${q(-38)} ${q(-12)} ${q(-39)} 0 ${q(-47)}Z`; },
    summon: k => soft([-25 * k, -43 * k, 25 * k, -43 * k, 49 * k, 0, 25 * k, 43 * k, -25 * k, 43 * k, -49 * k, 0], 10 * k),
    move: k => soft([-30 * k, -43 * k, 49 * k, -43 * k, 30 * k, 43 * k, -49 * k, 43 * k], 11 * k),
    curse: k => ring((a, i) => { const q = Math.abs(((i % 9) + 9) % 9 - 4.5) / 4.5; return (40.5 + 7.6 * q * q) * k; }),
    control: k => soft([-19 * k, -46 * k, 19 * k, -46 * k, 46 * k, -19 * k, 46 * k, 19 * k, 19 * k, 46 * k, -19 * k, 46 * k, -46 * k, 19 * k, -46 * k, -19 * k], 5 * k),
    heal: k => soft([-27 * k, -47 * k, 27 * k, -47 * k, 31 * k, -31 * k, 47 * k, -27 * k, 47 * k, 27 * k, 31 * k, 31 * k, 27 * k, 47 * k, -27 * k, 47 * k, -31 * k, 31 * k, -47 * k, 27 * k, -47 * k, -27 * k, -31 * k, -31 * k], 9 * k),
    trap: k => soft([-30 * k, -44 * k, -17 * k, -36 * k, 0, -46 * k, 17 * k, -36 * k, 30 * k, -44 * k, 48 * k, 44 * k, -48 * k, 44 * k], 7 * k),
    util: k => { const q = v => Math.round(v * k * 100) / 100, r = q(11); return `M${q(-34)} ${q(-45)}H${q(34)}A${r} ${r} 0 0 0 ${q(45)} ${q(-34)}V${q(34)}A${r} ${r} 0 0 0 ${q(34)} ${q(45)}H${q(-34)}A${r} ${r} 0 0 0 ${q(-45)} ${q(34)}V${q(-34)}A${r} ${r} 0 0 0 ${q(-34)} ${q(-45)}Z`; },
  };
  K.SHAPE_TH = { attack: 'โจมตี', area: 'พื้นที่', aura: 'ออร่า', buff: 'บัฟ', shield: 'โล่', summon: 'เรียก', move: 'เคลื่อนที่', curse: 'คำสาป', control: 'ควบคุม', heal: 'ฟื้นพลัง', trap: 'กับดัก', util: 'ช่วยเหลือ' };
  // บทบาทในข้อมูล -> ทรงกรอบ: ท่าโจมตีที่กินพื้นที่เป็นวงกลม ที่เหลือเป็นสี่เหลี่ยมมน
  K.shapeOf = g => ({ aura: 'aura', buff: 'buff', shield: 'shield', summon: 'summon', move: 'move', curse: 'curse', control: 'control', heal: 'heal', trap: 'trap', util: 'util' }[g.role] || (/^วง|โปรย/.test(g.shape_th || '') || g.role === 'dot' ? 'area' : 'attack'));
  K.toneOf = g => T[g.element] || T[(g.element || '').split('/')[0]] || T[g.role] || T.aura;
  const PATH = {}, path = (s, k) => PATH[s + k] || (PATH[s + k] = S[s](k));
  // วาดกรอบกับพื้น  bg: ชื่อโทนพื้น  pat: ลายพื้น rays rings slant dots none
  K.frame = (p, shape, tone, bg, pat) => {
    const c = p.c, b = bg && T[bg] || tone, out = path(shape, 0.93), mid = path(shape, 0.93), inn = path(shape, p.tiny ? 0.83 : 0.81);
    p.s(out, tone.rim, { w: 3.6, sh: 2.6, hi: 1.6 }); void mid; p.f(inn, INK); const w = path(shape, p.tiny ? 0.8 : 0.775); p.inner = w; c.save(); c.clip(P2(w)); const g = c.createRadialGradient(-8, -12, 4, 0, 0, 52); g.addColorStop(0, mix(b.b1, '#fff4d8', 0.16)); g.addColorStop(0.42, b.b1); g.addColorStop(1, b.b0); c.fillStyle = g; c.fillRect(-50, -50, 100, 100);
    const li = rgba('#fff6e0', p.tiny ? 0.07 : 0.085); c.fillStyle = li; const q = pat || { attack: 'slant', area: 'rings', aura: 'rays', move: 'slant', curse: 'rings', buff: 'up', summon: 'rays', heal: 'rays', shield: 'up' }[shape];
    if (q === 'rays') for (let i = 0; i < 9; i++) { const a = i / 9 * TAU - 1.3; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 60, a, a + 0.34); c.fill(); }
    else if (q === 'rings') { c.strokeStyle = li; for (const [r, l] of [[17, 7], [33, 7]]) { c.lineWidth = l; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } }
    else if (q === 'slant') for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(i * 24 - 34, 50); c.lineTo(i * 24 - 25, 50); c.lineTo(i * 24 + 34, -50); c.lineTo(i * 24 + 25, -50); c.fill(); }
    else if (q === 'up') for (const y of [-34, -8, 18, 44]) { c.beginPath(); c.moveTo(0, y - 14); c.lineTo(50, y + 14); c.lineTo(50, y + 23); c.lineTo(0, y - 4); c.lineTo(-50, y + 23); c.lineTo(-50, y + 14); c.fill(); }
    else if (q === 'dots') for (let y = -4; y < 5; y++) for (let x = -4; x < 5; x++) { c.beginPath(); c.arc(x * 12 + (y & 1) * 6, y * 10.5, 2.2, 0, TAU); c.fill(); }
    c.restore();
  };
  if (typeof module !== 'undefined') module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
