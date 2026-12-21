// Compare the Pose Studio renderer (rig.js, original char.json, default "lock weapon to hand")
// with the official spine-core 4.1 runtime on the baked wolf.json: bone world positions/angles.
// usage: node compare.js CHAR_JSON RIG_JS SPINE_DIR
const fs = require('fs');
const path = require('path');
const spine = require('@esotericsoftware/spine-core');

global.window = { WTUNE: { rot: 0, rots: {}, slide: 0, side: 0, scale: 1, lock: true, head: { r: 0, x: 0, y: 0 } } };
const { Rig } = require(path.resolve(process.argv[3]));
const char = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const rig = new Rig(char.skeleton, {});

const dir = process.argv[4];
const atlas = new spine.TextureAtlas(fs.readFileSync(path.join(dir, 'wolf.atlas'), 'utf8'));
class FakeTexture extends spine.Texture { setFilters() {} setWraps() {} dispose() {} }
for (const p of atlas.pages) p.setTexture(new FakeTexture({ width: p.width, height: p.height }));
const data = new spine.SkeletonJson(new spine.AtlasAttachmentLoader(atlas))
  .readSkeletonData(JSON.parse(fs.readFileSync(path.join(dir, 'wolf.json'), 'utf8')));
const sk = new spine.Skeleton(data);

let worst = { pos: 0, ang: 0 };
const per = {};
for (const a of data.animations) {
  const dur = char.meta.durations[a.name] || a.duration;
  let mp = 0, ma = 0;
  for (let i = 0; i <= 120; i++) {
    const t = (dur * i) / 120;
    rig.pose(a.name, t);
    sk.setToSetupPose();
    a.apply(sk, -1, t, false, null, 1, spine.MixBlend.setup, spine.MixDirection.mixIn);
    sk.updateWorldTransform();
    for (const b of rig.bones) {
      const s = sk.findBone(b.data.name);
      mp = Math.max(mp, Math.hypot(s.worldX - b.worldX, s.worldY - b.worldY));
      const d = (Math.atan2(s.c, s.a) - Math.atan2(b.c, b.a)) * 180 / Math.PI;
      ma = Math.max(ma, Math.abs(((d + 540) % 360) - 180));
    }
  }
  per[a.name] = [+mp.toFixed(4), +ma.toFixed(4)];
  worst = { pos: Math.max(worst.pos, mp), ang: Math.max(worst.ang, ma) };
}
console.log('worst bone position diff (px):', worst.pos.toFixed(5), ' worst bone angle diff (deg):', worst.ang.toFixed(5));
const bad = Object.entries(per).filter(([, [p, g]]) => p > 0.01 || g > 0.01);
console.log(bad.length ? 'over 0.01: ' + JSON.stringify(bad) : 'all 29 moves match');
