/* Alle Animationen als Schlüsselposen. Ein Schlüssel ist
 *   [Dauer in Ticks (1/60 s), Zwischenbilder, Pose, 'h' = trifft in dieser Phase]
 * Die Trefferfenster des Kampfsystems werden direkt daraus abgeleitet, Bild und
 * Wirkung können also nicht auseinanderlaufen. */
(function (OM) {
  const ST = { lean: 10, head: -4, tw: 0, hip: 0, nt: -20, nk: 24, ft: 32, fk: 24, na: 26, ne: 104, fa: 52, fe: 84, x: 0, y: 0, f: 'grim' };
  const P = (o, b = ST) => Object.assign({}, b, o);
  const NUM = ['lean', 'head', 'tw', 'hip', 'nt', 'nk', 'ft', 'fk', 'na', 'ne', 'fa', 'fe', 'x', 'y', 'abs', 'rot', 'lie', 'toe', 'wp', 'wq'];
  const mix = (a, b, t) => {
    const o = Object.assign({}, b);
    for (const k of NUM) {
      if (b[k] === undefined && a[k] === undefined) continue;
      if (k === 'abs' || k === 'lie' || k === 'wp' || k === 'wq') { o[k] = b[k] === undefined ? undefined : a[k] === undefined ? b[k] : a[k] + (b[k] - a[k]) * t; continue; }
      o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * t;
    }
    if (t < .5) o.f = a.f;
    return o;
  };
  const A = OM.ANIMS = {};
  /** keys -> Einzelbilder mit Dauer; ease: schnelle Schläge, weiches Ausklingen. */
  function def(name, keys, o = {}) {
    const frames = [], active = []; let prev = o.from || keys[o.loop ? keys.length - 1 : 0][2], t = 0;
    keys.forEach(([d, n, pose, fl], i) => {
      const first = i === 0 && !o.loop && !o.from;
      for (let k = 1; k <= n; k++) {
        const q = k / n, e = fl === 'h' ? 1 - (1 - q) * (1 - q) : q * q * (3 - 2 * q);
        frames.push({ d: d / n, p: first ? pose : mix(prev, pose, e) });
      }
      if (fl === 'h') { const last = active[active.length - 1]; if (last && last[1] === t) last[1] = t + d; else active.push([t, t + d]); }
      t += d; prev = pose;
    });
    A[name] = { name, frames, active, total: t, loop: !!o.loop };
  }
  function cyc(name, n, ticks, fn) {
    const frames = [];
    for (let i = 0; i < n; i++) frames.push({ d: ticks / n, p: fn(i / n * Math.PI * 2) });
    A[name] = { name, frames, active: [], total: ticks, loop: true };
  }
  const { sin, cos, max } = Math;

  // ---------- Bewegung ----------
  cyc('idle', 8, 52, a => P({ lean: 10 + sin(a) * 1.6, nk: 24 + sin(a) * 6, nt: -20 + sin(a) * 2.5, ft: 32 + sin(a) * 3, fk: 24 + sin(a) * 6, na: 26 + sin(a + 1) * 6, ne: 104 - sin(a + 1) * 6, fa: 52 + sin(a + 2) * 6, fe: 84 - sin(a + 2) * 5, wave: sin(a) }));
  cyc('walk', 8, 40, a => P({ lean: 12, nt: 30 * sin(a), nk: 12 + 42 * max(0, cos(a)), ft: -30 * sin(a), fk: 12 + 42 * max(0, -cos(a)), tw: -.25 * sin(a), na: 26 + 9 * sin(a), fa: 52 - 9 * sin(a), wave: sin(a * 2) }));
  cyc('run', 8, 30, a => P({ lean: 26, head: -12, nt: 8 + 52 * sin(a), nk: 22 + 82 * max(0, cos(a + .25)), ft: 8 - 52 * sin(a), fk: 22 + 82 * max(0, -cos(a + .25)), tw: -.6 * sin(a), na: -58 * sin(a) + 6, ne: 88, fa: 58 * sin(a) + 6, fe: 88, y: 3 * Math.abs(cos(a)), f: 'shout', wave: sin(a * 2) * 1.6 }));
  cyc('flee', 8, 24, a => P({ lean: 14, head: 14, nt: 8 + 56 * sin(a), nk: 22 + 90 * max(0, cos(a + .25)), ft: 8 - 56 * sin(a), fk: 22 + 90 * max(0, -cos(a + .25)), na: 150 + 24 * sin(a), ne: 20, fa: 150 - 24 * sin(a), fe: 20, f: 'hurt', y: 4 * Math.abs(cos(a)) }));
  cyc('limp', 8, 56, a => P({ lean: 22, head: 4, nt: 20 * sin(a), nk: 10 + 24 * max(0, cos(a)), ft: -14 * sin(a) + 8, fk: 8, na: 20, ne: 16, fa: 52, fe: 70, y: 0, f: 'hurt' }));
  def('jump', [[3, 1, P({ nk: 62, nt: 10, ft: 44, fk: 74, lean: 20 })], [6, 2, P({ lean: 8, nt: -14, nk: 22, ft: 50, fk: 74, na: 120, ne: 40, fa: 130, fe: 30, f: 'shout', wave: -1 })], [20, 1, P({ lean: 10, nt: 6, nk: 50, ft: 58, fk: 88, na: 80, ne: 60, fa: 100, fe: 40, wave: -1.5 })]]);
  def('fall', [[8, 2, P({ lean: 8, nt: -6, nk: 34, ft: 40, fk: 50, na: 110, ne: 36, fa: 118, fe: 30, wave: 2 })], [20, 1, P({ lean: 12, nt: -12, nk: 22, ft: 32, fk: 30, na: 126, ne: 30, fa: 130, fe: 26, wave: 2.4 })]]);
  def('land', [[4, 1, P({ nk: 72, nt: 14, ft: 52, fk: 84, lean: 30, na: 10, ne: 60, fa: 30, fe: 60 })], [6, 2, P({ nk: 40, ft: 40, fk: 44, lean: 18 })]]);
  const TUCK = P({ lean: 34, head: 26, nt: 104, nk: 122, ft: 112, fk: 126, na: 60, ne: 70, fa: 66, fe: 70, abs: 34 });
  def('djump', Array.from({ length: 8 }, (_, i) => [3, 1, P({ rot: (i + 1) * 45 }, TUCK)]));
  def('dodge', [[2, 1, P({ lean: 34, nk: 70, fk: 70, ft: 50, nt: 10 })], ...Array.from({ length: 6 }, (_, i) => [2.7, 1, P({ rot: (i + 1) * 55, abs: 23 }, TUCK)]), [4, 1, P({ nk: 70, nt: 14, ft: 50, fk: 78, lean: 26 })]]);
  cyc('roll', 8, 20, a => P({ rot: a * 180 / Math.PI, abs: 24 }, TUCK));

  // ---------- Verteidigung und Gefühlslage ----------
  def('block', [[2, 1, P({ lean: 2, head: 12, na: 66, ne: 100, fa: 82, fe: 88, nk: 36, fk: 34, ft: 38, tw: .1 })], [30, 1, P({ lean: 0, head: 14, na: 68, ne: 102, fa: 84, fe: 90, nk: 38, fk: 36, ft: 40, tw: .1 })]]);
  cyc('tired', 6, 72, a => P({ lean: 40 + sin(a) * 3, head: 18 + sin(a) * 4, nt: -8, nk: 18, ft: 26, fk: 24, na: -56, ne: 82, fa: 26, fe: 8, f: sin(a) > 0 ? 'tired' : 'hurt', armBack: 0 }));
  def('win', [[8, 2, P({ lean: -4, head: -6, nt: -8, nk: 4, ft: 12, fk: 8, na: 150, ne: -100, fa: 60, fe: 60, f: 'smile' })],
    ...[0, 1, 2].flatMap(() => [[7, 2, P({ lean: -6, nt: 70, nk: 76, ft: 2, fk: 4, na: 96, ne: 50, fa: 128, fe: 34, f: 'smile' })], [4, 1, P({ lean: 6, nt: 78, nk: 84, ft: 4, fk: 8, na: 30, ne: 10, fa: 128, fe: 34, f: 'shout' })]]),
    [10, 3, P({ lean: -8, head: -8, nt: -14, nk: 2, ft: 16, fk: 4, na: 128, ne: 74, fa: 130, fe: 80, f: 'shout' })], [40, 1, P({ lean: -8, head: -8, nt: -14, nk: 2, ft: 16, fk: 4, na: 126, ne: 80, fa: 128, fe: 86, f: 'smile' })]]);
  cyc('taunt', 6, 44, a => P({ lean: -6 + sin(a) * 4, head: -8 + sin(a) * 5, nt: -12, nk: 6, ft: 16, fk: 8, na: -34, ne: 92, fa: 84 + 8 * sin(a), fe: 30, f: sin(a) > -.3 ? 'shout' : 'smile' }));
  // Kaputtlachen: krümmt sich, hält den Bauch und klopft sich auf den Schenkel
  cyc('laugh', 8, 40, a => P({ lean: 20 + sin(a) * 15, head: -16 + sin(a) * 12, nt: 10, nk: 26 + 8 * sin(a), ft: 26, fk: 30 + 8 * sin(a), na: 34 - 30 * max(0, cos(a)), ne: 38 + 62 * max(0, cos(a)), fa: 22, fe: 104, y: 1.5 * Math.abs(sin(a * 2)), f: 'laugh' }));
  cyc('dizzy', 6, 60, a => P({ lean: 14 + sin(a) * 14, head: 16 * cos(a), nt: -14 + 6 * sin(a), nk: 24, ft: 24, fk: 34, na: 4 + 10 * sin(a), ne: 12, fa: 10 - 10 * sin(a), fe: 12, f: 'ko' }));
  cyc('cower', 4, 16, a => P({ lean: 30, head: 24, nt: 14, nk: 80, ft: 46, fk: 84, na: 118, ne: 72, fa: 124, fe: 70, x: sin(a), f: 'hurt' }));

  // ---------- Schläge ----------
  def('punchL', [[3, 1, P({ fa: 14, fe: 112, tw: .3, lean: 6, x: -2 })], [3, 1, P({ fa: 94, fe: -6, tw: -.95, lean: 18, x: 7, nt: -30, nk: 14, ft: 40, f: 'shout' }), 'h'], [3, 1, P({ fa: 98, fe: -4, tw: -.9, lean: 17, x: 7, nt: -30, nk: 14, ft: 40, f: 'shout' }), 'h'], [7, 2, P({})]]);
  def('punchR', [[4, 1, P({ na: -44, ne: 96, tw: -.7, lean: 4, x: -3 })], [3, 1, P({ na: 100, ne: -10, tw: 1.1, hip: .6, lean: 24, x: 11, nt: -36, nk: 8, ft: 44, fk: 34, fa: 40, fe: 104, f: 'shout' }), 'h'], [4, 1, P({ na: 106, ne: 0, tw: 1.1, hip: .6, lean: 22, x: 11, nt: -36, nk: 8, ft: 44, fk: 34, fa: 40, fe: 104, f: 'shout' }), 'h'], [9, 2, P({})]]);
  def('uppercut', [[6, 2, P({ na: -16, ne: 78, tw: -.6, lean: 28, nt: 6, nk: 70, ft: 52, fk: 80 })], [3, 1, P({ na: 128, ne: 46, tw: 1.1, hip: .6, lean: -4, x: 8, y: 3, nt: -22, nk: 4, ft: 20, fk: 6, tip: 1, f: 'shout' }), 'h'], [6, 1, P({ na: 150, ne: 26, tw: 1.1, hip: .6, lean: -10, x: 8, y: 6, nt: -22, nk: 4, ft: 24, fk: 14, tip: 1, f: 'shout' }), 'h'], [11, 2, P({})]]);
  def('airpunch', [[4, 1, P({ na: 170, ne: 20, lean: -6, nt: 30, nk: 80, ft: 50, fk: 90 })], [3, 1, P({ na: 62, ne: -4, tw: 1, lean: 34, nt: 10, nk: 80, ft: 44, fk: 90, f: 'shout' }), 'h'], [16, 1, P({ na: 40, ne: 0, tw: 1, lean: 38, nt: 6, nk: 80, ft: 40, fk: 90, f: 'shout' }), 'h']]);
  // ---------- Tritte ----------
  def('frontkick', [[5, 2, P({ nt: 88, nk: 112, ft: 6, fk: 14, lean: 0, na: 10, ne: 90 })], [3, 1, P({ nt: 92, nk: 0, ft: 2, fk: 6, lean: -18, x: 7, hip: 1, na: -10, ne: 80, f: 'shout', toe: -6 }), 'h'], [4, 1, P({ nt: 94, nk: 0, ft: 2, fk: 6, lean: -20, x: 8, hip: 1, na: -14, ne: 80, f: 'shout', toe: -6 }), 'h'], [10, 3, P({})]]);
  def('lowkick', [[5, 2, P({ nt: -44, nk: 52, ft: 22, fk: 30, tw: -.6, lean: 16, na: 50, ne: 70 })], [3, 1, P({ nt: 56, nk: 6, ft: 4, fk: 16, lean: -6, tw: .8, hip: 1, x: 7, na: -34, ne: 60, f: 'shout' }), 'h'], [4, 1, P({ nt: 62, nk: 6, ft: 4, fk: 16, lean: -8, tw: .8, hip: 1, x: 7, na: -40, ne: 60, f: 'shout' }), 'h'], [8, 2, P({})]]);
  def('highkick', [[6, 2, P({ nt: 76, nk: 116, ft: 0, fk: 12, lean: -8, na: 0, ne: 90 })], [3, 1, P({ nt: 130, nk: 2, ft: -6, fk: 2, lean: -40, hip: 1.2, x: 7, na: -30, ne: 50, fa: 30, fe: 60, f: 'shout', head: 20 }), 'h'], [6, 1, P({ nt: 136, nk: 0, ft: -6, fk: 2, lean: -44, hip: 1.2, x: 7, na: -34, ne: 50, fa: 30, fe: 60, f: 'shout', head: 24 }), 'h'], [12, 3, P({})]]);
  def('doublekick', [[5, 2, P({ nt: 80, nk: 110, ft: 4, fk: 16, lean: -4 })], [3, 1, P({ nt: 66, nk: 2, ft: 0, fk: 8, lean: -14, hip: 1, x: 6, na: -20, f: 'shout' }), 'h'], [2, 1, P({ nt: 66, nk: 0, ft: 0, fk: 8, lean: -14, hip: 1, x: 6, na: -20, f: 'shout' }), 'h'], [5, 1, P({ nt: 92, nk: 100, ft: -2, fk: 6, lean: -16, hip: 1, x: 6 })], [3, 1, P({ nt: 122, nk: 0, ft: -8, fk: 2, lean: -36, hip: 1.2, x: 9, na: -34, ne: 40, f: 'shout', head: 18 }), 'h'], [6, 1, P({ nt: 126, nk: 0, ft: -8, fk: 2, lean: -38, hip: 1.2, x: 9, na: -38, ne: 40, f: 'shout', head: 18 }), 'h'], [12, 3, P({})]]);
  def('jumpkick', [[4, 1, P({ nt: 70, nk: 100, ft: 40, fk: 100, lean: 4 })], [3, 1, P({ nt: 80, nk: 0, ft: 46, fk: 122, lean: -14, na: -30, ne: 50, fa: 70, fe: 50, f: 'shout', wave: 2 }), 'h'], [18, 1, P({ nt: 76, nk: 0, ft: 46, fk: 122, lean: -10, na: -40, ne: 40, fa: 80, fe: 40, f: 'shout', wave: 2.4 }), 'h']]);
  def('dashkick', [[5, 2, P({ nt: 60, nk: 100, ft: 70, fk: 110, lean: -6, abs: 34 })], [3, 1, P({ nt: 90, nk: 2, ft: 84, fk: 4, lean: -58, head: 34, na: 20, ne: 30, fa: 30, fe: 30, abs: 34, f: 'shout', wave: 2 }), 'h'], [12, 1, P({ nt: 90, nk: 0, ft: 84, fk: 2, lean: -60, head: 34, na: 10, ne: 30, fa: 20, fe: 30, abs: 30, f: 'shout', wave: 2 }), 'h'], [12, 3, P({ nk: 60, fk: 70, ft: 46, nt: 10, lean: 20 })], [5, 1, P({})]]);

  // ---------- Spezialattacken ----------
  const WIND = P({ nt: -72, nk: 74, ft: 14, fk: 34, lean: 34, head: -10, tw: -1, hip: -.8, na: 66, ne: 60, fa: 104, fe: 24, x: -8, f: 'grim' });
  const SLAP = P({ nt: 74, nk: -4, ft: -4, fk: 10, lean: -16, head: 6, tw: 1.1, hip: 1.4, na: -62, ne: 24, fa: -26, fe: 40, x: 16, f: 'shout', toe: 10, wave: 2 });
  def('thigh', [[9, 4, WIND], [11, 2, P({ nt: -84, nk: 88, lean: 38, x: -11 }, WIND)], [4, 2, P({ nt: 6, nk: 56, ft: 4, fk: 24, lean: 12, tw: 0, hip: .4, x: 6, na: 0, ne: 40, fa: 40, fe: 40, f: 'shout' })], [4, 1, SLAP, 'h'], [9, 1, P({ nt: 80, x: 17 }, SLAP), 'h'], [7, 2, P({ nt: 104, nk: 20, lean: -22, x: 12 }, SLAP)], [12, 3, P({})]]);
  def('knee', [[4, 1, P({ lean: 30, nt: -40, nk: 40, ft: 40, fk: 50, na: 90, ne: 20, fa: 100, fe: 20 })], [8, 2, P({ lean: 34, nt: -50, nk: 30, ft: 60, fk: 70, na: 96, ne: 14, fa: 104, fe: 14, y: 4, tip: 1 })], [4, 1, P({ lean: -4, nt: 116, nk: 132, ft: -14, fk: 4, na: 44, ne: 26, fa: 52, fe: 26, x: 10, y: 5, hip: 1.2, tip: 1, f: 'shout' }), 'h'], [8, 1, P({ lean: -12, nt: 126, nk: 136, ft: -18, fk: 2, na: 34, ne: 26, fa: 42, fe: 26, x: 12, y: 10, hip: 1.2, tip: 1, f: 'shout' }), 'h'], [13, 3, P({})]]);
  const K1 = P({ nt: 60, nk: 0, ft: 2, fk: 12, lean: -8, hip: 1, na: -30, ne: 60, f: 'shout', x: 6 }), K2 = P({ ft: 92, fk: 0, nt: -6, nk: 14, lean: -14, hip: -1, fa: -10, fe: 60, na: 60, f: 'shout', x: 8 }), K3 = P({ nt: 128, nk: 0, ft: -6, fk: 2, lean: -36, hip: 1.2, na: -34, ne: 50, f: 'shout', head: 18, x: 8 }), KU = P({ nt: 86, nk: 110, ft: 60, fk: 90, lean: 0, y: 4 });
  def('rage', [[8, 2, P({ lean: -14, head: -24, na: -50, ne: 40, fa: -30, fe: 40, nt: -24, nk: 20, f: 'shout' })], [10, 2, P({ lean: -18, head: -28, na: -60, ne: 40, fa: -40, fe: 40, nt: -24, nk: 26, f: 'shout', x: 1 })],
    ...[K1, K2, K3, K1, K2, K3, K2].flatMap(k => [[3, 1, KU], [4, 1, k, 'h']]), [6, 2, P({ nt: 80, nk: 116, ft: 0, fk: 10 })], [4, 1, P({ x: 14 }, K3), 'h'], [8, 1, P({ x: 14, nt: 134 }, K3), 'h'], [14, 3, P({})]]);
  const FLIP = { flip: 1 };
  def('double', [[8, 3, WIND], [4, 1, P({ nt: 62, nk: 0 }, SLAP), 'h'], [4, 1, P({ nt: 66, nk: 0 }, SLAP), 'h'], [6, 2, P({ ft: -40, fk: 70, nt: 20, nk: 24, lean: 20, tw: .6, x: 14 })], [4, 1, P({ ft: 72, fk: 0, nt: -6, nk: 12, lean: -14, hip: -1.4, tw: -1, fa: -50, fe: 30, na: 20, ne: 60, x: 20, f: 'shout' }), 'h'], [4, 1, P({ ft: 78, fk: 0, nt: -6, nk: 12, lean: -16, hip: -1.4, tw: -1, fa: -54, fe: 30, na: 20, ne: 60, x: 20, f: 'shout' }), 'h'],
    [4, 1, P({ nt: 30, nk: 70, ft: 0, fk: 20, lean: 16, x: 18 })], [4, 1, P({ nt: 90, nk: 8, ft: 0, fk: 14, lean: -14, x: 18, na: 60, ne: 0, fa: -60, fe: 0, f: 'shout', ...FLIP }), 'h'], [4, 1, P({ nt: 96, nk: 0, ft: -4, fk: 8, lean: -20, x: 20, na: -60, ne: 20, fa: 60, fe: 0, f: 'shout', hip: 1.2 }), 'h'], [5, 1, P({ nt: 100, nk: 0, ft: -4, fk: 8, lean: -22, x: 20, na: -60, ne: 20, fa: 60, fe: 0, f: 'shout', hip: 1.2 }), 'h'], [14, 3, P({})]]);
  const DIVE = P({ rot: 78, abs: 40, lean: 6, head: -34, nt: -14, nk: 10, ft: 6, fk: 14, na: 168, ne: 4, fa: 160, fe: 4, f: 'shout', wave: 2 });
  const FLAT = P({ rot: 90, lie: 0, lean: 0, head: -20, nt: -6, nk: 6, ft: 8, fk: 10, na: 150, ne: 14, fa: 140, fe: 20, f: 'ko' });
  def('back', [[5, 1, P({ rot: 30, abs: 40, nk: 60, fk: 60 })], [4, 1, DIVE, 'h'], [30, 1, P({ rot: 88 }, DIVE), 'h']]);
  def('backland', [[4, 1, P({}, FLAT), 'h'], [26, 2, P({ f: 'hurt', head: -30 }, FLAT)], [12, 3, P({ lean: 60, nt: 60, nk: 120, ft: 20, fk: 100, na: 40, ne: 0, fa: 40, fe: 0, f: 'hurt' })], [24, 2, P({ lean: 42, head: 18, nt: -8, nk: 20, ft: 26, fk: 24, na: -56, ne: 82, fa: 26, fe: 8, f: 'tired' })], [8, 2, P({})]], { from: FLAT });

  // Micha: Bizeps zeigen, das getretene Bein schonen, schräg durch die Tür
  const FLEX = P({ lean: -4, head: -4, nt: -14, nk: 6, ft: 18, fk: 14, tw: .15, na: -92, ne: -92, fa: 92, fe: 96, f: 'smile' }), LAT = P({ lean: 2, head: -4, nt: -14, nk: 6, ft: 26, fk: 34, tw: .1, na: -34, ne: 44, fa: 48, fe: 34, f: 'smile' });
  def('mIdle', [[14, 2, P({ ne: -108, fe: 112, y: 1 }, FLEX)], [12, 2, FLEX], [14, 2, P({ ne: -110, fe: 114, y: 1 }, FLEX)], [16, 3, LAT], [22, 2, P({ lean: 5, na: -30, fa: 44 }, LAT)], [22, 2, LAT], [16, 3, FLEX]], { loop: 1 });
  cyc('mWalk', 8, 46, a => P({ lean: 6 + 9 * max(0, sin(a)), head: -4 - 5 * max(0, sin(a)), nt: 24 * sin(a), nk: 5 + 12 * max(0, cos(a)), ft: -24 * sin(a), fk: 14 + 44 * max(0, -cos(a)), tw: -.2 * sin(a), na: -30 + 8 * sin(a), ne: 46, fa: 46 - 8 * sin(a), fe: 40, f: sin(a) > .5 ? 'hurt' : 'smile' }));
  def('mWin', [[10, 3, LAT], [12, 3, FLEX], ...[0, 1, 2].flatMap(() => [[8, 2, P({ ne: -114, fe: 116, y: 2, f: 'shout' }, FLEX)], [10, 2, FLEX]]), [40, 1, P({ ne: -112, fe: 114 }, FLEX)]]);
  const DOOR = P({ lean: 40, head: -22, tw: 1.3, hip: .8, x: 12, nt: -44, nk: 10, ft: 52, fk: 46, na: 26, ne: 128, fa: -30, fe: 70, f: 'shout' });
  def('breit', [[8, 3, FLEX], [8, 2, P({ ne: -114, fe: 116, y: 2, f: 'shout' }, FLEX)], [7, 2, P({ lean: 22, tw: -.6, x: -8, nt: 4, nk: 60, ft: 50, fk: 74, na: -40, ne: 90, fa: 60, fe: 90 })], [6, 2, DOOR, 'h'], [8, 2, P({ nt: -20, nk: 40, ft: 34, fk: 30 }, DOOR), 'h'], [6, 1, DOOR, 'h'], [16, 3, P({})]]);

  // Geli Fritz: steht kerzengerade, klopft mit dem Lineal in die Hand und zieht zum Schluss den Strich
  const GS = P({ lean: 3, head: 2, nt: -10, nk: 6, ft: 14, fk: 10, na: 18, ne: 74, fa: 34, fe: 62, wp: 30, wq: 60 });
  cyc('gIdle', 8, 56, a => P({ lean: 3 + sin(a), na: 18, ne: 74 + 9 * max(0, sin(a * 2)), wp: -4 - 22 * max(0, sin(a * 2)), nk: 6 + 3 * sin(a), fk: 10 + 3 * sin(a), wave: sin(a) * .8 }, GS));
  cyc('gWalk', 8, 32, a => P({ lean: 12, head: 2, nt: 21 * sin(a), nk: 8 + 30 * max(0, cos(a)), ft: -21 * sin(a), fk: 8 + 30 * max(0, -cos(a)), tw: -.2 * sin(a), na: 14 - 14 * sin(a), ne: 66, fa: 20 + 16 * sin(a), fe: 72, wp: 36, wave: sin(a * 2) }, GS));
  def('gWin', [[10, 3, P({ lean: -2, head: 6, na: 58, ne: 50, wp: 80, fa: 70, fe: 60 }, GS)], ...[0, 1, 2].flatMap(() => [[7, 2, P({ lean: 4, head: 10, na: 58, ne: 50, wp: 80, fa: 84, fe: 44, wq: 40 }, GS)], [6, 2, P({ lean: 2, head: 8, na: 58, ne: 50, wp: 80, fa: 62, fe: 62, wq: 70 }, GS)]]), [10, 3, P({ lean: -5, head: -6, na: 146, ne: 24, wp: 10, fa: -30, fe: 96 }, GS)], [40, 1, P({ lean: -5, head: -6, na: 148, ne: 22, wp: 8, fa: -30, fe: 98 }, GS)]]);
  def('gHieb', [[4, 2, P({ na: 150, ne: 40, wp: 40, tw: -.6, lean: 0, x: -2 }, GS)], [3, 1, P({ na: 80, ne: -4, wp: 8, tw: 1, lean: 18, x: 8, nt: -28, nk: 10, ft: 34, fk: 24, f: 'shout' }, GS), 'h'], [3, 1, P({ na: 54, ne: 0, wp: -6, tw: 1, lean: 20, x: 9, nt: -28, nk: 10, ft: 34, fk: 26, f: 'shout' }, GS), 'h'], [8, 2, GS]]);
  def('gRueck', [[4, 2, P({ na: -10, ne: 20, wp: 20, tw: 1, lean: 16, x: 4 }, GS)], [3, 1, P({ na: 96, ne: -8, wp: 10, tw: .2, lean: 8, x: 9, nt: -30, nk: 10, ft: 36, fk: 24, f: 'shout' }, GS), 'h'], [4, 1, P({ na: 124, ne: 0, wp: 6, tw: -.3, lean: 2, x: 9, nt: -30, nk: 10, ft: 36, fk: 24, f: 'shout' }, GS), 'h'], [9, 2, GS]]);
  def('gStich', [[4, 1, P({ fa: -30, fe: 120, tw: .7, lean: 4, x: -2, wq: 0 }, GS)], [3, 1, P({ fa: 92, fe: -4, wq: 0, tw: -1.1, lean: 20, x: 10, nt: -34, nk: 10, ft: 42, fk: 28, f: 'shout' }, GS), 'h'], [4, 1, P({ fa: 94, fe: -2, wq: 0, tw: -1.1, lean: 21, x: 11, nt: -34, nk: 10, ft: 42, fk: 28, f: 'shout' }, GS), 'h'], [9, 2, GS]]);
  def('gBuch', [[5, 2, P({ na: 166, ne: 24, wp: 40, lean: -4, x: -2 }, GS)], [3, 1, P({ na: 74, ne: 0, wp: 6, tw: 1, lean: 20, x: 8, nt: -28, nk: 10, ft: 36, fk: 26, f: 'shout' }, GS), 'h'], [2, 1, P({ na: 46, ne: 4, wp: 0, tw: 1, lean: 22, x: 9, nt: -28, nk: 10, ft: 36, fk: 26, f: 'shout' }, GS), 'h'], [4, 1, P({ na: 10, ne: 30, wp: 10, lean: 26, tw: .6, x: 10, nk: 46, nt: 4, ft: 46, fk: 60 }, GS)], [3, 1, P({ na: 120, ne: 0, wp: 8, tw: 1, lean: 0, x: 14, y: 3, nt: -22, nk: 4, ft: 22, fk: 8, tip: 1, f: 'shout' }, GS), 'h'], [6, 1, P({ na: 152, ne: 6, wp: 6, tw: 1, lean: -6, x: 14, y: 4, nt: -22, nk: 4, ft: 22, fk: 8, tip: 1, f: 'shout' }, GS), 'h'], [11, 3, GS]]);
  const STRICH = P({ lean: 34, head: -18, tw: 1.2, hip: .6, x: 14, nt: -46, nk: 8, ft: 56, fk: 44, na: 88, ne: -2, wp: 0, fa: -50, fe: 30, f: 'shout', wave: 2 }, GS);
  def('gStrich', [[8, 3, P({ lean: 0, head: 8, na: 60, ne: 60, wp: 70, fa: 80, fe: 46, wq: 30 }, GS)], [10, 3, P({ lean: 26, head: -10, tw: -1, x: -9, nt: 0, nk: 50, ft: 46, fk: 66, na: -64, ne: 30, wp: 10, fa: 70, fe: 40 }, GS)], [4, 2, STRICH, 'h'], [12, 2, P({ na: 94, x: 15 }, STRICH), 'h'], [16, 3, GS]]);

  // ---------- Treffer ----------
  def('hurtHi', [[3, 1, P({ lean: -20, head: -26, na: 60, ne: 30, fa: 76, fe: 20, nt: -30, ft: 26, nk: 14, x: -3, f: 'hurt' })], [9, 1, P({ lean: -16, head: -18, na: 50, ne: 40, fa: 66, fe: 30, nt: -30, nk: 16, ft: 28, x: -3, f: 'hurt' })], [6, 2, P({ f: 'hurt' })]]);
  def('hurtMid', [[3, 1, P({ lean: 40, head: 16, na: 40, ne: 60, fa: 46, fe: 56, nk: 40, fk: 44, ft: 46, x: -7, f: 'hurt' })], [9, 1, P({ lean: 36, head: 12, na: 30, ne: 70, fa: 40, fe: 60, nk: 36, fk: 40, ft: 44, x: -6, f: 'hurt' })], [6, 2, P({ f: 'hurt' })]]);
  def('hurtLow', [[3, 1, P({ lean: 30, head: -14, nt: 30, nk: 80, ft: 26, fk: 40, na: 14, ne: 10, fa: 34, fe: 0, x: -2, f: 'hurt' })], [12, 2, P({ lean: 34, head: -18, nt: 40, nk: 96, ft: 20, fk: 30, na: 18, ne: 14, fa: 36, fe: 4, x: -2, y: 3, f: 'hurt' })], [8, 2, P({ f: 'hurt' })]]);
  def('fly', [[3, 1, P({ rot: -30, abs: 40, lean: 24, head: 14, nt: 50, nk: 30, ft: 70, fk: 30, na: 90, ne: 10, fa: 100, fe: 6, f: 'hurt' })], [8, 2, P({ rot: -66, abs: 34, lean: 20, head: 20, nt: 40, nk: 20, ft: 66, fk: 40, na: 120, ne: 14, fa: 100, fe: 10, f: 'hurt' })], [30, 1, P({ rot: -82, abs: 30, lean: 14, head: 14, nt: 30, nk: 30, ft: 54, fk: 50, na: 140, ne: 10, fa: 116, fe: 20, f: 'hurt' })]]);
  cyc('tumble', 8, 26, a => P({ rot: -a * 180 / Math.PI, abs: 36, lean: 10, head: 10, nt: 40, nk: 40, ft: -10, fk: 40, na: 120, ne: 10, fa: 60, fe: 20, f: 'hurt' }));
  const LIE = P({ rot: -90, lie: 0, lean: 0, head: 6, nt: 10, nk: 24, ft: 22, fk: 54, na: 40, ne: 10, fa: 150, fe: 10, f: 'ko' });
  def('lie', [[3, 1, P({ nt: 40, ft: 60, lie: 3 }, LIE)], [4, 1, LIE], [30, 1, LIE]]);
  def('getup', [[8, 2, P({ rot: -50, abs: 18, nt: 80, nk: 110, ft: 90, fk: 120, lean: 30, na: -30, ne: 0, fa: 40, fe: 40, f: 'hurt' })], [7, 2, P({ lean: 40, nt: 30, nk: 100, ft: 70, fk: 110, na: 10, ne: 20, fa: 60, fe: 20, f: 'hurt' })], [7, 2, P({})]], { from: LIE });
  def('trip', [[5, 2, P({ lean: 50, nt: -50, nk: 20, ft: -20, fk: 60, na: 130, ne: 10, fa: 140, fe: 10, f: 'hurt' })], [10, 3, P({ rot: 60, abs: 30, na: 170, ne: 0, fa: 160, fe: 0, nt: -10, nk: 30, ft: 10, fk: 50, f: 'hurt' })], [50, 2, FLAT], [12, 3, P({ lean: 50, nt: 40, nk: 110, ft: 60, fk: 110, f: 'hurt' })], [6, 1, P({})]]);

  // ---------- Besondere Gegnerangriffe (Ausholphase länger, damit man reagieren kann) ----------
  def('haymaker', [[18, 4, P({ na: -96, ne: 60, tw: -1.1, lean: -8, x: -6, fa: 80, fe: 40, nk: 34 })], [8, 1, P({ na: -108, ne: 60, tw: -1.2, lean: -12, x: -8, fa: 84, fe: 40, nk: 36 })], [4, 1, P({ na: 92, ne: 4, tw: 1.3, hip: .8, lean: 34, x: 14, nt: -46, nk: 10, ft: 50, fk: 44, fa: 0, fe: 60, f: 'shout' }), 'h'], [7, 1, P({ na: 70, ne: 10, tw: 1.3, hip: .8, lean: 40, x: 15, nt: -46, nk: 12, ft: 52, fk: 48, fa: 0, fe: 60, f: 'shout' }), 'h'], [18, 3, P({})]]);
  def('eJab', [[13, 3, P({ fa: 4, fe: 124, tw: .5, lean: 2, x: -4 })], [3, 1, P({ fa: 94, fe: -6, tw: -.95, lean: 18, x: 8, f: 'shout', nt: -30 }), 'h'], [4, 1, P({ fa: 97, fe: -4, tw: -.95, lean: 18, x: 8, f: 'shout', nt: -30 }), 'h'], [10, 2, P({})]]);
  def('combo3', [[14, 3, P({ fa: 4, fe: 124, tw: .5, lean: 2, x: -4 })], [4, 1, P({ fa: 94, fe: -6, tw: -.95, lean: 18, x: 7, f: 'shout' }), 'h'], [6, 1, P({ na: -40, ne: 100, tw: -.6, lean: 10, x: 6 })], [4, 1, P({ na: 100, ne: -8, tw: 1.1, lean: 24, x: 13, nt: -34, nk: 8, f: 'shout' }), 'h'], [8, 2, P({ na: -10, ne: 80, nt: 4, nk: 66, ft: 50, fk: 78, lean: 26, tw: -.5, x: 12 })], [4, 1, P({ na: 134, ne: 40, tw: 1.1, lean: -4, x: 18, y: 4, nt: -20, nk: 4, ft: 20, fk: 6, tip: 1, f: 'shout' }), 'h'], [5, 1, P({ na: 150, ne: 26, tw: 1.1, lean: -8, x: 18, y: 6, nt: -20, nk: 4, ft: 22, fk: 10, tip: 1, f: 'shout' }), 'h'], [18, 3, P({})]]);
  def('eLow', [[16, 4, P({ nt: -50, nk: 60, ft: 22, fk: 34, tw: -.8, lean: 20, x: -4 })], [4, 1, P({ nt: 58, nk: 6, ft: 4, fk: 16, lean: -6, tw: .8, hip: 1, x: 8, na: -34, f: 'shout' }), 'h'], [4, 1, P({ nt: 62, nk: 6, ft: 4, fk: 16, lean: -8, tw: .8, hip: 1, x: 8, na: -34, f: 'shout' }), 'h'], [14, 3, P({})]]);
  def('eHigh', [[17, 4, P({ nt: 78, nk: 120, ft: 0, fk: 14, lean: -10, na: 0, ne: 90, x: -3 })], [4, 1, P({ nt: 122, nk: 2, ft: -6, fk: 2, lean: -36, hip: 1.2, x: 9, na: -30, ne: 50, f: 'shout', head: 20 }), 'h'], [6, 1, P({ nt: 126, nk: 0, ft: -6, fk: 2, lean: -38, hip: 1.2, x: 9, na: -30, ne: 50, f: 'shout', head: 20 }), 'h'], [16, 3, P({})]]);
  def('bat', [[18, 4, P({ na: 176, ne: 30, tw: -.6, lean: -8, x: -4, wp: 40 })], [4, 1, P({ na: 80, ne: -6, tw: 1.1, lean: 30, x: 10, nt: -34, nk: 10, ft: 44, fk: 36, wp: 20, f: 'shout' }), 'h'], [6, 1, P({ na: 46, ne: -4, tw: 1.1, lean: 36, x: 11, nt: -34, nk: 12, ft: 46, fk: 40, wp: 6, f: 'shout' }), 'h'], [16, 3, P({})]]);
  def('throw', [[18, 4, P({ na: 188, ne: 34, fa: 160, fe: 30, lean: -16, tw: -.4, nk: 40, x: -4 })], [4, 1, P({ na: 92, ne: 0, fa: 88, fe: 0, lean: 34, tw: .8, x: 8, nt: -36, nk: 8, ft: 40, f: 'shout' }), 'h'], [8, 1, P({ na: 64, ne: 0, fa: 60, fe: 0, lean: 40, tw: .8, x: 8, nt: -36, nk: 8, ft: 42, f: 'shout' })], [16, 3, P({})]]);
  def('slam', [[20, 4, P({ na: 170, ne: 14, fa: 164, fe: 14, lean: -14, nk: 20, y: 2, f: 'shout' })], [6, 1, P({ na: 176, ne: 20, fa: 170, fe: 20, lean: -18, nk: 20, y: 4, f: 'shout' })], [4, 1, P({ na: 40, ne: 0, fa: 44, fe: 0, lean: 58, nt: 0, nk: 70, ft: 56, fk: 82, x: 8, f: 'shout' }), 'h'], [10, 1, P({ na: 34, ne: 0, fa: 38, fe: 0, lean: 60, nt: 0, nk: 72, ft: 58, fk: 86, x: 8, f: 'shout' })], [18, 3, P({})]]);
  def('stomp', [[18, 4, P({ nt: 104, nk: 100, ft: -4, fk: 6, lean: -14, na: -30, ne: 60, fa: 30, fe: 60, f: 'shout' })], [4, 1, P({ nt: 40, nk: 40, ft: -26, fk: 10, lean: 24, na: 20, ne: 50, x: 6, f: 'shout' }), 'h'], [10, 1, P({ nt: 42, nk: 46, ft: -26, fk: 14, lean: 28, na: 20, ne: 50, x: 6, f: 'shout' })], [14, 3, P({})]]);
  def('crouch', [[8, 3, P({ lean: 36, nt: 16, nk: 90, ft: 60, fk: 104, na: -30, ne: 30, fa: -20, fe: 40 })], [30, 1, P({ lean: 38, nt: 16, nk: 94, ft: 62, fk: 108, na: -36, ne: 30, fa: -26, fe: 40 })]]);
  def('flop', [[6, 2, P({ rot: 40, abs: 34, na: 160, ne: 0, fa: 150, fe: 0 })], [60, 1, P({ rot: 84, abs: 32, lean: -10, head: -20, nt: -20, nk: 40, ft: -8, fk: 50, na: 150, ne: 10, fa: 130, fe: 14, f: 'shout' }), 'h']]);
  def('dropkick', [[6, 2, P({ nt: 60, nk: 100, ft: 60, fk: 104, lean: 10 })], [60, 1, P({ nt: 70, nk: 0, ft: 48, fk: 116, lean: -8, na: -40, ne: 40, fa: 90, fe: 30, f: 'shout' }), 'h']]);
  cyc('charge', 6, 20, a => P({ lean: 48, head: -26, nt: 8 + 50 * sin(a), nk: 24 + 80 * max(0, cos(a + .25)), ft: 8 - 50 * sin(a), fk: 24 + 80 * max(0, -cos(a + .25)), tw: .8, na: 40, ne: 90, fa: -40, fe: 60, f: 'shout', y: 2 * Math.abs(cos(a)) }));
  cyc('spin', 6, 16, a => P({ nt: 92, nk: 2, ft: 0, fk: 10, lean: -14, hip: 1.2 * cos(a), na: -60 * cos(a), ne: 10, fa: 80 * cos(a), fe: 10, f: 'shout', flip: a > 1.5 && a < 4.6 ? 1 : 0, y: 2 * Math.abs(sin(a)) }));

  for (const a of Object.values(A)) a.frames.forEach((f, i) => { if (f.p.wave === undefined) f.p.wave = sin(i * 1.7); });

  /** Bildnummer zu einem Animationszeitpunkt. */
  OM.frameAt = function (name, t) {
    const a = A[name]; if (a.loop) t = ((t % a.total) + a.total) % a.total;
    for (let i = 0, s = 0; i < a.frames.length; i++) { s += a.frames[i].d; if (t < s) return i; }
    return a.frames.length - 1;
  };
  OM.POSE = { ST, P, mix };
})(globalThis.OM);
