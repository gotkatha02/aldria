// รวมทุกอย่างเป็นหน้าเดียว: node game/audio/tools/build_demo.js -> demo/aldria_audio.html
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), MAPS = path.join(R, '../maps'), read = f => fs.readFileSync(f, 'utf8'), { FILES } = require('./chrome.js');
const mons = JSON.parse(read(path.join(R, '../../design/monsters/monsters.json'))).monsters.map(m => [m.dungeon, m.kind, m.name]), tag = s => '<script>\n' + s.replace(/<\/script/g, '<\\/script') + '\n</script>';
const files = [...FILES.map(f => path.join(R, 'src', f + '.js')), ...['src/config.js', 'src/grid.js', 'art/kit.js', 'art/mobs.js'].map(f => path.join(MAPS, f))];
const html = read(path.join(R, 'demo/index.html')).replace('<!--SCRIPTS-->', () => files.map(f => tag(read(f))).join('\n') + '\n' + tag(`AldriaAudioKit.demo = { mons: ${JSON.stringify(mons)} };`) + '\n' + tag(read(path.join(R, 'demo/app.js'))));
fs.writeFileSync(path.join(R, 'demo/aldria_audio.html'), html); console.log('demo/aldria_audio.html', (html.length / 1e3).toFixed(0) + ' KB');
