// songs_a.js — เพลงโลกเปิด โซน 0-7 แต่งใหม่ทั้งหมด  วิธีเขียนโน้ตเหมือน game/audio/src/songs.js (อ่านด้วย seq.js)
// T = ทำนองหลักของโซน ใช้ร่วมกันทั้งเพลงเมืองและเพลงทุ่ง คนละเครื่องดนตรี คนละจังหวะ   ท่อน C ของแต่ละเพลงเป็นของตัวเอง
// ความดังของแทร็กไม่ได้เขียนไว้ที่นี่ วัดแล้วเก็บใน levels.js (รัน tools/level.js หลังแก้เพลง)
// เพลงเมืองเล่นที่ความเข้ม .4 เสมอ แล้วขึ้นถึง .75 เมื่อเดินเข้าตลาด   เพลงทุ่งเดินเล่น .2 สู้เต็มที่ 1
(function (root) {
  const K = root.AldriaAudioKit = root.AldriaAudioKit || {}, W = K.worldSongs = K.worldSongs || {};
  // กรอระนาด: โน้ตยาวกลายเป็นตีรัว  n = ตีถี่กี่ช่อง
  const roll = (s, n) => { let L = 0; return s.split(/\s+/).map(t => { const m = /^\/?([a-g][#b]?\d|-)(?::([\d.]+))?$/.exec(t); if (!m) return t; if (m[2]) L = +m[2]; return m[1] === '-' || L < 4 ? `${m[1]}:${L}` : Array.from({ length: Math.round(L / n) }, () => `${m[1]}:${n}`).join(' '); }).join(' '); };
  const only = (T, ks) => Object.fromEntries(ks.split(' ').map(k => [k, T[k]]));

  // ==================== 0 นครรอยดาว: วงดุริยางค์สดใส แตรกับไวโอลิน (บีแฟลตเมเจอร์) ท่อน B ซ่อนทำนองดาวตก 5 3 1 7 2 ของเกมไว้
  { const T = {
    A: 'f5:6 d5:2 f5:4 bb5 | a5:6 g5:2 f5:4 c5 | d5:4 g5:6 f5:2 d5:4 | eb5:12 d5:2 eb5 | f5:6 d5:2 bb4:4 f5 | g5:6 a5:2 bb5:4 g5 | f5:8 c5:4 eb5 | c5:12 -:4',
    A2: 'f5:6 d5:2 f5:4 bb5 | a5:6 g5:2 f5:4 c5 | d5:4 g5:6 a5:2 bb5:4 | bb5:8 g5 | d6:6 c6:2 bb5:4 g5 | g5:4 eb5 f5 a5 | bb5:12 f5:4 | d5:16',
    B: 'bb5:4 g5 eb5 d5:2 f5 | c6:6 a5:2 f5:8 | a5:4 f5 d5 eb5:2 f5 | d5:6 g5:2 bb5:8 | eb6:6 d6:2 c6:4 g5 | a5:6 bb5:2 c6:4 f5 | d6:8 bb5:4 f5 | c6:8 a5:4 f5',
    }, CH = { A: 'Bb F/A Gm Eb Bb/D Eb F .', A2: 'Bb F/A Gm Eb Gm Eb,F Bb .', B: 'Eb F Dm Gm Cm F Bb F' };
    W.z00_town = { name: 'รุ่งเช้าที่นครรอยดาว', use: 'เมืองหลวง', bpm: 84, beat: 4, bar: 16, key: ['Bb', 'major'], space: { len: 2.1, damp: .5 }, echo: { t: 6, fb: .22 }, form: ['A', 'A2', 'B', 'C', 'A2', 'B'],
      ch: { ...CH, C: 'Gm Dm Eb Bb Cm Gm F .' }, tr: [
        ['trumpet', { pan: .12, rev: .3, tp: -12, mel: only(T, 'A A2') }],
        ['violin', { pan: -.22, rev: .32, ech: .08, mel: { B: T.B, C: 'g5:6 a5:2 bb5:4 d6 | a5:8 f5:4 d5 | g5:4 bb5 eb6:6 d6:2 | d6:6 c6:2 bb5:8 | eb6:6 d6:2 c6:4 eb6 | d6:6 bb5:2 g5:8 | a5:4 c6 f6:6 eb6:2 | c6:12 -:4' } }],
        ['violin', { pan: -.35, rev: .34, har: 1, w: -7, mel: { A2: T.A2 } }],
        ['harp', { pan: .34, rev: .26, lo: 46, ring: 6, arp: '0.2.3.4.5.4.3.2.' }],
        ['strings', { rev: .34, lo: 53, hi: 74, pad: 3 }],
        ['pizz', { rev: .2, lo: 34, bass: '0.......2...0...' }],
        ['horn', { on: .1, pan: .2, rev: .36, w: -8, mel: { B: 'g4:16 | a4 | f4 | g4 | g4 | c4 | d4 | c4:8 eb4', C: 'd4:16 | f4 | eb4 | f4 | g4 | bb4 | a4 | f4' } }],
        ['timp', { on: .16, w: -9, rev: .32, lo: 38, bass: '0...............|................|................|0.......2.2.2.2.' }],
        ['celesta', { on: .2, w: -12, pan: .45, rev: .36, ech: .2, lo: 65, arp: '........5.4.3...|................' }],
        ['tamb', { on: .24, pan: .35, rev: .2, drm: '....x.......x...' }],
        ['brush', { on: .24, w: -13, pan: -.2, rev: .16, drm: 'o...x.o.o...x.oo' }],
        ['stac', { on: .46, w: -10, pan: -.3, rev: .24, lo: 53, arp: '0...2.2.3...2.2.' }],
        ['snare', { on: .52, w: -12, rev: .26, drm: '....x.oo....x.o.' }],
        ['trumpet', { on: .56, pan: .3, rev: .34, har: 1, tp: -12, mel: only(T, 'A2') }],
        ['oohs', { on: .58, rev: .42, lo: 58, hi: 77, pad: 3 }],
      ] };
    W.z00_field = { name: 'ถนนสู่รอยดาว', use: 'ชานเมืองหลวง หน้าแผนที่โลก และฉากนั่งดาวหาง', bpm: 112, beat: 4, bar: 16, key: ['Bb', 'major'], space: { len: 1.7, damp: .52 }, echo: { t: 6, fb: .25 }, form: ['A', 'A2', 'B', 'C', 'A2', 'B', 'C'],
      ch: { ...CH, C: 'Eb F Gm . Eb F Bb .' }, tr: [
        ['violin', { pan: -.15, rev: .28, ech: .1, mel: only(T, 'A A2') }],
        ['flute', { pan: .2, rev: .3, ech: .12, mel: { B: T.B } }],
        ['horn', { pan: .08, rev: .34, tp: -12, mel: { C: 'g5:4 eb5:2 g5 bb5:8 | a5:4 f5:2 a5 c6:8 | bb5:4 g5:2 bb5 d6:6 c6:2 | bb5:4 a5 g5:8 | eb6:6 d6:2 c6:4 bb5 | c6:6 bb5:2 a5:4 c6 | d6:12 bb5:4 | f5 bb5 d6:8' } }],
        ['pizz', { pan: .3, rev: .18, lo: 46, arp: '0...2...3...2...' }],
        ['strings', { rev: .32, lo: 53, hi: 74, pad: 3 }],
        ['bass', { rev: .06, lo: 31, bass: '0.......2.......' }],
        ['shaker', { on: .05, pan: -.4, rev: .1, drm: 'x.o.x.o.x.o.x.oo' }],
        ['harp', { off: .6, on: .1, pan: .4, rev: .26, lo: 58, ring: 4, w: -11, arp: '..3.4.5...4.3.2.' }],
        ['stac', { on: .32, pan: -.28, rev: .2, lo: 53, arp: '0.002.223.332.22' }],
        ['snare', { on: .38, w: -7, rev: .22, drm: 'x..ox.o.x..ox.oo' }],
        ['timp', { on: .42, rev: .3, lo: 38, bass: '0.....0.2.......' }],
        ['taiko', { on: .5, rev: .22, drm: 'X.....x.X...x...' }],
        ['trumpet', { on: .56, pan: .2, rev: .32, tp: -12, mel: { A2: T.A2, B: T.B } }],
        ['trumpet', { on: .7, pan: -.2, rev: .34, tp: -12, har: 1, mel: { A2: T.A2, B: T.B } }],
        ['choir', { on: .72, rev: .42, lo: 58, hi: 77, pad: 3 }],
        ['crash', { on: .62, pan: .3, rev: .3, drm: 'X...............|................|................|................' }],
      ] }; }

  // ==================== 1 ทุ่งกังหันลม: ฟลุตกับกีตาร์ ออกเดินทางวันแรก (จีเมเจอร์ จังหวะ 6/8 หมุนเหมือนใบกังหัน)
  { const T = {
    A: 'd5:4 g5:2 b5:4 a5:2 | a5:6 f#5:4 d5:2 | e5:4 g5:2 b5:4 g5:2 | e5:8 d5:2 e5 | d5:4 g5:2 a5:4 b5:2 | c6:6 b5:2 a5 g5 | a5:4 b5:2 a5:4 f#5:2 | d5:9 -:3',
    A2: 'd5:4 g5:2 b5:4 d6:2 | a5:6 f#5:4 a5:2 | b5:4 g5:2 e5:4 g5:2 | c6:6 b5:4 a5:2 | b5:4 e5:2 g5:4 b5:2 | c6:4 g5:2 a5:4 f#5:2 | g5:12 | d5:4 b4:2 g4:6',
    B: 'e5:2 g5 c6 b5:4 g5:2 | a5:6 f#5 | d5:2 f#5 b5 a5:4 f#5:2 | g5:6 e5 | c6:4 b5:2 a5:4 e5:2 | f#5:4 a5:2 d6:6 | b5:6 g5:4 d5:2 | b5:9 -:3',
    }, CH = { A: 'G D/F# Em C G/B C D .', A2: 'G D/F# Em C Em C,D G .', B: 'C D Bm Em Am D G .' };
    W.z01_town = { name: 'วินดาร์ใต้ใบกังหัน', use: 'เมืองวินดาร์', bpm: 58, beat: 6, bar: 12, key: ['G', 'major'], space: { len: 1.3, damp: .58 }, echo: { t: 4, fb: .26 }, form: ['A', 'A2', 'B', 'C', 'A2', 'B'],
      ch: { ...CH, C: 'Em Bm C G Am Em D .' }, tr: [
        ['guitar', { pan: -.08, rev: .2, ech: .1, w: -1, mel: { A: T.A, C: 'b5:6 g5:2 f#5 g5 | f#5:6 d5 | e5:4 g5:2 c6:4 b5:2 | d5:6 b4 | c5:2 e5 a5 g5:4 e5:2 | b4:2 e5 g5 f#5:4 e5:2 | a5:6 f#5:4 e5:2 | d5:9 -:3' }, tp: -12 }],
        ['flute', { pan: .16, rev: .3, ech: .14, mel: only(T, 'A2 B') }],
        ['whistle', { pan: .3, rev: .36, w: -9, tp: 0, turn: [1, 2], mel: { C: 'e5:12 | d5 | c5 | b4 | a4 | b4 | d5 | f#5:6 a5' } }],
        ['guitar', { pan: -.38, rev: .16, lo: 43, ring: 8, arp: '0.2.3.4.3.2.' }],
        ['bass', { rev: .06, lo: 31, bass: '0.....2.....' }],
        ['strings', { on: .1, rev: .3, lo: 55, hi: 74, pad: 3 }],
        ['shaker', { on: .14, pan: .4, rev: .1, drm: 'x...o.x...o.' }],
        ['celesta', { on: .22, w: -12, pan: .42, rev: .32, ech: .2, lo: 67, arp: '......3.4.5.|............' }],
        ['harmonica', { on: .3, w: -8, pan: -.2, rev: .3, har: 1, mel: only(T, 'A2') }],
        ['clap', { on: .5, w: -13, pan: .15, rev: .26, drm: '......x.....' }],
        ['stomp', { on: .5, rev: .16, w: -8, drm: 'X.........o.' }],
        ['banjo', { on: .56, w: -11, pan: .3, rev: .14, lo: 55, ring: 2, arp: '0.23.40.23.4' }],
        ['tamb', { on: .6, pan: .3, rev: .2, drm: '......x...o.' }],
      ] };
    W.z01_field = { name: 'ก้าวแรกบนทุ่งลม', use: 'ทุ่งกังหันลม เนินทิวลิปพันสี', bpm: 76, beat: 6, bar: 12, key: ['G', 'major'], space: { len: 1.4, damp: .56 }, echo: { t: 4, fb: .26 }, form: ['A', 'A2', 'C', 'B', 'A2', 'C', 'B'],
      ch: { ...CH, C: 'G C G D Em C D .' }, tr: [
        ['flute', { pan: .12, rev: .28, ech: .12, mel: only(T, 'A A2') }],
        ['violin', { pan: -.14, rev: .28, ech: .08, mel: { B: T.B, C: 'g5:2 g5 a5 b5:6 | c6:4 b5:2 g5:6 | b5:2 b5 a5 g5:4 d5:2 | f#5:4 a5:2 d5:6 | g5:2 g5 f#5 e5:4 b5:2 | c6:4 d6:2 e6:6 | d6:6 c6:2 b5 a5 | a5:9 -:3' } }],
        ['guitar', { pan: -.36, rev: .14, lo: 43, ring: 4, strum: .012, arp: '0.(345).(34).2.(345).(34).' }],
        ['bass', { rev: .05, lo: 31, bass: '0...0.2...0.' }],
        ['shaker', { pan: .42, rev: .1, drm: 'x.oxoox.oxoo' }],
        ['strings', { on: .1, rev: .28, lo: 55, hi: 74, pad: 3 }],
        ['stomp', { on: .26, rev: .16, drm: 'X.....x...o.' }],
        ['clap', { on: .34, pan: .12, rev: .26, drm: '......X.....' }],
        ['banjo', { on: .4, pan: .4, rev: .12, lo: 55, ring: 2, arp: '023423023425' }],
        ['frame', { on: .48, w: -4, rev: .2, drm: 'X..x.xX.xx.x' }],
        ['stac', { on: .54, pan: -.28, rev: .2, lo: 55, arp: '0.0232.2.323' }],
        ['whistle', { on: .5, pan: .28, rev: .34, w: -5, tp: 12, mel: { C: 'g4:12 | e4 | d4 | f#4 | b4 | c5 | d5 | f#5' } }],
        ['violin', { on: .6, pan: -.3, rev: .3, har: 1, mel: { A2: T.A2, B: T.B, C: 'g5:2 g5 a5 b5:6 | c6:4 b5:2 g5:6 | b5:2 b5 a5 g5:4 d5:2 | f#5:4 a5:2 d5:6 | g5:2 g5 f#5 e5:4 b5:2 | c6:4 d6:2 e6:6 | d6:6 c6:2 b5 a5 | a5:9 -:3' } }],
        ['horn', { on: .72, pan: .16, rev: .34, w: -3, tp: -12, mel: { '*': null, A2: 'g5:12 | f#5 | e5 | g5 | b5 | c6:6 a5 | b5:12 | g5', B: 'g5:12 | a5 | f#5 | g5 | a5 | a5 | b5 | d6' } }],
        ['taiko', { on: .66, rev: .2, drm: 'X.....X.x.x.' }],
      ] }; }

  // ==================== 2 ป่าเห็ดยักษ์: มาริมบากับคลาริเน็ต เดินย่อง (ซีไมเนอร์ โน้ตครึ่งเสียงแอบแทรก)
  { const T = {
    A: 'c5:2 -:2 eb5:2 -:2 g5:3 f#5:1 g5:4 | eb5:2 d5 c5:4 -:4 g4:2 c5 | b4:2 -:2 d5:2 -:2 f5:3 e5:1 f5:4 | d5:2 c5 b4:4 -:8 | c5:2 -:2 eb5:2 -:2 g5:2 c6 bb5 g5 | ab5:4 f5:2 c5 f5:4 -:4 | g5:2 f5 d5 b4 c5 d5 f5 d5 | eb5:2 c5 -:4 c5:4 -:4',
    A2: 'c5:2 -:2 eb5:2 -:2 g5:3 f#5:1 g5:4 | bb5:2 ab5 g5:4 -:4 eb5:2 g5 | f5:2 -:2 d5:2 -:2 b4:3 c5:1 d5:4 | f5:2 eb5 d5:4 -:8 | c6:4 ab5:2 eb5 c5:4 eb5 | f5:2 ab5 c6:4 ab5:2 f5 d5:4 | g5:3 f#5:1 g5:4 b5 d5 | c5:4 g4:2 c5 -:8',
    B: 'g5:4 bb5 eb5 f5:2 g5 | f5:4 d5 bb4:8 | eb5:4 g5 c5 d5:2 eb5 | d5:4 bb4 g4:8 | c5:2 eb5 ab5:4 g5:2 f5 eb5:4 | g5:4 eb5 bb4 eb5 | f5:2 ab5 c6:4 ab5 f5 | g5:2 -:2 b4:2 -:2 d5:2 -:2 g4:2 -:2',
    }, CH = { A: 'Cm . G7 . Cm Fm G7 Cm', A2: 'Cm . G7 . Ab Fm G7 Cm', B: 'Eb Bb/D Cm Gm Ab Eb/G Fm G7' };
    W.z02_town = { name: 'มอสเฮเวนตื่นสาย', use: 'หมู่บ้านในเห็ด มอสเฮเวน', bpm: 92, beat: 4, bar: 16, key: ['C', 'minor'], space: { len: 1.2, damp: .66 }, echo: { t: 6, fb: .3 }, form: ['A', 'A2', 'B', 'C', 'A2', 'B'],
      ch: { ...CH, C: 'Cm Ab Fm G7 Cm Ab D7 G7' }, tr: [
        ['marimba', { pan: -.1, rev: .22, ech: .1, mel: { A: T.A, A2: T.A2, C: 'g5:2 c6 g5 eb5 c5 eb5 g5:4 | ab5:2 c6 ab5 eb5 c5:8 | f5:2 ab5 c6 ab5 f5 c5 f5:4 | d5:2 f5 b5 g5 d5:8 | eb5:2 g5 c6 d6 eb6 d6 c6:4 | c6:2 ab5 eb5 c5 ab5:8 | f#5:2 a5 c6 a5 f#5 d5 a5:4 | b5:2 g5 f5 d5 g5:8' } }],
        ['clarinet', { pan: .16, rev: .24, ech: .1, mel: { B: T.B } }],
        ['clarinet', { pan: .24, rev: .24, w: -6, tp: -12, har: 1, mel: only(T, 'A2') }],
        ['pizz', { rev: .16, lo: 36, bass: '0.......2.......' }],
        ['pizz', { pan: .32, rev: .18, lo: 48, arp: '....(12).......(12)...' }],
        ['wood', { pan: .45, rev: .2, w: -14, drm: '..x.....x.....x.' }],
        ['bamboo', { on: .1, pan: -.4, rev: .24, w: -12, drm: '............x...|......x.........' }],
        ['fog', { on: .1, rev: .36, lo: 55, hi: 72, w: -13, pad: 3 }],
        ['shaker', { on: .2, pan: .3, rev: .1, drm: '..o...x...o...x.' }],
        ['kalimba', { on: .24, pan: .42, rev: .3, ech: .2, w: -12, lo: 67, arp: '....5...4.......|........3...4...' }],
        ['bass', { on: .46, rev: .06, lo: 31, bass: '0.....0.2.....2.' }],
        ['brush', { on: .5, pan: -.2, rev: .14, drm: '....x.......x..o' }],
        ['accord', { on: .55, pan: -.3, rev: .2, w: -12, lo: 55, arp: '..(12)...(12)...(12)...(12).' }],
      ] };
    W.z02_field = { name: 'รอยเท้าในป่าเห็ด', use: 'ป่าเห็ดริมทาง โพรงเห็ดเรืองแสง', bpm: 108, beat: 4, bar: 16, key: ['C', 'minor'], space: { len: 2, damp: .6 }, echo: { t: 6, fb: .36 }, form: ['A', 'A2', 'C', 'B', 'A2', 'C', 'B'],
      ch: { ...CH, C: 'Cm Db Cm Db Fm Cm G7 .' }, tr: [
        ['clarinet', { pan: .1, rev: .3, ech: .14, tp: -12, mel: { A: T.A, A2: T.A2 } }],
        ['clarinet', { pan: .1, rev: .36, ech: .18, mel: { C: 'g5:8 eb5:4 c5 | f5:12 db5:4 | eb5:8 c5:4 g4 | ab4:4 db5 f5:8 | c6:6 ab5:2 f5:8 | g5:6 eb5:2 c5:8 | b4:4 d5 f5 ab5 | g5:12 -:4' } }],
        ['marimba', { pan: -.2, rev: .26, ech: .14, mel: { B: T.B } }],
        ['marimba', { pan: -.34, rev: .22, lo: 48, arp: { '*': '0..2..3.0..2..3.', B: null } }],
        ['pizz', { rev: .14, lo: 36, bass: '0...0...2...0...' }],
        ['wood', { pan: .4, rev: .24, w: -14, drm: 'x..x..x...x..x..' }],
        ['fog', { off: .5, rev: .4, lo: 55, hi: 72, w: -12, pad: 3 }],
        ['shaker', { on: .12, pan: .3, rev: .1, drm: 'x.oox.oox.oox.ox' }],
        ['bongo', { on: .26, pan: -.3, rev: .18, w: -9, drm: '..x..x.x..x..xx.' }],
        ['kick', { on: .34, rev: .06, drm: 'X.....x.X.......' }],
        ['bass', { on: .36, rev: .05, lo: 31, bass: '0..0..0.2..2..0.' }],
        ['logd', { on: .44, pan: .25, rev: .24, w: -8, drm: 'x...x..x..x.x...' }],
        ['stac', { on: .52, pan: .28, rev: .2, lo: 48, arp: '0.0.2.0.3.0.2.0.' }],
        ['celesta', { on: .5, pan: .4, rev: .36, ech: .24, w: -10, lo: 67, arp: '..5...4...3...4.' }],
        ['marimba', { on: .6, pan: -.12, rev: .26, w: -4, mel: { A: T.A, A2: T.A2 } }],
        ['taiko', { on: .64, rev: .2, drm: 'X..x..x...X.x...' }],
        ['brass', { on: .74, pan: .1, rev: .3, tp: -12, mel: { '*': null, C: 'c5:16 | db5 | c5 | f5:8 ab5 | ab5:16 | g5 | g5:8 b5 | d5:16', B: 'g5:12 eb5:4 | f5:16 | eb5:12 g5:4 | d5:16 | ab5:12 c6:4 | bb5:16 | ab5:8 f5 | g5:8 b5' } }],
      ] }; }

  // ==================== 3 ชายฝั่งเปลือกหอย: หีบเพลงกับกลองเบา เรือโยก (เอฟเมเจอร์ 12/8)
  { const T = {
    A: 'c5:3 f5:2 g5:1 a5:3 f5 | d5:2 f5:1 bb5:3 a5:2 g5:1 f5:3 | a5:3 c6:2 a5:1 f5:3 c5 | g5:6 e5:3 c5 | d5:3 f5:2 g5:1 a5:3 d5 | f5:2 g5:1 bb5:3 d6 bb5 | c6:3 bb5:2 g5:1 e5:3 g5 | c5:9 -:3',
    A2: 'c5:3 f5:2 g5:1 a5:3 c6 | bb5:2 a5:1 g5:3 f5 d5 | c5:3 f5:2 a5:1 c6:3 a5 | g5:6 c6:3 e5 | a5:3 f5:2 e5:1 d5:3 a5 | bb5:3 d6:2 bb5:1 g5:3 f5 | e5:2 f5:1 g5:3 bb5:2 g5:1 e5:3 | f5:9 -:3',
    B: 'd6:6 bb5:3 f5 | c6:6 a5:3 f5 | bb5:3 a5:2 bb5:1 g5:3 d5 | f5:3 e5:2 f5:1 d5:6 | d6:3 c6:2 bb5:1 d6:3 f6 | c6:6 a5 | b5:3 a5:2 g5:1 b5:3 d6 | c6:6 g5:3 e5',
    }, CH = { A: 'F Bb F C Dm Bb C .', A2: 'F Bb F C Dm Bb C F', B: 'Bb F Gm Dm Bb F/A G7 C' };
    W.z03_town = { name: 'เรือคว่ำที่พอร์ตเพิร์ล', use: 'ท่าเรือพอร์ตเพิร์ล', bpm: 88, beat: 3, bar: 12, key: ['F', 'major'], space: { len: 1.2, damp: .55 }, echo: { t: 3, fb: .22 }, form: ['A', 'A2', 'B', 'C', 'A2', 'B'],
      ch: { ...CH, C: 'Dm Am Bb F Gm Dm C .' }, tr: [
        ['accord', { pan: .06, rev: .22, ech: .06, mel: T }],
        ['violin', { pan: -.2, rev: .3, ech: .1, mel: { C: 'a5:6 f5:3 d5 | e5:6 c5:3 a4 | d5:3 f5 bb5 a5 | a5:6 f5 | g5:3 bb5 d6:6 | a5:3 d6 f5:6 | g5:6 e5:3 g5 | c6:9 -:3' } }],
        ['guitar', { pan: -.36, rev: .14, lo: 41, ring: 3, strum: .014, arp: '0..(34).(34)2..(34).(34)' }],
        ['bass', { rev: .05, lo: 29, bass: '0.....2.....' }],
        ['frame', { w: -7, rev: .18, drm: 'X....ox..x.o' }],
        ['shaker', { pan: .4, rev: .1, drm: 'x.ox.ox.ox.o' }],
        ['accord', { on: .1, pan: .3, rev: .24, w: -8, har: 1, mel: only(T, 'A2 B') }],
        ['strings', { on: .14, rev: .3, lo: 53, hi: 72, pad: 3 }],
        ['kane', { on: .2, pan: .5, rev: .5, w: -17, drm: 'x...........|............|............|............' }],
        ['mbox', { on: .22, pan: .4, rev: .3, w: -13, lo: 65, arp: '...3..4..5..|............' }],
        ['stomp', { on: .48, rev: .16, drm: 'X.....X.....' }],
        ['clap', { on: .5, pan: .1, rev: .28, drm: '...x.....x..' }],
        ['whistle', { on: .56, pan: .25, rev: .34, w: -5, mel: only(T, 'A2') }],
      ] };
    W.z03_field = { name: 'ลมทะเลใต้ประภาคารเอียง', use: 'หาดเปลือกหอย แหลมประภาคารเอียง', bpm: 116, beat: 3, bar: 12, key: ['F', 'major'], space: { len: 1.5, damp: .5 }, echo: { t: 3, fb: .24 }, form: ['A', 'A2', 'C', 'B', 'A2', 'C', 'B', 'A2'],
      ch: { ...CH, C: 'F Eb Bb F F Eb Bb C' }, tr: [
        ['violin', { pan: -.1, rev: .26, ech: .08, mel: only(T, 'A A2') }],
        ['accord', { pan: .14, rev: .24, mel: { B: T.B, C: 'f5:2 f5:1 f5:3 a5:2 g5:1 f5:3 | g5:2 g5:1 bb5:3 eb5:6 | d5:2 f5:1 bb5:3 d6:2 c6:1 bb5:3 | a5:6 f5 | c6:2 c6:1 c6:3 a5:2 bb5:1 c6:3 | bb5:2 g5:1 eb5:3 bb5:6 | d6:3 c6:2 bb5:1 f5:3 d5 | e5:3 g5 c6:6' } }],
        ['guitar', { pan: -.36, rev: .12, lo: 41, ring: 2, strum: .01, arp: '0.4(345).42.4(345).4' }],
        ['bass', { rev: .05, lo: 29, bass: '0..0..2..2..' }],
        ['frame', { w: -6, rev: .16, drm: 'X.ox.oX.ox.x' }],
        ['shaker', { pan: .4, rev: .1, drm: 'xoxxoxxoxxox' }],
        ['strings', { on: .1, rev: .28, lo: 53, hi: 72, pad: 3 }],
        ['stomp', { on: .28, rev: .16, drm: 'X.....X.....' }],
        ['clap', { on: .34, pan: .1, rev: .26, drm: '...X.....X..' }],
        ['banjo', { on: .4, pan: .4, rev: .12, lo: 53, ring: 2, arp: '023423024325' }],
        ['snare', { on: .48, w: -7, rev: .2, drm: '...X.o...X.o' }],
        ['taiko', { on: .56, rev: .2, drm: 'X..x.xX..x..' }],
        ['horn', { on: .58, pan: .16, rev: .32, tp: -12, mel: { '*': null, C: 'f5:12 | g5 | bb5 | a5 | c6 | bb5 | d6:6 f5 | g5:6 c6', A2: 'a5:12 | bb5 | a5 | g5 | f5 | d5 | e5 | f5' } }],
        ['stac', { on: .64, pan: -.28, rev: .18, lo: 53, arp: '0.02.23.32.2' }],
        ['hey', { on: .72, rev: .34, drm: '............|.........X..' }],
        ['accord', { on: .74, pan: .3, rev: .24, har: 1, mel: only(T, 'A2 B') }],
      ] }; }

  // ==================== 4 ทะเลทรายนาฬิกาทราย: อู๊ดกับกลองมือ (เรฮิญาซ: ขั้นสองต่ำ ขั้นสามสูง) จังหวะอูฐเดิน
  { const T = {
    A: 'd5:4 eb5:2 f#5 g5:4 f#5 | a5:6 g5:2 f#5 eb5 d5:4 | eb5:4 g5 bb5:6 a5:2 | a5:12 -:4 | bb5:4 a5:2 g5 d5:4 g5 | g5:4 eb5:2 d5 c5:4 eb5 | eb5:2 f#5 g5:4 bb5 g5 | f#5:4 eb5:2 d5:6 -:4',
    A2: 'd5:2 eb5 f#5:4 a5 g5:2 f#5 | a5:4 bb5:2 a5 g5 f#5 a5:4 | bb5:6 a5:2 g5:4 eb5 | f#5:4 a5:8 -:4 | d6:6 c6:2 bb5:4 g5 | c6:4 bb5:2 a5 g5:4 eb5 | g5:2 bb5 a5 g5 f#5 g5 eb5:4 | d5:12 -:4',
    B: 'd6:8 bb5:4 g5 | c6:8 a5:4 f5 | bb5:6 a5:2 g5:4 bb5 | a5:4 f#5 d5:8 | g5:4 a5:2 bb5 d6:8 | c6:4 a5:2 c6 f5:8 | eb5:2 g5 bb5 g5 eb5:4 g5 | f#5:2 g5 a5:4 d5:8',
    }, CH = { A: 'D . Eb D Gm Cm Eb D', A2: 'D . Eb D Gm Cm Eb D', B: 'Gm F Eb D Gm F Eb D' };
    W.z04_town = { name: 'ร่มผ้าใบที่ซันดูน', use: 'ตลาดโอเอซิสซันดูน', bpm: 88, beat: 4, bar: 16, key: ['D', 'minor'], space: { len: 1.1, damp: .6 }, echo: { t: 6, fb: .24 }, form: ['A', 'A2', 'B', 'C', 'A2', 'B'],
      ch: { ...CH, C: 'D . Cm . Eb . D .' }, tr: [
        ['oud', { pan: -.06, rev: .2, ech: .08, tp: -12, mel: { ...T, C: 'a5:2 g5 f#5 g5 a5:4 d5 | a5:2 bb5 c6 bb5 a5:8 | g5:2 f5 eb5 f5 g5:4 c5 | g5:2 bb5 a5 bb5 g5:8 | bb5:2 a5 g5 a5 bb5:4 eb5 | bb5:2 c6 d6 c6 bb5:8 | a5:2 bb5 a5 g5 f#5 g5 a5:4 | d5:12 -:4' } }],
        ['shaku', { pan: .22, rev: .4, ech: .16, w: -4, mel: { B: T.B } }],
        ['drone', { rev: .2, lo: 38, hi: 50, pad: 2 }],
        ['dum', { rev: .16, w: -7, drm: 'X.....x...X.....' }],
        ['tek', { pan: .25, rev: .18, w: -10, drm: '...xx...x...x.xo' }],
        ['riq', { pan: -.35, rev: .16, w: -17, drm: 'x.o.x.oox.o.x.oo' }],
        ['bass', { on: .1, rev: .05, lo: 33, bass: '0.....0...2.....' }],
        ['oud', { on: .16, pan: .32, rev: .18, w: -11, lo: 50, arp: '..3...2...3...2.' }],
        ['strings', { on: .24, rev: .3, lo: 55, hi: 74, w: -12, pad: 2 }],
        ['clap', { on: .48, pan: .1, rev: .24, drm: '....x.......x.x.' }],
        ['violin', { on: .54, pan: -.24, rev: .3, w: -4, mel: only(T, 'A2 B') }],
        ['kane', { on: .5, pan: .5, rev: .3, w: -18, drm: 'x...x...x...x...' }],
      ] };
    W.z04_field = { name: 'คาราวานข้ามเวลา', use: 'เนินทรายไหล สุสานนาฬิกาทราย', bpm: 104, beat: 4, bar: 16, key: ['D', 'minor'], space: { len: 1.8, damp: .55 }, echo: { t: 6, fb: .34 }, form: ['A', 'A2', 'C', 'B', 'A2', 'C', 'B'],
      ch: { ...CH, C: 'Dm . Bb . Gm . A .' }, tr: [
        ['shaku', { pan: .1, rev: .42, ech: .2, mel: { A: T.A, A2: T.A2, C: 'd5:6 e5:2 f5:4 a5 | d6:8 a5 | bb5:6 a5:2 f5:4 d5 | f5:12 -:4 | g5:6 a5:2 bb5:4 d6 | bb5:4 a5:2 g5 d5:8 | c#6:6 bb5:2 a5:4 e5 | a5:12 -:4' } }],
        ['oud', { pan: -.14, rev: .22, ech: .1, tp: -12, mel: { B: T.B } }],
        ['oud', { pan: -.34, rev: .16, lo: 45, arp: { '*': '0..0..2.0..3..2.', B: null } }],
        ['drone', { rev: .24, lo: 38, hi: 50, pad: 2 }],
        ['dum', { rev: .18, w: -5, drm: 'X..x..x...X..x..' }],
        ['tick', { pan: .5, rev: .3, w: -16, drm: 'x...x...x...x...' }],
        ['riq', { on: .1, pan: .3, rev: .16, w: -15, drm: 'x.oox.oox.oox.ox' }],
        ['tek', { on: .22, pan: .22, rev: .18, w: -8, drm: '..xo..x.x.xo..xx' }],
        ['bass', { on: .3, rev: .05, lo: 33, bass: '0..0..0...2..0..' }],
        ['taiko', { on: .4, rev: .22, drm: 'X.....x...X...x.' }],
        ['stac', { on: .48, pan: .28, rev: .2, lo: 50, arp: '0..00.2.0..03.2.' }],
        ['clap', { on: .52, pan: .1, rev: .28, drm: '....X.......X...' }],
        ['violin', { on: .56, pan: -.2, rev: .3, w: -2, mel: only(T, 'A A2 B') }],
        ['brass', { on: .72, pan: .12, rev: .32, tp: -12, mel: { '*': null, B: 'g5:16 | a5 | g5 | f#5:8 a5 | bb5:16 | a5 | bb5 | a5:8 f#5', C: 'f5:16 | a5 | bb5 | d5 | d5 | g5 | e5 | c#5:8 e5' } }],
        ['choir', { on: .78, rev: .4, lo: 55, hi: 74, pad: 3 }],
        ['odaiko', { on: .66, rev: .28, drm: 'X...............|X.......X.......' }],
      ] }; }

  // ==================== 5 หุบเขาใบไม้แดง: โคโตะกับขลุ่ยไม้ไผ่ ช้า สงบ (บีไมเนอร์ แบบห้าเสียง)
  { const T = {
    A: 'f#5:8 e5:4 d5 | /b4:12 -:4 | d5:4 e5 g5:6 f#5:2 | /e5:12 -:4 | f#5:6 a5:2 b5:8 | a5:4 f#5 /d5:8 | e5:6 g5:2 f#5:4 e5 | /c#5:12 -:4',
    A2: 'b5:8 a5:4 f#5 | /d5:6 e5:2 f#5:8 | g5:6 f#5:2 d5:4 b4 | c#5:4 /e5:8 -:4 | a5:6 b5:2 a5:4 f#5 | e5:12 c#5:4 | d5:4 e5 /f#5 a5 | b4:12 -:4',
    B: 'g5:4 b5 e5:8 | a5:4 f#5 c#5:8 | b4:4 d5 g5:8 | f#5:12 -:4 | g5:6 f#5:2 e5:4 b4 | c#5:4 e5 a5:8 | f#5:6 e5:2 d5:4 e5 | b4:12 -:4',
    }, CH = { A: 'Bm . G A Bm . Em F#m', A2: 'Bm . G A D A/C# Bm .', B: 'Em F#m G D Em A Bm .' };
    W.z05_town = { name: 'ไอน้ำอุ่นที่โคโยมิ', use: 'เมืองน้ำพุร้อนโคโยมิ', bpm: 62, beat: 4, bar: 16, key: ['B', 'minor'], space: { len: 2.3, damp: .55, pre: .02 }, echo: { t: 6, fb: .3 }, form: ['A', 'C', 'A2', 'B'],
      ch: { ...CH, C: 'Bm A G F#m Em D A .' }, tr: [
        ['shaku', { pan: .12, rev: .48, ech: .16, mel: only(T, 'A A2 B') }],
        ['koto', { pan: -.16, rev: .3, ech: .18, mel: { C: 'b4:2 d5 f#5 b5 a5:4 f#5 | e5:2 a5 c#6 a5 e5:8 | d5:2 g5 b5 d6 b5:4 g5 | f#5:2 a5 c#6 a5 f#5:8 | g5:2 b5 e6 b5 g5:4 e5 | f#5:2 a5 d6 a5 f#5:8 | e5:2 a5 b5 a5 e5 c#5 e5:4 | a5:12 -:4' } }],
        ['koto', { pan: -.3, rev: .3, ech: .14, lo: 47, ring: 8, arp: { '*': '0...2...3...4.3.', C: null } }],
        ['rin', { pan: .4, rev: .6, w: -10, lo: 66, arp: '3...............|................|................|................' }],
        ['bamboo', { pan: .55, rev: .5, w: -13, drm: '................|................|................|............x...' }],
        ['fog', { rev: .4, lo: 54, hi: 71, w: -12, pad: 3 }],
        ['harp', { on: .1, pan: .35, rev: .34, w: -11, lo: 59, ring: 6, arp: '......2.....3...' }],
        ['bass', { on: .18, rev: .1, lo: 35, w: -7, bass: '0.......2.......' }],
        ['shime', { on: .46, pan: -.35, rev: .24, w: -14, drm: '........x.....oo' }],
        ['flute', { on: .54, pan: .3, rev: .4, w: -6, har: 1, mel: only(T, 'A2 B') }],
        ['odaiko', { on: .5, rev: .4, w: -9, drm: 'x...............|................' }],
        ['koto', { on: .56, pan: .34, rev: .3, w: -9, lo: 59, arp: '..4.5.4...4.5.3.' }],
      ] };
    W.z05_field = { name: 'บันไดใบเมเปิล', use: 'ทางภูเขาใบไม้แดง หุบเขาศาลเจ้าพันโคม', bpm: 84, beat: 4, bar: 16, key: ['B', 'minor'], space: { len: 2.2, damp: .55, pre: .02 }, echo: { t: 6, fb: .32 }, form: ['A', 'A2', 'C', 'B', 'A2', 'C'],
      ch: { ...CH, C: 'Bm F#m G D Em Bm F#m .' }, tr: [
        ['koto', { pan: -.08, rev: .32, ech: .2, mel: only(T, 'A A2') }],
        ['shaku', { pan: .14, rev: .46, ech: .18, mel: { B: T.B, C: 'b5:6 f#5:2 a5:4 b5 | c#6:8 a5 | d6:6 b5:2 g5:4 b5 | a5:8 f#5 | g5:4 e5 b5:6 g5:2 | f#5:4 d5 b4:8 | c#5:4 f#5 a5 c#6 | f#5:12 -:4' } }],
        ['koto', { pan: -.34, rev: .28, ech: .12, lo: 47, ring: 4, w: -9, arp: '0.2.3...2.3.4...' }],
        ['fog', { off: .5, rev: .38, lo: 54, hi: 71, w: -12, pad: 3 }],
        ['bass', { rev: .08, lo: 35, w: -7, bass: '0.......2.....0.' }],
        ['rin', { pan: .4, rev: .6, w: -11, lo: 66, arp: '3...............|................' }],
        ['taiko', { on: .12, rev: .26, w: -6, drm: 'X.........x.....' }],
        ['shime', { on: .26, pan: .3, rev: .22, drm: 'x.o.x.oox.o.x.oo' }],
        ['ka', { on: .34, pan: -.35, rev: .24, drm: '....x.......x.x.' }],
        ['shami', { on: .4, pan: .34, rev: .18, lo: 47, w: -9, arp: '0..0..2.0..3..2.' }],
        ['odaiko', { on: .5, rev: .32, drm: 'X.......X.....x.' }],
        ['stac', { on: .56, pan: -.24, rev: .24, lo: 54, arp: '0.0.2.0.3.0.2.3.' }],
        ['shaku', { on: .54, pan: .22, rev: .44, w: -3, tp: 0, mel: only(T, 'A A2') }],
        ['strings', { on: .6, rev: .36, lo: 54, hi: 74, pad: 3 }],
        ['oohs', { on: .7, rev: .44, lo: 59, hi: 78, pad: 3 }],
        ['taiko', { on: .72, pan: .1, rev: .24, drm: 'X.xxX.x.X.xxX.xx' }],
      ] }; }

  // ==================== 6 บึงหิ่งห้อย: ขลุ่ยไทยกับระนาดเบา จังหวะพายเรือ (ห้าเสียงบนโด ทำนองแต่งใหม่ ไม่ได้มาจากเพลงไทยเดิม)
  { const T = {
    A: 'g5:4 a5:2 g5 e5:4 g5 | c6:6 a5:2 g5:8 | a5:4 g5:2 e5 d5:4 e5 | c5:4 /e5:8 -:4 | a5:4 c6:2 a5 g5:4 a5 | /c6:8 a5 | d6:4 c6:2 a5 g5:4 d5 | e5:4 d5:2 c5:6 -:4',
    A2: 'e5:4 g5:2 a5 c6:4 g5 | /e5:4 d5:2 e5 g5:8 | a5:4 c6:2 d6 e6:4 c6 | /a5:12 -:4 | d6:4 c6:2 a5 d5:4 a5 | a5:4 g5:2 f5 d5:8 | d5:4 g5:2 a5 g5:4 d5 | c5:12 -:4',
    B: 'c6:6 d6:2 c6:4 a5 | d6:6 b5:2 g5:8 | g5:4 e5:2 g5 b5:8 | a5:4 e5:2 d5 c5:8 | c6:4 a5:2 g5 f5:4 a5 | b5:4 d6:2 b5 g5:8 | e5:2 g5 a5 c6 g5:8 | e5:4 d5 c5 -:4',
    }, CH = { A: 'C . Am . F . G C', A2: 'C . Am . Dm . G C', B: 'F G Em Am F G C .' };
    W.z06_town = { name: 'โคมลอยที่บางหิ่งห้อย', use: 'ตลาดน้ำบางหิ่งห้อย', bpm: 72, beat: 4, bar: 16, key: ['C', 'major'], space: { len: 1.5, damp: .56 }, echo: { t: 6, fb: .26 }, form: ['A', 'A2', 'C', 'B', 'A2'],
      ch: { ...CH, C: 'C Am F G C Am G C' }, tr: [
        ['khlui', { pan: .1, rev: .32, ech: .12, mel: only(T, 'A A2 B') }],
        ['ranat', { pan: -.14, rev: .22, ech: .06, mel: { C: 'c5:2 e5 g5 a5 c6 a5 g5 e5 | a4:2 c5 e5 g5 a5 g5 e5 c5 | f5:2 a5 c6 d6 c6 a5 g5 f5 | g5:2 a5 b5 d6 g5:8 | e5:2 g5 c6 e6 d6 c6 a5 g5 | a5:2 c6 e6 c6 a5 g5 e5 a5 | g5:2 d5 g5 b5 d6 b5 a5 g5 | c6:4 g5 c5:8' } }],
        ['ranat', { pan: -.34, rev: .22, w: -9, lo: 60, arp: { '*': '0.2.3.2.4.2.3.2.', C: null } }],
        ['ching', { pan: .42, rev: .3, w: -17, drm: 'x...............' }],
        ['chap', { pan: .42, rev: .2, w: -17, drm: '........x.......' }],
        ['bass', { rev: .08, lo: 36, w: -7, bass: '0.......2.......' }],
        ['thon', { on: .06, rev: .18, w: -8, drm: 'x.....x...x.....' }],
        ['tek', { on: .06, pan: .2, rev: .2, w: -15, drm: '....x.......x.x.' }],
        ['oohs', { on: .12, rev: .4, lo: 57, hi: 76, w: -14, pad: 3 }],
        ['kalimba', { on: .22, pan: .4, rev: .34, ech: .24, w: -13, lo: 72, arp: '......3.......4.|................' }],
        ['ranat', { on: .46, pan: .3, rev: .24, w: -7, mel: { A: roll(T.A, 1), A2: roll(T.A2, 1) } }],
        ['khlui', { on: .54, pan: -.25, rev: .32, w: -6, har: 1, mel: only(T, 'A2 B') }],
        ['shaker', { on: .5, pan: -.4, rev: .1, drm: 'x.o.x.oox.o.x.oo' }],
      ] };
    W.z06_field = { name: 'พายเรือใต้แสงหิ่งห้อย', use: 'บึงบัวยามเย็น ป่าโกงกางรากเดิน', bpm: 92, beat: 4, bar: 16, key: ['C', 'major'], space: { len: 1.8, damp: .56 }, echo: { t: 6, fb: .32 }, form: ['A', 'A2', 'C', 'B', 'A2', 'C'],
      ch: { ...CH, C: 'Am . G . F . Em .' }, tr: [
        ['ranat', { pan: -.06, rev: .24, ech: .1, mel: { A: roll(T.A, 1), A2: roll(T.A2, 1) } }],
        ['khlui', { pan: .14, rev: .34, ech: .16, mel: { B: T.B, C: 'a5:4 c6:2 a5 e5:4 g5 | a5:12 -:4 | g5:4 b5:2 g5 d5:4 e5 | g5:12 -:4 | a5:4 c6:2 d6 c6:4 a5 | f5:4 g5:2 a5 c6:8 | b5:4 g5:2 e5 b4:4 e5 | g5:6 /e5 -:4' } }],
        ['ranat', { pan: -.36, rev: .2, w: -10, lo: 60, arp: '0..2..3...2.3.2.' }],
        ['ching', { pan: .42, rev: .3, w: -17, drm: 'x...............' }],
        ['chap', { pan: .42, rev: .2, w: -17, drm: '........x.......' }],
        ['bass', { rev: .06, lo: 36, w: -5, bass: '0.....0.2.......' }],
        ['thon', { rev: .18, w: -7, drm: 'x..x..x...x..x..' }],
        ['oohs', { on: .1, rev: .4, lo: 57, hi: 76, w: -13, pad: 3 }],
        ['tek', { on: .22, pan: .24, rev: .2, w: -10, drm: '..x.x.xx..x.x.xo' }],
        ['taiko', { on: .34, rev: .22, drm: 'X.....x...X.....' }],
        ['shaker', { on: .38, pan: -.4, rev: .1, drm: 'xoxoxoxxxoxoxoxx' }],
        ['stac', { on: .48, pan: .28, rev: .2, lo: 48, arp: '0..0..2.0..3..2.' }],
        ['conga', { on: .52, pan: -.2, rev: .18, w: -7, drm: '..xx..x...xx..xx' }],
        ['khlui', { on: .54, pan: .2, rev: .32, w: -3, mel: only(T, 'A A2') }],
        ['strings', { on: .6, rev: .32, lo: 55, hi: 74, pad: 3 }],
        ['odaiko', { on: .68, rev: .28, drm: 'X.......X..x....' }],
        ['voice', { on: .74, pan: -.2, rev: .46, w: -5, mel: { '*': null, C: 'e5:16 | c5 | d5 | b4 | c5 | f5 | g5 | b4', A2: 'g5:16 | e5 | c5 | e5 | f5 | a5 | d5 | c5' } }],
      ] }; }

  // ==================== 7 ทุ่งน้ำแข็งแสงเหนือ: เซเลสตากับเครื่องสายเบา เย็นใส (อีเมเจอร์ สามจังหวะ)
  { const T = {
    A: 'b5:4 g#5:2 b5 e6:4 | d#6:4 b5:8 | g#5:4 e5:2 g#5 c#6:4 | b5:4 g#5:8 | a5:4 c#6:2 b5 a5:4 | e5:4 a5:8 | b5:4 a5:2 f#5 d#5:4 | f#5:12',
    A2: 'b5:4 g#5:2 b5 e6:4 | f#6:4 e6:2 d#6 b5:4 | c#6:4 b5:2 c#6 e6:4 | g#5:12 | a5:4 b5:2 c#6 e6:4 | d#6:4 b5:2 a5 f#5:4 | g#5:4 b5:2 e5 e5:4 | e5:12',
    B: 'c#6:6 e6:2 c#6:4 | b5:6 g#5:2 e5:4 | a5:6 c#6:2 a5:4 | g#5:6 e5:2 c#5:4 | e5:4 a5 c#6 | b5:4 e6 g#5 | f#5:4 a5 b5 | d#6:8 b5:4',
    }, CH = { A: 'Emaj7 . C#m . Amaj7 . B .', A2: 'Emaj7 . C#m . Amaj7 B E .', B: 'A E/G# F#m C#m A E B .' };
    W.z07_town = { name: 'กระดิ่งน้ำแข็งที่ฟรอสเบล', use: 'เมืองกระท่อมซุงฟรอสเบล', bpm: 80, beat: 4, bar: 12, key: ['E', 'major'], space: { len: 2.2, damp: .4, pre: .02 }, echo: { t: 4, fb: .34 }, form: ['A', 'A2', 'B', 'C', 'A2', 'B'],
      ch: { ...CH, C: 'C#m B A E F#m C#m B .' }, tr: [
        ['celesta', { pan: .08, rev: .36, ech: .2, mel: { ...T, C: 'e6:4 d#6:2 c#6 g#5:4 | d#6:4 c#6:2 b5 f#5:4 | c#6:4 b5:2 a5 e5:4 | g#5:4 b5:8 | a5:2 c#6 f#6:4 e6 | e6:2 d#6 c#6:4 g#5 | f#5:4 b5 d#6 | b5:12' } }],
        ['violin', { pan: -.24, rev: .4, w: -4, tp: -12, mel: { B: T.B, C: 'g#5:12 | f#5 | e5 | b5 | a5 | g#5 | f#5 | d#5' } }],
        ['strings', { rev: .4, lo: 52, hi: 74, pad: 3 }],
        ['harp', { pan: -.34, rev: .3, lo: 45, ring: 8, arp: '0.2.3.4.3.2.' }],
        ['sleigh', { pan: .4, rev: .24, w: -19, drm: 'x...o...o...' }],
        ['pizz', { on: .1, rev: .2, lo: 33, bass: '0...........' }],
        ['rin', { on: .14, pan: .5, rev: .5, w: -12, lo: 71, arp: '3...........|............|............|............' }],
        ['accord', { on: .22, pan: .24, rev: .26, w: -14, lo: 56, arp: '....(12)...(12)...' }],
        ['brush', { on: .24, pan: -.3, rev: .16, w: -15, drm: '....x...x...' }],
        ['stomp', { on: .48, rev: .18, w: -7, drm: 'X...........' }],
        ['flute', { on: .52, pan: .2, rev: .36, w: -5, tp: 0, har: 1, mel: only(T, 'A2 B') }],
        ['clap', { on: .54, pan: .1, rev: .26, w: -13, drm: '....x...x...' }],
        ['oohs', { on: .6, rev: .44, lo: 59, hi: 78, pad: 3 }],
      ] };
    W.z07_field = { name: 'ใต้ผ้าม่านแสงเหนือ', use: 'ทุ่งหิมะขาว ทะเลสาบแช่แข็ง', bpm: 100, beat: 4, bar: 12, key: ['E', 'major'], space: { len: 2.7, damp: .38, pre: .025 }, echo: { t: 4, fb: .4 }, form: ['A', 'A2', 'C', 'B', 'A2', 'C', 'B', 'C'],
      ch: { ...CH, C: 'C#m . A . F#m . G# .' }, tr: [
        ['voice', { pan: .06, rev: .5, ech: .2, tp: -12, mel: only(T, 'A A2') }],
        ['violin', { pan: -.16, rev: .42, ech: .12, mel: { B: T.B, C: 'g#5:6 c#6:2 d#6:4 | e6:8 c#6:4 | a5:6 c#6:2 e6:4 | c#6:12 | f#5:6 a5:2 c#6:4 | f#6:8 e6:4 | d#6:6 c6:2 g#5:4 | g#5:12' }, tp: -12 }],
        ['celesta', { pan: .34, rev: .42, ech: .28, lo: 64, arp: '0.3.2.4.3.5.' }],
        ['glass', { off: .5, rev: .42, lo: 57, hi: 76, pad: 3 }],
        ['pizz', { rev: .18, lo: 33, bass: '0.......2...' }],
        ['sleigh', { pan: -.4, rev: .24, w: -19, drm: 'x...o...o...' }],
        ['strings', { on: .1, rev: .38, lo: 52, hi: 74, pad: 3 }],
        ['frame', { on: .24, rev: .26, w: -5, drm: 'X.....x.x...' }],
        ['bass', { on: .3, rev: .06, lo: 28, bass: '0...0...2...' }],
        ['stac', { on: .38, pan: .26, rev: .24, lo: 52, arp: '0.2.3.2.3.2.' }],
        ['shaker', { on: .42, pan: -.3, rev: .12, drm: 'xoxoxoxoxoxo' }],
        ['timp', { on: .48, rev: .34, lo: 37, bass: '0.....0.2...' }],
        ['taiko', { on: .54, rev: .26, drm: 'X...x.x.X...' }],
        ['horn', { on: .58, pan: .16, rev: .4, tp: -12, mel: { '*': null, C: 'e5:12 | g#5 | e5 | a5 | c#6 | a5 | g#5 | d#6', A2: 'g#5:12 | b5 | e5 | g#5 | c#6 | b5 | b5 | g#5' } }],
        ['celesta', { on: .6, pan: .2, rev: .4, w: -3, mel: { A: T.A, A2: T.A2, B: T.B } }],
        ['choir', { on: .72, rev: .48, lo: 56, hi: 76, pad: 3 }],
        ['crash', { on: .66, pan: -.3, rev: .4, drm: 'X...........|............|............|............' }],
      ] }; }

  K.worldSongTools = { roll, only }; if (typeof module !== 'undefined' && module.exports) module.exports = W;
})(typeof window !== 'undefined' ? window : globalThis);
