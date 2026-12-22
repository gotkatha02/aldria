(function (root) {
  const W = root.AldriaWorld || require('../../src/build.js');
  const M = W.map('z01_f1', { seed: 7 });
  M.border('forest', 8, { trees: ['oak', 'oak', 'birch', 'blossom'], gates: [['n', 96, 12], ['s', 86, 12], ['w', 58, 12], ['e', 84, 12]] })
    .area('meadow', { c: [60, 40], r: [30, 18] }).area('meadow', { c: [120, 96], r: [26, 17] }).area('field', [[112, 30], [146, 26], [150, 46], [118, 50]], { rough: 0.3 })
    .river([[170, 60], [146, 66], [120, 62], [98, 70], [76, 84], [52, 88], [26, 104], [18, 140]], 8).water({ c: [108, 66], r: [14, 9] })
    .cliff([[14, 52], [34, 48], [50, 52], [70, 46], [92, 50], [104, 44]], { h: 1.1 }).stairs(60, 49.4, 6, { h: 1.1 })
    .road([[86, 140], [86, 118], [80, 100], [74, 84], [66, 70], [60, 58]], 4.4).road([[60, 49], [58, 36], [70, 24], [96, 22], [118, 26]], 4).road([[96, 0], [97, 10], [96, 22]], 4.4).road([[80, 100], [104, 102], [132, 92], [170, 84]], 4.2).road([[66, 70], [40, 66], [14, 60], [0, 58]], 4)
    .bridge([75.5, 88.5], [73, 79.5], 5)
    .plaza({ c: [86, 116], r: [9, 7] })
    .decal('flowers', { c: [60, 40], r: [30, 18] }, { every: 1.5, patch: 0.42, colors: ['#ffffff', '#ffd95a', '#ff9ec2'] }).decal('flowers', null, { every: 2.6, patch: 0.6, colors: ['#ffffff', '#fff0a0', '#c9a7ff'] }).decal('grass', null, { every: 1.7, patch: 0.45 }).decal('pebbles', null, { every: 6 })
    .forest({ c: [28, 28], r: [15, 10] }, { trees: ['oak', 'birch'] }).forest({ c: [140, 116], r: [14, 10] }, { trees: ['oak', 'pine'] })
    .groves({ box: [12, 12, 158, 130] }, { trees: ['oak', 'oak', 'birch', 'apple', 'blossom'], under: ['bush', 'rose', 'bush', 'stone'], every: 21 }).scatter(['bush', 'rose'], { box: [10, 10, 160, 130] }, { every: 15, gap: 1.4 }).scatter(['rock', 'rock', 'stone', 'stump'], { box: [10, 10, 160, 130] }, { every: 22, gap: 1.6, solid: true }).scatter('reeds', { c: [108, 70], r: [18, 11] }, { every: 3, gap: 0.3 })
    // มอน 3 ย่าน: ใกล้ประตูเมืองหลวงเป็นกระต่ายล้วน ยิ่งลงใต้ยิ่งดุ
    .spawn({ box: [14, 10, 150, 42] }, ['กระต่ายหูทิวลิป'], { count: 34 }).spawn({ box: [14, 62, 158, 128] }, ['กระต่ายหูทิวลิป', 'ผึ้งแบกถังน้ำผึ้ง', 'ผึ้งแบกถังน้ำผึ้ง'], { count: 48 }).spawn({ c: [140, 40], r: [18, 14] }, ['แกะพายุ'], { count: 2 }).spawn({ c: [36, 118], r: [16, 12] }, ['แกะพายุ'], { count: 2 })
    .node('chest', 20, 40).node('ore', 148, 60).node('herb', 48, 34).node('herb', 128, 104).node('wood', 44, 72).node('fish', 108, 74)
    .warp('n', 96, 6).warp('s', 86, 134).warp('w', 5, 58).warp('e', 165, 84).start(96, 14);
  M.done(); if (typeof module !== 'undefined' && module.exports) module.exports = W.maps.z01_f1;
})(typeof self !== 'undefined' ? self : globalThis);
