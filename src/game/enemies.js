/* Gegner: Werte, Angriffslisten und künstliche Intelligenz. */
(function (OM) {
  // a: [Angriff, Mindest-, Höchstabstand, Gewicht]
  OM.ENEMIES = {
    schlaeger: { name: 'Straßenschläger', look: 'schlaeger', hp: 46, spd: 1.05, pow: .8, score: 100, a: [['haymaker', 0, 58, 3], ['eJab', 0, 54, 2]], cd: 80, block: .08 },
    flitzer: { name: 'Flitzer', look: 'flitzer', hp: 28, spd: 2.7, pow: .7, weight: .75, score: 120, a: [['eJab', 0, 54, 3], ['eDash', 70, 170, 3]], cd: 58, retreat: .75, dodge: .25 },
    protz: { name: 'Muskelprotz', look: 'protz', hp: 130, spd: .8, pow: 1.1, weight: 1.7, poise: 26, score: 260, a: [['slam', 0, 70, 3], ['haymaker', 0, 64, 2], ['@charge', 120, 300, 1]], cd: 95 },
    treter: { name: 'Treter', look: 'treter', hp: 62, spd: 1.5, pow: .9, score: 160, a: [['eLow', 0, 62, 3], ['eHigh', 0, 64, 2], ['eDash', 80, 160, 2]], cd: 62, block: .22 },
    boxer: { name: 'Boxer', look: 'boxer', hp: 72, spd: 1.7, pow: .95, score: 180, a: [['combo3', 0, 62, 4], ['eJab', 0, 56, 2]], cd: 56, block: .3 },
    springer: { name: 'Springer', look: 'springer', hp: 48, spd: 1.8, pow: .9, weight: .85, score: 170, a: [['@dropkick', 60, 230, 5], ['eJab', 0, 50, 1]], cd: 66, retreat: .6 },
    werfer: { name: 'Mülltonnenwerfer', look: 'werfer', hp: 58, spd: 1, pow: .9, score: 170, a: [['lob', 90, 360, 5], ['haymaker', 0, 56, 1]], cd: 100, range: 190, proj: 'bin' },
    gang: { name: 'Hinterhof-Gang', look: 'gang', hp: 64, spd: 1.35, pow: .9, score: 170, a: [['bat', 0, 76, 4], ['haymaker', 0, 58, 1]], cd: 70, block: .1 },
    dodger: { name: 'Ausweichkämpfer', look: 'dodger', hp: 54, spd: 2.1, pow: .85, weight: .85, score: 200, a: [['combo3', 0, 60, 2], ['eLow', 0, 60, 3], ['eDash', 70, 150, 2]], cd: 56, dodge: .72, retreat: .3 },
    // ---- Bosse ----
    baron: { name: 'DER BORDSTEIN-BARON', look: 'baron', boss: 1, hp: 520, spd: 1.15, pow: .95, weight: 2.3, poise: 46, score: 3000, cd: 74, minion: 'schlaeger',
      phases: [{ at: 1, a: [['haymaker', 0, 74, 4], ['slam', 0, 84, 2], ['@charge', 110, 500, 4]] }, { at: .5, a: [['haymaker', 0, 74, 3], ['stomp', 0, 200, 3], ['@charge', 90, 500, 5], ['slam', 0, 84, 3]], cd: 48, call: 2 }] },
    toni: { name: 'TONNEN-TONI', look: 'toni', boss: 1, hp: 640, spd: 1, pow: 1, weight: 2.6, poise: 54, score: 4000, cd: 70, proj: 'bin', minion: 'gang',
      phases: [{ at: 1, a: [['lob', 90, 500, 5], ['haymaker', 0, 76, 3], ['@flop', 80, 300, 2]] }, { at: .6, a: [['lob', 90, 500, 3], ['@roll', 100, 500, 4], ['@flop', 60, 340, 4], ['slam', 0, 84, 3]], cd: 50, call: 2, volley: 2 }] },
    siggi: { name: 'TRAINER SIGGI SEHNE', look: 'siggi', boss: 1, hp: 520, spd: 1.8, pow: .85, weight: 1.4, poise: 26, score: 5000, cd: 58, block: .28, dodge: .2, proj: 'ball',
      phases: [{ at: 1, a: [['combo3', 0, 72, 4], ['eLow', 0, 74, 3], ['eHigh', 0, 76, 2], ['lob', 140, 400, 2]] }, { at: .55, a: [['combo3', 0, 72, 3], ['eDouble', 0, 82, 4], ['eDash', 80, 220, 4], ['@dropkick', 90, 260, 3], ['lob', 150, 400, 2]], cd: 30 }] },
    arthrose: { name: 'DR. ARTHROSE', look: 'arthrose', boss: 1, hp: 600, spd: 1.3, pow: .9, weight: 1.3, poise: 34, score: 6000, cd: 56, proj: 'syringe', minion: 'flitzer', tele: 1,
      phases: [{ at: 1, a: [['lob', 90, 500, 5], ['stab', 0, 96, 3], ['@tele', 0, 500, 2]] }, { at: .6, a: [['lob', 90, 500, 4], ['stab', 0, 96, 3], ['@tele', 0, 500, 4], ['@orbs', 100, 500, 4]], cd: 38, call: 2, volley: 3 }] },
    quad: { name: 'DER QUADFATHER', look: 'quad1', boss: 1, hp: 330, spd: 1.3, pow: .85, weight: 2.4, poise: 50, score: 12000, cd: 60, finisher: 1, minion: 'boxer',
      forms: [
        { look: 'quad1', hp: 330, say: 'quad1', a: [['haymaker', 0, 76, 3], ['eLow', 0, 84, 3], ['stomp', 0, 260, 2], ['@charge', 130, 500, 2]], cd: 58 },
        { look: 'quad2', hp: 390, say: 'quad2', a: [['eDouble', 0, 92, 4], ['combo3', 0, 76, 3], ['@spin', 90, 400, 3], ['@flop', 90, 340, 3], ['stomp', 0, 260, 2]], cd: 52, spd: 1.6 },
        { look: 'quad3', hp: 420, say: 'quad3', a: [['eThigh', 0, 104, 4], ['eDouble', 0, 92, 3], ['@spin', 80, 460, 3], ['@quake', 90, 460, 3], ['@charge', 130, 500, 3], ['combo3', 0, 78, 2]], cd: 42, spd: 1.8 }] }
  };

  /** Mehrstufige Aktionen: liefern true, solange sie laufen. */
  const ACT = {
    charge(e, w, t) {
      if (t < 26) { e.play('taunt', true); e.vx *= .7; if (t === 1) w.emit('tell', { a: e }); return true; }
      if (t === 26) { e.play('charge'); e.hitIds = []; }
      e.vx = e.dir * (e.def.boss ? 6.2 : 4.6); w.strike(e, [-6, 34, 6, 88], OM.CONTACT.charge); w.smash(e);
      if (e.wall && t > 32) { w.emit('crash', { a: e }); e.vx = -e.dir * 2; e.dizzy(e.def.boss ? 100 : 70); return false; }
      return t < 95;
    },
    leap(e, w, t, kind) {
      const boss = e.def.boss, wait = boss ? 26 : 20;
      if (t < wait) { e.play('crouch', true); e.vx *= .6; if (t === 1) w.emit('tell', { a: e }); return true; }
      if (t === wait) { const T = kind === 'dropkick' ? 34 : 42, d = OM.clamp(e.target.x - e.x + e.target.vx * 12, -340, 340); e.dir = OM.sign(d); e.vx = d / T; e.vy = -.28 * T; e.ground = false; e.play(kind); e.hitIds = []; return true; }
      w.strike(e, kind === 'flop' ? [-46, 52, 0, 56] : [0, 62, 4, 60], OM.CONTACT[kind]);
      if (e.ground && t > wait + 3) {
        e.vx *= .3;
        if (kind === 'flop') { w.shock(e, 2); e.set('lie', 'lie'); e.anim = 'backland'; e.at = 0; e.lieT = boss ? 58 : 40; return false; }
        e.play('land'); e.act2 = (e.act2 || 0) + 1; if (e.act2 > 9) { e.act2 = 0; return false; }
      }
      return t < 160;
    },
    dropkick(e, w, t) { return ACT.leap(e, w, t, 'dropkick'); },
    flop(e, w, t) { return ACT.leap(e, w, t, 'flop'); },
    quake(e, w, t) {
      if (t < 24) { e.play('crouch', true); if (t === 1) w.emit('tell', { a: e }); return true; }
      if (t === 24) { const d = OM.clamp(e.target.x - e.x, -300, 300); e.vx = d / 44; e.vy = -12.5; e.ground = false; e.play('jump'); e.hitIds = []; return true; }
      w.strike(e, [-36, 44, 0, 40], OM.CONTACT.flop);
      if (e.ground && t > 28) { e.vx = 0; if (e.quakeT === undefined || t < e.quakeT) { e.quakeT = t; w.shock(e, 2); w.emit('quake', { a: e }); w.bolts(3, e.target.x); e.startMove('stomp'); e.at = 20; e.quakeT = undefined; return false; } }
      return t < 170;
    },
    roll(e, w, t) {
      if (t < 24) { e.play('crouch', true); if (t === 1) w.emit('tell', { a: e }); return true; }
      if (t === 24) { e.play('roll'); e.hitIds = []; e.rolls = 0; }
      e.armor = 2; e.vx = e.dir * 5.2; w.strike(e, [-26, 28, 0, 56], OM.CONTACT.roll);
      if (e.wall && t > 28) { e.rolls++; w.emit('crash', { a: e }); if (e.rolls > 1) { e.dizzy(95); return false; } e.dir = -e.wall; e.hitIds = []; }
      return t < 220;
    },
    spin(e, w, t) {
      if (t < 20) { e.play('taunt', true); if (t === 1) w.emit('tell', { a: e }); return true; }
      if (t === 20) { e.play('spin'); e.hitIds = []; }
      e.armor = 2; if ((t - 20) % 22 === 0) { e.hitIds = []; e.dir = OM.sign(e.target.x - e.x); w.emit('whoosh', { a: e }); }
      e.vx += OM.clamp(OM.sign(e.target.x - e.x) * 3.3 - e.vx, -.22, .22); w.strike(e, [-64, 64, 14, 84], OM.CONTACT.spin);
      if (t > 130) { e.dizzy(64); return false; } return true;
    },
    tele(e, w, t) {
      if (t === 1) { w.emit('poof', { a: e }); e.inv = 40; e.hide = 1; }
      if (t < 30) { e.vx = 0; e.inv = 4; return true; }
      if (t === 30) { const s = w.rand() < .65 ? -e.target.dir : e.target.dir; e.x = OM.clamp(e.target.x + s * 86, w.x0 + 30, w.x1 - 30); e.y = OM.GROUND; e.hide = 0; e.face(e.target.x); w.emit('poof', { a: e }); e.play('taunt'); }
      if (t > 46) { e.startMove('stab'); return false; } return true;
    },
    orbs(e, w, t) {
      e.play('taunt', true); e.vx = 0;
      if (t === 1) w.emit('tell', { a: e });
      if (t >= 24 && t <= 56 && t % 16 === 8) w.spawnProj('orb', { x: e.x + e.dir * 20, y: e.y - 110, vx: e.dir * 2, vy: -2, by: e.id, life: 260, pow: e.pow });
      return t < 74;
    }
  };

  /** Kleine Auftritte vor den Kämpfen (Gags). Namen statt Funktionen am Gegner, damit der Zustand übertragbar bleibt. */
  OM.SCRIPTS = {
    trip(a, w) { if (a.anim === 'trip') { a.vx *= .9; if (a.st > 82) { a.gag = 0; a.hp *= .5; a.set('free', 'idle'); } } else { a.dir = -1; a.vx = -2.6; if (a.x < a.bin + 14) { a.set('script', 'trip'); a.vx = -2.4; const b = w.props.find(q => q.x === a.bin); if (b && !b.dead) { b.dead = true; w.emit('break', { k: 'bin', x: b.x, y: b.y, prop: 1 }); } w.emit('say', { a, k: 'trip', force: 1 }); } } },
    flee(a, w) { const P = w.near(a), d = Math.abs(P.x - a.x); if (!a.told && d < 210) { a.told = a.st; w.emit('say', { a, k: 'fear', force: 1 }); } if (a.told && a.st > a.told + 50) { a.dir = 1; a.vx = 3.6; a.play('flee', true); if (a.x > P.x + 560) a.gone = true; } },
    stand(a, w) { const d = Math.abs(w.near(a).x - a.x); if (!a.told && d < 230) { a.told = a.st; w.emit('say', { a, k: a.line, force: 1 }); } if (a.told && a.st > a.told + 90 || d < 80) { a.gag = 0; a.set('free', 'idle'); } }
  };

  OM.Enemy = class extends OM.Actor {
    constructor(w, type, x, dir, lvl) {
      const d = OM.ENEMIES[type], L = lvl || { iq: 0, hp: 1, pow: 1 };
      super(w, { look: d.look, kind: type, x, dir, team: 1, hp: Math.round(d.hp * L.hp), weight: d.weight, pow: (d.pow || 1) * L.pow, spd: d.spd * (1 + L.iq * .18), poise: d.poise });
      this.def = d; this.iq = L.iq; this.removable = true; this.cd = 30 + (this.id * 17) % 40; this.slot = 78 + (this.id % 4) * 26; this.mode = ''; this.modeT = 0; this.entering = true; this.seen = 0; this.phase = 0; this.act = ''; this.act2 = 0; this.lieT = d.boss ? 18 : Math.round(34 - L.iq * 14); this.form = 0; this.volley = 0; this.lieB = this.lieT;
      if (d.forms) { this.hp = this.maxHp = Math.round(d.forms[0].hp * L.hp); this.hpMul = L.hp; }
      this.target = w.near(this);
    }
    get ph() { const d = this.def; return d.forms ? d.forms[this.form] : d.phases ? d.phases[this.phase] : d; }
    onStagger() { this.act = ''; this.hide = 0; this.volley = 0; this.w.tokens.delete(this.id); }
    hurt(hit, from, dir) {
      if (this.form !== undefined && this.def.forms && this.state === 'morph') return '';
      const r = super.hurt(hit, from, dir);
      if (r && this.dead) {
        const d = this.def;
        if (d.forms && this.form < d.forms.length - 1) { this.dead = false; this.hp = 1; this.set('fly', 'fly'); this.morph = 1; this.w.emit('formdown', { a: this }); }
        else if (d.finisher && !this.final) { this.dead = false; this.hp = 1; this.final = 1; this.ground = this.y >= OM.GROUND; this.dizzy(1e6); for (const f of this.w.fighters) f.energy = 100; this.w.emit('finisher', { a: this }); }
        else this.w.killed(this);
      }
      return r;
    }
    dizzy(t) { this.act = ''; this.w.tokens.delete(this.id); super.dizzy(t); }
    shoot() {
      const w = this.w, k = this.def.proj || 'bottle', t = this.target, x = this.x + this.dir * 30 * this.scale, y = this.y - 78 * this.scale, dx = t.x - x, o = { x, y, by: this.id, pow: this.pow };
      if (OM.PROJ[k].g) { const T = OM.clamp(Math.abs(dx) / 6, 26, 56); o.vx = dx / T; o.vy = (t.y - 46 - y) / T - OM.PROJ[k].g * T / 2; if (k === 'ball') { o.vx = this.dir * 4.4; o.vy = 1; o.life = 220; } }
      else { o.vx = this.dir * (4.4 + this.iq); o.vy = 0; o.y = this.y - (this.volley % 2 ? 30 : 62) * Math.min(1.1, this.scale); }
      w.spawnProj(k, o);
    }
    tick() {
      const w = this.w, d = this.def, P = this.target = w.aim(this);
      if (this.state === 'getup') this.lieT = this.lieB;
      if (this.common()) {
        if (this.state === 'lie' && this.morph) { this.morph = 0; this.set('morph', 'getup'); }
        this.physics(); return;
      }
      if (this.state === 'morph') { this.vx = 0; this.inv = 3; if (this.st === 24) this.play('taunt'); if (this.st === 62) { this.form++; const f = d.forms[this.form]; this.look = f.look; const s = OM.LOOKS[f.look].scale; this.scale = s; this.hw = 13 * s; this.h = 88 * s; if (f.spd) this.spd = f.spd; this.maxHp = Math.round(f.hp * this.hpMul); w.emit('morph', { a: this }); } if (this.st > 62) this.hp = Math.min(this.maxHp, this.maxHp * (this.st - 62) / 50); if (this.st > 114) { this.hp = this.maxHp; this.set('free', 'idle'); this.cd = 20; } this.physics(); return; }
      if (this.state === 'script') { OM.SCRIPTS[this.scr](this, w); this.physics(); return; }
      if (P.dead || w.over) { this.vx *= .8; this.set('free', 'taunt', true); this.physics(); return; }
      if (this.act) {
        const go = ACT[this.act](this, w, ++this.actT); if (!go && this.act) { this.act = ''; this.cd = this.coolTime(); w.tokens.delete(this.id); if (this.state === 'act') this.set('free', 'idle'); }
        this.physics(); return;
      }
      if (this.state === 'move') {
        const m = OM.MOVES[this.move]; const done = this.tickMove(); if (this.state !== 'move') { this.physics(); return; }
        if (!m.vel || this.at > m.lastActive) this.vx *= .75;
        if (done) { if (this.volley > 0) { this.volley--; this.face(P.x); this.startMove(this.move); this.at = 9; } else { this.move = ''; this.set('free', 'idle'); this.cd = this.coolTime(); w.tokens.delete(this.id); if (w.rand() < (d.retreat || 0)) { this.mode = 'retreat'; this.modeT = 40; } } }
        this.physics(); return;
      }
      if (this.state === 'block') { this.vx *= .7; if (this.st > 28) this.set('free', 'idle'); this.physics(); return; }
      if (this.state === 'dodge') { this.vx = this.dodgeDir * 4.6; if (this.st < 15) this.inv = 2; if (this.st > 20) { this.set('free', 'idle'); this.face(P.x); this.cd = Math.min(this.cd, 8); } this.physics(); return; }
      this.think(P); this.physics();
    }
    coolTime() { const c = this.ph.cd || this.def.cd; return Math.round(c * (1.15 - this.iq * .5) * (.75 + this.w.rand() * .5) * this.w.calm); }
    think(P) {
      const w = this.w, d = this.def, dx = P.x - this.x, ax = Math.abs(dx), dy = P.y - this.y;
      if (this.cd > 0) this.cd--; if (this.modeT > 0) this.modeT--; else this.mode = '';
      if (!this.ground) { this.play(this.vy < 0 ? 'jump' : 'fall', true); return; }
      this.dir = dx > 0 ? 1 : -1;
      // Phasenwechsel der Bosse
      if (d.phases && this.phase < d.phases.length - 1 && this.hp / this.maxHp <= d.phases[this.phase + 1].at) { this.phase++; w.emit('phase', { a: this }); const c = this.ph.call; if (c && w.call) w.call(d.minion, c, this); this.set('move', 'taunt'); this.move = 'sumBin'; this.at = 0; this.armor = 50; return; }
      // Auf Angriffe von Matze reagieren
      if (P.state === 'move' && P.moveId !== this.seen && ax < 96 && Math.abs(dy) < 60) {
        this.seen = P.moveId; const q = w.rand(), dg = (d.dodge || 0) * (.6 + this.iq * .5), bl = (d.block || 0) * (.5 + this.iq) + this.iq * .08;
        if (q < dg) { this.dodgeDir = w.rand() < .5 + this.iq * .2 ? -this.dir : this.dir; this.dir = this.dodgeDir; this.set('dodge', 'dodge'); w.emit('dodge', { a: this }); return; }
        if (q < dg + bl) { this.set('block', 'block'); this.st = 9; return; }
      }
      const tok = d.boss || w.tokens.has(this.id) || w.tokens.size < w.maxTokens;
      if (this.cd <= 0 && tok && !this.entering && Math.abs(dy) < 70 && P.state !== 'lie') {
        const list = this.ph.a.filter(a => ax >= a[1] * 1 && ax <= a[2] * (a[0][0] === '@' ? 1 : 1) + P.hw * .4), n = list.reduce((s, a) => s + a[3], 0);
        if (n && (list.length > 1 || w.rand() < .5)) {
          let q = w.rand() * n, m = list[0]; for (const a of list) { q -= a[3]; if (q <= 0) { m = a; break; } }
          w.tokens.add(this.id);
          if (m[0][0] === '@') { this.act = m[0].slice(1); this.actT = 0; this.act2 = 0; this.set('act', this.anim); return; }
          this.vx *= .4; this.startMove(m[0]); if (!d.boss) w.emit('tell', { a: this }); if (m[0] === 'lob' && this.ph.volley) this.volley = this.ph.volley - 1; if (this.limp > 0) this.rate *= .85; return;
        }
      }
      if (!tok) w.tokens.delete(this.id);
      // Positionierung
      let want = 0; const mine = d.range || (this.cd <= 0 && tok ? 46 * (this.scale * .5 + .5) : this.slot);
      if (this.entering) want = this.x < (w.x0 + w.x1) / 2 ? 1 : -1;
      else if (this.mode === 'retreat') want = -this.dir; else if (ax > mine + 12) want = this.dir; else if (ax < mine - 16) want = -this.dir;
      if (d.boss && this.cd > 0 && ax < 120) want = ax < 70 ? -this.dir : 0;
      for (const o of w.enemies) if (o !== this && !o.dead && Math.abs(o.x - this.x) < 22 && o.id > this.id && !want) want = this.x > o.x ? 1 : -1;
      const fast = this.spd * (this.limp > 0 ? .45 : 1), v = want * fast * (want === -this.dir ? .75 : ax > 200 ? 1.35 : 1);
      if (want && w.edgeAhead(this, want)) { if (want === this.dir && ax > 60 && ax < 420) { this.vy = -8.6; this.ground = false; this.vx = this.dir * 3.8; return; } this.vx = 0; this.play('idle', true); return; }
      this.vx += OM.clamp(v - this.vx, -.3, .3);
      if (dy < -45 && ax < 90 && P.ground && this.cd < 20 && !d.boss) { this.vy = -Math.min(11.4, Math.sqrt(2 * .56 * (-dy + 24))); this.ground = false; this.vx = this.dir * 1.6; return; }
      if (dy > 40 && w.onPlatform(this) && P.ground) { this.y += 2; this.ground = false; this.dropT = 10; return; }
      const a = Math.abs(this.vx) > .25 ? (this.limp > 0 ? 'limp' : fast > 1.9 && Math.abs(this.vx) > 1.7 && want === this.dir ? 'run' : 'walk') : 'idle';
      this.play(a, true); this.rate = a === 'walk' ? OM.clamp(fast, .8, 1.6) * (want === -this.dir ? -1 : 1) : 1;
    }
  };
})(globalThis.OM);
