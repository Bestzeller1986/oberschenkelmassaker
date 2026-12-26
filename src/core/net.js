/* Online-Duell über PeerJS/WebRTC, gleiches Prinzip wie bei Zellvengers: Raum mit vierstelligem Code,
 * kein eigener Server. Zwei Kanäle: "ctl" zuverlässig (Lobby), "fast" ohne Reihenfolge (Eingaben). */
(function (OM) {
  const PRE = 'oberschenkelmassaker-', N = OM.Net = { role: '', peer: null, ctl: null, fst: null, code: '', me: 0, other: null, mode: 'duel', co: { hero: 'matze', mate: 'micha', level: 0, diff: 1 }, mine: { char: 'matze', look: 'matze', ready: false }, rb: null, seen: 0 };
  N.can = () => { try { return !!window.RTCPeerConnection && window.top === window && /^http/.test(location.protocol); } catch (e) { return false; } };
  const opts = () => { const q = new URLSearchParams(location.search).get('peer'); if (!q) return {}; const [h, p] = q.split(':'); return { host: h, port: +p, path: '/', secure: false, config: { iceServers: [] } }; };
  const lib = () => window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/peerjs.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  const hello = () => ({ t: 'h', v: OM.VERSION, name: (OM.Save.data.name || (N.role === 'host' ? 'Spieler 1' : 'Spieler 2')).slice(0, 12), char: N.mine.char, look: N.mine.look, mode: N.mode, co: N.role === 'host' ? N.co : undefined });
  N.send = m => { if (N.ctl && N.ctl.open) try { N.ctl.send(m); } catch (e) { } };
  /** Große Abgleich-Pakete in Stücken schicken, der Kanal fasst nur 16 kB. */
  const big = m => { const s = JSON.stringify(m), n = Math.ceil(s.length / 11000), id = Math.random(); for (let i = 0; i < n; i++) N.send({ t: 'fx', id, i, n, s: s.slice(i * 11000, i * 11000 + 11000) }); };
  N.fast = m => { if (m.t === 'fix') return big(m); const c = N.fst && N.fst.open ? N.fst : N.ctl; if (c && c.open) try { c.send(m); } catch (e) { } };
  N.stop = function (why) { const was = N.role; N.role = ''; N.rb = null; clearTimeout(N.late); for (const c of [N.ctl, N.fst]) try { c && c.close(); } catch (e) { } try { N.peer && N.peer.destroy(); } catch (e) { } N.ctl = N.fst = N.peer = N.other = null; OM.UI.netLost(was, why); };
  const err = e => ({ 'peer-unavailable': 'Diesen Raum gibt es nicht. Prüf den Code.', network: 'Keine Verbindung. Ist das Internet an?', 'browser-incompatible': 'Dieser Browser kann keine Online-Duelle.' })[e.type] || 'Verbindung verloren.';
  N.host = async function (again) {
    if (!again) N.stop(); OM.UI.netMsg('Raum wird aufgemacht …'); try { await lib(); } catch (e) { return OM.UI.netMsg('Der Online-Teil konnte nicht geladen werden.'); }
    const A = 'ABCDEFGHJKMNPQRSTUVWXYZ'; N.code = Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(''); const p = N.peer = new Peer(PRE + N.code, opts());
    p.on('open', () => { N.role = 'host'; N.me = 0; OM.UI.netMsg(''); OM.UI.lobby(); });
    p.on('error', e => { if (N.peer !== p) return; if (e.type === 'unavailable-id') { p.destroy(); return N.host(true); } if (!N.other) N.stop(err(e)); });
    p.on('disconnected', () => { if (N.peer === p && !p.destroyed) try { p.reconnect(); } catch (e) { } });
    p.on('connection', c => { if (N.other && c.peer !== N.ctl.peer || N.ctl && c.label === 'ctl' && N.ctl.open) { c.on('open', () => { c.send({ t: 'no', m: 'Der Raum ist voll.' }); setTimeout(() => c.close(), 400); }); return; } wire(c); });
  };
  N.join = async function (code) {
    code = String(code).toUpperCase().replace(/[^A-Z]/g, ''); if (code.length !== 4) return OM.UI.netMsg('Der Code hat vier Buchstaben.'); N.stop(); OM.UI.netMsg('Verbinde …'); try { await lib(); } catch (e) { return OM.UI.netMsg('Der Online-Teil konnte nicht geladen werden.'); }
    const p = N.peer = new Peer(undefined, opts()); N.code = code; N.late = setTimeout(() => { if (!N.other && N.peer === p) N.stop('Keine Antwort. Stimmt der Code, und ist der Raum noch offen?'); }, 15000);
    p.on('error', e => { if (N.peer === p && !N.other) N.stop(err(e)); }); p.on('open', () => { N.role = 'guest'; N.me = 1; wire(p.connect(PRE + code, { reliable: true, label: 'ctl', serialization: 'json' })); wire(p.connect(PRE + code, { reliable: false, label: 'fast', serialization: 'json' })); });
  };
  function wire(c) {
    if (c.label === 'fast') N.fst = c; else N.ctl = c;
    c.on('open', () => { if (c === N.ctl) N.send(hello()); }); c.on('data', d => { N.seen = Date.now(); if (d && typeof d === 'object') recv(d); });
    c.on('close', () => { if (c === N.ctl) gone(); }); c.on('error', () => { if (c === N.ctl) gone(); });
  }
  function gone() { if (!N.role) return; const n = N.other ? N.other.name : 'Die andere Seite'; if (OM.Flow.run && OM.Flow.run.mode === 'online') { N.stop(); OM.Flow.alone(n + ' ist weg. Du machst allein weiter.'); return; } if (N.role === 'host') { N.ctl = N.fst = N.other = null; N.rb = null; N.mine.ready = false; OM.UI.netLost('host', n + ' ist weg. Der Raum ist noch offen.', true); } else N.stop(N.other ? n + ' ist weg.' : 'Der Raum wurde geschlossen.'); }
  const okChar = id => OM.ROSTER.some(r => r.id === id) ? id : 'matze', okLook = l => OM.COSTUMES.some(c => c.id === l) ? l : 'matze';
  const int = (v, a, b) => Math.min(b, Math.max(a, v | 0)), okCo = c => { if (c && typeof c === 'object') { const [hero, mate] = OM.pair(c.hero, c.mate); N.co = { hero, mate, level: int(c.level, 0, OM.LEVELS.length - 1), diff: int(c.diff, 0, 2) }; } };
  function recv(d) {
    switch (d.t) {
      case 'no': return N.stop(String(d.m).slice(0, 90));
      case 'h': if (d.v !== OM.VERSION) { N.send({ t: 'no', m: `Ihr habt verschiedene Spielversionen (${OM.VERSION} und ${String(d.v).slice(0, 8)}). Beide bitte neu laden.` }); if (N.role === 'guest') N.stop('Verschiedene Spielversionen. Beide bitte neu laden.'); return; } { const first = !N.other; if (N.role === 'guest') { N.mode = d.mode === 'coop' ? 'coop' : 'duel'; okCo(d.co); } clearTimeout(N.late); N.other = { name: String(d.name || 'Gast').slice(0, 12), char: okChar(d.char), look: okLook(d.look), ready: false }; if (first) OM.Audio.play('bell'); OM.UI.lobby(); } break;
      case 'c': if (N.other) { N.other.char = okChar(d.char); N.other.look = okLook(d.look); N.other.ready = !!d.ready; OM.UI.lobby(); if (N.role === 'host') N.tryStart(); } break;
      case 'go': if (N.role === 'guest' && N.other) N.begin(d.seed | 0, OM.STAGES.some(s => s[0] === d.stage) ? d.stage : 'strasse', okChar(d.c0), okLook(d.l0)); break;
      case 'co': if (N.role === 'guest') { okCo(d.co); OM.UI.lobby(); } break;
      case 'cg': if (N.role === 'guest' && N.other && d.o && typeof d.o === 'object') { const o = d.o; begin(int(o.level, 0, OM.LEVELS.length - 1), { seed: o.seed | 0, diff: int(o.diff, 0, 2), lives: int(o.lives, 1, 9), score: Math.max(0, +o.score || 0), check: Math.max(0, +o.check || 0), heroes: OM.pair(...(Array.isArray(o.heroes) ? o.heroes : [])), look: okLook(o.look) }); } break;
      case 'fx': if (N.rb && typeof d.s === 'string' && d.n < 40) { if (!N.part || N.part.id !== d.id) N.part = { id: d.id, l: [] }; N.part.l[d.i] = d.s; if (N.part.l.filter(Boolean).length === d.n) { try { N.rb.receive(JSON.parse(N.part.l.join(''))); } catch (e) { } N.part = null; } } break;
      case 'loaded': N.theirs = true; N.maybeRun && N.maybeRun(); break;
      case 'i': case 'fix': if (N.rb) N.rb.receive(d); break;
      case 'lob': OM.Flow.toLobby(); break;
    }
  }
  N.choose = function (o) { Object.assign(N.mine, o); N.send({ t: 'c', char: N.mine.char, look: N.mine.look, ready: N.mine.ready }); OM.UI.lobby(); if (N.role === 'host') N.tryStart(); };
  /** Koop-Einstellungen im Raum: legt der Gastgeber fest. */
  N.set = o => { N.pickCo(o); N.send({ t: 'co', co: N.co }); OM.UI.lobby(); };
  /** Koop-Wahl übernehmen. Wählt einer die Figur des anderen, tauschen sie. */
  N.pickCo = o => { const { hero, mate } = N.co; Object.assign(N.co, o); if (N.co.hero === N.co.mate) { if (o.hero) N.co.mate = hero; else N.co.hero = mate; } };
  /** Koop-Level für beide starten (nur Gastgeber). */
  N.coop = function (level, o = {}) {
    if (N.role !== 'host' || !N.other) return; const heroes = o.heroes || [N.co.hero, N.co.mate], m = { level, seed: Math.random() * 1e9 | 0, diff: o.diff, lives: o.lives || 4, score: o.score || 0, check: o.check || 0, heroes, look: heroes[0] === 'matze' ? N.mine.look : N.other.look };
    N.send({ t: 'cg', o: m }); begin(level, m);
  };
  function begin(level, m) { const h = N.role === 'host', a = N.other.name, b = hello().name; N.mine.ready = N.other.ready = false; N.theirs = false; const heroes = m.heroes; OM.Flow.story(level, { mode: 'online', me: N.me, heroes, looks: heroes.map(() => m.look), names: h ? [b, a] : [a, b], seed: m.seed, diff: m.diff, lives: m.lives, score: m.score, check: m.check }); }
  N.tryStart = function () { if (!N.other || !N.other.ready || !N.mine.ready) return; if (N.mode === 'coop') return N.coop(N.co.level, { diff: N.co.diff }); const seed = Math.random() * 1e9 | 0, stage = N.stage || OM.pick(OM.STAGES)[0]; N.send({ t: 'go', seed, stage, c0: N.mine.char, l0: N.mine.look }); N.begin(seed, stage, N.mine.char, N.mine.look); };
  N.begin = function (seed, stage, c0, l0) { const h = N.role === 'host', o = N.other, m = N.mine; N.mine.ready = o.ready = false; N.theirs = false; OM.Flow.duel({ mode: 'online', me: N.me, seed, stage, p: h ? [c0, o.char] : [c0, m.char], looks: h ? [l0, o.look] : [l0, m.look], names: h ? [hello().name, o.name] : [o.name, hello().name] }); };
  /** Beide Geräte laden erst fertig, dann geht es gemeinsam los. */
  N.sync = () => new Promise(ok => { const t = setInterval(() => { N.send({ t: 'loaded' }); if (!N.role) { clearInterval(t); ok(false); } else if (N.theirs) { N.send({ t: 'loaded' }); clearInterval(t); ok(true); } }, 150); });
  // Lebenszeichen: Funkloch oder gesperrtes Handy erkennen
  setInterval(() => { if (!N.role || !N.other) return; N.send({ t: 'k' }); if (Date.now() - N.seen > 14000 && !document.hidden) { N.seen = Date.now(); gone(); } }, 1500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) N.seen = Date.now(); });
})(globalThis.OM);
