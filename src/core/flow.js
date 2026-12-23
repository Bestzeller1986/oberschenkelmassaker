/* Ablauf: Laden, Level starten, Duelle starten, Abrechnung. Verbindet Menüs und Phaser-Szenen. */
(function (OM) {
  const F = OM.Flow = { game: null, playing: '', run: null, busy: false };
  const S = () => OM.Save.data, sc = () => F.game.scene.getScene('Boot'), frame = () => new Promise(r => requestAnimationFrame(r));
  F.scene = () => { const k = { story: 'Story', duel: 'Duel' }[F.playing]; return k ? F.game.scene.getScene(k) : null; };
  F.halt = async function () { for (const k of ['Hud', 'Story', 'Duel', 'Title']) F.game.scene.stop(k); F.playing = ''; OM.UI.dialogOff(); await frame(); await frame(); };
  /** Arbeitet Generatoren häppchenweise ab, damit die Ladeanzeige läuft. steps: [Gewicht, Generator] */
  F.load = async function (steps, tip) {
    const sum = steps.reduce((a, s) => a + s[0], 0); let done = 0; OM.UI.loading(0, tip);
    for (const [w, mk] of steps) { const g = mk(); let r, t = performance.now(); while (!(r = g.next()).done) if (performance.now() - t > 24) { OM.UI.loading((done + w * (typeof r.value === 'number' ? r.value : .5)) / sum); await frame(); t = performance.now(); } done += w; OM.UI.loading(done / sum); await frame(); }
  };
  const once = async fn => { if (F.busy) return; F.busy = true; try { await fn(); } finally { F.busy = false; } };
  const sheet = (look, anims) => [anims.length, () => OM.makeSheet(sc(), look, anims)], track = id => [12, () => OM.Audio.load(id)], theme = (t, L, id) => [20, () => OM.makeTheme(sc(), t, L, id)];

  /** Nach einem Update hält der Browser manche Dateien noch bis zu zehn Minuten fest. Gibt es eine neuere Fassung, einmal frisch laden. */
  F.fresh = async function () {
    if (!/^http/.test(location.protocol)) return false; const u = new URL(location.href);
    try { const c = new AbortController(); setTimeout(() => c.abort(), 2500); const v = (await (await fetch('version.txt?' + Date.now(), { cache: 'no-store', signal: c.signal })).text()).trim(); if (/^\d+\.\d+\.\d+$/.test(v) && v !== OM.VERSION && u.searchParams.get('v') !== v) { u.searchParams.set('v', v); location.replace(u); return true; } } catch (e) { }
    if (u.searchParams.has('v')) { u.searchParams.delete('v'); history.replaceState(null, '', u); } return false;
  };
  F.boot = async function () {
    if (await F.fresh()) return;
    await Promise.all(['24px Bangers', '12px "Barlow Semi Condensed"', 'bold 12px "Barlow Semi Condensed"'].map(f => document.fonts.load(f).catch(() => { })));
    await F.load([[8, () => OM.makeCommon(sc())], [30, () => OM.Audio.prepare()], ...F.titleSteps(), track('menu')], 'Matze dehnt sich noch kurz.');
    F.game.scene.start('Title'); OM.UI.show('start'); F.hash();
  };
  F.titleSteps = () => [sheet(S().look, OM.animsFor(S().look)), theme('strasse', OM.LEVELS[0], 'L0')];
  F.title = (to = 'title') => once(async () => { await F.halt(); OM.dropSheets(sc(), OM.COSTUMES.map(c => c.id)); OM.Audio.music('menu'); await F.load(F.titleSteps()); F.game.scene.start('Title'); OM.UI.show(to); });
  F.lookChanged = () => once(async () => { await F.halt(); await F.load([sheet(S().look, OM.animsFor(S().look))], 'Matze zieht sich um.'); F.game.scene.start('Title'); OM.UI.show('costumes'); });

  // ---------- Story ----------
  F.story = (level, o = {}) => once(async () => {
    await F.halt(); const L = OM.LEVELS[level], d = Object.assign({ level, diff: S().diff, lives: 3, score: 0 }, o), kinds = new Set(); d.hero = d.hero || S().hero; d.look = d.hero === 'micha' ? 'micha' : S().look;
    if (d.heroes) d.looks = d.heroes.map((h, i) => h === 'micha' ? 'micha' : d.mode === 'online' ? (d.looks && d.looks[i]) || 'matze' : S().look);
    for (const w of L.waves) for (const g of w.g) for (const s of g.split(' ')) kinds.add(s.split(':')[0]); L.gags.forEach(g => kinds.add(g.t)); kinds.add(L.boss.t); const m = OM.ENEMIES[L.boss.t].minion; if (m) kinds.add(m);
    const need = [...new Set(d.looks || [d.look])].map(l => [l, OM.animsFor(l)]); for (const k of kinds) { const e = OM.ENEMIES[k], an = OM.animsFor(k); for (const l of e.forms ? e.forms.map(f => f.look) : [e.look]) need.push([l, an]); }
    OM.dropSheets(sc(), need.map(n => n[0])); await F.load([...need.map(n => sheet(...n)), theme(L.theme, L, 'L' + level), track(L.music), track(L.boss.t === 'quad' ? 'quad' : 'boss'), track('win'), track('lose')]);
    if (d.mode === 'online') { OM.UI.loading(1, 'Warte auf die andere Seite …'); if (!await OM.Net.sync()) return; }
    F.playing = 'story'; F.run = d; F.game.scene.start('Story', d);
  });
  F.levelDone = function (w, o) {
    const r = w.result(), D = S(), L = OM.LEVELS[o.level], total = r.score, first = D.open < o.level + 1; D.open = Math.max(D.open, o.level + 1); D.knees[L.id] = Math.max(D.knees[L.id] || 0, r.knees);
    const own = r.score - o.score, b = D.best[L.id]; r.record = !b || own > b.p; if (r.record) D.best[L.id] = { p: own, r: Math.max(r.rank, b ? b.r : 0) }; else b.r = Math.max(b.r, r.rank);
    r.unlocks = OM.Save.checkUnlocks().map(c => 'Kostüm: ' + c.name); if (first) r.unlocks.push(...OM.ROSTER.filter(q => q.lock === o.level + 1).map(q => 'Duell-Kämpfer: ' + q.name)); OM.Save.store();
    F.run = Object.assign({}, o, { score: total, lives: Math.min(5, r.lives + 1), check: 0 }); r.total = total; r.level = o.level; OM.UI.result(r, w);
  };
  /** Was von Level zu Level mitgeht. */
  const keep = r => ({ diff: r.diff, hero: r.hero, heroes: r.heroes, looks: r.looks, mode: r.mode, me: r.me, names: r.names });
  /** Level starten; im Online-Koop gibt der Gastgeber den Startschuss für beide. */
  const go = (level, o) => { if (o.mode === 'online') OM.Net.coop(level, o); else F.story(level, o); };
  F.next = () => { const r = F.run; if (r.level + 1 < OM.LEVELS.length) go(r.level + 1, Object.assign(keep(r), { score: r.score, lives: r.lives })); else OM.UI.show('credits'); };
  /** Online-Koop: die andere Seite ist weg, allein weiterspielen. */
  F.alone = function (why) {
    const s = F.scene(), r = F.run; if (r) { if (r.heroes) { r.hero = r.heroes[r.me || 0]; r.look = r.looks[r.me || 0]; } delete r.heroes; delete r.looks; delete r.mode; delete r.me; delete r.names; }
    if (s && F.playing === 'story') { s.alone(why); s.o = Object.assign({}, r); } if (['result', 'gameover'].includes(OM.UI.cur)) OM.UI.refresh();
  };
  F.gameover = function (w, o) { F.run = Object.assign({}, o, { score: w.score, check: w.check }); OM.Save.store(); OM.UI.show('gameover'); };
  F.retry = () => { const r = F.run; go(r.level, Object.assign(keep(r), { score: Math.floor(r.score / 2), lives: r.heroes ? 4 : 3, check: r.check })); };
  F.restart = () => { const o = F.scene().o; if (F.playing === 'story') F.story(o.level, Object.assign(keep(o), { score: o.score, lives: Math.max(3, o.lives) })); else F.duel(o); };
  /** Durchgang beenden: Highscore eintragen, wenn es reicht. */
  F.endRun = async function () { const r = F.run, w = F.playing === 'story' && F.scene() && F.scene().w; if (r && w && !F.scene().ended) r.score = w.score; const s = r ? r.score : 0; if (r && r.mode === 'online') OM.Net.stop(); await F.title(OM.Save.qualifies(s) ? 'name' : 'title'); if (s <= 0) F.run = null; };

  // ---------- Duell ----------
  F.duel = o => once(async () => {
    await F.halt(); o = Object.assign({ seed: Math.random() * 1e9 | 0, looks: ['matze', 'matze'], lvl: 1 }, o); const need = o.p.map((id, i) => { const r = OM.ROSTER.find(q => q.id === id); return [id === 'matze' ? o.looks[i] : r.look, OM.animsFor(id, true)]; });
    OM.dropSheets(sc(), need.map(n => n[0])); await F.load([...need.map(n => sheet(...n)), theme(o.stage, { len: 860, pits: [], hazards: [] }, 'D' + o.stage), ...['boss', 'level5', 'level1', 'quad', 'win', 'lose'].map(track)]);
    if (o.mode === 'online') { OM.UI.loading(1, 'Warte auf die andere Seite …'); if (!await OM.Net.sync()) return; }
    F.playing = 'duel'; F.game.scene.start('Duel', o);
  });
  F.duelDone = function (win, o, w) {
    const me = o.mode === 'online' ? o.me : 0, D = S(); if (o.mode !== 'local') { D.stats.duels++; if (win === me) D.stats.wins++; OM.Save.store(); }
    setTimeout(() => { if (F.playing !== 'duel' || !F.scene().ended) return; OM.Audio.music(o.mode === 'local' || win === me ? 'win' : 'lose'); OM.UI.duelResult(win, o, w); }, 1500);
  };
  F.toLobby = function (ready) { OM.Net.rb = null; OM.Net.mine.ready = false; F.title('lobby').then(() => { if (OM.Net.role) { if (ready) OM.Net.choose({ ready: true }); else OM.UI.lobby(); } }); };
  /** Einladungslink …/#ABCD */
  F.hash = () => { const c = location.hash.slice(1).toUpperCase(); if (/^[A-Z]{4}$/.test(c)) OM.UI.invite = c; };
})(globalThis.OM);
