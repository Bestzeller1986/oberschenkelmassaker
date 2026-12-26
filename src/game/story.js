/* Story-Welt: Wellen, Kameragrenzen, Requisiten, Gefahren, Fundstücke, Boss und Wertung. */
(function (OM) {
  const TETHER = 400, STATIC = new Set(['reg', 'events', 'L', 'D', 'lvl', 'plats', 'pits', 'fighters', 'enemies', 'wave', 'me', 'net']);
  OM.StoryWorld = class extends OM.World {
    constructor(li, o = {}) {
      const L = OM.LEVELS[li], D = OM.DIFF[o.diff === undefined ? 1 : o.diff];
      super({ x0: 0, x1: L.len, seed: o.seed || (Date.now() & 0x7fffffff) });
      Object.assign(this, { li, L, D, lvl: { iq: Math.min(1, li * .19 + D.iq), hp: (1 + li * .08) * D.hp, pow: (1 + li * .035) * D.pow }, calm: D.calm * (1.18 - li * .07), maxTokens: 1 + (li > 0 ? 1 : 0) + (li > 3 ? 1 : 0) + D.tok, tokens: new Set() });
      this.joints = !!L.joints; this.plats = L.plats; this.pits = L.pits;
      this.props = L.props.map(([k, x], i) => ({ k, x, y: OM.GROUND, id: i, dead: false, hurt: 0 }));
      this.picks = L.pick.map(([k, x, y], i) => ({ k, x, y: y || OM.GROUND, fix: !!y, vy: 0, id: i, t: i * 13 })); this.pkid = 100;
      this.haz = (L.hazards || []).map((h, i) => Object.assign({ id: i, cool: {} }, h)); this.bolt = []; this.cars = [];
      this.waves = L.waves.map(w => Object.assign({ done: false }, w)); this.gags = L.gags.map(g => Object.assign({}, g));
      // Zu zweit: beide Figuren im selben Team, dafür mehr und zähere Gegner
      const team = o.heroes || [o.hero || 'matze'], looks = o.looks || [o.look || 'matze']; this.me = o.me || 0; this.net = o.mode === 'online'; this.duo = team.length > 1; if (this.duo) { this.lvl.hp *= 1.3; this.maxTokens++; }
      this.fighters = team.map((k, i) => Object.assign(new OM.Fighter(this, Object.assign({ id: i + 1, look: looks[i], kind: k, x: 120 - i * 46, dir: 1, team: 0 }, OM.HEROES[k], { name: undefined })), { no: i, safeX: 120, down: 0, help: 0 }));
      const p = this.fighters[0]; p.score = o.score || 0; this.lives = o.lives === undefined ? 3 : o.lives; this.time = 0; this.knees = 0; this.kills = 0;
      this.lock = null; this.boss = null; this.cut = null; this.over = ''; this.check = 0; this.wave = null;
      if (o.check) { for (const f of this.fighters) f.x = f.safeX = o.check - f.no * 40; this.check = o.check; for (const w of this.waves) if (w.x < o.check - 10) w.done = true; this.gags = this.gags.filter(g => g.x > o.check); this.picks = this.picks.filter(q => q.x > o.check - 200); }
      this.emit('say', { a: p, k: L.say, force: 1 });
    }
    /** Die eigene Figur (nur für Anzeige und Kamera; die Regeln gelten für alle gleich). */
    get player() { return this.fighters.find(f => f.no === this.me) || this.fighters[0]; }
    get score() { return this.fighters.reduce((s, f) => s + f.score, 0); }
    up() { return this.fighters.filter(f => !f.dead); }
    /** Nächste stehende Spielfigur. */
    near(a) { let b = null, m = 1e9; for (const f of this.fighters) { const d = Math.abs(f.x - a.x) + (f.dead ? 1e6 : 0); if (d < m) { m = d; b = f; } } return b || this.fighters[0]; }
    /** Wer ganz vorne läuft, löst die nächste Welle aus. */
    lead() { return this.fighters.reduce((a, b) => (b.dead ? 0 : b.x) > (a.dead ? 0 : a.x) ? b : a); }
    /** Ziel eines Gegners: bleibt dran, bis jemand anders deutlich näher steht. */
    aim(e) { const t = e.target, n = this.near(e); return !t || t.dead || !this.fighters.includes(t) || Math.abs(n.x - e.x) < Math.abs(t.x - e.x) - 60 ? n : t; }
    owner(id, a) { return this.fighters.find(f => f.id === id) || this.near(a); }
    dmgMod(t, from) { return t.team === 0 ? 1 : from && from.team === 0 && from.limp > 0 ? .85 : 1; }
    confine(a) {
      if (a.team === 0 && this.duo) {   // Leine: beide bleiben im Bild. Wer zurückhängt, wird in die Arena geschoben.
        for (const o of this.fighters) if (o !== a && Math.abs(a.x - o.x) > TETHER) { const s = OM.sign(a.x - o.x); if (a.vx * s > 0) { a.x = Math.max(TETHER, Math.abs(a.x - a.vx - o.x)) * s + o.x; a.vx = 0; } }
        const l = this.x0 + a.hw, q = this.x1 - a.hw; if (a.x < l - 9) { a.x += 7; return; } if (a.x > q + 9) { a.x -= 7; return; }
      }
      if (a.team === 1 && a.entering) { if (a.x > this.x0 + 30 && a.x < this.x1 - 30) a.entering = false; else return; }
      super.confine(a);
    }
    edgeAhead(a, d) { if (this.onPlatform(a)) return false; for (const p of this.pits) { const e = a.x + d * 26; if (e > p[0] - 4 && e < p[1] + 4) return true; } return false; }
    spawn(type, x, dir, o = {}) {
      const e = new OM.Enemy(this, type, x, dir, this.lvl); Object.assign(e, o); this.enemies.push(e); return e;
    }
    call(type, n, boss) { this.group(Array.from({ length: n }, (_, i) => type + ':' + (i % 2 ? 'l' : 'r')).join(' '), 1); this.emit('say', { a: boss, k: 'call' }); }
    group(str, exact) {
      const l = str.split(' '); if (this.duo && !exact && l.length < 5) { const [t, side] = l[0].split(':'); l.push(t + ':' + (side === 'l' ? 'r' : side === 'r' ? 'l' : 'd')); }
      l.forEach((s, i) => {
        const [t, side] = s.split(':'), c = (this.x0 + this.x1) / 2;
        if (side === 'd') { const e = this.spawn(t, OM.clamp(this.lead().x + (i % 2 ? -110 : 110), this.x0 + 40, this.x1 - 40), i % 2 ? 1 : -1, { entering: false }); e.y = -20 - i * 40; e.ground = false; e.cd = 50; }
        else { const l = side === 'l'; this.spawn(t, l ? this.x0 - 50 - i * 34 : this.x1 + 50 + i * 34, l ? 1 : -1); }
      });
    }
    killed(e) {
      this.tokens.delete(e.id); this.kills++; const p = this.owner(e.by, e);
      p.score += Math.round(e.def.score * this.D.mul * (1 + Math.min(p.combo, 40) * .05)); this.emit('kill', { a: e });
      if (e.def.boss) {
        for (const o of this.enemies) if (o !== e && !o.dead) { o.dead = true; o.hp = 0; o.vy = -5; o.vx = OM.sign(o.x - p.x) * 4; o.ground = false; o.set('fly', 'fly'); }
        this.slow = 90; this.projs = []; this.over = 'won'; this.overT = 0; this.emit('bossdead', { a: e });
      } else if (this.rand() < .16) this.drop(this.rand() < .5 ? 'pflaster' : 'espresso', e.x, e.y - 30);
    }
    drop(k, x, y) { this.picks.push({ k, x, y, vy: -4, fix: false, id: this.pkid++, t: 0 }); }
    strikeWorld(a, box, hit) {
      super.strikeWorld(a, box, hit);
      if (a.team !== 0) return;
      const x0 = a.x + (a.dir > 0 ? box[0] : -box[1]), x1 = a.x + (a.dir > 0 ? box[1] : -box[0]);
      for (const p of this.props) if (!p.dead && p.x > x0 - 14 && p.x < x1 + 14 && a.y > p.y - 60 && a.y - box[2] > p.y - 44) this.breakProp(p, a.dir, a);
    }
    breakProp(p, dir, by) {
      const P = by && by.team === 0 ? by : this.near(p);
      if (p.k === 'dummy') { if (this.t - p.hurt > 14) { p.hurt = this.t; p.n = (p.n || 0) + 1; this.stop = Math.max(this.stop, 3); P.score += 5; this.emit('dummy', { x: p.x, y: p.y - 50 }); P.gain(2); if (p.n < 8) return; } else return; }
      p.dead = true; this.emit('break', { k: p.k, x: p.x, y: p.y, prop: 1 }); P.score += 25; this.stop = Math.max(this.stop, 3);
      if (p.k === 'bin') this.spawnProj('kickbin', { x: p.x, y: p.y - 20, vx: dir * 7.5, vy: -2.4, team: 0, by: P.id, life: 90 });
      const r = this.rand(); if (p.k !== 'bin' || r < .3) this.drop(r < .45 ? 'pflaster' : r < .8 ? 'espresso' : 'brezel', p.x, p.y - 24);
    }
    smash(e) { for (const p of this.props) if (!p.dead && p.k !== 'dummy' && Math.abs(p.x - e.x) < 30) this.breakProp(p, e.dir); }
    bolts(n, x) { for (let i = 0; i < n; i++) this.bolt.push({ x: x + (i - (n - 1) / 2) * 92 + (this.rand() - .5) * 30, t: 0, id: this.pkid++ }); }

    hazards() {
      const all = this.actors(), F = this.up();
      for (const h of this.haz) {
        if (!this.fighters.some(P => Math.abs(P.x - h.x - (h.w || 0) / 2) < 620 + (h.w || 0) / 2)) continue;
        const inside = h.w ? F.filter(P => P.x > h.x && P.x < h.x + h.w) : F;
        for (const k in h.cool) if (h.cool[k] > 0) h.cool[k]--;
        if (h.k === 'bag') {
          const q = Math.PI / 2; h.a = h.amp * OM.sin(this.time * h.spd + h.ph); h.bx = h.x + OM.sin(h.a) * h.len; h.by = h.y + OM.sin(h.a + q) * h.len; const v = OM.sin(this.time * h.spd + h.ph + q);
          if (Math.abs(v) > .35) for (const a of all) if (!h.cool[a.id] && Math.abs(a.x - h.bx) < a.hw + 13 && a.y > h.by - 20 && a.y - a.h < h.by + 26) { h.cool[a.id] = 110; a.hurt({ dmg: 9, kx: 5, ky: 3.4, r: 'Hi', stun: 18, stop: 5, sfx: 'thud', shake: 3 }, null, OM.sign(v)); this.stop = Math.max(this.stop, 4); }
        } else if (h.k === 'steam') {
          const q = (this.time + h.ph) % h.per; h.on2 = q > h.per - h.on ? 1 : q > h.per - h.on - 40 ? .3 : 0; if (q === h.per - h.on) this.emit('steam', { x: h.x });
          if (h.on2 === 1) for (const a of all) if (Math.abs(a.x - h.x) < 17 && a.y > OM.GROUND - 120 && a.vy > -6 && !a.dead) { if (!h.cool[a.id]) { h.cool[a.id] = 60; if (a.team === 0) { a.hp = Math.max(1, a.hp - 4); this.emit('burn', { a }); } } a.vy = -10.4; a.ground = false; if (a.team === 0) { a.jumps = 1; if (a.state !== 'move' && a.state !== 'fly') a.set('free', 'jump'); } }
        } else if (h.k === 'belt') { for (const a of all) if (a.ground && a.x > h.x && a.x < h.x + h.w && a.y > OM.GROUND - 2) a.x += h.v; }
        else if (h.k === 'car') {
          const P = inside[0]; h.t = P ? (h.t || 0) + 1 : Math.min(h.t || 0, h.per - 160);
          if (h.t === h.per - 75) { h.d = this.rand() < .5 ? -1 : 1; this.emit('honk', { d: h.d }); }
          if (h.t >= h.per) { h.t = 0; const d = h.d || -1; this.cars.push({ x: (P || this.lead()).x - d * 620, d, id: this.pkid++, ids: [], c: this.rand() * 3 | 0 }); }
        } else if (h.k === 'wind') { const q = this.time % h.per, on = q > h.per - h.on; if (q === h.per - h.on - 30) this.emit('wind', {}); h.on2 = on; if (on) for (const a of all) if (a.x > h.x && a.x < h.x + h.w) a.vx += h.v * (a.ground ? 1 : 1.3) * (a.state === 'block' ? .2 : 1); }
        else if (h.k === 'bolt') { if (inside.length && this.time % h.per === 0) { const P = inside[Math.floor(this.time / h.per) % inside.length]; this.bolts(1, P.x + P.vx * 20); } }
      }
      for (const c of this.cars) {
        c.x += c.d * 9.5;
        for (const a of all) if (!c.ids.includes(a.id) && Math.abs(a.x - c.x) < 56 + a.hw && a.y > OM.GROUND - 34) { const r = a.hurt({ dmg: a.team ? 40 : 18, kx: 8, ky: 7, r: 'Mid', stun: 20, stop: 8, sfx: 'heavy', shake: 9, big: 1, breaker: 1 }, null, c.d); if (r) { c.ids.push(a.id); this.stop = 7; } }
      }
      this.cars = this.cars.filter(c => this.fighters.some(P => Math.abs(c.x - P.x) < 760));
      for (const b of this.bolt) if (++b.t === 52) { this.emit('bolt', { x: b.x }); for (const a of all) if (Math.abs(a.x - b.x) < 24 + a.hw && (a.team === 0 || !a.def.boss)) a.hurt({ dmg: 14, kx: 3, ky: 5, r: 'Hi', stun: 22, stop: 6, sfx: 'zap', shake: 6 }, null, OM.sign(a.x - b.x)); }
      this.bolt = this.bolt.filter(b => b.t < 62);
    }
    pickups() {
      for (const q of this.picks) {
        q.t++; if (!q.fix) { q.vy = Math.min(8, q.vy + .3); q.y += q.vy; const g = this.groundAt({ x: q.x, y: q.y }, q.y - q.vy - 1); if (q.y > g) { q.y = g; q.vy = 0; } }
        for (const P of this.up()) if (!q.dead && Math.abs(q.x - P.x) < 24 && q.y > P.y - 100 && q.y - 20 < P.y + 4) {
          q.dead = true;
          if (q.k === 'pflaster') { P.hp = Math.min(P.maxHp, P.hp + 25); P.joint = Math.max(0, P.joint - 50); P.ache = 0; } else if (q.k === 'brezel') P.hp = Math.min(P.maxHp, P.hp + 60); else if (q.k === 'espresso') P.gain(35); else if (q.k === 'magnesium') { P.joint = 0; P.stam = 100; P.gain(50); P.limp = 0; } else if (q.k === 'knie') { this.knees++; P.score += 1000; }
          P.score += 50; this.emit('pick', { k: q.k, x: q.x, y: q.y });
        }
      }
      this.picks = this.picks.filter(q => !q.dead && q.y < 420);
    }
    director() {
      const P = this.lead(), alive = this.enemies.filter(e => !e.dead && !e.gag).length;
      if (this.wave) {
        const w = this.wave, gi = w.i;
        // Verirrte Gegner (vom Auto erwischt, über die Grenze geflogen) zurückholen
        for (const e of this.enemies) if (!e.dead && !e.gag && e.state !== 'fly' && (e.x < this.x0 - 160 || e.x > this.x1 + 160)) { const l = e.x < this.x0; e.x = l ? this.x0 - 50 : this.x1 + 50; e.y = OM.GROUND; e.entering = true; }
        if (alive <= (gi < w.g.length - 0 ? 1 : 0) && gi < w.g.length) { if (++w.wait > 26) { this.group(w.g[w.i++]); w.wait = 0; } }
        else if (gi >= w.g.length && alive === 0 && ++w.wait > 20) { w.done = true; this.wave = null; this.lock = null; this.x0 = Math.max(0, this.camBack || 0); this.x1 = this.L.len; this.emit('clear', {}); for (const f of this.fighters) if (f.dead) this.rise(f, 45); }
        return;
      }
      if (this.boss) return;
      const next = this.waves.find(w => !w.done);
      if (next && P.x > next.x) { const hw = next.w || 270; this.wave = next; next.i = 0; next.wait = 20; this.lock = [next.x - hw, next.x + hw]; this.x0 = Math.max(0, next.x - hw); this.x1 = next.x + hw; this.check = next.x; this.emit('wave', {}); return; }
      const b = this.L.boss;
      if (!next && P.x > b.x - 40 && !this.boss) {
        this.x0 = b.x - 290; this.x1 = Math.min(this.L.len, b.x + 290); this.lock = [this.x0, this.x1]; this.check = b.x - 30;
        this.boss = this.spawn(b.t, this.x1 - 70, -1, { entering: false }); this.boss.play('taunt'); this.cut = 'boss'; this.cutI = this.cutT = 0; if (this.duo) this.boss.maxHp = this.boss.hp = Math.round(this.boss.hp * 1.2); for (const f of this.fighters) if (!f.dead) { f.vx = 0; f.move = ''; f.set('free', 'idle'); } this.emit('bossintro', { a: this.boss });
      }
    }
    runGags() {
      const P = this.lead();
      for (const g of this.gags) if (!g.on && P.x > g.x - 300) {
        g.on = true; const e = this.spawn(g.t, g.x + 130, -1, { entering: false, gag: 1 });
        if (g.k === 'trip') { e.scr = 'trip'; e.bin = g.bin; e.play('run'); e.set('script', 'run'); }
        else if (g.k === 'flee') { e.scr = 'flee'; e.set('script', 'cower'); }
        else { e.scr = 'stand'; e.line = g.k; e.set('script', 'taunt'); }
      }
    }
    endCut() { this.cut = null; if (this.boss) { this.boss.set('free', 'idle'); this.boss.cd = 30; } this.emit('fight', {}); }

    /** Wieder aufstehen, samt Stoßwelle gegen alle, die drumherum stehen. */
    rise(P, hp, push) {
      P.dead = false; P.hp = hp; P.juggle = 0; P.poison = 0; P.limp = 0; P.down = P.help = 0; P.set('getup', 'getup'); P.inv = push ? 150 : 90;
      if (push) { P.gain(40); this.emit('revive', { a: P }); for (const e of this.enemies) if (!e.dead && Math.abs(e.x - P.x) < 130 && !e.def.boss) e.hurt({ dmg: 1, kx: 7, ky: 5, r: 'Mid', stun: 20, stop: 3, sfx: 'heavy' }, null, OM.sign(e.x - P.x)); }
    }
    /** K.o.: allein kostet es sofort ein Leben. Zu zweit kann der andere aufhelfen, erst nach zehn Sekunden geht ein Leben drauf. */
    fallen() {
      const F = this.fighters, out = F.filter(f => f.dead && f.state === 'lie'); if (!out.length) return;
      if (F.every(f => f.dead && f.state === 'lie' && f.st > 80)) { if (this.lives > 1) { this.lives--; F.forEach(f => this.rise(f, 100, 1)); } else { this.lives = 0; this.over = 'lost'; this.emit('gameover', {}); } return; }
      if (F.length > 1) for (const P of out) {
        if (P.st < 20) continue; if (P.down++ === 0) this.emit('say', { a: P, k: 'down', force: 1 });
        const o = F.find(f => !f.dead && f.ground && Math.abs(f.x - P.x) < 44 && Math.abs(f.y - P.y) < 40 && (f.state === 'free' || f.state === 'block')); P.help = o ? P.help + 1 : Math.max(0, P.help - 2);
        if (P.help >= 70) { this.rise(P, 50); this.emit('helped', { a: P, by: o }); } else if (P.down > 600 && this.lives > 1) { this.lives--; this.rise(P, 100, 1); }
      }
    }
    /** Mitspieler ist weg: allein weitermachen, Punkte bleiben. */
    leave(no) { const f = this.fighters.find(q => q.no === no); if (!f || this.fighters.length < 2) return; this.fighters = this.fighters.filter(q => q !== f); this.fighters[0].score += f.score; this.duo = false; this.net = false; }
    /** Online blättern beide gemeinsam durch den Wortwechsel vor dem Boss. */
    talk(inp) {
      let hit = 0; for (const f of this.fighters) { const v = inp[f.no] | 0; hit |= v & ~f.prev; f.prev = v; } this.cutT++;
      if (this.cutT > 20 && hit & (OM.IN.PUNCH | OM.IN.KICK | OM.IN.SPEC | OM.IN.JUMP) || this.cutT > 270) { this.cutT = 0; if (++this.cutI >= OM.DIALOG[this.boss.kind].length) this.endCut(); else this.emit('line', { i: this.cutI }); }
    }

    tick(i0, i1) {
      const F = this.fighters, inp = [i0 | 0, i1 | 0];
      if (this.cut) { this.t++; for (const P of F) { P.at++; if (!this.net) P.prev = 0; if (P.dead) continue; if (P.ground) P.play('idle', true); else P.physics(); } if (this.boss) this.boss.at++; if (this.net) this.talk(inp); return; }
      if (this.held()) { for (const P of F) P.listen(inp[P.no]); return; }
      const won = this.over === 'won';
      if (won) { this.overT++; for (const P of F) { if (P.dead && this.overT === 20) this.rise(P, 30); if (this.overT > 30 && P.ground && P.state === 'free' && P.anim !== 'win') { P.set('win', 'win'); this.emit('say', { a: P, k: 'win', force: 1 }); } } if (this.overT === 170) this.emit('levelend', {}); }
      this.time++;
      for (const P of F) this.hero(P, won ? 0 : inp[P.no], won);
      for (const e of this.enemies) {
        if (Math.abs(e.x - this.near(e).x) > 760 && !e.def.boss && !e.entering) continue;
        e.tick();
        if (e.y > OM.H + 80) { if (e.def.boss) { e.x = (this.x0 + this.x1) / 2; e.y = 0; } else { if (!e.dead) { e.dead = true; this.killed(e); this.emit('say', { a: this.owner(e.by, e), k: 'pitkill' }); } e.gone = true; } }
        // Kegeln: fliegende Gegner reißen andere um
        if (e.state === 'fly' && Math.abs(e.vx) > 4.5) for (const o of this.enemies) if (o !== e && !o.dead && o.state !== 'fly' && o.state !== 'lie' && !o.def.boss && Math.abs(o.x - e.x) < 24 && Math.abs(o.y - e.y) < 60) { o.hurt({ dmg: 8, kx: 4, ky: 4, r: 'Mid', stun: 18, stop: 3, sfx: 'thud' }, null, OM.sign(e.vx)); this.emit('bowl', { x: o.x, y: o.y - 50 }); this.owner(e.by, e).score += 80; }
      }
      if (this.enemies.some(e => e.gone)) this.enemies = this.enemies.filter(e => !e.gone);
      this.tickProjs(); this.hazards(); this.pickups();
      if (!this.over) this.fallen();
      if (!this.over) { this.runGags(); this.director(); }
    }
    /** Ein Tick für eine Spielfigur, samt Gelenken und Gruben. */
    hero(P, inp, won) {
      if (P.state === 'win') { P.at++; P.vx *= .7; } else P.tick(inp);
      if (won && !P.dead) P.hp = Math.max(1, P.hp);
      // Hexenschuss in Level 4
      if (this.joints && !this.over && !P.dead) { P.joint += .055; if (P.joint >= 100 && P.ground && P.state === 'free') { P.joint = 0; P.stun = 66; P.set('tired', 'tired'); P.vx = 0; this.emit('hexe', { a: P }); this.emit('say', { a: P, k: 'hexe', force: 1 }); } P.joint = Math.min(P.joint, 100); }
      if (P.ground && P.y >= OM.GROUND && !this.pits.some(q => P.x > q[0] - 30 && P.x < q[1] + 30)) P.safeX = P.x;
      if (P.y > OM.H + 70 && !P.dead) {
        P.hp -= 14; this.emit('pit', { a: P }); const pit = this.pits.find(q => P.x > q[0] - 60 && P.x < q[1] + 60); P.x = pit ? (P.safeX < pit[0] ? pit[0] - 72 : pit[1] + 72) : P.safeX; P.x = OM.clamp(P.x, this.x0 + 20, this.x1 - 20); P.y = 190; P.vy = 0; P.vx = 0; P.inv = 90; P.set('free', 'fall'); this.emit('say', { a: P, k: 'fall', force: 1 });
        if (P.hp <= 0) { P.hp = 0; P.dead = true; P.y = OM.GROUND; P.ground = true; P.inv = 0; P.set('lie', 'lie'); }
      }
      // K.o. im Flug über einer Grube: am letzten sicheren Platz landen
      else if (P.dead && P.y > OM.H + 70) { P.x = OM.clamp(P.safeX, this.x0 + 20, this.x1 - 20); P.y = OM.GROUND; P.vx = P.vy = 0; P.ground = true; P.set('lie', 'lie'); this.emit('pit', { a: P }); }
    }

    // ---- Zustand sichern und zurückspielen (Online-Koop). Reines JSON: Figuren stehen in einer Liste, Verweise auf sie sind {$a: id}. ----
    save() {
      const A = {}, reg = this.reg = this.reg || new Map();
      const enc = v => { if (typeof v !== 'object' || v === null) return v; if (Array.isArray(v)) return v.map(enc); if (v instanceof OM.Actor) { act(v); return { $a: v.id }; } if (v instanceof Set) return { $s: [...v] }; const o = {}; for (const k of Object.keys(v)) o[k] = enc(v[k]); return o; };
      const act = a => { if (A[a.id]) return; const o = A[a.id] = {}; reg.set(a.id, a); for (const k of Object.keys(a)) if (k !== 'w' && k !== 'def') o[k] = enc(a[k]); };
      const s = { $F: enc(this.fighters), $E: enc(this.enemies), $W: this.wave ? this.waves.indexOf(this.wave) : -1 }; for (const k of Object.keys(this)) if (!STATIC.has(k)) s[k] = enc(this[k]); s.$A = A; return s;
    }
    load(s) {
      const reg = this.reg = this.reg || new Map(), done = new Set();
      const dec = v => { if (typeof v !== 'object' || v === null) return v; if (Array.isArray(v)) return v.map(dec); if (v.$a !== undefined) return act(v.$a); if (v.$s) return new Set(v.$s); const o = {}; for (const k of Object.keys(v)) o[k] = dec(v[k]); return o; };
      const act = id => { const d = s.$A[id]; let a = reg.get(id); if (!a) { a = Object.create((d.team ? OM.Enemy : OM.Fighter).prototype); reg.set(id, a); } if (done.has(id)) return a; done.add(id); for (const k of Object.keys(a)) if (k !== 'w' && k !== 'def' && !(k in d)) delete a[k]; a.w = this; if (d.team) a.def = OM.ENEMIES[d.kind]; for (const k of Object.keys(d)) a[k] = dec(d[k]); return a; };
      for (const k of Object.keys(this)) if (!STATIC.has(k) && !(k in s)) delete this[k];
      for (const k of Object.keys(s)) if (k[0] !== '$') this[k] = dec(s[k]); this.fighters = dec(s.$F); this.enemies = dec(s.$E); this.wave = s.$W < 0 ? null : this.waves[s.$W];
    }
    sum(s) { let h = 0; for (const id in s.$A) { const f = s.$A[id]; for (const v of [f.x, f.y, f.hp, f.st, f.dir]) h = (Math.imul(h, 31) + Math.round(v * 16)) | 0; } return (Math.imul(h, 31) + s.time + s.seed) | 0; }

    /** Endabrechnung nach dem Level. */
    result() {
      const F = this.fighters, sec = Math.round(this.time / 60), hp = Math.round(F.reduce((s, f) => s + Math.max(0, f.hp), 0) / F.length), combo = Math.max(...F.map(f => f.maxCombo));
      const b = [['Restliche Energie', hp * 30], ['Zeitbonus', Math.max(0, this.L.par - sec) * 40], ['Beste Kombo', combo * 60], ['Leben übrig', this.lives * 1000], ['Goldene Kniescheiben', this.knees * 500]];
      const bonus = Math.round(b.reduce((s, x) => s + x[1], 0) * this.D.mul);
      const q = Math.min(1, hp / 100) * 1.4 + (this.lives - 1) * .7 + Math.min(1.2, combo / 25) + OM.clamp((this.L.par - sec) / this.L.par, 0, .6) + this.knees * .25;
      return { sec, bonus, lines: b, score: this.score + bonus, rank: OM.clamp(Math.floor(q), 0, 4), combo, knees: this.knees, lives: this.lives };
    }
  };
})(globalThis.OM);
