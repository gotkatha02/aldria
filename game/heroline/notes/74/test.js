// test.js — ใบ 74: ชุดทุกแบบบนตัวใหม่ ทุกท่า ไม่เปิดเบราว์เซอร์   node game/heroline/notes/74/test.js
const vm = require('vm'), { worn, read } = require('../../tools/lib.js'), L = require('../../src'), H = globalThis.AldriaHeroes; globalThis.self = globalThis; for (const f of worn()) vm.runInThisContext(read(f), { filename: f });
const G = globalThis.AldriaGear, SETS = Object.entries(G.SETS).filter(([n, s]) => !n.startsWith('หมวก/') && (s.top || s.bottom)), SINS = Object.keys(H.SINS), S = L.SLOT; let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c && ++bad < 25) console.log('  ผิด:', t); };
let capes = 0, most = 0, far = [0, '']; const len = (b, o, k, c) => Math.hypot(b[o + k] - c[0], b[o + k + 1] - c[1], b[o + k + 2] - c[2]);
SETS.forEach(([name, s], i) => {
  const h = L.create({ sin: SINS[i % 7], weapon: H.DATA.weapons[i % 30].id }), w = {}; for (const q of ['top', 'bottom']) if (s[q]) w[q] = name; G.wear(h, w); const seen = new Set(), rest = {}; let still = 0;
  for (const c of ['idle', 'walk', 'run', 'ready', 'combo1', 'combo2', 'combo3', 'cast', 'channel', 'hurt', 'dodge', 'sit', 'down']) for (const u of [0.1, 0.45, 0.8]) for (const a of [0, 0.9, Math.PI / 2, 2.4]) {
    h.play(c); h.armed = h.holds(c); const P = L.poseOf(H, h, h.clip, u, h.armed), t = `${name} ${c} ${u}`, box = [1e3, 1e3, -1e3, -1e3], ca = Math.cos(a), sa = Math.sin(a); h.suitOf = null; h.kit.room(P, ca, sa, box); const K = h.suitOf, b = K.b;
    ok(K.n > 0 && K.n < H.MAX, 'จำนวนชิ้น ' + t); most = Math.max(most, K.n); let fine = true; for (let j = 0; j < K.n * 32; j++) if (!Number.isFinite(b[j])) { fine = false; break; } ok(fine, 'เลขพัง ' + t); ok(box.every(Number.isFinite) && box[2] > box[0] && box[2] - box[0] < 420 && box[3] - box[1] < 420, 'กรอบ ' + t + ' ' + box.map(Math.round));
    seen.add(!!K.cape); let m = 0; const mid = [0, 0, 0]; let q = 0; for (let j = 0; j < K.n; j++) { const o = j * 32; if (b[o + 23] === S.top || b[o + 23] === S.bottom) { for (let k = 0; k < 3; k++) mid[k] += b[o + 28 + k]; q++; } } for (let k = 0; k < 3; k++) mid[k] /= q || 1; for (let j = 0; j < K.n; j++) { const o = j * 32; if (b[o + 23] === S.top || b[o + 23] === S.bottom) m = Math.max(m, len(b, o, 28, mid)); } if (c === 'idle') still = Math.max(still, m); else if (m / still > far[0]) far = [m / still, t]; ok(m < still * 1.9 + 6, 'ชิ้นส่วนหลุดไปไกล ' + t + ' ' + m.toFixed(0) + ' ตอนยืน ' + still.toFixed(0));
    if (a === 0.9 && c !== 'down') { const r = rest[c] || (rest[c] = []); r.push(K.n); }
  }
  ok(seen.size === 1, 'ผ้าคลุมโผล่บ้างหายบ้าง ' + name); if (seen.has(true)) capes++;
});
// ตารางผ้าคลุม: ชื่อชุดมีจริง และแบบชายกับตราที่ใช้มีตัววาดจริง
const src = read('heroline/src/body.js'), HEM = src.match(/HEM = \{([\s\S]*?)\n  \}/), names = x => new Set([...x.matchAll(/(\w+):/g)].map(m => m[1])); for (const [k, v] of Object.entries(L.CLOAKS)) { ok(G.SETS[k], 'ไม่มีชุด ' + k); if (HEM && v.hem) ok(names(HEM[1]).has(v.hem), 'ไม่มีชาย ' + v.hem); if (v.mark) ok(new RegExp(`\\b${v.mark}[:(]`).test(src), 'ไม่มีตรา ' + v.mark); }
console.log(`ชุด ${SETS.length} แบบ มีผ้าคลุม ${capes} ผืน ชิ้นมากสุด ${most} จาก ${H.MAX}  ชิ้นที่กางออกไกลสุดเทียบตอนยืน ${far[0].toFixed(2)} เท่า (${far[1]})`); console.log(bad ? `ไม่ผ่าน ${bad} จาก ${n}` : `ผ่านทั้งหมด ${n} ข้อ`); process.exit(bad ? 1 : 0);
