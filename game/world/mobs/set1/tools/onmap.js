// ถ่ายมอนโซน 1 บนแมพจริง ข้างตัวแทนอัศวินสูง 120   ใช้: node game/world/mobs/set1/tools/onmap.js [แมพ] [x] [y] [ไฟล์.jpg]
const fs = require('fs'), { open, zoneOf } = require('../../../tools/page.js'); (async () => {
  const [id = 'z01_f1', x = 60, y = 60, out = '/tmp/onmap.jpg'] = process.argv.slice(2), { p, err, close } = await open({ zones: zoneOf(id) }); if (err.length) throw new Error(err.join('\n'));
  const url = await p.evaluate(async ([id, x, y]) => {
    const M = AldriaMaps, W = AldriaWorld, B = AldriaMobs, m = W.load(id), R = new M.MapRenderer(document.getElementById('c')), set = await B.load('zone' + Number(id.slice(1, 3)), { scale: 2 }), q = m.at(x, y), L = [];
    const put = (i, dx, dy, a, k) => { const t = set.make(set.names[i]); t.face(a); if (k) { t.play('windup', { skill: k }); t.st.t = t.st.dur * 0.7; } else { t.play('walk'); t.st.t = t.st.dur * 0.3; } L.push([t, dx, dy]); };
    put(0, -330, 60, 0.7); put(0, -420, -80, 0.7, 'swoop'); put(0, -250, 200, -0.7); put(1, 200, -180, 2.4); put(1, 90, 230, 2.4, 'poison_pool'); put(2, 230, 60, 2.4); put(2, -110, -210, 0.7, 'charge'); put(3, -480, 260, 0.7); put(4, 430, 200, 2.4); L.sort((a, b) => a[2] - b[2]);
    R.auto = false; R.quality = 1; R.resize(1280, 720, 1); R.setMap(m, new M.Fog(m));
    const o = { x: q.x, y: q.y, size: 1, player: (g, sx, sy, s) => { for (const [t, dx, dy] of L) t.draw(g, sx + dx * s, sy + dy * 0.5 * s, s); g.fillStyle = '#c0392b'; g.beginPath(); g.ellipse(sx, sy - 45 * s, 17 * s, 45 * s, 0, 0, 7); g.fill(); g.fillStyle = '#ffd9b8'; g.beginPath(); g.arc(sx, sy - 98 * s, 22 * s, 0, 7); g.fill(); } };
    for (let i = 0; i < 40; i++) { R.budget = 99; R.draw(Object.assign({}, o, { dt: 0.05 })); } return document.getElementById('c').toDataURL('image/jpeg', 0.9);
  }, [id, +x, +y]); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log(out, err.length ? err : 'ไม่มีข้อผิดพลาด'); await close();
})().catch(e => { console.error(e); process.exit(1); });
