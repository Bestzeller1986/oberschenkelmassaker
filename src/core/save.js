/* Spielstand im Browser (localStorage). Fehlt der Speicher, läuft das Spiel ohne ihn weiter. */
(function (OM) {
  const KEY = 'oberschenkelmassaker';
  const DEF = () => ({ v: 1, name: '', open: 0, best: {}, knees: {}, scores: [], own: ['matze'], look: 'matze', hero: 'matze', diff: 1, music: .6, sfx: .8, shake: true, speech: true, full: false, ctrl: 'easy', ctrlT: 'easy', ctl2: false, keysE: null, keys: null, keys2: null, touch: { size: 1, alpha: .75, swap: false }, stats: { thigh: 0, kills: 0, duels: 0, wins: 0 }, story: false, tip: false });
  const S = OM.Save = { data: DEF() };
  S.load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.v) { const b = DEF(); S.data = Object.assign(b, d); S.data.touch = Object.assign(DEF().touch, d.touch); S.data.stats = Object.assign(DEF().stats, d.stats); if (!d.ctl2) S.data.ctrlT = 'easy'; } S.data.ctl2 = true; } catch (e) { } if (new Date().getMonth() === 11) S.grant('matze_santa'); };
  S.store = () => { try { localStorage.setItem(KEY, JSON.stringify(S.data)); } catch (e) { } };
  S.grant = id => { if (S.data.own.includes(id)) return false; S.data.own.push(id); return true; };
  S.kneeCount = () => Object.values(S.data.knees).reduce((a, b) => a + b, 0);
  /** Neue Kostüme nach einem Level prüfen. */
  S.checkUnlocks = () => OM.COSTUMES.filter(c => c.when && c.when(S.data, S.kneeCount()) && S.grant(c.id));
  S.addScore = e => { const l = S.data.scores; l.push(e); l.sort((a, b) => b.p - a.p); l.length = Math.min(l.length, 10); S.store(); return l.indexOf(e); };
  S.qualifies = p => p > 0 && (S.data.scores.length < 10 || p > S.data.scores[9].p);
  OM.COSTUMES = [
    { id: 'matze', name: 'Klassisch', info: 'Das Original. Seit 1995 nicht gewaschen.' },
    { id: 'matze_track', name: 'Trainingsanzug', info: 'Schaffe Level 2.', when: d => d.open >= 2 },
    { id: 'matze_robe', name: 'Bademantel', info: 'Finde 8 goldene Kniescheiben.', when: (d, k) => k >= 8 },
    { id: 'matze_action', name: '80er-Actionheld', info: 'Besiege den Quadfather.', when: d => d.open >= 5 },
    { id: 'matze_santa', name: 'Schenkel-Nikolaus', info: 'Nur im Dezember, oder mit allen 15 Kniescheiben.', when: (d, k) => k >= 15 }
  ];
})(globalThis.OM);
