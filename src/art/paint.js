/* Malwerkzeuge für Kulissen und Gegenstände (Pixelraster, Dithering, Häuser, Schilder). */
(function (OM) {
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const css = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  const toRgb = c => Array.isArray(c) ? c : OM.hex2rgb(c);
  const P = OM.Paint = class {
    constructor(w, h) { this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.w = w; this.h = h; this.c = this.cv.getContext('2d', { willReadFrequently: false }); this.c.imageSmoothingEnabled = false; }
    r(col, x, y, w, h) { this.c.fillStyle = Array.isArray(col) ? css(col) : col; this.c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); return this; }
    a(v) { this.c.globalAlpha = v; return this; }
    /** Senkrechter Verlauf mit Pixel-Dithering. */
    grad(x, y, w, h, cols) {
      const im = this.c.createImageData(w, h), d = im.data, C = cols.map(toRgb), n = C.length - 1;
      for (let j = 0; j < h; j++) { const q = j / h * n * 3, b = Math.floor(q), fr = q - b; for (let i = 0; i < w; i++) { const k = Math.min(n * 3, b + (fr > BAY[(j & 3) * 4 + (i & 3)] ? 1 : 0)) / 3, s = Math.min(n - 1, Math.floor(k)), t = k - s, o = (j * w + i) * 4; for (let z = 0; z < 3; z++) d[o + z] = C[s][z] + (C[s + 1][z] - C[s][z]) * t; d[o + 3] = 255; } }
      this.c.putImageData(im, x, y); return this;
    }
    /** Gestreute Pixel als Struktur. */
    spec(cols, x, y, w, h, n, rnd, sw = 2, sh = 1) { for (let i = 0; i < n; i++) this.r(cols[Math.floor(rnd() * cols.length)], x + rnd() * (w - sw), y + rnd() * (h - sh), 1 + rnd() * sw, 1 + rnd() * sh); return this; }
    ell(col, cx, cy, rx, ry) { this.c.fillStyle = Array.isArray(col) ? css(col) : col; for (let y = -ry; y < ry; y++) { const q = (y + .5) / ry, w = Math.round(rx * Math.sqrt(Math.max(0, 1 - q * q))); this.c.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); } return this; }
    line(col, x0, y0, x1, y1, t = 1) { this.c.fillStyle = Array.isArray(col) ? css(col) : col; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.c.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t); return this; }
    poly(col, pts) { this.c.fillStyle = Array.isArray(col) ? css(col) : col; let a = 1e9, b = -1e9; for (const p of pts) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); } for (let y = Math.floor(a); y < b; y++) { const xs = []; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const p = pts[i], q = pts[j], yy = y + .5; if ((p[1] > yy) !== (q[1] > yy)) xs.push((q[0] - p[0]) * (yy - p[1]) / (q[1] - p[1]) + p[0]); } xs.sort((m, n) => m - n); for (let i = 0; i + 1 < xs.length; i += 2) this.c.fillRect(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1); } return this; }
    /** Kasten mit Licht- und Schattenkante. */
    box(col, x, y, w, h, o = {}) { const l = o.l === undefined ? .22 : o.l, d = o.d === undefined ? .3 : o.d; this.r(col, x, y, w, h).r(P.mix(col, '#ffffff', l), x, y, w, 1).r(P.mix(col, '#ffffff', l * .6), x, y, 1, h).r(P.mix(col, '#1a1028', d), x, y + h - 1, w, 1).r(P.mix(col, '#1a1028', d), x + w - 1, y, 1, h); if (o.out) { this.c.strokeStyle = '#1a1020'; this.c.lineWidth = 1; this.c.strokeRect(Math.round(x) - .5, Math.round(y) - .5, Math.round(w) + 1, Math.round(h) + 1); } return this; }
    text(s, x, y, size, col, o = {}) { const c = this.c; c.font = `${o.w || ''} ${size}px ${o.f || OM.FONT}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; if (o.sh) { c.fillStyle = o.sh; c.fillText(s, x + 1, y + 1); } c.fillStyle = col; c.fillText(s, x, y); return this; }
    static mix(a, b, t) { a = toRgb(a); b = toRgb(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  };
  const mix = P.mix, INK = '#1a1020';

  // ---------- Bausteine ----------
  const B = OM.Build = {};
  B.bricks = (p, col, x, y, w, h, rnd, o = {}) => { p.r(col, x, y, w, h); const g = mix(col, INK, .22), l = mix(col, '#ffffff', .1), d = mix(col, INK, .12); for (let j = 0, r = 0; j < h; j += 6, r++) { p.r(g, x, y + j + 5, w, 1); for (let i = (r % 2) * 6 - 6; i < w; i += 12) { if (rnd() < .25) p.r(rnd() < .5 ? l : d, Math.max(x, x + i + 1), y + j, Math.min(11, w - i - 1), Math.min(5, h - j)); if (i > 0) p.r(g, x + i, y + j, 1, Math.min(5, h - j)); } } };
  B.window = (p, x, y, w, h, o = {}, rnd = Math.random) => {
    const fr = o.frame || '#e8e2d4', lit = o.lit;
    p.r(mix(o.wall || '#888888', INK, .4), x - 3, y - 3, w + 6, h + 7).r(fr, x - 2, y - 2, w + 4, h + 4);
    const g = lit ? ['#ffe9a0', '#ffc85a', '#e8953a'] : o.glass || ['#a8cfe0', '#6a9ab8', '#3a5a78'];
    p.grad(Math.round(x), Math.round(y), Math.round(w), Math.round(h), g);
    if (!lit) { p.a(.5).poly('#ffffff', [[x + w * .15, y + h], [x + w * .5, y], [x + w * .68, y], [x + w * .33, y + h]]).a(1); }
    if (o.cur !== 0) { const c = o.cur || '#efe6d2'; p.r(c, x, y, w * .2, h).r(mix(c, INK, .2), x + w * .2 - 1, y, 1, h).r(c, x + w * .8, y, w * .2, h).r(mix(c, INK, .2), x + w * .8, y, 1, h).r(mix(c, INK, .1), x, y, w, 3); }
    p.r(fr, x + w / 2 - 1, y, 2, h).r(fr, x, y + h * .32, w, 2).r(mix(fr, INK, .35), x + w / 2 + 1, y, 1, h);
    p.r(mix(fr, '#ffffff', .4), x - 5, y + h + 2, w + 10, 2).r(mix(fr, INK, .4), x - 5, y + h + 4, w + 10, 2);
    if (o.shut) for (const s of [x - 4 - w * .42, x + w + 4]) { p.box(o.shut, s, y - 2, w * .42, h + 4); for (let j = 2; j < h; j += 4) p.r(mix(o.shut, INK, .3), s + 2, y + j, w * .42 - 4, 1); }
    if (o.fl) { p.box('#a05a3a', x - 2, y + h - 3, w + 4, 7); for (let i = 0; i < w; i += 3) { p.r(rnd() < .5 ? '#4a9a48' : '#357a3a', x + i, y + h - 7 + rnd() * 3, 3, 5); if (rnd() < .55) p.r(OM.pick(['#e84a5a', '#ff8ab0', '#ffd23a']), x + i, y + h - 8 + rnd() * 3, 2, 2); } }
  };
  B.balcony = (p, x, y, w, col, rnd) => { const h = 34; p.a(.35).r(INK, x + 3, y + h + 5, w, 7).a(1); p.box(mix(col, '#ffffff', .1), x - 3, y + h, w + 6, 6); p.r('#3a4048', x, y, w, 2).r('#6a727c', x, y - 1, w, 1); for (let i = 0; i <= w; i += 5) p.r(i % 10 ? '#3a4048' : '#59616b', x + i, y, 1, h); p.r('#3a4048', x, y + h - 3, w, 1); };
  B.door = (p, x, y, w, h, col, o = {}) => { p.r(mix(o.wall || '#777777', INK, .45), x - 5, y - 5, w + 10, h + 5).box('#d8d0c0', x - 4, y - 4, w + 8, h + 4).box(col, x, y, w, h); p.grad(x + 5, y + 7, w - 10, Math.round(h * .42), o.lit ? ['#ffe08a', '#e8a040'] : ['#8ab4c8', '#4a6a82']).r(mix(col, INK, .3), x + w / 2 - 1, y + 7, 2, h * .42); p.box(mix(col, INK, .12), x + 5, y + h * .58, w - 10, h * .32).r('#e8c860', x + w - 7, y + h * .52, 3, 7); };
  B.tree = (p, x, y, s, rnd, cols = ['#3a6a34', '#4c8a3c', '#6aa848', '#8cc258']) => { p.r('#4a3226', x - 4 * s, y - 70 * s, 8 * s, 70 * s).r('#6a4a34', x - 4 * s, y - 70 * s, 3 * s, 70 * s); p.line('#4a3226', x, y - 50 * s, x - 18 * s, y - 80 * s, 3).line('#4a3226', x, y - 54 * s, x + 18 * s, y - 84 * s, 3); for (let k = 0; k < 4; k++) for (let i = 0; i < 16 - k * 3; i++) { const a = rnd() * 6.28, d = rnd() * (34 - k * 5) * s; p.ell(cols[k], x + Math.cos(a) * d * 1.25 - k * 3 * s, y - 100 * s + Math.sin(a) * d * .85 - k * 5 * s, (13 - k * 2.4) * s, (10 - k * 2) * s); } p.spec([cols[3], cols[2]], x - 44 * s, y - 136 * s, 80 * s, 60 * s, 60, rnd); };
  B.hedge = (p, x, y, w, h, rnd, base = '#2f5a30') => { p.r(mix(base, INK, .3), x, y - h, w, h); for (let i = 0; i < w * h / 26; i++) { const q = rnd(); p.r(mix(base, q > .7 ? '#b8e070' : q > .4 ? '#5a9a48' : INK, .35), x + rnd() * (w - 4), y - h - 2 + rnd() * (h - 1), 2 + rnd() * 3, 2); } };
  B.fence = (p, x, y, w, h, col) => { for (let i = 0; i < w; i += 8) { p.r(mix(col, INK, .3), x + i + 4, y - h + 3, 1, h - 3).box(col, x + i, y - h, 5, h); } p.r(mix(col, INK, .2), x, y - h * .72, w, 3).r(mix(col, INK, .2), x, y - h * .3, w, 3); };
  B.lamp = (p, x, y, h, on) => { p.r('#23262e', x - 2, y - h, 4, h).r('#4a505c', x - 2, y - h, 1, h).box('#2c303a', x - 5, y - 8, 10, 8).r('#23262e', x - 2, y - h, 22, 3).box('#2c303a', x + 12, y - h - 2, 18, 6).r(on ? '#fff2b8' : '#c8ccd0', x + 14, y - h + 4, 14, 2); };
  B.sign = (p, x, y, w, h, bg, fg, lines, o = {}) => { p.box(bg, x, y, w, h, { out: 1 }); if (o.rim) { p.c.strokeStyle = fg; p.c.strokeRect(Math.round(x) + 2.5, Math.round(y) + 2.5, Math.round(w) - 5, Math.round(h) - 5); } let sz = o.size || Math.min(12, h / lines.length - 2); for (const s of lines) { p.c.font = `${o.w || ''} ${sz}px ${o.f || OM.FONT}`; const m = p.c.measureText(s).width; if (m > w - 8) sz *= (w - 8) / m; } lines.forEach((s, i) => p.text(s, x + w / 2, y + h * (i + .5) / lines.length + (o.dy || .5), sz, fg, { f: o.f, w: o.w })); };
  B.graffiti = (p, s, x, y, size, col, rot = -.05) => { const c = p.c; c.save(); c.translate(x, y); c.rotate(rot); c.font = `${size}px ${OM.COMIC}`; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#1a1028'; c.strokeText(s, 0, 0); c.lineWidth = 1.5; c.strokeStyle = '#ffffff'; c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
  /** Mehrfamilienhaus: Erdgeschoss bis über den oberen Bildrand. */
  B.house = (p, x, w, o, rnd) => {
    const base = 286, st = 116, col = o.col, tr = o.trim || mix(col, '#ffffff', .45);
    if (o.brick) B.bricks(p, col, x, 0, w, base, rnd); else { p.r(col, x, 0, w, base).spec([mix(col, '#ffffff', .1), mix(col, INK, .09)], x, 0, w, base, w * 1.6, rnd, 6, 1); }
    p.a(.28).r(INK, x, 0, 3, base).r(INK, x + w - 8, 0, 8, base).a(1);
    p.r(mix(col, INK, .42), x, base - 24, w, 24).spec([mix(col, INK, .32), mix(col, INK, .5)], x, base - 24, w, 24, w / 3, rnd, 5, 2).r(mix(col, INK, .25), x, base - 26, w, 2);
    for (const y of [base - st - 8, base - st * 2 - 8]) { p.box(tr, x, y, w, 6); p.a(.3).r(INK, x, y + 6, w, 4).a(1); }
    p.box('#8a9098', x + 6, 0, 5, base - 6, { l: .4 });
    const n = Math.max(1, Math.floor((w - 26) / (o.gap || 74))), s = (w - 20) / n;
    for (let f = 0; f < 3; f++) for (let i = 0; i < n; i++) {
      const cx = x + 14 + s * (i + .5), y = base - 92 - st * f, isDoor = f === 0 && o.door !== undefined && i === o.door, k = { wall: col, shut: o.shut, frame: o.frame, cur: rnd() < .5 ? '#f0e2c8' : rnd() < .5 ? '#d8b8a0' : '#c8d8d0', lit: rnd() < (o.lit || 0), fl: f > 0 && rnd() < (o.fl || .3), glass: o.glass };
      if (isDoor) { p.box(mix('#a8a49c', INK, .1), cx - 30, base - 8, 60, 8).box('#b8b4aa', cx - 26, base - 14, 52, 6); B.door(p, cx - 19, base - 104, 38, 90, o.doorCol || '#7a4a2a', { wall: col, lit: o.lit }); p.box(tr, cx - 32, base - 118, 64, 7).a(.3).r(INK, cx - 30, base - 111, 60, 4).a(1); continue; }
      if (f === 0 && o.shop) continue;
      if (f > 0 && o.balc && (i % 2 === (o.balc - 1))) { p.r(mix(col, INK, .35), cx - 24, y - 6, 48, 92); B.window(p, cx - 20, y - 2, 40, 80, Object.assign({}, k, { shut: 0, fl: 0 }), rnd); B.balcony(p, cx - 34, y + 50, 68, col, rnd); if (rnd() < .6) for (let q = 0; q < 5; q++) p.ell(rnd() < .5 ? '#4a9a48' : '#e84a6a', cx - 26 + q * 12, y + 49, 4, 3); }
      else B.window(p, cx - 15, y, 30, 48, k, rnd);
    }
    if (o.shop) { const S = o.shop, X = x + 12, W = w - 24; p.r('#241c28', X, base - 96, W, 90); p.grad(X + 4, base - 84, W - 8, 62, S.lit ? ['#ffe6a8', '#ffb858', '#c8702a'] : ['#8ab0b8', '#54788a', '#34505e']); if (S.deco) S.deco(p, X + 6, base - 24, W - 12, rnd); p.a(.28).poly('#ffffff', [[X + 20, base - 22], [X + 54, base - 84], [X + 74, base - 84], [X + 40, base - 22]]).a(1); for (let i = 0; i <= 3; i++) p.r('#3a3440', X + i * (W - 4) / 3, base - 96, 4, 90); p.box('#4a4450', X, base - 22, W, 18); p.box(S.bg, X - 4, base - 122, W + 8, 26, { out: 1 }); p.text(S.name, X + W / 2, base - 108, S.size || 16, S.fg, { f: OM.COMIC, sh: 'rgba(0,0,0,.5)' }); if (S.awn) for (let i = 0; i < W + 8; i += 12) { const c = (i / 12) % 2 ? '#f0e8dc' : S.awn; p.poly(c, [[X - 4 + i, base - 96], [X + 8 + i, base - 96], [X + 6 + i, base - 80], [X - 6 + i, base - 80]]); p.ell(c, X + i, base - 80, 6, 3); } }
  };
  B.car = (p, x, y, w, col, o = {}) => {   // y = Unterkante Räder
    const d = mix(col, INK, .35), l = mix(col, '#ffffff', .35), hi = mix(col, '#ffffff', .6);
    p.a(.35).ell(INK, x + w / 2, y, w / 2 + 4, 5).a(1);
    p.poly(INK, [[x + 20, y - 26], [x + 34, y - 45], [x + 82, y - 45], [x + 97, y - 26], [x + w + 1, y - 22], [x + w + 1, y - 7], [x - 1, y - 7], [x - 1, y - 24]]);
    p.poly(col, [[x + 22, y - 26], [x + 35, y - 44], [x + 81, y - 44], [x + 95, y - 26]]).r(l, x + 36, y - 44, 44, 2);
    p.poly('#2c4658', [[x + 28, y - 27], [x + 38, y - 41], [x + 56, y - 41], [x + 56, y - 27]]).poly('#2c4658', [[x + 60, y - 41], [x + 78, y - 41], [x + 89, y - 27], [x + 60, y - 27]]);
    p.a(.6).poly('#a8d8ea', [[x + 32, y - 29], [x + 40, y - 40], [x + 47, y - 40], [x + 38, y - 29]]).poly('#a8d8ea', [[x + 64, y - 29], [x + 70, y - 40], [x + 75, y - 40], [x + 69, y - 29]]).a(1);
    p.r(col, x, y - 26, w, 19).r(l, x + 1, y - 26, w - 2, 2).r(hi, x + 6, y - 24, w - 30, 1).r(d, x, y - 12, w, 5).r(d, x + 58, y - 26, 1, 15).r(d, x + 26, y - 24, 1, 13).r(hi, x + 48, y - 20, 6, 1).r(hi, x + 82, y - 20, 6, 1);
    p.r('#ffe9a8', x + w - 6, y - 22, 6, 6).r('#d83a3a', x, y - 22, 4, 7).r('#c8ccd0', x - 1, y - 11, w + 2, 2).r('#e8e4d8', x + w - 18, y - 14, 12, 4);
    for (const q of [x + 20, x + w - 24]) { p.ell(INK, q, y - 7, 10, 10).ell('#33323c', q, y - 7, 8, 8).ell('#a8acb4', q, y - 7, 5, 5).ell('#5a5e68', q, y - 7, 2, 2); }
  };
  B.bin = (p, x, y, col) => { p.a(.3).ell(INK, x + 12, y, 15, 3).a(1); p.poly(INK, [[x - 1, y - 38], [x + 25, y - 38], [x + 23, y], [x + 1, y]]).poly(col, [[x, y - 37], [x + 24, y - 37], [x + 22, y - 1], [x + 2, y - 1]]).r(mix(col, '#ffffff', .25), x + 3, y - 34, 3, 32).r(mix(col, INK, .3), x + 17, y - 36, 5, 35).box(mix(col, '#ffffff', .1), x - 2, y - 42, 28, 6, { out: 1 }).r(mix(col, INK, .4), x + 6, y - 26, 12, 10).r('#e8e8e0', x + 8, y - 24, 8, 6).ell(INK, x + 4, y - 3, 4, 4).ell('#8a8e98', x + 4, y - 3, 2, 2); };
  OM.INKCOL = INK;
})(globalThis.OM);
