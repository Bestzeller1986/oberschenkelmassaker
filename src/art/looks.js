/* Aussehen aller Figuren: Körperbau, Kleidung und Köpfe. */
(function (OM) {
  const r = OM.ramp;
  const SK = { warm: r('#d99a6c'), pale: r('#e2b08c'), dark: r('#8a5a3c'), tan: r('#c4845a'), grey: r('#a9a79a') };
  const WHITE = r('#e6e2da', .8), BLACK = r('#35313f'), RED = r('#c8283c'), GOLD = r('#e0a92e'), INK = r('#2a2030');
  const HAIR = { brown: r('#5b4030'), grey: r('#8d8a8c'), black: r('#2c2630'), blond: r('#d9b25a'), ginger: r('#b8562a'), ash: r('#7d6650'), side: r('#8f8074') };
  OM.RAMPS = { WHITE, BLACK, RED, GOLD, INK, SK, HAIR };

  /* ---------- Gesichtsteile, in Kopfkoordinaten (u = vorne, v = unten) ---------- */
  function face(h, o = {}) {
    const f = h.face, I = INK, W = WHITE, y = o.eyeY === undefined ? -1 : o.eyeY, br = o.brow || INK;
    const eye = (u, open) => {
      if (open <= 0) { h.c(I, u - 1.3, y + .5, u + 1.3, y + .3, .55, .55, { tone: 0 }); return; }
      h.e(W, u, y, 1.75, 1.75 * open, { tone: 4 }); h.e(I, u + .75, y + .2, .95, 1.25 * open, { tone: 0 });
    };
    if (f === 'ko') { for (const u of [1.6, 6]) { h.c(I, u - 1.3, y - 1.3, u + 1.3, y + 1.3, .5, .5, { tone: 0 }); h.c(I, u + 1.3, y - 1.3, u - 1.3, y + 1.3, .5, .5, { tone: 0 }); } }
    else if (f === 'hurt') { h.c(I, .2, y - 1, 2.8, y + .4, .6, .6, { tone: 0 }); h.c(I, 2.8, y + .4, .4, y + 1.4, .5, .5, { tone: 0 }); eye(6, 1.2); }
    else { const op = f === 'tired' ? .45 : f === 'blink' || f === 'smile' || f === 'laugh' ? 0 : f === 'shout' ? 1.15 : .85; eye(1.6, op); eye(6, op); }
    if (!o.noBrow) {
      const a = f === 'grim' || f === 'shout' ? .9 : f === 'tired' || f === 'hurt' ? -1 : -.2, w = o.browW || 1;
      h.c(br, -.6, y - 2.6 - a, 3, y - 2.4 + a * .6, w, w * .8, { tone: 1 }); h.c(br, 4.8, y - 2.4 + a * .6, 7.6, y - 2.6 - a, w * .8, w, { tone: 1 });
    }
    const my = o.mouthY || 5.6;
    if (f === 'laugh') { h.poly(I, [[.8, my - 2.2], [8, my - 2.4], [7, my + 2], [4.4, my + 3.4], [2, my + 2]], { tone: 0 }); h.poly(W, [[1.6, my - 1.7], [7.3, my - 1.9], [6.8, my - .5], [2.1, my - .4]], { tone: 4 }); h.e(RED, 4.4, my + 1.8, 1.7, .9, { tone: 2 }); }
    else if (f === 'shout') { h.e(I, 4.4, my, 2.7, 2.2, { tone: 0 }); h.c(W, 2.6, my - 1.4, 6.2, my - 1.4, .7, .7, { tone: 4 }); h.e(RED, 4.2, my + 1.2, 1.4, .8, { tone: 2 }); }
    else if (f === 'hurt' || f === 'ko') { h.e(I, 4.4, my, 1.9, 1.7, { tone: 0 }); if (f === 'ko') h.e(RED, 5.2, my + 1.4, 1.2, 1.5, { tone: 3 }); }
    else if (f === 'smile') { h.c(I, 2, my - .8, 4.4, my + .8, .6, .6, { tone: 0 }); h.c(I, 4.4, my + .8, 6.6, my - 1, .6, .6, { tone: 0 }); h.c(W, 3.2, my - .3, 5.6, my - .3, .6, .6, { tone: 4 }); }
    else if (f === 'grin') { h.poly(I, [[1.2, my - 2], [7.7, my - 2.1], [6.6, my + 1.1], [4.4, my + 1.9], [2.4, my + 1]], { tone: 0 }); h.poly(W, [[2, my - 1.4], [7, my - 1.5], [6.2, my + .3], [4.4, my + .7], [2.8, my + .3]], { tone: 4 }); }
    else if (f === 'tired') { h.e(I, 4.2, my, 1.6, 1.1, { tone: 0 }); }
    else { h.c(I, 2.2, my + .5, 6.2, my, .55, .55, { tone: 0 }); }
    if (!o.noNose) { h.c(h.skin, 5, y + .4, 6.2, y + 3.4, 1.1, 1.7, { bias: .1 }); h.c(h.skin, 4.6, y + 4.6, 7, y + 4.4, .5, .5, { tone: 1 }); }
  }
  function skull(h, o = {}) {
    h.e(h.skin, 0, -1.5, 8.6, 9);
    h.c(h.skin, 1.5, 3, 3.2, 5.4, 6, o.jaw || 4.6, {});
    if (o.stubble) h.e(o.stubble, 2.8, 5.6, 5.4, 4, { half: (u, v) => v > -.35, bias: -.1 });
    h.e(h.skin, -3.2, 1.2, 2, 2.9, { bias: .06 }); h.e(h.skin, -3, 1.4, .9, 1.5, { tone: 1 });
  }

  /* ---------- Matze ---------- */
  function matzeHead(kind) {
    return h => {
      const f = h.p.f && h.p.f !== 'grim' ? (h.p.f === 'smile' ? 'grin' : h.p.f) : h.p.f || 'grin';
      skull(h, { jaw: 5.4 });
      // Haare: graubraun, Seiten kurz, oben nach hinten und hoch gestylt
      const hair = HAIR.ash, side = HAIR.side;
      h.new(true);
      if (kind === 'action') { h.e(hair, -5.5, 4, 4, 7.5, { r: 14 }); h.e(hair, -7, 9, 3, 4, { r: 30 }); }
      h.e(side, -5.6, -1.6, 3.2, 5.2, {}); h.c(side, -4.2, 1.6, -2.8, 3.8, 1.1, .7, {});
      h.poly(hair, [[-8.8, -5], [-8.4, -8.6], [-4.6, -10.8], [.6, -12.2], [4.6, -13], [7.4, -12.4], [8.4, -10.4], [7.6, -7.6], [6.6, -6]], { a: 3.4, b: 2 });
      for (const [u, v, x, y, t] of [[6.2, -8.6, 3.6, -11.6, 4], [3, -8, -.6, -10.6, 1], [-1, -7.8, -4.8, -9.4, 4], [-4, -7, -7.4, -8.4, 1]]) h.c(hair, u, v, x, y, .55, .3, { tone: t });
      h.new(true);
      if (kind === 'santa') {
        h.e(WHITE, -.2, -5.4, 9.6, 2.7, { r: 4 }); h.poly(RED, [[-9, -6.5], [8.4, -7], [2, -17], [-8, -15], [-14, -6], [-15.5, -7]], { a: 4, b: 1 }); h.e(WHITE, -15, -4.5, 2.6, 2.6, {});
        h.e(WHITE, 3, 7.5, 6, 5.5, {}); h.e(WHITE, .5, 9.5, 4, 5, {});
      } else if (kind === 'robe') {
        h.e(WHITE, -.6, -8.2, 9.4, 4.4, { r: -6 }); h.e(WHITE, 2, -10.6, 5.6, 3.6, { r: 10 }); h.c(WHITE, -8, -6, 8, -7, .5, .5, { tone: 1 });
      } else {
        const band = kind === 'track' ? r('#e8e4dc', .8) : RED, w = h.p.wave || 0;
        h.c(band, -8.8, -4.4, -14, -1 + w * 2.4, 1.5, 1.2, {}); h.c(band, -8.8, -4.2, -12.5, 2.6 + w * 2, 1.4, 1, { bias: -.1 });
        h.c(band, -8.2, -4.4, 7.7, -5.4, 1.9, 1.8, {}); h.c(band, -8.2, -5.4, 7, -6.4, .5, .5, { tone: 4 });
        h.e(band, -8.6, -4.2, 2, 2.1, {});
      }
      h.new(true);
      h.face = f; face(h, { brow: HAIR.ash, browW: 1, mouthY: 5.7 });
      h.c(h.skin, 5.4, 1, 6.8, 2.4, 1.1, 1.6, { bias: .12 });
      if (f === 'grin') { h.c(h.skin, .2, 4.2, 1, 6.6, .4, .4, { tone: 1 }); h.c(h.skin, .2, 1.4, -.8, 1.8, .4, .4, { tone: 1 }); }
      if (kind === 'action') {
        
        h.poly(BLACK, [[-1, -3], [8.6, -3.4], [8, .8], [5, 1], [4.2, -.8], [3.2, 1.2], [-.2, 1]], { tone: 0 }); h.c(WHITE, .4, -2, 2, -1.6, .5, .5, { tone: 4 }); h.c(WHITE, 5.6, -2.2, 6.8, -2, .5, .5, { tone: 4 }); h.c(BLACK, -1, -2.4, -4, -1, .5, .5, { tone: 0 });
      }
    };
  }
  // Übertriebene Oberschenkel sind Matzes Markenzeichen
  const MB = { thigh: 21, shin: 20, torso: 25, rTh: [10.6, 7.6], rSh: [6.2, 4], rUa: [5.6, 4.6], rFa: [4.8, 3.8], chest: 12, waist: 9.6, belly: 6.5, shW: 8.5, fist: 5.6, head: 1.24, neck: 2 };
  const BLUE = r('#2f62c8');
  const stripes = c => ({ line, at, b }) => { };
  const coat = (ramp, len, trim) => o => {   // Mantelschoß über den Oberschenkeln
    const { R, T, at, j, b, mix } = o, k1 = mix(j.nh, j.nk, len), k2 = mix(j.fh, j.fk, len);
    const lo = k1[0] < k2[0] ? k1 : k2, hi = k1[0] < k2[0] ? k2 : k1, w = b.rTh[0] + 2;
    const pts = [at(-b.waist - 1, 7), at(b.waist + .5, 7), [hi[0] + w * .8, hi[1] + 1], [(lo[0] + hi[0]) / 2 + 2, Math.max(lo[1], hi[1]) - 2], [lo[0] - w * .8, lo[1] + 2]];
    R.group(); R.poly(ramp, pts.map(T), { a: 3.6, b: 1 });
    if (trim) for (const [a, c] of [[pts[2], pts[3]], [pts[3], pts[4]]]) { const A = T(a), C = T(c); R.capsule(trim, A[0], A[1], C[0], C[1], 1.6 * o.s, 1.6 * o.s, {}); }
  };

  OM.LOOKS = {
    matze: { skin: SK.warm, build: MB, headFn: matzeHead('classic'), top: { type: 'bare' }, hairy: HAIR.ash,
      pants: { type: 'shorts', ramp: RED, trim: GOLD, stripe: GOLD, len: .5 }, belt: WHITE, buckle: GOLD, shoe: BLUE, sole: WHITE, shoeTop: .34, lace: WHITE, glove: RED, cuff: WHITE },
    matze_track: { skin: SK.warm, build: MB, headFn: matzeHead('track'), top: { type: 'jacket', ramp: r('#2454a8'), sleeve: 1, armStripe: WHITE,
      paint: ({ line, b }) => { line(WHITE, 4, 0, 4.5, b.torso - 2, 3); line(WHITE, -8, b.torso - 9, 10, b.torso - 9, 4); line(WHITE, -8, b.torso - 11, 10, b.torso - 11, 4); } },
      pants: { type: 'long', ramp: r('#2454a8'), stripe: WHITE, wide: 1 }, shoe: WHITE, sole: RED, glove: RED, cuff: WHITE },
    matze_robe: { skin: SK.warm, build: MB, headFn: matzeHead('robe'), hairy: HAIR.ash, top: { type: 'robe', ramp: r('#7fb4c9'), sleeve: 1,
      paint: ({ R, T, at, b, s }) => { const V = [at(0, b.torso), at(9, b.torso - 1), at(5, 7)].map(T); R.poly(SK.warm, V, { a: 3, b: 2, inside: true }); for (const q of [[at(-1, b.torso), at(5, 7)], [at(10, b.torso - 1), at(5, 7)]]) { const A = T(q[0]), C = T(q[1]); R.capsule(WHITE, A[0], A[1], C[0], C[1], 1.6 * s, 1.5 * s, {}); } } },
      pants: { type: 'shorts', ramp: r('#7fb4c9'), len: .5 }, belt: WHITE, skirt: coat(r('#7fb4c9'), .78, WHITE), shoe: r('#c98a9a'), sole: WHITE, glove: RED, cuff: WHITE },
    matze_action: { skin: SK.tan, build: MB, headFn: matzeHead('action'), top: { type: 'tank', ramp: r('#3b3a45') },
      pants: { type: 'long', ramp: r('#5d6b3a'), wide: 1.1 }, belt: BLACK, buckle: GOLD, shoe: BLACK, sole: r('#6a5a4a'), shoeTop: .4, glove: BLACK, cuff: GOLD, wrist: RED },
    matze_santa: { skin: SK.warm, build: Object.assign({}, MB, { belly: 8.5 }), headFn: matzeHead('santa'), top: { type: 'coat', ramp: RED, sleeve: 1, paint: ({ R, T, at, b, s }) => { const A = T(at(4, 0)), C = T(at(4, b.torso - 2)); R.capsule(WHITE, A[0], A[1], C[0], C[1], 2 * s, 2 * s, {}); } },
      pants: { type: 'shorts', ramp: RED, trim: WHITE, len: .5 }, belt: BLACK, buckle: GOLD, shoe: BLACK, sole: WHITE, shoeTop: .45, glove: r('#2f8a4a'), cuff: WHITE }
  };

  /* ---------- Gegner ---------- */
  const cap = (rp, o = {}) => h => { h.new(true); h.e(rp, -.8, -6, 9, 5.4, { r: -4 }); h.c(rp, 4, -4.4, 13, -3.4, 1.5, 1, { bias: -.05 }); if (o.logo) h.e(o.logo, 4.6, -7.4, 2, 1.7, { tone: 4 }); };
  const L = OM.LOOKS;
  L.schlaeger = { skin: SK.pale, build: { belly: 6, chest: 11.5, waist: 9.6, rUa: [5.2, 4.4], fist: 5 }, top: { type: 'hoodie', ramp: r('#6d6f7e'), sleeve: 1, paint: ({ line, b, ell, at }) => { ell(r('#6d6f7e'), at(-4, b.torso + 1), 6.5, 3.4, .3, { bias: -.05 }); line(WHITE, 4, b.torso - 3, 4.4, b.torso - 9, 4); line(WHITE, 7, b.torso - 3, 7, b.torso - 8, 4); line(r('#6d6f7e'), -3, 5, 8, 5, 0); } },
    pants: { type: 'long', ramp: r('#3e5c8e'), patch: r('#6d8cc0') }, shoe: WHITE, sole: BLACK,
    headFn: h => { skull(h, { jaw: 5, stubble: r('#a88a74') }); h.new(true); const c = r('#c2452e'); h.e(c, -.8, -6.4, 9.2, 5.6, { r: -4 }); h.c(c, -8.4, -3.6, 7.8, -4.4, 1.9, 1.9, { bias: .06 }); h.e(c, -2, -12, 2.2, 2, {}); h.new(true); face(h, { browW: 1.4 }); } };
  L.flitzer = { skin: SK.pale, build: { thigh: 22, shin: 23, torso: 21, rTh: [6, 4.6], rSh: [4.2, 3], rUa: [3.7, 3.2], rFa: [3.4, 2.8], chest: 8, waist: 6.6, shW: 6, fist: 3.9, foot: 11 }, top: { type: 'jacket', ramp: r('#b6d334'), sleeve: 1, armStripe: BLACK, paint: ({ line, b }) => { line(BLACK, -7, b.torso - 8, 8, b.torso - 8, 1); line(WHITE, 3, 1, 3.5, b.torso - 1, 4); } },
    pants: { type: 'long', ramp: r('#33333f'), stripe: r('#b6d334') }, shoe: r('#f0672a'), sole: WHITE,
    headFn: h => { skull(h, { jaw: 3.6 }); h.new(true); h.e(HAIR.blond, -5.5, 1, 3, 5, {}); cap(r('#f0672a'), { logo: WHITE })(h); h.new(true); face(h, { browW: .8 }); h.e(r('#e08a6a'), 1, 2.8, .7, .7, { tone: 2 }); h.e(r('#e08a6a'), 3, 3.4, .6, .6, { tone: 2 }); } };
  L.protz = { skin: SK.tan, scale: 1.2, build: { thigh: 18, shin: 18, torso: 29, ua: 15, fa: 14, rTh: [8.4, 6.4], rSh: [5.4, 3.8], rUa: [8.4, 6.6], rFa: [6.8, 4.6], chest: 16.5, waist: 10, shW: 13, fist: 6, head: .92, neck: 1 }, top: { type: 'tank', ramp: r('#e8c530') },
    pants: { type: 'shorts', ramp: r('#4a3a80'), len: .8, stripe: WHITE }, belt: r('#6b4630'), buckle: GOLD, shoe: BLACK, sole: WHITE, shoeTop: .35,
    headFn: h => { skull(h, { jaw: 6.2, stubble: r('#9a6a4c') }); h.new(true); h.e(h.skin, -1, -7, 4, 2, { tone: 4 }); face(h, { browW: 1.8, brow: HAIR.black }); h.c(HAIR.black, 2.4, 9.4, 5, 9.4, 2.2, 1.6, {}); h.e(GOLD, -3, 4, 1.1, 1.1, { tone: 4 }); } };
  L.treter = { skin: SK.pale, build: { thigh: 23, shin: 23, torso: 23, rTh: [7.6, 5.8], rSh: [5, 3.4], chest: 9.6, waist: 7.4, shW: 7 }, top: { type: 'gi', ramp: WHITE, sleeve: .9, paint: ({ line, b, R, T, at }) => { R.poly(SK.pale, [at(1, b.torso), at(8, b.torso - 1), at(5, b.torso - 11)].map(T), { a: 3, b: 2, inside: true }); line(WHITE, 0, b.torso, 5, b.torso - 11, 0); line(WHITE, 9, b.torso - 1, 1, 6, 0); } },
    pants: { type: 'long', ramp: WHITE, wide: 1.6 }, belt: BLACK, shoe: SK.pale,
    front: ({ cap, at }) => { cap(BLACK, at(5, 6), at(9, -4), 1.2, 1.1, {}); cap(BLACK, at(5, 6), at(4, -5), 1.2, 1, {}); },
    headFn: h => { skull(h, { jaw: 4 }); h.new(true); h.e(HAIR.black, -1.6, -6.6, 8.4, 5, { r: -8 }); h.e(HAIR.black, -6, -1.6, 3, 5, {}); h.e(HAIR.black, -8, -9, 3.4, 3, {}); h.c(WHITE, -8, -4, 7.8, -4.8, 1.4, 1.4, {}); h.e(RED, 5, -4.8, 1.3, 1.2, { tone: 3 }); h.new(true); face(h, {}); h.c(HAIR.black, 3.4, 4, 2.4, 7.4, .8, .5, {}); h.c(HAIR.black, 6.4, 4, 7, 7, .7, .5, {}); } };
  L.boxer = { skin: SK.dark, build: { torso: 26, rUa: [6, 5], rFa: [5, 3.8], chest: 12.4, waist: 8, shW: 9, fist: 6.2 }, top: { type: 'bare' }, pants: { type: 'shorts', ramp: r('#1f8a5a'), trim: WHITE, stripe: WHITE, len: .72 }, belt: WHITE, shoe: BLACK, sole: WHITE, shoeTop: .5, lace: WHITE, glove: r('#2a9d68'), cuff: WHITE,
    headFn: h => { skull(h, { jaw: 4.8 }); h.new(true); const g = r('#2a9d68'); h.c(g, -7.4, -4.6, 7.4, -5.6, 3.1, 2.8, {}); h.c(g, -4, -4, -1.4, 5.4, 3.2, 2.7, {}); h.e(g, -6.4, 1, 3, 5, {}); h.e(BLACK, -3, 1, 1.4, 1.6, { tone: 0 }); h.new(true); face(h, { browW: 1.1 }); } };
  L.springer = { skin: SK.tan, build: { thigh: 22, shin: 22, torso: 21, rTh: [7.4, 5.2], rSh: [5, 3.2], rUa: [4.2, 3.6], chest: 9, waist: 7, shW: 6.6, fist: 4.2 }, top: { type: 'tank', ramp: r('#d2532c') }, wrist: BLACK,
    pants: { type: 'long', ramp: r('#54406a'), wide: 1.5 }, belt: r('#d2532c'), shoe: r('#54d0c0'), sole: WHITE,
    headFn: h => { skull(h, { jaw: 3.8 }); h.new(true); for (const [u, v, a] of [[-8, -6, 60], [-5, -10, 25], [0, -11, 5], [4, -10, -20], [-9, -1, 90]]) h.e(HAIR.ginger, u, v, 2.4, 5, { r: a }); h.e(HAIR.ginger, -2, -6.5, 7.4, 4.2, {}); h.new(true); face(h, { browW: .9, brow: HAIR.ginger }); const m = r('#54d0c0'); h.c(m, -1, 5.4, 6.4, 5, 3.4, 2.9, {}); h.c(m, -6, 4.5, 0, 5, 1.4, 3, {}); } };
  L.werfer = { skin: SK.pale, build: { belly: 7.5, chest: 12, waist: 10.4, thigh: 19, shin: 19, rUa: [5.6, 4.6], fist: 5.2 }, top: { type: 'vest', ramp: r('#f07a1c'), sleeve: .35, paint: ({ line, b }) => { for (const v of [6, 7, 12, 13]) line(r('#e8f0b0'), -9, v, 12, v, 4); line(r('#f07a1c'), 5, 0, 5, b.torso, 0); } },
    pants: { type: 'long', ramp: r('#f07a1c'), wide: 1.2 }, shoe: r('#6b4630'), sole: BLACK, shoeTop: .3, hand: r('#4a7a5a'),
    headFn: h => { skull(h, { jaw: 5 }); h.new(true); h.e(HAIR.grey, 3.4, 6.6, 5.4, 4.4, { half: (u, v) => v > -.5 }); h.e(HAIR.grey, -5.4, 2, 2.4, 5, {}); cap(r('#3a7a4a'))(h); h.new(true); face(h, { brow: HAIR.grey, browW: 1.4 }); h.c(HAIR.grey, 2, 4, 7, 3.8, 1.5, 1.3, {}); } };
  L.gang = { skin: SK.pale, build: { torso: 24, chest: 11, waist: 8, rUa: [5.2, 4.3] }, top: { type: 'vest', ramp: BLACK, sleeve: .12, paint: ({ line, b, R, T, at }) => { R.poly(r('#b03a3a'), [at(2, b.torso), at(9, b.torso - 1), at(7, 4), at(4, 4)].map(T), { a: 3, b: 1, inside: true }); for (const v of [5, 9, 13]) line(WHITE, 2.4, v, 2.4, v, 4); } }, wrist: BLACK,
    pants: { type: 'long', ramp: r('#4a5672'), patch: SK.pale }, belt: r('#6b4630'), buckle: WHITE, shoe: BLACK, sole: r('#8a7a5a'), shoeTop: .45,
    weapon: ({ R, cap, wr, el, p }) => { R.group(); const d = Math.atan2(wr[1] - el[1], wr[0] - el[0]) - (p.wp === undefined ? 75 : p.wp) * Math.PI / 180, c = Math.cos(d), s = Math.sin(d), W = r('#b88048'); cap(W, [wr[0] - c * 6, wr[1] - s * 6], [wr[0] + c * 32, wr[1] + s * 32], 1.5, 3.3, {}); cap(WHITE, [wr[0] - c * 5, wr[1] - s * 5], [wr[0] + c * 6, wr[1] + s * 6], 1.7, 1.8, {}); },
    headFn: h => { skull(h, { jaw: 4.4 }); h.new(true); const g = r('#d23a8a'); for (let i = 0; i < 6; i++) h.e(g, 5 - i * 2.6, -11 + Math.abs(i - 1.5) * 1.1, 2, 5.4 - i * .25, { r: -8 - i * 9 }); h.new(true); face(h, { browW: 1.1 }); h.e(GOLD, 7.2, 4.2, .9, .9, { tone: 4 }); h.e(GOLD, -3, 4, .9, 1.2, { tone: 4 }); } };
  L.dodger = { skin: SK.dark, build: { thigh: 22, shin: 22, torso: 22, rTh: [6.6, 5], rSh: [4.4, 3.1], rUa: [4, 3.4], chest: 8.8, waist: 6.8, shW: 6.6, fist: 4.2 }, top: { type: 'shirt', ramp: r('#7a3aa8'), sleeve: .3, paint: ({ line, b }) => { line(GOLD, 2, b.torso - 2, 6, b.torso - 8, 4); line(GOLD, 6, b.torso - 8, 9, b.torso - 3, 4); } }, wrist: GOLD,
    pants: { type: 'long', ramp: r('#d8d2c4'), wide: 1 }, belt: BLACK, buckle: GOLD, shoe: r('#7a3aa8'), sole: WHITE,
    headFn: h => { skull(h, { jaw: 4 }); h.new(true); h.e(HAIR.black, -2, -7, 8.8, 5.6, { r: -6 }); h.e(HAIR.black, 3, -10, 4.6, 2.8, { r: -14 }); h.e(HAIR.black, -7, -1, 3, 5, {}); h.new(true); face(h, {}); h.poly(BLACK, [[-1, -2.8], [8.4, -3], [7.8, 1], [5, 1], [4.2, -.8], [3.2, 1], [0, 1]], { tone: 0 }); h.c(r('#e05ab0'), .6, -1.6, 2.2, -1.2, .6, .6, { tone: 4 }); h.c(r('#e05ab0'), 5.6, -1.8, 7, -1.4, .6, .6, { tone: 4 }); h.c(BLACK, -1, -2, -4, -1, .5, .5, { tone: 0 }); } };

  /* ---------- Micha: dreimal die Woche im Studio, passt nur noch schräg durch die Tür ---------- */
  L.micha = { skin: r('#d6935f'), scale: 1.31, swap: { idle: 'mIdle', walk: 'mWalk', win: 'mWin', taunt: 'mWin' },
    build: { thigh: 21, shin: 21, torso: 29, ua: 14.5, fa: 13.5, rTh: [9, 6.6], rSh: [6, 3.8], rUa: [8.6, 6.4], rFa: [6.6, 4.2], chest: 17, waist: 8.4, shW: 15.5, fist: 5.4, head: 1.04, neck: 2 },
    top: { type: 'bare', paint: ({ line, b, ell, at }) => { const S = r('#d6935f'), x = b.waist * .35;   // Sixpack
      for (let i = 0; i < 3; i++) for (const q of [-1, 1]) ell(S, at(x + q * 2.7, b.torso - 14.4 - i * 4.1), 2.3, 1.7, 0, { tone: 4 });
      line(S, x, b.torso - 12, x, 4, 0); for (const v of [12.4, 16.5, 20.6]) line(S, x - 4.6, b.torso - v, x + 4.8, b.torso - v, 0); line(S, -6.4, b.torso - 13, -4, 7, 1); } },
    pants: { type: 'shorts', ramp: r('#27304e'), trim: GOLD, len: .46 }, belt: GOLD, shoe: WHITE, sole: GOLD, lace: BLACK, wrist: WHITE, bruise: r('#7a4aa8'),
    headFn: h => { const H = r('#ecc45a'), D = r('#c2923c'); skull(h, { jaw: 6 }); h.c(h.skin, 2.4, 7.4, 5.6, 7.2, 2.2, 2, {}); h.new(true); h.e(D, -5.6, -1.4, 3.1, 5.2, {}); h.c(D, -4, 1.6, -2.8, 4.4, 1.1, .7, {});
      h.poly(H, [[-9.4, -3], [-9.6, -8.6], [-6, -12], [-.4, -14], [5.2, -15], [9, -13.6], [10, -10.6], [8.4, -7.6], [6.6, -5.8], [0, -6.4]], { a: 3.6, b: 2 });
      for (const [u, v, x, y, t] of [[7.4, -8.4, 4.4, -13.4, 4], [4.4, -7.8, .6, -12.6, 1], [1, -7.4, -3.4, -11.6, 4], [-2.4, -7, -6.8, -9.6, 1], [-5, -5.4, -8.6, -6.4, 4]]) h.c(t > 2 ? H : D, u, v, x, y, .7, .35, { tone: t > 2 ? 4 : 2 });
      h.new(true); h.face = h.p.f === 'grim' || !h.p.f || h.p.f === 'smile' ? 'grin' : h.p.f; face(h, { brow: D, browW: 1.2, mouthY: 5.8 }); if (h.face === 'grin') h.e(WHITE, 6.6, 4.9, .7, .7, { tone: 4 }); } };

  /* ---------- Geli Fritz: Buchhalterin in Generalsuniform, Kippe im Mund, kämpft mit Lineal und Bleistift ---------- */
  const UNI = r('#5c6440'), WOOD = r('#e6c06a'), STOCK = r('#b08e7c');
  const stick = (o, ramp, back, len, ra, rb, off) => { const { cap, wr, el } = o, a = Math.atan2(wr[1] - el[1], wr[0] - el[0]) - off * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), P = l => [wr[0] + c * l, wr[1] + s * l]; cap(ramp, P(-back), P(len), ra, rb, {}); return P; };
  L.geli = { skin: r('#e4bfa4'), scale: .98, swap: { idle: 'gIdle', walk: 'gWalk', win: 'gWin', taunt: 'gWin' },
    build: { thigh: 20, shin: 21, torso: 24, ua: 13.5, fa: 13.5, rTh: [5, 4], rSh: [3.6, 2.6], rUa: [3.4, 2.9], rFa: [3, 2.5], chest: 7.6, waist: 6.2, shW: 5.8, fist: 3.6, foot: 9, head: 1.12, neck: 3 },
    top: { type: 'shirt', ramp: UNI, sleeve: 1, paint: ({ line, b, R, T, at, ell }) => { const t = b.torso;
      R.poly(WHITE, [at(2, t + 1), at(7.6, t - 1), at(5, t - 8)].map(T), { a: 3, b: 2, inside: true }); ell(INK, at(5, t - 4.4), .9, 2.6, 0, { tone: 1 }); line(UNI, 5, 1, 5, t - 9, 0);
      for (const v of [5, 9, 13]) ell(GOLD, at(6.2, v), .8, .8, 0, { tone: 4 });
      ell(RED, at(6.8, t - 4), .9, 1.5, .5, {}); ell(RED, at(2.8, t - 4), .9, 1.5, -.5, {});                       // rote Kragenspiegel
      for (const [u, v, c] of [[-1.8, 14.6, RED], [.2, 14.6, GOLD], [2.2, 14.6, WHITE], [-1.8, 12.9, GOLD], [.2, 12.9, RED]]) ell(c, at(u, v), .95, .7, 0, { tone: 3 });
      ell(GOLD, at(-.6, 9.6), 1.5, 1.5, 0, { tone: 4 }); ell(RED, at(-.6, 9.6), .6, .6, 0, { tone: 3 }); } }, belt: r('#4a3028'), buckle: GOLD,
    front: ({ ell, j }) => { ell(GOLD, [j.ns[0] - .4, j.ns[1] - 2.6], 4.4, 1.7, Math.atan2(j.sd[1], j.sd[0]), { tone: 3 }); for (const u of [-3, -1, 1, 3]) ell(GOLD, [j.ns[0] - .4 + u, j.ns[1] - .6], .5, 1.2, 0, { tone: 2 }); },
    pants: { type: 'long', ramp: STOCK, wide: .2 }, skirt: o => { coat(UNI, .92)(o); }, shoe: r('#4a3028'), sole: BLACK,
    weapon: o => { o.R.group(); const f = o.p.wp === undefined ? 62 : o.p.wp, P = stick(o, WOOD, 4, 37, 2.2, 2.2, f); for (let i = 6; i < 37; i += 4) { const [x, y] = P(i); o.ell(INK, [x, y], .55, i % 8 === 6 ? 1.5 : .8, 0, { tone: 0 }); } },
    weapon2: o => { o.R.group(); const P = stick(o, r('#f0b429'), 3, 12, 1.2, 1.2, o.p.wq === undefined ? 20 : o.p.wq); o.cap(WHITE, P(12), P(14), 1.1, .7, {}); o.cap(INK, P(14), P(16), .6, .4, { tone: 0 }); o.cap(RED, P(-5), P(-3), 1.2, 1.2, {}); },
    headFn: h => {
      const G = r('#b4b2ba'), GD = r('#8b8894'), w = h.p.wave || 0;
      // Pferdeschwanz hinter dem Kopf
      h.new(true); h.c(G, -8, -5, -13.5, -2 + w, 2.6, 3, {}); h.c(G, -13.5, -2 + w, -15, 7 + w * 1.8, 3, 1.2, {}); h.c(GD, -12.6, -1 + w, -14.4, 5.4 + w * 1.6, .6, .5, { tone: 1 });
      skull(h, { jaw: 3.4 }); h.new(true);
      h.poly(G, [[-9, -1], [-9.4, -6], [-6.4, -10], [-.6, -11.6], [4.8, -10.8], [7.8, -7.6], [7.4, -5.6], [2, -7], [-3, -4.4], [-4.6, .4], [-6.4, 2]], { a: 3.2, b: 2 });
      for (const [u, v, x, y] of [[5.6, -8, -5.6, -5.4], [2.6, -10, -7, -6.8], [-1, -5.8, -7.6, -3.4]]) h.c(GD, u, v, x, y, .4, .4, { tone: 1 });
      h.e(RED, -8.6, -4.9, 1.7, 2.1, {});
      // Generalsmütze: roter Streifen, Goldkordel, Adler ohne Land
      h.new(true); h.poly(UNI, [[-9, -8.4], [-11.4, -13.6], [-6, -16.6], [3, -18.4], [10.6, -16.4], [11.6, -13], [8.8, -8.6]], { a: 4, b: 2.4 }); h.c(RED, -8.6, -8.2, 8.4, -8.6, 1.9, 1.9, {}); h.c(GOLD, -1, -6.7, 9, -7, .7, .7, { tone: 4 });
      h.c(INK, 4, -6, 13.4, -4.2, 1.5, .8, { tone: 1 }); h.e(GOLD, 6.4, -12.6, 1.9, 1.7, {}); h.c(GOLD, 3.4, -13.4, 9.4, -13.6, .6, .6, { tone: 4 }); h.e(RED, 6.4, -12.6, .7, .7, { tone: 3 });
      h.new(true); const f = h.face; h.face = f === 'smile' ? 'grim' : f; face(h, { brow: GD, browW: 1.1, mouthY: 6 });
      if (h.face === 'grim') { h.c(INK, 2, 7.4, 2.8, 6.5, .5, .5, { tone: 0 }); h.c(INK, 6, 6.2, 6.8, 7.2, .5, .5, { tone: 0 }); }
      h.c(h.skin, .2, 3.6, 1.2, 6.4, .4, .4, { tone: 1 }); h.c(h.skin, -.8, 2, -2.2, 2.8, .35, .35, { tone: 1 });
      // Brille: runde, dunkle Fassung auf der Nase
      const rim = (u, v, q) => { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, b = a + Math.PI / 5; h.c(INK, u + Math.cos(a) * q, v + Math.sin(a) * q, u + Math.cos(b) * q, v + Math.sin(b) * q, .45, .45, { tone: 0 }); } };
      rim(1.6, -.6, 2.9); rim(6.9, -.6, 2.5); h.c(INK, -1.3, -1, -4, -.8, .45, .45, { tone: 0 });
      // Die Kippe geht nie aus. Rauch und Glimmen macht die Bühne.
      h.new(true); h.c(r('#c98a4a'), 6.4, 6.2, 8.2, 6.5, .8, .8, {}); h.c(WHITE, 8.2, 6.5, 12.4, 7.2, .8, .8, { tone: 4 }); h.e(RED, 13, 7.3, .95, .95, { tone: 4 }); h.p.kippe = h.L(13.4, 7.3);
    } };

  /* ---------- Bosse ---------- */
  L.baron = { skin: SK.pale, scale: 1.3, build: { torso: 28, ua: 15, fa: 14, rTh: [8.6, 6.6], rSh: [5.6, 4], rUa: [7.4, 6], rFa: [6, 4.4], chest: 15, waist: 12, belly: 9, shW: 11.5, fist: 6.2, head: 1 }, top: { type: 'jacket', ramp: r('#5a2a34'), sleeve: 1, paint: ({ line, b, R, T, at, ell, s }) => { R.poly(WHITE, [at(1, b.torso), at(12, b.torso - 1), at(9, 5), at(5, 5)].map(T), { a: 4, b: 2, inside: true }); for (let i = 0; i < 7; i++) ell(GOLD, at(1 + i * 1.7, b.torso - 3 - Math.sin(i / 6 * Math.PI) * 7), 1.5, 1.4, 0, { tone: i % 2 ? 4 : 3 }); ell(GOLD, at(6.4, b.torso - 12.5), 3, 3, 0, {}); } },
    pants: { type: 'long', ramp: r('#30303c') }, belt: BLACK, buckle: GOLD, shoe: r('#8a4a2a'), sole: BLACK,
    headFn: h => { skull(h, { jaw: 6, stubble: r('#a8846e') }); h.new(true); h.c(h.skin, -4, 7.4, 0, 8, 2.4, 2.6, { bias: -.04 }); h.new(true); const c = r('#5a2a34'); h.e(c, -1, -7, 10, 4.6, { r: -3 }); h.c(c, 1, -4.6, 11.5, -3.8, 1.8, 1.2, {}); h.c(c, -9, -4.6, 7, -5, 1, 1, { tone: 1 }); h.new(true); face(h, { browW: 1.6 }); h.c(r('#7a4a2a'), 6.5, 6.4, 11.5, 5.8, 1.2, 1.3, {}); h.e(RED, 12, 5.7, 1, 1.1, { tone: 4 }); } };
  L.toni = { skin: SK.pale, scale: 1.34, build: { thigh: 17, shin: 17, torso: 29, ua: 15, fa: 14, rTh: [9.6, 7.2], rSh: [6.2, 4.6], rUa: [7.8, 6.4], rFa: [6.4, 5], chest: 15.5, waist: 13.5, belly: 12, shW: 12, fist: 6.6, head: .98, neck: 1 }, top: { type: 'tank', ramp: r('#cfc8b4') },
    pants: { type: 'long', ramp: r('#4a6a48'), wide: 1.5 }, shoe: r('#3a3a34'), sole: BLACK, shoeTop: .5, hand: r('#d0a030'),
    straps: ({ cap, at, b }) => { const c = r('#4a6a48'); cap(c, at(2, 8), at(-2, b.torso + 1), 1.9, 1.9, {}); cap(c, at(9, 8), at(8, b.torso), 1.7, 1.7, {}); },
    headFn: h => { skull(h, { jaw: 6.6, stubble: r('#a08068') }); h.new(true); const g = r('#8a9298'); h.e(g, -.6, -8.6, 11, 3.4, { r: -3 }); h.e(g, -.8, -11, 7.4, 3.2, {}); h.c(g, -2.4, -14, 1.6, -14, 1, 1, {}); h.c(g, -10, -7.6, 9.6, -8.2, 1.1, 1.1, { tone: 1 }); h.new(true); face(h, { browW: 1.9, brow: HAIR.ginger }); h.e(HAIR.ginger, 3, 5, 5.4, 2, { r: -4 }); h.e(HAIR.ginger, 3, 9, 4, 3.4, {}); h.c(INK, 2.6, 6.8, 6, 6.6, .7, .7, { tone: 0 }); } };
  L.siggi = { skin: SK.tan, scale: 1.18, build: { thigh: 23, shin: 23, torso: 26, rTh: [8.6, 6.4], rSh: [5.6, 3.6], rUa: [6.2, 5], rFa: [5.2, 3.8], chest: 12.6, waist: 8, shW: 9.6, fist: 5.8 }, top: { type: 'bare' }, pants: { type: 'shorts', ramp: r('#2a2a34'), trim: r('#e8c530'), stripe: r('#e8c530'), len: .62 }, belt: r('#e8c530'), shoe: r('#e8c530'), sole: BLACK, shoeTop: .3, guard: r('#2a2a34'), glove: r('#e8c530'), cuff: BLACK,
    straps: ({ cap, at, b }) => { cap(WHITE, at(-3, b.torso + 2), at(-5, b.torso - 9), 2.4, 2.8, {}); cap(WHITE, at(7, b.torso + 1), at(8.5, b.torso - 8), 2, 2.4, {}); },
    headFn: h => { skull(h, { jaw: 4.8 }); h.new(true); for (const a of [-6, -3, 0, 3]) h.e(HAIR.grey, a, -9.4, 2, 3, { r: a * 3 }); h.e(HAIR.grey, -2, -6.6, 8.6, 4, { r: -6 }); h.e(HAIR.grey, -6, -1, 3, 5, {}); h.new(true); face(h, { brow: HAIR.grey, browW: 1.2 }); h.c(HAIR.grey, 2, 4, 7, 3.8, 1.3, 1.1, {}); h.c(BLACK, -3, 6, 1, 9.6, .7, .7, { tone: 1 }); h.e(WHITE, 1.4, 10.4, 1.6, 1.4, { tone: 3 }); } };
  L.arthrose = { skin: r('#a8b89a'), scale: 1.22, build: { thigh: 24, shin: 24, torso: 27, ua: 15, fa: 15, rTh: [6, 4.8], rSh: [4.4, 3.2], rUa: [4.2, 3.6], rFa: [3.8, 3], chest: 9.6, waist: 7.6, shW: 8, fist: 4.6 }, top: { type: 'coat', ramp: r('#dfe6e6', .9), sleeve: 1, paint: ({ line, b, R, T, at }) => { R.poly(r('#3a6a6a'), [at(1, b.torso), at(9, b.torso - 1), at(5, b.torso - 13)].map(T), { a: 3, b: 1, inside: true }); line(RED, 5, b.torso - 2, 5, b.torso - 11, 3); line(r('#dfe6e6', .9), 4.6, 0, 5, b.torso - 13, 1); line(RED, -4, b.torso - 11, -4, b.torso - 15, 3); line(RED, -6, b.torso - 13, -2, b.torso - 13, 3); } },
    pants: { type: 'long', ramp: r('#3a4a52') }, shoe: BLACK, sole: BLACK, skirt: coat(r('#dfe6e6', .9), 1.05), hand: r('#6ac0a8'),
    weapon: ({ R, cap, wr, el, p }) => { R.group(); const a = (p.wp === undefined ? 20 : p.wp) * Math.PI / 180 + Math.atan2(wr[1] - el[1], wr[0] - el[0]), c = Math.cos(a), s = Math.sin(a); cap(WHITE, [wr[0] - c * 3, wr[1] - s * 3], [wr[0] + c * 15, wr[1] + s * 15], 3, 3, {}); cap(r('#5ae05a'), [wr[0] + c * 3, wr[1] + s * 3], [wr[0] + c * 13, wr[1] + s * 13], 1.9, 1.9, { tone: 4 }); cap(WHITE, [wr[0] + c * 17, wr[1] + s * 17], [wr[0] + c * 29, wr[1] + s * 29], .8, .5, { tone: 4 }); cap(WHITE, [wr[0] - c * 9, wr[1] - s * 9], [wr[0] - c * 3, wr[1] - s * 3], 1, 1, {}); },
    headFn: h => { h.e(h.skin, 0, -2, 7.8, 9.4); h.c(h.skin, 1.6, 3, 4, 8, 5, 3, {}); h.new(true); for (const [u, v, a] of [[-9, -5, 70], [-9, 0, 95], [-7, -9, 40]]) h.e(WHITE, u, v, 2, 5, { r: a }); h.new(true); face(h, { brow: WHITE, browW: 1.2, mouthY: 6.6 }); h.e(r('#5ae05a'), 1.6, -1, 3, 3, { tone: 4, half: (u, v) => u * u + v * v > .5 }); h.e(r('#5ae05a'), 6.4, -1, 2.8, 3, { tone: 4, half: (u, v) => u * u + v * v > .5 }); h.e(r('#c8d8d8'), .5, -9, 3, 3, {}); h.c(BLACK, -7, -7, 5, -8.4, .8, .8, { tone: 1 }); } };
  const quadB = { thigh: 23, shin: 21, torso: 28, ua: 15, fa: 14, rTh: [14.5, 10], rSh: [8, 5], rUa: [7, 5.6], rFa: [6, 4.4], chest: 15, waist: 10.4, shW: 11, hipW: 5, fist: 6.4, head: 1, foot: 12 };
  const quadHead = h => { skull(h, { jaw: 6 }); h.new(true); h.e(HAIR.black, -2, -6.6, 8.8, 5, { r: -10 }); h.e(HAIR.black, -7, -1.4, 3, 6, {}); h.c(HAIR.grey, -5, -8, 5, -10, .9, .9, {}); h.c(HAIR.grey, -6, -6, 4, -8, .7, .7, {}); h.new(true); face(h, { brow: HAIR.black, browW: 1.7 }); h.c(HAIR.black, 2, 3.9, 7, 3.6, 1.1, .9, {}); h.c(RED, -.4, -5, 1.6, 3.4, .5, .5, { tone: 2 }); };
  L.quad1 = { skin: SK.tan, scale: 1.32, build: quadB, headFn: quadHead, top: { type: 'suit', ramp: r('#38343f'), sleeve: 1, paint: ({ line, b, R, T, at, ell }) => { R.poly(WHITE, [at(1, b.torso), at(10, b.torso - 1), at(6.5, b.torso - 15)].map(T), { a: 4, b: 3, inside: true }); line(RED, 6, b.torso - 2, 6.4, b.torso - 13, 3); line(RED, 7, b.torso - 2, 7, b.torso - 12, 2); ell(RED, at(-5, b.torso - 7), 2.4, 2.2, 0, {}); } },
    pants: { type: 'long', ramp: r('#38343f'), stripe: r('#6a6474') }, belt: BLACK, shoe: r('#2a2630'), sole: WHITE };
  L.quad2 = { skin: SK.tan, scale: 1.32, build: quadB, headFn: quadHead, top: { type: 'bare' }, hairy: HAIR.black, pants: { type: 'shorts', ramp: BLACK, trim: GOLD, stripe: GOLD, len: .42 }, belt: GOLD, buckle: RED, shoe: r('#2a2630'), sole: GOLD, shoeTop: .4, glove: BLACK, cuff: GOLD };
  L.quad3 = { skin: r('#d2603c'), scale: 1.42, build: Object.assign({}, quadB, { rTh: [16.5, 11.5] }), headFn: quadHead, top: { type: 'bare' }, hairy: HAIR.black, pants: { type: 'shorts', ramp: r('#6a1020'), trim: GOLD, stripe: GOLD, len: .42 }, belt: GOLD, buckle: RED, shoe: r('#2a2630'), sole: GOLD, shoeTop: .4, glove: r('#6a1020'), cuff: GOLD };
})(globalThis.OM);
