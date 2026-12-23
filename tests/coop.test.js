// Koop: zwei Figuren spielen alle Level durch (node tests/coop.test.js), dazu der Online-Abgleich mit Verzögerung und Paketverlust.
const OM = require('./node-env.js')(), assert = require('assert'), I = OM.IN;
/** Einfacher Mitspieler: hingehen, zuschlagen, Partner aufhelfen. */
function hand(w, P, s) {
  if (!P) return 0; if (s.t-- > 0) return s.b; const go = (b, n) => { s.b = b; s.t = n; return b; }, R = Math.random;
  if (w.cut) return go(R() < .5 ? I.PUNCH : 0, 4);
  const foes = w.enemies.filter(e => !e.dead && !(e.gag && e.state === 'script')), mate = w.fighters.find(f => f !== P), pit = w.pits.find(q => P.x > q[0] - 50 && P.x < q[1]); let t = null, m = 1e9; for (const e of foes) { const d = Math.abs(e.x - P.x); if (d < m) { m = d; t = e; } }
  if (mate && mate.dead && mate.state === 'lie' && !P.dead && (m > 80 || R() < .5)) { const d = mate.x - P.x; if (Math.abs(d) < 30) return go(0, 20); return pit ? go((d > 0 ? I.R : I.L) | I.JUMP, 14) : d > 0 ? I.R : I.L; }
  if (pit && (!t || m > 60)) return P.ground ? go(I.R | I.JUMP, 14) : P.vy > 2 && P.y > 215 && P.jumps < 2 ? go(I.R | I.JUMP, 10) : I.R;
  if (!t || m > 420 && !w.lock) return I.R; const dir = t.x > P.x ? I.R : I.L; if (m > 62) return go(dir, 3); const q = R();
  if (P.energy >= 36 && q < .3) return go(I.SPEC, 4); if (q < .35) return go(0, 26); return go(I.PUNCH, 22);
}
const opt = o => Object.assign({ diff: 1, lives: 99, heroes: ['matze', 'micha'], looks: ['matze', 'micha'] }, o), pl = (w, i) => w.fighters.find(f => f.no === i);
if (!process.argv[2] || process.argv[2] === 'story') OM.LEVELS.forEach((L, l) => {
  const w = new OM.StoryWorld(l, opt({ seed: 40 })), a = [new OM.Assist(), new OM.Assist()], s = [{ t: 0 }, { t: 0 }]; let n = 0, end = 0, help = 0;
  while (n++ < 60 * 700 && !end) { w.tick(...[0, 1].map(i => a[i].tick(hand(w, pl(w, i), s[i]), w, pl(w, i)))); if (w.cut) w.endCut(); for (const e of w.drain()) { if (e.type === 'levelend') end = 1; if (e.type === 'helped') help++; } }
  assert(end, L.id + ' endet nicht: ' + JSON.stringify([w.fighters.map(f => [f.x | 0, f.y | 0, f.state]), w.x0, w.x1, w.enemies.map(e => [e.kind, e.x | 0, e.state])])); console.log(L.id.padEnd(10), (w.time / 60 | 0) + 's', 'Leben weg', 99 - w.lives, 'aufgeholfen', help, 'Punkte', w.score);
});
// Speichern und Laden ändert nichts am Verlauf
{
  const A = new OM.StoryWorld(1, opt({ seed: 9 })), B = new OM.StoryWorld(1, opt({ seed: 9 })), s = [{ t: 0 }, { t: 0 }], as = [new OM.Assist(), new OM.Assist()];
  for (let n = 0; n < 60 * 60; n++) { const i = [0, 1].map(k => as[k].tick(hand(A, pl(A, k), s[k]), A, pl(A, k))); const st = A.save(); A.tick(...i); if (n % 3 === 0) { A.load(st); A.tick(...i); } B.tick(...i); if (A.cut) { A.endCut(); B.endCut(); } A.drain(); B.drain(); if (n % 50 === 0) assert.strictEqual(JSON.stringify(A.save()), JSON.stringify(B.save()), 'Laden verändert den Verlauf bei ' + n); }
  let t = process.hrtime.bigint(); for (let i = 0; i < 500; i++) A.load(A.save()); console.log('Sichern und Laden', (Number(process.hrtime.bigint() - t) / 5e8).toFixed(3) + ' ms');
}
for (const [lat, loss, l] of [[3, 0, 0], [7, .06, 3], [11, .12, 1]]) {
  const qs = [[], []]; let now = 0; const S = [0, 1].map(i => new OM.Rollback(new OM.StoryWorld(l, opt({ seed: 5, mode: 'online', me: i })), i, m => { if (m.t === 'fix' || Math.random() > loss) qs[1 - i].push([now + lat + (Math.random() * 3 | 0), JSON.stringify(m)]); }));
  const h = [{ t: 0 }, { t: 0 }], as = [new OM.Assist(), new OM.Assist()], k = [0, 0]; let tm = 0;
  for (now = 0; now < 60 * 90; now++) for (const i of [0, 1]) { qs[i] = qs[i].filter(([t, m]) => { if (t > now) return true; S[i].receive(JSON.parse(m)); return false; }); if (i && now === 1500) S[1].w.fighters[0].hp -= 9; const w = S[i].w, t = performance.now(); k[i] += S[i].advance(as[i].tick(hand(w, pl(w, i), h[i]), w, pl(w, i))).filter(e => e.type === 'hit').length; tm += performance.now() - t; }
  const c = Math.min(S[0].conf, S[1].conf, S[0].f - 1, S[1].f - 1) - 1; for (const s of S) if (s.back >= 0) s.resim(); assert.strictEqual(S[0].sum(S[0].states[c]), S[1].sum(S[1].states[c]), 'Zustände laufen auseinander');
  console.log(`Level ${l + 1}, Verzögerung ${lat * 17} ms, Verlust ${loss * 100} %: ${S[0].f} Ticks, ${S[0].rolls} Korrekturen, Abgleiche ${S[0].fixes}, Treffer ${k}, ${(tm / now / 2).toFixed(2)} ms je Tick, Abgleich ${JSON.stringify(S[0].states[c]).length / 1000 | 0} kB`);
}
console.log('Koop-Tests bestanden');
