// รวมทุกอย่างเป็นหน้าเดียว: node game/maps/tools/build_demo.js -> demo/aldria_maps.html
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), WOLF = path.join(R, '../../rig/wolf/studio'), read = f => fs.readFileSync(f, 'utf8'), j = (...a) => path.join(R, ...a);
const char = JSON.parse(read(path.join(WOLF, 'chars/wolf8k/char.json'))), S = char.skeleton, keep = ['default', 'weapon_f/sword'], anims = ['idle', 'walk', 'run', 'attack1', 'attack2'];
const skeleton = Object.assign({}, S, { skins: S.skins.filter(s => keep.includes(s.name)), animations: Object.fromEntries(anims.map(a => [a, S.animations[a]])) }), images = {};
for (const s of skeleton.skins) for (const slot of Object.values(s.attachments)) for (const [n, a] of Object.entries(slot)) { const k = a.path || n, f = path.join(WOLF, 'chars/wolf8k/images', k + '.png'); if (fs.existsSync(f)) images[k] = 'data:image/png;base64,' + fs.readFileSync(f).toString('base64'); }
const wolf = `const WOLF = ${JSON.stringify({ skeleton, meta: { durations: char.meta.durations, speed: char.meta.speed, body: char.meta.body }, images })};`;
const art = fs.readdirSync(j('art')).filter(f => /^d\d/.test(f)).sort();
const files = [path.join(WOLF, 'rig.js'), ...['config', 'grid', 'layouts', 'data', 'town', 'gen', 'nav', 'spots', 'pit'].map(f => j('src', f + '.js')), j('art/kit.js'), j('art/common.js'), j('art/spots.js'), j('art/looks.js'), ...art.map(f => j('art', f)), j('art/mobs.js'), j('art/town.js'), ...['wolf', 'render', 'minimap'].map(f => j('view', f + '.js')), j('demo/fight.js'), j('demo/app.js')];
const tag = s => '<script>\n' + s.replace(/<\/script/g, '<\\/script') + '\n</script>';
const html = read(j('demo/index.html')).replace('<!--SCRIPTS-->', () => tag(wolf) + '\n' + files.map(f => tag(read(f))).join('\n')); fs.writeFileSync(j('demo/aldria_maps.html'), html); console.log('demo/aldria_maps.html', (html.length / 1e6).toFixed(2) + ' MB');
