// Spielt die Story mit der einfachen Steuerung: hinlaufen, Angriff, Spezial, manchmal loslassen.
const OM = require('./node-env.js')(), I = OM.IN;
function hand(w, s) {
  const P = w.player; if (s.t-- > 0) return s.b; const foes = w.enemies.filter(e => !e.dead && !(e.gag && e.state === 'script')); let t = null, m = 1e9; for (const e of foes) { const d = Math.abs(e.x - P.x); if (d < m) { m = d; t = e; } }
  const go = (b, n) => { s.b = b; s.t = n; return b; }, pit = w.pits.find(q => P.x > q[0] - 50 && P.x < q[1]);
  if (pit && (!t || m > 60)) return P.ground ? go(I.R | I.JUMP, 14) : P.vy > 2 && P.y > 215 && P.jumps < 2 ? go(I.R | I.JUMP, 10) : I.R;
  if (!t || m > 420 && !w.lock) return I.R; const dir = t.x > P.x ? I.R : I.L; if (m > 62) return go(dir, 3); const q = Math.random();
  if (P.energy >= 35 && q < .3) return go(I.SPEC, 4); if (q < s.rest) return go(0, 26); return go(q < .8 ? I.PUNCH : I.KICK, 22);
}
const diff = +(process.argv[2] || 1), runs = +(process.argv[3] || 3), rest = process.argv[4] === undefined ? .3 : +process.argv[4];
OM.LEVELS.forEach((L, l) => {
  const out = []; for (let r = 0; r < runs; r++) { const w = new OM.StoryWorld(l, { diff, seed: 40 + r, lives: 99, hero: process.env.HERO, look: process.env.HERO }), a = new OM.Assist(), s = { t: 0, rest }; let n = 0, end = ''; const mv = {}; while (n++ < 60 * 600 && !end) { w.tick(a.tick(hand(w, s), w, w.player)); if (w.cut) w.endCut(); if (w.player.state === 'move') mv[w.player.move] = 1; for (const e of w.drain()) if (e.type === 'levelend') end = 1; } out.push(end ? `${w.time / 60 | 0}s tode ${99 - w.lives} k${w.player.maxCombo} ${Object.keys(mv).length} Techniken` : `FEST x=${w.player.x | 0} ${w.enemies.map(e => e.kind + e.state + (e.x | 0))}`); } console.log(L.id.padEnd(10), out.join(' | '));
});
