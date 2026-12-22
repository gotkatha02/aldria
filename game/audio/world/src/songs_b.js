// songs_b.js — เพลงโลกเปิด โซน 8-15 และเพลงเจ้าถิ่น  (วิธีเขียนดูหัวไฟล์ songs_a.js)
(function (root) {
  const K = root.AldriaAudioKit = root.AldriaAudioKit || {}, W = K.worldSongs = K.worldSongs || {}; if (!K.worldSongTools && typeof require !== 'undefined') require('./songs_a.js'); const { only } = K.worldSongTools;

  // ==================== 8 หุบผาเครื่องจักร: เครื่องทองเหลืองกับจังหวะเครื่องจักร (เอฟไมเนอร์ เน้นจังหวะ 3+3+2)
  { const T = {
    A: 'f5:3 ab5 c6:4 bb5:2 ab5:4 | g5:3 f5 c5:6 -:4 | f5:3 ab5 db6:4 c6:2 ab5:4 | bb5:6 g5:2 eb5:8 | c6:3 ab5 f5:4 g5:2 ab5:4 | c6:3 bb5 ab5:6 -:4 | bb5:3 ab5 f5:4 ab5:2 bb5:4 | g5:3 e5 c5:6 -:4',
    A2: 'f5:3 ab5 c6:4 db6:2 c6:4 | ab5:3 g5 f5:6 -:4 | ab5:3 db6 f6:4 eb6:2 db6:4 | eb6:6 bb5:2 g5:8 | c6:3 c6 ab5:4 bb5:2 c6:4 | db6:3 c6 ab5:4 f5:6 | g5:3 bb5 c6:4 g5:2 e5:4 | f5:12 -:4',
    B: 'c6:6 eb6:2 c6:4 ab5 | bb5:6 g5:2 eb5:8 | ab5:6 c6:2 ab5:4 f5 | g5:6 eb5:2 c5:8 | f5:4 ab5 db6:6 c6:2 | c6:4 ab5 eb5:8 | f5:4 bb5 db6 bb5 | c6:8 g5:4 e5',
    }, CH = { A: 'Fm . Db Eb Fm . Bbm C', A2: 'Fm . Db Eb Fm Db C Fm', B: 'Ab Eb Fm Cm Db Ab Bbm C' };
    W.z08_town = { name: 'เข็มนาฬิกาแห่งโคเปอร์กลาส', use: 'เมืองไอน้ำโคเปอร์กลาส', bpm: 104, beat: 4, bar: 16, key: ['F', 'minor'], space: { len: 1.4, damp: .5 }, echo: { t: 6, fb: .22 }, form: ['A', 'A2', 'B', 'C', 'A2', 'B'],
      ch: { ...CH, C: 'Db Eb Cm Fm Db Eb C .' }, tr: [
        ['trumpet', { pan: .1, rev: .24, ech: .06, tp: -12, mel: T }],
        ['clarinet', { pan: -.18, rev: .24, ech: .1, mel: { C: 'ab5:2 f5 ab5 db6 ab5:4 f5 | bb5:2 g5 bb5 eb6 bb5:4 g5 | g5:2 eb5 g5 c6 g5:4 eb5 | ab5:2 f5 ab5 c6 f5:8 | f5:2 ab5 db6:4 c6:2 bb5 ab5:4 | g5:2 bb5 eb6:4 db6:2 bb5 g5:4 | e5:2 g5 c6 e6 c6:4 g5 | c6:12 -:4' } }],
        ['tuba', { rev: .14, lo: 29, bass: '0...2...0...2...' }],
        ['accord', { pan: -.34, rev: .16, w: -10, lo: 53, arp: '..(12)...(12)...(12)...(12).' }],
        ['tick', { pan: -.45, rev: .2, w: -15, drm: 'x...x...x...x...' }],
        ['tock', { pan: .45, rev: .2, w: -15, drm: '..x...x...x...x.' }],
        ['gear', { pan: .3, rev: .24, w: -14, drm: '....x.......x...' }],
        ['clarinet', { on: .12, pan: .28, rev: .22, w: -7, har: 1, tp: 0, mel: only(T, 'A2 B') }],
        ['mbox', { on: .2, pan: .4, rev: .3, w: -13, lo: 65, arp: '3...4...5...4...' }],
        ['steam', { on: .22, pan: -.5, rev: .3, w: -15, drm: '................|............x...' }],
        ['kick', { on: .46, rev: .06, w: -5, drm: 'X.......X.......' }],
        ['snare', { on: .48, rev: .2, w: -9, drm: '....x.o.....x.oo' }],
        ['horn', { on: .54, pan: .2, rev: .3, w: -8, lo: 53, hold: 8, arp: '1.......2.......' }],
        ['trumpet', { on: .58, pan: -.24, rev: .26, tp: -12, har: 1, mel: only(T, 'A A2') }],
      ] };
    W.z08_field = { name: 'รางเหล็กไม่เคยหลับ', use: 'หุบผารางรถไฟ ลานซากจักรยักษ์', bpm: 126, beat: 4, bar: 16, key: ['F', 'minor'], space: { len: 1.7, damp: .5 }, echo: { t: 6, fb: .26 }, form: ['A', 'A2', 'C', 'B', 'A2', 'C', 'B'],
      ch: { ...CH, C: 'Fm Gb Fm Gb Bbm . C .' }, tr: [
        ['horn', { pan: .08, rev: .3, tp: -12, mel: only(T, 'A A2 B') }],
        ['trumpet', { pan: -.1, rev: .28, tp: -12, mel: { C: 'c6:3 c6 c6:2 ab5:4 f5 | db6:3 db6 bb5:2 gb5:8 | c6:3 c6 c6:2 ab5:4 c6 | db6:3 bb5 gb5:2 db5:8 | db6:6 c6:2 bb5:4 f5 | bb5:3 db6 f6:6 -:4 | e6:6 db6:2 c6:4 g5 | c6:12 -:4' } }],
        ['tuba', { rev: .1, lo: 29, bass: '0..0..0.0..0..2.' }],
        ['piston', { pan: -.15, rev: .16, w: -8, drm: 'x...x...x...x...' }],
        ['gear', { pan: .35, rev: .22, w: -14, drm: '..x...x...x...xx' }],
        ['stac', { pan: -.32, rev: .16, w: -10, lo: 53, arp: '0..0..2.0..0..3.' }],
        ['steam', { on: .08, pan: .5, rev: .3, w: -15, drm: '............x...|................' }],
        ['strings', { on: .12, rev: .28, lo: 53, hi: 72, pad: 3 }],
        ['kick', { on: .28, rev: .05, drm: 'X.....X.X.....x.' }],
        ['snare', { on: .36, rev: .2, drm: '....X..o....X.oo' }],
        ['anvil', { on: .42, pan: .4, rev: .3, w: -13, drm: '....x.......x...' }],
        ['fuzz', { on: .48, rev: .05, lo: 29, bass: '0..0..0.0..0..2.' }],
        ['stac', { on: .52, pan: .28, rev: .18, lo: 53, arp: '0202320232023232' }],
        ['trumpet', { on: .58, pan: .2, rev: .28, tp: -12, mel: only(T, 'A2 B') }],
        ['trumpet', { on: .7, pan: -.24, rev: .28, tp: -12, har: 1, mel: { A2: T.A2, B: T.B } }],
        ['taiko', { on: .62, rev: .2, drm: 'X..x..x.X..x..xx' }],
        ['crash', { on: .6, pan: .3, rev: .3, drm: 'X...............|................|................|................' }],
      ] }; }

  // ==================== 9 ป่าดงดิบต้นไม้ยักษ์: เครื่องเคาะไม้กับขลุ่ยลึก (บีแฟลตไมเนอร์ 12/8 ไขว้จังหวะ)
  { const T = {
    A: 'f4:3 ab4 bb4:6 | db5:3 bb4:2 ab4:1 bb4:6 | eb5:3 c5 ab4:6 | eb4:3 ab4 c5 -:3 | db5:3 bb4 gb4 db5 | eb5:6 c5:3 ab4 | bb4:3 ab4:2 f4:1 /bb4:6 | f4:9 -:3',
    A2: 'bb4:3 db5 f5:6 | eb5:3 db5:2 bb4:1 f5:6 | eb5:3 ab5 eb5 c5 | /ab4:9 -:3 | bb4:3 db5 gb5 f5 | eb5:6 ab4 | db5:3 ab4:2 f4:1 bb4:6 | bb4:9 -:3',
    B: 'db5:6 gb5:3 db5 | f5:6 db5:3 ab4 | gb5:3 eb5 bb4:6 | db5:3 bb4 f4:6 | bb4:3 db5:2 eb5:1 gb5:6 | f5:3 eb5:2 db5:1 ab4:6 | c5:3 eb5 ab5 eb5 | c5:9 -:3',
    }, CH = { A: 'Bbm . Ab . Gb Ab Bbm .', A2: 'Bbm . Ab . Gb Ab Bbm .', B: 'Gb Db Ebm Bbm Gb Db Ab .' };
    W.z09_town = { name: 'อาร์บอเรียเหนือทะเลหมอก', use: 'หมู่บ้านบนต้นไม้อาร์บอเรีย', bpm: 84, beat: 3, bar: 12, key: ['Bb', 'minor'], space: { len: 1.9, damp: .62 }, echo: { t: 3, fb: .34 }, form: ['A', 'A2', 'C', 'B', 'A2'],
      ch: { ...CH, C: 'Db Ab Bbm Gb Db Ab Gb Ab' }, tr: [
        ['lowflute', { pan: .1, rev: .38, ech: .14, mel: T }],
        ['marimba', { pan: -.12, rev: .24, ech: .12, mel: { C: 'f5:2 ab5:1 db5:3 f5:2 ab5:1 f5:3 | eb5:2 ab5:1 c5:3 eb5:6 | db5:2 f5:1 bb5:3 ab5:2 f5:1 db5:3 | bb4:2 db5:1 gb5:3 db5:6 | ab5:2 f5:1 db5:3 f5:2 ab5:1 db6:3 | c6:2 ab5:1 eb5:3 ab5:6 | bb5:2 gb5:1 db5:3 gb5:2 bb5:1 gb5:3 | ab5:3 eb5 c5:6' } }],
        ['kalimba', { pan: .34, rev: .3, ech: .18, w: -8, lo: 65, arp: '0.23.24.23.4' }],
        ['marimba', { pan: -.36, rev: .2, w: -10, lo: 46, arp: '0..2.03..2.0' }],
        ['logd', { pan: .2, rev: .26, w: -12, drm: 'x..x.x..x.x.' }],
        ['fog', { rev: .4, lo: 53, hi: 71, w: -12, pad: 3 }],
        ['bass', { on: .1, rev: .08, lo: 34, w: -7, bass: '0.....2.....' }],
        ['shaker', { on: .14, pan: -.4, rev: .12, drm: 'o.xo.xo.xo.x' }],
        ['conga', { on: .22, pan: -.24, rev: .2, w: -12, drm: '...x.x......' }],
        ['oohs', { on: .24, rev: .44, lo: 58, hi: 77, w: -13, pad: 3 }],
        ['bongo', { on: .48, pan: .28, rev: .18, w: -10, drm: '..x.xx..x.xx' }],
        ['clap', { on: .54, pan: .1, rev: .3, w: -13, drm: '...x.....x..' }],
        ['voice', { on: .56, pan: -.24, rev: .46, w: -6, mel: only(T, 'A2 B') }],
      ] };
    W.z09_field = { name: 'ลมหายใจของรากไม้', use: 'ดงเฟิร์นยักษ์ วิหารรากไม้', bpm: 108, beat: 3, bar: 12, key: ['Bb', 'minor'], space: { len: 2.1, damp: .64 }, echo: { t: 3, fb: .38 }, form: ['A', 'A2', 'C', 'B', 'A2', 'C', 'B'],
      ch: { ...CH, C: 'Bbm . Ebm . Bbm . F .' }, tr: [
        ['marimba', { pan: -.08, rev: .26, ech: .16, mel: { A: T.A, A2: T.A2 } }],
        ['lowflute', { pan: .14, rev: .4, ech: .18, mel: { B: T.B, C: 'bb5:3 f5:2 ab5:1 bb5:6 | db6:3 bb5 f5:6 | gb5:3 eb5:2 gb5:1 bb5:6 | gb5:3 eb5 bb4:6 | f5:3 ab5:2 bb5:1 db6:6 | bb5:3 ab5 f5:6 | a5:3 c6:2 a5:1 f5:6 | c5:3 f5 a5 -:3' }, tp: 0 }],
        ['kalimba', { pan: .38, rev: .28, w: -10, lo: 65, arp: '0.2.3.2.4.3.' }],
        ['logd', { pan: .22, rev: .24, w: -9, drm: 'x.xx.xx.x.xx' }],
        ['conga', { pan: -.26, rev: .2, w: -8, drm: '...x.x...xx.' }],
        ['bass', { rev: .06, lo: 34, w: -5, bass: '0..0..2..0..' }],
        ['fog', { off: .5, rev: .4, lo: 53, hi: 71, w: -12, pad: 3 }],
        ['shaker', { on: .1, pan: -.4, rev: .1, drm: 'x.ox.ox.ox.o' }],
        ['bongo', { on: .24, pan: .3, rev: .18, w: -8, drm: 'x.xx..x.xx.x' }],
        ['taiko', { on: .32, rev: .24, drm: 'X.....X..x..' }],
        ['bamboo', { on: .38, pan: -.4, rev: .26, w: -10, drm: '..x..x.x..x.' }],
        ['marimba', { on: .44, pan: -.34, rev: .2, w: -8, lo: 58, arp: '024203024253' }],
        ['wardrum', { on: .52, rev: .28, w: -1.5, drm: 'X........x..' }],
        ['stac', { on: .58, pan: .28, rev: .22, lo: 46, arp: '0..0.02..0.3' }],
        ['voice', { on: .56, pan: -.2, rev: .46, w: -3, mel: { A2: T.A2, B: T.B } }],
        ['hey', { on: .68, rev: .4, drm: '............|.........X..' }],
        ['lowflute', { on: .6, pan: .2, rev: .4, w: -2, tp: 0, mel: { A: T.A, A2: T.A2 } }],
        ['choir', { on: .76, rev: .44, lo: 58, hi: 77, pad: 3 }],
      ] }; }

  // ==================== 10 ทุ่งดอกไม้วิญญาณ: กล่องดนตรีกับออร์แกนม้าหมุน วอลซ์คีย์ไมเนอร์ หวานปนเศร้า (เอฟชาร์ปไมเนอร์)
  { const T = {
    A: 'c#6:8 a5:4 | f#5:4 g#5 a5 | d6:8 b5:4 | f#5:8 -:4 | b5:8 g#5:4 | f5:4 g#5 b5 | a5:6 g#5:2 a5:4 | c#5:8 -:4 | d5:4 f#5 a5 | d6:6 c#6:2 b5:4 | c#6:8 e6:4 | a5:8 -:4 | b5:4 d6 f#5 | g#5:4 b5 f5 | f#5:8 c#5:4 | f#5:8 -:4',
    B: 'e6:8 c#6:4 | a5:4 b5 c#6 | b5:8 g#5:4 | e5:8 -:4 | a5:4 c#6 f#6 | e6:6 d6:2 c#6:4 | g#5:4 c#6 e6 | c#6:8 -:4 | d6:4 c#6 a5 | f#5:8 a5:4 | e5:4 a5 c#6 | e6:8 -:4 | d6:4 b5 f#5 | b5:4 a5 f#5 | g#5:6 a5:2 b5:4 | c#6:8 -:4',
    }, CH = { A: 'F#m . Bm . C#7 . F#m . D . A . Bm C#7 F#m .', B: 'A . E . F#m . C#m . D . A/C# . Bm . C#7 .' };
    W.z10_town = { name: 'ม้าหมุนของคนคิดถึง', use: 'เมืองงานวัดผีลูมินารี', bpm: 126, beat: 4, bar: 12, key: ['F#', 'minor'], space: { len: 1.8, damp: .5 }, echo: { t: 4, fb: .3 }, form: ['A', 'B', 'A', 'C', 'B'],
      ch: { ...CH, C: 'D . A . D . A . Bm . F#m . E . C#7 .' }, tr: [
        ['carousel', { pan: .06, rev: .26, ech: .06, mel: { ...T, C: 'f#5:2 a5 d6:4 a5 | d6:4 a5 f#5 | e5:2 a5 c#6:4 a5 | e6:4 c#6 a5 | f#5:2 a5 d6:4 f#6 | e6:4 d6 a5 | c#6:2 d6 c#6:4 a5 | e5:8 -:4 | d6:2 c#6 b5:4 f#5 | b5:4 d6 f#6 | c#6:2 b5 a5:4 f#5 | a5:4 c#6 f#5 | e6:2 d6 b5:4 g#5 | b5:4 e6 g#6 | f6:4 c#6 g#5 | c#6:8 -:4' } }],
        ['tuba', { rev: .12, lo: 30, bass: '0...........|2...........' }],
        ['carousel', { pan: -.34, rev: .18, w: -11, lo: 54, arp: '....(12)...(12)...' }],
        ['mbox', { pan: .36, rev: .34, ech: .16, w: -10, lo: 66, arp: '0.2.3.4.3.2.' }],
        ['tamb', { pan: .4, rev: .2, drm: '....o...x...' }],
        ['fog', { rev: .4, lo: 54, hi: 71, w: -14, pad: 3 }],
        ['mbox', { on: .1, pan: .2, rev: .36, w: -6, tp: 12, turn: [1, 2], mel: { A: 'f#4:12 | c#5 | d5 | b4 | g#4 | b4 | a4 | f#4 | f#4 | d5 | e5 | c#5 | d5 | c#5 | a4 | f#4' } }],
        ['violin', { on: .2, pan: -.26, rev: .36, w: -6, tp: 0, har: 1, mel: { B: T.B } }],
        ['kick', { on: .46, rev: .08, w: -6, drm: 'X...........' }],
        ['snare', { on: .5, rev: .2, w: -12, drm: '....x...x.oo' }],
        ['accord', { on: .54, pan: -.2, rev: .24, w: -5, har: 1, mel: { A: T.A } }],
        ['oohs', { on: .58, rev: .46, lo: 57, hi: 76, pad: 3 }],
        ['chimes', { on: .24, pan: .5, rev: .4, w: -15, drm: 'x...........' + '|............'.repeat(15) }],
      ] };
    W.z10_field = { name: 'กล่องดนตรีในทุ่งโคมผี', use: 'ทุ่งดอกไม้ไฟวิญญาณ สวนโคมลอย', bpm: 144, beat: 4, bar: 12, key: ['F#', 'minor'], space: { len: 2.6, damp: .5, pre: .02 }, echo: { t: 4, fb: .38 }, form: ['A', 'C', 'B', 'A', 'C', 'B'],
      ch: { ...CH, C: 'F#m . E . D . C#7 . F#m . E . D . C#7 .' }, tr: [
        ['mbox', { pan: .08, rev: .4, ech: .16, mel: { A: T.A } }],
        ['violin', { pan: -.14, rev: .38, ech: .1, mel: { B: T.B } }],
        ['voice', { pan: .1, rev: .54, ech: .2, mel: { C: 'f#5:12 | a5:8 g#5:4 | g#5:12 | b5:8 a5:4 | a5:12 | d6:8 c#6:4 | c#6:12 | g#5:8 -:4 | c#6:12 | f#6:8 e6:4 | e6:12 | b5:8 g#5:4 | f#5:8 a5:4 | d6:8 b5:4 | g#5:8 b5:4 | c#6:8 -:4' }, tp: -12 }],
        ['harp', { off: .6, pan: -.34, rev: .32, w: -9, lo: 42, ring: 6, arp: '0.2.3.4.3.2.' }],
        ['fog', { off: .5, rev: .42, lo: 54, hi: 71, w: -11, pad: 3 }],
        ['pizz', { rev: .2, lo: 30, bass: '0...........' }],
        ['rin', { pan: .4, rev: .6, w: -12, lo: 66, arp: '3...........|............|............|............' }],
        ['carousel', { on: .12, pan: -.36, rev: .24, w: -13, lo: 54, arp: '....(12)...(12)...' }],
        ['bass', { on: .26, rev: .06, lo: 30, bass: '0.......2...' }],
        ['brush', { on: .28, pan: .2, rev: .18, drm: '....x...x...' }],
        ['kick', { on: .34, rev: .06, drm: 'X...........|X.....x.....' }],
        ['stac', { on: .42, pan: .28, rev: .24, lo: 54, arp: '0.2.3.2.3.2.' }],
        ['snare', { on: .48, rev: .24, w: -7, drm: '....x.o.x.o.' }],
        ['taiko', { on: .54, rev: .24, drm: 'X.......x...|X...x...x.x.' }],
        ['strings', { on: .5, rev: .38, lo: 54, hi: 74, pad: 3 }],
        ['carousel', { on: .58, pan: .14, rev: .28, w: -3, mel: { A: T.A } }],
        ['choir', { on: .7, rev: .48, lo: 57, hi: 76, pad: 3 }],
        ['horn', { on: .7, pan: .2, rev: .36, tp: -12, mel: { '*': null, B: 'c#5:12 | e5 | g#5 | b4 | a5 | f#5 | e5 | g#5 | f#5 | a5 | e5 | c#5 | b4 | f#5 | f5 | g#5', C: 'c#5:12 | f#5 | e5 | g#5 | f#5 | a5 | g#5 | f5 | a5 | c#6 | b5 | g#5 | a5 | f#5 | f5 | g#5' } }],
      ] }; }

  // ==================== 11 ทุ่งลาเวนเดอร์คริสตัล: ฮาร์ปกับไวโอลิน ฉลาดๆ ซนๆ (เอเมเจอร์ คอร์ดยืมหักมุม)
  { const T = {
    A: 'e5:2 a5 c#6 b5 a5:4 e5 | a#5:3 b5:1 c#6:4 a#5:2 f#5 -:4 | d6:2 c#6 b5 a5 f#5:4 b5 | g#5:6 b5:2 e5:4 -:4 | c#6:2 b5 a5 c#6 e6:4 c#6 | d6:3 c#6:1 d6:4 f#5:2 a5 d6:4 | d#6:2 c#6 b5 a5 f#5:4 a5 | g#5:4 b5:2 g#5 e5:4 -:4',
    A2: 'e5:2 a5 c#6 b5 a5:4 c#6 | e6:3 d6:1 c#6:4 a#5:2 c#6 -:4 | d6:2 c#6 b5 d6 f#6:4 d6 | b5:6 g#5:2 e5:4 -:4 | f#5:2 a5 d6 a5 f#5:4 a5 | g#5:2 b5 e6 b5 g#5:4 b5 | c#6:3 b5:1 a5:4 e5 a5 | a5:8 -:8',
    B: 'f#5:6 a5:2 d6:8 | e6:6 c#6:2 a5:8 | d6:6 c#6:2 b5:4 f#5 | a5:6 f#5:2 c#5:8 | d5:4 f#5 a5 d6 | c#6:6 b5:2 a5:4 e5 | d#5:4 f#5 a5 b5 | g#5:8 b5:4 e6',
    }, CH = { A: 'A F#7 Bm E A/C# D B7 E', A2: 'A F#7 Bm E D E A .', B: 'D A/C# Bm F#m D A B7 E' };
    W.z11_town = { name: 'คาบเรียนแรกที่อาร์คานัม', use: 'เมืองสถาบันเวทอาร์คานัม', bpm: 100, beat: 4, bar: 16, key: ['A', 'major'], space: { len: 1.7, damp: .48 }, echo: { t: 6, fb: .26 }, form: ['A', 'A2', 'B', 'C', 'A2', 'B'],
      ch: { ...CH, C: 'F#m C#m D A Bm F#m E .' }, tr: [
        ['harp', { pan: -.06, rev: .28, ech: .12, mel: { A: T.A, C: 'f#5:2 a5 c#6 f#6 e6 c#6 a5:4 | g#5:2 c#6 e6 c#6 g#5:8 | f#5:2 a5 d6 f#6 e6 d6 a5:4 | e5:2 a5 c#6 a5 e5:8 | d5:2 f#5 b5 d6 c#6 b5 f#5:4 | a5:2 c#6 f#6 c#6 a5:8 | g#5:2 b5 d6 b5 g#5 e5 g#5:4 | b5:12 -:4' } }],
        ['violin', { pan: .16, rev: .3, ech: .08, mel: only(T, 'A2 B') }],
        ['pizz', { rev: .18, lo: 33, bass: '0...2...0...2...' }],
        ['pizz', { pan: .34, rev: .18, w: -10, lo: 52, arp: '..(12)...(12)...(12)..(12)(12).' }],
        ['celesta', { pan: .42, rev: .34, ech: .22, w: -12, lo: 69, arp: '....4.......5...|......3.....4...' }],
        ['strings', { rev: .32, lo: 52, hi: 73, w: -12, pad: 3 }],
        ['wood', { on: .08, pan: -.45, rev: .2, w: -16, drm: 'x..x..x.x..x..x.' }],
        ['clarinet', { on: .14, pan: -.26, rev: .26, w: -7, har: 1, mel: only(T, 'A2 B') }],
        ['shaker', { on: .2, pan: .3, rev: .1, drm: 'o.x.o.x.o.x.o.xo' }],
        ['harpsi', { on: .24, pan: -.36, rev: .24, w: -13, lo: 57, arp: '0...3...2...3...' }],
        ['brush', { on: .46, pan: .16, rev: .14, drm: '....x.......x.o.' }],
        ['bass', { on: .5, rev: .05, lo: 33, bass: '0.....0.2...2.0.' }],
        ['flute', { on: .54, pan: .24, rev: .32, w: -5, mel: { A: T.A, A2: T.A2 } }],
        ['tamb', { on: .56, pan: .36, rev: .2, drm: '....x.......x...' }],
      ] };
    W.z11_field = { name: 'คริสตัลร้องตอบ', use: 'ทุ่งลาเวนเดอร์ หุบคริสตัลร้องเพลง', bpm: 120, beat: 4, bar: 16, key: ['A', 'major'], space: { len: 2.3, damp: .4 }, echo: { t: 6, fb: .36 }, form: ['A', 'A2', 'C', 'B', 'A2', 'C', 'B'],
      ch: { ...CH, C: 'A G D A A G D E' }, tr: [
        ['violin', { pan: -.1, rev: .3, ech: .1, mel: { A: T.A, A2: T.A2 } }],
        ['flute', { pan: .16, rev: .34, ech: .16, mel: { C: 'e6:4 c#6:2 e6 a5:8 | d6:4 b5:2 d6 g5:8 | f#5:2 a5 d6:4 f#6 d6 | c#6:8 a5 | e6:4 c#6:2 e6 c#6:8 | b5:4 d6:2 b5 g5:8 | a5:4 d6 f#6:6 e6:2 | e6:8 b5:4 g#5', B: T.B } }],
        ['harp', { off: .6, pan: -.34, rev: .28, ech: .1, w: -8, lo: 45, ring: 4, arp: '0.2.3.4.5.4.3.2.' }],
        ['pizz', { rev: .16, lo: 33, bass: '0...0...2...0...' }],
        ['celesta', { pan: .4, rev: .42, ech: .3, w: -11, lo: 69, arp: '5...4...3...4...' }],
        ['glass', { off: .5, rev: .42, lo: 57, hi: 76, w: -12, pad: 3 }],
        ['shaker', { pan: .32, rev: .1, drm: 'x.o.x.oox.o.x.oo' }],
        ['strings', { on: .12, rev: .34, lo: 52, hi: 73, pad: 3 }],
        ['bass', { on: .26, rev: .05, lo: 33, bass: '0..0..0.2...0...' }],
        ['stac', { on: .32, pan: .26, rev: .22, lo: 52, arp: '0.2.32.20.2.32.3' }],
        ['kick', { on: .38, rev: .05, drm: 'X.....x.X.......' }],
        ['clap', { on: .42, pan: .1, rev: .28, drm: '....x.......x..x' }],
        ['harpsi', { on: .48, pan: -.38, rev: .24, w: -10, lo: 57, arp: '0232432302324532' }],
        ['taiko', { on: .56, rev: .22, drm: 'X.....x.X..x..x.' }],
        ['horn', { on: .56, pan: .2, rev: .34, tp: -12, mel: { '*': null, A2: 'c#5:16 | e5 | d5 | b4 | f#5 | g#5 | e5 | c#5', B: 'a5:16 | e5 | f#5 | c#5 | f#5 | e5 | a5 | b5', C: 'c#5:16 | d5 | a5 | e5 | a5 | g5 | f#5 | g#5' } }],
        ['violin', { on: .64, pan: .28, rev: .3, w: -3, har: 1, mel: { A2: T.A2, B: T.B } }],
        ['choir', { on: .74, rev: .44, lo: 57, hi: 76, pad: 3 }],
      ] }; }

  // ==================== 12 เกาะลอยฟ้า: เครื่องสายกว้างกับฟลุต รู้สึกบิน (ดีแฟลตเมเจอร์ ก้าวกว้าง)
  { const T = {
    A: 'db5:4 f5 ab5:8 | c6:6 bb5:2 ab5:4 eb5 | f5:4 bb5 db6:8 | bb5:2 ab5 f5:4 gb5:8 | ab5:6 bb5:2 ab5:4 f5 | db6:6 bb5:2 gb5:8 | eb5:4 ab5 c6:8 | eb6:12 -:4',
    A2: 'db5:4 f5 ab5:8 | eb6:6 c6:2 ab5:8 | db6:4 bb5 f5:8 | gb5:2 ab5 bb5:4 db6:8 | gb5:4 bb5 eb6:6 db6:2 | c6:6 bb5:2 ab5:4 gb5 | f5:8 ab5:4 db6 | db6:12 -:4',
    B: 'bb5:8 db6:4 gb5 | c6:8 eb6:4 ab5 | ab5:6 c6:2 f5:8 | f5:4 bb5 db6:8 | eb6:4 db6:2 bb5 gb5:8 | eb6:4 c6:2 ab5 eb5:8 | f5:4 ab5 db6 f6 | ab5:12 -:4',
    }, CH = { A: 'Db Ab/C Bbm Gb Db/F Gb Ab .', A2: 'Db Ab/C Bbm Gb Ebm Ab Db .', B: 'Gb Ab Fm Bbm Gb Ab Db .' };
    W.z12_town = { name: 'เรือเหาะเทียบท่าเซฟีรอน', use: 'ท่าเรือเหาะเซฟีรอน', bpm: 88, beat: 4, bar: 16, key: ['Db', 'major'], space: { len: 2.4, damp: .42 }, echo: { t: 6, fb: .3 }, form: ['A', 'A2', 'B', 'C', 'A2', 'B'],
      ch: { ...CH, C: 'Bbm Fm Gb Db Ebm Bbm Ab .' }, tr: [
        ['flute', { pan: .1, rev: .34, ech: .14, mel: T }],
        ['violin', { pan: -.2, rev: .36, ech: .1, mel: { C: 'db6:6 c6:2 bb5:8 | c6:6 bb5:2 ab5:8 | bb5:6 ab5:2 gb5:8 | f5:4 ab5 db5:8 | gb5:4 bb5 eb5:8 | f5:4 bb5 db6:8 | c6:4 eb6 ab5 c6 | eb5:12 -:4' } }],
        ['air', { rev: .4, lo: 54, hi: 73, w: -11, pad: 3 }],
        ['harp', { pan: .34, rev: .3, w: -8, lo: 49, ring: 6, arp: '0.2.3.4.5.4.3.2.' }],
        ['strings', { rev: .36, lo: 53, hi: 74, pad: 3 }],
        ['pizz', { rev: .2, lo: 34, bass: '0.......2.......' }],
        ['celesta', { on: .1, pan: .44, rev: .4, ech: .26, w: -13, lo: 68, arp: '........5...4...|............3...' }],
        ['violin', { on: .16, pan: -.32, rev: .38, w: -7, har: 1, mel: only(T, 'A2 B') }],
        ['shaker', { on: .2, pan: -.4, rev: .12, drm: 'o...x.o.o...x.oo' }],
        ['tamb', { on: .24, pan: .36, rev: .22, drm: '............x...' }],
        ['horn', { on: .46, pan: .2, rev: .38, w: -6, mel: { '*': null, B: 'db4:16 | eb4 | c4 | f4 | gb4 | eb4 | ab4 | f4', C: 'f4:16 | ab4 | gb4 | f4 | eb4 | f4 | ab4 | c4' } }],
        ['stac', { on: .5, pan: .26, rev: .24, w: -10, lo: 53, arp: '0..2..3.2..3..2.' }],
        ['frame', { on: .5, rev: .2, w: -8, drm: 'X.....x.x.......' }],
        ['whistle', { on: .56, pan: .24, rev: .38, w: -6, mel: only(T, 'A2') }],
      ] };
    W.z12_field = { name: 'กระโดดข้ามขอบเมฆ', use: 'ขั้นบันไดเมฆ เกาะน้ำตกกลับหัว', bpm: 132, beat: 4, bar: 16, key: ['Db', 'major'], space: { len: 2.5, damp: .4 }, echo: { t: 6, fb: .32 }, form: ['A', 'A2', 'C', 'B', 'A2', 'C', 'B'],
      ch: { ...CH, C: 'Db B Gb Db Db B Gb Ab' }, tr: [
        ['violin', { pan: -.1, rev: .36, ech: .1, mel: only(T, 'A A2') }],
        ['flute', { pan: .16, rev: .34, ech: .16, mel: { B: T.B, C: 'f5:4 ab5 db6:8 | eb6:4 b5 gb5:8 | db6:4 bb5 gb5 bb5 | ab5:12 -:4 | f6:6 eb6:2 db6:8 | eb6:6 db6:2 b5:8 | bb5:4 db6 gb6:6 f6:2 | eb6:12 -:4' } }],
        ['air', { off: .5, rev: .4, lo: 54, hi: 73, w: -10, pad: 3 }],
        ['harp', { off: .6, pan: .36, rev: .28, w: -9, lo: 49, ring: 4, arp: '0.2.3.4.5.4.3.4.' }],
        ['bass', { rev: .06, lo: 30, bass: '0.......0.2.....' }],
        ['stac', { pan: -.3, rev: .24, w: -11, lo: 53, arp: '0..2..3.0..2..3.' }],
        ['shaker', { on: .06, pan: -.4, rev: .12, drm: 'x.oox.oox.oox.oo' }],
        ['strings', { on: .12, rev: .36, lo: 53, hi: 74, pad: 3 }],
        ['frame', { on: .24, rev: .2, w: -4, drm: 'X..x..x.X..x..x.' }],
        ['tamb', { on: .32, pan: .36, rev: .22, drm: '....x.......x...' }],
        ['timp', { on: .4, rev: .32, lo: 37, bass: '0.....0.2.......' }],
        ['snare', { on: .46, rev: .24, w: -7, drm: 'x..ox..ox..ox.oo' }],
        ['stac', { on: .5, pan: .28, rev: .22, lo: 53, arp: '0232023243234323' }],
        ['horn', { on: .5, pan: .14, rev: .36, tp: -12, mel: { A2: T.A2, B: T.B, C: 'f5:16 | gb5 | db5 | ab5 | ab5 | gb5 | bb5 | c6' } }],
        ['taiko', { on: .58, rev: .24, drm: 'X.....x.X.x...x.' }],
        ['trumpet', { on: .7, pan: -.18, rev: .34, tp: -12, har: 1, mel: { A2: T.A2, B: T.B } }],
        ['choir', { on: .7, rev: .46, lo: 56, hi: 77, pad: 3 }],
        ['crash', { on: .62, pan: .3, rev: .36, drm: 'X...............|................|................|................' }],
      ] }; }

  // ==================== 13 แดนใต้สมุทร: เบลล์กับแพดใต้น้ำ ลอยๆ (เอแฟลตเมเจอร์ คอร์ดค้าง)
  { const T = {
    A: 'eb6:6 c6 g5:4 | bb5:4 ab5:12 | c6:6 ab5 eb5:4 | g5:4 f5:12 | f5:4 ab5 c6:8 | eb6:6 db6:2 c6:8 | bb5:8 ab5:4 eb5 | bb4:4 eb5:8 -:4',
    A2: 'eb6:6 c6 g5:4 | ab5:4 bb5 c6:8 | eb6:6 c6 ab5:4 | f5:12 -:4 | db6:6 c6:2 ab5:8 | bb5:6 g5:2 eb5:8 | c5:4 eb5 ab5:8 | ab5:12 -:4',
    B: 'f5:4 ab5 c6:8 | bb5:4 g5 eb5:8 | db6:4 ab5 f5:8 | eb5:4 ab5 bb5:8 | c6:4 f6 ab5:8 | g5:4 bb5 eb6:8 | c6:6 ab5:2 eb5:8 | g5:4 bb5:8 -:4',
    }, CH = { A: 'Abmaj7 . Fm7 . Dbmaj7 . Ebsus4 .', A2: 'Abmaj7 . Fm7 . Dbmaj7 Eb Ab .', B: 'Dbmaj7 Cm7 Bbm7 Ebsus4 Dbmaj7 Cm7 Fm7 Eb' };
    W.z13_town = { name: 'แสงริ้วในฟองแก้ว', use: 'เมืองฟองปะการังอควาเรีย', bpm: 66, beat: 4, bar: 16, key: ['Ab', 'major'], space: { len: 2.9, damp: .5, pre: .03 }, echo: { t: 6, fb: .4 }, form: ['A', 'A2', 'C', 'B', 'A2'],
      ch: { ...CH, C: 'Cm7 Dbmaj7 Cm7 Dbmaj7 Bbm7 Eb Ab .' }, tr: [
        ['wbell', { pan: .06, rev: .42, ech: .22, mel: { ...T, C: 'g5:2 bb5 eb6:4 bb5:8 | ab5:2 c6 f6:4 c6:8 | g5:2 bb5 eb6:4 g6 eb6 | f6:6 c6:2 ab5:8 | db6:2 bb5 f5:4 ab5:8 | g5:2 bb5 eb6:4 db6:8 | c6:6 bb5:2 ab5:8 | eb5:12 -:4' } }],
        ['aqua', { rev: .42, lo: 53, hi: 74, w: -9, pad: 4 }],
        ['harp', { pan: -.34, rev: .36, ech: .16, w: -9, lo: 44, ring: 10, arp: '0...2...3...7...' }],
        ['glass', { rev: .44, lo: 65, hi: 82, w: -14, pad: 2 }],
        ['bass', { on: .08, rev: .12, lo: 32, w: -8, bass: '0...............' }],
        ['celesta', { on: .14, pan: .42, rev: .44, ech: .34, w: -13, lo: 68, arp: '..5.....4.......|......8.........' }],
        ['flute', { on: .22, pan: -.2, rev: .44, ech: .12, w: -8, tp: -12, har: 1, mel: only(T, 'A2 B') }],
        ['oohs', { on: .24, rev: .48, lo: 56, hi: 75, w: -14, pad: 3 }],
        ['shaker', { on: .46, pan: .35, rev: .2, drm: 'o...x...o...x.o.' }],
        ['kalimba', { on: .5, pan: .3, rev: .36, ech: .2, w: -10, lo: 63, arp: '0..3..2.4..3..2.' }],
        ['frame', { on: .52, rev: .3, w: -9, drm: 'x.........x.....' }],
        ['voice', { on: .56, pan: -.14, rev: .52, w: -5, tp: -12, mel: only(T, 'A2 B') }],
      ] };
    W.z13_field = { name: 'ลงลึกกว่าแสง', use: 'ป่าสาหร่ายแสง เหวเรือจม', bpm: 88, beat: 4, bar: 16, key: ['Ab', 'major'], space: { len: 3, damp: .55, pre: .03 }, echo: { t: 6, fb: .44 }, form: ['A', 'A2', 'C', 'B', 'A2', 'C'],
      ch: { ...CH, C: 'Fm . Db . Bbm . C .' }, tr: [
        ['voice', { pan: .1, rev: .54, ech: .2, tp: -12, mel: { A: T.A, A2: T.A2, C: 'c6:8 ab5 | f5:12 -:4 | ab5:6 f5:2 db5:8 | f5:4 ab5 db6:8 | db6:8 bb5:4 f5 | bb5:12 -:4 | g5:4 c6 e6:8 | c6:12 -:4' } }],
        ['wbell', { pan: -.1, rev: .44, ech: .26, mel: { B: T.B } }],
        ['wbell', { pan: .36, rev: .42, ech: .3, w: -9, lo: 68, arp: '0..2..3...4...2.' }],
        ['aqua', { off: .5, rev: .42, lo: 53, hi: 74, w: -8, pad: 3 }],
        ['drone', { rev: .3, lo: 32, hi: 44, w: -14, pad: 2 }],
        ['pulse', { on: .04, rev: .12, lo: 32, w: -8, bass: '0.....0...2.....' }],
        ['shaker', { on: .12, pan: -.35, rev: .2, drm: 'o.x.o.xoo.x.o.xo' }],
        ['heart', { on: .24, rev: .24, w: -7, drm: 'X.......x.......' }],
        ['frame', { on: .3, pan: .15, rev: .3, w: -5, drm: 'X..x..x...x.x...' }],
        ['stac', { on: .4, pan: -.26, rev: .3, lo: 48, arp: '0..0..2.0..3..2.' }],
        ['taiko', { on: .48, rev: .3, drm: 'X.....x...X.x...' }],
        ['harp', { on: .46, off: .75, pan: -.36, rev: .34, ech: .14, w: -9, lo: 56, arp: '0.3.2.4.3.5.4.2.' }],
        ['strings', { on: .54, rev: .42, lo: 53, hi: 74, pad: 3 }],
        ['wbell', { on: .56, pan: .1, rev: .42, w: -3, mel: only(T, 'A A2') }],
        ['cello', { on: .62, pan: .2, rev: .38, w: -3, tp: -24, mel: { '*': null, C: 'c6:16 | ab5 | f5 | ab5 | bb5 | db6 | c6 | g5', B: 'f5:16 | g5 | f5 | ab5 | ab5 | g5 | ab5 | bb5' } }],
        ['odaiko', { on: .66, rev: .36, drm: 'X...............|X.........x.....' }],
        ['choir', { on: .74, rev: .5, lo: 56, hi: 75, pad: 3 }],
      ] }; }

  // ==================== 14 ที่ราบกระดูกมังกร: กลองใหญ่กับเชลโลต่ำ เดินทัพ (จีไมเนอร์)
  { const T = {
    A: 'g4:6 g4:2 a4:4 bb4 | d5:8 c5:2 bb4 a4:4 | bb4:6 g4:2 eb4:4 g4 | a4:6 c5:2 f4:8 | g4:6 g4:2 bb4:4 d5 | g5:8 f5:2 d5 bb4:4 | eb5:6 d5:2 c5:4 g4 | f#4:4 a4:8 -:4',
    A2: 'g4:6 g4:2 a4:4 bb4 | d5:6 eb5:2 d5:8 | g5:6 f5:2 eb5:4 bb4 | c5:6 d5:2 c5:4 a4 | d5:6 bb4:2 f4:8 | c5:6 a4:2 f4:8 | d4:4 f#4 a4 c5 | bb4:4 g4:8 -:4',
    B: 'g4:4 bb4 eb5:8 | f5:6 d5:2 bb4:8 | eb5:4 c5 g4:8 | bb4:4 d5 g4:8 | eb5:4 g5 bb5:8 | f5:4 d5 bb4:8 | a4:6 c5:2 d5:8 | f#5:12 -:4',
    }, CH = { A: 'Gm . Eb F Gm . Cm D', A2: 'Gm . Eb F Bb F/A D7 Gm', B: 'Eb Bb Cm Gm Eb Bb D .' };
    W.z14_town = { name: 'เตาไฟในซี่โครงมังกร', use: 'ป้อมซี่โครงมังกรดราก้อนริบ', bpm: 76, beat: 4, bar: 16, key: ['G', 'minor'], space: { len: 2, damp: .6 }, echo: { t: 6, fb: .2 }, form: ['A', 'A2', 'C', 'B', 'A2'],
      ch: { ...CH, C: 'Bb F Gm Dm Eb Bb F .' }, tr: [
        ['cello', { pan: -.06, rev: .32, ech: .06, tp: -12, mel: only(T, 'A A2') }],
        ['horn', { pan: .14, rev: .36, tp: -12, mel: { B: T.B, C: 'd5:6 c5:2 bb4:4 f4 | a4:4 c5 f5:8 | d5:6 bb4:2 g4:8 | a4:4 d5 f5:8 | g5:6 eb5:2 bb4:8 | d5:4 f5 bb4:8 | c5:6 d5:2 c5:4 a4 | f4:12 -:4' } }],
        ['guitar', { pan: -.34, rev: .2, w: -9, lo: 43, ring: 8, arp: '0...2...3...2...' }],
        ['wardrum', { rev: .3, w: -5, drm: 'X.......x...x...' }],
        ['strings', { rev: .34, lo: 50, hi: 69, w: -11, pad: 3 }],
        ['bass', { rev: .08, lo: 31, w: -7, bass: '0.......0.......' }],
        ['anvil', { pan: .5, rev: .4, w: -19, drm: '............x...|................' }],
        ['frame', { on: .12, pan: .2, rev: .22, w: -9, drm: '....x..o....x.oo' }],
        ['cello', { on: .16, pan: .26, rev: .34, w: -7, tp: -12, har: 1, mel: only(T, 'A2') }],
        ['oohs', { on: .24, rev: .44, lo: 50, hi: 69, w: -13, pad: 3 }],
        ['stomp', { on: .46, rev: .2, w: -5, drm: 'X.......X.......' }],
        ['snare', { on: .5, rev: .24, w: -12, drm: '....x.o.....x.oo' }],
        ['violin', { on: .54, pan: -.24, rev: .34, w: -4, mel: only(T, 'A2 B') }],
        ['hey', { on: .58, rev: .36, w: -11, drm: '................|............x...' }],
      ] };
    W.z14_field = { name: 'กลองศึกบนทุ่งกระดูก', use: 'ทุ่งกระดูก ธารไฟหัวใจมังกร', bpm: 100, beat: 4, bar: 16, key: ['G', 'minor'], space: { len: 2.2, damp: .58 }, echo: { t: 6, fb: .22 }, form: ['A', 'A2', 'C', 'B', 'A2', 'C', 'B'],
      ch: { ...CH, C: 'Gm Ab Gm Ab Cm . D .' }, tr: [
        ['horn', { pan: .1, rev: .36, tp: -12, mel: only(T, 'A A2') }],
        ['cello', { pan: -.1, rev: .32, tp: -12, mel: { B: T.B, C: 'g4:4 d5:6 c5:2 bb4:4 | ab4:4 c5 eb5:8 | d5:2 d5 g5:6 f5:2 d5:4 | eb5:4 c5 ab4:8 | c5:4 eb5 g5:6 f5:2 | eb5:4 d5 c5:8 | a4:4 d5 f#5 a5 | d5:12 -:4' } }],
        ['wardrum', { rev: .28, w: 0, drm: 'X.....x.X...x...' }],
        ['drone', { rev: .24, lo: 31, hi: 43, w: -13, pad: 2 }],
        ['cello', { pan: .28, rev: .24, w: -9, lo: 43, hold: 2, arp: '0..0..0.0..0..2.' }],
        ['ka', { pan: .4, rev: .24, drm: '....x..x....x.xx' }],
        ['strings', { on: .1, rev: .34, lo: 50, hi: 69, pad: 3 }],
        ['bass', { on: .22, rev: .06, lo: 31, bass: '0..0..0.0..0..0.' }],
        ['taiko', { on: .28, rev: .24, drm: 'X..x..x.X.x.x.xx' }],
        ['snare', { on: .36, rev: .24, w: -6, drm: 'x..ox.o.x..ox.oo' }],
        ['stac', { on: .44, pan: -.28, rev: .22, lo: 43, arp: '0.002.000.003.2.' }],
        ['odaiko', { on: .5, rev: .3, drm: 'X.......X..x....' }],
        ['cello', { on: .52, pan: .2, rev: .34, w: -1.5, tp: 0, mel: only(T, 'A A2') }],
        ['choir', { on: .6, rev: .44, lo: 50, hi: 69, pad: 3 }],
        ['hey', { on: .64, rev: .36, drm: '............X...|............X.X.' }],
        ['brass', { on: .7, pan: -.16, rev: .34, w: -2, tp: 0, har: 1, mel: { A2: T.A2, B: T.B } }],
        ['crash', { on: .62, pan: .3, rev: .34, drm: 'X...............|................|................|................' }],
      ] }; }

  // ==================== 15 ชายขอบดาวตก: เปียโนเดี่ยวกับแพดกว้าง เศร้าแต่มีหวัง (อีแฟลตเมเจอร์) ท่อน B จบด้วยทำนองดาวตก 5 3 1 7 2
  { const T = {
    A: 'bb4:4 g5:8 f5:4 | f5:4 d5:8 bb4:4 | c5:4 eb5 g5:6 f5:2 | eb5:12 c5:4 | bb4:4 g5:6 ab5:2 bb5:4 | c6:6 bb5:2 ab5:4 eb5 | f5:6 g5:2 f5:4 d5 | bb4:12 -:4',
    A2: 'g5:6 eb5:2 c5:8 | ab5:4 g5 eb5:8 | g5:4 bb5:8 g5:4 | f5:6 d5:2 bb4:8 | eb5:4 g5 c6:8 | ab5:4 c6 bb5 f5 | g5:12 f5:4 | eb5:12 -:4',
    B: 'c6:6 bb5:2 ab5:4 eb5 | d6:6 c6:2 bb5:8 | bb5:4 g5 d5:8 | eb5:4 g5 c6:8 | ab5:4 c6 f5:8 | bb5:4 ab5 f5 d5 | bb5:4 g5 eb5 d5:2 f5 | eb5:12 -:4',
    }, CH = { A: 'Eb Bb/D Cm Ab Eb/G Ab Bb .', A2: 'Cm Ab Eb Bb Cm Ab,Bb Eb .', B: 'Ab Bb Gm Cm Fm Bb Eb .' };
    W.z15_town = { name: 'หอดูดาวสุดขอบโลก', use: 'แคมป์หอดูดาวแอสทรัล', bpm: 68, beat: 4, bar: 16, key: ['Eb', 'major'], space: { len: 3, damp: .42, pre: .025 }, echo: { t: 6, fb: .34 }, form: ['A', 'A2', 'B', 'C', 'A2'],
      ch: { ...CH, C: 'Fm7 . Cm7 . Abmaj7 . Bbsus4 Bb' }, tr: [
        ['grand', { pan: .04, rev: .34, ech: .1, mel: { ...T, C: 'c6:12 ab5:4 | eb5:4 f5 ab5:8 | bb5:12 g5:4 | eb5:8 g5 | g5:4 ab5 c6:8 | eb6:8 c6 | bb5:8 eb5 | f5:8 d5:4 -:4' } }],
        ['grand', { pan: -.16, rev: .3, w: -8, lo: 41, ring: 10, arp: '0...2...4...2...' }],
        ['air', { rev: .44, lo: 55, hi: 74, w: -11, pad: 3 }],
        ['glass', { on: .06, rev: .46, lo: 67, hi: 84, w: -15, pad: 2 }],
        ['celesta', { on: .12, pan: .44, rev: .5, ech: .36, w: -14, lo: 70, arp: '........5.......|............4...|................|......3.........' }],
        ['cello', { on: .16, pan: -.24, rev: .4, w: -7, tp: -12, mel: { '*': null, A2: 'c5:16 | eb5 | bb4 | d5 | g4 | c5:8 d5 | bb4:16 | g4', B: 'c5:16 | d5 | bb4 | g4 | ab4 | d5 | g4 | bb4', C: 'ab4:16 | c5 | g4 | bb4 | c5 | eb5 | eb5 | d5' } }],
        ['strings', { on: .2, rev: .42, lo: 53, hi: 72, w: -13, pad: 3 }],
        ['oohs', { on: .46, rev: .5, lo: 58, hi: 77, w: -12, pad: 3 }],
        ['harp', { on: .5, pan: .34, rev: .36, w: -9, lo: 58, ring: 4, arp: '..3.4.5...4.3.2.' }],
        ['bass', { on: .5, rev: .1, lo: 34, w: -7, bass: '0.......2.......' }],
        ['brush', { on: .54, pan: .2, rev: .2, w: -14, drm: '....x.......x.o.' }],
        ['violin', { on: .56, pan: -.2, rev: .42, w: -5, mel: only(T, 'A2 B') }],
      ] };
    W.z15_field = { name: 'ก้าวที่เหลือก่อนถึงดาว', use: 'แผ่นดินแตก ปลายฟ้า', bpm: 92, beat: 4, bar: 16, key: ['Eb', 'major'], space: { len: 3, damp: .4, pre: .025 }, echo: { t: 6, fb: .38 }, form: ['A', 'A2', 'C', 'B', 'A2', 'C', 'B'],
      ch: { ...CH, C: 'Cm Bb Ab Eb/G Fm Cm Bb .' }, tr: [
        ['violin', { pan: -.1, rev: .42, ech: .12, tp: 0, mel: { A: T.A, A2: T.A2, C: 'g5:4 c6 eb6:8 | d6:6 c6:2 bb5:8 | c6:4 ab5 eb6:8 | bb5:12 g5:4 | ab5:4 c6 f6:8 | eb6:6 d6:2 c6:8 | d6:4 f6 bb5:8 | d6:12 -:4' } }],
        ['grand', { pan: .08, rev: .32, ech: .1, mel: { B: T.B } }],
        ['grand', { pan: .3, rev: .3, w: -8, lo: 53, ring: 3, arp: '0.2.3.2.4.3.2.3.' }],
        ['air', { off: .5, rev: .44, lo: 55, hi: 74, w: -10, pad: 3 }],
        ['pulse', { rev: .1, lo: 34, w: -9, bass: '0.....0.0.......' }],
        ['celesta', { pan: .44, rev: .5, ech: .36, w: -13, lo: 70, arp: '....5.......4...|......3.........' }],
        ['strings', { on: .12, rev: .4, lo: 53, hi: 72, pad: 3 }],
        ['shaker', { on: .16, pan: -.38, rev: .14, drm: 'x.o.x.oox.o.x.oo' }],
        ['bass', { on: .26, rev: .06, lo: 34, bass: '0..0..0...2..0..' }],
        ['kick', { on: .32, rev: .08, drm: 'X.......X.x.....' }],
        ['taiko', { on: .4, rev: .28, drm: 'X..x..x...x.X...' }],
        ['stac', { on: .44, pan: .26, rev: .26, lo: 53, arp: '0.2.32.20.3.42.3' }],
        ['snare', { on: .5, rev: .28, w: -6, drm: '....X.......X..o' }],
        ['timp', { on: .54, rev: .36, lo: 38, bass: '0.....0.2...2...' }],
        ['horn', { on: .54, pan: .18, rev: .4, tp: -12, mel: { A2: T.A2, B: T.B, C: 'eb5:16 | f5 | eb5 | g5 | c6 | g5 | bb5 | f5' } }],
        ['cello', { on: .6, pan: -.22, rev: .36, w: -3, tp: -12, har: 1, mel: { A2: T.A2, B: T.B } }],
        ['choir', { on: .68, rev: .5, lo: 58, hi: 77, pad: 3 }],
        ['crash', { on: .62, pan: -.3, rev: .42, drm: 'X...............|................|................|................' }],
      ] }; }

  // ==================== เพลงเจ้าถิ่น: เพลงเดียว 15 ชุดเครื่องดนตรี ย้ายคีย์ให้ต่อกับเพลงทุ่งของโซนนั้น
  // [คีย์ใหม่ = เลื่อนกี่ครึ่งเสียงจากเอไมเนอร์, ตัวนำ, ตัวขาน, ตัวดีดเดินจังหวะ, กลองหลัก, เครื่องเคาะเล็ก, ความเร็ว]
  const BAND = {
    1: [-5, 'violin', 'flute', 'banjo', 'frame', 'clap', 152], 2: [3, 'clarinet', 'marimba', 'marimba', 'taiko', 'wood', 148], 3: [5, 'accord', 'violin', 'guitar', 'frame', 'clap', 152], 4: [5, 'violin', 'shaku', 'oud', 'dum', 'riq', 146], 5: [2, 'shaku', 'koto', 'shami', 'taiko', 'ka', 150],
    6: [0, 'khlui', 'ranat', 'ranat', 'taiko', 'chap', 146], 7: [4, 'voice', 'celesta', 'harp', 'taiko', 'sleigh', 144], 8: [-4, 'trumpet', 'horn', 'pizz', 'piston', 'gear', 154], 9: [1, 'lowflute', 'marimba', 'kalimba', 'wardrum', 'bongo', 150], 10: [-3, 'carousel', 'mbox', 'harpsi', 'taiko', 'tamb', 156],
    11: [0, 'violin', 'harp', 'harpsi', 'taiko', 'clap', 152], 12: [1, 'flute', 'horn', 'harp', 'taiko', 'tamb', 154], 13: [-4, 'voice', 'wbell', 'wbell', 'odaiko', 'shaker', 142], 14: [-2, 'cello', 'horn', 'cello', 'wardrum', 'ka', 148], 15: [3, 'violin', 'grand', 'grand', 'taiko', 'hat', 150],
  };
  const LOW = { cello: -12, trumpet: -12, horn: -12, lowflute: -12 }, NOTE = ['c', 'c#', 'd', 'eb', 'e', 'f', 'f#', 'g', 'ab', 'a', 'bb', 'b'], PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const ch = (s, k) => s.replace(/([A-G])([#b]?)/g, (t, a, b) => { const n = NOTE[(PC[a.toLowerCase()] + (b === '#' ? 1 : b ? -1 : 0) + k + 24) % 12]; return n[0].toUpperCase() + n.slice(1); });
  // ย้ายโน้ตในทำนอง k ครึ่งเสียง
  const nt = (s, k) => s.replace(/([a-g])([#b]?)(\d)/g, (t, a, b, o) => { const m = PC[a] + (b === '#' ? 1 : b ? -1 : 0) + 12 * +o + k; return NOTE[((m % 12) + 12) % 12] + Math.floor(m / 12); }), mv = (T, k) => Object.fromEntries(Object.entries(T).map(([p, s]) => [p, nt(s, k)]));
  const B0 = {
    A: 'a4:12 c5:4 | e5:8 d5:4 c5 | f5:6 e5:2 c5:4 a4 | b4:6 c5:2 d5:8 | e5:12 a5:4 | g5:4 e5 c5:8 | f5:6 e5:2 d5:4 a4 | g#4:8 b4:4 e5',
    A2: 'a5:6 a5:2 g5:4 e5 | c5:4 e5 a5:8 | c6:6 b5:2 a5:4 f5 | g5:6 b5:2 d5:8 | e5:6 a5:2 c6:8 | b5:4 a5 e5:8 | d5:4 f5 a5 f5 | e5:8 g#5:4 b5',
    B: 'a5:3 a5 f5:2 c5:8 | b5:3 b5 g5:2 d5:8 | g5:4 b5 e5:8 | c6:6 b5:2 a5:4 e5 | f5:3 a5 d6:2 a5:8 | g#5:3 b5 e6:2 b5:8 | a5:4 c6 e6:8 | a5:12 -:4',
    C: 'e6:6 d6:2 c6:4 a5 | g5:4 c6 e6:8 | d6:6 b5:2 g5:8 | f#5:4 a5 d6:8 | c6:6 a5:2 f5:8 | e5:4 g5 c6:8 | b5:3 b5 g#5:2 e5:4 g#5 | b5:12 -:4',
  }, ANS0 = { A: 'e4:16 | a4 | c5 | b4 | c5 | e5 | d5 | b4', B: 'c5:16 | d5 | b4 | a4 | f5 | e5 | c5:8 e5 | a4:16', C: 'a4:16 | c5 | b4 | d5 | c5 | g4 | b4 | e5' };
  const BCH = { A: 'Am . F G Am . Dm E', A2: 'Am . F G Am . Dm E', B: 'F G Em Am Dm E Am .', C: 'Am C G D F C E .' };
  for (const n in BAND) {
    const [k, lead, ans, riff, drm, tick, bpm] = BAND[n], up = LOW[lead] || 0, chd = Object.fromEntries(Object.entries(BCH).map(([p, s]) => [p, ch(s, k)])), key = ch('A', k), mk = k > 2 ? k - 12 : k, B = mv(B0, mk), soft = ['mbox', 'celesta', 'wbell', 'marimba', 'ranat', 'harp', 'koto'].includes(ans), ANS = mv(ANS0, soft && k <= 2 ? k + 12 : k), id = 'zboss_' + String(n).padStart(2, '0');
    W[id] = { name: 'เจ้าถิ่นตื่นแล้ว', use: 'สู้เจ้าถิ่นของโซน ' + n, boss: 1, bpm, beat: 4, bar: 16, key: [key, 'minor'], space: { len: [10, 13, 15].includes(+n) ? 2.4 : 1.6, damp: .55, pre: .015 }, echo: { t: 6, fb: .24 }, form: ['A', 'A2', 'B', 'C', 'A2', 'B', 'C'], ch: chd, tr: [
      [lead, { pan: -.06, rev: .3, ech: .06, tp: up, mel: B }],
      [riff, { pan: .32, rev: .16, w: -8, lo: (['kalimba', 'ranat', 'wbell'].includes(riff) ? 64 : 52) + (k > 3 ? -5 : 0), hold: 2, arp: { '*': '0..0..2.0..3..2.', C: '0.2.3.2.4.3.2.3.' } }],
      ['bass', { rev: .05, lo: 28, bass: '0..0..0.0..0..2.' }],
      [drm, { rev: .22, w: -2, drm: 'X..x..x.X.x.x...|X..x..x.X.x.x.xx' }],
      ['strings', { rev: .3, lo: 52, hi: 72, pad: 3 }],
      ['stac', { pan: -.3, rev: .18, w: -7.5, lo: 52, arp: '0..0..0.1..2..0.' }],
      [ans, { on: .2, pan: .16, rev: .34, w: -3, mel: ANS }],
      [tick, { on: .28, pan: .36, rev: .2, w: -12, drm: '....x.......x..x' }],
      ['snare', { on: .36, rev: .2, drm: '....X..o....X.oo' }],
      ['kick', { on: .36, rev: .05, drm: 'X.....x.X.x.....' }],
      ['fuzz', { on: .5, rev: .05, lo: 28, bass: '0..0..0.0..0..0.' }],
      ['odaiko', { on: .56, rev: .28, drm: 'X.......X.......' }],
      ['choir', { on: .6, rev: .4, lo: 55, hi: 76, pad: 3 }],
      ['crash', { on: .5, pan: -.3, rev: .3, drm: 'X...............|................|................|................' }],
      ['brass', { on: .66, pan: .1, rev: .32, w: -3, tp: mk < -6 ? 0 : -12, har: 1, mel: { A2: B.A2, B: B.B, C: B.C } }],
      ['stac', { on: .74, pan: .28, rev: .18, lo: 60, arp: '0022334433223322' }],
    ] };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = W;
})(typeof window !== 'undefined' ? window : globalThis);
