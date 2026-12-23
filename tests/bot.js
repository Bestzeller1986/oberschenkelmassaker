// Spielt die Story ohne Bildschirm durch: ein Bot mit menschlicher Reaktionszeit.
const OM = require('./node-env.js')(), I = OM.IN;
function bot(w, st, skill) {
  const P = w.player, foes = w.enemies.filter(e => !e.dead && !(e.gag && e.state === 'script')); let t = null, m = 1e9;
  for (const e of foes) { const d = Math.abs(e.x - P.x); if (d < m) { m = d; t = e; } }
  st.n = (st.n || 0) + 1;
  if (st.hold > 0) { st.hold--; return st.keep; }
  const go = (b, n) => { st.keep = b; st.hold = n - 1; return b; };
  const R = Math.random;
  const pit = w.pits.find(q => P.x > q[0] - 46 && P.x < q[1]);
  if (!t || (m > 420 && !w.lock)) {
    if (pit) { if (P.ground) return go(I.R | I.SPRINT | I.JUMP, 14); if (P.vy > 2 && P.y > 215 && P.jumps < 2) return go(I.R | I.JUMP, 10); return I.R; }
    return I.R;
  }
  const dir = t.x > P.x ? I.R : I.L, busy = (t.state === 'move' && t.moveId !== st.seen) || t.act;
  if (busy && m < 150 && R() < skill * .09) { st.seen = t.moveId; return R() < .6 ? go(I.D | 0, 20) : go(dir | I.DODGE, 3); }
  if (P.state === 'hurt' || P.state === 'fly') return 0;
  if (m > 54) { if (pit && P.ground) return go(dir | I.JUMP, 12); return dir; }
  if (t.state === 'lie' && !w.enemies.some(e => e.final)) return R() < .5 ? 0 : (dir === I.R ? I.L : I.R);
  const q = R();
  if (P.energy > 35 && q < .22) return go(dir | I.SPEC, 2);
  if (q < .6) return go(st.n % 2 ? dir | I.PUNCH : 0, 2);
  return go(st.n % 2 ? dir | I.KICK : 0, 3);
}
const diff = +(process.argv[2] || 1), runs = +(process.argv[3] || 3), skill = +(process.argv[4] || 1);
for (let l = 0; l < OM.LEVELS.length; l++) {
  let out = [];
  for (let r = 0; r < runs; r++) {
    const w = new OM.StoryWorld(l, { diff, seed: 100 + r, lives: 99 }), st = {}; let end = '', n = 0, bossAt = 0, max = 60 * 60 * 14;
    while (n++ < max && !end) { w.tick(bot(w, st, skill)); if (w.cut) { w.endCut(); bossAt = w.time; } for (const e of w.drain()) { if (e.type === 'levelend' || e.type === 'gameover') end = e.type; } for (const a of w.actors()) if (!isFinite(a.x + a.y + a.hp + a.vx)) throw new Error('NaN ' + a.kind + a.state); }
    out.push(end ? `${(w.time / 60 | 0)}s boss ${((w.time - bossAt) / 60 | 0)}s tode ${99 - w.lives} ${w.player.score} k${w.player.maxCombo}` : `FEST x=${w.player.x | 0} foes=${w.enemies.map(e => e.kind + '/' + e.state + '@' + (e.x | 0) + ',' + (e.y | 0))} wave=${JSON.stringify(w.wave)}`);
  }
  console.log(OM.LEVELS[l].id.padEnd(10), out.join(' | '));
}
