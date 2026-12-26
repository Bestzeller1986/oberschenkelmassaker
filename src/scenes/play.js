/* Phaser-Szenen: Titelbild, Story und Duell. Die Logik läuft in festen 60 Schritten pro Sekunde. */
(function (OM) {
  const step = (sc, dt, fn) => { sc.acc = Math.min(sc.acc + Math.min(dt, 100), OM.TICK * 4); let n = 0; while (sc.acc >= OM.TICK - .5) { sc.acc -= OM.TICK; fn(); n++; } return n; };

  /** Ein Fehler bei Bild oder Ton darf das Spiel nicht anhalten: melden und weiterspielen. */
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };

  // ---------- Titelbild: Matze trainiert vor dem grünen Haus ----------
  OM.TitleScene = class extends Phaser.Scene {
    constructor() { super('Title'); }
    create() {
      this.acc = 0; const w = this.w = new OM.World({ x0: 0, x1: 900 }), look = OM.Save.data.look; w.plats = []; w.L = null; w.haz = [{ id: 1, k: 'bag', x: 0, y: 0, len: 128, a: 0 }];
      const p = this.p = new OM.Fighter(w, { id: 1, look, x: 300, dir: 1 }); w.fighters = [p, { x: 300 }]; w.actors = () => [p]; this.st = new OM.Stage(this, w, 'strasse'); this.n = 0; this.v = 0; this.a = 0; this.st.camera = this.cam.bind(this);
    }
    cam() { const s = this.st, vw = s.vw = OM.viewW, c = this.cameras.main; const right = !OM.portrait; const px = right ? vw * .73 : vw * .5; s.cx = this.p.x - px + vw / 2 + 18; const z = 1.32; c.setZoom(OM.ZOOM * z); const X = this.p.x + 34 - (px - vw / 2) / z, Y = OM.portrait ? 226 : 214; c.centerOn(X + (Math.random() - .5) * s.shake, Y + (Math.random() - .5) * s.shake); s.shake *= .86; const L = s.L = X - vw / 2 - 10, W = vw + 20; s.sky.setPosition(L, 0).setDisplaySize(OM.MAX_W + 20, 360); [[s.far, .2, 1200], [s.mid, .5, 1400], [s.front, 1.35, 1600]].forEach(([im, f, w]) => { const o = -(((L * f) % w) + w) % w; im[0].x = L + o; im[1].x = im[0].x + w; }); s.front.forEach(f => f.setVisible(false)); for (const r of [s.haze, s.flash, s.darkR]) r.setPosition(L, -4).setSize(W, 370); s.vig.setPosition(X - vw / 2 / z - 4, Y - 180 / z - 4).setDisplaySize(vw / z + 8, 360 / z + 8); }
    update(t, dt) {
      const p = this.p, w = this.w, h = w.haz[0];
      step(this, dt, () => {
        this.n++; if (w.stop > 0) { w.stop--; return; } if (w.slow > 0) { w.slow--; if (w.slow % 3) return; }
        p.at += p.rate; if (p.state === 'move') { const m = OM.MOVES[p.move]; for (let i = 0; i < m.active.length; i++) if (p.at >= m.active[i][0] && p.hitN < i) { p.hitN = i; const big = p.move === 'thigh'; this.v += big ? .1 : .035; w.stop = big ? 12 : 4; const x = h.bx - 12, y = h.by + (big ? 10 : 0); this.st.burst(x, y, big ? 'burst2' : 'burst1', big ? .9 : .7); this.st.addShake(big ? 9 : 2); if (OM.Audio.ctx && !document.hidden && OM.UI.cur === 'title') this.st.snd(m.hits[Math.min(i, m.hits.length - 1)].sfx, x, { vol: .3 }); if (big) this.st.ring(x, y, 1.6, 0xffd84a); } if (p.at >= m.total) p.set('free', 'idle'); }
        else if (p.anim === 'win') { if (p.at >= OM.ANIMS.win.total) p.set('free', 'idle'); }
        else if (this.n % 70 === 0) { const k = this.k = ((this.k || 0) + 1) % 9; if (k === 8) p.set('free', 'win'); else p.startMove(['punchL', 'punchR', 'frontkick', 'thigh', 'lowkick', 'highkick', 'uppercut', 'thigh'][k]); }
        this.a += this.v; this.v += -this.a * .011; this.v *= .985; h.a = this.a; h.x = p.x + 66; h.y = 104; h.bx = h.x + Math.sin(h.a) * h.len; h.by = h.y + Math.cos(h.a) * h.len; w.drain();
      }); this.st.draw();
    }
  };

  // ---------- Story ----------
  OM.StoryScene = class extends Phaser.Scene {
    constructor() { super('Story'); }
    init(o) { this.o = o; }
    create() {
      this.as = [new OM.Assist(), new OM.Assist()]; this.acc = 0; this.paused = false; this.ended = false; const o = this.o, two = !!o.heroes; OM.Input.duo = o.mode === 'local'; const L = OM.LEVELS[o.level];
      this.w = new OM.StoryWorld(o.level, o); this.st = new OM.Stage(this, this.w, L.theme); const I = OM.Input, K = a => I.label(a), touch = I.isTouch || matchMedia('(pointer: coarse)').matches; if (touch) I.isTouch = true;
      const tips = !two && o.level === 0 && !OM.Save.data.tip && !o.check ? [{ t: () => touch ? 'Linker Daumen: ziehen zum Laufen.' : `${K('left')} / ${K('right')} oder Pfeiltasten: laufen.`, ok: p => p.x > 190 }, { t: () => OM.Input.easy() ? `${K('punch')} und ${K('kick')}: tippen oder halten. Beides mischen macht Kombos.` : `${K('punch')}: schlagen, ${K('kick')}: treten. Beides mischen!`, ok: p => p.combo >= 2 || p.score > 60 }, { t: () => OM.Input.easy() ? touch ? 'BLOCK: halten deckt, kurz antippen rollt weg.' : 'Alles loslassen: Matze deckt sich selbst.' : `${K('down')} halten: blocken. Kurz vor dem Treffer = Konter!`, ok: p => p.state === 'block' }, ...(OM.Input.easy() && !touch ? [{ t: () => `${K('kick')}: Low Kick. Vier davon machen den Oberschenkel blau.`, ok: p => p.move === 'lowkick' }] : []), { t: () => `Gelbe Leiste voll genug? ${K('spec')} = OBERSCHENKELSCHLAG!`, ok: p => p.used > 0 }] : [];
      this.scene.launch('Hud', { w: this.w, mode: 'story', tips, names: o.names || (two ? o.heroes.map(h => OM.HEROES[h].name) : null) }); this.hud = this.scene.get('Hud'); this.st.onLabel = (s, big) => { if (big) this.hud.slam(s, { s: 62, y: 118, life: 84 }); };
      this.rb = o.mode === 'online' ? new OM.Rollback(this.w, o.me, m => OM.Net.fast(m)) : null; OM.Net.rb = this.rb;
      OM.Audio.music(L.music); OM.UI.play(true, o.mode, 'story'); this.hud.note = ''; this.noteT = 0; this.title = 0; this.idle = 0;
    }
    ev(e) {
      const h = this.hud, w = this.w; safe(() => this.st.handle(e));
      switch (e.type) {
        case 'wave': break; case 'clear': h.go = 230; OM.Audio.play('go'); break;
        case 'bossintro': OM.Audio.music(this.w.L.boss.t === 'quad' ? 'quad' : 'boss'); this.bossName = e.a.def.name; OM.UI.dialog(OM.DIALOG[e.a.kind], e.a, w.fighters.slice().sort((a, b) => (b.kind === 'matze') - (a.kind === 'matze')), w.net ? null : () => w.endCut()); break;
        case 'line': OM.UI.dialogLine(e.i); break;
        case 'fight': OM.UI.dialogOff(); h.slam(this.bossName, { s: 40, y: 140, life: 80 }); OM.Audio.play('bell'); break;
        case 'comboend': if (e.n >= 10) h.slam(`${e.n}er-KOMBO`, { s: 26, y: 200, life: 50, r: 3 }); break;
        case 'finisher': h.slam('GIB IHM DEN REST!', { s: 40, y: 80, life: 70 }); break;
        case 'bossdead': if (e.a.kind === 'quad') this.grand(e.a); else h.slam('K.O.!', { s: 84, y: 150, life: 110 }); OM.Audio.music(''); setTimeout(() => this.w === w && !this.ended && OM.Audio.music('win'), 1500); break;
        case 'morph': h.slam(['', 'JACKETT AUS!', 'VOLLE QUADRIZEPSE!'][e.a.form], { s: 38, y: 120 }); break;
        case 'phase': h.slam('JETZT WIRD ER SAUER!', { s: 30, y: 110, life: 60 }); break;
        case 'levelend': if (!this.ended) this.finish(); break;
        case 'gameover': if (this.ended) break; this.ended = true; OM.Audio.music('lose'); setTimeout(() => OM.Flow.gameover(this.w, this.o), 700); break;
        case 'kill': OM.Save.data.stats.kills++; break; case 'special': if (e.m === 'thigh' && e.a.team === 0) OM.Save.data.stats.thigh++; break;
        case 'noenergy': break;
      }
    }
    /** Der letzte Schlag gegen den Quadfather: alles, was die Bühne hergibt. */
    grand(a) {
      const st = this.st, h = this.hud, at = (ms, f) => this.time.delayedCall(ms, f); st.zoomTo(a.x, a.y - 60, .7, 150);
      for (let i = 0; i < 6; i++) at(i * 230, () => { st.flashA = .8; st.addShake(14); st.ring(a.x, a.y - 60, 1.4 + i * .5, i % 2 ? 0xff4a2a : 0xffd84a); st.burst(a.x + OM.rnd(-40, 40), a.y - OM.rnd(20, 110), 'burst2', 1.2 + i * .12); st.spray(14, 'star', a.x, a.y - 60, { v: 7, g: .16, life: 60 }); st.snd(i % 2 ? 'heavy' : 'thigh', a.x); });
      h.slam('DAS FINALE', { s: 40, y: 76, life: 190, r: -3 }); at(260, () => h.slam('OBERSCHENKEL', { s: 88, y: 146, life: 180 })); at(560, () => h.slam('MASSAKER!', { s: 104, y: 236, life: 165, r: 3 })); at(1700, () => st.snd('crowd', a.x));
    }
    /** Online-Koop: die andere Seite ist weg. */
    alone(why) { const w = this.w; if (this.rb) { this.rb = null; OM.Net.rb = null; w.leave(1 - w.me); if (w.cut) { OM.UI.dialogOff(); w.endCut(); w.drain(); } } if (this.hud) { this.hud.note = why || ''; this.noteT = 300; } }
    finish() { this.ended = true; setTimeout(() => OM.Flow.levelDone(this.w, this.o), 500); }
    update(t, dt) {
      if (this.paused) return;
      const inp = OM.Input.read(0), w = this.w; if (OM.Input.charge) OM.Input.charge(w.player.energy, w.player.kit); const easy = OM.Input.easy(), in2 = this.o.mode === 'local' ? OM.Input.read(1) : 0;
      const one = (k, raw) => { const f = this.rb || !w.duo ? w.player : w.fighters.find(q => q.no === k); return easy && f && !w.cut ? this.as[k].tick(raw, w, f) : raw; };
      step(this, dt, () => {
        if (this.rb) { if (this.ended) { if (this.tail++ % 6 === 0) this.rb.packet(); return; } this.tail = 0; for (const e of this.rb.advance(one(0, inp))) this.ev(e); this.hud.note = this.rb.stall > 40 ? 'Verbindung stockt. Warte auf die andere Seite.' : this.noteT > 0 ? this.hud.note : ''; }
        else { const a = one(0, inp), b = this.o.mode === 'local' ? one(1, in2) : 0; if (w.duo || w.player.no === 0) w.tick(a, b); else w.tick(0, a); for (const e of w.drain()) this.ev(e); if (this.noteT > 0 && --this.noteT === 0) this.hud.note = ''; }
        if (!inp && !w.cut) { if (++this.idle === 60 * 9) { this.st.say(w.player, OM.quote('idle', w.player.kind)); this.idle = 0; } } else this.idle = 0; if (w.player.hp < 22 && !this.low) { this.low = 1; this.st.say(w.player, OM.quote('low', w.player.kind)); } if (w.player.hp > 50) this.low = 0; });
      if (this.title++ === 14) { this.hud.slam(w.L.name, { s: 38, y: 122, life: 130, r: -3 }); this.sub = 1; } if (this.title === 34) this.hud.slam(w.L.sub, { s: 17, y: 160, life: 110, r: 0, grad: 0, c: '#ffffff' });
      safe(() => this.st.draw()); if (this.hud.g) safe(() => this.hud.draw());
    }
  };

  // ---------- Duell: gegen Computer, zu zweit an einem Gerät oder online ----------
  OM.DuelScene = class extends Phaser.Scene {
    constructor() { super('Duel'); }
    init(o) { this.o = o; }
    create() {
      this.as = [new OM.Assist(.7), new OM.Assist(.7)]; this.acc = 0; this.paused = false; this.ended = false; const o = this.o; OM.Input.duo = o.mode === 'local';
      const pick = (id, look) => { const r = OM.ROSTER.find(q => q.id === id); return id === 'matze' && look ? Object.assign({}, r, { look }) : r; };
      this.w = new OM.DuelWorld(pick(o.p[0], o.looks[0]), pick(o.p[1], o.looks[1]), { seed: o.seed, rounds: 2 }); this.st = new OM.Stage(this, this.w, o.stage, { duel: 1 }); this.st.alt = this.w.fighters[0].look === this.w.fighters[1].look;
      if (this.st.alt) { const la = this.st.lightAt.bind(this.st); const F = this.w.fighters; this.st.lightAt = (x, y) => { const c = la(x, y); return x === F[1].x ? (((c >> 16) * .74 | 0) << 16) | ((((c >> 8) & 255) * .86 | 0) << 8) | Math.min(255, (c & 255) * 1.15 | 0) : c; }; }
      const nm = o.names || o.p.map(id => OM.ROSTER.find(r => r.id === id).name); this.scene.launch('Hud', { w: this.w, mode: 'duel', names: nm }); this.hud = this.scene.get('Hud'); this.st.onLabel = (s, big) => { if (big) this.hud.slam(s, { s: 56, y: 118, life: 84 }); };
      this.cpu = o.mode === 'cpu' ? new OM.CpuBrain(o.lvl) : null; this.rb = o.mode === 'online' ? new OM.Rollback(this.w, o.me, m => OM.Net.fast(m)) : null; if (this.rb) OM.Net.rb = this.rb;
      OM.Audio.music(OM.pick(['boss', 'level5', 'level1', 'quad'])); OM.UI.play(true, o.mode);
    }
    ev(e) {
      const h = this.hud; safe(() => this.st.handle(e));
      if (e.type === 'round') { h.slam(e.last ? 'LETZTE RUNDE' : `RUNDE ${e.n}`, { s: 52, y: 150, life: 62 }); OM.Audio.play('bell'); } else if (e.type === 'fight') { h.slam('AUF DIE SCHENKEL!', { s: 48, y: 150, life: 46 }); OM.Audio.play('hai'); }
      else if (e.type === 'ko') { h.slam(e.win < 0 ? 'DOPPEL-K.O.!' : e.time ? 'ZEIT VORBEI!' : 'K.O.!', { s: 80, y: 140, life: 100 }); if (e.perfect) setTimeout(() => h.g && h.slam('PERFEKT! OHNE KRATZER!', { s: 28, y: 200, life: 80 }), 700); OM.Audio.play('crowd', { at: .5, vol: .7 }); }
      else if (e.type === 'matchend' && !this.ended) { this.ended = true; OM.Flow.duelDone(e.win, this.o, this.w); } else if (e.type === 'comboend' && e.n >= 5) this.st.word(e.a.x, 120, `${e.n} TREFFER!`, 20);
    }
    /** Übungsraum: volle Energie, der Gegner erholt sich, die Uhr steht. */
    train(w) { const [a, b] = w.fighters; w.time = 3600; a.energy = 100; a.stam = 100; if (b.state === 'free') b.hp = b.maxHp; b.hp = Math.max(b.hp, 40); this.hud.note = 'Übungsraum. Alle Befehle stehen im Pausenmenü.'; }
    update(t, dt) {
      if (this.paused) return; const w = this.w, a = OM.Input.read(0), b = this.o.mode === 'local' ? OM.Input.read(1) : 0;
      const F = w.fighters, me = this.rb ? this.o.me : 0, ez = OM.Input.easy(), in0 = () => ez ? this.as[0].tick(a, w, F[me]) : a, in1 = () => ez ? this.as[1].tick(b, w, F[1]) : b; if (OM.Input.charge) OM.Input.charge(F[me].energy, F[me].kit);
      step(this, dt, () => { if (this.rb) { if (this.ended) { this.tail = (this.tail || 0) + 1; if (this.tail % 6 === 0 && this.tail < 240) this.rb.packet(); return; } for (const e of this.rb.advance(in0())) this.ev(e); this.hud.note = this.rb.stall > 40 ? 'Verbindung stockt. Warte auf die andere Seite.' : ''; } else { w.tick(in0(), this.o.train ? 0 : this.cpu ? this.cpu.think(w, 1) : in1()); if (this.o.train) this.train(w); for (const e of w.drain()) this.ev(e); } });
      safe(() => this.st.draw()); if (this.hud.g) safe(() => this.hud.draw());
    }
  };
})(globalThis.OM);
