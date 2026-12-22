// keys_far.js — ยิง ขว้าง และอาวุธเส้น: bow xbow pistol shotgun star whip thread puppet   วิธีเขียนอยู่ที่หัวไฟล์ keys.js   ตรวจ: node game/heroline/tools/holds.js check bow,xbow,pistol,shotgun,star,whip,thread,puppet
(function (root) {
  const K = root.AldriaHeroLine.KEYS;

  // ---- ของที่ใช้ร่วมกัน
  // เส้นสว่างด้านรับแสง ถัดจากเส้นขอบเข้าไปนิดหนึ่ง: อาวุธสีเข้มแยกจากชุดได้ทุกทรง เพราะคิดจากภาพอาวุธจริง   far = รัศมีที่อาวุธยื่นจากมือ
  const L = root.AldriaHeroLine, pads = [], pad = (n, w) => { const c = pads[n] || (pads[n] = document.createElement('canvas')); c.width = c.height = w; return c.getContext('2d'); };
  const rim = (g, i, color, alpha, far) => {
    const r = far || 56, S = i.S, w = Math.ceil(r * 2 * S), a = pad(0, w), b = pad(1, w); a.setTransform(S, 0, 0, S, w / 2, w / 2); L.blit(i.H, i.h, a, L.model(i.H, i.h, i.w, i.ca, i.sa), 0, 0, S, L.K[0] * L.BIG * (i.h.w.kit.size || 1));
    const put = (m, d) => { b.globalCompositeOperation = m; b.drawImage(a.canvas, d * S, d * S); }; put('source-over', 0); put('source-in', 1.15); put('destination-out', 2.1); b.globalCompositeOperation = 'source-in'; b.fillStyle = color; b.fillRect(0, 0, w, w); g.globalAlpha = alpha; g.drawImage(b.canvas, i.x - r, i.y - r, r * 2, r * 2); g.globalAlpha = 1;
  };
  // ประกายสี่แฉก: r = ความยาวแฉก
  const glint = (g, i, q, r) => {
    const c = i.h.lk.star, f = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], r * 1.1); f.addColorStop(0, c + 'cc'); f.addColorStop(0.4, c + '55'); f.addColorStop(1, c + '00'); g.fillStyle = f; g.beginPath(); g.arc(q[0], q[1], r * 1.1, 0, 7); g.fill();
    g.fillStyle = '#fffdf2'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, d = k % 2 ? r * 0.17 : k % 4 ? r * 0.72 : r; g[k ? 'lineTo' : 'moveTo'](q[0] + Math.sin(a) * d, q[1] - Math.cos(a) * d); } g.closePath(); g.fill();
  };

  // ธนู: นักแม่นธนูใจเย็น  แขนซ้ายเหยียดสุด ศอกขวาไปหลังสุด อกเปิด = ตัว T   ปล่อยแล้วมือดีดเปิดออก คันพลิกคว่ำ
  K.bow = { size: 1.24,
    ready: [
      { t: 0.2, L: [-6, -29, 28], D: [-18, -12], R: -18, e: 58, feet: 'side', lean: 5, z: -7.4, yaw: -52, tw: -12, st: { pull: 7, arrow: 1 } },
      { t: 0.2, L: [-6, -27, 28], D: [-18, -10], R: -18.6, e: 57, feet: 'side', lean: 4, z: -6.4, yaw: -52, tw: -13, st: { pull: 7.5, arrow: 1 } },
      { t: 0.2, L: [-6, -31, 28], D: [-18, -14], R: -17.4, e: 59, feet: 'side', lean: 6, z: -8.4, yaw: -52, tw: -11, st: { pull: 6.5, arrow: 1 } } ],
    moves: [
      [ // ยิงตรง: ยกขึ้น น้าวสุดแขน ค้างเล็ง ปล่อย
        { t: 0.09, L: [-6, -10, 29], D: [-16, 4], R: -18, e: 48, feet: 'side', lean: 3, z: -6, yaw: -56, tw: -10, st: { pull: 7, arrow: 1 } },
        { t: 0.11, L: [-5, -7, 30], D: [-19, 3], R: -31, e: 48, feet: 'side', lean: -2, z: -7, y: -1, yaw: -58, tw: -14, st: { pull: 16, arrow: 1 } },
        { t: 0.08, L: [-5, -7, 30], D: [-19, 3], R: -33, e: 48, feet: 'side', lean: -4, z: -7.6, y: -1.4, yaw: -59, tw: -16, st: { pull: 17.4, arrow: 1 } },
        { t: 0.07, L: [-4, -6, 30], D: [-14, -2], R: [138, 0, 20.6], e: 46, feet: 'side', lean: 5, z: -7, yaw: -62, tw: -18, fx: 'arrow', st: { pull: 0, arrow: 0 } },
        { t: 0.12, L: [-10, -14, 29], D: [-16, -40], R: [120, -18, 19], e: 66, feet: 'side', lean: 7, z: -7.4, yaw: -58, tw: -12, st: { pull: 0, arrow: 0 } } ],
      [ // ยิงรัวสองดอก: ก้าวย่อต่ำ คันนอนขวาง แล้วลุกขึ้นยิงซ้ำ
        { t: 0.08, L: [-6, -20, 28], D: [-14, 6], R: -25, e: 82, feet: 'lungeL', lean: 13, z: -11, yaw: -54, tw: -8, st: { pull: 12, arrow: 1 } },
        { t: 0.07, L: [-4, -18, 29], D: [-16, 5], R: -31, e: 84, feet: 'lungeL', lean: 9, z: -12.4, yaw: -56, tw: -14, st: { pull: 16, arrow: 1 } },
        { t: 0.06, L: [-4, -17, 29], D: [-10, 10], R: [128, -16, 20], e: 82, feet: 'lungeL', lean: 15, z: -12, yaw: -56, tw: -12, fx: 'arrow', st: { pull: 0, arrow: 0 } },
        { t: 0.08, L: [-5, -5, 30], D: [-19, 3], R: -31, e: 52, feet: 'lungeL', lean: 4, z: -9, yaw: -58, tw: -16, st: { pull: 16, arrow: 1 } },
        { t: 0.06, L: [-4, -4, 30], D: [-12, 6], R: [138, 6, 20.6], e: 50, feet: 'lungeL', lean: 12, z: -9, yaw: -62, tw: -18, fx: 'arrow', st: { pull: 0, arrow: 0 } },
        { t: 0.1, L: [-10, -20, 28], D: [-14, -36], R: [112, -24, 18], e: 72, feet: 'lungeL', lean: 11, z: -10, yaw: -56, tw: -12, st: { pull: 0, arrow: 0 } } ],
      [ // ฝนธนู: คุกเข่า เอนหลังเล็งฟ้า ค้าง แล้วปล่อยทั้งตัว
        { t: 0.12, L: [-14, -36, 26], D: [-16, -30], R: -16, e: 60, feet: 'kneel', lean: 17, z: -15, yaw: -50, tw: -8, st: { pull: 5, arrow: 1 } },
        { t: 0.14, L: [-40, 5, 30], D: [-54, 29], R: -28, e: 58, feet: 'kneel', lean: -3, z: -15, yaw: -30, tw: -10, st: { pull: 13, arrow: 1 } },
        { t: 0.18, L: [-40, 8, 30], D: [-56, 34], R: -33, e: 58, feet: 'kneel', lean: -11, z: -17, y: -1, yaw: -30, tw: -14, st: { pull: 17, arrow: 1 } },
        { t: 0.07, L: [-36, 17, 30], D: [-44, 43], R: [128, -30, 20.6], e: 52, feet: 'kneel', lean: -3, z: -12.6, yaw: -40, tw: -12, fx: 'rain', cape: 48, st: { pull: 0, arrow: 0 } },
        { t: 0.2, L: [-24, 4, 29], D: [-26, -14], R: [116, -38, 19], e: 74, feet: 'kneel', lean: 5, z: -14, yaw: -46, tw: -12, st: { pull: 0, arrow: 0 } } ] ],
    cast: [
      { t: 0.14, L: [-24, -38, 25], D: [-26, -30], R: -16, e: 58, feet: 'side', lean: 17, z: -13, yaw: -40, tw: -8, st: { pull: 5, arrow: 1 } },
      { t: 0.1, L: [-62, 14, 30], D: [-74, 32], R: -32, e: 58, feet: 'wide', lean: -6, z: -6, yaw: -16, tw: -8, cape: 34, st: { pull: 16, arrow: 1 } },
      { t: 0.11, L: [-62, 22, 30], D: [-66, 46], R: [112, -30, 20.6], e: 50, feet: 'wide', lean: -12, z: -3, yaw: -18, tw: -4, fx: 'cast', cape: 48, st: { pull: 0, arrow: 0 } },
      { t: 0.23, L: [-56, 4, 29], D: [-54, 8], R: [104, -40, 19], e: 64, feet: 'wide', lean: -2, z: -6, yaw: -24, tw: -8, cape: 40, st: { pull: 0, arrow: 0 } } ],
    channel: [
      { t: 0.6, L: [-62, 11, 30], D: [-74, 28], R: -31, e: 60, feet: 'wide', lean: -5, z: -8.8, yaw: -16, tw: -8, cape: 32, st: { pull: 15.4, arrow: 1 } },
      { t: 0.6, L: [-62, 13, 30], D: [-74, 30], R: -33, e: 60, feet: 'wide', lean: -7, z: -7.2, yaw: -16, tw: -10, cape: 48, st: { pull: 17, arrow: 1 } } ],
    hold: { a: [16, 36], f: [56, 30], D: [-46, 18, 66], s: 0.3, b: 5, w: { a: [10, 28], f: [40, 22], D: [-46, 14, 62] } },
    // ศอกขวายกขึ้นแนวเดียวกับลูกธนูตอนน้าวสาย
    pose(p, i) { const u = p.st && p.v[40] > 0.01 ? p.v[40] * Math.min(1, (p.st.pull || 0) / 9) : 0; if (u > 0) { const V = i.V, d = V.mv(V.mq(p.q), [0, 0, -1]), e = [d[0] * 0.6 + 0.8, d[1] * 0.6 - 0.3, d[2] * 0.6 + 0.25]; for (let k = 0; k < 3; k++) p.v[31 + k] += (e[k] - p.v[31 + k]) * u; } return p; },
    draw(g, i) { rim(g, i, '#fff3d6', 0.95); const s = i.w.st, u = s.arrow > 0.5 ? ((s.pull || 0) - 10) / 7 : 0; if (u > 0) glint(g, i, i.on(22 - s.pull, 0), 4 + 7 * u + (i.P.clip === 'channel' ? 2 * Math.sin(i.P.u * Math.PI * 4) : 0)); } };

})(typeof self !== 'undefined' ? self : globalThis);
