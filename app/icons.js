// Draws app/icon.svg at every size the apps need. Usage: node app/icons.js <output folder>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), out = process.argv[2], svg = fs.readFileSync(path.join(__dirname, 'icon.svg'), 'utf8');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const draw = async (name, size, hide, box = '18 18 72 72', round = 0) => { await p.setViewportSize({ width: size, height: size }); await p.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px;border-radius:${round}%}${hide ? `#${hide}{display:none}` : ''}</style>${svg.replace('0 0 108 108', box)}`); fs.mkdirSync(path.dirname(path.join(out, name)), { recursive: true }); await p.screenshot({ path: path.join(out, name), omitBackground: true }); };
  for (const n of [180, 192, 512]) await draw(`web/icon-${n}.png`, n, '', '10 10 88 88');
  for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) { await draw(`res/mipmap-${d}/icon.png`, 48 * k, '', '18 18 72 72', 22); await draw(`res/mipmap-${d}/back.png`, 108 * k, 'front', '0 0 108 108'); await draw(`res/mipmap-${d}/front.png`, 108 * k, 'back', '0 0 108 108'); }
  await b.close();
})();
