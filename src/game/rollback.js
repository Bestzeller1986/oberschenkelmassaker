/* Online-Duell: beide Geräte rechnen dasselbe Spiel. Eigene Tasten wirken sofort
 * (2 Ticks Verzögerung), fremde werden vorhergesagt. Kommt eine Eingabe anders an
 * als geschätzt, wird zurückgespult und neu gerechnet. Unabhängig vom Transport. */
(function (OM) {
  const KEEP = 90, DELAY = 2, AHEAD = 12;
  OM.Rollback = class {
    constructor(world, me, send) {
      this.w = world; this.me = me; this.send = send; this.f = 0;
      this.own = {}; this.other = {}; this.used = {}; this.states = {}; this.seen = new Map();
      this.conf = DELAY - 1; this.ack = DELAY - 1; this.rf = 0; this.back = -1; this.hash = {}; this.their = {}; this.stall = 0; this.rolls = 0; this.fixes = 0;
      for (let i = 0; i < DELAY; i++) { this.own[i] = 0; this.other[i] = 0; }
    }
    guess(f) { if (f in this.other) return this.other[f]; return (this.other[this.conf] || 0) & ~(OM.IN.JUMP | OM.IN.PUNCH | OM.IN.KICK | OM.IN.SPEC | OM.IN.DODGE); }
    /** Ein Bildschirm-Tick. Liefert die neuen Ereignisse oder null beim Warten auf die Gegenseite. */
    advance(inp) {
      if (this.back >= 0) this.resim();
      const wait = this.f - this.conf > AHEAD || (this.f - this.rf > 3 && this.f % 6 === 0 && !this.skip);
      this.skip = false;
      if (wait) { if (this.f - this.conf <= AHEAD) this.skip = true; this.stall++; this.packet(); return this.flush(); }
      this.stall = 0; if (!((this.f + DELAY) in this.own)) this.own[this.f + DELAY] = inp;
      this.step(this.f); this.f++; this.packet();
      const old = this.f - KEEP; delete this.states[old]; delete this.used[old]; delete this.other[old]; delete this.own[old]; delete this.hash[old];
      return this.flush();
    }
    step(f) {
      const w = this.w; this.states[f] = w.save(); w.events = [];
      const o = this.used[f] = this.guess(f), m = this.own[f] || 0;
      if (this.me === 0) w.tick(m, o); else w.tick(o, m);
      for (const e of w.events) {   // beim Nachrechnen nichts doppelt melden
        const id = e.type + (e.a ? e.a.id : '') + (e.m || e.k || '') + (e.by ? e.by.move : '') + (e.x === undefined ? '' : '@' + Math.round(e.x / 8)), last = this.seen.get(id);
        if (last === undefined || Math.abs(f - last) > 5) { this.seen.set(id, f); (this.out = this.out || []).push(e); }
      }
      w.events = []; if (this.seen.size > 300) for (const [k, t] of this.seen) if (f - t > 200) this.seen.delete(k);
    }
    flush() { const o = this.out || []; this.out = null; return o; }
    resim() {
      const from = this.back; this.back = -1; if (from >= this.f || !this.states[from]) return;
      this.rolls++; this.w.load(this.states[from]); for (let f = from; f < this.f; f++) this.step(f);
    }
    packet() {
      const a = Math.max(0, this.ack + 1), list = []; for (let f = a; f in this.own && list.length < 60; f++) list.push(this.own[f]);
      const m = { t: 'i', f: a, i: list, a: this.conf, n: this.f };
      // Prüfsumme eines Ticks, den beide Seiten sicher kennen
      const c = Math.min(this.conf, this.f - 1); const k = c - c % 30; if (k > 0 && this.states[k] && this.back < 0) { const cur = this.states[k]; m.h = [k, this.sum(cur)]; }
      this.send(m);
    }
    sum(s) { return this.w.sum(s); }
    receive(m) {
      if (!m || typeof m !== 'object') return;
      if (m.t === 'i' && Array.isArray(m.i)) {
        this.rf = Math.max(this.rf, m.n | 0); this.ack = Math.max(this.ack, m.a | 0);
        m.i.slice(0, 60).forEach((v, k) => { const f = (m.f | 0) + k; if (f !== this.conf + 1) return; v = v & 4095; this.other[f] = v; this.conf = f; if (f in this.used && this.used[f] !== v && f < this.f) this.back = this.back < 0 ? f : Math.min(this.back, f); });
        if (m.h && this.me === 0 && this.back < 0) { const s = this.states[m.h[0]]; if (s && m.h[0] <= Math.min(this.conf, this.f - 1) && this.sum(s) !== m.h[1] && this.fixAt !== m.h[0]) { this.fixAt = m.h[0]; this.fixes++; this.send({ t: 'fix', f: m.h[0], s }); } }
      } else if (m.t === 'fix' && this.me === 1 && m.s && this.states[m.f]) { this.states[m.f] = m.s; this.back = this.back < 0 ? m.f : Math.min(this.back, m.f); this.fixes++; }
    }
  };
})(globalThis.OM);
