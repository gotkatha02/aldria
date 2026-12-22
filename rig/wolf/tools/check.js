// Load wolf.json + wolf.atlas with the official spine-core 4.1 runtime, check every
// animation, and dump world-space triangles (with atlas pixel UVs) for chosen frames.
// usage: node check.js SPINE_DIR OUT_JSON "anim@t:skinA+skinB" ...
const fs = require('fs');
const path = require('path');
const spine = require('@esotericsoftware/spine-core');

const dir = process.argv[2];
const outFile = process.argv[3];
const shots = process.argv.slice(4);

const atlas = new spine.TextureAtlas(fs.readFileSync(path.join(dir, 'wolf.atlas'), 'utf8'));
const page = atlas.pages[0];
class FakeTexture extends spine.Texture {
  setFilters() {}
  setWraps() {}
  dispose() {}
}
for (const p of atlas.pages) p.setTexture(new FakeTexture({ width: p.width, height: p.height }));
const loader = new spine.AtlasAttachmentLoader(atlas);
const json = new spine.SkeletonJson(loader);
const data = json.readSkeletonData(JSON.parse(fs.readFileSync(path.join(dir, 'wolf.json'), 'utf8')));

const report = {
  bones: data.bones.length, slots: data.slots.length, skins: data.skins.length,
  events: data.events.map(e => e.name), anims: {},
};
const skeleton = new spine.Skeleton(data);
const state = new spine.AnimationState(new spine.AnimationStateData(data));

function useSkins(names) {
  const s = new spine.Skin('combined');
  for (const n of names) {
    const k = data.findSkin(n);
    if (!k) throw new Error('missing skin ' + n);
    s.addSkin(k);
  }
  skeleton.setSkin(s);
  skeleton.setSlotsToSetupPose();
}

// every animation: apply across its length, collect hit events, check for NaN
useSkins(['default', 'weapon_f/sword', 'weapon_b/sword']);
for (const a of data.animations) {
  const hits = [];
  let bad = 0;
  const steps = Math.max(2, Math.ceil(a.duration * 60));
  for (let i = 0; i <= steps; i++) {
    const t = (a.duration * i) / steps;
    skeleton.setToSetupPose();
    const fired = [];
    a.apply(skeleton, i ? (a.duration * (i - 1)) / steps : -1, t, false, fired, 1, spine.MixBlend.setup, spine.MixDirection.mixIn);
    for (const e of fired) hits.push(+e.time.toFixed(3) + ':' + e.data.name);
    skeleton.updateWorldTransform();
    for (const b of skeleton.bones) if (!isFinite(b.worldX + b.worldY + b.a + b.d)) bad++;
  }
  report.anims[a.name] = { duration: +a.duration.toFixed(3), timelines: a.timelines.length, events: [...new Set(hits)], bad };
}

// triangle dump for the requested frames
const frames = [];
for (const shot of shots) {
  const [at, skinList] = shot.split(':');
  const [anim, tStr] = at.split('@');
  useSkins(['default'].concat(skinList ? skinList.split('+') : []));
  skeleton.setToSetupPose();
  const a = data.findAnimation(anim);
  if (!a) throw new Error('missing anim ' + anim);
  a.apply(skeleton, -1, parseFloat(tStr) * a.duration, false, null, 1, spine.MixBlend.setup, spine.MixDirection.mixIn);
  skeleton.updateWorldTransform();
  const tris = [];
  for (const slot of skeleton.drawOrder) {
    const att = slot.getAttachment();
    if (!att) continue;
    let verts, uvs, idx;
    if (att instanceof spine.RegionAttachment) {
      verts = new Float32Array(8);
      att.computeWorldVertices(slot, verts, 0, 2);
      uvs = att.uvs; idx = [0, 1, 2, 2, 3, 0];
    } else if (att instanceof spine.MeshAttachment) {
      verts = new Float32Array(att.worldVerticesLength);
      att.computeWorldVertices(slot, 0, att.worldVerticesLength, verts, 0, 2);
      uvs = att.uvs; idx = att.triangles;
    } else continue;
    const c = slot.color;
    for (let i = 0; i < idx.length; i += 3) {
      const t = [];
      for (let k = 0; k < 3; k++) {
        const v = idx[i + k];
        t.push([verts[v * 2], verts[v * 2 + 1], uvs[v * 2] * page.width, uvs[v * 2 + 1] * page.height]);
      }
      tris.push({ slot: slot.data.name, a: c.a, t });
    }
  }
  frames.push({ shot, tris });
}
fs.writeFileSync(outFile, JSON.stringify({ page: [page.name, page.width, page.height], frames }));
console.log(JSON.stringify(report, null, 1));
