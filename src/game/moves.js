/* Angriffsdaten. Reichweiten relativ zu den Füßen: box = [vorne von, bis, Höhe von, bis].
 * Der Zeitpunkt des Treffers steckt in der gleichnamigen Animation (anims.js). */
(function (OM) {
  // hit: dmg, kx/ky Rückstoß (ky > 0 schleudert hoch), stun, stop = Trefferpause, r = Reaktion
  const H = (dmg, kx, ky, r, o = {}) => Object.assign({ dmg, kx, ky, r, stun: 18, stop: 4, sfx: 'hit' }, o);
  OM.MOVES = {
    // ---- Matze und Duell-Kämpfer ----
    punchL: { name: 'Linker Haken', box: [4, 58, 40, 86], hits: [H(6, 1.6, 0, 'Hi', { stop: 3, sfx: 'punch' })], next: { p: 'punchR', k: 'lowkick' } },
    punchR: { name: 'Rechter Haken', box: [4, 58, 40, 88], hits: [H(8, 2.2, 0, 'Hi', { stop: 4, sfx: 'punch2' })], next: { p: 'uppercut', k: 'doublekick' } },
    uppercut: { name: 'Kinnhaken', box: [0, 48, 30, 118], hits: [H(12, 1.8, 7.4, 'Hi', { stop: 7, sfx: 'heavy', shake: 3, word: 1 })], next: {} },
    liver: { name: 'Leberhaken', anim: 'punchR', box: [4, 58, 26, 80], hits: [H(12, 3.2, 0, 'Mid', { stop: 6, stun: 30, sfx: 'heavy', word: 1 })], next: { k: 'highkick' }, rate: .8 },
    frontkick: { name: 'Frontkick', box: [6, 74, 28, 66], hits: [H(9, 3.4, 0, 'Mid', { stop: 5, sfx: 'kick' })], next: { k: 'lowkick', p: 'punchR' } },
    lowkick: { name: 'Low Kick', box: [4, 66, 4, 52], hits: [H(8, 1.2, 0, 'Low', { stop: 5, sfx: 'slap', low: 1 })], next: { k: 'highkick', p: 'punchL' } },
    highkick: { name: 'High Kick', box: [4, 66, 48, 122], hits: [H(15, 5.2, 4.6, 'Hi', { stop: 8, sfx: 'heavy', shake: 4, word: 1 })], next: {} },
    doublekick: { name: 'Doppelkick', box: [4, 72, 8, 112], hits: [H(7, 1, 0, 'Low', { stop: 5, sfx: 'slap', low: 1 }), H(13, 5, 5.4, 'Hi', { stop: 8, sfx: 'heavy', shake: 4, word: 1 })], next: {} },
    dashkick: { name: 'Fliegender Doppelkick', box: [0, 78, 14, 62], vel: [[4, 24, 6]], hits: [H(16, 6.4, 5, 'Mid', { stop: 8, sfx: 'heavy', shake: 5, word: 1 })], next: {} },
    ram: { name: 'Schulterrammbock', anim: 'charge', box: [-4, 40, 10, 88], vel: [[0, 18, 5.6]], active: [[3, 18]], total: 26, hits: [H(11, 5, 3.4, 'Mid', { stop: 7, sfx: 'heavy', shake: 3 })], next: { k: 'highkick' } },
    airpunch: { name: 'Hammerfaust', air: 1, box: [-4, 48, 0, 84], hits: [H(10, 2, -5, 'Hi', { stop: 6, sfx: 'punch2', spike: 1 })], next: {} },
    jumpkick: { name: 'Sprungkick', air: 1, box: [0, 66, 2, 58], hits: [H(12, 4.2, 2.6, 'Mid', { stop: 6, sfx: 'kick', shake: 2 })], next: {} },
    toss: { name: 'Schwabenschleuder', anim: 'throw', rate: 1.7, box: [0, 36, 10, 90], hits: [H(14, -6.4, 7, 'Mid', { stop: 10, sfx: 'throw', shake: 4, grab: 1, word: 1, label: 'SCHWABENSCHLEUDER!' })], next: {} },
    // ---- Spezialattacken ----
    thigh: { name: 'Oberschenkelschlag', rate: 1.3, cost: 35, special: 1, armor: 1, box: [-6, 92, 4, 80], vel: [[18, 26, 7]], cine: 14, hits: [H(42, 10.5, 7.6, 'Low', { stop: 16, slow: 30, sfx: 'thigh', shake: 12, breaker: 1, label: 'OBERSCHENKELSCHLAG!', big: 1, low: 1 })], next: {} },
    knee: { name: '46er-Kniehammer', rate: 1.2, cost: 20, special: 1, armor: 1, box: [-4, 50, 14, 104], vel: [[3, 14, 7]], hits: [H(24, 3, 9.4, 'Mid', { stop: 12, sfx: 'knee', shake: 7, breaker: 1, label: 'KNIEHAMMER!' })], next: {} },
    double: { name: 'Doppel-Oberschenkel', rate: 1.2, cost: 45, special: 1, armor: 1, box: [-8, 78, 4, 78], vel: [[8, 14, 3], [22, 28, 3]], back: 1, hits: [H(14, .6, 0, 'Low', { stop: 8, sfx: 'slap', low: 1, shake: 4 }), H(14, .6, 0, 'Low', { stop: 8, sfx: 'slap', low: 1, shake: 4 }), H(22, 8.6, 6.4, 'Low', { stop: 13, slow: 16, sfx: 'double', shake: 9, breaker: 1, label: 'DOPPEL-OBERSCHENKEL!' })], next: {} },
    rage: { name: 'Rentner-Rage', cost: 75, special: 1, armor: 1, inv: 1, box: [-6, 74, 4, 100], vel: [[18, 60, 1.9]], hits: [...Array.from({ length: 7 }, (_, i) => H(8, .3, 0, i % 3 ? 'Hi' : 'Low', { stop: 2, sfx: i % 2 ? 'kick' : 'slap', stun: 26, low: i % 3 ? 0 : 1 })), H(24, 9.4, 7, 'Hi', { stop: 13, slow: 18, sfx: 'heavy', shake: 9, breaker: 1, label: 'RENTNER-RAGE!' })], next: {} },
    back: { name: 'Rücken ist egal', cost: 30, special: 1, air: 1, armor: 1, inv: 1, box: [-46, 62, 0, 62], hits: [H(30, 6, 7, 'Mid', { stop: 11, sfx: 'back', shake: 9, breaker: 1, label: 'RÜCKEN IST EGAL!' })], next: {}, land: 'backland' },
    backland: { name: '', special: 1, box: [-70, 78, 0, 40], armor: 1, hits: [H(14, 4, 5, 'Low', { stop: 7, sfx: 'thud', shake: 8 })], next: {} },
    // ---- Gegner ----
    eJab: { box: [4, 58, 40, 86], hits: [H(6, 2, 0, 'Hi', { sfx: 'punch' })] },
    haymaker: { box: [4, 64, 24, 92], hits: [H(12, 4.4, 0, 'Hi', { stop: 6, stun: 24, sfx: 'heavy', shake: 3 })], vel: [[26, 31, 3]] },
    combo3: { box: [4, 58, 30, 104], hits: [H(5, .8, 0, 'Hi', { sfx: 'punch' }), H(6, .8, 0, 'Hi', { sfx: 'punch2' }), H(10, 3.6, 5.6, 'Hi', { stop: 7, sfx: 'heavy', shake: 4 })], vel: [[14, 18, 2], [24, 28, 2.4], [36, 40, 2]] },
    eLow: { box: [4, 66, 4, 50], hits: [H(8, 1.6, 0, 'Low', { stop: 5, sfx: 'slap' })] },
    eHigh: { box: [4, 68, 50, 120], hits: [H(12, 4.4, 4, 'Hi', { stop: 6, sfx: 'heavy', shake: 3 })] },
    bat: { box: [4, 82, 10, 98], hits: [H(13, 4.6, 0, 'Hi', { stop: 7, sfx: 'bat', shake: 3 })] },
    stab: { anim: 'punchR', rate: .5, box: [4, 84, 34, 84], hits: [H(10, 2, 0, 'Mid', { stop: 5, sfx: 'stab', poison: 1 })] },
    lob: { anim: 'throw', box: [0, 0, 0, 0], hits: [], shoot: 1 },
    slam: { box: [-10, 66, 0, 90], hits: [H(18, 5, 6, 'Mid', { stop: 9, sfx: 'heavy', shake: 8 })], shock: 1 },
    stomp: { box: [-10, 50, 0, 40], hits: [H(12, 3, 5, 'Low', { stop: 7, sfx: 'thud', shake: 8 })], shock: 2 },
    eThigh: { anim: 'thigh', rate: .72, special: 1, armor: 1, box: [-6, 92, 4, 80], cine: 0, hits: [H(30, 9, 7, 'Low', { stop: 14, sfx: 'thigh', shake: 11, label: 'QUADRIZEPS-QUITTUNG!' })], vel: [[26, 34, 4]] },
    eDouble: { anim: 'double', rate: .85, box: [-8, 76, 4, 78], back: 1, hits: [H(9, .6, 0, 'Low', { sfx: 'slap' }), H(9, .6, 0, 'Low', { sfx: 'slap' }), H(14, 6, 5, 'Mid', { stop: 8, sfx: 'heavy', shake: 5 })], vel: [[9, 16, 2.6], [24, 30, 2.6]] },
    eDash: { anim: 'dashkick', rate: .8, box: [0, 78, 14, 62], vel: [[6, 30, 5.6]], hits: [H(13, 5, 4.4, 'Mid', { stop: 7, sfx: 'kick', shake: 4 })] },
    breit: { name: 'Schrankwand', rate: 1.15, special: 1, armor: 1, box: [-6, 66, 8, 104], vel: [[23, 38, 9]], hits: [H(27, 9.5, 6.4, 'Mid', { stop: 13, slow: 18, sfx: 'heavy', shake: 10, breaker: 1, label: 'SCHRANKWAND!', big: 1 })] },
    // ---- Geli Fritz: ersetzt die gleichnamigen Grundangriffe, siehe OM.OWN ----
    gHieb: { name: 'Linealhieb', box: [4, 76, 26, 90], hits: [H(6, 1.6, 0, 'Hi', { stop: 3, sfx: 'slap' })], next: { p: 'punchR', k: 'lowkick' } },
    gRueck: { name: 'Rückseite beachten', box: [4, 78, 30, 104], hits: [H(8, 2.2, 0, 'Hi', { stop: 4, sfx: 'slap' })], next: { p: 'uppercut', k: 'doublekick' } },
    gStich: { name: 'Bleistiftstich', box: [6, 72, 34, 80], hits: [H(9, 3, 0, 'Mid', { stop: 5, sfx: 'stab' })], next: { k: 'lowkick', p: 'punchR' } },
    gBuch: { name: 'Doppelte Buchführung', box: [4, 80, 6, 120], hits: [H(7, 1, 0, 'Hi', { stop: 5, sfx: 'slap' }), H(13, 4.6, 5.6, 'Hi', { stop: 8, sfx: 'bat', shake: 4, word: 1 })], next: {} },
    strich: { name: 'Schlussstrich', anim: 'gStrich', rate: 1.2, special: 1, armor: 1, box: [-6, 96, 6, 96], vel: [[17, 30, 9]], hits: [H(28, 9, 6.6, 'Mid', { stop: 13, slow: 18, sfx: 'bat', shake: 9, breaker: 1, label: 'SCHLUSSSTRICH!', big: 1 })] },
    sumBin: { anim: 'taunt', total: 50, active: [], box: [0, 0, 0, 0], hits: [], summon: 1 }
  };
  for (const [k, m] of Object.entries(OM.MOVES)) {
    m.id = k; m.anim = m.anim || k;
    const a = OM.ANIMS[m.anim]; m.active = m.active || a.active; m.total = m.total || a.total; m.rate = m.rate || 1; m.next = m.next || null;
    m.lastActive = m.active.length ? m.active[m.active.length - 1][1] : 0;
  }
  /** Eigene Grundangriffe einer Figur: Standardangriff -> Ersatz. */
  OM.OWN = { geli: { punchL: 'gHieb', punchR: 'gRueck', frontkick: 'gStich', doublekick: 'gBuch' } };
  /** Fortlaufende Zustandsangriffe (Sprint, Sprung, Drehung). */
  OM.CONTACT = {
    charge: H(16, 6.5, 5, 'Mid', { stop: 8, sfx: 'heavy', shake: 6 }), flop: H(18, 5, 6, 'Mid', { stop: 9, sfx: 'thud', shake: 8 }),
    dropkick: H(10, 4, 3, 'Hi', { stop: 5, sfx: 'kick' }), roll: H(12, 5, 5, 'Low', { stop: 6, sfx: 'thud', shake: 4 }), spin: H(9, 4, 4, 'Mid', { stop: 5, sfx: 'kick', shake: 3 }),
    body: H(12, 4, 4, 'Mid', { stop: 5, sfx: 'thud', shake: 3 })
  };
  OM.PROJ = {
    bin: { r: 13, g: .32, spin: 9, hit: H(13, 4, 4, 'Hi', { stop: 6, sfx: 'clang', shake: 3 }), reflect: 1 },
    lid: { r: 9, g: 0, spin: 20, hit: H(8, 2.6, 0, 'Hi', { sfx: 'clang' }), reflect: 1 },
    bottle: { r: 6, g: .26, spin: 16, hit: H(7, 2, 0, 'Hi', { sfx: 'glass' }), reflect: 1 },
    syringe: { r: 7, g: 0, spin: 0, hit: H(8, 2, 0, 'Mid', { sfx: 'stab', poison: 1 }), reflect: 1 },
    ball: { r: 12, g: .3, spin: 7, bounce: .82, hit: H(11, 4, 3, 'Mid', { stop: 5, sfx: 'thud' }), reflect: 1 },
    shock: { r: 13, g: 0, spin: 0, ground: 1, hit: H(10, 2.6, 5, 'Low', { stop: 5, sfx: 'thud' }) },
    orb: { r: 10, g: 0, spin: 4, home: .045, hit: H(9, 2, 0, 'Hi', { sfx: 'zap' }), reflect: 1 },
    kickbin: { r: 14, g: .3, spin: 14, pierce: 1, hit: H(18, 5, 5, 'Mid', { stop: 5, sfx: 'clang', shake: 3 }) }
  };
})(globalThis.OM);
