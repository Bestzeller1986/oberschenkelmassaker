/* Duell 1 gegen 1: Runden, Zeit, Computergegner und Zustandssicherung für Online-Rollback. */
(function (OM) {
  const I = OM.IN;
  // Matze und Micha sind die Hauptdarsteller: bei Kraft und Leben liegt niemand über ihnen. Prüft tests/duel.test.js.
  // Jeder Duell-Kämpfer hat eine eigene Hauptattacke (kit) auf der Spezialtaste.
  OM.ROSTER = [
    { id: 'matze', name: 'MATZE', look: 'matze', kit: null, sp: 'Oberschenkelschlag', hp: 110, spd: 1.03, pow: 1.06, weight: 1, info: 'Der Meister. Die besten Oberschenkel der Stadt, und das weiß er.' },
    { id: 'micha', name: 'MICHA', look: 'micha', kit: 'breit', sp: 'Schrankwand', hp: 116, spd: 1.05, pow: 1.09, weight: 1.15, info: 'Einen Kopf größer als Matze, stärker und etwas flotter. Dreimal die Woche pumpen. Humpelt noch vom letzten Mal, trifft aber wie ein Schrank.' },
    { id: 'geli', name: 'GELI FRITZ', look: 'geli', kit: 'strich', sp: 'Schlussstrich', hp: 85, spd: 1.05, pow: .88, weight: .85, info: 'Generalin der Buchhaltung. Lineal, Bleistift, Kippe. Digital ist ihr egal, ihr Kreuz macht sie mit Tinte.' },
    { id: 'schlaeger', name: 'STRASSENSCHLÄGER', look: 'schlaeger', kit: 'haymaker', sp: 'Schwinger', hp: 104, spd: 1, pow: .99, weight: 1.1, info: 'Einfach, ehrlich, Faust.' },
    { id: 'flitzer', name: 'FLITZER', look: 'flitzer', kit: 'eDash', sp: 'Blitzflug', hp: 101, spd: 1.3, pow: .99, weight: .85, info: 'Schnell weg, schnell wieder da.' },
    { id: 'protz', name: 'MUSKELPROTZ', look: 'protz', kit: 'slam', sp: 'Bodenschelle', hp: 102, spd: 0.8, pow: .98, weight: 1.4, info: 'Langsam. Dafür tut alles weh.' },
    { id: 'treter', name: 'TRETER', look: 'treter', kit: 'eDouble', sp: 'Drehtritt', hp: 98, spd: 1.08, pow: .97, weight: .95, info: 'Kickt öfter, als er denkt.' },
    { id: 'boxer', name: 'BOXER', look: 'boxer', kit: 'combo3', sp: 'Dreierkombo', hp: 102, spd: 1.08, pow: .99, weight: 1, info: 'Drei Schläge, eine Meinung.' },
    { id: 'springer', name: 'SPRINGER', look: 'springer', kit: 'eDash', sp: 'Sprungangriff', hp: 101, spd: 1.2, pow: .98, weight: .85, info: 'Bodenkontakt überbewertet.' },
    { id: 'gang', name: 'HINTERHOF-GANG', look: 'gang', kit: 'bat', sp: 'Knüppel aus dem Sack', hp: 103, spd: 1.04, pow: .99, weight: 1, info: 'Hat Holz dabei.' },
    { id: 'dodger', name: 'AUSWEICHER', look: 'dodger', kit: 'eDouble', sp: 'Konterdreher', hp: 100, spd: 1.18, pow: .98, weight: .9, info: 'Schon wieder weg.' },
    { id: 'baron', name: 'BORDSTEIN-BARON', look: 'baron', kit: 'slam', sp: 'Bordsteinbeben', hp: 100, spd: 0.84, pow: .96, weight: 1.45, lock: 1, info: 'Chef vom Gehweg. Freischalten: Level 1.' },
    { id: 'toni', name: 'TONNEN-TONI', look: 'toni', kit: 'stomp', sp: 'Tonnenstampfer', hp: 102, spd: 0.78, pow: .97, weight: 1.5, lock: 2, info: 'Riecht nach Sieg. Freischalten: Level 2.' },
    { id: 'siggi', name: 'SIGGI SEHNE', look: 'siggi', kit: 'eDouble', sp: 'Meisterdreher', hp: 94, spd: 1.1, pow: .94, weight: 1.05, lock: 3, info: 'Matzes alter Trainer. Freischalten: Level 3.' },
    { id: 'arthrose', name: 'DR. ARTHROSE', look: 'arthrose', kit: 'stab', sp: 'Spritztour', hp: 98, spd: 1.08, pow: .94, weight: .95, lock: 4, info: 'Die Praxis ist eröffnet. Freischalten: Level 4.' },
    { id: 'quad', name: 'QUADFATHER', look: 'quad2', kit: 'eThigh', sp: 'Quadrizeps-Quittung', hp: 96, spd: .9, pow: .87, weight: 1.4, lock: 5, info: 'Ein Angebot, das du nicht ablehnen kannst. Freischalten: Level 5.' }
  ];
  /** Wer in der Story antreten kann. */
  OM.HEROES = { matze: { name: 'MATZE', hp: 110, spd: 1.03, pow: 1.12, weight: 1.05 }, micha: { name: 'MICHA', kit: 'breit', hp: 120, spd: 1.06, pow: 1.24, weight: 1.25 }, geli: { name: 'GELI', kit: 'strich', spd: 1.06, pow: 1, weight: .9 } };
  /** Zwei verschiedene Koop-Figuren aus einer unsicheren Angabe. */
  OM.pair = (a, b) => { const K = Object.keys(OM.HEROES); if (!K.includes(a)) a = 'matze'; if (!K.includes(b) || a === b) b = K.find(k => k !== a); return [a, b]; };
  OM.KITCOST = { haymaker: 20, eDash: 22, slam: 32, eDouble: 32, combo3: 25, bat: 24, stomp: 30, stab: 24, eThigh: 38, breit: 35, strich: 36 };
  OM.STAGES = [['strasse', 'Ludwigsburger Straße'], ['hinterhof', 'Hinterhof'], ['studio', 'Kickbox-Studio'], ['nacht', 'Regennacht'], ['finale', 'Dachterrasse']];

  const SKIP = new Set(['w', 'def', 'look0']);
  const copy = o => { const c = {}; for (const k of Object.keys(o)) if (!SKIP.has(k)) { const v = o[k]; c[k] = Array.isArray(v) ? v.slice() : v; } return c; };

  OM.DuelWorld = class extends OM.World {
    constructor(a, b, o = {}) {
      super({ x0: 0, x1: 760, seed: o.seed || 777 });
      this.rounds = o.rounds || 2; this.wins = [0, 0]; this.round = 1; this.limit = 60; this.phase = 'intro'; this.pt = 0; this.winner = -1; this.done = false;
      const mk = (r, i) => new OM.Fighter(this, { id: i + 1, look: r.look, kind: r.id, kit: r.kit, hp: Math.round(r.hp * 1.9), spd: r.spd, pow: r.pow * .86, weight: r.weight, x: i ? 500 : 260, dir: i ? -1 : 1, team: i });
      this.defs = [a, b]; this.fighters = [mk(a, 0), mk(b, 1)]; this.time = this.limit * 60; this.stats = [0, 0];
      this.talk = a.id !== b.id && OM.HEROES[a.id] && OM.HEROES[b.id];   // die drei kennen sich: Wortwechsel vor Runde 1
    }
    foesOf(a) { return [this.fighters[a.team ? 0 : 1]]; }
    tickProjsFor() { }
    spawnProj(k, o) { if (k === 'shock') return super.spawnProj(k, o); return null; }
    tickProjs() {   // im Duell gibt es nur Schockwellen am Boden
      for (const p of this.projs) {
        p.life--; p.x += p.vx; if (p.life < 20 || p.x < 0 || p.x > this.x1) p.dead = true;
        const t = this.fighters[p.team ? 0 : 1];
        if (!p.dead && !p.ids.includes(t.id) && Math.abs(p.x - t.x) < t.hw + p.r && t.y > OM.GROUND - 16) { const hit = OM.PROJ.shock.hit, r = t.hurt(hit, { x: p.x - p.vx * 4, pow: p.pow }, OM.sign(p.vx)); if (r) { p.ids.push(t.id); if (r === 'hit') { this.freeze(hit); this.fighters[p.team].landedHit(hit); } } }
      }
      this.projs = this.projs.filter(p => !p.dead);
    }
    reset() {
      this.fighters.forEach((f, i) => { f.x = i ? 500 : 260; f.y = OM.GROUND; f.vx = f.vy = 0; f.dir = i ? -1 : 1; f.hp = f.maxHp; f.dead = false; f.ground = true; f.juggle = 0; f.limp = f.thighHits = f.poison = f.rageT = f.ache = f.inv = 0; f.stam = 100; f.combo = f.comboT = 0; f.move = ''; f.set('free', 'idle'); });
      this.projs = []; this.time = this.limit * 60; this.phase = 'intro'; this.pt = 0; this.stop = this.slow = 0;
    }
    tick(i0, i1) {
      const F = this.fighters, inp = [i0 | 0, i1 | 0];
      if (this.phase === 'fight' && this.held()) { F.forEach((f, i) => f.listen(inp[i])); return; }
      if (this.phase !== 'fight') { this.t++; if (this.slow > 0) { this.slow--; if (this.slow % 3) return; } if (this.stop > 0) { this.stop--; return; } }
      this.pt++;
      if (this.phase === 'intro') { const pre = this.talk && this.round === 1 ? 260 : 0; if (pre && (this.pt === 8 || this.pt === 135)) this.emit('talk', { i: this.pt > 8 ? 1 : 0 }); if (this.pt === pre + 1) this.emit('round', { n: this.round, last: this.wins[0] === this.rounds - 1 && this.wins[1] === this.rounds - 1 }); F.forEach(f => { f.at++; f.play('idle', true); }); if (this.pt >= pre + 110) { this.phase = 'fight'; this.emit('fight', {}); } return; }
      const live = this.phase === 'fight';
      F.forEach((f, i) => { if (f.state === 'win') { f.at++; return; } f.tick(live ? inp[i] : 0); });
      // Kämpfer schieben sich auseinander und schauen sich an
      const [a, b] = F, d = b.x - a.x, min = (a.hw + b.hw) * .92;
      if (Math.abs(d) < min && Math.abs(a.y - b.y) < 50 && ![a, b].some(f => ['fly', 'lie', 'dodge', 'getup'].includes(f.state))) { const p = (min - Math.abs(d)) / 2 * OM.sign(d || 1); a.x -= p; b.x += p; this.confine(a); this.confine(b); }
      if (live) for (const [f, o] of [[a, b], [b, a]]) if (f.ground && !f.sprinting && (f.state === 'free' || f.state === 'block') && Math.abs(o.x - f.x) > 8) { const dir = OM.sign(o.x - f.x); if (f.dir !== dir) { f.dir = dir; } f.back = f.anim === 'walk' && OM.sign(f.vx) !== dir; if (f.back) f.rate = -1; }
      if (Math.abs(a.x - b.x) > 620) { const m = (a.x + b.x) / 2; a.x = OM.clamp(a.x, m - 310, m + 310); b.x = OM.clamp(b.x, m - 310, m + 310); }
      this.tickProjs();
      if (live) {
        this.time--;
        const ko = F.map(f => f.dead);
        if (ko[0] || ko[1] || this.time <= 0) {
          const h = F.map(f => f.hp / f.maxHp); this.winner = ko[0] && ko[1] ? -1 : ko[0] ? 1 : ko[1] ? 0 : Math.abs(h[0] - h[1]) < .001 ? -1 : h[0] > h[1] ? 0 : 1;
          if (this.winner >= 0) this.wins[this.winner]++; else { this.wins[0]++; this.wins[1]++; }
          this.phase = 'end'; this.pt = 0; if (ko[0] || ko[1]) this.slow = 60;
          this.emit('ko', { win: this.winner, time: !(ko[0] || ko[1]), perfect: this.winner >= 0 && F[this.winner].hp >= F[this.winner].maxHp });
        }
      } else {
        const w = F[this.winner]; if (w && this.pt > 50 && w.ground && w.state === 'free') { w.vx = 0; w.set('win', 'win'); this.emit('say', { a: w, k: 'duelwin' }); }
        if (this.pt === 210) {
          const [x, y] = this.wins;
          if ((x >= this.rounds || y >= this.rounds) && x !== y) { this.done = true; this.emit('matchend', { win: x > y ? 0 : 1 }); }
          else { this.round++; this.reset(); }
        }
        if (this.pt > 210) this.pt = 211;
      }
    }
    // ---- Zustand sichern und zurückspielen (Online-Rollback) ----
    save() { const s = copy(this); s.events = []; s.wins = this.wins.slice(); s.fighters = this.fighters.map(copy); s.projs = this.projs.map(copy); delete s.defs; return s; }
    load(s) {
      const F = this.fighters; for (const k of Object.keys(s)) if (k !== 'fighters' && k !== 'projs' && k !== 'events') this[k] = Array.isArray(s[k]) ? s[k].slice() : s[k];
      F.forEach((f, i) => { const c = s.fighters[i]; for (const k of Object.keys(f)) if (!SKIP.has(k) && !(k in c)) delete f[k]; for (const k of Object.keys(c)) f[k] = Array.isArray(c[k]) ? c[k].slice() : c[k]; });
      this.projs = s.projs.map(copy);
    }
    sum(s) { return OM.DuelWorld.prototype.hash.call(s); }
    hash() { let h = 0; for (const f of this.fighters) for (const v of [f.x, f.y, f.hp, f.energy, f.st, f.at, f.dir]) h = (Math.imul(h, 31) + Math.round(v * 16)) | 0; return (Math.imul(h, 31) + this.time) | 0; }
  };

  /** Computergegner fürs Duell: erzeugt Eingabebits wie ein Mensch. lvl 0..3 */
  OM.CpuBrain = class {
    constructor(lvl) { this.l = lvl; this.t = 0; this.plan = []; this.seen = 0; }
    think(w, i) {
      const me = w.fighters[i], op = w.fighters[1 - i], R = Math.random, L = this.l, dx = op.x - me.x, ax = Math.abs(dx), F = dx > 0 ? I.R : I.L, B = dx > 0 ? I.L : I.R;
      if (w.phase !== 'fight') { this.plan = []; return 0; }
      if (this.plan.length) { const p = this.plan[0]; if (--p[1] <= 0) this.plan.shift(); return p[0]; }
      const seq = (...a) => { this.plan = a; const p = this.plan[0]; if (--p[1] <= 0) this.plan.shift(); return p[0]; };
      const react = [.12, .35, .6, .85][L];
      if (op.state === 'move' && op.moveId !== this.seen && ax < 110) { this.seen = op.moveId; if (R() < react) return R() < .7 ? seq([I.D, 22 + R() * 10 | 0]) : seq([B | I.DODGE, 2], [0, 14]); }
      if (this.wait > 0) { this.wait--; return ax > 150 ? F : ax < 58 && R() < .5 ? B : 0; }
      if (op.state === 'lie' || op.state === 'getup') { this.wait = 6; return ax < 110 ? B : 0; }
      if (ax > 230 && R() < .02 + L * .02) return seq([F | I.SPRINT, 16], [F | I.SPRINT | I.KICK, 2], [0, 10]);
      if (ax > 92) { if (R() < .008 + L * .006) return seq([F | I.JUMP, 14], [F | I.KICK, 3], [F, 10]); return F; }
      this.wait = [38, 22, 12, 5][L] * (.5 + R()) | 0;
      const q = R(), can = me.energy;
      if (can >= 35 && q < .16 + L * .08) return seq([F | I.SPEC, 2], [0, 20]);
      if (can >= 80 && q < .4) return seq([I.U | I.SPEC, 2], [0, 40]);
      if (ax < 50 && (q > .9 || op.state === 'block' && q > .5)) return seq([I.PUNCH | I.KICK, 2], [0, 14]);
      const c = [[[I.PUNCH, 2], [0, 6], [I.PUNCH, 2], [0, 6], [I.PUNCH, 2], [0, 6]], [[I.KICK, 2], [0, 9], [I.KICK, 2], [0, 9], [I.KICK, 2], [0, 6]], [[I.D | I.KICK, 2], [0, 10], [I.KICK, 2], [0, 8]], [[I.PUNCH, 2], [0, 6], [I.PUNCH, 2], [0, 6], [I.KICK, 2], [0, 12]], [[I.D | I.PUNCH, 2], [0, 14]]];
      const s = c[Math.min(c.length - 1, R() * (2 + L) | 0)].map(x => x.slice()); if (L === 0) s.length = Math.min(s.length, 2 + (R() * 2 | 0) * 2);
      return seq(...s);
    }
  };
})(globalThis.OM);
