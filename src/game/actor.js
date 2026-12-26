/* Grundlage aller Kämpfer: Bewegung, Animation, Treffer nehmen und austeilen.
 * Reine Logik ohne Phaser und ohne Math.random, damit Online-Duelle auf beiden
 * Geräten exakt gleich ablaufen und die Tests ohne Browser laufen. */
(function (OM) {
  const G = .56, MAXF = 11.5;
  OM.Actor = class {
    constructor(w, o) {
      this.id = o.id || (w.uid = (w.uid || 9) + 1);   // 1 und 2 gehören den Spielfiguren
      this.w = w; this.team = o.team || 0; this.look = o.look; this.kind = o.kind || '';
      this.x = o.x; this.y = o.y === undefined ? OM.GROUND : o.y; this.vx = 0; this.vy = 0; this.dir = o.dir || 1;
      const s = OM.LOOKS[o.look].scale || 1;
      this.scale = s; this.hw = 13 * s; this.h = 88 * s;
      this.maxHp = this.hp = o.hp || 100; this.weight = o.weight || 1; this.pow = o.pow || 1; this.spd = o.spd || 1;
      this.poiseMax = o.poise || 0; this.poise = this.poiseMax;
      this.state = 'free'; this.st = 0; this.anim = 'idle'; this.at = 0; this.rate = 1;
      this.ground = true; this.inv = 0; this.armor = 0; this.move = ''; this.hitIds = []; this.hitN = -1; this.fired = 0;
      this.stun = 0; this.limp = 0; this.thighHits = 0; this.juggle = 0; this.dead = false; this.gone = false; this.bounced = 0; this.poison = 0; this.by = 0;
    }
    get gy() { return this.w.groundAt(this); }
    set(state, anim, keep) { if (this.state !== state || !keep) this.st = 0; this.state = state; if (anim) this.play(anim, keep); }
    play(anim, keep) { if (keep && this.anim === anim) return; this.anim = anim; this.at = 0; this.rate = 1; }
    face(x) { if (Math.abs(x - this.x) > 2) this.dir = x > this.x ? 1 : -1; }

    startMove(id) {
      const m = OM.MOVES[id];
      this.move = id; this.hitIds = []; this.hitN = -1; this.fired = 0; this.moveId = (this.moveId || 0) + 1;
      this.set('move', m.anim); this.rate = m.rate; this.at = 0;
      if (m.special) this.w.emit('special', { a: this, m: id });
      this.w.emit('swing', { a: this, m: id });
    }
    /** Laufenden Angriff einen Tick weiterführen. true = fertig. */
    tickMove() {
      const m = OM.MOVES[this.move], t = this.at, w = this.w;
      if (m.armor && t <= m.lastActive) this.armor = 2;
      if (m.inv && t <= m.lastActive) this.inv = Math.max(this.inv, 2);
      if (m.vel) for (const [a, b, v] of m.vel) if (t >= a && t < b) this.vx = this.dir * v * (this.ground ? 1 : .9);
      if (m.cine && !this.fired && t >= m.cine) { this.fired = 1; if (w.anyIn(this, [-6, 116, 0, 100])) { w.slow = Math.max(w.slow, 12); w.emit('cine', { a: this }); } }
      for (let i = 0; i < m.active.length; i++) {
        const [a, b] = m.active[i];
        if (t < a || t >= b) continue;
        if (this.hitN !== i) {
          this.hitN = i; this.hitIds = [];
          if (m.shoot) this.shoot();
          if (m.shock) w.shock(this, m.shock);
        }
        if (m.hits.length) w.strike(this, m.box, m.hits[Math.min(i, m.hits.length - 1)], m.back);
      }
      if (m.shoot && this.hitN < 0 && m.active.length && t >= m.active[0][0]) { this.hitN = 0; this.shoot(); }
      if (m.summon && !this.fired && t > 25) { this.fired = 1; if (this.summon) this.summon(); }
      return t >= m.total;
    }
    shoot() { }

    /** Schwerkraft, Boden, Plattformen, Gruben, Arenagrenzen. */
    physics() {
      const w = this.w, oy = this.y;
      this.x += this.vx;
      if (!this.ground) {
        this.vy = Math.min(MAXF, this.vy + G * (this.float || 1)); this.y += this.vy;
      }
      const gy = w.groundAt(this, oy);
      if (this.ground) {
        if (gy > this.y + 1) { this.ground = false; this.vy = 0; this.left = 7; } else this.y = gy;
      } else if (this.vy >= 0 && this.y >= gy && oy <= gy + .01) { this.y = gy; const v = this.vy; this.vy = 0; this.ground = true; this.landed(v); }
      if (this.left > 0) this.left--;
      w.confine(this);
    }
    landed(v) { this.impact = v; }

    /** Treffer einstecken. Liefert 'hit', 'block', 'parry' oder ''. */
    hurt(hit, from, dir) {
      const w = this.w;
      if (this.gone || this.dead || this.inv > 0 || (this.state === 'lie' && !hit.big) || this.state === 'getup') return '';
      if (hit.grab && (!this.ground || this.state === 'fly')) return '';
      const face = from ? OM.sign(from.x - this.x) : -dir;
      if (this.state === 'block' && !hit.grab && face === this.dir) {
        if (this.st < 9) { w.emit('parry', { a: this, by: from }); this.gain && this.gain(18); w.stop = 9; if (from && from.dizzy && !hit.breaker) from.dizzy(48); return 'parry'; }
        const chip = hit.dmg * (hit.breaker ? .35 : .12); this.hp = Math.max(1, this.hp - chip); this.vx = dir * hit.kx * .8; w.stop = 3;
        w.emit('block', { a: this }); if (hit.breaker) { this.set('hurt', 'hurtMid'); this.stun = 26; } return 'block';
      }
      let dmg = hit.dmg * (from ? from.pow : 1) * w.dmgMod(this, from);
      if (hit.low) {
        if (this.limp > 0 && hit.big) dmg *= 1.4;
        this.thighHits++;
        if (this.thighHits >= 4 && this.limp <= 0) { this.limp = 420; this.thighHits = 0; w.emit('limp', { a: this }); }
      }
      if (this.juggle > 2) dmg *= Math.max(.35, 1 - (this.juggle - 2) * .13);
      this.hp -= dmg; this.by = from ? from.id : 0;
      if (hit.poison && this.gain) this.poison = 150;
      const die = this.hp <= 0, launch = hit.ky > 0 || !this.ground || die || hit.spike;
      let stagger = true;
      if (this.armor > 0 && !die && !hit.breaker) stagger = false;
      else if (this.poiseMax && !die) { this.poise -= hit.dmg * (hit.breaker ? 2.4 : 1); if (this.poise > 0) stagger = false; else this.poise = this.poiseMax; }
      w.emit('hit', { a: this, by: from, hit, dmg, die, stagger });
      if (!stagger) { this.flash = 5; return 'hit'; }
      if (this.onStagger) this.onStagger();
      this.move = '';
      if (die) { this.hp = 0; this.dead = true; }
      const k = 1 / this.weight;
      if (launch) {
        this.ground = false; this.juggle++; this.bounced = 0;
        this.vx = dir * hit.kx * Math.max(.55, k) * (die ? 1.15 : 1);
        this.vy = hit.spike && !this.ground && this.y < OM.GROUND - 20 ? 8 : -Math.max(die ? 4.5 : 2.6, Math.abs(hit.ky) * Math.max(.6, k) * Math.max(.5, 1 - this.juggle * .07));
        this.dir = -dir; this.set('fly', hit.big || hit.kx > 7 ? 'tumble' : 'fly');
      } else {
        this.vx = dir * hit.kx * k; this.stun = hit.stun; this.dir = -dir; if (hit.kx < 0) this.dir = dir;
        this.set('hurt', 'hurt' + hit.r);
      }
      return 'hit';
    }
    /** Gemeinsame Zustände. true = erledigt, keine eigene Steuerung in diesem Tick. */
    common() {
      const w = this.w;
      this.st++; this.at += this.rate;
      if (this.inv > 0) this.inv--; if (this.armor > 0) this.armor--; if (this.limp > 0) this.limp--; if (this.flash > 0) this.flash--;
      if (this.poison > 0) { this.poison--; if (this.poison % 30 === 0 && this.hp > 3) { this.hp -= 1.5; w.emit('poison', { a: this }); } }
      switch (this.state) {
        case 'hurt': this.vx *= .84; if (this.st >= this.stun) { this.juggle = 0; this.set('free', 'idle'); } return true;
        case 'fly': {
          this.vx *= .992;
          if (this.ground && this.st > 1) {
            if (this.bounced < 1 && this.impact > 4.5) { this.bounced++; this.ground = false; this.vy = -Math.min(4.2, this.impact * .42); this.vx *= .6; w.emit('thud', { a: this }); }
            else { this.vx *= .4; this.set('lie', 'lie'); w.emit('thud', { a: this }); }
          }
          return true;
        }
        case 'lie': this.vx *= .8; if (this.dead) { if (this.st > 60 && this.removable) this.gone = true; } else if (this.st > (this.lieT || 26)) { this.juggle = 0; this.set('getup', 'getup'); } return true;
        case 'getup': this.vx = 0; if (this.st >= (this.upT || 22)) { this.set('free', 'idle'); this.inv = this.safe || 14; } return true;
        case 'dizzy': this.vx *= .8; this.play('dizzy', true); if (this.st >= this.stun) this.set('free', 'idle'); return true;
      }
      return false;
    }
    dizzy(t) { if (this.dead) return; this.move = ''; this.stun = t; this.set('dizzy', 'dizzy'); this.w.emit('dizzy', { a: this }); }
  };
})(globalThis.OM);
