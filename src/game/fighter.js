/* Steuerbarer Kämpfer: übersetzt Eingabebits in Bewegung, Kombos und Spezialattacken.
 * Wird von Matze im Story-Modus und von beiden Seiten im Duell benutzt. */
(function (OM) {
  const I = OM.IN = { L: 1, R: 2, U: 4, D: 8, JUMP: 16, PUNCH: 32, KICK: 64, SPEC: 128, DODGE: 256, SPRINT: 512, EASY: 1024, AUTO: 2048, BIG: 4096, UPPER: 8192 };
  const BUF = 12;
  OM.Fighter = class extends OM.Actor {
    constructor(w, o) {
      super(w, o);
      this.kit = o.kit || null;            // eigene Spezialattacke im Duell
      this.maxHp = this.hp = o.hp || 100;
      this.energy = o.energy || 0; this.stam = 100; this.combo = 0; this.comboT = 0; this.maxCombo = 0; this.score = 0;
      this.prev = 0; this.inp = 0; this.bP = this.bK = this.bS = this.bJ = this.bD = 0;
      this.jumps = 0; this.coyote = 0; this.rageT = 0; this.sprinting = false; this.sprintT = 0; this.chain = ''; this.chainT = 0; this.glide = 0; this.ache = 0; this.joint = 0; this.used = 0;
    }
    gain(v) { this.energy = OM.clamp(this.energy + v, 0, 100); }
    onStagger() { this.combo = 0; this.comboT = 0; }
    hurt(hit, from, dir) {
      const r = super.hurt(hit, from, dir); if (r === 'hit') { this.gain(5); this.glide = this.chainT = 0; }
      if (this.w.L) { this.lieT = 14; this.upT = 13; this.safe = 34; if (r === 'hit' && this.state === 'hurt') this.stun = Math.round(this.stun * .65); }   // Story: schnell wieder handlungsfähig
      return r;
    }
    /** Meldung vom Kampfsystem: eigener Treffer hat gesessen. */
    landedHit(hit, dmg) {
      this.gain(OM.MOVES[this.move] && OM.MOVES[this.move].special ? 1.5 : 2.5 + hit.dmg * .55);
      this.combo++; this.comboT = 110; this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.score += Math.round((10 + dmg * 3) * (1 + Math.min(this.combo, 40) * .08));
    }
    pick(b, air, up, down) {
      const busy = this.state === 'move'; let S = this.sprinting || this.sprintT > 0;
      const cur = busy ? OM.MOVES[this.move].next : this.chainT > 0 && !S && !up && (!down || this.inp & I.EASY) && OM.MOVES[this.chain].next;   // Kombos laufen auch bei gemütlichem Tippen weiter
      if (b === 's') {
        if (this.inp & I.EASY) S = !this.kit && !up && !down && this.energy < OM.COST('thigh') && this.energy >= OM.COST('knee');   // wenig Energie: Kniehammer
        const id = air ? 'back' : S ? 'knee' : up ? 'rage' : down ? 'double' : 'thigh';
        const k = this.kit ? (air ? 'back' : up ? 'thigh' : down ? 'knee' : S ? 'rage' : this.kit) : id, c = OM.COST(k);
        if (this.energy >= c) return k;
        if (this.inp & I.EASY && !air) for (const q of this.kit ? [this.kit, 'knee'] : ['thigh', 'knee']) if (this.energy >= OM.COST(q)) return q;   // reicht es dafür nicht, kommt die nächstkleinere
        this.w.emit('noenergy', { a: this }); return '';
      }
      if (air) return b === 'p' ? 'airpunch' : 'jumpkick';
      if (this.bP > 0 && (this.inp & I.EASY ? this.bK === this.bP : this.bK > 0) && !busy) return 'toss';   // einfache Steuerung: nie aus Versehen werfen
      if (cur) { const n = cur[b]; return n || (b === 'k' ? 'frontkick' : 'punchL'); }
      if (S) return b === 'p' ? 'ram' : 'dashkick';
      if (up) return b === 'p' ? 'uppercut' : 'highkick';
      if (down) return b === 'p' ? 'liver' : 'lowkick';
      return b === 'p' ? 'punchL' : 'frontkick';
    }
    tryAttack(inp) {
      const ez = inp & I.EASY, both = this.bP > 0 && this.bK > 0, first = ez && both && this.bP < this.bK;   // zwei Tasten gemerkt: die ältere zuerst
      const b = this.bS > 0 ? 's' : this.bK > 0 && !first ? 'k' : this.bP > 0 ? 'p' : '';
      if (!b) return false;
      let id = this.pick(b, !this.ground, inp & I.U, inp & I.D); id = OM.OWN[this.kind] && OM.OWN[this.kind][id] || id;
      if (b === 's') this.bS = 0;
      if (!id) return false;
      // Schlagen und Treten fast gleichzeitig = Wurf: kurz auf die zweite Taste warten
      if (b !== 's' && !(inp & I.EASY) && this.ground && this.state !== 'move' && !(this.bP > 0 && this.bK > 0) && Math.max(this.bP, this.bK) > BUF - 2) return false;
      if (ez && both && this.bP !== this.bK && b !== 's') { if (b === 'k') this.bK = 0; else this.bP = 0; } else this.bP = this.bK = 0;
      const m = OM.MOVES[id];
      if (m.special) { this.energy -= OM.COST(id); this.used++; if (id === 'rage') this.rageT = 300; }
      const wantDir = inp & I.L ? -1 : inp & I.R ? 1 : 0; if (wantDir && this.state !== 'move') this.dir = wantDir;
      if (id === 'back') { this.vy = -5.2; this.vx = this.dir * 5; }
      if (id === 'jumpkick') { this.vx += this.dir * 1; this.vy = Math.min(this.vy, 2); }
      if (this.ground) this.vx = this.sprinting ? this.vx : this.vx * .3;
      this.startMove(id); this.chainT = 0; if (inp & I.EASY && this.ground && !m.special && !m.vel) this.reach(m); if (this.rageT > 0 && !m.special) this.rate *= 1.35;
      return true;
    }
    /** Einfache Steuerung: steht ein Gegner knapp außer Reichweite, rutscht der Schlag zu ihm hin, statt ins Leere zu gehen. */
    reach(m) {
      let gap = 1e9; for (const e of this.w.foesOf(this)) { const d = (e.x - this.x) * this.dir; if (!e.dead && !e.hide && d > 0 && Math.abs(e.y - this.y) < 40) gap = Math.min(gap, d - e.hw - m.box[1] * this.scale * .72); }
      this.glide = gap > 0 && gap < (this.w.L ? 58 : 30) ? gap / m.active[0][0] : 0;
    }
    /** Tastendrücke merken, auch während einer Trefferpause. */
    listen(inp) {
      const press = inp & ~this.prev; this.prev = inp; this.inp = inp;
      if (press & I.PUNCH) this.bP = BUF; if (press & I.KICK) this.bK = BUF; if (press & I.SPEC) this.bS = BUF; if (press & I.JUMP) this.bJ = BUF; if (press & I.DODGE) this.bD = BUF;
      return press;
    }
    tick(inp) {
      const w = this.w;
      for (const k of ['bP', 'bK', 'bS', 'bJ', 'bD']) if (this[k] > 0) this[k]--;
      const press = this.listen(inp);
      if (this.comboT > 0 && --this.comboT === 0) { if (this.combo >= 14) { this.ache = 130; w.emit('say', { a: this, k: 'ache' }); } if (this.combo >= 3) w.emit('comboend', { a: this, n: this.combo }); this.combo = 0; }
      if (this.chainT > 0) this.chainT--; if (this.rageT > 0) this.rageT--; if (this.sprintT > 0) this.sprintT--; if (this.ache > 0) this.ache--;
      if (!this.sprinting && this.stam < 100) this.stam = Math.min(100, this.stam + (this.state === 'tired' ? 1.1 : .55));
      if (this.common()) { this.sprinting = false; this.physics(); return; }
      const lr = (inp & I.R ? 1 : 0) - (inp & I.L ? 1 : 0), fast = (this.rageT > 0 ? 1.45 : 1) * this.spd * (this.limp > 0 ? .62 : 1);

      if (this.state === 'tired') { this.vx *= .8; if (this.st >= this.stun) this.set('free', 'idle'); this.physics(); return; }
      if (this.state === 'dodge') {
        this.vx = this.dodgeDir * 5.4 * (this.st < 14 ? 1 : .5); if (this.st < 17) this.inv = Math.max(this.inv, 2);
        if (this.st >= 21) this.set('free', 'idle'); else { this.physics(); return; }
      }
      if (this.state === 'move') {
        const m = OM.MOVES[this.move], done = this.tickMove();
        if (this.state !== 'move') { this.physics(); return; }
        if (this.glide > 0 && this.at < m.active[0][0] + 1) this.vx = this.dir * Math.min(12, this.glide); else this.glide = 0;
        if (this.ground && !m.vel && !this.glide) this.vx *= .72; else if (this.ground && this.at > m.lastActive) this.vx *= .8;
        const open = this.at >= m.lastActive - 1, hit = this.hitIds.length > 0;
        // Abbrechen: Ketten nach dem Treffer, Spezialattacken aus Treffern, Ausweichen in der Erholung
        if (open && !m.air && !m.special && (m.next && (m.next.p || m.next.k) || this.at >= m.total - 6) && this.tryAttack(inp)) { this.physics(); return; }
        if (hit && !m.special && !m.air && this.bS > 0 && this.at >= m.active[0][0] + 2 && this.tryAttack(inp)) { this.physics(); return; }
        const link = () => { if (hit && m.next && (m.next.p || m.next.k)) { this.chain = this.move; this.chainT = 16; } };
        if (!m.special && this.ground && this.bD > 0) { this.roll(lr); if (this.state !== 'move') { this.physics(); return; } }   // Rolle geht immer
        if (this.at >= m.lastActive + 3 && !m.special && this.ground) { if (lr && !(inp & (I.PUNCH | I.KICK)) && this.bP + this.bK === 0 && this.at >= m.lastActive + 5) { link(); this.move = ''; this.set('free', 'idle'); } else if (this.bJ > 0) { this.set('free', 'idle'); this.jump(); } if (this.state !== 'move') { this.physics(); return; } }
        if (m.air && this.ground) { if (m.land) { this.startMove(m.land); this.vx *= .5; w.emit('thud', { a: this, big: 1 }); w.emit('say', { a: this, k: 'back' }); } else { this.set('free', 'land'); this.landT = 6; } }
        else if (done) { link(); this.move = ''; this.set('free', this.ground ? 'idle' : 'fall'); }
        this.physics(); return;
      }
      // ---------- freie Bewegung ----------
      if (this.ground) { this.jumps = 0; this.coyote = 6; } else if (this.coyote > 0) this.coyote--;
      const block = this.ground && inp & I.D && !(inp & (I.PUNCH | I.KICK | I.SPEC));
      if (this.bD > 0 && this.ground) { this.roll(lr); this.physics(); return; }
      if (block && press & (I.L | I.R) && this.state === 'block') { this.roll(lr); this.physics(); return; }
      if (this.bJ > 0 && this.jump(inp)) { /* gesprungen */ }
      if (this.tryAttack(inp)) { this.sprinting = false; this.physics(); return; }
      if (block && this.state !== 'jump' && this.ground) {
        this.sprinting = false; this.vx *= .6; if (lr) this.dir = lr; const was = this.state; this.set('block', 'block', true); if (inp & I.AUTO && was !== 'block') this.st = 9; /* Kontern nur mit Absicht */ this.physics(); return;
      }
      if (this.state === 'block') this.set('free', 'idle');
      // Sprint kostet Puste. Leer = Pause.
      const sp = lr && inp & I.SPRINT && (this.ground || this.sprinting) && this.rageT <= 0;
      if (sp) { this.sprinting = true; this.sprintT = 8; if (this.ground) this.stam -= .62; if (w.joints && this.ground) this.joint += .08; if (this.stam <= 0) { this.stam = 0; this.sprinting = false; this.stun = 62; this.set('tired', 'tired'); w.emit('say', { a: this, k: 'sprint' }); this.physics(); return; } } else this.sprinting = false;
      const top = (this.sprinting ? 4.7 : 3) * fast, acc = this.ground ? 1.1 : .55; if (lr * this.vx < 0) this.vx *= .4;
      if (lr) { this.vx += OM.clamp(lr * top - this.vx, -acc, acc); this.dir = lr; this.ache = 0; }
      else this.vx *= this.ground ? .7 : .95;
      if (!this.ground && this.vy < -3 && !(inp & I.JUMP) && this.jumps === 1) this.vy *= .82;    // kurzer Druck = kleiner Sprung
      if (this.landT > 0) this.landT--;
      if (this.ground) {
        const v = Math.abs(this.vx);
        this.play(v > 3.6 * fast ? 'run' : lr || v > .6 ? (this.limp > 0 ? 'limp' : 'walk') : this.landT > 0 ? 'land' : this.ache > 0 ? 'tired' : 'idle', true);
        this.rate = lr ? (this.rageT > 0 ? 1.5 : 1.25) : 1;
      } else if (this.anim !== 'djump' || this.at > 23) this.play(this.vy < 1 ? 'jump' : 'fall', true);
      this.physics();
    }
    jump(inp) {
      const w = this.w;
      if (this.ground || this.coyote > 0) {
        if (inp & I.D && this.ground && w.onPlatform(this)) { this.bJ = 0; this.y += 2; this.ground = false; this.vy = 1; this.dropT = 10; return true; }
        this.vy = -9.9; this.ground = false; this.coyote = 0; this.jumps = 1; this.play('jump'); w.emit('jump', { a: this });
      } else if (this.jumps < 2) { this.vy = -8.7; this.jumps = 2; this.play('djump'); w.emit('jump', { a: this, dbl: 1 }); }
      else return false;
      if (w.joints) this.joint += 3;
      this.bJ = 0; if (this.state !== 'free') this.set('free', this.anim); return true;
    }
    roll(lr) {
      this.bD = 0; if (this.stam < 12) { this.w.emit('noenergy', { a: this }); return; }
      this.stam -= 14; this.dodgeDir = lr || -this.dir; this.dir = this.dodgeDir; this.move = ''; this.set('dodge', 'dodge'); this.w.emit('dodge', { a: this });
    }
    landed(v) { super.landed(v); if (this.state === 'free') { this.landT = 8; this.w.emit('land', { a: this, v }); } }
  };
  OM.COST = id => (OM.MOVES[id].cost || (OM.KITCOST && OM.KITCOST[id]) || 30);
})(globalThis.OM);
