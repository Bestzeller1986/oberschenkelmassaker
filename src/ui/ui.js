/* Menüsteuerung: Seiten anzeigen, Aktionen ausführen, Bedienung per Finger, Maus, Tastatur und Gamepad. */
(function (OM) {
  const $ = s => document.querySelector(s), V = OM.Screens, D = () => OM.Save.data, N = OM.Net;
  const U = OM.UI = { cur: '', st: {}, stack: [], invite: '' }; let ui, dlg = null, sel = { p: ['matze', 'schlaeger'], mode: 'cpu', i: 0, lvl: 1 };
  U.open = () => !!U.cur || !!dlg;
  U.show = function (id, st = {}, keep) {
    const same = U.cur === id, sc = same && ui.querySelector('.scroll'), top = sc ? sc.scrollTop : 0, foc = same && document.activeElement && document.activeElement.dataset ? [document.activeElement.dataset.a, document.activeElement.dataset.v] : null;
    if (!keep && !same) { if (['title', 'pause', 'start'].includes(id)) U.stack = []; else if (U.cur && !['loading', 'story'].includes(U.cur)) U.stack.push([U.cur, U.st]); }
    document.body.classList.add('menu'); document.body.dataset.ui = id; U.cur = id; U.st = st; ui.innerHTML = V[id](st); ui.className = 'on s-' + id + (same ? ' same' : ''); document.body.classList.toggle('playing', !!OM.Flow.playing); OM.Input.touchReset(); OM.resize();
    const s2 = ui.querySelector('.scroll'); if (s2 && top) s2.scrollTop = top; let f = foc && foc[0] ? [...ui.querySelectorAll('button[data-a]')].find(b => b.dataset.a === foc[0] && b.dataset.v === foc[1] && !b.disabled) : null; f = f || ui.querySelector('[data-f]:not(:disabled)') || ui.querySelector('button:not(:disabled)'); if (f) f.focus({ preventScroll: !!same });
  };
  U.refresh = () => U.show(U.cur, U.st, true);
  U.hide = () => { document.body.classList.remove('menu'); document.body.dataset.ui = ''; U.cur = ''; ui.className = ''; ui.innerHTML = ''; if (document.activeElement) document.activeElement.blur(); };
  U.back = () => { V.wipe = false; const p = U.stack.pop(); if (p) U.show(p[0], p[1], true); else if (OM.Flow.playing) U.show('pause'); else U.show('title'); };
  U.loading = function (v, tip) {
    if (U.cur !== 'loading') { U.cur = 'loading'; U.stack = []; ui.className = 'on s-loading'; ui.innerHTML = `<div class="load"><h2>OBERSCHENKEL<br>MASSAKER</h2><div class="lbar"><i></i></div><p></p></div>`; ui.querySelector('p').textContent = tip || OM.pick(['Matze sucht seine Brille.', 'Kniebandage wird angelegt.', 'Hüfte wird eingerenkt.', 'Vier Low Kicks auf dasselbe Bein, dann wird es blau.', 'Block kurz vor dem Treffer gibt einen Konter.', 'Mülltonnen kann man treten. Sehr weit.', 'Goldene Kniescheiben schalten Kostüme frei.', 'Franzbranntwein wird nachgefüllt.', 'Nach einer langen Kombo muss Matze verschnaufen.']); }
    else if (tip) ui.querySelector('p').textContent = tip; const b = ui.querySelector('.lbar i'); if (b) b.style.width = Math.round(v * 100) + '%';
  };
  U.fatal = e => { ui.className = 'on'; ui.innerHTML = `<div class="page slim"><h2>Autsch!</h2><p class="note">Das Spiel konnte nicht starten: ${OM.esc(e.message || e)}</p><nav><button class="b hot" onclick="location.reload()"><span>Neu laden</span></button></nav></div>`; };
  U.play = function (on, mode, story) { U.hide(); document.body.classList.add('playing'); document.body.classList.toggle('duo', mode === 'local'); document.body.classList.toggle('duelmode', !!mode && !story); document.body.classList.toggle('coop', !!mode && !!story); U.touchStyle(); OM.resize(); };
  U.touchStyle = () => { const t = D().touch, r = document.documentElement.style; r.setProperty('--ts', t.size); r.setProperty('--ta', t.alpha); document.body.classList.toggle('swap', t.swap); document.body.classList.toggle('easy', OM.Input.easy('touch')); };
  U.pause = function () { const s = OM.Flow.scene(); if (!s || U.cur || s.ended || dlg) return; if (s.o.mode !== 'online') s.paused = true; OM.Audio.play('menu'); U.show('pause'); };
  U.autoPause = () => { const s = OM.Flow.scene(); if (s && s.o.mode !== 'online' && !window.OM_TEST) U.pause(); };
  U.resume = () => { const s = OM.Flow.scene(); U.hide(); if (s) { s.paused = false; s.acc = 0; } document.body.classList.add('playing'); OM.Input.down.clear(); };

  // ---------- Vollbild ----------
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  U.appMode = () => !!navigator.standalone || !fsEl() && ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode: ${m})`).matches);
  U.full = async function (on = !fsEl()) {
    const e = document.documentElement, rq = e.requestFullscreen || e.webkitRequestFullscreen, ex = document.exitFullscreen || document.webkitExitFullscreen;
    if (!on) { D().full = false; OM.Save.store(); if (fsEl()) ex.call(document); return; }
    try { if (!rq || !(document.fullscreenEnabled || document.webkitFullscreenEnabled)) throw 0; await rq.call(e, { navigationUI: 'hide' }); D().full = true; OM.Save.store(); if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(() => { }); if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { }); }
    catch (x) { if (!U.cur) U.pause(); if (U.cur) U.show('fullhelp'); }
  };
  const fsSync = () => { const on = !!fsEl(), b = $('#fullbtn'); b.querySelector('span').textContent = on ? 'Fenster' : 'Vollbild'; b.classList.toggle('on', on); document.body.classList.toggle('canfull', !U.appMode()); OM.resize(); };

  // ---------- Boss-Dialoge ----------
  /** ps = Figuren, die antworten (abwechselnd). done fehlt online: dort blättern beide gemeinsam, siehe StoryWorld.talk. */
  U.dialog = function (lines, a, ps, done) {
    let said = 0;
    const el = $('#dialog'), bl = a.look; dlg = { i: -1, n: 0, at: performance.now() }; OM.Input.touchReset();
    const next = () => { if (!dlg) return; if (dlg.n < dlg.len) { dlg.n = dlg.len; paint(); return; } dlg.i++; if (dlg.i >= lines.length) { U.dialogOff(); if (done) done(); return; } const p = lines[dlg.i][0] === 'b' ? ps[0] : ps[said++ % ps.length], w = lines[dlg.i][0], own = OM.DIALOG_OWN[p.kind + ':' + a.kind], t = own && own[dlg.i] || (p.kind === 'micha' ? lines[dlg.i][1].replace('Matthias', 'Micha').replace('Herr Matze', 'Herr Micha') : lines[dlg.i][1]); dlg.len = t.length; dlg.n = 0; dlg.t = t; el.className = 'on ' + (w === 'b' ? 'boss' : 'me'); el.innerHTML = `<div class="dbox"><img src="${OM.face(w === 'b' ? bl : p.look)}" alt=""><div><b>${w === 'b' ? a.def.name : OM.HEROES[p.kind].name}</b><p><span></span><span class="gh"></span></p></div><i>▼</i></div><button class="skip">Überspringen</button>`; OM.Audio.speak(t, w === 'b' ? .7 : .95); paint(); };
    const paint = () => { const s = el.querySelectorAll('p span'); if (s.length) { s[0].textContent = dlg.t.slice(0, dlg.n); s[1].textContent = dlg.t.slice(dlg.n); } };
    dlg.go = i => { dlg.n = dlg.len; dlg.i = i - 1; next(); }; dlg.next = done ? next : () => OM.Input.poke(); dlg.skip = done ? () => { U.dialogOff(); done(); } : dlg.next; dlg.iv = setInterval(() => { if (dlg && dlg.n < dlg.len) { dlg.n = Math.min(dlg.len, dlg.n + 1); paint(); } }, 24); next();
  };
  U.dialogLine = i => { if (dlg && dlg.go) dlg.go(i); };
  U.dialogOff = () => { if (dlg) { clearInterval(dlg.iv); dlg = null; } const el = $('#dialog'); el.className = ''; el.innerHTML = ''; };

  // ---------- Ergebnisse ----------
  U.result = r => { OM.Audio.play('gold'); U.show('result', { r }); };
  U.duelResult = (win, o, w) => U.show('duelres', { win, o, wins: w.wins.slice(), looks: w.fighters.map(f => f.look), names: o.names || (o.mode === 'local' ? ['Spieler 1', 'Spieler 2'] : w.defs.map(d => d.name)) });

  // ---------- Online ----------
  U.netMsg = m => { if (U.cur === 'online' || U.cur === 'lobby') U.st.msg = m; const e = $('#netmsg'); if (e) e.textContent = m; };
  U.lobby = msg => { if (OM.Flow.playing || U.cur === 'loading') return; U.show('lobby', { msg: msg || '' }, true); U.stack = [[N.mode, {}]]; };
  U.netLost = function (was, why, stay) {
    if (!was && !why) return; const duel = OM.Flow.playing === 'duel' && OM.Flow.scene().o.mode === 'online', to = stay ? 'lobby' : 'online';
    if (duel || U.cur === 'loading') { OM.Flow.busy = false; OM.Flow.title(to).then(() => { U.stack = [[N.mode, {}]]; if (why) U.netMsg(why); }); } else if (['online', 'lobby'].includes(U.cur)) { U.show(to, { msg: why || '', code: U.st.code }, true); }
  };
  const nameIn = () => { const e = $('#pname'); if (e) { D().name = e.value.trim().slice(0, 12); OM.Save.store(); } };

  // ---------- Aktionen ----------
  const pickChar = () => U.show('chars', { mode: sel.mode, i: sel.i, sel: sel.p[sel.i] });
  const board = () => { if (OM.Board.on()) OM.Board.load().then(() => { if (U.cur === 'scores') U.refresh(); }); if (U.cur === 'scores') U.refresh(); };
  const A = {
    go: () => { if (D().full && !fsEl() && !U.appMode()) U.full(true); OM.Audio.unlock(); OM.Audio.music('menu'); if (U.invite && N.can()) { U.show('title'); U.show('duel'); U.show('online', { code: U.invite, msg: 'Du wurdest eingeladen. Name eintragen und auf „Rein da“ tippen.' }); U.invite = ''; } else U.show('title'); },
    stab: v => { U.st.tab = v; U.refresh(); }, show: v => { U.show(v, v === 'controls' ? { dev: OM.Input.isTouch ? 'touch' : OM.Input.pads().length ? 'pad' : 'key' } : {}); if (v === 'scores') board(); }, back: () => U.cur === 'chars' && sel.i ? (sel.i = 0, U.stack.pop(), pickChar(), U.stack.pop()) : U.back(),
    new: () => U.show('hero'), hero: v => { D().hero = v; OM.Save.store(); U.show('diff'); }, htoggle: () => { const K = Object.keys(OM.HEROES); D().hero = K[(K.indexOf(D().hero) + 1) % K.length]; OM.Save.store(); U.refresh(); }, diff: v => { D().diff = +v; OM.Save.store(); D().story ? OM.Flow.story(0) : U.show('story', { i: 0 }); }, storynext: () => { if (U.st.i < 3) U.show('story', { i: U.st.i + 1 }, true); else A.storyskip(); }, storyskip: () => { D().story = true; OM.Save.store(); OM.Flow.story(0); },
    level: v => OM.Flow.story(+v), dtoggle: () => { D().diff = (D().diff + 1) % 3; OM.Save.store(); U.refresh(); },
    dmode: v => { if (v === 'online') { N.mode = 'duel'; U.show('online'); return; } sel.mode = v; sel.i = 0; pickChar(); }, char: v => { sel.p[sel.i] = v; U.st.sel = v; U.refresh(); },
    charok: () => { if (sel.i === 0) { sel.i = 1; U.stack.pop(); U.show('chars', { mode: sel.mode, i: 1, sel: sel.p[1] }, true); U.stack.push(['duel', {}]); } else { U.stack = [['duel', {}]]; U.show('stage', { mode: sel.mode, lvl: sel.lvl }, true); } },
    cpulvl: v => { sel.lvl = U.st.lvl = +v; U.refresh(); }, stage: v => OM.Flow.duel({ mode: sel.mode === 'train' ? 'cpu' : sel.mode, train: sel.mode === 'train', lvl: sel.lvl, p: sel.p.slice(), looks: [D().look, 'matze'], stage: v }), rechoose: () => { sel.i = 0; OM.Flow.title('duel').then(pickChar); },
    host: () => { nameIn(); N.mine.look = D().look; N.host(); }, join: () => { nameIn(); N.mine.look = D().look; const c = $('#code').value; U.st.code = c; N.join(c); }, nchar: v => N.choose({ char: v, look: D().look, ready: false }), nstage: v => { N.stage = v; U.refresh(); }, ready: () => N.choose({ ready: !N.mine.ready, look: D().look }),
    leave: () => { const was = OM.Flow.playing; if (was === 'story') { OM.Flow.endRun(); return; } N.stop(); if (!was) { U.stack = [[N.mode, {}]]; U.show('online', {}, true); } }, rematch: () => OM.Flow.toLobby(true), tolobby: () => OM.Flow.toLobby(false),
    share: async () => { const url = location.href.split(/[?#]/)[0] + location.search + '#' + N.code, text = `${N.mode === 'coop' ? 'Koop' : 'Duell'} bei OBERSCHENKELMASSAKER! Raum ${N.code}`; try { if (navigator.share) await navigator.share({ title: 'OBERSCHENKELMASSAKER', text, url }); else { await navigator.clipboard.writeText(url); U.netMsg('Link kopiert.'); } } catch (e) { if (e.name !== 'AbortError') U.netMsg('Link: ' + url); } },
    // Koop: set gilt an einem Gerät für die eigene Auswahl, im Raum für beide
    cmode: v => { N.mode = 'coop'; N.co.diff = D().diff; N.co.level = Math.min(N.co.level, D().open, 4); U.show(v === 'online' ? 'online' : 'coopset'); },
    cset: v => { const [k, x] = v.split(':'), o = { [k]: k === 'hero' || k === 'mate' ? x : +x }; if (N.role) N.set(o); else { N.pickCo(o); U.refresh(); } },
    cgo: () => OM.Flow.story(N.co.level, { mode: 'local', heroes: [N.co.hero, N.co.mate], diff: N.co.diff, lives: 4 }),
    dev: v => { U.st.dev = v; U.refresh(); }, bind: v => { U.st.wait = v; U.refresh(); OM.Input.listen = c => { U.st.wait = null; if (c !== 'Escape') { const ks = OM.Input.keyset(), k = D()[ks] = D()[ks] || {}; const all = OM.Input.solo(), o = Object.keys(all).find(q => q !== v && all[q].includes(c)); if (o) { const rest = all[o].filter(x => x !== c); k[o] = rest.length ? rest : [all[v][0]]; } k[v] = [c]; OM.Save.store(); } if (U.cur === 'keys') U.refresh(); }; }, ctrl: v => { D()[OM.Input.ctl(U.st.dev)] = v; OM.Save.store(); U.touchStyle(); U.refresh(); }, keyreset: () => { D()[OM.Input.keyset()] = null; OM.Save.store(); U.refresh(); },
    tog: v => { if (v === 'swap') D().touch.swap = !D().touch.swap; else D()[v] = !D()[v]; OM.Save.store(); U.touchStyle(); U.refresh(); }, tips: () => { D().tip = false; D().story = false; OM.Save.store(); $('[data-a=tips] span').textContent = 'Kommt beim nächsten Spiel'; }, full: () => U.full(),
    wipe: () => { if (!V.wipe) { V.wipe = true; U.refresh(); return; } V.wipe = false; try { localStorage.removeItem('oberschenkelmassaker'); } catch (e) { } location.reload(); },
    cos: v => { if (D().look === v) return; D().look = v; OM.Save.store(); OM.Flow.lookChanged(); },
    resume: () => U.resume(), restart: () => OM.Flow.restart(), quit: () => OM.Flow.endRun(), home: () => OM.Flow.title(), next: () => OM.Flow.next(), retry: () => OM.Flow.retry(), finish: () => { OM.Flow.run.won = true; OM.Flow.endRun(); },
    namesave: () => { const r = OM.Flow.run, n = ($('#hname').value.trim() || OM.runName(r)).slice(0, 12); if (!r.heroes) D().name = n; const at = OM.Save.addScore({ n, p: r.score, l: r.won ? 6 : r.level + 1, d: r.diff, h: (r.heroes || [r.hero || 'matze']).join('+') }); OM.Flow.run = null; U.show('scores', { at }, true); board(); U.stack = []; }
  };
  const act = b => { if (OM.Flow.busy || b.disabled) return; OM.Audio.unlock(); OM.Audio.play(b.classList.contains('hot') ? 'ok' : 'menu'); const f = A[b.dataset.a]; if (f) f(b.dataset.v); };

  // ---------- Tastatur und Gamepad in Menüs ----------
  U.move = function (dx, dy) {
    const l = [...ui.querySelectorAll('button:not(:disabled), input')].filter(e => e.offsetParent), c = document.activeElement; if (!l.length) return; if (!l.includes(c)) { l[0].focus(); return; } if (c.type === 'range' && dx) { c.value = +c.value + dx * 5; c.dispatchEvent(new Event('input', { bubbles: true })); return; }
    const r = c.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let best = null, m = 1e9; for (const e of l) if (e !== c) { const q = e.getBoundingClientRect(), X = dx ? (q.left + q.width / 2 - x) * dx : (q.top + q.height / 2 - y) * dy, Y = dx ? Math.max(0, Math.abs(q.top + q.height / 2 - y) - (q.height + r.height) * .3) : Math.max(0, Math.abs(q.left + q.width / 2 - x) - (q.width + r.width) * .4); if (X < 4) continue; const s = X + Y * 3; if (s < m) { m = s; best = e; } } if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); OM.Audio.play('menu', { vol: .6 }); }
  };
  U.esc = () => { if (dlg) dlg.skip(); else if (U.cur === 'pause') U.resume(); else if (!U.cur) U.pause(); else if (U.cur === 'story') A.storyskip(); else if (U.cur === 'lobby') A.leave(); else if (!['title', 'start', 'loading', 'result', 'gameover', 'name', 'credits', 'duelres'].includes(U.cur)) A.back(); };
  U.key = function (e) {
    const k = e.code; if (k === 'Escape' || (k === 'KeyP' && !U.cur && !dlg)) { e.preventDefault(); U.esc(); return; }
    if (k === 'KeyF' && !e.ctrlKey && !e.metaKey && !e.repeat && !/INPUT|TEXTAREA/.test(e.target.tagName) && !OM.Input.duo && !Object.values(OM.Input.solo()).some(l => l.includes(k))) { e.preventDefault(); U.full(); return; }
    if (dlg) { if (performance.now() - dlg.at > 250) dlg.next(); e.preventDefault(); return; } if (!U.cur || U.cur === 'loading') return; if (U.cur === 'start') { e.preventDefault(); A.go(); return; }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] }[k]; if (d) { e.preventDefault(); U.move(...d); } else if (k === 'KeyJ' && document.activeElement.dataset && document.activeElement.dataset.a) act(document.activeElement);
  };
  let pp = [], prep = 0; const padLoop = () => { const g = OM.Input.pads()[0]; if (!g) return; const b = i => g.buttons[i] && g.buttons[i].pressed, x = g.axes[0] || 0, y = g.axes[1] || 0, now = [b(0), b(1), b(9), b(14) || x < -.6, b(15) || x > .6, b(12) || y < -.6, b(13) || y > .6], hit = i => now[i] && !pp[i]; const any = now.slice(3).some(Boolean); prep = any ? prep + 1 : 0; const rep = i => hit(i) || (now[i] && prep > 7 && prep % 2 === 0);
    if (dlg) { if (hit(0)) dlg.next(); if (hit(2)) dlg.skip(); } else if (U.cur && U.cur !== 'loading') { if (U.cur === 'start') { if (hit(0) || hit(2)) A.go(); } else { if (rep(3)) U.move(-1, 0); if (rep(4)) U.move(1, 0); if (rep(5)) U.move(0, -1); if (rep(6)) U.move(0, 1); if (hit(0) && document.activeElement && document.activeElement.dataset.a) act(document.activeElement); if (hit(1) || (hit(2) && U.cur === 'pause')) U.esc(); } } else if (!U.cur && hit(2)) U.pause(); pp = now; };
  U.init = function () {
    ui = $('#ui'); U.touchStyle();
    ui.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act(b); });
    ui.addEventListener('input', e => { const k = e.target.dataset.r; if (e.target.id === 'code') { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, ''); return; } if (!k) return; const v = e.target.value / 100; e.target.nextElementSibling.textContent = e.target.value + ' %'; if (k === 'size' || k === 'alpha') { D().touch[k] = v; U.touchStyle(); } else { D()[k] = v; OM.Audio.vol[k] = v; OM.Audio.apply(); if (k === 'sfx') OM.Audio.play('menu', { gap: .12 }); } OM.Save.store(); });
    ui.addEventListener('keydown', e => { if (e.target.tagName !== 'INPUT') return; if (e.target.type === 'range') { const d = { ArrowUp: -1, ArrowDown: 1 }[e.code]; if (d) { e.preventDefault(); U.move(0, d); } } else if (e.key === 'Enter') { e.preventDefault(); if (e.target.id === 'hname') A.namesave(); else if (e.target.id === 'code') A.join(); else e.target.blur(); } if (e.code === 'Escape') { e.target.blur(); U.esc(); } });
    $('#fullbtn').addEventListener('click', e => { e.currentTarget.blur(); U.full(); }); document.addEventListener('fullscreenchange', fsSync); document.addEventListener('webkitfullscreenchange', fsSync); fsSync();
    $('#pausebtn').addEventListener('click', () => U.pause());
    $('#dialog').addEventListener('pointerdown', e => { if (!dlg) return; if (e.target.closest('.skip')) dlg.skip(); else if (performance.now() - dlg.at > 250) dlg.next(); });
    setInterval(padLoop, 60);
  };
})(globalThis.OM);
