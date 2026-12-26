/* Erzeugt Sprite-Sheets und Kulissen-Texturen beim Laden (kein einziges Bild wird heruntergeladen). */
(function (OM) {
  const { FW, FH, OX, OY } = OM.FRAME, FIGHT = ['idle', 'walk', 'run', 'limp', 'jump', 'fall', 'land', 'djump', 'dodge', 'block', 'tired', 'win', 'dizzy', 'punchL', 'punchR', 'uppercut', 'airpunch', 'frontkick', 'lowkick', 'highkick', 'doublekick', 'jumpkick', 'dashkick', 'charge', 'throw', 'thigh', 'knee', 'rage', 'back', 'backland', 'hurtHi', 'hurtMid', 'hurtLow', 'fly', 'tumble', 'lie', 'getup'];
  const FOE = ['idle', 'walk', 'run', 'limp', 'jump', 'fall', 'land', 'taunt', 'dizzy', 'hurtHi', 'hurtMid', 'hurtLow', 'fly', 'tumble', 'lie', 'getup', 'block'];
  /** Welche Animationen braucht dieser Kämpfer? */
  OM.animsFor = function (kind, duel) {
    if (kind.startsWith('matze')) return [...FIGHT, 'double', 'laugh'];
    const own = Object.values(OM.OWN[kind] || {}).map(m => OM.MOVES[m].anim);
    if (duel) { const r = OM.ROSTER.find(q => q.id === kind); return r.kit ? [...new Set([...FIGHT, OM.MOVES[r.kit].anim, ...Object.values(OM.LOOKS[r.look].swap || {}), ...own])] : [...FIGHT, 'double']; }
    if (OM.HEROES[kind]) duel = 1;
    if (duel) { const r = OM.ROSTER.find(q => q.id === kind); return [...new Set([...FIGHT, OM.MOVES[r.kit].anim, ...Object.values(OM.LOOKS[r.look].swap || {}), ...own])]; }
    const d = OM.ENEMIES[kind], s = new Set(FOE), add = m => { if (m[0] === '@') { const k = m.slice(1); ({ charge: ['charge'], dropkick: ['crouch', 'dropkick'], flop: ['crouch', 'flop', 'backland'], quake: ['crouch', 'stomp'], roll: ['crouch', 'roll'], spin: ['spin'], tele: ['punchR'], orbs: [] })[k].forEach(a => s.add(a)); } else s.add(OM.MOVES[m].anim); };
    for (const l of [d.a, ...(d.phases || []).map(p => p.a), ...(d.forms || []).map(p => p.a)]) if (l) l.forEach(a => add(a[0]));
    if (d.dodge) s.add('dodge'); if (kind === 'schlaeger') s.add('trip'); if (kind === 'flitzer' || kind === 'schlaeger') s.add('flee').add('cower');
    return [...s];
  };
  /** Textur entfernen und die Zeichenfläche sofort freigeben; Safari räumt sonst zu spät auf und bricht ab. */
  const drop = (scene, k) => { const im = scene.textures.get(k).getSourceImage(); scene.textures.remove(k); if (im && im.getContext) im.width = im.height = 1; };
  /** Generator: malt ein Sheet, Fortschritt per yield. Fehlende Animationen werden ergänzt. */
  OM.makeSheet = function* (scene, look, anims) {
    const key = 'ch_' + look; if (scene.textures.exists(key)) { const have = scene.textures.get(key).om; if (anims.every(a => have.has(a))) return; drop(scene, key); anims = [...new Set([...have, ...anims])]; }
    const L = OM.LOOKS[look], s = L.scale || 1, w = Math.ceil(FW * s), h = Math.ceil(FH * s), list = anims.flatMap(a => OM.ANIMS[a].frames.map((f, i) => [a, i, f.p])), R = new OM.Raster(w, h), px = new Uint32Array(R.rgba.buffer), cut = [];
    // Jedes Bild auf seinen sichtbaren Teil beschneiden: spart etwa zwei Drittel Speicher, wichtig am Handy.
    for (let i = 0; i < list.length; i++) {
      R.clear(); OM.drawFigure(R, L, list[i][2], OX * s, OY * s); R.finish(); let x0 = w, x1 = 0, y0 = h, y1 = 0;
      for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) if (px[k] >>> 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < x0) x0 = x1 = y0 = y1 = 0; const W = x1 - x0 + 1, H = y1 - y0 + 1, d = new ImageData(W, H), to = new Uint32Array(d.data.buffer); for (let y = 0; y < H; y++) to.set(px.subarray((y0 + y) * w + x0, (y0 + y) * w + x1 + 1), y * W);
      cut.push({ n: list[i][0] + list[i][1], d, x0, y0, W, H }); if (i % 24 === 23) yield i / list.length;
    }
    // In Reihen packen, hohe Bilder zuerst, je ein Pixel Abstand
    cut.sort((a, b) => b.H - a.H); let X = 0, Y = 0, row = 0; for (const c of cut) { if (X + c.W > 2040) { X = 0; Y += row + 1; row = 0; } c.X = X; c.Y = Y; X += c.W + 1; row = Math.max(row, c.H); }
    const cv = document.createElement('canvas'); cv.width = 2040; cv.height = Y + row; const g = cv.getContext('2d'); for (const c of cut) g.putImageData(c.d, c.X, c.Y);
    const t = scene.textures.addCanvas(key, cv); for (const c of cut) t.add(c.n, 0, c.X, c.Y, c.W, c.H).setTrim(w, h, c.x0, c.y0, c.W, c.H); t.om = new Set(anims); t.fw = w; t.fh = h;
  };
  OM.dropSheets = function (scene, keep) { for (const k of scene.textures.getTextureKeys()) if (k.startsWith('ch_') && !keep.includes(k.slice(3))) drop(scene, k); };
  const tex = (scene, key, fn) => { if (!scene.textures.exists(key)) scene.textures.addCanvas(key, fn()); return key; };
  OM.tex = tex;
  /** Kulisse eines Themas; back wird in Kacheln zerlegt (Texturgrenze älterer iPads). */
  OM.makeTheme = function* (scene, theme, L, id) {
    if (OM.curTheme === id) return; for (const k of scene.textures.getTextureKeys()) if (k.startsWith('bg_')) drop(scene, k);
    const T = OM.THEMES[theme], mk = (n, w, fn) => { const p = new OM.Paint(w, OM.H); fn(p); scene.textures.addCanvas('bg_' + n, p.cv); };
    mk('sky', OM.MAX_W + 8, p => T.sky(p)); yield .1; mk('far', 1200, p => T.far(p)); yield .2; mk('mid', 1400, p => T.mid(p)); yield .4; mk('front', 1600, p => OM.paintFront(p, theme)); yield .5;
    L = Object.assign({}, L, { len: L.len + 150 }); const b = new OM.Paint(L.len, OM.H), li = []; T.back(b, L, li); OM.themeLights = li; yield .8;
    for (let x = 0, i = 0; x < L.len; x += 1000, i++) { const p = new OM.Paint(Math.min(1000, L.len - x), OM.H); p.c.drawImage(b.cv, -x, 0); scene.textures.addCanvas('bg_b' + i, p.cv); yield .85; }
    b.cv.width = 1; OM.curTheme = id;
  };
  OM.makeCommon = function* (scene) {
    for (const k of Object.keys(OM.ICONS)) tex(scene, 'i_' + k, () => OM.paintIcon(k)); yield;
    tex(scene, 'glow', () => OM.paintGlow(64)); tex(scene, 'cone', () => OM.paintCone(150, 180)); yield;
    tex(scene, 'burst0', () => OM.paintBurst(46, 11, '#ff5a2a', '#ffd040', '#fffbe0')); tex(scene, 'burst1', () => OM.paintBurst(34, 9, '#ffb020', '#fff08a', '#ffffff')); tex(scene, 'burst2', () => OM.paintBurst(80, 15, '#e8202a', '#ff9a20', '#fff27a')); tex(scene, 'burst3', () => OM.paintBurst(30, 8, '#4aa8ff', '#b8e8ff', '#ffffff')); yield;
    const mk = (k, w, h, f) => tex(scene, k, () => { const p = new OM.Paint(w, h); f(p); return p.cv; });
    mk('px', 2, 2, p => p.r('#ffffff', 0, 0, 2, 2)); mk('white', 8, 8, p => p.r('#ffffff', 0, 0, 8, 8));
    mk('shadow', 64, 14, p => p.a(.42).ell('#0a0614', 32, 7, 31, 7)); mk('star', 12, 12, p => p.poly('#1a1020', [[6, 0], [8, 4], [12, 5], [9, 8], [10, 12], [6, 10], [2, 12], [3, 8], [0, 5], [4, 4]]).poly('#ffe04a', [[6, 1], [7, 5], [11, 5], [8, 7], [9, 11], [6, 9], [3, 11], [4, 7], [1, 5], [5, 5]]));
    mk('dust', 14, 14, p => p.a(.8).ell('#d8ccb8', 7, 8, 6, 5).a(1).ell('#f0e8d8', 6, 6, 4, 3)); mk('steam', 26, 26, p => p.a(.3).ell('#ffffff', 13, 13, 12, 12).a(.4).ell('#ffffff', 11, 11, 8, 8));
    mk('ring', 130, 130, p => { const c = p.c; c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.beginPath(); c.arc(65, 65, 58, 0, 7); c.stroke(); c.globalAlpha = .4; c.lineWidth = 3; c.beginPath(); c.arc(65, 65, 47, 0, 7); c.stroke(); });
    mk('flame', 18, 26, p => p.a(.9).poly('#e8401a', [[9, 0], [13, 9], [17, 15], [14, 25], [4, 25], [1, 15], [6, 9]]).poly('#ff9a2a', [[9, 6], [13, 15], [12, 24], [6, 24], [4, 16]]).poly('#fff08a', [[9, 14], [11, 19], [10, 24], [7, 24], [6, 19]]));
    mk('bag', 40, 60, p => { p.box('#8a1e28', 7, 8, 26, 48, { out: 1 }).r('#c83a44', 10, 9, 5, 46).r('#5a1018', 27, 9, 5, 46).r('#e8e0d0', 8, 24, 24, 8).text('SIGGI', 20, 28.5, 9, '#8a1e28', { w: 'bold' }).r('#3a3e48', 18, 0, 4, 8); });
    mk('note', 22, 26, p => p.r('#1a1020', 8, 0, 6, 17).r('#ffd83a', 9, 1, 4, 14).r('#1a1020', 8, 19, 6, 6).r('#ffd83a', 9, 20, 4, 4)); mk('bruise', 12, 10, p => p.a(.9).ell('#5a3ac8', 6, 5, 5, 4).ell('#8a5ae8', 5, 4, 3, 2));
    mk('bolt', 60, 300, p => { const r = OM.seeded(3); let x = 30; for (let y = 0; y < 300; y += 20) { const n = 30 + (r() - .5) * 34; p.line('#8ac8ff', x, y, n, y + 20, 7); p.line('#ffffff', x + 2, y, n + 2, y + 20, 3); x = n; } });
    mk('vig', 200, 90, p => { const im = p.c.createImageData(200, 90); for (let y = 0; y < 90; y++) for (let x = 0; x < 200; x++) { const q = Math.hypot((x - 100) / 100, (y - 45) / 45); im.data[(y * 200 + x) * 4 + 3] = OM.clamp((q - .78) * 150, 0, 110); } p.c.putImageData(im, 0, 0); });
    mk('gokart', 150, 60, p => OM.Build.car(p, 18, 56, 112, '#e8c030')); mk('gocar1', 150, 60, p => OM.Build.car(p, 18, 56, 112, '#c83a34')); mk('gocar2', 150, 60, p => OM.Build.car(p, 18, 56, 112, '#d8d8e0'));
  };
})(globalThis.OM);
