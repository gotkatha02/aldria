// level.js — ตั้งความดังของแต่ละแทร็กให้สมดุลกันด้วยการวัด ไม่ใช่กะเอา:  node game/audio/tools/level.js [เพลง,เพลง] [--write]
// วัดความดัง (ถ่วงน้ำหนักแบบหู ช่วง 0.1 วิ เปอร์เซ็นไทล์ที่ 95) ของแทร็กเดี่ยวๆ แล้วปรับ v ให้ได้ตามบทบาท: ทำนองหลัก = 0 dB ที่เหลือเทียบกับทำนอง
const fs = require('fs'), path = require('path'), D = require('../src/dsp.js'), Q = require('../src/seq.js'), M = require('./mixdown.js'), F = path.join(__dirname, '../src/songs.js'), { SONGS } = require(F), LEAD = -23, SR = 32000;
const ROLE = { bed: -15, taiko: -1.5, odaiko: -1, kick: -2, stomp: -4, snare: -4, clap: -8, hey: -6, shime: -9, ka: -12, brush: -11, shaker: -16, hat: -16, tamb: -16, kane: -17, crash: -7, whip: -9, anvil: -13, coin: -16, tick: -13, tock: -13, creak: -13, creak2: -13, bamboo: -9, heart: -6, bass: -4, fuzz: -7, pulse: -5, timp: -3, stac: -5.5, strings: -10, choir: -8, oohs: -10, organ: -10, drone: -12, fog: -10, glass: -10, bell: -5, rin: -8 };
const role = tr => tr.w != null ? tr.w : tr.kind === 'bed' ? ROLE.bed : tr.kind === 'mel' ? (tr.har ? -5 : tr.on > .2 ? -1.5 : 0) + (tr.dl ? -7 : 0) : ROLE[tr.ins] != null ? ROLE[tr.ins] : tr.on > .3 ? -9 : -6.5;
function measure(T, ti) {
  const tr = T.tracks[ti], keep = [tr.on, tr.off, tr.turn]; tr.on = 0; tr.off = null; tr.turn = null; const a = tr.kind === 'bed' || !tr.notes.length ? 0 : Math.floor(tr.notes[0].s / T.bar) * T.bar, r = M.mixdown(T, 1, a, Math.min(T.steps, a + T.bar * 40), SR, { only: [ti], dry: true }); [tr.on, tr.off, tr.turn] = keep;
  const w = SR * .1 | 0, k = r.ch.map(c => D.bq(D.bq(c, 'hs', 1681, .707, SR, 4), 'hp', 60, .5, SR)), L = []; for (let i = 0; i + w < k[0].length; i += w >> 1) { let s = 0; for (let j = i; j < i + w; j++) s += k[0][j] * k[0][j] + k[1][j] * k[1][j]; const l = -.691 + 10 * Math.log10(s / w + 1e-12); if (l > -62) L.push(l); } L.sort((a, b) => a - b); return L.length ? L[Math.min(L.length - 1, Math.floor(L.length * .95))] : -99;
}
const pick = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : Object.keys(SONGS), write = process.argv.includes('--write'); let src = fs.readFileSync(F, 'utf8');
for (const id of pick) {
  M.cache.clear(); const T = Q.compile(Object.assign({ id }, SONGS[id], { gain: 0 })), out = T.tracks.map((tr, i) => { const m = measure(T, i), want = LEAD + role(tr); return { ins: tr.ins, on: tr.on, v: tr.v, m, nv: Math.round((tr.v + want - m) * 2) / 2 }; });
  console.log(id, out.map(o => `${o.ins}@${o.on} ${o.v}→${o.nv}`).join('  '));
  if (write) { const a = src.indexOf(`\n    ${id}: {`), b = src.indexOf('\n    },', a); let i = 0; const seg = src.slice(a, b).replace(/\bv: -?[\d.]+/g, () => 'v: ' + out[i++].nv); if (i !== out.length) throw new Error(id + ': จำนวน v ไม่ตรงกับแทร็ก ' + i + '/' + out.length); src = src.slice(0, a) + seg + src.slice(b); }
}
if (write) fs.writeFileSync(F, src);
