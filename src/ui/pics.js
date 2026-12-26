/* Kleine Bilder für die Menüs: Figuren in jeder Pose und Kulissen-Vorschauen, live gemalt. */
(function (OM) {
  const cache = {};
  /** Figur als Canvas-Daten-URL. box = [x, y, w, h] relativ zum Fußpunkt. */
  OM.pic = function (look, anim = 'idle', i = 0, box) {
    const sw = OM.LOOKS[look].swap; if (!box) { box = sw ? [-54, -116, 120, 124] : [-46, -112, 100, 120]; if (sw && sw[anim]) { anim = sw[anim]; } }
    const k = [look, anim, i, box].join(); if (cache[k]) return cache[k]; const L = OM.LOOKS[look], s = L.scale || 1, F = OM.ANIMS[anim].frames, p0 = F[Math.min(i, F.length - 1)].p, p = look.startsWith('matze') && (anim === 'idle' || anim === 'win') ? Object.assign({}, p0, { f: 'smile' }) : p0, [x, y, w, h] = box.map(v => Math.round(v * s)), R = new OM.Raster(w, h);
    R.clear(); OM.drawFigure(R, L, p, p.flip ? w + x : -x, -y); R.finish(); const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.putImageData(new ImageData(new Uint8ClampedArray(R.rgba), w, h), 0, 0);
    if (p.flip) { const d = document.createElement('canvas'); d.width = w; d.height = h; const q = d.getContext('2d'); q.translate(w, 0); q.scale(-1, 1); q.drawImage(c, 0, 0); return cache[k] = d.toDataURL(); } return cache[k] = c.toDataURL();
  };
  OM.face = look => OM.pic(look, look === 'geli' ? 'gIdle' : 'idle', 0, look === 'geli' ? [-23, -115, 50, 48] : [-20, -106, 46, 44]);
  /** Vorschau einer Kulisse (Ausschnitt 480×360, verkleinert). */
  OM.scenePic = function (theme, x = 0) {
    const k = 'T' + theme + x; if (cache[k]) return cache[k]; const T = OM.THEMES[theme], c = document.createElement('canvas'); c.width = 320; c.height = 180; const g = c.getContext('2d'); g.imageSmoothingEnabled = true;
    const lay = (w, fn, sx) => { const p = new OM.Paint(w, OM.H); fn(p); g.drawImage(p.cv, sx, 60, 480, 270, 0, 0, 320, 180); p.cv.width = 1; }; lay(OM.MAX_W + 8, p => T.sky(p), 100); lay(1200, p => T.far(p), x * .2); lay(1400, p => T.mid(p), x * .5); lay(x + 700, p => T.back(p, { len: x + 700, pits: [], hazards: [] }, []), x); return cache[k] = c.toDataURL('image/jpeg', .85);
  };
  OM.iconPic = k => { const q = 'I' + k; return cache[q] = cache[q] || OM.paintIcon(k).toDataURL(); };
})(globalThis.OM);
