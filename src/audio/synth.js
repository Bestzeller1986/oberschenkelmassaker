/* Alle Klänge werden beim Start selbst berechnet, es gibt keine Audiodateien.
 * Reines JavaScript auf Float32Array, dadurch auch ohne Browser prüfbar. */
(function (OM) {
  const SR = OM.SR = 32000, { sin, PI, tanh, exp, max, min, floor, pow, abs } = Math, TAU = PI * 2;
  let ns = 1; const rnd = () => { ns = (Math.imul(ns, 1103515245) + 12345) | 0; return (ns >>> 1) / 1073741824 - 1; };
  const Y = OM.Synth = {};
  Y.buf = d => new Float32Array(Math.ceil(d * SR));
  Y.mix = (d, ...ls) => { const o = Y.buf(d); for (const [b, at, g] of ls) { const s = floor((at || 0) * SR), v = g === undefined ? 1 : g; for (let i = 0; i < b.length && i + s < o.length; i++) o[i + s] += b[i] * v; } return o; };
  /** Ton mit gleitender Frequenz. shape: s Sinus, t Dreieck, q Rechteck, w Säge */
  Y.tone = (d, f0, f1, o = {}) => { const b = Y.buf(d), k = o.k || 5, sh = o.s || 's', at = o.at || .002, cv = o.curve || 1; let p = 0; for (let i = 0; i < b.length; i++) { const t = i / SR, q = t / d, f = f0 * pow(f1 / f0, pow(q, cv)) * (1 + (o.vib || 0) * sin(TAU * (o.vr || 6) * t)); p += f / SR; const x = p % 1; let v = sh === 's' ? sin(TAU * x) : sh === 't' ? 1 - 4 * abs(x - .5) : sh === 'q' ? (x < (o.pw || .5) ? 1 : -1) : 1 - 2 * x; b[i] = v * min(1, t / at) * exp(-k * q) * min(1, (d - t) * 200); } return b; };
  Y.noise = (d, lp0, lp1, o = {}) => { const b = Y.buf(d), k = o.k || 6, hp = o.hp || 0; let a = 0, c = 0, h = 0; for (let i = 0; i < b.length; i++) { const q = i / b.length, f = lp0 * pow(lp1 / lp0, q), g = 1 - exp(-TAU * f / SR); a += (rnd() - a) * g; c += (a - c) * g; let v = c; if (hp) { h += (v - h) * (1 - exp(-TAU * hp / SR)); v -= h; } b[i] = v * exp(-k * q) * min(1, i / SR / (o.at || .001)) * min(1, (b.length - i) / 200) * (o.g || 2.2); } return b; };
  Y.drive = (b, g, o = 1) => { for (let i = 0; i < b.length; i++) b[i] = tanh(b[i] * g) * o; return b; };
  Y.crush = (b, n) => { let h = 0; for (let i = 0; i < b.length; i++) { if (i % n === 0) h = b[i]; b[i] = h; } return b; };
  Y.echo = (b, d, t, g) => { const o = Y.buf(b.length / SR + d); o.set(b); const s = floor(t * SR); for (let i = s; i < o.length; i++) o[i] += o[i - s] * g; return o; };
  Y.norm = (b, v = .9) => { let m = 0; for (const x of b) m = max(m, abs(x)); if (m) for (let i = 0; i < b.length; i++) b[i] *= v / m; return b; };

  /* ---------- Stimme: Formantsynthese für Schmerzlaute und Gemurmel ---------- */
  const V = { a: [780, 1220, 2600], o: [460, 820, 2500], u: [320, 720, 2300], e: [440, 1900, 2600], i: [290, 2250, 3000], ä: [640, 1700, 2500], ö: [400, 1500, 2400], m: [260, 900, 2100] };
  Y.voice = (d, seq, pitch, o = {}) => {
    const b = Y.buf(d), z = [0, 0, 0].map(() => [0, 0]), P = pitch, n = seq.length; let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const q = i / b.length, s = q * (n - 1), k = min(n - 1, floor(s)), f = min(1, max(0, (s - k - .25) * 2)), A = V[seq[k]], B = V[seq[min(n - 1, k + 1)]];
      const pp = q * (P.length - 1), pk = floor(pp), hz = (P[pk] + ((P[min(P.length - 1, pk + 1)]) - P[pk]) * (pp - pk)) * (1 + .025 * sin(i / SR * TAU * (o.vr || 7)) + (o.rough || 0) * rnd());
      ph += hz / SR; const x = ph % 1, src = (x < .32 ? sin(x / .32 * PI) : -.18) * 1.1 + rnd() * (o.breath || .12); let v = 0;
      for (let j = 0; j < 3; j++) { const fr = (A[j] + (B[j] - A[j]) * f) * (o.size || 1), r = exp(-PI * [90, 110, 170][j] / SR), y = src * [.05, .035, .02][j] * (fr / 700 + .5) + 2 * r * Math.cos(TAU * fr / SR) * z[j][0] - r * r * z[j][1]; z[j][1] = z[j][0]; z[j][0] = y; v += y; }
      b[i] = v * min(1, q * 18) * min(1, (1 - q) * 7);
    }
    return Y.norm(Y.drive(Y.norm(b, 1), o.drive || 1.4), .85);
  };

  /* ---------- Soundeffekte ---------- */
  OM.SFX = {
    swing: () => Y.norm(Y.noise(.16, 700, 3200, { k: 3, at: .05, hp: 400 }), .4),
    swing2: () => Y.norm(Y.noise(.24, 400, 2600, { k: 3, at: .09, hp: 250 }), .5),
    punch: () => Y.drive(Y.mix(.2, [Y.noise(.06, 6000, 900, { k: 5 }), 0, .9], [Y.tone(.16, 210, 62, { k: 6 }), 0, 1]), 2, .8),
    punch2: () => Y.drive(Y.mix(.26, [Y.noise(.08, 7000, 600, { k: 5 }), 0, 1], [Y.tone(.22, 180, 46, { k: 6 }), 0, 1.2], [Y.noise(.12, 1400, 200, { k: 5 }), .012, .8]), 2.2, .85),
    kick: () => Y.drive(Y.mix(.3, [Y.noise(.05, 9000, 1500, { k: 4, hp: 900 }), 0, 1], [Y.tone(.26, 160, 38, { k: 6 }), 0, 1.3], [Y.noise(.16, 2200, 180, { k: 6 }), .008, 1]), 2.4, .9),
    slap: () => Y.drive(Y.mix(.32, [Y.noise(.035, 12000, 5000, { k: 3, hp: 1400, g: 3 }), 0, 1.3], [Y.noise(.12, 4200, 700, { k: 7, hp: 500 }), .004, 1.2], [Y.tone(.16, 190, 70, { k: 7 }), 0, .7]), 2.4, .95),
    heavy: () => Y.drive(Y.mix(.6, [Y.noise(.07, 9000, 900, { k: 4 }), 0, 1.1], [Y.tone(.5, 130, 28, { k: 5 }), 0, 1.6], [Y.noise(.4, 1800, 80, { k: 6 }), .01, 1.2]), 2.6, .95),
    // Markenzeichen: Peitschenknall, Klatscher, Bassschlag und Nachhall
    thigh: () => Y.norm(Y.echo(Y.drive(Y.mix(1.5, [Y.noise(.05, 14000, 7000, { k: 2, hp: 2000, g: 3 }), 0, 1.6], [Y.noise(.2, 6500, 500, { k: 6, hp: 300, g: 3 }), .006, 1.6], [Y.tone(1.2, 150, 22, { k: 4, curve: .5 }), 0, 2], [Y.noise(1.1, 2600, 60, { k: 5 }), .02, 1.5], [Y.tone(.5, 900, 120, { s: 'w', k: 8 }), .01, .35]), 2.8), .8, .11, .34), .98),
    knee: () => Y.norm(Y.drive(Y.mix(.9, [Y.noise(.06, 8000, 1500, { k: 3 }), 0, 1.2], [Y.tone(.7, 210, 34, { k: 5 }), 0, 1.6], [Y.tone(.35, 1200, 300, { s: 't', k: 9 }), 0, .6], [Y.noise(.5, 1500, 70, { k: 5 }), .02, 1.1]), 2.6), .95),
    double: () => Y.norm(Y.mix(1.2, [OM.SFX.slap(), 0, .8], [OM.SFX.heavy(), .07, 1], [Y.noise(.6, 500, 5000, { k: 2, at: .2, hp: 300 }), .1, .5]), .95),
    back: () => Y.norm(Y.mix(1.2, [OM.SFX.heavy(), 0, 1.2], [Y.noise(.05, 9000, 4000, { k: 3, hp: 1500 }), .14, .9], [Y.noise(.04, 9000, 4000, { k: 3, hp: 1800 }), .2, .8], [Y.noise(.04, 8000, 4000, { k: 3, hp: 1800 }), .25, .8], [Y.tone(.5, 260, 90, { s: 'w', k: 4 }), .1, .3]), .95),
    ragestart: () => Y.norm(Y.drive(Y.mix(1, [Y.tone(.9, 70, 420, { s: 'w', k: 1, at: .1 }), 0, .8], [Y.tone(.9, 74, 440, { s: 'q', k: 1, at: .1 }), 0, .5], [Y.noise(.9, 400, 7000, { k: 1, at: .4, hp: 200 }), 0, .8]), 1.6), .8),
    windup: () => Y.norm(Y.mix(.5, [Y.tone(.48, 90, 360, { s: 'w', k: .6, at: .1 }), 0, .4], [Y.noise(.48, 300, 4000, { k: .5, at: .3, hp: 200 }), 0, .9]), .6),
    special: () => Y.norm(Y.mix(.4, [Y.tone(.3, 500, 1500, { s: 'q', k: 3, pw: .25 }), 0, .5], [Y.tone(.35, 750, 2250, { s: 't', k: 3 }), .03, .6]), .55),
    throw: () => Y.norm(Y.mix(.7, [Y.noise(.4, 500, 4200, { k: 2, at: .2, hp: 200 }), 0, 1], [OM.SFX.heavy(), .14, .9]), .9),
    block: () => Y.norm(Y.drive(Y.mix(.22, [Y.noise(.06, 2600, 700, { k: 5 }), 0, 1], [Y.tone(.18, 260, 120, { s: 't', k: 6 }), 0, 1]), 1.6), .6),
    parry: () => Y.norm(Y.echo(Y.mix(.5, [Y.tone(.45, 1760, 1740, { k: 6 }), 0, .7], [Y.tone(.4, 2637, 2600, { k: 7 }), 0, .6], [Y.tone(.3, 3520, 3500, { k: 9 }), .01, .4], [Y.noise(.05, 12000, 6000, { k: 3, hp: 3000 }), 0, .8]), .3, .08, .3), .8),
    clang: () => Y.norm(Y.drive(Y.mix(.7, [Y.tone(.6, 523, 516, { s: 'q', k: 7 }), 0, .4], [Y.tone(.6, 787, 780, { s: 't', k: 7 }), 0, .7], [Y.tone(.5, 1310, 1290, { k: 8 }), 0, .6], [Y.noise(.1, 9000, 2000, { k: 4 }), 0, 1], [Y.tone(.2, 150, 50, {}), 0, .9]), 1.6), .85),
    crate: () => Y.norm(Y.mix(.4, [Y.noise(.05, 6000, 2000, { k: 3 }), 0, 1], [Y.tone(.1, 420, 180, { s: 't' }), 0, .8], [Y.noise(.06, 5000, 1500, { k: 4 }), .05, .7], [Y.noise(.05, 4000, 1500, { k: 4 }), .11, .5], [Y.tone(.09, 300, 150, { s: 't' }), .07, .5]), .8),
    glass: () => Y.norm(Y.mix(.5, [Y.noise(.3, 14000, 8000, { k: 5, hp: 4000 }), 0, 1], ...[2900, 3700, 4600, 5300].map((f, i) => [Y.tone(.22, f, f * .98, { k: 7 }), i * .025, .35])), .7),
    bat: () => Y.norm(Y.drive(Y.mix(.4, [Y.tone(.14, 880, 700, { s: 't', k: 8 }), 0, 1], [Y.noise(.05, 7000, 2000, { k: 3 }), 0, 1], [Y.tone(.3, 150, 45, {}), 0, 1.1]), 2), .9),
    stab: () => Y.norm(Y.mix(.35, [Y.noise(.05, 10000, 6000, { k: 3, hp: 3000 }), 0, 1], [Y.tone(.28, 1500, 400, { s: 't', k: 5 }), .02, .5], [Y.noise(.2, 1500, 5000, { k: 3, hp: 900 }), .05, .5]), .7),
    zap: () => Y.norm(Y.crush(Y.drive(Y.mix(.5, [Y.noise(.4, 9000, 1500, { k: 4 }), 0, 1], [Y.tone(.35, 1800, 90, { s: 'w', k: 4, vib: .3, vr: 60 }), 0, .8]), 2), 3), .8),
    thunder: () => Y.norm(Y.drive(Y.mix(2.4, [Y.noise(.12, 12000, 3000, { k: 3 }), 0, 1], [Y.noise(2.2, 900, 50, { k: 3.4 }), .03, 2.4], [Y.noise(1.2, 400, 60, { k: 3 }), .35, 1.4]), 2), .9),
    thud: () => Y.norm(Y.drive(Y.mix(.4, [Y.tone(.34, 110, 30, { k: 6 }), 0, 1.3], [Y.noise(.2, 1100, 90, { k: 6 }), 0, 1]), 2), .8),
    jump: () => Y.norm(Y.mix(.2, [Y.tone(.17, 260, 620, { s: 't', k: 3 }), 0, .7], [Y.noise(.12, 900, 2600, { k: 4, hp: 300 }), 0, .5]), .4),
    djump: () => Y.norm(Y.mix(.24, [Y.tone(.2, 380, 960, { s: 't', k: 3 }), 0, .7], [Y.noise(.18, 1200, 5000, { k: 3, hp: 500 }), 0, .6]), .45),
    land: () => Y.norm(Y.noise(.1, 900, 150, { k: 5 }), .35), dodge: () => Y.norm(Y.noise(.26, 900, 5200, { k: 2.5, at: .07, hp: 500 }), .45),
    pick: () => Y.norm(Y.mix(.4, [Y.tone(.1, 988, 988, { s: 'q', pw: .25, k: 3 }), 0, .5], [Y.tone(.28, 1319, 1319, { s: 'q', pw: .25, k: 5 }), .08, .5]), .45),
    gold: () => Y.norm(Y.echo(Y.mix(.7, ...[784, 988, 1175, 1568].map((f, i) => [Y.tone(.3, f, f, { s: 'q', pw: .25, k: 5 }), i * .07, .5])), .4, .12, .35), .55),
    heal: () => Y.norm(Y.mix(.6, ...[523, 659, 784, 1047].map((f, i) => [Y.tone(.24, f, f, { s: 't', k: 4 }), i * .06, .6])), .5),
    menu: () => Y.norm(Y.tone(.06, 660, 720, { s: 'q', pw: .25, k: 3 }), .28), ok: () => Y.norm(Y.mix(.3, [OM.SFX.slap(), 0, .5], [Y.tone(.2, 440, 880, { s: 'q', pw: .25, k: 4 }), 0, .35]), .6),
    nope: () => Y.norm(Y.tone(.16, 180, 120, { s: 'q', k: 2 }), .3), go: () => Y.norm(Y.mix(.6, [Y.tone(.09, 1200, 1200, { s: 'q', pw: .25, k: 2 }), 0, .5], [Y.tone(.09, 1200, 1200, { s: 'q', pw: .25, k: 2 }), .16, .5], [Y.tone(.2, 1600, 1600, { s: 'q', pw: .25, k: 3 }), .32, .5]), .35),
    bell: () => Y.norm(Y.mix(1.6, ...[0, .22].map(t => [Y.mix(1.3, [Y.tone(1.3, 1245, 1240, { k: 5 }), 0, .8], [Y.tone(1, 2010, 2000, { k: 7 }), 0, .5], [Y.tone(.7, 3320, 3300, { k: 9 }), 0, .4], [Y.noise(.03, 9000, 4000, { hp: 2000 }), 0, .7]), t, 1])), .7),
    honk: () => Y.norm(Y.mix(.8, ...[0, .34].flatMap(t => [[Y.tone(.28, 392, 392, { s: 'w', k: .4 }), t, .5], [Y.tone(.28, 494, 494, { s: 'w', k: .4 }), t, .5]])), .5),
    steam: () => Y.norm(Y.noise(1, 5000, 7000, { k: 1.6, at: .08, hp: 1800 }), .35), wind: () => Y.norm(Y.noise(2.4, 380, 900, { k: 1, at: .9, hp: 120 }), .45),
    poof: () => Y.norm(Y.mix(.5, [Y.noise(.45, 3000, 300, { k: 4, at: .02 }), 0, 1], [Y.tone(.35, 900, 200, { s: 't', k: 4, vib: .1, vr: 20 }), 0, .5]), .6),
    ko: () => Y.norm(Y.echo(Y.drive(Y.mix(1.6, [OM.SFX.heavy(), 0, 1.3], [Y.tone(1.4, 440, 55, { s: 'w', k: 3 }), .02, .5], [Y.noise(1.3, 5000, 100, { k: 4 }), .02, 1]), 1.8), .8, .16, .4), .95),
    crowd: () => { const b = Y.buf(2.2); for (let v = 0; v < 9; v++) { const s = Y.voice(1.6, ['o', 'e', 'a', 'o'], [150 + v * 22, 210 + v * 24, 180 + v * 20], { breath: .5, size: .9 + v * .03 }); const o = floor(v * .05 * SR); for (let i = 0; i < s.length && i + o < b.length; i++) b[i + o] += s[i] * .2; } return Y.norm(Y.mix(2.2, [b, 0, 1], [Y.noise(2.1, 2400, 1800, { k: 1.4, at: .3, hp: 500 }), 0, .5]), .55); },
    quake: () => Y.norm(Y.drive(Y.mix(1.2, [Y.tone(1, 70, 24, { k: 3 }), 0, 1.5], [Y.noise(1, 500, 60, { k: 4 }), 0, 2]), 2.4), .95),
    alarm: () => Y.norm(Y.mix(.4, [Y.tone(.16, 880, 880, { s: 'q', k: 1 }), 0, .5], [Y.tone(.16, 660, 660, { s: 'q', k: 1 }), .18, .5]), .28),
    morph: () => Y.norm(Y.drive(Y.mix(1.8, [Y.tone(1.6, 50, 300, { s: 'w', k: .8, at: .3, vib: .04, vr: 14 }), 0, 1], [Y.noise(1.6, 300, 6000, { k: .6, at: .8 }), 0, 1], [Y.noise(.3, 9000, 1000, { k: 4 }), 1.3, 1.4]), 2), .85),
    // Schmerzlaute
    ow0: () => Y.voice(.34, ['a', 'u', 'a'], [230, 320, 170]), ow1: () => Y.voice(.24, ['u', 'm'], [170, 110], { breath: .3 }), ow2: () => Y.voice(.42, ['a', 'i', 'a'], [260, 430, 240], { rough: .02 }),
    ow3: () => Y.voice(.3, ['ö', 'ö', 'a'], [150, 210, 120]), ow4: () => Y.voice(.26, ['o', 'u'], [300, 160]), ow5: () => Y.voice(.5, ['u', 'i', 'u', 'i'], [330, 520, 380, 470], { vr: 14 }),
    ko0: () => Y.voice(.95, ['u', 'a', 'a', 'o', 'u'], [380, 470, 330, 200, 90], { vr: 9 }), ko1: () => Y.voice(.8, ['a', 'ä', 'o', 'm'], [300, 380, 180, 90], { rough: .03 }), ko2: () => Y.voice(1.1, ['i', 'i', 'a', 'u'], [520, 640, 380, 140], { vr: 12 }),
    ha: () => Y.voice(.2, ['a', 'a'], [190, 150], { breath: .4, drive: 2.4 }), hu: () => Y.voice(.18, ['u', 'a'], [170, 200], { breath: .4, drive: 2.4 }), hai: () => Y.voice(.36, ['a', 'a', 'i'], [180, 260, 210], { breath: .3, drive: 3 }),
    roar: () => Y.voice(1, ['o', 'a', 'a', 'o'], [90, 150, 170, 80], { rough: .14, drive: 4, breath: .3 }), groan: () => Y.voice(.9, ['ö', 'u', 'ö', 'm'], [140, 120, 150, 85], { rough: .04, breath: .3 }), laugh: () => Y.norm(Y.mix(1.75, ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const p = [175, 215, 232, 222, 205, 188, 172, 150][i]; return [Y.voice(i === 7 ? .3 : .15, ['a', 'a', 'ä'], [p * 1.12, p, p * .78], { breath: .4, drive: 2 }), i * .185, 1 - i * .06]; })), .7),
    syl0: () => Y.voice(.12, ['a', 'e'], [125, 118]), syl1: () => Y.voice(.11, ['o', 'm'], [118, 112]), syl2: () => Y.voice(.12, ['i', 'e'], [135, 122]), syl3: () => Y.voice(.13, ['ä', 'a'], [122, 130]), syl4: () => Y.voice(.1, ['u', 'e'], [114, 124]), syl5: () => Y.voice(.12, ['m', 'a'], [128, 114])
  };
})(globalThis.OM);
