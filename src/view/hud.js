/* Anzeigen über dem Spiel: Lebensleisten, Energie, Kombo, Boss, Ansagen. */
(function (OM) {
  const { FW, OX, OY } = OM.FRAME;
  OM.Hud = class extends Phaser.Scene {
    constructor() { super('Hud'); }
    init(d) { this.w = d.w; this.mode = d.mode; this.names = d.names; this.tips = d.tips; }
    create() {
      const c = this.cameras.main; c.setOrigin(0, 0).setZoom(OM.ZOOM); this.g = this.add.graphics(); this.t = 0; this.tx = {}; this.big = []; this.lag = [1, 1]; this.lagB = 1; this.combo = [0, 0]; this.go = 0; this.faces = [];
      const F = this.w.fighters; F.forEach((f, i) => { const s = OM.LOOKS[f.look].scale || 1, im = this.add.image(0, 0, 'ch_' + f.look, 'idle0').setOrigin(0).setDepth(2), k = 1 / s; im.setScale(k).setCrop((OX - 11) * s, (OY - 101) * s, 36 * s, 34 * s); im.s = s; if (i) im.setFlipX(true); this.faces.push(im); });
    }
    text(k, x, y, str, o = {}) {
      let t = this.tx[k]; if (!t) { t = this.tx[k] = this.add.text(0, 0, '', { fontFamily: o.f || OM.FONT, fontSize: (o.s || 11) + 'px', fontStyle: o.b === 0 ? '' : 'bold', color: o.c || '#ffffff', stroke: '#160a1a', strokeThickness: o.k === undefined ? 3 : o.k, padding: { x: 3, y: 2 } }).setResolution(OM.ZOOM).setDepth(5); t.setOrigin(o.ox || 0, o.oy === undefined ? .5 : o.oy); }
      if (t.text !== str) t.setText(str); if (o.c && t.style.color !== o.c) t.setColor(o.c); t.setPosition(x, y).setVisible(!!str).setAlpha(o.a === undefined ? 1 : o.a); if (o.sc) t.setScale(o.sc); t.used = this.t; return t;
    }
    /** Schräger Balken mit Rahmen; flip = von rechts nach links. */
    bar(x, y, w, h, v, c, o = {}) {
      const g = this.g, sk = o.sk === undefined ? 4 : o.sk, q = (X0, X1, Y0, Y1, col) => { const f = o.flip ? -1 : 1; g.fillStyle(col); g.fillPoints([{ x: x + f * (X0 + sk), y: Y0 }, { x: x + f * (X1 + sk), y: Y0 }, { x: x + f * X1, y: Y1 }, { x: x + f * X0, y: Y1 }], true); };
      q(-2, w + 2, y - 2, y + h + 2, 0x140a18); q(0, w, y, y + h, o.bg || 0x4a1a2a); if (o.lag > v) q(0, w * OM.clamp(o.lag, 0, 1), y, y + h, 0xfff0c0); if (v > 0) { q(0, w * v, y, y + h, c); q(0, w * v, y, y + Math.ceil(h * .35), o.hi || 0xffffff & 0); }
    }
    slam(str, o = {}) {
      const vw = OM.viewW, t = this.add.text(vw / 2 + (o.x || 0), o.y || 150, str, { fontFamily: OM.COMIC, fontSize: (o.s || 44) + 'px', color: o.c || '#ffd83a', stroke: '#1a0a1c', strokeThickness: Math.round((o.s || 44) * .2), padding: { x: 12, y: 8 }, align: 'center' }).setResolution(OM.ZOOM).setOrigin(.5).setDepth(9).setAngle(o.r === undefined ? -4 : o.r);
      if (o.grad !== 0) { const gr = t.context.createLinearGradient(0, 0, 0, t.height); gr.addColorStop(.25, '#fff6b0'); gr.addColorStop(.55, o.c || '#ffb020'); gr.addColorStop(.85, o.c2 || '#ff4a1a'); t.setFill(gr); }
      const m = (vw - 30) / t.width; this.big.push({ t, n: 0, life: o.life || 70, s: Math.min(1, m) }); if (this.big.length > 4) this.big.shift().t.destroy(); return t;
    }
    update() { }
    draw() {
      const w = this.w, g = this.g, vw = OM.viewW; this.t++; g.clear();
      if (this.mode === 'story') this.story(w, g, vw); else this.duel(w, g, vw);
      for (const k in this.tx) if (this.tx[k].used !== this.t) this.tx[k].setVisible(false);
      for (let i = this.big.length - 1; i >= 0; i--) { const b = this.big[i]; b.n++; if (b.n > b.life) { b.t.destroy(); this.big.splice(i, 1); continue; } const k = b.n < 7 ? 3.4 - b.n * .36 : 1 + .03 * Math.sin(b.n * .5) * Math.max(0, 1 - b.n / 30); b.t.setScale(k * b.s).setAlpha(Math.min(1, b.n / 4, (b.life - b.n) / 10)); }
    }
    face(i, x, y) { const g = this.g, im = this.faces[i], s = im.s, k = 1 / s, look = this.w.fighters[i].look; g.fillStyle(0x140a18).fillRect(x - 2, y - 2, 40, 38); g.fillStyle(i ? 0x2a4a8a : 0x9a2a2a).fillRect(x, y, 36, 34); g.fillStyle(i ? 0x3a62aa : 0xc84a34).fillRect(x, y, 36, 12); if (im.look !== look) { im.look = look; } const off = i ? (FW - OX - 25) : (OX - 11); im.setPosition(x - off, y - (OY - 101)); if (i) im.setCrop((OX - 11) * s, (OY - 101) * s, 36 * s, 34 * s); }
    energy(f, x, y, w, flip) { const full = f.energy >= 100, c = full ? ((this.t >> 2) % 2 ? 0xfff27a : 0xff9a2a) : f.energy >= 35 ? 0xffb42a : 0x7a8ab8; this.bar(x, y, w, 6, f.energy / 100, c, { flip, sk: 2, bg: 0x241a38 }); const g = this.g; g.fillStyle(0x140a18); const X = x + (flip ? -1 : 1) * (w * .35 + 1); g.fillRect(X, y - 1, 1, 8); }
    story(w, g, vw) {
      const P = w.player; this.lag[0] += (Math.max(0, P.hp / 100) - this.lag[0]) * .06; this.face(0, 8, 8);
      this.bar(52, 11, 148, 11, Math.max(0, P.hp) / 100, P.hp < 26 && (this.t >> 3) % 2 ? 0xff8a7a : P.hp < 26 ? 0xe83a2a : 0x5ad04a, { lag: this.lag[0], hi: P.hp < 26 ? 0xff9a8a : 0xb0f08a });
      this.energy(P, 50, 28, 128); this.bar(49, 39, 74, 3, P.stam / 100, P.stam < 25 ? 0xff6a4a : 0x5ac8e8, { sk: 1, bg: 0x1a2a38 });
      this.text('e', 184, 31, P.energy >= (P.kit ? OM.COST(P.kit) : OM.Input.easy() ? 20 : 35) ? OM.Input.label('spec') + '!' : '', { s: 9, c: '#ffe04a' }); for (let i = 0; i < w.lives; i++) { g.fillStyle(0x140a18).fillRect(129 + i * 12, 37, 10, 8); g.fillStyle(0xe83a3a).fillRect(130 + i * 12, 38, 8, 6); g.fillStyle(0xffa09a).fillRect(131 + i * 12, 39, 3, 2); }
      if (w.joints) { this.bar(49, 48, 74, 4, P.joint / 100, P.joint > 75 ? ((this.t >> 2) % 2 ? 0xff4a6a : 0xffc0c8) : 0xc87ae0, { sk: 1, bg: 0x2a1a38 }); this.text('jn', 130, 51, 'GELENKE', { s: 8, c: '#e8b8f8' }); }
      this.text('sc', vw - 10, 16, P.score.toLocaleString('de-DE'), { ox: 1, s: 18, f: OM.COMIC, b: 0, c: '#ffe9a0', k: 4 }); const s = Math.floor(w.time / 60); this.text('ti', vw - 10, 33, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, { ox: 1, s: 11 }); this.text('kn', vw - 46, 33, `◆ ${w.knees}/3`, { ox: 1, s: 11, c: '#ffd83a' });
      this.comboText(P, vw - 14, 92, 1, 0);
      const B = w.boss; if (B && !w.cut && !B.gone) { const bw = Math.min(300, vw - 120), x = (vw - bw) / 2, v = B.state === 'morph' ? B.hp / B.maxHp : B.final ? .01 : B.hp / B.maxHp; this.lagB += (v - this.lagB) * .06; this.bar(x, 332, bw, 10, Math.max(0, v), 0xe83a2a, { lag: this.lagB, hi: 0xff9a7a }); this.text('bn', vw / 2, 322, B.def.name + (B.def.forms ? ` · PHASE ${B.form + 1}` : ''), { ox: .5, s: 14, f: OM.COMIC, b: 0, c: '#ffd0b0', k: 4 }); if (B.final && (this.t >> 3) % 2) this.text('fi', vw / 2, 118, `JETZT! ${OM.Input.label('spec')} = ${P.kit ? 'SCHRÄG DURCH DIE TÜR' : 'OBERSCHENKELMASSAKER'}!`, { ox: .5, s: 22, f: OM.COMIC, b: 0, c: '#ffe04a', k: 5 }); }
      if (!OM.Input.isTouch && OM.Input.easy() && !w.cut) { const k = this.t % 120 === 1 || !this.legend ? this.legend = [['punch', 'Angriff'], ['kick', 'Low Kick'], ['spec', P.kit ? OM.MOVES[P.kit].name : 'Oberschenkelschläger'], ['jump', 'Sprung']].map(q => `[${OM.Input.label(q[0])}] ${q[1]}`).join('    ') : this.legend; this.text('leg', vw / 2, 352, k, { ox: .5, s: 10, c: '#ffe9c0', a: .85 }); }
      if (this.go > 0) { this.go--; if ((this.t >> 4) % 2 === 0) { const x = vw - 60; g.fillStyle(0x140a18).fillPoints([{ x: x - 34, y: 160 }, { x: x + 10, y: 160 }, { x: x + 10, y: 144 }, { x: x + 44, y: 174 }, { x: x + 10, y: 204 }, { x: x + 10, y: 188 }, { x: x - 34, y: 188 }], true); g.fillStyle(0xffd83a).fillPoints([{ x: x - 31, y: 163 }, { x: x + 13, y: 163 }, { x: x + 13, y: 151 }, { x: x + 39, y: 174 }, { x: x + 13, y: 197 }, { x: x + 13, y: 185 }, { x: x - 31, y: 185 }], true); this.text('go', x - 4, 174, 'WEITER', { ox: .5, s: 13, f: OM.COMIC, b: 0, c: '#1a0a1c', k: 0 }); } }
      if (this.tips && this.tips.length) { const t = this.tips[0], tx = t.t(); this.text('tip', vw / 2, 74, tx, { ox: .5, s: 13, c: '#ffffff', k: 4 }); t.n = (t.n || 0) + 1; if (t.n > 40 && t.ok(P) || t.n > 900) { this.tips.shift(); if (!this.tips.length) { OM.Save.data.tip = true; OM.Save.store(); } } }
    }
    comboText(f, x, y, ox, i) { if (f.combo >= 2) { this.combo[i] = Math.max(0, (this.last && this.last[i] === f.combo ? this.combo[i] : 1.5) * .88); (this.last = this.last || [])[i] = f.combo; const k = 1 + this.combo[i] * .5, c = f.combo > 25 ? '#ff5a3a' : f.combo > 12 ? '#ffa03a' : '#ffe04a'; this.text('c' + i, x, y, String(f.combo), { ox, s: 34, f: OM.COMIC, b: 0, c, k: 6, sc: k }); this.text('cl' + i, x, y + 21, f.combo >= 30 ? 'MASSAKER!' : f.combo >= 20 ? 'UNMENSCHLICH!' : f.combo >= 12 ? 'STRAMM!' : f.combo >= 6 ? 'SCHENKELHAFT!' : 'TREFFER', { ox, s: 13, f: OM.COMIC, b: 0, c: '#ffffff', k: 4 }); const W = 60 * f.comboT / 110; this.g.fillStyle(0xffe04a).fillRect(ox ? x - W : x, y + 31, W, 2); } }
    duel(w, g, vw) {
      const [a, b] = w.fighters, bw = Math.min(250, vw / 2 - 74), m = vw / 2; [a, b].forEach((f, i) => { this.lag[i] += (Math.max(0, f.hp / f.maxHp) - this.lag[i]) * .05; const fl = i === 1, x = fl ? vw - 52 : 52, d = fl ? -1 : 1, v = Math.max(0, f.hp / f.maxHp); this.face(i, fl ? vw - 44 : 8, 8); this.bar(x, 12, bw, 13, v, v < .25 ? 0xe83a2a : 0xffc02a, { flip: fl, lag: this.lag[i], hi: v < .25 ? 0xff9a8a : 0xfff0a0 }); this.energy(f, x, 32, bw * .62, fl); this.text('n' + i, x + d * 2, 47, this.names[i], { ox: fl ? 1 : 0, s: 13, f: OM.COMIC, b: 0, k: 4 }); for (let k = 0; k < w.rounds; k++) { const X = x + d * (bw - 6 - k * 13), on = w.wins[i] > k; g.fillStyle(0x140a18).fillCircle(X, 36, 6); g.fillStyle(on ? 0xffd83a : 0x4a3a58).fillCircle(X, 36, 4); if (on) g.fillStyle(0xffffff).fillCircle(X - 1, 35, 1.5); } this.comboText(f, fl ? vw - 14 : 14, 96, fl ? 1 : 0, i); });
      const s = Math.max(0, Math.ceil(w.time / 60)); this.text('tm', m, 23, String(s), { ox: .5, s: 28, f: OM.COMIC, b: 0, c: s <= 10 && (this.t >> 3) % 2 ? '#ff5a3a' : '#ffffff', k: 6 });
      if (this.note) this.text('nt', m, 68, this.note, { ox: .5, s: 11, c: '#ffe0a0' });
    }
  };
})(globalThis.OM);
