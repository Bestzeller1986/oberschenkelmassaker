// Neue Versionsnummer überall eintragen: node tools/version.js 1.5.0
// Die Nummer hängt an jeder Skriptadresse, damit Browser nach einem Update keine alten Dateien mischen.
const fs = require('fs'), path = require('path'), v = process.argv[2], f = n => path.join(__dirname, '..', n);
if (!/^\d+\.\d+\.\d+$/.test(v || '')) { console.error('Aufruf: node tools/version.js 1.5.0'); process.exit(1); }
const edit = (n, a, b) => fs.writeFileSync(f(n), fs.readFileSync(f(n), 'utf8').replace(a, b));
edit('index.html', /\?v=[\d.]+/g, '?v=' + v); edit('src/core/config.js', /VERSION = '[\d.]+'/, `VERSION = '${v}'`); fs.writeFileSync(f('version.txt'), v + '\n');
