/* Eingabe: Tastatur (frei belegbar), Gamepad und Touch. Alles wird zu Eingabebits. */
(function (OM) {
  const I = OM.IN;
  const ACT = OM.ACTIONS = [['left', 'Links', I.L], ['right', 'Rechts', I.R], ['up', 'Oben (Richtung)', I.U], ['down', 'Blocken / Unten', I.D], ['jump', 'Springen', I.JUMP], ['punch', 'Schlagen', I.PUNCH], ['kick', 'Treten', I.KICK], ['spec', 'Spezialattacke', I.SPEC], ['dodge', 'Ausweichen', I.DODGE], ['sprint', 'Sprinten', I.SPRINT]];
  OM.KEYS_SOLO = { left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], jump: ['Space'], punch: ['KeyJ'], kick: ['KeyK'], spec: ['KeyL'], dodge: ['KeyI', 'KeyE'], sprint: ['ShiftLeft', 'ShiftRight'] };
  OM.KEYS_DUO = [{ left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], jump: ['Space'], punch: ['KeyF'], kick: ['KeyG'], spec: ['KeyH'], dodge: ['KeyQ'], sprint: ['ShiftLeft'] },
    { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], jump: ['KeyI', 'Numpad0'], punch: ['KeyJ', 'Numpad1'], kick: ['KeyK', 'Numpad2'], spec: ['KeyL', 'Numpad3'], dodge: ['KeyU', 'Numpad4'], sprint: ['KeyO', 'ShiftRight', 'Numpad5'] }];
  const N = OM.Input = { down: new Set(), touch: 0, duo: false, listen: null, tap: {}, dash: [0, 0], isTouch: false };
  N.map = p => N.duo ? OM.KEYS_DUO[p] : Object.assign({}, OM.KEYS_SOLO, OM.Save.data.keys || {});
  N.keyName = c => !c ? '–' : c.replace(/^Key|^Digit/, '').replace('ArrowLeft', '←').replace('ArrowRight', '→').replace('ArrowUp', '↑').replace('ArrowDown', '↓').replace('Space', 'Leertaste').replace(/Shift(Left|Right)/, 'Shift').replace('Numpad', 'Num ');
  N.label = a => { if (N.isTouch) return { spec: 'SPEZIAL', punch: 'SCHLAG', kick: 'TRITT', jump: 'SPRUNG', down: '↓', up: '↑' }[a] || a; return N.keyName(N.map(0)[a][0]); };
  addEventListener('keydown', e => {
    if (N.listen) { e.preventDefault(); const f = N.listen; N.listen = null; f(e.code); return; }
    if (e.target.tagName === 'INPUT') return;
    if (/^(Arrow|Space|Tab)/.test(e.code) && !OM.UI.open()) e.preventDefault();
    N.isTouch = false; if (!e.repeat) { N.down.add(e.code); OM.Audio.unlock(); OM.UI.key(e); }
  });
  addEventListener('keyup', e => N.down.delete(e.code));
  addEventListener('blur', () => N.down.clear());
  const PAD = [[14, I.L], [15, I.R], [12, I.U], [13, I.D], [0, I.JUMP], [2, I.PUNCH], [1, I.KICK], [3, I.SPEC], [4, I.DODGE], [5, I.SPRINT], [6, I.D], [7, I.SPRINT]];
  N.pads = () => { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(g => g && g.connected); } catch (e) { return []; } };
  const padBits = g => { let b = 0; for (const [i, v] of PAD) if (g.buttons[i] && g.buttons[i].pressed) b |= v; const x = g.axes[0] || 0, y = g.axes[1] || 0; if (x < -.4) b |= I.L; if (x > .4) b |= I.R; if (y < -.55) b |= I.U; if (y > .55) b |= I.D; return b; };
  /** Aktuelle Eingabebits für Spieler 0 oder 1. */
  N.read = function (p = 0) {
    let b = 0; const m = N.map(p);
    for (const [k, , v] of ACT) for (const c of m[k]) if (N.down.has(c)) b |= v;
    const g = N.pads(); if (N.duo) { const q = g.length > 1 ? g[p] : p === 1 ? g[0] : null; if (q) b |= padBits(q); } else for (const q of g) b |= padBits(q);
    if (p === 0) b |= N.touch;
    if ((b & I.L) && (b & I.R)) b &= ~(I.L | I.R);
    // Doppeltippen in eine Richtung = Sprint
    const t = N.tap[p] = N.tap[p] || { d: 0, at: 0, on: 0 }, d = b & (I.L | I.R), now = performance.now();
    if (d && !t.prev) { t.on = t.d === d && now - t.at < 260 ? 1 : 0; t.d = d; t.at = now; } if (!d) t.on = 0; t.prev = d; if (t.on) b |= I.SPRINT;
    return b;
  };

  /* ---------- Touch ---------- */
  N.initTouch = function (root) {
    root.innerHTML = `<div class="stick" id="stick"><i></i></div><div class="btns">${[['jump', 'SPRUNG', I.JUMP], ['punch', 'SCHLAG', I.PUNCH], ['kick', 'TRITT', I.KICK], ['spec', 'SPEZIAL', I.SPEC], ['dodge', 'ROLLE', I.DODGE], ['block', 'BLOCK', I.D]].map(b => `<div class="tb ${b[0]}" data-b="${b[2]}"><span>${b[1]}</span></div>`).join('')}</div>`;
    const st = root.querySelector('#stick'), kn = st.firstElementChild, btn = {}; let sid = null, sx = 0, sy = 0, sb = 0;
    const upd = () => { let b = sb; for (const k in btn) b |= btn[k]; N.touch = b; };
    const move = e => { const r = st.offsetWidth * .5; let dx = (e.clientX - sx) / r, dy = (e.clientY - sy) / r; const l = Math.hypot(dx, dy); sb = 0; if (l > .22) { if (dx < -.24) sb |= I.L; if (dx > .24) sb |= I.R; if (dy < -.5) sb |= I.U; if (dy > .55) sb |= I.D; if (l > 1.25 && Math.abs(dx) > Math.abs(dy)) sb |= I.SPRINT; } st.classList.toggle('sprint', !!(sb & I.SPRINT)); const q = Math.min(1, l) / (l || 1); kn.style.transform = `translate(${dx * q * r * .7}px,${dy * q * r * .7}px)`; upd(); };
    root.addEventListener('pointerdown', e => {
      N.isTouch = true; OM.Audio.unlock(); e.preventDefault();
      const b = e.target.closest('.tb'); if (b) { btn[e.pointerId] = +b.dataset.b; b.classList.add('on'); b._p = e.pointerId; try { b.releasePointerCapture(e.pointerId); } catch (x) { } upd(); return; }
      const box = root.getBoundingClientRect(), left = (e.clientX - box.left) < box.width * .45;
      const onSide = OM.Save.data.touch.swap ? e.clientX > box.left + box.width * .55 : left;
      if (onSide && sid === null) { sid = e.pointerId; const r = st.getBoundingClientRect(); sx = r.left + r.width / 2; sy = r.top + r.height / 2; if (Math.hypot(e.clientX - sx, e.clientY - sy) > r.width * .75) { sx = e.clientX; sy = e.clientY; } st.classList.add('on'); move(e); }
    });
    addEventListener('pointermove', e => {
      if (e.pointerId === sid) { move(e); return; }
      if (e.pointerId in btn) { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest && el.closest('.tb'); root.querySelectorAll('.tb').forEach(q => { if (q._p === e.pointerId && q !== b) { q.classList.remove('on'); q._p = null; } }); if (b) { b.classList.add('on'); b._p = e.pointerId; btn[e.pointerId] = +b.dataset.b; } else btn[e.pointerId] = 0; upd(); }
    });
    const end = e => { if (e.pointerId === sid) { sid = null; sb = 0; kn.style.transform = ''; st.classList.remove('on', 'sprint'); } if (e.pointerId in btn) { delete btn[e.pointerId]; root.querySelectorAll('.tb').forEach(q => { if (q._p === e.pointerId) { q.classList.remove('on'); q._p = null; } }); } upd(); };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    N.touchReset = () => { sid = null; sb = 0; for (const k in btn) delete btn[k]; root.querySelectorAll('.on').forEach(q => q.classList.remove('on')); kn.style.transform = ''; N.touch = 0; };
  };
})(globalThis.OM);
