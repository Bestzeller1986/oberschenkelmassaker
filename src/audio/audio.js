/* Wiedergabe über WebAudio: Effekte, Musikschleifen, Lautstärken, iPad-Freischaltung. */
(function (OM) {
  const A = OM.Audio = { ctx: null, bufs: {}, tracks: {}, cur: null, want: '', vol: { music: .6, sfx: .8 }, last: {} };
  A.init = function () {
    if (A.ctx) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try { A.ctx = new C({ latencyHint: 'interactive' }); } catch (e) { return; }
    const c = A.ctx; A.master = c.createDynamicsCompressor(); A.master.threshold.value = -12; A.master.ratio.value = 5; A.master.connect(c.destination);
    A.mg = c.createGain(); A.duckG = c.createGain(); A.mg.connect(A.duckG).connect(A.master); A.sg = c.createGain(); A.sg.connect(A.master); A.apply();
  };
  A.apply = function () { if (!A.ctx) return; A.mg.gain.value = A.vol.music * .62; A.sg.gain.value = A.vol.sfx * .95; };
  const toBuf = (ch, sr) => { const b = A.ctx.createBuffer(ch.length, ch[0].length, sr); ch.forEach((d, i) => b.getChannelData(i).set(d)); return b; };
  /** Alle Effekte vorab berechnen (Generator für die Ladeanzeige). */
  A.prepare = function* () { A.init(); const k = Object.keys(OM.SFX); for (let i = 0; i < k.length; i++) { if (A.ctx) A.bufs[k[i]] = toBuf([OM.SFX[k[i]]()], OM.SR); yield (i + 1) / k.length; } };
  A.unlock = function () { A.init(); if (A.ctx && A.ctx.state !== 'running') A.ctx.resume().then(() => { if (A.want && !A.cur) A.start(); }).catch(() => { }); };
  A.play = function (k, o = {}) {
    const c = A.ctx, b = A.bufs[k]; if (!c || !b || c.state !== 'running' || A.vol.sfx <= 0) return;
    if (c.currentTime - (A.last[k] || 0) < (o.gap || .03)) return; A.last[k] = c.currentTime;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = (o.rate || 1) * (1 + (Math.random() - .5) * (o.vary === undefined ? .12 : o.vary)); g.gain.value = o.vol === undefined ? 1 : o.vol;
    let n = s.connect(g); if (c.createStereoPanner && o.pan) { const p = c.createStereoPanner(); p.pan.value = OM.clamp(o.pan, -.8, .8); n = n.connect(p); } n.connect(A.sg); s.start(c.currentTime + (o.at || 0));
  };
  /** Gemurmel passend zur Textlänge. */
  A.speak = function (text, rate) { if (!A.ctx) return; const n = Math.min(12, Math.round(text.length / 4)); for (let i = 0; i < n; i++) { const k = 'syl' + (Math.random() * 6 | 0), b = A.bufs[k]; if (!b || A.ctx.state !== 'running' || A.vol.sfx <= 0) return; const s = A.ctx.createBufferSource(), g = A.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate * (1.12 - i / n * .22 + Math.random() * .16 - .08) * (/\?$/.test(text) && i > n - 3 ? 1.25 : 1); g.gain.value = .42; s.connect(g).connect(A.sg); s.start(A.ctx.currentTime + i * .1 / rate ** .3); } };
  A.load = function* (id) { if (A.tracks[id] || !A.ctx) return; const g = OM.renderTrack(id); let r; while (!(r = g.next()).done) yield; A.tracks[id] = { b: toBuf([r.value.L, r.value.R], OM.SR), loop: r.value.loop }; };
  A.loadNow = function (id) { for (const _ of A.load(id)); };
  A.music = function (id, now) { if (A.want === id && A.cur) return; A.want = id; if (A.cur) { const { s, g } = A.cur; A.cur = null; try { g.gain.setTargetAtTime(0, A.ctx.currentTime, .12); s.stop(A.ctx.currentTime + .6); } catch (e) { } } if (id) A.start(); };
  A.start = function () { const c = A.ctx; if (!c || !A.want || c.state !== 'running') return; if (!A.tracks[A.want]) A.loadNow(A.want); const t = A.tracks[A.want], s = c.createBufferSource(), g = c.createGain(); s.buffer = t.b; s.loop = t.loop; s.connect(g).connect(A.mg); s.start(c.currentTime + .03); A.cur = { s, g, id: A.want }; };
  A.rate = function (r) { if (A.cur) A.cur.s.playbackRate.setTargetAtTime(r, A.ctx.currentTime, .05); };
  A.duck = function (v, t) { if (!A.ctx) return; const g = A.duckG.gain, n = A.ctx.currentTime; g.cancelScheduledValues(n); g.setTargetAtTime(v, n, .02); g.setTargetAtTime(1, n + t, .25); };
  A.pause = function (p) { if (!A.ctx) return; if (p) A.ctx.suspend().catch(() => { }); else A.unlock(); };
})(globalThis.OM);
