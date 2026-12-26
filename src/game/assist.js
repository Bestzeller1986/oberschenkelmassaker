/* Einfache Steuerung: jede Aktion ist ein einzelner Tastendruck, nichts muss kombiniert werden. Alles andere erledigt dieser Helfer.
 * Er macht aus den wenigen Tasten die vollen Eingabebits; die Spiellogik (und das Online-Duell) sieht nur diese.
 *  - Schlag oder Tritt antippen oder halten: Kombos, passende Technik je nach Lage. Schlag bleibt Schlag, Tritt bleibt Tritt, gemischt gibt es den Doppelkick
 *  - Richtung länger halten: sprinten, ohne dass die Puste ausgeht
 *  - nichts drücken: Matze deckt sich selbst */
(function (OM) {
  const I = OM.IN, LR = I.L | I.R, ATT = I.PUNCH | I.KICK;
  const KICKS = [I.D | I.KICK, I.KICK, I.D | I.KICK];   // Low Kick zuerst, jede zweite Folge beginnt mit dem Frontkick
  OM.Assist = class {
    constructor(guard = .85) { this.prev = 0; this.guard = guard; this.hold = 0; this.want = 0; this.pulse = 0; this.gap = 0; this.n = 0; this.c = 0; this.bit = 0; this.sp = 0; this.run = false; this.id = 0; this.seen = {}; this.dg = 0; this.rest = 0; }
    /** raw = gedrückte Tasten, w = Welt, f = eigener Kämpfer. Einmal je Tick aufrufen. */
    tick(raw, w, f) {
      const press = raw & ~this.prev; this.prev = raw; let out = I.EASY | raw & (LR | I.JUMP), lr = raw & LR, near = null, m = 1e9;
      const dir = lr === I.R ? 1 : lr === I.L ? -1 : f.dir, foes = w.foesOf(f).filter(e => !e.dead && !e.hide && Math.abs(e.y - f.y) < 90);
      for (const e of foes) { const d = Math.abs(e.x - f.x) + (OM.sign(e.x - f.x) === dir ? 0 : 26) + (e.state === 'lie' || e.state === 'fly' ? 60 : 0); if (d < m) { m = d; near = e; } }
      const dist = near ? Math.abs(near.x - f.x) : 999, side = near ? (near.x > f.x ? I.R : I.L) : 0;

      // Sprinten: Richtung kurz halten. Vor der Erschöpfung wird von selbst langsamer gelaufen.
      this.hold = lr && lr === this.lr ? this.hold + 1 : 0; this.lr = lr; const low = this.run ? 12 : 55;
      this.run = this.hold > 8 && f.stam > low && !(near && side === lr && dist < 70); if (this.run) out |= I.SPRINT;

      // Rolle: unten + Sprung, oder die Ausweich- bzw. Sprinttaste
      if (press & (I.DODGE | I.SPRINT) || (press & I.JUMP && raw & I.D && f.ground && !w.onPlatform(f))) this.dg = 2;
      if (raw & I.D && raw & I.JUMP) { if (w.onPlatform(f)) out |= I.D; else out &= ~I.JUMP; }
      if (this.dg > 0) { this.dg--; return out & ~I.JUMP | I.DODGE; }

      if (press & (I.SPEC | I.BIG)) {
        this.sp = 3; this.spm = press & I.BIG ? I.U : raw & (I.U | I.D);
        // Umzingelt: der Oberschenkelschlag wird zum Rundumschlag
        const c = foes.filter(e => Math.abs(e.x - f.x) < 95 && e.state !== 'lie'); if (!this.spm && !f.kit && f.ground && f.energy >= OM.COST('double') && (c.length > 2 || c.some(e => e.x > f.x) && c.some(e => e.x < f.x))) this.spm = I.D;
      }
      if (this.sp > 0) { this.sp--; return out | I.SPEC | this.spm | (!lr && dist < 170 ? side : 0); }

      // Angriff: halten oder tippen, der Helfer drückt im richtigen Takt
      if (press & I.UPPER) this.up = 34; if (this.up > 0) { this.up--; if (f.ground && f.state !== 'move') return out | I.U | (this.up % 4 > 1 ? I.PUNCH : 0); if (f.state === 'move' && f.move === 'uppercut') this.up = 0; }
      if (press & ATT) { this.want = 1; this.kick = !!(press & I.KICK); } const on = raw & ATT || this.want > 0;
      if (f.state !== 'move') { if (f.state !== 'free' && f.state !== 'block') this.n = 0; } else if (f.moveId !== this.id) { this.id = f.moveId; this.n++; }
      if (f.state === 'free' && !on) { if (++this.rest > 16) { if (this.n) this.c = (this.c + 1) % 3; this.n = 0; } } else this.rest = 0;   // kurze Pausen beim Tippen gehören zur Kombo
      if (this.pulse > 0) { this.pulse--; if (!this.pulse) this.gap = 3; return out | this.bit; }
      if (this.gap > 0) this.gap--;
      else if (on) {
        if (this.want > 0) this.want--;
        if (this.n > 2 && f.state !== 'move') { this.n = 0; this.c = (this.c + 1) % 3; }
        let b; const free = f.state !== 'move';
        if (!f.ground) b = this.kick ? I.KICK : I.PUNCH;
        else if (free && near && dist < 46 && near.state === 'block') b = ATT;                    // Deckung? Werfen!
        else if (free && raw & I.U) b = I.U | I.PUNCH;
        else if (free && raw & I.D) b = I.D | I.KICK;
        else if (free && (f.sprinting || f.sprintT > 0)) b = this.kick ? I.KICK : I.PUNCH;                // aus dem Lauf: fliegender Kick oder Rammbock
        else if (this.kick) b = free && !this.n ? KICKS[this.c] : I.KICK;
        else b = I.PUNCH;
        if (dist < 140 && (!lr || lr !== side && dist < 60 && this.hold < 8)) b = b & ~LR | side, out &= ~LR;                                                         // zum Gegner drehen
        this.bit = b; this.pulse = 2; return out | b;
      }
      if (on) return out;

      // Decken: bewusst (unten halten) oder von selbst, wenn nichts gedrückt ist
      if (raw & I.D) return out | I.D;
      if (!(raw & ~I.EASY) && f.ground && (f.state === 'free' || f.state === 'block')) {
        const t = foes.find(e => Math.abs(e.x - f.x) < 135 && (e.act || e.state === 'move' && OM.MOVES[e.move] && e.at < OM.MOVES[e.move].lastActive + 3 && OM.MOVES[e.move].hits.length)) || (w.projs || []).find(p => p.team !== f.team && !p.dead && Math.abs(p.x - f.x) < 100 && (p.x - f.x) * p.vx < 0);
        if (t) { const k = t.id + '/' + (t.moveId || 0) + (t.act || ''); if (this.key !== k) { this.key = k; this.ok = Math.random() < this.guard; } if (this.ok) { const s = t.x > f.x ? 1 : -1; if (f.state === 'block' && f.dir !== s) return out; return out | I.D | I.AUTO | (f.state === 'block' ? 0 : s > 0 ? I.R : I.L); } } else this.key = '';
      }
      return out;
    }
  };
})(globalThis.OM);
