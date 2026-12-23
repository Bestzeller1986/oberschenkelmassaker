// Lädt die Browser-Skripte in der Reihenfolge der index.html (ohne Darstellung) in Node.
const fs = require('fs'), path = require('path'), vm = require('vm');
const LOGIC = /^src\/(game|data|core\/config|art\/(raster|rig|looks|anims))/;
module.exports = function (filter = f => LOGIC.test(f)) {
  const root = path.join(__dirname, '..');
  const list = fs.existsSync(path.join(root, 'index.html')) ? [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script src="(src\/[^"?]+)[^"]*"/g)].map(m => m[1]) : [];
  for (const f of list.filter(filter)) vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
  return globalThis.OM;
};
