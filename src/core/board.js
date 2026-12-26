/* Gemeinsame Bestenliste: Punkte aller Spieler in einer Firebase Realtime Database, ohne Anmeldung.
 * Die Adresse ist kein Geheimnis. Was erlaubt ist, regeln allein die Datenbankregeln (docs/bestenliste-regeln.json):
 * lesen und neue Einträge anlegen ja, ändern und löschen nein. */
(function (OM) {
  OM.BOARD_URL = '';
  const B = OM.Board = { list: null, state: 'idle' };
  const url = () => (globalThis.OM_TEST && globalThis.OM_BOARD || OM.BOARD_URL).replace(/\/$/, '');
  B.on = () => !!url();
  const call = async (path, o) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { const r = await fetch(url() + path, Object.assign({ signal: c.signal }, o)); if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { code: r.status }); return await r.json(); } finally { clearTimeout(t); } };
  const num = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v) || 0));
  const clean = e => ({ n: String(e.n || '').trim().slice(0, 12) || 'Unbekannt', p: num(e.p, 1, 999999), l: num(e.l, 1, 6), d: num(e.d, 0, 2), h: String(e.h || 'matze').slice(0, 20) });

  /** Alles senden, was auf diesem Gerät steht und noch nicht oben ist. Ohne Netz bleibt es liegen und geht beim nächsten Mal raus. */
  let busy = null;
  B.sync = () => busy || (busy = (async () => {
    if (!B.on()) return;
    for (const e of OM.Save.data.scores.slice()) if (!e.up && e.p > 0) {
      try { await call('/bestenliste.json', { method: 'POST', body: JSON.stringify(Object.assign(clean(e), { t: { '.sv': 'timestamp' } })) }); e.up = 1; }
      catch (x) { if (x.code >= 400 && x.code < 500) continue; break; }   // abgelehnt: nächster Eintrag. Kein Netz: später
      OM.Save.store();
    }
  })().finally(() => { busy = null; }));

  /** Bester Lauf je Name. Groß und klein geschrieben ist derselbe Name. */
  B.best = rows => { const m = new Map(); for (const r of rows) { const k = r.n.toUpperCase(), o = m.get(k); if (!o || r.p > o.p) m.set(k, r); } return [...m.values()].sort((a, b) => b.p - a.p).slice(0, 50); };
  B.load = async () => {
    B.state = 'load'; await B.sync();
    try { const d = await call('/bestenliste.json?orderBy=%22p%22&limitToLast=300'); B.list = B.best(Object.values(d || {}).filter(e => e && +e.p > 0).map(clean)); B.state = 'ok'; }
    catch (x) { B.state = 'err'; }
  };
})(globalThis.OM);
