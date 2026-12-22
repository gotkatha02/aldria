// รวมทุกอย่างเป็นหน้าเดียว: node game/maps/tools/build_demo.js -> demo/aldria_maps.html
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), read = f => fs.readFileSync(f, 'utf8'), j = (...a) => path.join(R, ...a), list = (dir, names) => names.map(f => j(dir, f + '.js'));
const files = [
  ...list('src', ['config', 'grid', 'layouts', 'data', 'town', 'gen', 'nav', 'spots', 'pit']), ...list('art', ['kit', 'common', 'spots', 'looks', ...fs.readdirSync(j('art')).filter(f => /^d\d/.test(f)).sort().map(f => f.slice(0, -3)), 'mobs', 'town']), ...list('view', ['render', 'cast', 'minimap']),
  ...list('../heroes/src', ['data', 'model', 'weapons', 'moves', 'render', 'hero']), ...list('../mobs/src', ['data', 'moves', 'pen', 'fx', 'boxes', 'art1', 'art2', 'art3', 'art4', 'art5', 'art6', 'art7', 'mobs']), ...list('demo', ['fight', 'app']),
];
const html = read(j('demo/index.html')).replace('<!--SCRIPTS-->', () => files.map(f => '<script>\n' + read(f).replace(/<\/script/g, '<\\/script') + '\n</script>').join('\n')); fs.writeFileSync(j('demo/aldria_maps.html'), html); console.log('demo/aldria_maps.html', (html.length / 1e6).toFixed(2) + ' MB');
