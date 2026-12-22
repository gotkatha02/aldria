// เงาดำ 64 พิกเซลของสองชื่อในชนิดเดียวกันต่างกันกี่ส่วน: node game/weapons/tools/apart.js ดาบ [เกณฑ์]   พิมพ์คู่ที่คล้ายที่สุด
const { names, shade, apart } = require('./sheet.js');
function near(kind) { const L = names(kind).map(n => [n, shade(kind, n)]), R = []; for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) R.push([apart(L[i][1], L[j][1]), L[j][0], L[i][0]]); return R.sort((a, b) => a[0] - b[0]); }
module.exports = { near }; if (require.main === module) for (const k of process.argv[2].split(',')) { const R = near(k), lim = +process.argv[3] || 0.12; console.log(k, 'ใกล้สุด', R[0][0].toFixed(3)); for (const r of R.filter(q => q[0] < lim).slice(0, 14)) console.log('  ', r[0].toFixed(3), r[1], '·', r[2]); }
