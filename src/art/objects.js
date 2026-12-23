/* Plattformen, Requisiten, Fundstücke, Geschosse, Effekte und Logo. */
(function (OM) {
  const P = OM.Paint, B = OM.Build, mix = P.mix, INK = OM.INKCOL;
  /** Plattform-Grafiken: Ursprung = linke obere Kante der Trittfläche. pad = Überstand. */
  OM.paintPlat = function (kind, w, h, i) {
    const p = new P(w + 40, h + 40), x = 20, y = 20, r = OM.seeded(i * 31 + 5);
    switch (kind) {
      case 'car': B.car(p, x, y + h + 3, w, ['#c83a34', '#3a6ab0', '#e0a830', '#4a8a6a', '#d8d4cc'][i % 5]); break;
      case 'van': { const Y = y + h + 3; B.car(p, x, Y, w, '#e8e4da'); p.box('#f0ece2', x, y, w - 26, h - 8, { out: 1 }).poly('#f0ece2', [[x + w - 27, y + 1], [x + w - 14, y + 3], [x + w - 1, y + 38], [x + w - 27, y + 38]]).poly('#2c4658', [[x + w - 24, y + 8], [x + w - 16, y + 8], [x + w - 6, y + 34], [x + w - 24, y + 34]]).r('#d83a34', x + 1, y + 30, w - 28, 5).text('WURST-WILLI', x + 50, y + 18, 15, '#d83a34', { f: OM.COMIC }); for (const q of [x + 22, x + w - 24]) p.ell(INK, q, Y - 7, 11, 11).ell('#33323c', q, Y - 7, 9, 9).ell('#a8acb4', q, Y - 7, 5, 5); break; }
      case 'scaffold': for (const X of [x + 2, x + w - 6]) p.box('#8a94a0', X, y, 4, h, { l: .4 }); p.line('#7a8490', x + 5, y + h - 2, x + w - 6, y + 8, 2); p.box('#b08850', x - 4, y, w + 8, 6, { out: 1 }); for (let k = 14; k < w; k += 22) p.r('#7a5a34', x + k, y + 1, 1, 4); break;
      case 'garage': p.box('#8a8078', x - 6, y, w + 12, 9, { out: 1 }).r('#a89c90', x - 6, y + 1, w + 12, 2); p.a(.5).r(INK, x, y + 9, w, 5).a(1); for (let k = 8; k < w; k += 26) p.box('#6a625c', x + k, y + 9, 5, 7); for (let k = 0; k < w; k += 5) if (r() < .3) p.r('#6a9a4a', x + k, y - 2, 4, 3); break;
      case 'dumpster': { const c = ['#2f7a4a', '#3a6a9a', '#a86a2a'][i % 3]; p.a(.35).ell(INK, x + w / 2, y + h, w / 2 + 6, 5).a(1); p.poly(INK, [[x - 3, y + 5], [x + w + 3, y + 5], [x + w - 3, y + h - 4], [x + 3, y + h - 4]]).poly(c, [[x - 2, y + 6], [x + w + 2, y + 6], [x + w - 4, y + h - 5], [x + 4, y + h - 5]]); for (let k = 10; k < w - 6; k += 16) p.r(mix(c, INK, .3), x + k, y + 10, 3, h - 18).r(mix(c, '#ffffff', .2), x + k + 3, y + 10, 1, h - 18); p.box(mix(c, '#ffffff', .12), x - 5, y, w + 10, 7, { out: 1 }); p.text('RESTMÜLL', x + w / 2, y + h * .55, 11, '#e8e8d8', { w: 'bold' }); for (const q of [x + 12, x + w - 14]) p.ell(INK, q, y + h - 3, 4, 4); break; }
      case 'pallets': for (let Y = y; Y < y + h - 4; Y += 11) { p.box('#b88a50', x + r() * 4 - 2, Y, w, 4, { out: 1 }); for (let k = 4; k < w; k += w / 3 - 4) p.r('#7a5430', x + k, Y + 5, 9, 6); } break;
      case 'plank': p.box('#a87a44', x - 3, y, w + 6, 6, { out: 1 }).r('#d0a468', x - 3, y + 1, w + 6, 1); for (let k = 8; k < w; k += 15) p.r('#6a4a28', x + k, y + 2, 5, 1); p.r('#5a5058', x + 6, y + 6, 3, 90).r('#5a5058', x + w - 9, y + 6, 3, 90); break;
      case 'ring': { p.box('#d8d0c0', x - 4, y, w + 8, 6, { out: 1 }).box('#2a4a9a', x, y + 6, w, h - 6); p.text('KICKBOX-STUDIO SEHNE', x + w / 2, y + 22, 13, '#ffd040', { f: OM.COMIC }); break; }
      case 'box': p.box('#c89458', x, y, w, h, { out: 1 }).r('#8a5a30', x, y + 6, w, 1); for (let k = 20; k < h; k += 24) p.r('#8a5a30', x, y + k, w, 2); p.ell('#5a3a20', x + w / 2, y + h / 2, 12, 4); p.text('45', x + w / 2, y + 14, 12, '#5a3a20', { f: OM.COMIC }); break;
      case 'shelter': p.box('#3a4260', x - 6, y, w + 12, 7, { out: 1 }); p.a(.35).r('#8ab0e8', x + 4, y + 8, w - 8, h - 12).a(1); for (const X of [x + 2, x + w / 2, x + w - 5]) p.box('#4a5274', X, y + 7, 3, h - 7); p.box('#7a5a44', x + 16, y + h - 26, w - 36, 4); p.box('#ffd84a', x + w - 26, y - 18, 20, 18, { out: 1 }).text('H', x + w - 16, y - 8, 14, '#2a7a3a', { w: 'bold' }); break;
      case 'chimney': B.bricks(p, '#8a4a3c', x, y + 8, w, h - 8, r); p.box('#b09080', x - 5, y, w + 10, 8, { out: 1 }); break;
      case 'vent': p.box('#9a8e8a', x, y, w, h, { out: 1 }).r('#c8bcb4', x, y + 1, w, 2); for (let k = 10; k < h - 8; k += 6) p.r('#5a4c50', x + 8, y + k, w - 16, 3); break;
    }
    return p.cv;
  };
  const icon = OM.ICONS = {
    bin: p => B.bin(p, 4, 46, '#4a5a68'),
    crate: p => { p.box('#a87840', 3, 14, 32, 32, { out: 1 }).box('#c09050', 6, 17, 26, 26).line('#7a5228', 7, 18, 30, 41, 3).line('#7a5228', 30, 18, 7, 41, 3).box('#8a6030', 3, 14, 32, 4).box('#8a6030', 3, 42, 32, 4); },
    dummy: p => { p.a(.3).ell(INK, 18, 88, 18, 4).a(1).box('#3a3e48', 6, 80, 26, 8, { out: 1 }).r('#5a606c', 16, 50, 6, 32).box('#c83a34', 5, 22, 28, 36, { out: 1 }).r('#e86a5a', 8, 25, 4, 30).box('#d8a878', 9, 2, 20, 20, { out: 1 }).r(INK, 15, 9, 3, 3).r(INK, 23, 9, 3, 3).r(INK, 17, 16, 8, 2).text('AUA', 20, 42, 10, '#ffffff', { f: OM.COMIC }); },
    pflaster: p => { p.box('#e86a3a', 2, 6, 24, 16, { out: 1 }).r('#ffb070', 4, 8, 20, 2).ell('#ffe0b0', 14, 14, 5, 5).r('#d83a2a', 13, 11, 2, 7).r('#d83a2a', 11, 13, 7, 2); },
    brezel: p => { const c = p.c; for (const [w, s, o] of [[7, INK, 0], [5, '#b0662a', 0], [2, '#e8a858', -1]]) { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); c.arc(9, 11 + o, 6, 0, 7); c.moveTo(25, 11 + o); c.arc(19, 11 + o, 6, 0, 7); c.moveTo(4, 14 + o); c.quadraticCurveTo(14, 32 + o, 24, 14 + o); c.stroke(); } for (const [x, y] of [[8, 5], [20, 5], [5, 16], [14, 22], [23, 16]]) p.r('#ffffff', x, y, 1, 1); },
    espresso: p => { p.ell(INK, 13, 23, 12, 4).ell('#f0ece4', 13, 22, 11, 3).box('#f4f0e8', 5, 9, 16, 12, { out: 1 }).r('#4a2a1a', 6, 9, 14, 3).r('#8a5a34', 8, 9, 6, 1).r('#f4f0e8', 21, 12, 4, 2).r('#f4f0e8', 23, 12, 2, 6).r('#c8c8c8', 9, 3, 1, 4).r('#c8c8c8', 14, 2, 1, 5); },
    magnesium: p => { p.box('#4a9ae0', 6, 6, 16, 20, { out: 1 }).box('#f0f0f0', 7, 2, 14, 5, { out: 1 }).r('#ffffff', 8, 11, 12, 9).text('Mg', 14, 16, 9, '#2a5a9a', { w: 'bold' }); },
    knie: p => { p.ell(INK, 14, 14, 12, 12).ell('#e8a820', 14, 14, 11, 11).ell('#ffd850', 13, 12, 8, 8).ell('#fff4b0', 10, 9, 3, 3).ell('#c88410', 17, 18, 3, 2); },
    lid: p => p.ell(INK, 14, 14, 13, 5).ell('#9aa4ac', 14, 13, 12, 4).ell('#c8d0d4', 13, 12, 8, 2),
    syringe: p => { p.box('#f0f4f4', 6, 10, 14, 8, { out: 1 }).r('#6af08a', 7, 12, 10, 5).r('#c8d0d0', 0, 13, 6, 2).r('#8a9296', 20, 12, 5, 4).r('#8a9296', 25, 10, 2, 8); },
    ball: p => { p.ell(INK, 14, 14, 13, 13).ell('#8a5230', 14, 14, 12, 12).ell('#b0744a', 11, 10, 6, 6).line('#5a3018', 3, 14, 25, 14, 1).line('#5a3018', 14, 2, 14, 26, 1); },
    orb: p => p.a(.35).ell('#5aff8a', 14, 14, 13, 13).a(1).ell('#3ac86a', 14, 14, 9, 9).ell('#b8ffc8', 12, 12, 5, 5).r(INK, 10, 12, 2, 3).r(INK, 16, 12, 2, 3).r(INK, 11, 18, 6, 1),
    bottle: p => p.box('#3a8a4a', 10, 10, 8, 16, { out: 1 }).box('#3a8a4a', 12, 3, 4, 8)
  };
  OM.ICONSIZE = { bin: [32, 48], crate: [38, 48], dummy: [38, 92] };
  OM.paintIcon = k => { const [w, h] = OM.ICONSIZE[k] || [28, 28], p = new P(w, h); icon[k](p); return p.cv; };

  /** Weiches, gerastertes Licht. */
  OM.paintGlow = r => { const p = new P(r * 2, r * 2), im = p.c.createImageData(r * 2, r * 2), d = im.data; for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) { const q = Math.hypot(x - r + .5, y - r + .5) / r, v = Math.max(0, 1 - q), o = (y * r * 2 + x) * 4; d[o] = d[o + 1] = d[o + 2] = 255; d[o + 3] = Math.floor(v * v * 14 + (((x & 1) ^ (y & 1)) ? .4 : 0)) / 14 * 255; } p.c.putImageData(im, 0, 0); return p.cv; };
  OM.paintCone = (w, h) => { const p = new P(w, h), im = p.c.createImageData(w, h), d = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = y / h, hw = 6 + t * (w / 2 - 6), q = Math.abs(x - w / 2 + .5) / hw, o = (y * w + x) * 4; if (q < 1) { d[o] = d[o + 1] = d[o + 2] = 255; d[o + 3] = Math.floor((1 - q * q) * (1 - t * .85) * 9 + (((x + y) & 1) ? .4 : 0)) / 9 * 130; } } p.c.putImageData(im, 0, 0); return p.cv; };
  OM.paintBurst = (r, n, a, b, c) => { const p = new P(r * 2, r * 2), star = (R, q) => { const o = []; for (let i = 0; i < n * 2; i++) { const t = i / n * Math.PI + .2, k = (i % 2 ? q : 1) * R * (1 - (i % 3) * .08); o.push([r + Math.cos(t) * k, r + Math.sin(t) * k]); } return o; }; p.poly(INK, star(r, .56)).poly(a, star(r - 3, .54)).poly(b, star(r * .7, .54)).poly(c, star(r * .4, .55)); return p.cv; };
})(globalThis.OM);
