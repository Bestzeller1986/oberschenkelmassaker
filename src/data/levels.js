/* Level: Länge, Plattformen, Gruben, Requisiten, Gefahren, Gegnerwellen, Boss.
 * Wellen: "typ:seite" – l/r von links/rechts, d von oben, k aus einem Container. */
(function (OM) {
  const P = (x, y, w, k) => ({ x, y, w, k });
  OM.LEVELS = [
    { id: 'strasse', name: 'LUDWIGSBURGER STRASSE 11', sub: 'Matzes Revier wird belagert', theme: 'strasse', music: 'level1', len: 3500, par: 210,
      say: 'start1', pits: [[1640, 1735]],
      plats: [P(612, 257, 112, 'car'), P(1130, 257, 112, 'car'), P(1395, 236, 70, 'scaffold'), P(1475, 190, 90, 'scaffold'), P(1770, 236, 80, 'scaffold'), P(2190, 257, 112, 'car'), P(2320, 226, 130, 'van'), P(2760, 257, 112, 'car')],
      props: [['bin', 470], ['bin', 494], ['crate', 900], ['bin', 1040], ['crate', 1300], ['bin', 1880], ['bin', 1904], ['crate', 2080], ['bin', 2520], ['crate', 2700], ['bin', 2960]],
      pick: [['espresso', 1510, 168], ['knie', 1688, 170], ['knie', 2385, 130], ['pflaster', 2660], ['brezel', 3010], ['knie', 1186, 150]],
      gags: [{ x: 430, k: 'shout', t: 'schlaeger' }, { x: 1010, k: 'trip', t: 'schlaeger', bin: 1040 }, { x: 1960, k: 'flee', t: 'flitzer' }],
      waves: [{ x: 330, g: ['schlaeger:r'] }, { x: 760, g: ['schlaeger:r schlaeger:l', 'schlaeger:r'] }, { x: 1230, g: ['flitzer:r schlaeger:r', 'flitzer:l'] }, { x: 1960, g: ['schlaeger:r flitzer:l', 'schlaeger:r schlaeger:l'] }, { x: 2470, g: ['treter:r', 'schlaeger:l flitzer:r', 'treter:l'] }],
      boss: { x: 3200, t: 'baron' } },
    { id: 'hinterhof', name: 'DIE HINTERHOF-HÖLLE', sub: 'Garagen, Gestank und Geballer', theme: 'hinterhof', music: 'level2', len: 3900, par: 250,
      say: 'start2', pits: [[1560, 1640], [2540, 2640]],
      plats: [P(380, 214, 250, 'garage'), P(690, 246, 96, 'dumpster'), P(1120, 246, 96, 'dumpster'), P(1240, 206, 230, 'garage'), P(1672, 238, 70, 'pallets'), P(2050, 246, 96, 'dumpster'), P(2170, 208, 260, 'garage'), P(2560, 226, 62, 'plank'), P(2900, 246, 96, 'dumpster'), P(3010, 196, 90, 'pallets')],
      props: [['bin', 560], ['bin', 584], ['crate', 860], ['bin', 1020], ['crate', 1500], ['bin', 1820], ['crate', 1846], ['bin', 2100], ['crate', 2480], ['bin', 2760], ['bin', 2784], ['crate', 3120]],
      pick: [['espresso', 500, 190], ['knie', 440, 120], ['pflaster', 1350, 182], ['knie', 1600, 176], ['brezel', 2290, 184], ['knie', 3055, 140], ['magnesium', 2860]],
      hazards: [{ k: 'steam', x: 1050, per: 190, on: 70, ph: 0 }, { k: 'steam', x: 1780, per: 170, on: 66, ph: 40 }, { k: 'steam', x: 2700, per: 170, on: 70, ph: 90 }],
      gags: [{ x: 820, k: 'shout2', t: 'gang' }],
      waves: [{ x: 400, g: ['gang:r schlaeger:l', 'gang:r'] }, { x: 930, g: ['werfer:r', 'gang:l flitzer:r'] }, { x: 1360, g: ['dodger:r', 'gang:l dodger:r'] }, { x: 1930, g: ['werfer:r gang:l', 'flitzer:r flitzer:l', 'dodger:r'] }, { x: 2380, g: ['gang:d gang:d', 'werfer:r dodger:l'] }, { x: 2990, g: ['treter:r dodger:l', 'gang:r werfer:l', 'flitzer:r dodger:d'] }],
      boss: { x: 3600, t: 'toni' } },
    { id: 'studio', name: 'DAS KICKBOX-STUDIO', sub: 'Wo der Schweiß die Fenster putzt', theme: 'studio', music: 'level3', len: 3700, par: 260,
      say: 'start3', pits: [],
      plats: [P(700, 262, 300, 'ring'), P(1310, 240, 80, 'box'), P(1420, 196, 80, 'box'), P(1990, 262, 320, 'ring'), P(2590, 240, 80, 'box'), P(2700, 200, 120, 'box')],
      props: [['crate', 420], ['dummy', 600], ['crate', 1180], ['dummy', 1560], ['crate', 1860], ['dummy', 2440], ['crate', 2540], ['crate', 2960], ['dummy', 3060]],
      pick: [['espresso', 1460, 172], ['knie', 850, 150], ['pflaster', 1720], ['knie', 2150, 128], ['brezel', 2760, 176], ['knie', 1890, 150], ['magnesium', 3000]],
      hazards: [{ k: 'bag', x: 1090, y: 96, len: 130, amp: 1, spd: .042, ph: 0 }, { k: 'bag', x: 1200, y: 96, len: 130, amp: 1, spd: .042, ph: 1.6 }, { k: 'bag', x: 1770, y: 96, len: 134, amp: .9, spd: .05, ph: 0 }, { k: 'belt', x: 1590, w: 80, v: -1.2 }, { k: 'belt', x: 2380, w: 150, v: -1.35 }, { k: 'bag', x: 2480, y: 96, len: 130, amp: 1.1, spd: .052, ph: .8 }, { k: 'bag', x: 2900, y: 96, len: 134, amp: 1.1, spd: .055, ph: 0 }],
      gags: [{ x: 560, k: 'shout3', t: 'treter' }],
      waves: [{ x: 440, g: ['boxer:r', 'treter:l'] }, { x: 850, g: ['treter:r boxer:l', 'springer:d'] }, { x: 1440, g: ['springer:r springer:l', 'boxer:r'] }, { x: 2150, g: ['protz:r', 'boxer:l treter:r', 'springer:d'] }, { x: 2700, g: ['boxer:r boxer:l', 'dodger:r springer:l', 'protz:r'] }],
      boss: { x: 3380, t: 'siggi' } },
    { id: 'nacht', name: 'NACHT DER SCHMERZENDEN GELENKE', sub: 'Das Wetter schlägt um. Matze spürt es im Knie.', theme: 'nacht', music: 'level4', len: 4200, par: 290, joints: true,
      say: 'start4', pits: [[1130, 1215], [2280, 2370], [2440, 2520]],
      plats: [P(520, 257, 112, 'car'), P(1010, 240, 90, 'scaffold'), P(1250, 236, 80, 'scaffold'), P(1700, 257, 112, 'car'), P(1840, 222, 130, 'shelter'), P(2374, 246, 62, 'plank'), P(2900, 222, 130, 'shelter'), P(3260, 257, 112, 'car')],
      props: [['bin', 430], ['crate', 760], ['bin', 1340], ['crate', 1600], ['bin', 2060], ['crate', 2200], ['bin', 2720], ['bin', 2744], ['crate', 3180]],
      pick: [['magnesium', 640], ['pflaster', 1295, 212], ['knie', 1172, 150], ['espresso', 1905, 198], ['knie', 2405, 150], ['brezel', 2965, 198], ['magnesium', 2600], ['pflaster', 3420], ['knie', 3316, 150]],
      hazards: [{ k: 'car', x: 560, w: 480, per: 420 }, { k: 'steam', x: 1500, per: 180, on: 70, ph: 0 }, { k: 'car', x: 1450, w: 700, per: 460 }, { k: 'steam', x: 2590, per: 160, on: 70, ph: 50 }, { k: 'car', x: 2650, w: 800, per: 400 }],
      gags: [{ x: 660, k: 'flee', t: 'schlaeger' }],
      waves: [{ x: 400, g: ['flitzer:r flitzer:l', 'gang:r boxer:l'] }, { x: 860, g: ['springer:r dodger:l', 'boxer:r'] }, { x: 1560, g: ['protz:r', 'flitzer:l springer:r', 'treter:l'] }, { x: 2060, g: ['werfer:r boxer:l', 'dodger:r dodger:l'] }, { x: 2800, g: ['protz:r springer:l', 'boxer:r gang:l'] }, { x: 3330, g: ['treter:r boxer:l', 'protz:l flitzer:r', 'springer:d dodger:r'] }],
      boss: { x: 3900, t: 'arthrose' } },
    { id: 'finale', name: 'DAS FINALE MASSAKER', sub: 'Über den Dächern wartet der Quadfather', theme: 'finale', music: 'level5', len: 3700, par: 320,
      say: 'start5', pits: [[560, 660], [1100, 1210], [1660, 1780], [2380, 2490]],
      plats: [P(330, 250, 70, 'chimney'), P(600, 244, 40, 'plank'), P(860, 232, 110, 'vent'), P(1130, 222, 56, 'plank'), P(1400, 236, 90, 'vent'), P(1510, 190, 110, 'vent'), P(1690, 240, 60, 'plank'), P(2100, 236, 110, 'vent'), P(2410, 236, 52, 'plank'), P(2680, 230, 110, 'vent')],
      props: [['crate', 470], ['crate', 800], ['bin', 1040], ['crate', 1330], ['bin', 1890], ['crate', 2020], ['crate', 2330], ['bin', 2620], ['crate', 2860]],
      pick: [['espresso', 910, 206], ['knie', 1158, 140], ['pflaster', 1560, 166], ['knie', 1720, 150], ['magnesium', 2150, 212], ['brezel', 2740, 206], ['knie', 2436, 140], ['espresso', 2900], ['pflaster', 2930]],
      hazards: [{ k: 'wind', x: 520, w: 800, per: 420, on: 120, v: -.13 }, { k: 'bolt', x: 1250, w: 420, per: 210 }, { k: 'wind', x: 1600, w: 950, per: 380, on: 130, v: -.14 }, { k: 'bolt', x: 1850, w: 500, per: 170 }, { k: 'bolt', x: 2520, w: 380, per: 170 }],
      gags: [],
      waves: [{ x: 420, w: 200, g: ['boxer:r treter:l', 'springer:d'] }, { x: 880, w: 200, g: ['gang:r dodger:l', 'springer:d boxer:r'] }, { x: 1440, w: 210, g: ['protz:r flitzer:l', 'dodger:d boxer:r'] }, { x: 2080, w: 270, g: ['protz:r protz:l', 'springer:d springer:d', 'werfer:r treter:l'] }, { x: 2740, w: 240, g: ['boxer:r boxer:l', 'dodger:r treter:l', 'protz:d gang:r'] }],
      boss: { x: 3380, t: 'quad' } }
  ];
  OM.DIFF = [
    { name: 'GEMÜTLICH', sub: 'Für Leute mit Rücken', pow: .5, hp: .8, iq: 0, calm: 1.5, tok: 0, mul: .7 },
    { name: 'MATZE-MODUS', sub: 'So wie früher', pow: .64, hp: .95, iq: .06, calm: 1.15, tok: 0, mul: 1 },
    { name: 'OBERSCHENKELHÖLLE', sub: 'Morgen ist Muskelkater', pow: 1.15, hp: 1.15, iq: .3, calm: .8, tok: 1, mul: 1.5 }
  ];
  OM.RANKS = [['WADENWICKEL', '#9aa4b8'], ['KNIESTRUMPF', '#8fd0a0'], ['STRAMMER SCHENKEL', '#6fc3ff'], ['MUSKELFASERRISS', '#ffb43a'], ['OBERSCHENKELMASSAKER', '#ff4a4a']];
})(globalThis.OM);
