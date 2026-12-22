// mixdown.js — ผสมเพลงเป็นสเตอริโอใน node ให้ใกล้กับที่ตัวเล่นจริงทำ ใช้ในเทสต์และ render.js
const D = require('../src/dsp.js'), I = require('../src/instruments.js'), Q = require('../src/seq.js');
const cache = new Map(), get = (ins, m, sr) => { const k = ins + ':' + I.rootOf(ins, m) + ':' + sr; if (!cache.has(k)) cache.set(k, I.sample(ins, m, sr)); return cache.get(k); };

// ก้อง: คูณในโดเมนความถี่ทีละก้อน
function convolve(x, h) {
  let n = 1; while (n < h.length * 2) n <<= 1; const B = n - h.length + 1, hr = new Float64Array(n), hi = new Float64Array(n), o = new Float32Array(x.length); hr.set(h); D.fft(hr, hi);
  for (let s = 0; s < x.length; s += B) { const re = new Float64Array(n), im = new Float64Array(n), e = Math.min(B, x.length - s); let any = 0; for (let i = 0; i < e; i++) { re[i] = x[s + i]; any += Math.abs(re[i]); } if (!any) continue; D.fft(re, im); for (let i = 0; i < n; i++) { const a = re[i] * hr[i] - im[i] * hi[i], b = re[i] * hi[i] + im[i] * hr[i]; re[i] = a; im[i] = -b; } D.fft(re, im); const m = Math.min(n, o.length - s); for (let i = 0; i < m; i++) o[s + i] += re[i] / n; }
  return o;
}
// ผสมช่วงช่อง [from, to) ของเพลง T ที่ความเข้ม I  only = เลือกบางแทร็ก
function mixdown(T, inten, from, to, sr, { only, tail = 0, dry } = {}) {
  const n = Math.ceil((to - from) * T.spb * sr + tail * sr), out = [new Float32Array(n), new Float32Array(n)], send = [new Float32Array(n), new Float32Array(n)], ech = [new Float32Array(n), new Float32Array(n)], lv = [];
  T.tracks.forEach((tr, ti) => {
    if (only && !only.includes(ti)) return; const g = Q.layer(tr, inten) * D.db(tr.v); if (g < 1e-4) return; const L = new Float32Array(n), R = new Float32Array(n), x = (tr.pan + 1) * Math.PI / 4, gl = Math.cos(x), gr = Math.sin(x);
    for (const { t, q, L: loop } of tr.kind === 'bed' ? [{ t: from, q: tr.notes[0], L: 0 }] : Q.events(T, tr, from, to)) {
      const s = get(tr.ins, q.m, sr), A = s.ch[0], B = s.ch[1] || A, k = s.sr / sr, end = Math.pow(2, (q.m - s.root) / 12) * k * (q.k || 1), r0 = q.sl == null ? end : end * Math.pow(2, (q.sl - q.m) / 12), i0 = Math.round(((t - from) * T.spb + (q.dt || 0)) * sr), hold = q.n * T.spb * sr, rel = Math.max(.012, s.rel) * sr, att = s.att * sr, drm = tr.kind === 'drm', N = A.length, st = !!s.ch[1]; let p = s.loop ? (loop * 7919 + t * 131 + q.m * 977) % N : 0;
      for (let i = 0; i0 + i < n; i++) {
        let e = i < att ? i / att : 1; if (!drm && i > hold) { e *= Math.exp(-(i - hold) / rel * 3); if (e < .001) break; } const a = Math.floor(p), u = p - a; if (s.loop) { if (p >= N) { p -= N; continue; } } else if (a + 1 >= N) break;
        const b = a + 1 < N ? a + 1 : 0, l = A[a] + (A[b] - A[a]) * u, r = st ? B[a] + (B[b] - B[a]) * u : l, w = e * q.v, j = i0 + i; if (j >= 0) { L[j] += l * w * (st ? Math.min(1, gl * 1.414) : gl); R[j] += r * w * (st ? Math.min(1, gr * 1.414) : gr); }
        const gt = q.sl == null ? 1 : Math.min(1, i / (.11 * sr)); p += q.sl == null ? end : r0 * Math.pow(end / r0, gt);
      }
    }
    let e2 = 0; for (let i = 0; i < n; i++) { L[i] *= g; R[i] *= g; out[0][i] += L[i]; out[1][i] += R[i]; send[0][i] += L[i] * tr.rev; send[1][i] += R[i] * tr.rev; ech[0][i] += L[i] * tr.ech; ech[1][i] += R[i] * tr.ech; e2 += L[i] * L[i] + R[i] * R[i]; } lv.push([tr.ins, tr.on, 10 * Math.log10(e2 / n + 1e-12)]);
  });
  if (!dry) { const d = Math.round(T.song.echo.t * T.spb * sr); for (let c = 0; c < 2; c++) { let lp = 0; const x = ech[c]; for (let i = d; i < n; i++) { lp += .3 * (x[i - d] - lp); x[i] += lp * T.song.echo.fb; if (i >= d) { out[c][i] += lp; send[c][i] += lp * .3; } } } const ir = D.space(sr, T.song.space); for (let c = 0; c < 2; c++) { const w = convolve(send[c], ir[c]); for (let i = 0; i < n; i++) out[c][i] += w[i]; } }
  const tg = D.db(T.song.gain || 0); for (const c of out) for (let i = 0; i < n; i++) c[i] *= tg; return { ch: out, lv };
}
function wav(ch, sr) { const n = ch[0].length, b = Buffer.alloc(44 + n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40); for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) b.writeInt16LE(Math.round(D.clamp((ch[c] || ch[0])[i], -1, 1) * 32767), 44 + i * 4 + c * 2); return b; }
module.exports = { mixdown, wav, convolve, get, cache };
