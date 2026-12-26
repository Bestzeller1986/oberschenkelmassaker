// Duell: Computer gegen Computer (Balance) und Online-Abgleich mit Verzögerung und Paketverlust.
const OM = require('./node-env.js')(), assert = require('assert');
const R = id => OM.ROSTER.find(r => r.id === id);
function match(a, b, la, lb) { const w = new OM.DuelWorld(R(a), R(b)), A = new OM.CpuBrain(la), B = new OM.CpuBrain(lb); let n = 0; while (!w.done && n++ < 60 * 500) { w.tick(A.think(w, 0), B.think(w, 1)); w.drain(); } assert(w.done, 'Kampf endet nicht'); return [w.wins[0] > w.wins[1], n / 60]; }
if (process.argv[2] === 'balance') for (const r of OM.ROSTER) { let win = 0, t = 0; for (let i = 0; i < 20; i++) { const [x, s] = match(r.id, OM.pick(OM.ROSTER.filter(q => q !== r)).id, 2, 2); win += x; t += s; } console.log(r.id.padEnd(10), win * 5 + '%', (t / 20 | 0) + 's'); }
let hard = 0; for (let i = 0; i < 12; i++) hard += match('matze', 'matze', 3, 0)[0]; assert(hard >= 9, 'Schwer muss Leicht schlagen: ' + hard);
for (const [lat, loss] of [[2, 0], [6, .05], [11, .15]]) {
  const mk = () => new OM.DuelWorld(R('matze'), R('protz'), { seed: 5 }), qs = [[], []]; let now = 0;
  const S = [0, 1].map(i => new OM.Rollback(mk(), i, m => { if (m.t === 'fix' || Math.random() > loss) qs[1 - i].push([now + lat + (Math.random() * 3 | 0), JSON.stringify(m)]); }));
  const B = [new OM.CpuBrain(2), new OM.CpuBrain(2)], ev = [0, 0];
  for (now = 0; now < 60 * 80; now++) for (const i of [0, 1]) { if (i === 1 && now < 9) continue; qs[i] = qs[i].filter(([t, m]) => { if (t > now) return true; S[i].receive(JSON.parse(m)); return false; }); if (i === 1 && now === 2000) S[1].w.fighters[0].hp -= 7; ev[i] += S[i].advance(B[i].think(S[i].w, i)).filter(e => e.type === 'hit').length; }
  const c = Math.min(S[0].conf, S[1].conf, S[0].f - 1, S[1].f - 1) - 1; for (const s of S) if (s.back >= 0) s.resim();
  assert.strictEqual(S[0].sum(S[0].states[c]), S[1].sum(S[1].states[c]), 'Zustände laufen auseinander');
  console.log(`Verzögerung ${lat * 17} ms, Verlust ${loss * 100} %: ${S[0].f} Ticks, ${S[0].rolls} Korrekturen, Abgleiche ${S[0].fixes}, Treffer ${ev}`);
}
for (const r of OM.ROSTER) if (r.id !== 'matze' && r.id !== 'micha') assert(r.hp <= R('matze').hp - 5 && r.pow <= R('matze').pow - .05, r.id + ' ist stärker als die Hauptdarsteller');
assert(R('micha').hp > R('matze').hp && R('micha').pow > R('matze').pow, 'Micha ist der Kräftigere');
console.log('Duell-Tests bestanden');
