/* Kulissen der fünf Schauplätze. Jede liefert Himmel, zwei Parallax-Ebenen,
 * die Spielebene (über die ganze Levellänge) und Lichtquellen. */
(function (OM) {
  const P = OM.Paint, B = OM.Build, mix = P.mix, INK = OM.INKCOL, G = OM.GROUND, H = OM.H, W = OM.MAX_W;
  const T = OM.THEMES = {};

  function skyline(p, base, cols, rnd, o = {}) {   // Dächerreihe
    for (let k = 0; k < cols.length; k++) { let x = -10; const y0 = base + k * (o.step || 22); while (x < p.w) { const w = 34 + rnd() * 50, h = 30 + rnd() * (o.h || 50), c = cols[k]; p.r(c, x, y0 - h, w, h + 200); if (rnd() < .7) p.poly(mix(c, INK, .1), [[x - 4, y0 - h], [x + w / 2, y0 - h - 14 - rnd() * 12], [x + w + 4, y0 - h]]); if (rnd() < .5) p.r(c, x + w * .7, y0 - h - 18, 5, 18); const lit = o.lit || 0; for (let yy = y0 - h + 8; yy < y0 + 60; yy += 12) for (let xx = x + 5; xx < x + w - 6; xx += 10) p.r(rnd() < lit ? '#ffcf70' : mix(c, INK, .18), xx, yy, 4, 6); x += w + (rnd() < .3 ? 8 : 0); } }
  }
  function tower(p, x, y, col, o = {}) {   // Stuttgarter Fernsehturm
    p.poly(col, [[x - 5, y], [x - 2, y - 120], [x + 2, y - 120], [x + 5, y]]).poly(col, [[x - 7, y - 118], [x - 13, y - 126], [x + 13, y - 126], [x + 7, y - 118]]).r(col, x - 14, y - 138, 28, 12).r(mix(col, '#ffffff', .25), x - 14, y - 134, 28, 2).r(mix(col, '#ffffff', .25), x - 13, y - 129, 26, 1).r(col, x - 9, y - 142, 18, 4).r(col, x - 1, y - 186, 2, 46).r(col, x - 2, y - 164, 4, 24);
    for (let i = 0; i < 5; i++) p.r(i % 2 ? '#e8e0e0' : '#d04048', x - 1, y - 186 + i * 5, 2, 5);
    if (o.lit) p.r('#ffd070', x - 12, y - 132, 24, 2).r('#ff4040', x - 1, y - 188, 2, 2);
  }
  const hill = (p, y, amp, col, seed) => { for (let x = 0; x < p.w; x++) { const h = Math.sin(x / 90 + seed) * amp + Math.sin(x / 37 + seed * 2) * amp * .3; p.r(col, x, y + h, 1, 400); } };
  const cloud = (p, x, y, s, a, b) => { for (const [dx, dy, r] of [[0, 0, 1], [-1.2, .3, .7], [1.2, .25, .8], [2.1, .5, .5], [-2, .5, .5]]) p.ell(b, x + dx * 18 * s, y + dy * 12 * s + 3, 18 * s * r, 9 * s * r); for (const [dx, dy, r] of [[0, 0, 1], [-1.2, .3, .7], [1.2, .25, .8], [2.1, .5, .5], [-2, .5, .5]]) p.ell(a, x + dx * 18 * s, y + dy * 12 * s, 18 * s * r, 8 * s * r); };
  /** Gehweg, Bordstein, Fahrbahn. */
  function street(p, len, pits, rnd, c) {
    p.grad(0, 284, len, 38, [mix(c.walk, INK, .22), c.walk, mix(c.walk, '#ffffff', .08)]);
    for (let y = 290, k = 0; y < 320; y += 7 + k * 2, k++) p.r(mix(c.walk, INK, .25), 0, y, len, 1);
    for (let x = 0; x < len; x += 26) p.line(mix(c.walk, INK, .22), x + 10, 286, x, 320);
    p.spec([mix(c.walk, '#ffffff', .16), mix(c.walk, INK, .2)], 0, 286, len, 34, len * .5, rnd);
    p.r(mix(c.curb, '#ffffff', .25), 0, 320, len, 2).r(c.curb, 0, 322, len, 5).r(mix(c.curb, INK, .5), 0, 327, len, 2); for (let x = 0; x < len; x += 44) p.r(mix(c.curb, INK, .35), x, 320, 1, 7);
    p.grad(0, 329, len, 31, [mix(c.road, INK, .3), c.road]).spec([mix(c.road, '#ffffff', .13), mix(c.road, INK, .25)], 0, 330, len, 30, len * .7, rnd, 3, 1);
    for (let x = 20; x < len; x += 110) p.r(c.mark, x, 346, 52, 4).r(mix(c.mark, INK, .3), x, 350, 52, 1);
    for (let i = 0; i < len / 420; i++) { const x = 160 + i * 420 + rnd() * 100; p.ell(mix(c.road, INK, .45), x, 339, 15, 4).ell(mix(c.road, '#ffffff', .12), x, 338, 13, 3); for (let k = -8; k < 9; k += 4) p.r(mix(c.road, INK, .5), x + k, 336, 2, 4); }
    for (const q of pits) pit(p, q, rnd, c);
  }
  function pit(p, [a, b], rnd, c) {
    const w = b - a; p.grad(a, 288, w, 72, ['#3a2a24', '#241820', '#0c0810']); p.r('#6a4a34', a, 288, 7, 72).r('#54382a', b - 6, 288, 6, 72);
    for (let i = 0; i < 18; i++) p.r(rnd() < .5 ? '#7a5a40' : '#4a3428', (rnd() < .5 ? a + rnd() * 9 : b - 10 + rnd() * 8), 296 + rnd() * 60, 3 + rnd() * 4, 2 + rnd() * 3);
    p.r(c.edge || '#d8d0c0', a - 4, 286, 5, 5).r(c.edge || '#d8d0c0', b, 286, 5, 5);
  }
  const barrier = (p, x, y) => { p.box('#c8ccd0', x, y - 34, 3, 34).box('#c8ccd0', x + 39, y - 34, 3, 34); p.box('#f0ece4', x - 3, y - 34, 48, 9); for (let i = 0; i < 48; i += 12) p.poly('#d83a34', [[x - 3 + i, y - 25], [x + 3 + i, y - 34], [x + 9 + i, y - 34], [x + 3 + i, y - 25]]); p.ell('#ffb020', x + 21, y - 38, 3, 4); };

  // ================= LEVEL 1: Ludwigsburger Straße 11 =================
  T.strasse = {
    tint: [255, 236, 214], amb: .96, weather: 'leaves', haze: ['#ffd8a0', .1],
    sky(p) { p.grad(0, 0, p.w, H, ['#4a8ad0', '#7ab4e0', '#c8dce0', '#ffe2b4', '#ffc890']); p.a(.5).ell('#fff0c0', 620, 120, 46, 46).a(1).ell('#fff8dc', 620, 120, 26, 26); const r = OM.seeded(4); for (let i = 0; i < 7; i++) cloud(p, 40 + i * 120 + r() * 50, 34 + r() * 90, .7 + r() * .8, '#fff6e6', '#e8c8b0'); },
    far(p) { const r = OM.seeded(8); hill(p, 176, 16, '#8aa8b0', 1); tower(p, 330, 180, '#74929e'); tower(p, 330 + p.w / 2, 180, '#74929e'); hill(p, 206, 12, '#7a9c86', 3); for (let i = 0; i < p.w; i += 7) p.r('#6a8c74', i, 214 + Math.sin(i / 40) * 7, 2, 30); skyline(p, 262, ['#a89a9a', '#94858e'], r, { h: 40 }); },
    mid(p) { const r = OM.seeded(12); for (let x = 0; x < p.w; x += 104) { if (r() < .5) B.tree(p, x + 40, 300, .9 + r() * .3, r, ['#5a7a58', '#6a8f60', '#86a86c', '#a4c07c']); else { const w = 90, h = 130 + r() * 60, c = OM.pick(['#b0a090', '#a89488', '#9aa098', '#b4988a']); p.r(c, x, 300 - h, w, h).poly('#946a60', [[x - 6, 300 - h], [x + w / 2, 300 - h - 34], [x + w + 6, 300 - h]]); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) p.r('#74808a', x + 12 + i * 26, 312 - h + j * 40, 14, 20).r('#c8c0b0', x + 12 + i * 26, 333 - h + j * 40, 14, 2); } } p.a(.24).r('#ffd8b0', 0, 0, p.w, H).a(1); },
    back(p, L, lights) {
      const r = OM.seeded(11), len = L.len; street(p, len, [], r, { walk: '#b0a698', curb: '#c4bcae', road: '#62606c', mark: '#e8e2d2' });
      const lawn = (x, w) => { B.hedge(p, x, 288, w, 22, r); p.r('#8a8278', x, 284, w, 4); };
      // Das grüne Haus: Matzes Revier
      const greenHouse = (x, w, door) => { B.house(p, x, w, { col: '#5aa658', trim: '#e8ecd0', frame: '#f4f0e0', shut: '#2e6a3e', door, doorCol: '#6a3a22', balc: 2, fl: .55, gap: 82 }, r); };
      greenHouse(30, 540, 3);
      const nx = 30 + 10 + (520 / 6) * 3.5 + 4; p.box('#2a4aa0', nx + 38, 186, 22, 16, { out: 1 }).text('11', nx + 49, 194.5, 13, '#ffffff', { w: 'bold' }); p.box('#d8b040', nx + 40, 212, 10, 16).r('#6a5020', nx + 42, 214, 6, 2).r('#6a5020', nx + 42, 218, 6, 2).r('#6a5020', nx + 42, 222, 6, 2);
      lawn(36, 240); lawn(410, 150);
      p.r('#6a4a30', 446, 240, 4, 48).r('#6a4a30', 536, 240, 4, 48); B.sign(p, 432, 206, 122, 42, '#f4e8c0', '#8a1a20', ['BETRETEN AUF', 'EIGENE GEFAHR –', 'MATZE TRAINIERT'], { size: 12, rim: 1, w: 'bold' });
      B.tree(p, 644, 288, 1.1, r);
      p.r('#8a9098', 582, 122, 3, 166); B.sign(p, 530, 110, 108, 16, '#2a4aa0', '#ffffff', ['LUDWIGSBURGER STR.'], { size: 10, w: 'bold' });
      B.house(p, 690, 230, { col: '#d8b888', trim: '#f0e4cc', shut: '#8a4a34', shop: { name: 'BREZEL-BERT', bg: '#7a3a20', fg: '#ffe2a0', awn: '#c8402a', lit: 1, size: 17, deco: (q, x, y, w, rn) => { for (let i = 0; i < 6; i++) { q.r('#c8843a', x + 6 + i * w / 6, y - 8 - (i % 2) * 3, 16, 6).r('#e8b060', x + 7 + i * w / 6, y - 9 - (i % 2) * 3, 12, 2); } for (let i = 0; i < 4; i++) { q.c.strokeStyle = '#a85a24'; q.c.lineWidth = 2.4; q.c.beginPath(); q.c.arc(x + 24 + i * w / 4, y - 34, 6, 0, 7); q.c.stroke(); } } } }, r);
      B.house(p, 924, 200, { col: '#b06a58', brick: 1, trim: '#d8c8b0', door: 1, doorCol: '#34506a', fl: .4 }, r);
      B.fence(p, 1128, 288, 90, 46, '#d8d0c0'); B.tree(p, 1172, 288, 1.3, r, ['#7a5a2a', '#b0702a', '#d8903a', '#f0b850']);
      // Baustelle
      p.r('#c8b8a4', 1222, 60, 660, 226); for (let y = 60; y < 286; y += 28) p.r('#a89884', 1222, y, 660, 2); for (let x = 1222; x < 1882; x += 60) p.r('#a89884', x, 60, 2, 226);
      for (let i = 0; i < 9; i++) p.r('#3a4450', 1246 + i * 70, 92, 36, 50).r('#5a6470', 1246 + i * 70, 92, 36, 3).r('#3a4450', 1246 + i * 70, 186, 36, 50);
      for (let x = 1230; x < 1880; x += 74) p.r('#8a94a0', x, 30, 3, 256).r('#aab4c0', x, 30, 1, 256); for (const y of [76, 160, 244]) p.r('#9a7a4a', 1226, y, 654, 5).r('#c0a068', 1226, y, 654, 1).r('#8a94a0', 1226, y - 22, 654, 2);
      for (let x = 1230; x < 1860; x += 148) p.line('#7a8490', x, 244, x + 74, 160, 1);
      p.a(.4).poly('#3a8a5a', [[1450, 30], [1640, 30], [1630, 158], [1460, 158]]).a(1); for (let i = 0; i < 40; i++) p.a(.2).r('#1a4a2a', 1450 + i * 5, 30, 1, 128).a(1);
      B.sign(p, 1300, 196, 104, 32, '#f0c030', '#1a1a1a', ['BAUSTELLE', 'BOCK AUF ARBEIT GMBH'], { size: 9, w: 'bold' }); barrier(p, 1588, 290); barrier(p, 1742, 290);
      for (const q of L.pits) pit(p, q, r, { edge: '#e8d8b0' });
      B.house(p, 1890, 250, { col: '#7a98a8', trim: '#dce4e4', shut: '#34506a', door: 2, balc: 1, fl: .4 }, r);
      B.house(p, 2144, 240, { col: '#e0d0a8', trim: '#fff4d8', shop: { name: 'KEBAP KUTTER', bg: '#d83a2a', fg: '#ffffff', awn: '#2a8a4a', lit: 1, deco: (q, x, y, w) => { q.r('#8a5a3a', x + 30, y - 44, 14, 40).r('#c87a44', x + 28, y - 40, 18, 30).r('#e8a060', x + 30, y - 38, 4, 26); q.r('#d8d8d8', x + 36, y - 50, 2, 50); for (let i = 0; i < 5; i++) q.r(['#d83a2a', '#5ab04a', '#f0e8d0'][i % 3], x + 90 + i * 20, y - 6, 16, 6); } } }, r);
      B.fence(p, 2388, 288, 60, 46, '#a8b0a0'); B.tree(p, 2418, 288, 1.2, r);
      B.house(p, 2452, 220, { col: '#a88498', trim: '#e0d0d8', shut: '#5a3a54', door: 0, balc: 2 }, r);
      B.house(p, 2676, 230, { col: '#c89858', brick: 1, trim: '#e8d8b0', shop: { name: 'APOTHEKE WADENWICKEL', bg: '#e8f0e8', fg: '#c8202a', lit: 1, size: 13, deco: (q, x, y, w) => { for (let i = 0; i < 9; i++) q.box(['#e84a4a', '#4a8ae8', '#4ac88a'][i % 3], x + 8 + i * w / 9, y - 10 - (i % 3) * 5, 12, 10 + (i % 3) * 5); } } }, r);
      // Bosskampf: Haltestelle und Platz
      B.house(p, 2912, 620, { col: '#8a9a6a', trim: '#e0e4c8', shut: '#4a5a34', door: 4, balc: 1, fl: .5 }, r); lawn(2920, 170); lawn(3340, 150);
      p.box('#c8c0b0', 3130, 190, 46, 98).ell('#a8a090', 3153, 190, 27, 6); p.r('#e8d0a0', 3133, 200, 20, 34).r('#d85a4a', 3155, 198, 18, 26).r('#4a8ac8', 3136, 240, 18, 30).r('#f0e0a0', 3156, 230, 17, 40); p.text('BOXEN', 3164, 210, 7, '#fff', { w: 'bold' }).text('HEUTE', 3143, 214, 7, '#803020', { w: 'bold' });
      for (const x of [300, 860, 1420, 2000, 2560, 3100]) { B.lamp(p, x, 290, 168, true); lights.push({ x: x + 21, y: 126, r: 60, c: 0xffe2a0, i: .22 }); }
      lights.push({ x: 805, y: 250, r: 110, c: 0xffb860, i: .3 }, { x: 2264, y: 250, r: 110, c: 0xffa860, i: .3 }, { x: 2790, y: 250, r: 110, c: 0xc8ffd0, i: .22 });
    }
  };

  // ================= LEVEL 2: Hinterhof =================
  T.hinterhof = {
    tint: [196, 206, 214], amb: .82, weather: 'drizzle', haze: ['#3a5058', .16],
    sky(p) { p.grad(0, 0, p.w, H, ['#3a4a5a', '#5a6e78', '#8a9a90', '#b8a888']); const r = OM.seeded(5); for (let i = 0; i < 12; i++) cloud(p, r() * p.w, 14 + r() * 90, 1 + r(), '#6a7a84', '#4a5866'); },
    far(p) { const r = OM.seeded(9); tower(p, 500, 170, '#54646e', { lit: 1 }); skyline(p, 200, ['#54626c', '#46525e', '#3c4652'], r, { h: 66, lit: .12, step: 30 }); },
    mid(p) { const r = OM.seeded(13); for (let x = 0; x < p.w; x += 150) { const c = OM.pick(['#5a5458', '#4e5660', '#5e5650']); p.r(c, x, 40, 146, 300); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const l = r() < .28; p.r(l ? '#e8b860' : '#343e4a', x + 14 + i * 34, 58 + j * 54, 17, 27).r('#7a7670', x + 12 + i * 34, 86 + j * 54, 21, 2); } p.r('#3a3e44', x + 70, 40, 3, 300); } p.a(.2).r('#54707a', 0, 0, p.w, H).a(1); },
    back(p, L, lights) {
      const r = OM.seeded(21), len = L.len, base = 286;
      B.bricks(p, '#6a5450', 0, 0, len, base, r); for (let x = 0; x < len; x += 330 + r() * 60) { const w = 150 + r() * 120, c = OM.pick(['#7a7068', '#60686a', '#75604e']); p.r(c, x, 0, w, base).spec([mix(c, INK, .2), mix(c, '#ffffff', .1)], x, 0, w, base, 200, r, 7, 1); p.r(mix(c, INK, .4), x + w, 0, 4, base); }
      for (let x = 40; x < len; x += 118) { if (r() < .75) B.window(p, x, 64 + r() * 6, 30, 44, { wall: '#6a5450', frame: '#c8bca8', lit: r() < .4, glass: ['#5a7484', '#3c5262', '#26343e'] }, r); if (r() < .4) p.box('#8a929a', x + 48, 90, 30, 22).ell('#4a525a', x + 60, 101, 8, 8).ell('#6a727a', x + 60, 101, 3, 3); if (r() < .35) p.box('#7a8890', x + 88, 0, 6, base, { l: .3 }); }
      // Garagentore
      for (let x = 120, i = 0; x < len - 180; x += 236, i++) { const c = ['#4a7a8a', '#9a5a3a', '#6a7a4a', '#8a7a5a', '#705a7a'][i % 5], w = 150; p.r('#2a2428', x - 6, 158, w + 12, 128).box(mix(c, INK, .1), x, 164, w, 122); for (let y = 170; y < 284; y += 14) p.r(mix(c, INK, .35), x + 2, y, w - 4, 2).r(mix(c, '#ffffff', .14), x + 2, y + 2, w - 4, 1); p.box('#c8c8c0', x + w / 2 - 6, 238, 12, 4); p.spec([mix(c, INK, .3), '#8a5a34'], x, 250, w, 34, 60, r, 4, 2); p.box('#d8d0b8', x + 6, 148, 18, 12, { out: 1 }).text(String(i + 7), x + 15, 154.5, 9, '#2a2a2a', { w: 'bold' }); }
      B.graffiti(p, 'MATZE WAR HIER', 200, 222, 26, '#ff7a3a'); B.graffiti(p, 'OBERSCHENKEL 4EVER', 920, 218, 23, '#4ae0c8', .04); B.graffiti(p, 'AUA!', 1385, 226, 38, '#ffe04a', -.12); B.graffiti(p, 'KNIE ISCH HIE', 1870, 220, 25, '#e85ab0'); B.graffiti(p, '0711', 2335, 230, 40, '#7ad84a', .06); B.graffiti(p, 'LOW KICK CREW', 2800, 222, 25, '#5aa8ff', -.04); B.graffiti(p, 'TONIS REVIER', 3560, 214, 34, '#ff4a4a');
      for (let x = 260; x < len; x += 620) { p.line('#c8c8b8', x, 122, x + 100, 130).line('#c8c8b8', x + 100, 130, x + 210, 120); for (const [d, c, w, h] of [[20, '#e8e4d8', 20, 24], [52, '#c84a4a', 16, 18], [82, '#4a7ac8', 22, 28], [124, '#e8d06a', 14, 20], [156, '#d8d8e0', 26, 22]]) p.box(c, x + d, 127, w, h); }
      p.grad(0, 284, len, 76, ['#4a4a4c', '#66645f', '#5a5856', '#44424a']); for (let y = 290; y < 360; y += 9) for (let x = (y % 2) * 9; x < len; x += 20) p.r('#3e3c42', x + r() * 2, y, 18, 1).r('#3e3c42', x, y, 1, 9);
      p.spec(['#7a786f', '#38363c'], 0, 288, len, 70, len * .8, r); for (let i = 0; i < len / 170; i++) { const x = i * 170 + r() * 80, w = 26 + r() * 34; p.a(.75).ell('#6e8790', x, 316 + r() * 22, w, 5).a(.6).ell('#a8c0c4', x - 6, 314 + r() * 20, w * .5, 2).a(1); }
      for (const q of L.pits) pit(p, q, r, { edge: '#8a8478' });
      for (let x = 330; x < len; x += 470) { p.box('#3a3e44', x - 8, 136, 16, 6).box('#5a6068', x - 5, 142, 10, 7).r('#fff0b0', x - 4, 149, 8, 3); lights.push({ x, y: 156, r: 120, c: 0xffd080, i: .42, cone: 1, f: r() < .4 }); }
      for (const h of L.hazards) p.box('#2a2c32', h.x - 18, 294, 36, 9).r('#6a7078', h.x - 14, 296, 3, 5).r('#6a7078', h.x - 7, 296, 3, 5).r('#6a7078', h.x, 296, 3, 5).r('#6a7078', h.x + 7, 296, 3, 5);
    }
  };

  // ================= LEVEL 3: Kickbox-Studio =================
  T.studio = {
    tint: [255, 240, 224], amb: .9, weather: 'dust', haze: ['#4a2a24', .08],
    sky(p) { p.grad(0, 0, p.w, H, ['#2a2430', '#3a2e38']); }, far(p) { }, mid(p) { },
    back(p, L, lights) {
      const r = OM.seeded(31), len = L.len;
      B.bricks(p, '#8a5648', 0, 0, len, 286, r); p.r('#e0d6c4', 0, 176, len, 110).spec(['#cfc4b0', '#eae2d2'], 0, 176, len, 110, len, r, 8, 1).r('#b03030', 0, 170, len, 8).r('#d85a4a', 0, 170, len, 2).r('#7a6a5a', 0, 274, len, 12);
      p.r('#3a343c', 0, 0, len, 18); for (let x = 0; x < len; x += 160) p.box('#4a4450', x, 0, 12, 286, { l: .15 }).r('#2c2830', x - 60, 18, 120, 5); for (let x = 30; x < len; x += 90) p.r('#5a5460', x, 18, 60, 3);
      const mirror = (x, w) => { p.box('#a88a5a', x - 4, 100, w + 8, 172, { out: 1 }); p.grad(x, 104, w, 164, ['#a8c0c8', '#7e9aa8', '#5a7484']); p.a(.4); for (let i = 0; i < w; i += 90) p.poly('#ffffff', [[x + i + 10, 268], [x + i + 60, 104], [x + i + 76, 104], [x + i + 26, 268]].map(q => [Math.min(x + w, q[0]), q[1]])); p.a(1); for (let i = 90; i < w; i += 90) p.r('#8a7450', x + i, 104, 2, 164); };
      const rack = (x) => { p.box('#3a3e48', x, 226, 104, 5).box('#3a3e48', x, 256, 104, 5).r('#2c303a', x + 4, 222, 4, 64).r('#2c303a', x + 96, 222, 4, 64); for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { const y = 220 + j * 30, X = x + 8 + i * 19; p.r('#8a8e98', X + 3, y, 9, 2).box('#2a2a32', X, y - 5, 5, 11).box('#2a2a32', X + 10, y - 5, 5, 11).r(['#d84a3a', '#e8c040', '#4a8ad8'][i % 3], X + 1, y - 1, 3, 3).r(['#d84a3a', '#e8c040', '#4a8ad8'][i % 3], X + 11, y - 1, 3, 3); } };
      const poster = (x, y, w, h, bg, fg, ln) => { p.a(.3).r(INK, x + 3, y + 3, w, h).a(1); B.sign(p, x, y, w, h, bg, fg, ln, { f: OM.COMIC, size: Math.min(20, h / ln.length - 1) }); };
      for (let x = 190, i = 0; x < len - 260; x += 520, i++) { mirror(x, i % 2 ? 180 : 268); rack(x + 330); }
      const ps = [['#c8302a', '#ffe8c0', ['LOW KICK', 'HIGH LIFE']], ['#1e2a4a', '#ffd040', ['SCHMERZ IST NUR', 'MUSKELKATER,', 'DER ES EILIG HAT']], ['#e8c030', '#2a1a1a', ['PROBETRAINING', '1 SCHENKEL GRATIS']], ['#2a5a3a', '#e8ffd0', ['Ü45-KURS', 'MI 18 UHR', 'MIT WÄRMFLASCHE']], ['#e8e0d0', '#c8202a', ['SEHNEN-SIGGI', 'SEIT 1979']], ['#5a2a5a', '#ffd8f0', ['WER SITZT,', 'VERLIERT']], ['#1a1a22', '#ff5a3a', ['BITTE HANDTUCH', 'UNTERLEGEN!']]];
      for (let x = 60, i = 0; x < len - 100; x += 262, i++) if (((x - 190) % 520 + 520) % 520 > 268) poster(x, 116, 92, 46, ...ps[i % ps.length]);
      for (let x = 96, i = 0; x < len; x += 262, i++) { p.r('#2a2024', x - 4, 32, 98, 56); p.grad(x, 36, 90, 48, ['#ffe8b8', '#ffd080', '#e8a858']); for (let k = 0; k <= 90; k += 30) p.r('#3a3034', x + k - 1, 36, 2, 48); p.r('#3a3034', x, 58, 90, 2); lights.push({ x: x + 45, y: 64, r: 120, c: 0xffd890, i: .28, shaft: 1 }); }
      p.grad(0, 284, len, 76, ['#7a4a30', '#a06a42', '#8a5836', '#6a4028']); for (let y = 292, k = 0; y < 360; y += 8 + k, k += 1.4) { p.r('#5a3622', 0, y, len, 1); for (let x = (k * 37) % 90; x < len; x += 90) p.r('#5a3622', x, y, 1, 9 + k); } p.a(.22).spec(['#ffe0b0'], 0, 288, len, 70, len * .4, r, 16, 1).a(1);
      for (let x = 340; x < len; x += 760) { p.poly('#3a5ab0', [[x, 290], [x + 230, 290], [x + 216, 326], [x - 20, 326]]).poly('#5074cc', [[x + 4, 291], [x + 226, 291], [x + 222, 296], [x, 296]]); p.r('#2c4488', x - 20, 326, 236, 4); }
      for (const h of L.hazards) if (h.k === 'belt') { p.box('#2a2c34', h.x - 10, 292, h.w + 20, 24, { out: 1 }).box('#5a606c', h.x - 12, 314, h.w + 24, 6).box('#c83a34', h.x + (h.v < 0 ? h.w - 6 : -10), 232, 8, 62).box('#3a3e48', h.x + (h.v < 0 ? h.w - 22 : -10), 222, 30, 14).r('#6affa0', h.x + (h.v < 0 ? h.w - 18 : -6), 226, 20, 6); }
      B.sign(p, 3180, 40, 420, 40, '#1a1a22', '#ffd040', ['MEISTERKLASSE: TRAINER SIGGI SEHNE'], { f: OM.COMIC, size: 24, rim: 1 });
      for (let x = 160; x < len; x += 320) { p.r('#1c1a20', x - 1, 0, 2, 40).poly('#2c2a34', [[x - 14, 50], [x - 6, 38], [x + 6, 38], [x + 14, 50]]).r('#fff4d0', x - 11, 50, 22, 3); lights.push({ x, y: 54, r: 130, c: 0xffe8c0, i: .34, cone: 1 }); }
    }
  };

  // ================= LEVEL 4: Nacht =================
  T.nacht = {
    tint: [150, 164, 214], amb: .62, weather: 'rain', haze: ['#141a3a', .2], wet: 1,
    sky(p) { const r = OM.seeded(6); p.grad(0, 0, p.w, H, ['#080a1e', '#101638', '#1e2850', '#343a68']); for (let i = 0; i < 90; i++) p.r(r() < .2 ? '#ffffff' : '#7a88c0', r() * p.w, r() * 150, 1, 1); p.a(.25).ell('#c8d0ff', 600, 74, 40, 40).a(1).ell('#e8ecff', 600, 74, 24, 24).ell('#c8cce8', 592, 68, 5, 4).ell('#c8cce8', 608, 80, 6, 5).ell('#d4d8f0', 606, 64, 3, 3); for (let i = 0; i < 9; i++) cloud(p, r() * p.w, 20 + r() * 110, 1.2 + r(), '#28305a', '#161c40'); },
    far(p) { const r = OM.seeded(10); tower(p, 260, 190, '#20284e', { lit: 1 }); tower(p, 260 + p.w / 2, 190, '#20284e', { lit: 1 }); skyline(p, 220, ['#1e264a', '#1a2040', '#161a36'], r, { h: 80, lit: .22, step: 26 }); },
    mid(p) { const r = OM.seeded(14); for (let x = 0; x < p.w; x += 122) { const h = 170 + r() * 110; p.r('#1c2242', x, 320 - h, 116, h).r('#2c3460', x, 320 - h, 116, 3); for (let y = 336 - h; y < 300; y += 30) for (let i = 0; i < 4; i++) { const l = r() < .3; p.r(l ? OM.pick(['#ffcc66', '#ff9a4a', '#8ad0ff']) : '#12162e', x + 12 + i * 26, y, 13, 17); } } },
    back(p, L, lights) {
      const r = OM.seeded(41), len = L.len, cols = ['#4a527c', '#5a4a6a', '#3e5870', '#64566a', '#46506a']; street(p, len, [], r, { walk: '#565e7e', curb: '#6e7694', road: '#2a2e48', mark: '#a8b0d0' });
      const neon = (s, x, y, size, col, hex) => { const c = p.c; c.font = `${size}px ${OM.COMIC}`; const w = c.measureText(s).width; p.box('#141228', x - w / 2 - 9, y - size * .7, w + 18, size * 1.4, { out: 1 }); c.textAlign = 'center'; c.textBaseline = 'middle'; p.a(.35); c.fillStyle = col; for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) c.fillText(s, x + a, y + b); p.a(1); c.fillText(s, x, y); c.fillStyle = '#ffffff'; p.a(.75); c.fillText(s, x, y - .5); p.a(1); lights.push({ x, y, r: 100, c: hex, i: .55, f: r() < .5 }); };
      let x = -10, i = 0; const signs = [['SPÄTI', 24, '#ff5ab0', 0xff5ab0], ['RHEUMA-LOUNGE', 17, '#5ad8ff', 0x5ad8ff], ['24H WÄRMEPFLASTER', 15, '#ff7a3a', 0xff7a3a], ['BAR ZUR SEHNE', 18, '#8aff6a', 0x8aff6a], ['EINLAGEN OTTO', 18, '#ffd84a', 0xffd84a], ['KARAOKE KNIE', 18, '#c87aff', 0xc87aff], ['FRANZBRANNTWEIN', 16, '#5affc8', 0x5affc8], ['ORTHOPÄDIE', 20, '#ff5a5a', 0xff5a5a]];
      while (x < len) { const w = 210 + r() * 70, shop = i % 2 === 0; B.house(p, x, w, { col: cols[i % 5], brick: i % 3 === 0, trim: mix(cols[i % 5], '#c8d0ff', .25), frame: '#8a92b4', lit: .38, glass: ['#3a4a74', '#26325a', '#161e3c'], door: shop ? undefined : 1, doorCol: '#2c2440', shut: i % 4 === 1 ? '#2a3458' : 0, fl: .1, shop: shop ? { name: '', bg: '#1c1a34', fg: '#fff', lit: i % 4 === 0, deco: (q, X, Y, W) => { for (let k = 0; k < 8; k++) q.box(['#7a4a6a', '#4a6a9a', '#6a8a5a'][k % 3], X + 6 + k * W / 8, Y - 14 - (k % 3) * 6, 11, 14 + (k % 3) * 6); } } : 0 }, r); if (shop) { const s = signs[(i / 2) % signs.length]; neon(s[0], x + w / 2, 177, s[1], s[2], s[3]); } x += w + (i % 3 === 2 ? 34 : 4); if (i % 3 === 2) { p.r('#0c0e20', x - 34, 0, 34, 286); } i++; }
      for (const q of L.pits) { pit(p, q, r, { edge: '#8a90b0' }); barrier(p, q[0] - 54, 290); }
      for (let k = 0; k < len / 120; k++) { const X = k * 120 + r() * 60; p.a(.5).ell('#4a5a94', X, 312 + r() * 36, 26 + r() * 30, 3).a(.35).ell('#a8b8f0', X + 5, 311 + r() * 36, 14, 1).a(1); }
      for (const h of L.hazards) if (h.k === 'steam') p.ell('#14162a', h.x, 303, 18, 5).ell('#4a5070', h.x, 302, 15, 4).r('#14162a', h.x - 9, 300, 3, 4).r('#14162a', h.x - 1, 300, 3, 4).r('#14162a', h.x + 7, 300, 3, 4);
      for (let k = 180; k < len; k += 430) { B.lamp(p, k, 290, 176, true); lights.push({ x: k + 21, y: 120, r: 170, c: 0xffd890, i: .6, cone: 1, f: r() < .25 }); }
      p.box('#e8f0f0', 3760, 190, 92, 60, { out: 1 }).r('#d82a3a', 3796, 200, 20, 40).r('#d82a3a', 3786, 210, 40, 20); neon('PRAXIS DR. ARTHROSE', 3930, 160, 20, '#6aff8a', 0x6aff8a);
    }
  };

  // ================= LEVEL 5: Dächer / Finale =================
  T.finale = {
    tint: [255, 196, 178], amb: .84, weather: 'embers', haze: ['#5a1420', .1],
    sky(p) { const r = OM.seeded(7); p.grad(0, 0, p.w, H, ['#1a0a24', '#4a1030', '#a02a30', '#e8602a', '#ffb050']); p.a(.3).ell('#ffb070', 470, 150, 92, 92).a(1).ell('#ff8a50', 470, 150, 70, 70).ell('#ffa868', 462, 144, 58, 58).ell('#ff8a50', 440, 130, 12, 10).ell('#ff8a50', 486, 170, 15, 12).ell('#ff9458', 480, 120, 7, 6); for (let i = 0; i < 12; i++) cloud(p, r() * p.w, 20 + r() * 190, 1.2 + r() * 1.2, '#7a2434', '#3a1028'); },
    far(p) { const r = OM.seeded(11); tower(p, 420, 250, '#3a1028', { lit: 1 }); tower(p, 420 + p.w / 2, 250, '#3a1028', { lit: 1 }); skyline(p, 290, ['#4a1830', '#381228', '#2a0e22'], r, { h: 60, lit: .25, step: 24 }); },
    mid(p) { const r = OM.seeded(15); for (let x = 0; x < p.w; x += 140) { const y = 226 + r() * 40, w = 100 + r() * 30; p.r('#2e1626', x, y, w, 200).r('#6a2a34', x, y, w, 3); if (r() < .6) p.r('#2e1626', x + 20, y - 26, 14, 26).r('#2e1626', x + 17, y - 30, 20, 5); if (r() < .5) { p.r('#2e1626', x + 70, y - 60, 2, 60); for (let k = 0; k < 4; k++) p.r('#2e1626', x + 60 + k, y - 56 + k * 8, 22 - k * 2, 1); } if (r() < .4) { p.r('#2e1626', x + 44, y - 34, 30, 24).r('#2e1626', x + 48, y - 10, 3, 10).r('#2e1626', x + 68, y - 10, 3, 10); } } },
    back(p, L, lights) {
      const r = OM.seeded(51), len = L.len, seg = []; let a = 0; for (const q of L.pits) { seg.push([a, q[0]]); a = q[1]; } seg.push([a, len]);
      seg.forEach(([x0, x1], i) => {
        const w = x1 - x0, last = i === seg.length - 1, wall = last ? '#5aa658' : ['#7a4a3c', '#6a5a54', '#80584a', '#5c5258'][i % 4];
        B.bricks(p, mix(wall, '#5a1428', .3), x0, 322, w, 38, r); p.grad(x0, 284, w, 40, last ? ['#5a5448', '#7a7058', '#6a604c'] : ['#5a4a4c', '#75605c', '#64504e']); p.spec(['#927a70', '#4a3a40', '#a88a78'], x0, 286, w, 34, w * .8, r); p.box('#b09a8c', x0 - 3, 318, w + 6, 7).r('#6a4a4c', x0, 325, w, 2);
        p.box(mix(wall, '#5a1428', .15), x0 + 4, 258, w - 8, 28).box('#a89488', x0, 254, w, 6); for (let x = x0 + 30; x < x1 - 20; x += 64) p.r(mix(wall, INK, .4), x, 264, 30, 14);
        for (let x = x0 + 50; x < x1 - 70 && !last; x += 170 + r() * 90) { const k = r(); if (k < .35) { p.box('#7a4438', x, 206, 26, 50); B.bricks(p, '#7a4438', x + 1, 207, 24, 48, r); p.box('#a88a7a', x - 4, 200, 34, 7).r('#1a1020', x + 5, 196, 6, 5).r('#1a1020', x + 15, 196, 6, 5); } else if (k < .65) { p.r('#3a3038', x + 14, 170, 3, 86); for (let z = 0; z < 5; z++) p.r('#5a4a54', x - 4 + z * 2, 176 + z * 9, 38 - z * 4, 2); } else { p.box('#8a7a74', x, 218, 46, 34).ell('#4a3a40', x + 23, 235, 13, 13).ell('#6a5a5c', x + 23, 235, 4, 4); p.line('#6a5a5c', x + 13, 226, x + 33, 244, 2); } }
      });
      for (const q of L.pits) p.grad(q[0], 284, q[1] - q[0], 76, ['#2a0e1c', '#1a0814', '#0a0408']);
      // Arena auf dem grünen Haus
      p.r('#2a1a20', 3070, 60, 5, 226).r('#2a1a20', 3690, 60, 5, 226); p.poly('#8a1420', [[3150, 74], [3610, 74], [3604, 132], [3156, 132]]).poly('#b02030', [[3150, 74], [3610, 74], [3608, 88], [3152, 88]]).line('#2a1a20', 3075, 66, 3150, 76, 2).line('#2a1a20', 3610, 76, 3690, 66, 2); p.text('DER QUADFATHER', 3380, 104, 34, '#ffd050', { f: OM.COMIC, sh: '#3a0810' }).text('LUDWIGSBURGER STR. 11 – DACHTERRASSE', 3380, 125, 9, '#ffe8c8', { w: 'bold' });
      for (const x of [3110, 3250, 3510, 3650]) { p.box('#3a3038', x - 9, 226, 18, 32, { out: 1 }).box('#5a4a50', x - 12, 220, 24, 8, { out: 1 }); lights.push({ x, y: 212, r: 120, c: 0xff8a30, i: .6, f: 1, fire: 1 }); }
      for (let x = 240; x < 3000; x += 430) { p.r('#2a1a24', x, 190, 3, 66).box('#3a2a34', x - 5, 184, 13, 8).r('#ffd080', x - 3, 190, 9, 3); lights.push({ x: x + 1, y: 192, r: 110, c: 0xffa050, i: .45 }); }
    }
  };

  /** Vordergrund-Silhouetten, die schneller vorbeiziehen. */
  OM.paintFront = function (p, theme) {
    const r = OM.seeded(77), c = { strasse: '#2a2430', hinterhof: '#161a20', studio: '#1a1218', nacht: '#070818', finale: '#14060e' }[theme];
    for (let x = 90; x < p.w; x += 520 + r() * 260) { const k = r();
      if (theme === 'studio') { p.r(c, x, 0, 3, 40).ell(c, x + 1, 60, 17, 22).r(c, x - 16, 58, 35, 60).ell(c, x + 1, 118, 17, 10); }
      else if (theme === 'finale') { p.r(c, x, 250, 5, 110); for (let i = 0; i < 4; i++) p.r(c, x - 16 + i * 3, 256 + i * 12, 37 - i * 6, 3); }
      else if (k < .5) { p.r(c, x, 0, 9, 360); } else { for (let i = 0; i < 26; i++) p.ell(c, x + r() * 120, 356 - r() * 22, 8 + r() * 14, 8 + r() * 9); } }
  };
})(globalThis.OM);
