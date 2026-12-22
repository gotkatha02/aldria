// clock.js — นาฬิกากับอากาศของโลกเปิด: กี่โมง ฟ้าสีอะไร ฝนจะมาเมื่อไร   กติกาล้วน ไม่แตะ DOM รันใน node ได้
//   ทุกอย่างคิดจากเลขเดียวคือ t (วินาทีที่เล่นอยู่ในโลก เก็บในเซฟ) เปิดเกมใหม่จึงได้ฟ้าเดิมเสมอ ไม่ต้องจำอย่างอื่น
//   AldriaSky.state(โซน, t) -> { hour, light: [r, g, b] คูณสีทั้งจอ, lamp 0-1 ไฟติดแค่ไหน, kind, rain, snow, fog, ... }
(function (root) {
  'use strict'; const S = root.AldriaSky = root.AldriaSky || {};
  const C = S.C = {
    DAY: 24 * 60,       // หนึ่งวันในเกม = กี่วินาทีจริง
    SLOT: 210,          // อากาศเปลี่ยนทุกกี่วินาที
    BLEND: 16,          // ค่อยๆ เปลี่ยนกี่วินาที
    START: 8.5,         // เกมใหม่เริ่มกี่โมง
    WET: [24, 80], COVER: [55, 120],      // [เปียกหรือขาวเต็มที่ในกี่วินาที, แห้งหรือละลายหมดในกี่วินาที]
  };
  // เวลาจริงกับเวลาในเกม [ส่วนของวัน, โมง]   กลางวันยาวสุด กลางคืนราว 6 นาทีครึ่ง
  const DIAL = [[0, 5], [0.075, 7], [0.625, 17], [0.725, 19.5], [1, 29]];
  // สีของฟ้าตามชั่วโมง ใช้คูณทั้งจอ
  const SUN = S.SUN = [[0, 0.36, 0.42, 0.74], [4, 0.37, 0.43, 0.75], [5, 0.48, 0.48, 0.78], [6, 0.82, 0.68, 0.76], [7, 1, 0.88, 0.79], [8.5, 1, 1, 1], [16, 1, 1, 1], [17, 1, 0.93, 0.79], [18, 0.99, 0.77, 0.62], [19, 0.77, 0.58, 0.69], [20, 0.48, 0.48, 0.77], [21.2, 0.36, 0.42, 0.74], [24, 0.36, 0.42, 0.74]];
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k);
  const h1 = (a, b) => { let h = Math.imul((a | 0) * 374761393 + (b | 0) * 668265263 + 982451653, 1274126177); h ^= h >>> 15; h = Math.imul(h, 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
  const table = (T, x, i) => { let k = 1; while (k < T.length - 1 && T[k][0] < x) k++; const a = T[k - 1], b = T[k]; return lerp(a[i], b[i], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); };

  S.hour = t => table(DIAL, (((t / C.DAY) % 1) + 1) % 1, 1) % 24;
  S.day = t => Math.floor((t + C.DAY * 0) / C.DAY) + 1;
  // เวลา t ของวันที่ day ตอน hour โมง   hour น้อยกว่า 5 คือหลังเที่ยงคืนของวันนั้น
  S.at = (day, hour) => { const h = hour < 5 ? hour + 24 : hour; let k = 1; while (k < DIAL.length - 1 && DIAL[k][1] < h) k++; const a = DIAL[k - 1], b = DIAL[k]; return (day - 1 + lerp(a[0], b[0], (h - a[1]) / (b[1] - a[1]))) * C.DAY; };
  // เช้าวันถัดไป (นอนโรงแรม)   ตื่น 7 โมง
  S.morning = t => { const d = S.day(t); return S.at(S.hour(t) >= 5 && S.hour(t) < 6.5 ? d : d + 1, 7); };
  S.part = hour => (hour < 5 || hour >= 20 ? 'night' : hour < 8 ? 'dawn' : hour < 17 ? 'day' : 'dusk');

  // ------------------------------------------------------------ อากาศแต่ละแบบ   gray = ฟ้าครึ้มแค่ไหน  wind = ลมพัดไปทางซ้ายกี่พิกเซลต่อวินาที
  const KIND = S.KIND = {
    clear: { name: 'แจ่มใส' }, cloudy: { name: 'เมฆมาก', gray: 0.5, wind: 20 }, gust: { name: 'ลมแรง', leaf: 1, gray: 0.1, wind: 260 },
    drizzle: { name: 'ฝนปรอย', gray: 0.5, rain: 0.34, wind: 40 }, rain: { name: 'ฝนตก', gray: 0.78, rain: 0.72, wind: 90 }, storm: { name: 'พายุฝน', gray: 1, rain: 1, wind: 230, bolt: 1 },
    snow: { name: 'หิมะตก', gray: 0.36, snow: 0.62, wind: 30 }, blizzard: { name: 'พายุหิมะ', gray: 0.6, snow: 1, wind: 330, fog: 0.4 },
    fog: { name: 'หมอกลง', gray: 0.3, fog: 1, wind: 14 }, sand: { name: 'พายุทราย', gray: 0.3, dust: 1, wind: 460 }, ash: { name: 'เถ้าปลิว', gray: 0.55, ash: 1, wind: 60 },
    stars: { name: 'คืนฝนดาว', star: 1 }, aurora: { name: 'แสงเหนือ', aurora: 1 }, fireflies: { name: 'คืนหิ่งห้อย', fly: 1 }, plankton: { name: 'คืนน้ำเรืองแสง', fly: 1, aurora: 0.5 },
  };
  const KEYS = ['gray', 'rain', 'snow', 'fog', 'dust', 'ash', 'leaf', 'star', 'aurora', 'fly', 'bolt', 'wind'];
  // อากาศของแต่ละโซน [แบบ, น้ำหนัก, ช่วง]   n = เฉพาะกลางคืน  d = เฉพาะกลางวัน  m = ใกล้รุ่งถึงสาย
  const CLIMATE = S.CLIMATE = {
    0: [['clear', 38], ['cloudy', 14], ['gust', 8, 'd'], ['drizzle', 8], ['rain', 12], ['fog', 26, 'm'], ['snow', 11], ['stars', 34, 'n'], ['fireflies', 16, 'n']],
    1: [['clear', 34], ['cloudy', 10], ['gust', 18, 'd'], ['drizzle', 8], ['rain', 14], ['storm', 6], ['fog', 26, 'm'], ['snow', 8], ['fireflies', 46, 'n']],
    2: [['clear', 24], ['drizzle', 18], ['rain', 18], ['fog', 24], ['fireflies', 40, 'n']],
    3: [['clear', 40], ['cloudy', 10], ['gust', 14], ['rain', 12], ['storm', 12], ['fog', 18, 'm'], ['stars', 26, 'n']],
    4: [['clear', 48], ['sand', 22], ['cloudy', 6], ['drizzle', 4], ['stars', 46, 'n']],
    5: [['clear', 28], ['gust', 24], ['cloudy', 10], ['drizzle', 12], ['rain', 10], ['fog', 26, 'm'], ['snow', 14], ['stars', 14, 'n']],
    6: [['clear', 16], ['fog', 26], ['drizzle', 18], ['rain', 18], ['storm', 8], ['fireflies', 50, 'n']],
    7: [['clear', 22], ['snow', 36], ['blizzard', 16], ['cloudy', 8], ['aurora', 70, 'n']],
    8: [['clear', 26], ['cloudy', 24], ['ash', 14], ['rain', 14], ['drizzle', 12], ['storm', 6]],
    9: [['clear', 22], ['drizzle', 14], ['rain', 26], ['storm', 14], ['fog', 34, 'm'], ['fireflies', 34, 'n']],
    10: [['clear', 22], ['fog', 24], ['drizzle', 14], ['rain', 8], ['snow', 10], ['fireflies', 46, 'n'], ['aurora', 22, 'n']],
    11: [['clear', 32], ['gust', 20, 'd'], ['cloudy', 8], ['drizzle', 12], ['rain', 10], ['fog', 26, 'm'], ['snow', 9], ['stars', 30, 'n']],
    12: [['clear', 38], ['gust', 24], ['cloudy', 14], ['drizzle', 8], ['stars', 60, 'n'], ['aurora', 24, 'n']],
    13: [['clear', 60], ['plankton', 90, 'n']],
    14: [['clear', 20], ['ash', 26], ['cloudy', 18], ['sand', 10], ['storm', 8], ['stars', 14, 'n']],
    15: [['clear', 40], ['stars', 80, 'n'], ['aurora', 40, 'n'], ['cloudy', 8]],
  };
  const fits = (w, h) => !w || (w === 'n' ? h >= 19.6 || h < 4.4 : w === 'd' ? h >= 7 && h < 18 : h >= 3.5 && h < 9);
  function draw(z, k) {
    const h = S.hour((k + 0.5) * C.SLOT), L = (CLIMATE[z] || CLIMATE[1]).filter(q => fits(q[2], h)); let r = h1(z * 131 + 7, k) * L.reduce((a, q) => a + q[1], 0); for (const q of L) if ((r -= q[1]) < 0) return q[0]; return 'clear';
  }
  const heavy = n => (KIND[n].rain || 0) > 0.6 || (KIND[n].dust || 0) > 0.6 || n === 'blizzard';
  // อากาศของช่องเวลาที่ k   วันแรกแดดออกจนถึงเย็น   ฝนหนักไม่ติดกันสองช่อง
  S.pick = (z, k) => { const t = (k + 0.5) * C.SLOT, h = S.hour(t); if (t < C.DAY && h < 18 && h > 5 && z < 2) return h > 13 && z === 1 ? 'gust' : 'clear'; const a = draw(z, k); return heavy(a) && heavy(draw(z, k - 1)) ? 'cloudy' : a; };
  S.slot = t => Math.floor(t / C.SLOT);
  // ช่วงถัดไปที่อากาศจะเปลี่ยนเป็นแบบอื่น { kind, in: วินาที }
  S.next = (z, t) => { const k = S.slot(t), a = S.pick(z, k); for (let i = 1; i < 12; i++) if (S.pick(z, k + i) !== a) return { kind: S.pick(z, k + i), in: (k + i) * C.SLOT - t }; return { kind: a, in: 12 * C.SLOT }; };

  // ------------------------------------------------------------ สภาพตอนนี้   force = { kind, hour } บังคับไว้ (หน้าลอง)
  S.state = (z, t, force) => {
    const f = force || {}, k = S.slot(t), hour = f.hour === undefined ? S.hour(t) : f.hour, now = f.kind || S.pick(z, k), was = f.kind || S.pick(z, k - 1), m = f.kind ? 1 : ease(clamp((t - k * C.SLOT) / C.BLEND, 0, 1)), o = { t, zone: z, hour, day: S.day(t), kind: now, from: was, mix: m, name: KIND[now].name };
    for (const q of KEYS) o[q] = lerp(KIND[was][q] || 0, KIND[now][q] || 0, m); const night = hour > 12 ? clamp((hour - 18) / 2.4, 0, 1) : clamp((6.4 - hour) / 2, 0, 1); o.night = night;
    const g = o.gray, L = [1, 2, 3].map(i => table(SUN, hour, i)), G = [0.7, 0.76, 0.86], keep = 1 - night * 0.72; o.light = L.map((v, i) => { const flat = lerp(v, (L[0] + L[1] + L[2]) / 3, g * 0.55 * (1 - night)); return flat * lerp(1, G[i], g * keep); });
    if (o.dust) o.light = o.light.map((v, i) => v * lerp(1, [1, 0.86, 0.66][i], o.dust)); if (o.ash) o.light = o.light.map((v, i) => v * lerp(1, [0.92, 0.84, 0.82][i], o.ash)); if (o.snow) o.light = o.light.map((v, i) => Math.min(1, v * lerp(1, [1.04, 1.06, 1.1][i], o.snow)));
    // ไฟติดตอนค่ำ ดับตอนสาย และติดครึ่งดวงตอนพายุ
    o.lamp = Math.max(hour > 12 ? clamp((hour - 17.7) / 1.5, 0, 1) : clamp((6.9 - hour) / 1.1, 0, 1), clamp((g - 0.72) * 2, 0, 0.5)); o.sun = (1 - night) * (1 - g * 0.9); return o;
  };
  // ความเปียกกับหิมะที่ทับถม   v = { wet, cover }
  S.soak = (v, o, dt) => { const to = (a, on, T) => clamp(a + (on > 0.05 ? dt / T[0] * on : -dt / T[1]), 0, 1); v.wet = to(v.wet || 0, o.rain, C.WET); v.cover = o.rain > 0.2 ? to(v.cover || 0, 0, [1, 30]) : to(v.cover || 0, o.snow, C.COVER); return v; };
  // เพิ่งเข้าแมพ: ย้อนดูสองช่องที่ผ่านมาแล้วคิดว่าพื้นเปียกหรือขาวแค่ไหน
  S.ground = (z, t) => { const v = { wet: 0, cover: 0 }, n = 60, T = 2 * C.SLOT; for (let i = 0; i < n; i++) S.soak(v, S.state(z, t - T + (i + 0.5) * T / n), T / n); return v; };
  S.clock = hour => { const h = Math.floor(hour), m = Math.floor((hour - h) * 6) * 10; return h + ':' + String(m).padStart(2, '0'); };
  S.util = { lerp, clamp, ease, h1 }; if (typeof module !== 'undefined' && module.exports) module.exports = S;
})(typeof self !== 'undefined' ? self : globalThis);
