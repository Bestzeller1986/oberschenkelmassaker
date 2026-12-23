/* Start: Phaser anlegen, Bildgröße an jedes Gerät anpassen, Pausen bei App-Wechsel. */
(function (OM) {
  OM.Save.load(); const D = OM.Save.data; OM.Audio.vol.music = D.music; OM.Audio.vol.sfx = D.sfx; OM.viewW = 640; OM.portrait = false;
  const el = document.getElementById('game'), root = document.documentElement; let game;
  function size() {
    const s = getComputedStyle(document.getElementById('safe')), sl = parseFloat(s.paddingLeft) || 0, sr = parseFloat(s.paddingRight) || 0, st = parseFloat(s.paddingTop) || 0, W = innerWidth, H = innerHeight, P = OM.portrait = H > W * 1.05, play = document.body.classList.contains('playing');
    root.style.fontSize = OM.clamp(P ? Math.min(W / 24, H / 38) : Math.min(H / 24, W / 45), 9, 34) + 'px'; document.body.classList.toggle('portrait', P);
    let w = W, h = H, top = 0; if (!P) w = W - sl - sr; if (P) { h = W / (OM.MIN_W / OM.H); top = play ? st + H * .06 : H * .2; if (h > H * .62) h = H * .62; }
    const vw = OM.viewW = 2 * Math.round(OM.clamp(OM.H * w / h, OM.MIN_W, OM.MAX_W) / 2), k = Math.min(w / vw, h / OM.H), cw = vw * k, ch = OM.H * k; if (!P) top = (H - ch) / 2;
    OM.sidePad = !P && play && (matchMedia('(pointer: coarse)').matches || OM.Input && OM.Input.isTouch) && !document.body.classList.contains('duo') ? 110 : 0;
    el.style.cssText = `left:${(W + (P ? 0 : sl - sr) - cw) / 2}px;top:${top}px;width:${cw}px;height:${ch}px`; root.style.setProperty('--gb', (top + ch) + 'px'); root.style.setProperty('--gt', top + 'px');
    if (game && game.isBooted && game.renderer) { game.scale.resize(vw * OM.ZOOM, OM.H * OM.ZOOM); game.canvas.style.width = '100%'; game.canvas.style.height = '100%'; }
  }
  OM.resize = size; size();
  class Boot extends Phaser.Scene { constructor() { super('Boot'); } create() { OM.Flow.boot().catch(e => { console.error(e); OM.UI.fatal(e); }); } }
  game = OM.Flow.game = new Phaser.Game({ type: Phaser.AUTO, parent: el, width: OM.viewW * OM.ZOOM, height: OM.H * OM.ZOOM, backgroundColor: '#1a0f26', pixelArt: true, roundPixels: false, banner: false, audio: { noAudio: true }, input: { keyboard: false, mouse: false, touch: false, gamepad: false }, scale: { mode: Phaser.Scale.NONE }, scene: [Boot, OM.TitleScene, OM.StoryScene, OM.DuelScene, OM.Hud] });
  game.events.once('ready', size); let rt; const again = () => { clearTimeout(rt); size(); rt = setTimeout(size, 250); }; addEventListener('resize', again); addEventListener('orientationchange', again);
  OM.Input.initTouch(document.getElementById('touch')); OM.UI.init();
  document.addEventListener('visibilitychange', () => { OM.Audio.pause(document.hidden); if (document.hidden) { OM.Input.down.clear(); OM.Input.touchReset(); OM.UI.autoPause(); } }); addEventListener('blur', () => OM.UI.autoPause());
  addEventListener('pointerdown', () => OM.Audio.unlock(), { passive: true }); addEventListener('touchend', () => OM.Audio.unlock(), { passive: true });
  for (const e of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(e, x => x.preventDefault());
  document.addEventListener('touchmove', e => { if (!e.target.closest('.scroll, input')) e.preventDefault(); }, { passive: false });
})(globalThis.OM);
