/* Eingabe: Tastatur (frei belegbar), Gamepad und Touch. Alles wird zu Eingabebits. */
(function (OM) {
  const I = OM.IN;
  const ACT = OM.ACTIONS = [['left', 'Links', I.L], ['right', 'Rechts', I.R], ['up', 'Oben (Richtung)', I.U], ['down', 'Blocken / Unten', I.D], ['jump', 'Springen', I.JUMP], ['punch', 'Schlagen', I.PUNCH], ['kick', 'Treten', I.KICK], ['spec', 'Spezialattacke', I.SPEC], ['dodge', 'Ausweichen', I.DODGE], ['sprint', 'Sprinten', I.SPRINT]];
  OM.KEYS_SOLO = { left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], jump: ['Space'], punch: ['KeyJ'], kick: ['KeyK'], spec: ['KeyL'], dodge: ['KeyI', 'KeyE'], sprint: ['ShiftLeft', 'ShiftRight'] };
  OM.KEYS_DUO = [{ left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], jump: ['Space'], punch: ['KeyF'], kick: ['KeyG'], spec: ['KeyH'], dodge: ['KeyQ'], sprint: ['ShiftLeft'] },
    { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], jump: ['KeyI', 'Numpad0'], punch: ['KeyJ', 'Numpad1'], kick: ['KeyK', 'Numpad2'], spec: ['KeyL', 'Numpad3'], dodge: ['KeyU', 'Numpad4'], sprint: ['KeyO', 'ShiftRight', 'Numpad5'] }];
  // Einfache Steuerung (Standard am PC): eine Taste je Aktion, den Rest erledigt OM.Assist
  OM.ACTIONS_EASY = [['left', 'Links'], ['right', 'Rechts'], ['punch', 'Schlag'], ['kick', 'Tritt'], ['spec', 'Oberschenkelschlag'], ['jump', 'Springen'], ['big', 'Rentner-Rage'], ['upper', 'Kinnhaken'], ['dodge', 'Rolle'], ['down', 'Blocken']];
  OM.KEYS_EASY = { left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], down: ['KeyS', 'ArrowDown'], jump: ['Space', 'KeyW', 'ArrowUp'], punch: ['KeyJ', 'KeyX', 'Mouse0'], kick: ['KeyK', 'KeyC'], spec: ['KeyL', 'KeyV', 'Mouse2'], dodge: ['KeyE', 'ShiftLeft', 'ShiftRight'], big: ['KeyI', 'KeyB'], upper: ['KeyU'] };
  OM.KEYS_DUO_EASY = [{ left: ['KeyA'], right: ['KeyD'], down: ['KeyS'], jump: ['Space', 'KeyW'], punch: ['KeyF'], kick: ['KeyG'], spec: ['KeyH'], dodge: ['KeyQ', 'ShiftLeft'], big: ['KeyR'] },
    { left: ['ArrowLeft'], right: ['ArrowRight'], down: ['ArrowDown'], jump: ['ArrowUp', 'Numpad0'], punch: ['KeyJ', 'Numpad1'], kick: ['KeyK', 'Numpad2'], spec: ['KeyL', 'Numpad3'], dodge: ['KeyO', 'Numpad4'], big: ['KeyP', 'Numpad5'] }];
  const XTRA = { big: I.BIG, upper: I.UPPER };
  const N = OM.Input = { down: new Set(), touch: 0, duo: false, listen: null, tap: {}, dash: [0, 0], isTouch: typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches };
  /* PC und Touch haben je eine eigene Einstellung */ N.ctl = dev => (dev ? dev === 'touch' : N.isTouch) ? 'ctrlT' : 'ctrl'; N.easy = dev => OM.Save.data[N.ctl(dev)] !== 'pro'; N.keyset = () => N.easy('key') ? 'keysE' : 'keys'; N.defs = () => N.easy('key') ? OM.KEYS_EASY : OM.KEYS_SOLO; N.acts = () => N.easy('key') ? OM.ACTIONS_EASY : ACT;
  N.solo = () => Object.assign({}, N.defs(), OM.Save.data[N.keyset()] || {}); N.map = p => N.duo ? (N.easy('key') ? OM.KEYS_DUO_EASY : OM.KEYS_DUO)[p] : N.solo();
  N.keyName = c => !c ? '–' : c.replace(/^Key|^Digit/, '').replace('ArrowLeft', '←').replace('ArrowRight', '→').replace('ArrowUp', '↑').replace('ArrowDown', '↓').replace('Space', 'Leertaste').replace(/Shift(Left|Right)/, 'Shift').replace('Numpad', 'Num ').replace('Mouse0', 'Maus links').replace('Mouse2', 'Maus rechts');
  N.label = a => { if (N.isTouch) return { spec: 'SPEZIAL', punch: 'SCHLAG', kick: 'TRITT', jump: 'SPRUNG', down: '↓', up: '↑' }[a] || a; return N.keyName(N.map(0)[a][0]); };
  addEventListener('keydown', e => {
    if (N.listen) { e.preventDefault(); const f = N.listen; N.listen = null; f(e.code); return; }
    if (e.target.tagName === 'INPUT') return;
    if (/^(Arrow|Space|Tab)/.test(e.code) && !OM.UI.open()) e.preventDefault();
    N.isTouch = false; if (!e.repeat) { at[e.code] = performance.now(); N.down.add(e.code); OM.Audio.unlock(); OM.UI.key(e); }
  });
  // Sehr kurze Drücker mindestens zwei Bilder lang halten, damit keiner verloren geht
  const at = {}, off = c => { const d = 40 - (performance.now() - (at[c] || 0)); if (d <= 0) N.down.delete(c); else { const k = at[c]; setTimeout(() => { if (at[c] === k) N.down.delete(c); }, d); } };
  addEventListener('keyup', e => off(e.code));
  // Maus: links Angriff, rechts Spezial
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || OM.UI.open() || e.target.closest('button, .tb')) return; at['Mouse' + e.button] = performance.now(); N.down.add('Mouse' + e.button); });
  addEventListener('mousedown', e => { if (e.button && !OM.UI.open()) { at['Mouse' + e.button] = performance.now(); N.down.add('Mouse' + e.button); } }); addEventListener('mouseup', e => off('Mouse' + e.button));
  addEventListener('blur', () => N.down.clear());
  const PAD = [[14, I.L], [15, I.R], [12, I.U], [13, I.D], [0, I.JUMP], [2, I.PUNCH], [1, I.KICK], [3, I.SPEC], [4, I.DODGE], [5, I.SPRINT], [6, I.D], [7, I.SPRINT]], PADE = PAD.map(([i, v]) => i === 6 ? [6, I.UPPER] : i === 7 ? [7, I.BIG] : i === 5 ? [5, I.DODGE] : [i, v]);
  N.pads = () => { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(g => g && g.connected); } catch (e) { return []; } };
  const padBits = g => { let b = 0; for (const [i, v] of N.easy('pad') ? PADE : PAD) if (g.buttons[i] && g.buttons[i].pressed) b |= v; const x = g.axes[0] || 0, y = g.axes[1] || 0; if (x < -.4) b |= I.L; if (x > .4) b |= I.R; if (y < -.55) b |= I.U; if (y > .55) b |= I.D; return b; };
  /** Weiterblättern per Tipp im Online-Wortwechsel. */
  N.poke = () => { N.pokeT = performance.now() + 60; };
  /** Aktuelle Eingabebits für Spieler 0 oder 1. */
  N.read = function (p = 0) {
    let b = 0; const m = N.map(p);
    for (const k in XTRA) for (const c of m[k] || []) if (N.down.has(c)) b |= XTRA[k];
    for (const [k, , v] of ACT) for (const c of m[k] || []) if (N.down.has(c)) b |= v;
    const g = N.pads(); if (N.duo) { const q = g.length > 1 ? g[p] : p === 1 ? g[0] : null; if (q) b |= padBits(q); } else for (const q of g) b |= padBits(q);
    if (p === 0) { b |= N.touch; if (N.seen) N.seen(); } if (p === 0 && N.pokeT > performance.now()) b |= I.JUMP;
    if ((b & I.L) && (b & I.R)) b &= ~(I.L | I.R);
    // Doppeltippen in eine Richtung = Sprint
    const t = N.tap[p] = N.tap[p] || { d: 0, at: 0, on: 0 }, d = b & (I.L | I.R), now = performance.now();
    if (d && !t.prev) { t.on = t.d === d && now - t.at < 260 ? 1 : 0; t.d = d; t.at = now; } if (!d) t.on = 0; t.prev = d; if (t.on && !N.easy()) b |= I.SPRINT;
    return b;
  };

  /* ---------- Touch ---------- */
  N.initTouch = function (root) {
    root.innerHTML = `<div class="stick" id="stick"><i></i></div><div class="btns">${[['jump', 'SPRUNG', I.JUMP], ['punch', 'SCHLAG', I.PUNCH], ['kick', 'TRITT', I.KICK], ['spec', 'SPEZIAL', I.SPEC], ['dodge', 'ROLLE', I.DODGE], ['block', 'BLOCK', I.D]].map(b => `<div class="tb ${b[0]}" data-b="${b[2]}"><span>${b[1]}</span></div>`).join('')}</div>`;
    const st = root.querySelector('#stick'), kn = st.firstElementChild, btn = {}; let sid = null, sx = 0, sy = 0, sb = 0;
    const upd = () => { let b = sb; for (const k in btn) b |= btn[k]; N.touch = b; };
    const move = e => { const r = st.offsetWidth * .5, far = Math.hypot(e.clientX - sx, e.clientY - sy); if (N.easy('touch') && far > r * .7) { const q = 1 - r * .7 / far, X = (e.clientX - sx) * q, Y = (e.clientY - sy) * q; sx += X; sy += Y; const o = (st.style.translate || '0px 0px').split(' ').map(parseFloat); st.style.translate = `${o[0] + X}px ${(o[1] || 0) + Y}px`; } let dx = (e.clientX - sx) / r, dy = (e.clientY - sy) / r; const l = Math.hypot(dx, dy); sb = 0; if (l > .16) { if (dx < -.18) sb |= I.L; if (dx > .18) sb |= I.R; if (dy < (N.easy('touch') ? -.6 : -.5)) sb |= I.U; if (dy > (N.easy('touch') ? .65 : .55)) sb |= I.D; if (N.easy('touch') && Math.abs(dy) > .6 && Math.abs(dx) < .42) sb &= ~(I.L | I.R); if (N.easy('touch') && Math.abs(dx) > .5) sb &= ~(I.U | I.D);   // schräg gezogen heißt laufen
       if (!N.easy('touch') && l > 1.25 && Math.abs(dx) > Math.abs(dy)) sb |= I.SPRINT; } st.classList.toggle('sprint', !!(sb & I.SPRINT)); const q = Math.min(1, l) / (l || 1); kn.style.transform = `translate(${dx * q * r * .7}px,${dy * q * r * .7}px)`; upd(); };
    // Knöpfe: Es zählt der nächstgelegene, auch wenn der Daumen knapp daneben landet. Beim Rutschen bleibt der Knopf, bis klar ein anderer getroffen ist.
    const B = [...root.querySelectorAll('.tb')]; let box = [];
    const measure = () => { box = B.map(el => { const r = el.getBoundingClientRect(); return { el, x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; }).filter(q => q.r > 0); };
    const hit = (e, slack) => { let b = null, m = slack; for (const q of box) { const d = Math.hypot(e.clientX - q.x, e.clientY - q.y) - q.r; if (d < m) { m = d; b = q; } } return b && b.el; };
    const own = {}, light = () => B.forEach(b => b.classList.toggle('on', Object.values(own).includes(b)));
    const pulse = (bit, ms) => { const k = 'x' + Math.random(); btn[k] = bit; held.push({ k, n: 0, t: performance.now() + ms }); };
    // Ein kurzer Tipp bleibt stehen, bis das Spiel ihn wirklich gelesen hat, auch wenn das Bild gerade ruckelt
    const held = []; N.seen = () => { if (!held.length) return; const now = performance.now(); for (let i = held.length; i--;) { const q = held[i]; if (++q.n >= 2 && now > q.t) { held.splice(i, 1); delete btn[q.k]; } } upd(); };
    const take = (id, b, now) => { own[id] = b; at[id] = now; btn[id] = +b.dataset.b; if (navigator.vibrate) try { navigator.vibrate(8); } catch (x) { } light(); upd(); };
    // Loslassen: ganz kurze Tipper zählen trotzdem voll. Block nur angetippt = Rolle.
    const drop = (id, now) => { const b = own[id], t = now - at[id], v = btn[id]; delete own[id]; delete btn[id]; if (N.easy('touch') && b.classList.contains('block') && t < 230) pulse(I.DODGE, 50); else if (t < 45) pulse(v, 45); light(); upd(); };
    root.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && !e.target.closest('.tb')) return; N.isTouch = true; OM.Audio.unlock(); e.preventDefault();
      const area = root.getBoundingClientRect(), swap = OM.Save.data.touch.swap, q = (e.clientX - area.left) / area.width, onSide = swap ? q > .55 : q < .45; measure();
      const b = e.target.closest('.tb') || (onSide ? null : hit(e, box.length ? box[0].r * 1.3 : 0)); if (b) { try { e.target.releasePointerCapture(e.pointerId); } catch (x) { } take(e.pointerId, b, e.timeStamp); return; }
      if (onSide && sid === null) { sid = e.pointerId; st.style.translate = ''; const r = st.getBoundingClientRect(); sx = r.left + r.width / 2; sy = r.top + r.height / 2; if (N.easy('touch') || Math.hypot(e.clientX - sx, e.clientY - sy) > r.width * .75) { st.style.translate = `${e.clientX - sx}px ${e.clientY - sy}px`; sx = e.clientX; sy = e.clientY; } st.classList.add('on'); move(e); }
    });
    addEventListener('pointermove', e => {
      if (e.pointerId === sid) { move(e); return; }
      if (own[e.pointerId]) { const b = hit(e, -4); if (b && b !== own[e.pointerId]) take(e.pointerId, b, e.timeStamp); }
    });
    const end = e => { if (e.pointerId === sid) { sid = null; sb = 0; st.style.translate = ''; kn.style.transform = ''; st.classList.remove('on', 'sprint'); upd(); } if (own[e.pointerId]) drop(e.pointerId, e.timeStamp); };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    /** Spezialknopf zeigt, ob die Energie reicht. */
    let lit = ''; N.charge = (v, kit) => { const c = v >= (kit ? OM.COST(kit) : 35) ? 'full' : v >= 20 && !kit ? 'half' : 'low'; if (c !== lit) { const b = root.querySelector('.spec'); b.classList.remove('full', 'half', 'low'); b.classList.add(c); lit = c; } };
    N.touchReset = () => { sid = null; sb = 0; st.style.translate = ''; for (const k in btn) delete btn[k]; for (const k in own) delete own[k]; root.querySelectorAll('.on').forEach(q => q.classList.remove('on')); kn.style.transform = ''; N.touch = 0; };
  };
})(globalThis.OM);
