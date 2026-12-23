/* Arcade-Musik: kleine Partituren, die zu Schleifen gerendert werden.
 * Ein Takt = 16 Schritte. Töne wie "e2", "_" hält, "." Pause. Schlagzeug: k s h o c t */
(function (OM) {
  const Y = OM.Synth, SR = OM.SR, { sin, PI, tanh, exp, pow, floor, min } = Math, TAU = PI * 2;
  const N = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const hz = n => { const m = /^([a-g])(#|b)?(\d)$/.exec(n); return 440 * pow(2, (N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
  const bars = s => s.trim().split(/\s+/);
  const rep = (s, n) => Array(n).fill(s.trim()).join(' ');
  const D = { rock: 'k.h.s.h.k.k.s.h.', drive: 'k.h.s.hkk.h.s.h.', gallop: 'k.kks.kkk.kks.kk', half: 'k.h.h.h.s.h.h.k.', funk: 'k.hks.hk.kh.s.hh', fill: 'k.h.s.h.s.sst.tt', punk: 'k.s.k.s.k.s.k.sk', four: 'k.o.k.o.k.o.kso.', boom: 'k.....k.s.......', dbl: 'kkkkskkkkkkkskks' };
  // Bausteine der Riffs (je 1 Takt, 16 Töne)
  const T = OM.TRACKS = {
    menu: { bpm: 116, parts: [
      { g: 'e2 _ . e2 . e2 g2 _ a2 _ . a2 . g2 e2 . e2 _ . e2 . e2 g2 _ bb2 _ a2 _ g2 _ d2 .', b: 'e1 _ . e1 . e1 g1 _ a1 _ . a1 . g1 e1 . e1 _ . e1 . e1 g1 _ bb1 _ a1 _ g1 _ d1 .', d: [D.funk, D.funk], l: rep('.', 32), n: 2 },
      { g: 'e2 _ . e2 . e2 g2 _ a2 _ . a2 . g2 e2 . e2 _ . e2 . e2 g2 _ bb2 _ a2 _ g2 _ d2 .', b: 'e1 _ . e1 . e1 g1 _ a1 _ . a1 . g1 e1 . e1 _ . e1 . e1 g1 _ bb1 _ a1 _ g1 _ d1 .', d: [D.funk, D.fill], l: 'e5 _ _ . d5 _ b4 _ a4 _ b4 _ g4 _ . . e4 _ g4 _ a4 _ bb4 a4 g4 _ a4 _ b4 _ _ _', n: 2 },
      { g: 'c3 _ _ . c3 _ . c3 d3 _ _ . d3 _ . d3 e3 _ _ . e3 _ . d3 b2 _ _ . b2 _ d3 _', b: 'c2 . c2 c2 . c2 . c2 d2 . d2 d2 . d2 . d2 e2 . e2 e2 . e2 . d2 b1 . b1 b1 . b1 d2 .', d: [D.rock, D.fill], l: 'g5 _ _ _ e5 _ _ _ f#5 _ _ _ d5 _ _ _ g5 _ f#5 _ e5 _ d5 _ b4 _ _ _ _ _ . .', n: 2 }] },
    level1: { bpm: 138, parts: [
      { g: 'a2 . a2 a2 . c3 . d3 . d3 . c3 . a2 g2 . a2 . a2 a2 . c3 . e3 _ d3 _ c3 _ a2 g2 .', b: 'a1 . a1 a1 . c2 . d2 . d2 . c2 . a1 g1 . a1 . a1 a1 . c2 . e2 . d2 . c2 . a1 g1 .', d: [D.rock, D.drive], l: rep('.', 32), n: 2 },
      { g: 'a2 . a2 a2 . c3 . d3 . d3 . c3 . a2 g2 . a2 . a2 a2 . c3 . e3 _ d3 _ c3 _ a2 g2 .', b: 'a1 . a1 a1 . c2 . d2 . d2 . c2 . a1 g1 . a1 . a1 a1 . c2 . e2 . d2 . c2 . a1 g1 .', d: [D.rock, D.drive], l: 'a4 _ c5 _ d5 _ e5 _ _ _ d5 c5 d5 _ . . a4 _ c5 _ e5 _ g5 _ e5 _ d5 _ c5 _ a4 _', n: 2 },
      { g: 'f2 _ f2 . f2 . f2 _ g2 _ g2 . g2 . g2 _ a2 _ a2 . a2 . a2 _ c3 _ . c3 b2 _ g2 .', b: 'f1 . f1 f1 . f1 f1 . g1 . g1 g1 . g1 g1 . a1 . a1 a1 . a1 a1 . c2 . c2 c2 b1 . g1 .', d: [D.punk, D.fill], l: 'c5 _ a4 _ f5 _ e5 _ d5 _ b4 _ g5 _ f5 _ e5 _ _ _ c5 _ e5 _ g5 _ _ _ e5 _ d5 _', n: 2 },
      { g: 'd3 . d3 . d3 c3 d3 . f3 . d3 . c3 . a2 . d3 . d3 . d3 c3 d3 . g3 _ f3 _ e3 _ c3 _', b: 'd2 . d2 . d2 c2 d2 . f2 . d2 . c2 . a1 . d2 . d2 . d2 c2 d2 . g2 . f2 . e2 . c2 .', d: [D.drive, D.fill], l: 'a5 _ f5 _ d5 _ f5 a5 _ _ g5 _ f5 _ e5 _ d5 _ f5 _ a5 _ c6 _ b5 _ a5 _ g5 _ e5 _', n: 2 }] },
    level2: { bpm: 104, parts: [
      { g: 'd2 _ . d2 . . f2 _ . . d2 . ab2 g2 f2 . d2 _ . d2 . . f2 _ . c2 _ . c2 _ c#2 _', b: 'd1 _ . d1 . d1 f1 _ . . d1 . ab1 g1 f1 . d1 _ . d1 . d1 f1 _ . c1 _ . c1 _ c#1 _', d: ['k..kh.s.hk.hs..h', 'k..kh.s.hkkhs.th'], l: rep('.', 32), n: 2 },
      { g: 'd2 _ . d2 . . f2 _ . . d2 . ab2 g2 f2 . d2 _ . d2 . . f2 _ . c2 _ . c2 _ c#2 _', b: 'd1 _ . d1 . d1 f1 _ . . d1 . ab1 g1 f1 . d1 _ . d1 . d1 f1 _ . c1 _ . c1 _ c#1 _', d: ['k..kh.s.hk.hs..h', 'k..kh.s.hkkhs.th'], l: 'd5 _ _ f5 _ _ d5 _ ab4 _ g4 _ f4 _ d4 _ . . f4 _ g4 _ ab4 g4 _ _ c5 _ _ _ c#5 _', n: 2 },
      { g: 'bb2 _ _ _ bb2 . bb2 . a2 _ _ _ a2 . a2 . g2 _ _ _ g2 . g2 . a2 _ _ . a2 _ c#3 _', b: 'bb1 . bb1 . . bb1 . bb1 a1 . a1 . . a1 . a1 g1 . g1 . . g1 . g1 a1 . a1 . a1 . c#2 .', d: [D.half, D.fill], l: 'f5 _ _ _ d5 _ bb4 _ e5 _ _ _ c#5 _ a4 _ d5 _ _ _ bb4 _ g4 _ a4 _ _ _ c#5 _ e5 _', n: 2 }] },
    level3: { bpm: 128, parts: [
      { g: 'g2 g2 . g2 . g2 bb2 . c3 . bb2 . g2 . f2 . g2 g2 . g2 . g2 bb2 . d3 _ c3 _ bb2 . f2 .', b: 'g1 . g2 . g1 . g2 . g1 . g2 . g1 . f1 . g1 . g2 . g1 . g2 . d2 . c2 . bb1 . f1 .', d: [D.four, D.four], l: rep('.', 32), n: 2 },
      { g: 'g2 g2 . g2 . g2 bb2 . c3 . bb2 . g2 . f2 . g2 g2 . g2 . g2 bb2 . d3 _ c3 _ bb2 . f2 .', b: 'g1 . g2 . g1 . g2 . g1 . g2 . g1 . f1 . g1 . g2 . g1 . g2 . d2 . c2 . bb1 . f1 .', d: [D.four, D.fill], l: 'g5 . g5 f5 . d5 . f5 _ _ g5 _ . . bb5 _ _ a5 _ f5 _ d5 _ c5 d5 _ _ _ . . . .', n: 2 },
      { g: 'eb3 _ _ . eb3 . eb3 . f3 _ _ . f3 . f3 . g3 _ _ . g3 . f3 . d3 _ _ . d3 _ f3 _', b: 'eb1 . eb2 . eb1 . eb2 . f1 . f2 . f1 . f2 . g1 . g2 . g1 . f1 . d1 . d2 . d1 . f1 .', d: [D.drive, D.fill], l: 'bb5 _ g5 _ eb5 _ g5 _ a5 _ f5 _ c5 _ f5 _ d6 _ _ bb5 _ _ g5 _ a5 _ _ f#5 _ _ d5 _', n: 2 }] },
    level4: { bpm: 96, parts: [
      { g: 'c2 _ _ _ . . c2 . eb2 _ _ _ . . d2 _ c2 _ _ _ . . c2 . gb2 _ f2 _ eb2 _ b1 _', b: 'c1 _ _ . c1 . . c1 eb1 _ _ . eb1 . d1 _ c1 _ _ . c1 . . c1 gb1 _ f1 _ eb1 _ b1 _', d: ['k...h...s...h.k.', 'k..kh...s..th.tt'], l: 'c5 . g4 . eb5 . g4 . c5 . g4 . d5 . g4 . c5 . g4 . eb5 . g4 . gb5 . f5 . eb5 . b4 .', n: 2 },
      { g: 'ab2 _ _ _ ab2 _ . . g2 _ _ _ g2 _ . . f2 _ _ _ f2 _ . . g2 _ _ _ b2 _ d3 _', b: 'ab1 _ . ab1 . . ab1 . g1 _ . g1 . . g1 . f1 _ . f1 . . f1 . g1 _ . g1 b1 _ d2 _', d: [D.half, D.fill], l: 'eb5 _ _ _ _ _ c5 _ d5 _ _ _ _ _ b4 _ c5 _ _ _ ab4 _ f4 _ g4 _ _ b4 _ _ d5 _', n: 2 },
      { g: 'c2 . c2 c2 . c2 c2 . eb2 . eb2 eb2 . d2 . . c2 . c2 c2 . c2 c2 . gb2 . f2 . eb2 . b1 .', b: 'c1 . c1 c1 . c1 c1 . eb1 . eb1 eb1 . d1 . . c1 . c1 c1 . c1 c1 . gb1 . f1 . eb1 . b1 .', d: [D.rock, D.fill], l: 'g5 _ _ f5 _ eb5 _ _ c5 _ _ d5 _ b4 _ _ c5 _ eb5 _ g5 _ c6 _ b5 _ _ ab5 _ _ g5 _', n: 2 }] },
    level5: { bpm: 150, parts: [
      { g: 'e2 . e2 e2 . e2 e2 . f2 . e2 e2 . d2 e2 . e2 . e2 e2 . e2 e2 . g2 _ f#2 _ f2 _ d2 .', b: 'e1 . e1 e1 . e1 e1 . f1 . e1 e1 . d1 e1 . e1 . e1 e1 . e1 e1 . g1 . f#1 . f1 . d1 .', d: [D.gallop, D.gallop], l: rep('.', 32), n: 2 },
      { g: 'e2 . e2 e2 . e2 e2 . f2 . e2 e2 . d2 e2 . e2 . e2 e2 . e2 e2 . g2 _ f#2 _ f2 _ d2 .', b: 'e1 . e1 e1 . e1 e1 . f1 . e1 e1 . d1 e1 . e1 . e1 e1 . e1 e1 . g1 . f#1 . f1 . d1 .', d: [D.gallop, D.fill], l: 'e5 _ g5 _ b5 _ _ _ c6 _ b5 _ a5 _ g5 _ e5 _ g5 _ a5 _ b5 _ g5 _ f#5 _ f5 _ d5 _', n: 2 },
      { g: 'c3 . c3 c3 . c3 c3 . d3 . d3 d3 . d3 d3 . b2 . b2 b2 . b2 b2 . e3 _ _ d#3 _ _ b2 _', b: 'c2 . c2 c2 . c2 c2 . d2 . d2 d2 . d2 d2 . b1 . b1 b1 . b1 b1 . e2 . e1 . d#1 . b1 .', d: [D.drive, D.fill], l: 'g5 _ _ _ e5 _ c5 _ a5 _ _ _ f#5 _ d5 _ b5 _ _ a5 _ _ g5 _ f#5 _ _ _ d#5 _ b4 _', n: 2 }] },
    boss: { bpm: 158, parts: [
      { g: 'e2 e2 . e2 bb2 . e2 e2 . e2 a2 . g2 . f2 . e2 e2 . e2 bb2 . e2 e2 . b2 _ bb2 _ a2 g2 .', b: 'e1 e1 . e1 bb1 . e1 e1 . e1 a1 . g1 . f1 . e1 e1 . e1 bb1 . e1 e1 . b1 . bb1 . a1 g1 .', d: [D.dbl, D.gallop], l: rep('.', 32), n: 2 },
      { g: 'e2 e2 . e2 bb2 . e2 e2 . e2 a2 . g2 . f2 . e2 e2 . e2 bb2 . e2 e2 . b2 _ bb2 _ a2 g2 .', b: 'e1 e1 . e1 bb1 . e1 e1 . e1 a1 . g1 . f1 . e1 e1 . e1 bb1 . e1 e1 . b1 . bb1 . a1 g1 .', d: [D.dbl, D.fill], l: 'e5 g5 bb5 g5 e5 g5 bb5 g5 a5 _ g5 _ f5 _ e5 _ e5 g5 bb5 g5 e5 g5 b5 _ _ _ bb5 _ a5 _ g5 _', n: 2 },
      { g: 'c3 _ _ c3 _ _ c3 _ b2 _ _ b2 _ _ b2 _ a2 _ _ a2 _ _ a2 _ bb2 _ _ bb2 _ _ b2 _', b: 'c2 . c2 c2 . c2 c2 . b1 . b1 b1 . b1 b1 . a1 . a1 a1 . a1 a1 . bb1 . bb1 bb1 . bb1 b1 .', d: [D.rock, D.fill], l: 'e5 _ _ g5 _ _ c6 _ b5 _ _ f#5 _ _ d5 _ c5 _ _ e5 _ _ a5 _ bb5 _ _ d6 _ _ b5 _', n: 2 }] },
    quad: { bpm: 168, parts: [
      { g: 'd2 d2 d2 . d2 d2 eb2 . d2 d2 d2 . ab2 _ g2 . d2 d2 d2 . d2 d2 eb2 . f2 . eb2 . c#2 _ _ .', b: 'd1 d1 d1 . d1 d1 eb1 . d1 d1 d1 . ab1 _ g1 . d1 d1 d1 . d1 d1 eb1 . f1 . eb1 . c#1 _ _ .', d: [D.dbl, D.dbl], l: 'd5 . . . eb5 . . . d5 . . . ab5 . g5 . d5 . . . eb5 . . . f5 . eb5 . c#5 _ _ .', n: 2 },
      { g: 'bb2 _ _ bb2 . bb2 bb2 . c3 _ _ c3 . c3 c3 . d3 _ _ d3 . d3 c3 . a2 _ _ a2 . a2 c#3 .', b: 'bb1 . bb1 bb1 . bb1 bb1 . c2 . c2 c2 . c2 c2 . d2 . d2 d2 . d2 c2 . a1 . a1 a1 . a1 c#2 .', d: [D.gallop, D.fill], l: 'd6 _ _ bb5 _ _ f5 _ e5 _ _ g5 _ _ c6 _ a5 _ _ f5 _ _ d5 _ e5 _ _ g5 _ _ c#6 _', n: 2 },
      { g: 'd2 . . d2 . . d2 . f2 . . f2 . . f2 . g2 . . g2 . . ab2 . a2 _ _ _ c#3 _ _ _', b: 'd1 . . d1 . . d1 . f1 . . f1 . . f1 . g1 . . g1 . . ab1 . a1 _ _ _ c#2 _ _ _', d: [D.boom, D.fill], l: 'f5 e5 d5 e5 f5 e5 d5 e5 a5 g5 f5 g5 a5 g5 f5 g5 bb5 a5 g5 a5 bb5 a5 b5 a5 c#6 _ _ _ e6 _ _ _', n: 2 }] },
    win: { bpm: 140, once: 1, parts: [{ g: 'c3 _ . c3 c3 . c3 _ f3 _ . f3 g3 _ . g3 c3 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _', b: 'c2 _ . c2 c2 . c2 _ f1 _ . f1 g1 _ . g1 c2 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _', d: ['k.ksk.ksk.ksk.tt', 'c...............'], l: 'g4 _ . g4 c5 . e5 _ a5 _ . a5 b5 _ . d6 c6 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _', n: 1 }] },
    lose: { bpm: 84, once: 1, parts: [{ g: 'a2 _ _ _ g2 _ _ _ f2 _ _ _ e2 _ _ _ a1 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _', b: 'a1 _ _ _ g1 _ _ _ f1 _ _ _ e1 _ _ _ a1 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _', d: ['k...s...k...s.tt', 'c...............'], l: 'e5 _ d5 _ c5 _ b4 _ a4 _ g#4 _ b4 _ _ _ a4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _', n: 1 }] }
  };

  /** Rendert ein Stück schrittweise (Generator), damit die Ladeanzeige weiterläuft. */
  OM.renderTrack = function* (id) {
    const tr = T[id], st = 60 / tr.bpm / 4, seq = { g: [], b: [], l: [], d: '' };
    for (const p of tr.parts) for (let i = 0; i < p.n; i++) { for (const k of ['g', 'b', 'l']) { const a = bars(p[k]); if (a.length !== 32) throw new Error(`${id}.${k}: ${a.length} Schritte`); seq[k].push(...a); } seq.d += p.d.join(''); }
    const steps = seq.d.length, len = floor(steps * st * SR) + (tr.once ? SR : 0), L = new Float32Array(len), R = new Float32Array(len);
    const notes = a => { const o = []; for (let i = 0; i < a.length; i++) if (a[i] !== '.' && a[i] !== '_') { let n = 1; while (a[i + n] === '_') n++; o.push([i, n, hz(a[i])]); } return o; };
    // Gitarren: Powerchords, links und rechts leicht verstimmt, gemeinsam verzerrt
    const gn = notes(seq.g);
    for (const [out, det] of [[L, .9965], [R, 1.0035]]) {
      const bus = new Float32Array(len);
      for (const [i, n, f] of gn) { const s = floor(i * st * SR), d = floor((n * st - .012) * SR), pm = n === 1; const inc = [f * det, f * 1.4983 * det, f * 2 * det * 1.001].map(x => x / SR), ph = [.1, .4, .7]; for (let k = 0; k < d && s + k < len; k++) { let v = 0; for (let j = 0; j < 3; j++) { ph[j] += inc[j]; v += (1 - 2 * (ph[j] % 1)) * (j === 2 ? .6 : 1); } bus[s + k] += v * min(1, k / 60) * min(1, (d - k) / 200) * (pm ? exp(-k / SR * 9) * 1.1 : exp(-k / SR * 1.1)); } }
      let a = 0, b = 0, c = 0, h = 0; const g = 1 - exp(-TAU * 3300 / SR), hh = 1 - exp(-TAU * 110 / SR); for (let i = 0; i < len; i++) { let v = tanh(bus[i] * 3.4) + .15 * tanh(bus[i] * 14); h += (v - h) * hh; v -= h; a += (v - a) * g; b += (a - b) * g; c += (b - c) * g; out[i] += c * .3; }
      yield;
    }
    // Bass
    { let lp = 0; const bb = new Float32Array(len); for (const [i, n, f0] of notes(seq.b)) { const f = f0 < 50 ? f0 * 2 : f0, s = floor(i * st * SR), d = floor((n * st - .008) * SR); let p = 0; for (let k = 0; k < d && s + k < len; k++) { p += f / SR; const x = p % 1; bb[s + k] += ((1 - 2 * x) * .55 + sin(TAU * p) * .7) * min(1, k / 50) * min(1, (d - k) / 200) * exp(-k / SR * 2.4); } } for (let i = 0; i < len; i++) { lp += (tanh(bb[i] * 1.7) - lp) * .14; L[i] += lp * .4; R[i] += lp * .4; } }
    yield;
    // Leadstimme mit Vibrato und Echo
    { const lb = new Float32Array(len); for (const [i, n, f] of notes(seq.l)) { const s = floor(i * st * SR), d = floor((n * st - .01) * SR); let p = 0, q = 0; for (let k = 0; k < d && s + k < len; k++) { const t = k / SR, v = 1 + .006 * sin(TAU * 5.6 * t) * min(1, t * 5); p += f * v / SR; q += f * v * 1.004 / SR; lb[s + k] += ((p % 1 < .25 + .1 * sin(t * 3) ? 1 : -1) * .5 + (1 - 2 * (q % 1)) * .5) * min(1, k / 90) * min(1, (d - k) / 300) * exp(-t * 1.5); } } const e = floor(st * 3 * SR); let lp = 0; for (let i = 0; i < len; i++) { lp += (lb[i] - lp) * .5; lb[i] = lp; } for (let i = 0; i < len; i++) { const w = lb[(i - e + len) % len], w2 = lb[(i - 2 * e + 2 * len) % len]; if (tr.once && i < e) { L[i] += lb[i] * .15; R[i] += lb[i] * .15; continue; } L[i] += lb[i] * .15 + w * .065 + w2 * .02; R[i] += lb[i] * .15 + w * .03 + w2 * .045; } }
    yield;
    // Schlagzeug
    const K = Y.drive(Y.mix(.26, [Y.tone(.25, 170, 42, { k: 5, curve: .45 }), 0, 1.3], [Y.noise(.012, 9000, 4000, { k: 2 }), 0, .7]), 1.7, .85), S = Y.drive(Y.mix(.22, [Y.noise(.2, 9000, 3500, { k: 6, hp: 700 }), 0, 1.1], [Y.tone(.12, 240, 150, { k: 6 }), 0, .9]), 1.8, .7), Hh = Y.noise(.05, 15000, 12000, { k: 5, hp: 6500, g: 2.4 }), O = Y.noise(.18, 15000, 11000, { k: 4, hp: 6000, g: 2.2 }), C = Y.noise(1.3, 14000, 7000, { k: 4.5, hp: 3500, g: 2 }), To = Y.tone(.22, 190, 80, { k: 5 });
    const hit = (b, i, gl, gr) => { const s = floor(i * st * SR); for (let k = 0; k < b.length; k++) { const j = s + k; if (j >= len && tr.once) break; L[j % len] += b[k] * gl; R[j % len] += b[k] * gr; } };
    for (let i = 0; i < steps; i++) { const c = seq.d[i]; if (c === 'k') hit(K, i, .5, .5); else if (c === 's') hit(S, i, .4, .4); else if (c === 'h') hit(Hh, i, .1, .16); else if (c === 'o') hit(O, i, .16, .1); else if (c === 'c') hit(C, i, .24, .24); else if (c === 't') hit(To, i, .5, .35); if (i % 4 === 0 && c !== 'h' && !tr.once) hit(Hh, i, .08, .12); if (i % 64 === 0 && !tr.once) { hit(C, i, .18, .15); } }
    let m = 0; for (let i = 0; i < len; i++) { L[i] = tanh(L[i] * 1.25); R[i] = tanh(R[i] * 1.25); m = Math.max(m, Math.abs(L[i]), Math.abs(R[i])); }
    return { L, R, loop: !tr.once };
  };
})(globalThis.OM);
