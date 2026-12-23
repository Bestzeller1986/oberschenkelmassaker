/* Namensraum und zentrale Konstanten. Alle Dateien sind klassische Skripte,
 * damit das Spiel auch per Doppelklick auf index.html (file://) startet. */
(function (root) {
  const OM = root.OM = root.OM || {};
  OM.VERSION = '1.3.0';
  OM.H = 360;             // sichtbare Höhe in Pixel-Art-Pixeln
  OM.MIN_W = 480;         // 4:3 (iPad)
  OM.MAX_W = 872;         // 21:9-Monitore und sehr breite Handys
  OM.ZOOM = 2;            // Canvas-Pixel je Pixel-Art-Pixel
  OM.TICK = 1000 / 60;    // feste Logik-Schrittweite
  OM.GROUND = 300;        // Bodenlinie in Weltkoordinaten
  OM.FONT = '"Barlow Semi Condensed", "Trebuchet MS", sans-serif';
  OM.COMIC = 'Bangers, Impact, sans-serif';

  OM.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  OM.lerp = (a, b, t) => a + (b - a) * t;
  OM.sign = v => (v < 0 ? -1 : 1);
  OM.pick = a => a[Math.floor(Math.random() * a.length)];
  OM.rnd = (a, b) => a + Math.random() * (b - a);
  /** Kleiner deterministischer Zufall für Kulissen. */
  OM.seeded = seed => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})(typeof window !== 'undefined' ? window : globalThis);
