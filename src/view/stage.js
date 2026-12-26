/* Bühne: zeichnet eine Spielwelt mit Phaser. Kulisse, Figuren, Licht, Wetter, Partikel, Comic-Effekte. */
(function (OM) {
  const { FW, FH, OX, OY } = OM.FRAME, Z = OM.ZOOM, G = OM.GROUND;
  const col = (r, g, b) => (OM.clamp(r, 0, 255) << 16) | (OM.clamp(g, 0, 255) << 8) | OM.clamp(b, 0, 255) | 0;
  OM.Stage = class {
    constructor(scene, w, theme, o = {}) {
      this.s = scene; this.w = w; this.T = OM.THEMES[theme]; this.theme = theme; this.o = o; this.t = 0; this.views = new Map(); this.parts = []; this.pool = []; this.fx = []; this.bub = [];
      this.cx = 0; this.shake = 0; this.zoom = 0; this.zoomT = 0; this.zx = 0; this.zy = 0; this.vw = OM.viewW || 640; this.flashA = 0; this.dark = 0;
      const a = scene.add, D = this.D = { sky: 0, far: 1, mid: 2, back: 3, haze: 4, light0: 5, plat: 10, prop: 14, act: 20, fxb: 40, front: 60, fog: 61, light1: 62, word: 70, bub: 80, dark: 65 };
      this.sky = a.image(0, 0, 'bg_sky').setOrigin(0).setDepth(D.sky); this.far = [0, 1].map(() => a.image(0, 0, 'bg_far').setOrigin(0).setDepth(D.far)); this.mid = [0, 1].map(() => a.image(0, 0, 'bg_mid').setOrigin(0).setDepth(D.mid)); this.front = [0, 1].map(() => a.image(0, 0, 'bg_front').setOrigin(0).setDepth(D.front).setAlpha(.92));
      for (let i = 0; scene.textures.exists('bg_b' + i); i++) a.image(i * 1000, 0, 'bg_b' + i).setOrigin(0).setDepth(D.back);
      const hz = this.T.haze; this.haze = a.rectangle(0, 0, 10, 10, parseInt(hz[0].slice(1), 16), hz[1]).setOrigin(0).setDepth(D.haze);
      this.vig = a.image(0, 0, 'vig').setOrigin(0).setDepth(D.fog); this.flash = a.rectangle(0, 0, 10, 10, 0xffffff, 0).setOrigin(0).setDepth(D.word - 1); this.darkR = a.rectangle(0, 0, 10, 10, 0x0a0418, 0).setOrigin(0).setDepth(D.act - 1);
      this.lines = a.graphics().setDepth(D.act - .5); this.wx = a.graphics().setDepth(D.front - 1); this.hzG = a.graphics().setDepth(D.prop + 1);
      w.plats.forEach((p, i) => { const k = `pl_${p.k}_${p.w}_${p.y}_${i}`; OM.tex(scene, k, () => OM.paintPlat(p.k, p.w, G - p.y, i)); a.image(p.x - 20, p.y - 20, k).setOrigin(0).setDepth(D.plat).setTint(this.tint(1.05)); });
      this.lights = (OM.themeLights || []).map(l => { const g = a.image(l.x, l.y, 'glow').setBlendMode('ADD').setTint(l.c).setScale(l.r / 64).setAlpha(l.i).setDepth(D.light1); const v = { l, g }; if (l.cone || l.shaft) { v.c = a.image(l.x, l.y - 4, 'cone').setOrigin(.5, 0).setBlendMode('ADD').setTint(l.c).setAlpha(l.i * .55).setDepth(D.light1); if (l.shaft) v.c.setAngle(18).setAlpha(.14).setScale(1, 1.25); } if (l.fire) { v.f = a.image(l.x, l.y + 12, 'flame').setOrigin(.5, 1).setDepth(D.light0); } return v; });
      if (w.props) this.props = w.props.map(p => a.image(p.x, p.y + 2, 'i_' + p.k).setOrigin(.5, 1).setDepth(D.prop).setTint(this.tint(1.1)));
      this.picks = new Map(); this.projV = new Map(); this.hz = new Map();
      this.drops = Array.from({ length: { rain: 90, drizzle: 46, leaves: 16, dust: 30, embers: 34 }[this.T.weather] || 0 }, () => ({ x: Math.random() * 900, y: Math.random() * 360, v: .6 + Math.random() * .8, a: Math.random() * 6 }));
    }
    tint(k = 1) { const [r, g, b] = this.T.tint, m = this.T.amb * k; return col(r * m, g * m, b * m); }
    /** Licht an einer Stelle: Grundton plus nahe Lampen. */
    lightAt(x, y) { const [r, g, b] = this.T.tint, m = this.T.amb; let R = r * m, Gg = g * m, B = b * m; for (const { l, k } of this.lights) { const d = Math.abs(l.x - x); if (d > l.r * 1.5) continue; const q = (1 - d / (l.r * 1.5)) * l.i * (k || 1) * 150; R += (l.c >> 16) / 255 * q; Gg += ((l.c >> 8) & 255) / 255 * q; B += (l.c & 255) / 255 * q; } if (this.flashSky > 0) { R += 70; Gg += 80; B += 110; } return col(R, Gg, B); }

    // ---------- Partikel und Effekte ----------
    part(k, x, y, o) { const p = this.pool.pop() || this.s.add.image(0, 0, 'px'); p.setTexture(k).setVisible(true).setPosition(x, y).setDepth(o.d || this.D.fxb).setAlpha(o.a === undefined ? 1 : o.a).setScale(o.s || 1).setTint(o.c === undefined ? 0xffffff : o.c).setAngle(o.r || 0).setBlendMode(o.add ? 'ADD' : 'NORMAL').setFlipX(false).setOrigin(.5); p.q = Object.assign({ vx: 0, vy: 0, g: 0, life: 30, t: 0, fade: 1, spin: 0, grow: 0, drag: 1 }, o); if (this.parts.length > 260) { const f = this.parts.shift(); this.free(f); } this.parts.push(p); return p; }
    free(p) { p.setVisible(false); this.pool.push(p); }
    spray(n, k, x, y, o) { for (let i = 0; i < n; i++) { const a = o.dir === undefined ? Math.random() * 6.28 : (o.dir + (Math.random() - .5) * (o.spread || 1.2)), v = (o.v || 3) * (.4 + Math.random()); this.part(k, x + OM.rnd(-4, 4), y + OM.rnd(-4, 4), Object.assign({}, o, { vx: Math.cos(a) * v, vy: Math.sin(a) * v + (o.up || 0), c: Array.isArray(o.c) ? OM.pick(o.c) : o.c, life: (o.life || 26) * (.6 + Math.random() * .7), s: (o.s || 1) * (.6 + Math.random() * .8), r: Math.random() * 360 })); } }
    ring(x, y, s, c = 0xffffff, sy = 1) { const r = this.part('ring', x, y, { c, life: 18, grow: .001, add: 1, a: .9 }); r.setScale(.12, .12 * sy); r.q.ring = [s, s * sy]; }
    burst(x, y, k, s = 1) { const b = this.part(k, x, y, { life: 9, r: Math.random() * 60 - 30, d: this.D.fxb + 1 }); b.q.pop = s; b.setScale(s * .5); }
    word(x, y, str, size = 22, c = '#ffe04a', o = {}) {
      const t = this.s.add.text(x, y, str, { fontFamily: OM.COMIC, fontSize: size + 'px', color: c, stroke: '#1a0c1c', strokeThickness: Math.max(3, size * .2), padding: { x: 6, y: 4 } }).setResolution(Z).setOrigin(.5).setDepth(this.D.word).setAngle(o.r === undefined ? OM.rnd(-14, 14) : o.r).setScale(.3);
      this.fx.push({ o: t, t: 0, life: o.life || 34, vy: o.vy === undefined ? -.5 : o.vy, s: o.s || 1 }); if (this.fx.length > 14) this.fx.shift().o.destroy(); return t;
    }
    /** Sprechblase über einer Figur. */
    say(a, str, o = {}) {
      if (str && a) { const F = this.w.fighters, m = F.find(f => f !== a); str = str.replace('{P}', m && OM.HEROES[m.kind] ? { matze: 'Matze', micha: 'Micha', geli: 'Geli' }[m.kind] : 'Komm'); if (a.team === 1 && F.every(f => f.kind === 'geli')) str = str.replace('Opa', 'Oma').replace('Der Matze', 'Die Geli'); }
      if (!str || !OM.Save.data.speech && !o.force) return; const old = this.bub.find(b => b.a === a); if (old) { if (old.t < 40 && !o.force) return; old.c.destroy(); this.bub.splice(this.bub.indexOf(old), 1); }
      const s = this.s, t = s.add.text(0, 0, str, { fontFamily: OM.FONT, fontSize: '11px', color: '#1c1226', fontStyle: 'bold', align: 'center', wordWrap: { width: 150 }, lineSpacing: -1 }).setResolution(Z).setOrigin(.5), w = Math.ceil(t.width / 2) + 8, h = Math.ceil(t.height / 2) + 5, g = s.add.graphics();
      g.fillStyle(0x1a1020).fillRect(-w, -h - 1, w * 2, h * 2 + 2).fillRect(-w - 1, -h, w * 2 + 2, h * 2).fillRect(-6, h, 11, 4).fillRect(-4, h + 4, 7, 4).fillRect(-3, h + 8, 4, 3); g.fillStyle(a.team === 0 ? 0xfffbe8 : 0xffe4dc).fillRect(-w + 1, -h + 1, w * 2 - 2, h * 2 - 2).fillRect(-4, h - 1, 7, 5).fillRect(-3, h + 4, 4, 3);
      const c = s.add.container(a.x, a.y - 100, [g, t]).setDepth(this.D.bub).setScale(.2); this.bub.push({ a, c, w, h, t: 0, life: 80 + str.length * 2.4 }); OM.Audio.speak(str, a.team === 0 && a.kind !== 'geli' ? .95 : { geli: 1.2, flitzer: 1.6, springer: 1.4, protz: .7, baron: .74, toni: .66, micha: .84, quad: .58, arthrose: 1.25 }[a.kind] || 1.12);
    }
    addShake(v) { if (OM.Save.data.shake) this.shake = Math.min(14, Math.max(this.shake, v)); }
    snd(k, x, o = {}) { OM.Audio.play(k, Object.assign({ pan: (x - this.cx) / (this.vw * .6) }, o)); }

    // ---------- Running Gag: Micha ----------
    /** Matze macht mit Wahrscheinlichkeit p nach `wait` Bildern einen Micha-Spruch und lacht sich mit `ha` kaputt. Nur Bild und Ton, die Spiellogik merkt nichts davon. */
    joke(a, p, wait, ha = .35) { if (!a || !a.look || !a.look.startsWith('matze') || this.gag || this.t < (this.gagT || 0) || Math.random() > p) return; this.gag = { a, t: this.t + wait, ha: Math.random() < ha, rare: a.move === 'thigh' && Math.random() < .16 }; }
    /** Micha, frisch am Oberschenkel getroffen. */
    aua() { return OM.quote(!this.w.L && this.w.fighters.some(f => f.kind === 'matze') ? 'schenkel' : 'schenkelX'); }
    jokes() {
      if (this.back && this.t > this.back[0]) { this.say(this.back[1], OM.quote('antwort')); this.back = null; }
      // Micha zeigt im Stehen gern den Bizeps und redet darüber
      const m = this.t % 60 === 0 && (this.w.L ? !this.w.cut && !this.w.over : this.w.phase === 'fight') && this.w.fighters.find(f => f.kind === 'micha' && f.anim === 'idle' && f.at > 24); if (m && this.t > (this.pumpT || 0) && Math.random() < .5) { this.pumpT = this.t + 600; this.say(m, OM.quote('pump')); }
      const g = this.gag; if (!g || this.t < g.t) return; const a = g.a; if (a.dead || a.state !== 'free') { if (a.dead || this.t > g.t + 90) this.gag = null; return; }
      this.gag = null; this.gagT = this.t + 420; this.say(a, OM.quote(!this.w.L && this.w.fighters.some(f => f.kind === 'micha') ? g.rare ? 'michaDuSpaet' : 'michaDu' : g.rare ? 'michaSpaet' : Math.random() < .55 ? this.w.L ? 'michaRuf' : 'michaRuf1' : 'micha'));
      const mi = this.w.L && this.w.fighters.find(f => f.kind === 'micha' && !f.dead); if (mi && Math.random() < .7) this.back = [this.t + 80, mi];   // Micha steht daneben und hört alles
      if (g.ha) { this.snd('laugh', a.x, { vary: .06 }); const v = this.views.get(a.id); if (v) v.laugh = 105; }
    }

    // ---------- Ereignisse der Spiellogik ----------
    handle(e) {
      const a = e.a, w = this.w, top = a ? a.y - a.h * .62 : 0;
      switch (e.type) {
        case 'swing': { const m = OM.MOVES[e.m]; this.snd(m.special ? 'swing2' : 'swing', a.x, { vol: a.team ? .5 : .8 }); if (a.team === 0 && Math.random() < .25) this.snd(OM.pick(['ha', 'hu']), a.x, { vol: .45, rate: a.look.startsWith('matze') ? .95 : 1.15 }); break; }
        case 'special': this.snd('special', a.x); if (e.m === 'thigh' || e.m === 'eThigh') { this.snd('windup', a.x, { at: .1 }); this.snd('hai', a.x, { at: .28, rate: a.team ? .75 : .95 }); } if (e.m === 'rage') { this.snd('ragestart', a.x); this.snd('roar', a.x); this.addShake(5); } if (e.m === 'back') this.snd('hai', a.x, { rate: 1.2 });
          this.ring(a.x, a.y - 44, .8, e.m === 'rage' ? 0xff4a2a : 0xffd84a); if (!e.quiet && Math.random() < .55 && e.m !== 'backland' && OM.QUOTES[e.m] && (OM.HEROES[a.kind] || e.m === 'breit')) this.say(a, OM.quote(e.m, a.kind)); break;
        case 'cine': this.zoomTo(a.x + a.dir * 34, a.y - 56, .5, 34); this.dark = 1; this.speed = 26; OM.Audio.duck(.35, .5); break;
        case 'hit': this.hit(e); break;
        case 'block': this.snd('block', a.x); this.burst(a.x + a.dir * 18, top, 'burst3', .7); this.spray(4, 'px', a.x + a.dir * 18, top, { c: [0xffffff, 0x9ad8ff], v: 3 }); break;
        case 'parry': this.snd('parry', a.x); this.burst(a.x + a.dir * 20, top, 'burst3', 1.3); this.ring(a.x + a.dir * 20, top, 1, 0x8ad8ff); this.word(a.x, a.y - 118, 'KONTER!', 24, '#8ae0ff'); break;
        case 'limp': this.word(a.x, a.y - 124, 'BLAUER OBERSCHENKEL!', 19, '#9a8aff', { life: 56, r: -5 }); this.say(a, a.kind === 'micha' ? this.aua() : a.kind === 'geli' ? OM.quote('limp', 'geli') : a.look.startsWith('matze') || a.team === 0 ? 'Mein Schenkel!' : OM.quote('limp')); this.snd('ow5', a.x); this.joke(w.fighters.find(f => f !== a && f.team !== a.team), .5, 80); break;
        case 'helped': this.snd('heal', a.x); this.word(a.x, a.y - 110, 'WEITER GEHT\'S!', 22, '#8ae04a'); this.ring(a.x, a.y - 40, 1.4, 0x8ae04a); this.say(e.by || a, OM.quote('helped', (e.by || a).kind), { force: 1 }); break;
        case 'talk': { const T = OM.TALK.filter(t => t.every(q => w.fighters.some(f => f.kind === q[0]))); if (!e.i) this.chat = OM.pick(T); const [k, s] = (this.chat || T[0])[e.i]; this.say(w.fighters.find(f => f.kind === k), s, { force: 1 }); break; }
        case 'jump': this.snd(e.dbl ? 'djump' : 'jump', a.x); if (e.dbl) this.ring(a.x, a.y, .3, 0xffffff, .3); else this.dust(a.x, a.y, 4); break;
        case 'land': this.snd('land', a.x); this.dust(a.x, a.y, e.v > 8 ? 6 : 3); break;
        case 'dodge': this.snd('dodge', a.x); this.dust(a.x, a.y, 4); break;
        case 'thud': this.snd('thud', a.x, { vol: .8 }); this.dust(a.x, a.y, 8); this.addShake(e.big ? 7 : 2); break;
        case 'wallhit': this.snd('punch2', a.x, { vol: .6 }); this.burst(a.x, top, 'burst1', .8); break;
        case 'crash': this.snd('heavy', a.x); this.addShake(8); this.word(a.x, a.y - 120, 'KRACH!', 26); this.spray(12, 'star', a.x, top, { v: 4, g: .15, s: .8 }); break;
        case 'dizzy': this.snd('ow5', a.x, { vol: .6 }); break;
        case 'tell': { const n = this.part('note', a.x, a.y - a.h - 24, { life: 24, vy: -.4, d: this.D.word }); n.q.pop = 1; if (a.def && a.def.boss) this.snd('alarm', a.x); break; }
        case 'shock': this.snd('quake', e.x); this.addShake(6 + e.big * 2); this.ring(e.x, e.y - 4, 1.1, 0xffe0b0, .3); this.dust(e.x, e.y, 12); break;
        case 'quake': this.addShake(12); this.word(a.x, a.y - 130, 'BEBEN!', 30, '#ff8a3a'); break;
        case 'whoosh': this.snd('swing2', a.x); break;
        case 'proj': if (e.k !== 'shock' && e.k !== 'kickbin') this.snd('swing2', e.x); break;
        case 'bounce': this.snd('thud', e.x, { vol: .4 }); break;
        case 'reflect': this.snd('parry', e.x); this.snd('kick', e.x); this.burst(e.x, e.y, 'burst0', 1); this.word(e.x, e.y - 34, 'RETOURE!', 24, '#8affb0'); break;
        case 'break': { const c = { bin: [0x4a5a68, 0x7a8a98, 0x3a8a4a, 0xd8d8c0], kickbin: [0x4a5a68, 0x7a8a98, 0xd8d8c0], crate: [0xa87840, 0xc09050, 0x7a5228], bottle: [0x5ab06a, 0xb8f0c0], syringe: [0x8affa0, 0xe8f0f0], orb: [0x5aff8a, 0xffffff], dummy: [0xc83a34, 0xd8a878, 0xe8e0d0] }[e.k] || [0xaaaaaa]; this.snd({ crate: 'crate', bottle: 'glass', syringe: 'glass', orb: 'zap', ball: 'thud', shock: 'thud' }[e.k] || 'clang', e.x); this.spray(e.prop ? 16 : 8, 'px', e.x, e.y - (e.prop ? 22 : 0), { c, v: 4, up: -2, g: .28, s: 2, life: 36, spin: 12 }); if (e.k === 'dummy') this.word(e.x, e.y - 90, 'FEIERABEND!', 20); break; }
        case 'dummy': this.snd('slap', e.x); this.burst(e.x, e.y, 'burst1', .6); this.word(e.x + OM.rnd(-14, 14), e.y - 34, 'AUA', 15, '#ffffff'); break;
        case 'kill': if (!a.def.boss) { this.snd(OM.pick(['ko0', 'ko1', 'ko2']), a.x, { vol: .8, rate: this.voice(a) }); this.word(a.x, a.y - 110, '+' + a.def.score, 15, '#ffffff', { r: 0, vy: -.9 }); } break;
        case 'bowl': this.snd('clang', e.x, { vol: .5 }); this.word(e.x, e.y - 40, 'STRIKE!', 22, '#8affb0'); break;
        case 'poof': this.snd('poof', a.x); for (let i = 0; i < 12; i++) this.part('steam', a.x + OM.rnd(-20, 20), a.y - OM.rnd(0, 100), { c: 0x8affa8, life: 30, vy: -1, grow: .02, a: .8 }); break;
        case 'honk': this.snd('honk', this.cx - e.d * 200, { vary: 0 }); this.warn = { d: e.d, t: 76 }; break;
        case 'steam': this.snd('steam', e.x, { vol: .6 }); break;
        case 'wind': this.snd('wind', this.cx, { gap: 2 }); break;
        case 'bolt': this.snd('thunder', e.x); this.addShake(6); this.flashSky = 12; { const b = this.part('bolt', e.x, G - 150, { life: 14, add: 1 }); b.setFlipX(Math.random() < .5); } this.spray(12, 'px', e.x, G - 4, { c: [0xffffff, 0x9ad8ff], v: 4, up: -2, g: .2, s: 1.5 }); break;
        case 'burn': this.word(a.x, a.y - 100, 'HEISS!', 18, '#ff8a4a'); break;
        case 'pick': { const g = e.k === 'knie'; this.snd(g ? 'gold' : e.k === 'espresso' || e.k === 'magnesium' ? 'pick' : 'heal', e.x); this.spray(g ? 18 : 8, 'star', e.x, e.y - 12, { v: 2.6, g: .06, s: .7, up: -1 }); this.word(e.x, e.y - 40, { pflaster: 'WÄRMEPFLASTER!', brezel: 'BREZEL!', espresso: 'ESPRESSO!', magnesium: 'MAGNESIUM!', knie: 'GOLDENE KNIESCHEIBE!' }[e.k], 15, g ? '#ffd83a' : '#ffffff', { r: 0, life: 46 }); if (g || Math.random() < .5) this.say(w.fighters[0], OM.quote(e.k, w.fighters[0].kind)); break; }
        case 'poison': this.part('px', a.x + OM.rnd(-8, 8), a.y - OM.rnd(20, 80), { c: 0x6aff8a, vy: -.6, s: 2, life: 30 }); break;
        case 'noenergy': this.snd('nope', a.x); this.word(a.x, a.y - 112, 'ZU WENIG ENERGIE', 12, '#b8c0d0', { r: 0, life: 24 }); break;
        case 'pit': this.snd('ko2', a.x, { rate: .9 }); this.addShake(5); break;
        case 'hexe': this.snd('groan', a.x); this.word(a.x, a.y - 124, 'HEXENSCHUSS!', 26, '#ff8aa0', { life: 60, r: -4 }); this.addShake(5); break;
        case 'phase': this.snd('roar', a.x); this.addShake(8); this.ring(a.x, a.y - 60, 1.6, 0xff4a2a); break;
        case 'formdown': this.addShake(10); this.snd('ko', a.x); break;
        case 'morph': this.snd('morph', a.x); this.snd('roar', a.x, { rate: .8, at: .6 }); this.addShake(13); this.flashA = .8; this.ring(a.x, a.y - 60, 2, 0xffa03a); this.spray(26, 'px', a.x, a.y - 70, { c: [0x38343f, 0xffffff, 0xd8342a], v: 6, g: .2, s: 3, life: 50, spin: 14 }); this.say(a, OM.quote(a.ph.say), { force: 1 }); break;
        case 'finisher': this.snd('bell', a.x); this.addShake(8); break;
        case 'bossdead': case 'ko': if (e.type === 'ko' && e.time) { this.snd('bell', this.cx); break; } this.snd('ko', this.cx); this.addShake(14); this.flashA = 1; this.dark = 1; this.speed = 50; OM.Audio.duck(.1, 1.2); if (a) { this.zoomTo(a.x, a.y - 60, .45, 80); this.snd('ko0', a.x, { at: .3, rate: .7 }); } break;
        case 'revive': this.snd('ragestart', a.x); this.ring(a.x, a.y - 40, 2, 0xffd84a); this.say(a, OM.quote('revive')); break;
        case 'say': { const p = { ache: 1, sprint: 1, back: .9, win: 1, call: 1, pitkill: 1, duelwin: 1 }[e.k]; if (e.force || Math.random() < (p === undefined ? 1 : p)) this.say(a, OM.quote((e.k === 'win' || e.k === 'duelwin') && a.look.startsWith('matze') && Math.random() < .15 ? 'michaSpaet' : a.kind === 'micha' && e.k === 'duelwin' ? 'pump' : e.k, a.kind), { force: e.force }); if (e.k === 'ache' || e.k === 'sprint') this.snd('groan', a.x, { vol: .7 }); break; }
      }
    }
    voice(a) { return { geli: 1.45, flitzer: 1.5, springer: 1.35, protz: .72, baron: .75, toni: .68, micha: .85, quad: .6, arthrose: 1.2, treter: 1.1, dodger: 1.15 }[a.kind] || 1; }
    dust(x, y, n) { if (y > G + 4) return; for (let i = 0; i < n; i++) this.part('dust', x + OM.rnd(-14, 14), y - 3, { vx: OM.rnd(-1.4, 1.4), vy: OM.rnd(-.8, -.1), life: 20, grow: .015, s: OM.rnd(.4, .9), a: .75, c: this.tint(1.1), d: this.D.act + 2 }); }
    zoomTo(x, y, z, t) { this.zx = x; this.zy = y; this.zoomW = z; this.zoomT = t; }
    hit(e) {
      const { a, by, hit, dmg, die } = e, dir = by ? OM.sign(a.x - by.x) : 1, ty = { Hi: .8, Mid: .55, Low: .3 }[hit.r] || .5, x = a.x - dir * a.hw * .5, y = a.y - a.h * (a.state === 'fly' && a.juggle > 1 ? .4 : ty), pl = a.team === 0 && this.w.enemies.length + (this.w.L ? 1 : 0) > 0;
      this.snd(hit.sfx, x); if (Math.random() < (dmg > 10 ? .75 : .35)) this.snd('ow' + (Math.random() * 6 | 0), x, { vol: .6, rate: this.voice(a), gap: .12 });
      this.burst(x, y, hit.big ? 'burst2' : dmg > 11 ? 'burst0' : 'burst1', hit.big ? 1.3 : OM.clamp(.45 + dmg / 24, .5, 1.2));
      this.spray(OM.clamp(4 + dmg / 3 | 0, 4, 20), 'px', x, y, { c: [0xffffff, 0xffe86a, 0xffa83a], dir: dir > 0 ? -.3 : Math.PI + .3, spread: 2, v: 3 + dmg / 9, g: .12, s: 1.5, life: 22 });
      if (dmg > 7) this.spray(dmg > 14 ? 5 : 2, 'px', x, y, { c: [0xd8283a, 0xa81a2c], dir: dir > 0 ? -.5 : Math.PI + .5, v: 3, up: -1, g: .24, s: 1.6, life: 28 });
      if (dmg > 9 && Math.random() < .6) this.spray(3, 'px', x, y - 8, { c: 0xbfe8ff, v: 3.4, up: -1.6, g: .2, s: 1.2 });
      if (hit.shake) this.addShake(hit.shake);
      if (hit.big) { this.ring(x, y, 2.4); this.ring(x, y, 1.5, 0xffd84a); this.flashA = .9; this.spray(16, 'star', x, y, { v: 6, g: .16, life: 46 }); this.zoomTo(a.x, a.y - 50, .22, 30); this.speed = 24; OM.Audio.duck(.3, .6); if (navigator.vibrate) try { navigator.vibrate([40, 30, 90]); } catch (q) { } }
      else if (hit.shake > 4) this.ring(x, y, 1.1);
      if (hit.label) { this.onLabel && this.onLabel(hit.label, hit.big, by); if (!hit.big) this.word(OM.clamp(x, this.cx - this.vw / 2 + 80, this.cx + this.vw / 2 - 80), y - 62, hit.label, 26, '#ffd83a', { life: 52, r: OM.rnd(-6, 6) }); }
      else if (hit.word || dmg > 11) this.word(x + dir * 14, y - 30, OM.pick(OM.WORDS), 20 + Math.min(12, dmg * .5), pl ? '#ff8a7a' : OM.pick(['#ffe04a', '#ff9a3a', '#ffffff']));
      this.word(a.x + OM.rnd(-12, 12), a.y - a.h - 8, String(Math.max(1, Math.round(dmg))), 13, pl ? '#ff6a5a' : '#ffffff', { r: 0, vy: -1, life: 26 });
      if (a.kind === 'micha') { if (!die && hit.low && Math.random() < (hit.big ? .8 : .12)) this.say(a, this.aua()); } else if (a.look.startsWith('matze') === false && a.team === 1 && !die && Math.random() < .07) { this.say(a, OM.quote('ehurt')); this.joke(by, .3, 50); } if (by && by.move === 'thigh') this.joke(by, .45, 45, .75); else if (die) this.joke(by, .15, 20);
      if (by && by.team === 0 && OM.HEROES[by.kind] && die && !this.gag && Math.random() < .22) this.say(by, OM.quote('hit', by.kind));
      const v = this.views.get(a.id); if (v) v.flash = 4;
    }

    // ---------- Bild für Bild ----------
    camera() {
      const w = this.w, F = w.fighters, vw = this.vw = OM.viewW; let tx, lo = w.x0, hi = w.x1;
      if (w.L) { const P = w.player || F[0]; tx = F.length > 1 ? (F[0].x + F[1].x) / 2 : P.x + P.dir * 34 + P.vx * 8; if (w.lock) { lo = w.lock[0]; hi = w.lock[1]; if (hi - lo < vw) { const m = (lo + hi) / 2; lo = m - vw / 2; hi = m + vw / 2; } } lo = Math.max(0, lo); hi = Math.min(w.L.len, hi); if (hi - lo < vw) { if (lo <= 0) hi = vw; else lo = hi - vw; } }
      else tx = (F[0].x + F[1].x) / 2;
      if (OM.sidePad) { tx += OM.sidePad * .4; hi += OM.sidePad; }
      tx = OM.clamp(tx, lo + vw / 2, Math.max(lo + vw / 2, hi - vw / 2)); if (this.cx === 0) this.cx = tx; this.cx += OM.clamp((tx - this.cx) * .14, -14, 14);
      if (this.zoomT > 0) this.zoomT--; this.zoom += ((this.zoomT > 0 ? this.zoomW : 0) - this.zoom) * .2;
      // Im Duell rückt die Kamera heran, wenn die beiden nah beieinander sind
      const near = w.L ? 0 : OM.clamp(Math.min(vw / (Math.abs(F[0].x - F[1].x) + 300), 330 / (OM.GROUND + 46 - Math.min(F[0].y, F[1].y) + 190)) - 1, 0, .34); this.near = (this.near || 0) + (near - (this.near || 0)) * .05;
      const c = this.s.cameras.main, z = this.zoom + this.near, q = Math.min(1, this.zoom * 2.4), sh = this.shake; let X = this.cx + (this.zx - this.cx) * q, Y = 180; if (this.near > .001) Y = 360 - 180 / (1 + z); Y += (this.zy - Y) * q; const hw = vw / 2 / (1 + z), hh = 180 / (1 + z); X = OM.clamp(X, this.cx - vw / 2 + hw, this.cx + vw / 2 - hw); Y = OM.clamp(Y, hh, 360 - hh);
      c.setZoom(Z * (1 + z)); c.centerOn(X + (Math.random() - .5) * sh, Y + (Math.random() - .5) * sh * .8); if ((this.shake *= .86) < .3) this.shake = 0;
      const L = this.L = this.cx - vw / 2 - 6, W = vw + 12;
      this.sky.setPosition(L, 0).setDisplaySize(Math.max(W, OM.MAX_W + 8), 360); [[this.far, .2, 1200], [this.mid, .5, 1400], [this.front, 1.35, 1600]].forEach(([im, f, w]) => { const o = -(((L * f) % w) + w) % w; im[0].x = Math.round((L + o) * 2) / 2; im[1].x = im[0].x + w; });
      for (const r of [this.haze, this.flash, this.darkR]) r.setPosition(L, -4).setSize(W, 370); this.vig.setPosition(L, -4).setDisplaySize(W, 368);
    }
    actor(a) {
      let v = this.views.get(a.id); const s = this.s;
      if (!v || v.look !== a.look) { if (v) this.kill(v); const add = s.add; v = { look: a.look, flash: 0, sh: add.image(0, 0, 'shadow').setDepth(this.D.act - .2), im: add.image(0, 0, 'ch_' + a.look), hp: 0, al: 1 }; if (this.T.wet) v.rf = add.image(0, 0, 'ch_' + a.look).setDepth(this.D.light0).setAlpha(.24); this.views.set(a.id, v); }
      // Lachen nur, solange Matze steht. Jede Bewegung geht vor.
      if (v.laugh > 0) v.laugh--; const ha = v.laugh > 0 && a.state === 'free' && (a.anim === 'idle' || a.anim === 'tired'), sw = OM.LOOKS[a.look].swap, an = ha ? 'laugh' : sw && sw[a.anim] || a.anim;
      const f = OM.frameAt(an, ha ? 105 - v.laugh : a.at), p = OM.ANIMS[an].frames[f].p, fl = (a.dir < 0) !== !!p.flip, fr = an + f, tx = s.textures.get('ch_' + a.look), key = tx.has(fr) ? fr : 'idle0', sc = a.scale; let y = a.y;
      if (a.state === 'fly') { const l = OM.POSE; y += 0; }
      v.im.setFrame(key).setOrigin(fl ? 1 - OX / FW : OX / FW, OY / FH).setFlipX(fl).setPosition(Math.round(a.x * 2) / 2, Math.round((y + 2) * 2) / 2).setDepth(this.D.act + (a.team === 0 ? 5 : 0) + (a.state === 'lie' ? -1 : 0) + (a.id % 10) * .05);
      if (v.flash > 0) { v.flash--; v.im.setTintFill(0xffffff); } else { let t = this.lightAt(a.x, a.y); if (a.rageT > 0 && (this.t >> 2) % 2) t = 0xff9a7a; if (a.poison > 0 && (this.t >> 3) % 2) t = 0x9affa8; if (a.act && a.def && a.actT < 26 && (this.t >> 2) % 2) t = 0xffb0a0; v.im.setTint(t); }
      const al = a.hide ? 0 : a.dead && a.state === 'lie' && a.removable && a.st > 34 ? ((this.t >> 1) % 2 ? .25 : .9) : a.inv > 2 && a.state !== 'dodge' && a.state !== 'getup' && a.state !== 'move' && a.state !== 'morph' ? ((this.t >> 1) % 2 ? .45 : 1) : 1; v.im.setAlpha(al);
      const gy = Math.min(this.w.groundAt({ x: a.x, y: a.y }, a.y), 999), d = gy - a.y; v.sh.setVisible(gy < 900 && !a.hide).setPosition(a.x, gy + 1).setScale(sc * OM.clamp(1 - d / 220, .3, 1) * (a.state === 'lie' ? 1.5 : 1), 1).setAlpha(OM.clamp(1 - d / 260, .2, 1));
      if (v.rf) v.rf.setFrame(key).setOrigin(fl ? 1 - OX / FW : OX / FW, OY / FH).setFlipX(fl).setFlipY(true).setPosition(a.x + Math.sin(this.t * .1) * 1, gy + 2 + d).setOrigin(fl ? 1 - OX / FW : OX / FW, 1 - OY / FH).setTint(0x8a9ae0).setVisible(gy < 900 && !a.hide).setAlpha(.2 * al);
      // Nachbilder
      const trail = a.rageT > 0 || a.state === 'dodge' || a.sprinting || (a.state === 'move' && OM.MOVES[a.move] && OM.MOVES[a.move].special) || a.act === 'charge' && a.actT > 26 || a.act === 'spin';
      if (trail && this.t % 4 === 0 && Math.abs(a.vx) + Math.abs(a.vy) > 1.5) { const g = this.part('ch_' + a.look, a.x, y + 2, { life: 13, a: .45, c: a.rageT > 0 ? 0xff5a3a : a.team ? 0xff8a6a : 0x6ab8ff, d: this.D.act - .1 }); g.setFrame(key).setOrigin(fl ? 1 - OX / FW : OX / FW, OY / FH).setFlipX(fl); }
      if (a.sprinting && a.ground && this.t % 7 === 0) this.dust(a.x - a.dir * 14, a.y, 1);
      if (a.state === 'dizzy' && this.t % 2 === 0) { const q = this.t * .16; for (const k of [0, 2.1, 4.2]) this.part('star', a.x + Math.cos(q + k) * 20, a.y - a.h - 12 + Math.sin(q + k) * 5, { life: 3, s: .8, fade: 0, d: this.D.act + 6 }); }
      if (a.state === 'tired' && this.t % 14 === 0) this.part('px', a.x + a.dir * 14, a.y - 74, { c: 0xbfe8ff, vy: .2, g: .1, vx: a.dir * .5, s: 2, life: 26 });
      // Gelis Kippe: glüht im Takt der Züge und raucht vor sich hin
      if (p.kippe && !a.hide && al === 1) { const X = a.x + (fl ? -1 : 1) * p.kippe[0] * OM.LOOKS[a.look].scale, Y = a.y + 2 + p.kippe[1] * OM.LOOKS[a.look].scale, q = Math.max(0, Math.sin(this.t * .035)) ** 3;
        this.part('glow', X, Y, { life: 2, fade: 0, add: 1, c: 0xff6a2a, s: .1 + .12 * q, a: .55 + .45 * q, d: this.D.act + 6 }); if (this.t % 2 === 0) this.part('px', X, Y, { life: 3, fade: 0, c: q > .4 ? 0xffc040 : 0xff5a2a, s: .8, d: this.D.act + 6 });
        if (this.t % 11 === 0) this.part('steam', X, Y - 1, { vx: OM.rnd(-.12, .12) - a.vx * .05, vy: -OM.rnd(.4, .65), life: 62, s: .13, grow: .0065, a: .55, d: this.D.act + 6 }); }
      if (a.limp > 0) this.part('bruise', a.x + a.dir * 7 * sc, a.y - 38 * sc, { life: 2, fade: 0, d: this.D.act + 5.5, s: sc });
      // Koop: wer liegt, wartet auf Hilfe
      if (a.team === 0 && a.down > 0 && this.w.fighters.length > 1) { const g = this.hzG, X = a.x - 26, Y = a.y - 54; g.fillStyle(0x140a18).fillRect(X - 2, Y - 2, 56, 11); g.fillStyle(0x3a2a48).fillRect(X, Y, 52, 7); g.fillStyle(0x8ae04a).fillRect(X, Y, 52 * a.help / 70, 7); if ((this.t >> 4) % 2 || a.help) g.fillStyle(0x8ae04a).fillTriangle(a.x - 7, Y - 16, a.x + 7, Y - 16, a.x, Y - 6); }
      // kleine Lebensleiste über angeschlagenen Gegnern
      if (this.w.L && a.team === 1 && !a.def.boss && a.hp < a.maxHp && !a.dead) { const g = this.hzG, X = a.x - 16, Y = a.y - a.h - 14; g.fillStyle(0x1a1020).fillRect(X - 1, Y - 1, 34, 5); g.fillStyle(0x5a2030).fillRect(X, Y, 32, 3); g.fillStyle(0xff5a3a).fillRect(X, Y, 32 * a.hp / a.maxHp, 3); }
    }
    kill(v) { v.im.destroy(); v.sh.destroy(); if (v.rf) v.rf.destroy(); }
    hazards() {
      const w = this.w, g = this.hzG;
      for (const h of w.haz || []) {
        if (Math.abs(h.x - this.cx) > this.vw + (h.w || 0)) continue;
        if (h.k === 'bag' && h.bx) { let b = this.hz.get(h.id); if (!b) { b = this.s.add.image(0, 0, 'bag').setOrigin(.5, .5).setDepth(this.D.act + 7); this.hz.set(h.id, b); } b.setPosition(h.bx, h.by).setRotation(-h.a).setTint(this.lightAt(h.bx, h.by)); g.lineStyle(2, 0x2a2a34).lineBetween(h.x, 18, h.bx - Math.sin(h.a) * 28, h.by - Math.cos(h.a) * 28); g.fillStyle(0x0a0614, .3).fillEllipse(h.bx, G + 2, 34, 6); }
        else if (h.k === 'steam' && h.on2) { if (this.t % (h.on2 === 1 ? 2 : 6) === 0) this.part('steam', h.x + OM.rnd(-7, 7), G - 4, { vy: h.on2 === 1 ? -OM.rnd(3.4, 5) : -1, vx: OM.rnd(-.3, .3), life: h.on2 === 1 ? 30 : 16, grow: .03, a: .75, s: .6 }); }
        else if (h.k === 'belt') { const n = 6; g.fillStyle(0x4a505c); for (let i = 0; i < h.w / 14; i++) { const X = h.x + (((i * 14 + this.t * h.v) % h.w) + h.w) % h.w; g.fillRect(X, 297, 6, 2); g.fillRect(X + 2, 306, 6, 2); } }
        else if (h.k === 'wind' && h.on2) { if (this.t % 2) this.part('px', this.cx + this.vw / 2, OM.rnd(40, 320), { vx: -14, life: 60, a: .5, s: 1 }).setScale(12, .5); }
      }
      for (const b of w.bolt || []) if (b.t < 52) { const q = b.t / 52; g.fillStyle(0xffe04a, .2 + .3 * ((this.t >> 2) % 2)).fillEllipse(b.x, G + 2, 56 * q + 8, 10); g.lineStyle(1, 0xffffff, .5).lineBetween(b.x, 0, b.x, G); }
      const ids = new Set(); for (const c of w.cars || []) { ids.add('c' + c.id); let v = this.hz.get('c' + c.id); if (!v) { v = this.s.add.image(0, 0, ['gokart', 'gocar1', 'gocar2'][c.c]).setOrigin(.5, 1).setDepth(this.D.act + 8); v.g = this.s.add.image(0, 0, 'cone').setOrigin(.5, 0).setBlendMode('ADD').setTint(0xffe8a0).setDepth(this.D.act + 8).setAlpha(.5); this.hz.set('c' + c.id, v); } v.setPosition(c.x, G + 8 + Math.sin(this.t) * .7).setFlipX(c.d < 0).setTint(this.tint(1.3)); v.g.setPosition(c.x + c.d * 54, G - 14).setAngle(c.d > 0 ? -92 : 92); if (this.t % 3 === 0) this.dust(c.x - c.d * 56, G, 1); }
      for (const [k, v] of this.hz) if (typeof k === 'string' && !ids.has(k)) { v.g.destroy(); v.destroy(); this.hz.delete(k); }
      if (this.warn && this.warn.t-- > 0 && (this.t >> 3) % 2) { const X = this.warn.d > 0 ? this.L + 24 : this.L + this.vw - 12; g.fillStyle(0xff3a2a).fillTriangle(X - 12, 262, X + 12, 262, X, 240); g.fillStyle(0xffffff).fillRect(X - 1, 246, 3, 8).fillRect(X - 1, 256, 3, 3); }
    }
    weather() {
      const g = this.wx, k = this.T.weather, L = this.L, W = this.vw + 20; g.clear();
      for (const d of this.drops) {
        const X = L + (((d.x - this.cx * .9) % W) + W) % W;
        if (k === 'rain' || k === 'drizzle') { const r = k === 'rain'; d.y += (r ? 13 : 8) * d.v; d.x -= r ? 3.4 : 1; if (d.y > 318 + d.a * 6) { if (r) { g.fillStyle(0xb8c8ff, .5).fillRect(X - 2, d.y - 8, 4, 1); } d.y = -20; d.x = Math.random() * 900; } g.lineStyle(1, r ? 0xaac0ff : 0xc8d8dc, r ? .5 : .32).lineBetween(X, d.y, X + (r ? 4 : 1), d.y - (r ? 17 : 9)); }
        else if (k === 'leaves') { d.y += .55 * d.v; d.x += Math.sin(this.t * .03 + d.a) * 1.1 - .7; if (d.y > 330) d.y = -10; const s = Math.sin(this.t * .1 + d.a); g.fillStyle(d.a > 3 ? 0xe89a3a : d.a > 1.5 ? 0xc8602a : 0x9ab84a).fillRect(X, d.y, 2 + Math.abs(s) * 3, 2 + (1 - Math.abs(s)) * 2); }
        else if (k === 'dust') { d.y += Math.sin(this.t * .01 + d.a) * .15; d.x += .12 * d.v; g.fillStyle(0xffe8c0, .3 + .25 * Math.sin(this.t * .04 + d.a)).fillRect(X, d.y, 1.5, 1.5); }
        else if (k === 'embers') { d.y -= .7 * d.v; d.x += Math.sin(this.t * .04 + d.a) * .8 - .5; if (d.y < -5) d.y = 350; g.fillStyle(d.a > 3 ? 0xffb03a : 0xff6a2a, .5 + .4 * Math.sin(this.t * .13 + d.a)).fillRect(X, d.y, 2, 2); }
      }
      if (k === 'rain') { if (this.flashSky > 0) this.flashSky--; else if (Math.random() < .0022) { this.flashSky = 10; OM.Audio.play('thunder', { vol: .5, at: .5 }); } this.sky.setTint(this.flashSky > 0 && (this.flashSky >> 1) % 2 ? 0xffffff : 0xc0c8ff); if (this.flashSky > 6) this.flashA = Math.max(this.flashA, .16); } else if (this.flashSky > 0) this.flashSky--;
    }
    draw() {
      const w = this.w; this.t++; this.jokes(); this.hzG.clear(); this.camera();
      const live = new Set(); for (const a of w.actors()) { live.add(a.id); this.actor(a); } for (const [id, v] of this.views) if (!live.has(id)) { this.kill(v); this.views.delete(id); }
      if (this.props) this.props.forEach((im, i) => { const p = w.props[i]; im.setVisible(!p.dead); if (p.dead) return; else if (p.hurt && w.t - p.hurt < 12) im.setAngle(Math.sin((w.t - p.hurt) * 1.4) * 9); else im.setAngle(0); });
      const seen = new Set();
      for (const q of w.picks || []) { seen.add(q.id); let v = this.picks.get(q.id); if (!v) { v = this.s.add.image(0, 0, 'i_' + q.k).setOrigin(.5, 1).setDepth(this.D.prop + 2); v.gl = this.s.add.image(0, 0, 'glow').setBlendMode('ADD').setScale(.42).setAlpha(.3).setTint(q.k === 'knie' ? 0xffd040 : 0xffffff).setDepth(this.D.prop + 1); this.picks.set(q.id, v); } const y = q.y - 3 - Math.abs(Math.sin(q.t * .05)) * 5; v.setPosition(q.x, y); v.gl.setPosition(q.x, y - 13); if (q.k === 'knie') { v.setScale(Math.cos(q.t * .06), 1); if (q.t % 24 === 0) this.part('px', q.x + OM.rnd(-12, 12), y - OM.rnd(0, 26), { life: 14, s: 1.5, c: 0xfff4b0 }); } }
      for (const [id, v] of this.picks) if (!seen.has(id)) { v.gl.destroy(); v.destroy(); this.picks.delete(id); }
      const ps = new Set(); for (const p of w.projs) { ps.add(p.id); if (p.k === 'shock') { if (this.t % 2 === 0) { this.part('dust', p.x, G - 4, { vy: -2.4, life: 16, s: 1.1, c: 0xffe0b0, grow: .03 }); this.part('px', p.x + OM.rnd(-8, 8), G - 2, { vy: -4, g: .25, c: 0xc0a080, s: 2, life: 20 }); } continue; } let v = this.projV.get(p.id); if (!v) { v = this.s.add.image(0, 0, 'i_' + (p.k === 'kickbin' ? 'bin' : p.k)).setDepth(this.D.act + 6); this.projV.set(p.id, v); } v.setPosition(p.x, p.y).setAngle(p.k === 'syringe' ? 0 : p.rot).setFlipX(p.k === 'syringe' ? p.vx < 0 : false); if (p.team === 0 && this.t % 3 === 0) this.part('px', p.x, p.y, { c: 0xffe04a, life: 14, s: 2 }); }
      for (const [id, v] of this.projV) if (!ps.has(id)) { v.destroy(); this.projV.delete(id); }
      this.hazards(); this.weather();
      for (const v of this.lights) { const l = v.l; v.k = l.f ? .72 + .28 * Math.sin(this.t * .31 + l.x) * Math.sin(this.t * .13 + l.x) : 1; if (l.f && !l.fire && Math.random() < .015) v.off = 5; if (v.off > 0) { v.off--; v.k = .2; } v.g.setAlpha(l.i * v.k); if (v.c && !l.shaft) v.c.setAlpha(l.i * .55 * v.k); if (v.f) v.f.setScale(1 + .12 * Math.sin(this.t * .4 + l.x), 1 + .22 * Math.sin(this.t * .53 + l.x)).setFlipX((this.t >> 3) % 2 === 0); }
      this.effects();
    }
    effects() {
      for (let i = this.parts.length - 1; i >= 0; i--) { const p = this.parts[i], q = p.q; q.t++; if (q.t >= q.life) { this.parts.splice(i, 1); this.free(p); continue; } q.vy += q.g; p.x += q.vx; p.y += q.vy; if (q.spin) p.angle += q.spin; if (q.ring) { const k = 1 - Math.pow(1 - q.t / q.life, 3); p.setScale(q.ring[0] * k, q.ring[1] * k); p.setAlpha(.9 * (1 - q.t / q.life)); continue; } if (q.pop) p.setScale(q.pop * (q.t < 3 ? .6 + q.t * .22 : 1.2 - q.t * .03)); if (q.grow) p.setScale(p.scaleX + q.grow, p.scaleY + q.grow); if (q.fade) p.setAlpha((q.a === undefined ? 1 : q.a) * Math.min(1, (1 - q.t / q.life) * 2)); if (q.g && p.y > G + 12 && q.vy > 0 && q.vy < 12) { p.y = G + 12; q.vy *= -.35; q.vx *= .6; } }
      for (let i = this.fx.length - 1; i >= 0; i--) { const f = this.fx[i]; f.t++; if (f.t >= f.life) { f.o.destroy(); this.fx.splice(i, 1); continue; } const k = f.t < 6 ? .3 + f.t * .16 : Math.max(1, 1.26 - (f.t - 5) * .06); f.o.setScale(k * f.s); f.o.y += f.vy; f.o.setAlpha(Math.min(1, (f.life - f.t) / 10)); }
      for (let i = this.bub.length - 1; i >= 0; i--) { const b = this.bub[i]; b.t++; if (b.t > b.life || b.a.gone) { b.c.destroy(); this.bub.splice(i, 1); continue; } b.c.setScale(Math.min(1, .2 + b.t * .14)); b.c.setPosition(OM.clamp(b.a.x + b.a.dir * 6, this.L + 6 + b.w + 4 + (this.vw - this.vw / (1 + (this.near || 0))) / 2, this.L + 6 + this.vw - b.w - 4 - (this.vw - this.vw / (1 + (this.near || 0))) / 2), Math.max(78 + b.h, b.a.y - b.a.h - b.h - 22)).setAlpha(Math.min(1, (b.life - b.t) / 8)); }
      if (this.dark > 0) { this.dark -= .028; } this.darkR.setAlpha(OM.clamp(this.dark, 0, .72)); this.darkR.setFillStyle(0x0a0418, 1);
      if (this.flashA > 0) this.flashA -= .09; this.flash.setFillStyle(0xffffff, 1).setAlpha(OM.clamp(this.flashA, 0, .85));
      const g = this.lines; g.clear(); if (this.speed > 0) { this.speed--; const cx = this.zx || this.cx, cy = this.zy || 180; g.fillStyle(0xffffff, .5); for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, r = 110 + Math.random() * 60, w = .012 + Math.random() * .016; g.fillTriangle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a - w) * 560, cy + Math.sin(a - w) * 560, cx + Math.cos(a + w) * 560, cy + Math.sin(a + w) * 560); } }
    }
  };
})(globalThis.OM);
