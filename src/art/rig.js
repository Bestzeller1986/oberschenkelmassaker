/* Skelett: berechnet aus einer Pose (Winkel in Grad) die Gelenke und zeichnet
 * die Figur Teil für Teil. Winkel 0 = nach unten, positiv = nach vorne. */
(function (OM) {
  const D = Math.PI / 180;
  const FW = 176, FH = 150, OX = 80, OY = 138;   // Framegröße und Fußpunkt bei Skalierung 1
  OM.FRAME = { FW, FH, OX, OY };

  /** Alle Körpermaße, die ein Look überschreiben kann. */
  const BUILD = {
    thigh: 21, shin: 21, torso: 25, ua: 13, fa: 13, hipW: 3.2, shW: 7.5,
    rTh: [8, 6.2], rSh: [5.6, 3.8], rUa: [4.8, 4], rFa: [4.2, 3.4],
    waist: 8.5, chest: 11, belly: 0, fist: 4.6, foot: 10, head: 1.14, neck: 3
  };

  OM.joints = function (look, p) {
    const b = look.b || (look.b = Object.assign({}, BUILD, look.build)), s = look.scale || 1;
    const dir = (x, y, a, l) => [x + Math.sin(a * D) * l, y + Math.cos(a * D) * l];
    const j = {};
    const legs = (P) => {
      const tw = p.hip || 0;
      j.nh = [P[0] - b.hipW + tw * b.hipW * 1.6, P[1] + 1]; j.fh = [P[0] + b.hipW - tw * b.hipW * 1.6, P[1]];
      j.nk = dir(...j.nh, p.nt, b.thigh); j.fk = dir(...j.fh, p.ft, b.thigh);
      j.na = dir(...j.nk, p.nt - p.nk, b.shin); j.fa = dir(...j.fk, p.ft - p.fk, b.shin);
    };
    legs([0, 0]);
    const low = Math.max(j.na[1], j.fa[1]) + 4.5;
    const P = [p.x || 0, p.abs !== undefined ? -p.abs : -low - (p.y || 0)];
    legs(P); j.P = P;
    const up = [Math.sin(p.lean * D), -Math.cos(p.lean * D)], sd = [Math.cos(p.lean * D), Math.sin(p.lean * D)];
    j.up = up; j.sd = sd;
    j.C = [P[0] + up[0] * b.torso, P[1] + up[1] * b.torso];
    const tw = p.tw || 0, no = -b.shW * .72 + tw * b.shW, fo = b.shW * .72 - tw * b.shW;
    j.ns = [j.C[0] + sd[0] * no - up[0] * 2, j.C[1] + sd[1] * no - up[1] * 2];
    j.fs = [j.C[0] + sd[0] * fo - up[0] * 2, j.C[1] + sd[1] * fo - up[1] * 2];
    j.ne = dir(...j.ns, p.na - p.lean * .3, b.ua); j.nw = dir(...j.ne, p.na + p.ne - p.lean * .3, b.fa);
    j.fe = dir(...j.fs, p.fa - p.lean * .3, b.ua); j.fw = dir(...j.fe, p.fa + p.fe - p.lean * .3, b.fa);
    const ha = (p.lean * .45 + (p.head || 0)) * D; j.ha = ha;
    const nk = b.neck + 8.5 * b.head;
    j.H = [j.C[0] + up[0] * 3 + Math.sin(ha) * nk + sd[0] * 1.5, j.C[1] + up[1] * 3 - Math.cos(ha) * nk + sd[1] * 1.5];
    // Ganzkörperrotation (Salto, Umfallen) um die Körpermitte
    if (p.rot) {
      const cx = P[0] + up[0] * 10, cy = P[1] + up[1] * 10, c = Math.cos(p.rot * D), sn = Math.sin(p.rot * D);
      for (const k of ['nh', 'fh', 'nk', 'fk', 'na', 'fa', 'P', 'C', 'ns', 'fs', 'ne', 'nw', 'fe', 'fw', 'H']) {
        const x = j[k][0] - cx, y = j[k][1] - cy; j[k] = [cx + x * c - y * sn, cy + x * sn + y * c];
      }
      for (const k of ['up', 'sd']) { const [x, y] = j[k]; j[k] = [x * c - y * sn, x * sn + y * c]; }
      j.ha += p.rot * D;
      if (p.lie !== undefined) {   // liegend: tiefster Punkt berührt den Boden
        const m = Math.max(j.nh[1] + b.rTh[0], j.fh[1] + b.rTh[0], j.nk[1] + b.rTh[1], j.fk[1] + b.rTh[1], j.na[1] + 5, j.fa[1] + 5, j.P[1] + b.waist * .9, j.C[1] + b.chest * .8, j.H[1] + 9 * b.head, j.nw[1] + b.fist);
        const dy = -m - p.lie;
        for (const k of ['nh', 'fh', 'nk', 'fk', 'na', 'fa', 'P', 'C', 'ns', 'fs', 'ne', 'nw', 'fe', 'fw', 'H']) j[k][1] += dy;
      }
    }
    j.s = s;
    return j;
  };

  OM.drawFigure = function (R, look, p, ox, oy) {
    const j = OM.joints(look, p), b = look.b, s = j.s;
    const T = q => [ox + q[0] * s, oy + q[1] * s];
    const cap = (ramp, a, c, ra, rb, o) => { const A = T(a), C = T(c); R.capsule(ramp, A[0], A[1], C[0], C[1], ra * s, rb * s, o); };
    const ell = (ramp, a, rx, ry, rot, o) => { const A = T(a); R.ellipse(ramp, A[0], A[1], rx * s, ry * s, rot, o); };
    const mix = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t];
    const skin = look.skin, rot = (p.rot || 0);
    const at = (u, v) => [j.P[0] + j.sd[0] * u + j.up[0] * v, j.P[1] + j.sd[1] * u + j.up[1] * v];

    const foot = (knee, ank, bias) => {
      const sh = Math.atan2(ank[1] - knee[1], ank[0] - knee[0]);
      const grounded = !p.rot && ank[1] > -7.5 && !p.tip;
      let fa = sh - Math.PI / 2 + (p.toe || 0) * D;          // senkrecht zum Schienbein
      if (grounded) fa = 0;
      const c = Math.cos(fa), sn = Math.sin(fa), L = b.foot;
      const heel = [ank[0] - c * 2.5 - sn * 1.8, ank[1] - sn * 2.5 + c * 1.8], toe = [ank[0] + c * (L - 3) - sn * 2.4, ank[1] + sn * (L - 3) + c * 2.4];
      R.group();
      cap(look.shoe, heel, toe, 3.7, 2.7, { bias });
      cap(look.sole || look.shoe, [heel[0] - sn * 2, heel[1] + c * 2], [toe[0] - sn * 1.2, toe[1] + c * 1.2], 1.1, 1, { tone: look.sole ? 4 : 0 });
      if (look.shoeTop) cap(look.shoe, ank, mix(ank, knee, look.shoeTop), 4.1, b.rSh[1] + 1.4, { bias });
      if (look.lace) cap(look.lace, mix(ank, toe, .25), mix(ank, toe, .6), .9, .9, { tone: 4 });
    };
    const leg = (hip, knee, ank, bias, near) => {
      R.group();
      const pants = look.pants, long = pants.type !== 'shorts', c = long ? pants.ramp : skin, bg = long ? (pants.wide || .8) : 0;
      // Schienbein + Wade
      cap(c, knee, ank, b.rSh[0] + bg, b.rSh[1] + bg * 1.4, { bias });
      const back = [(ank[1] - knee[1]), -(ank[0] - knee[0])], bl = Math.hypot(...back) || 1, calf = mix(knee, ank, .3);
      const cv = [calf[0] - back[0] / bl * 1.8, calf[1] - back[1] / bl * 1.8];
      cap(c, cv, mix(cv, ank, .4), b.rSh[0] * .88 + bg, b.rSh[1] * .95 + bg, { bias });
      if (look.guard) cap(look.guard, mix(knee, ank, .16), mix(knee, ank, .92), b.rSh[0] + .6, b.rSh[1] + 1.2, { bias, only: (x, y, t, ex, ey) => ex * back[0] + ey * back[1] > -bl * .8 });
      if (pants.stripe) cap(pants.stripe, mix(knee, ank, -.1), mix(knee, ank, .95), .9, .8, { tone: near ? 4 : 2 });
      foot(knee, ank, bias);
      // Oberschenkel: das Wahrzeichen, mit Muskelzeichnung
      R.group();
      cap(c, hip, knee, b.rTh[0] + bg, b.rTh[1] + bg, { bias });
      const q = mix(hip, knee, .5), f = [-(knee[1] - hip[1]), knee[0] - hip[0]], fl = Math.hypot(...f) || 1;
      const ang = Math.atan2(knee[1] - hip[1], knee[0] - hip[0]);
      ell(c, [q[0] - f[0] / fl * 1.6, q[1] - f[1] / fl * 1.6], b.thigh * .5, b.rTh[0] * .78 + bg, ang, { bias: (bias || 0) + .02 });
      if (!long) {
        const a0 = mix(hip, knee, .5), a1 = mix(hip, knee, .9);
        cap(skin, [a0[0] - f[0] / fl * .3, a0[1] - f[1] / fl * .3], [a1[0] - f[0] / fl * 1.4, a1[1] - f[1] / fl * 1.4], .55, .55, { tone: near ? 1 : 0 });
        ell(skin, mix(hip, knee, .98), 3.6, 3.6, 0, { bias: (bias || 0) + .05 });
        const len = pants.len || .55;
        cap(pants.ramp, hip, mix(hip, knee, len), b.rTh[0] + 1.6, OM.lerp(b.rTh[0], b.rTh[1], len) + 2.2, { bias, t1: 1.02 });
        if (pants.trim) cap(pants.trim, mix(hip, knee, len - .07), mix(hip, knee, len), b.rTh[1] + 3, b.rTh[1] + 3, { bias, t0: 0, t1: 1.1 });
        if (pants.stripe) cap(pants.stripe, mix(hip, knee, 0), mix(hip, knee, len), 1.6, 1.8, { tone: near ? 4 : 2, t1: 1 });
      } else {
        ell(c, mix(hip, knee, 1), b.rTh[1] * .7, b.rTh[1] * .7, 0, { bias: (bias || 0) + .04 });
        if (pants.stripe) cap(pants.stripe, hip, knee, 1, .9, { tone: near ? 4 : 2 });
        if (pants.patch && near) ell(pants.patch, mix(hip, knee, .95), 3, 3.4, ang, { bias });
      }
      if (look.bruise && near) ell(look.bruise, mix(hip, knee, .72), 3.4, 2.6, ang, { tone: 2 });
    };
    const arm = (sh, el, wr, bias, near) => {
      R.group();
      const top = look.top, sl = top.sleeve || 0, c1 = sl > 0 ? top.ramp : skin, c2 = sl >= 1 ? top.ramp : skin, g = sl >= 1 ? 1 : 0;
      cap(c2, el, wr, b.rFa[0] + g, b.rFa[1] + g, { bias });
      if (look.wrist) cap(look.wrist, mix(el, wr, .55), mix(el, wr, .9), b.rFa[1] + 1, b.rFa[1] + 1, { bias });
      cap(sl >= .5 ? c1 : skin, sh, el, b.rUa[0] + (sl >= .5 ? 1 : 0), b.rUa[1] + (sl >= .5 ? .8 : 0), { bias });
      ell(c1, sh, b.rUa[0] + 1.3, b.rUa[0] + 1.1, 0, { bias: (bias || 0) + .03 });
      if (sl < .5) { const m = mix(sh, el, .55); ell(skin, m, b.rUa[0] * 1.02, b.rUa[0] * .9, Math.atan2(el[1] - sh[1], el[0] - sh[0]), { bias }); }
      if (sl > 0 && sl < .5) cap(c1, sh, mix(sh, el, sl), b.rUa[0] + 1.4, b.rUa[0] + 1.5, { bias, t1: 1 });
      if (top.armStripe) cap(top.armStripe, sh, el, .8, .8, { tone: near ? 4 : 2 });
      // Waffe / Gegenstand
      if (near && look.weapon && !p.unarmed) look.weapon({ R, T, s, cap, ell, wr, el, p, j }); if (!near && look.weapon2 && !p.unarmed) look.weapon2({ R, T, s, cap, ell, wr, el, p, j });
      R.group();
      const d = [wr[0] - el[0], wr[1] - el[1]], dl = Math.hypot(...d) || 1, h = [wr[0] + d[0] / dl * 2.2, wr[1] + d[1] / dl * 2.2];
      if (look.glove) {
        ell(look.glove, h, b.fist + 1.5, b.fist + .9, Math.atan2(d[1], d[0]), { bias });
        ell(look.glove, [h[0] + 1, h[1] - b.fist * .55], b.fist * .6, b.fist * .45, Math.atan2(d[1], d[0]), { bias: (bias || 0) + .06 });
        cap(look.cuff || look.glove, mix(el, wr, .72), mix(el, wr, .95), b.rFa[1] + 1.6, b.rFa[1] + 1.4, { bias, t0: 0, t1: 1 });
      } else {
        ell(look.hand || skin, h, b.fist, b.fist * .88, Math.atan2(d[1], d[0]), { bias: (bias || 0) + .03 });
        cap(look.hand || skin, [h[0] + d[0] / dl * 1.5 - 1, h[1] - 1.5], [h[0] + d[0] / dl * 1.5 - 1, h[1] + 1.8], .5, .5, { tone: near ? 1 : 0 });
      }
    };

    const far = -.17;
    if (look.behind) look.behind({ R, T, s, cap, ell, at, j, p, b, mix });
    arm(j.fs, j.fe, j.fw, far, false);
    leg(j.fh, j.fk, j.fa, far, false);
    // Beine vor dem Rumpf nur, wenn das nahe Bein hoch kickt
    const nearLegFront = p.nt > 48 || p.legFront;
    if (!nearLegFront) leg(j.nh, j.nk, j.na, 0, true);

    // Rumpf
    R.group();
    const top = look.top, tr = top.type === 'bare' ? skin : top.ramp;
    cap(tr, at(0, 2), at(.5, b.torso - 7), b.waist, b.chest, {});
    if (b.belly) ell(tr, at(b.waist * .35, 7), b.belly, b.belly * .92, 0, { bias: .03 });
    ell(tr, at(-b.shW * .3, b.torso - 3), b.chest * .72, 5.5, Math.atan2(j.sd[1], j.sd[0]), {});
    ell(tr, at(b.shW * .4, b.torso - 3), b.chest * .62, 5.2, Math.atan2(j.sd[1], j.sd[0]), {});
    if (top.type === 'bare' || top.type === 'tank') {
      const S = top.type === 'bare' ? skin : top.ramp;
      ell(S, at(b.chest * .5, b.torso - 7.5), b.chest * .5, 4.6, 0, { bias: .05 });
      ell(S, at(-b.chest * .3, b.torso - 7.5), b.chest * .52, 4.6, 0, { bias: .04 });
      const ln = (u0, v0, u1, v1, t) => { const A = T(at(u0, v0)), B = T(at(u1, v1)); R.line(S, A[0], A[1], B[0], B[1], t); };
      ln(b.chest * .16, b.torso - 11, b.chest * .16, b.torso - 5, 1);
      ln(-b.chest * .7, b.torso - 11.5, b.chest * .1, b.torso - 12, 1); ln(b.chest * .2, b.torso - 12, b.chest * .85, b.torso - 11, 1);
      if (top.type === 'bare') {
        const bx = b.waist * .35;
        ln(bx, b.torso - 13, bx, 3, 1);
        for (const v of [b.torso - 16, b.torso - 19.5]) { ln(bx - 4.5, v, bx - 1, v, 1); ln(bx + 1, v, bx + 4, v, 2); }
        if (look.hairy) for (const [u, v] of [[1, 8], [2.5, 7], [0, 7], [2, 9.5], [3.5, 9], [-1, 9]]) { const A = T(at(u, b.torso - v)); R.line(look.hairy, A[0], A[1], A[0], A[1], 1); }
      } else {   // Träger: Schultern bleiben Haut
        ell(skin, at(-b.shW * .75, b.torso - .5), 4.2, 3.4, 0, {}); ell(skin, at(b.shW * .95, b.torso - .5), 3.4, 3, 0, {});
        ell(skin, at(b.chest * .2, b.torso + 1), 4, 3.4, 0, {});
      }
    }
    if (top.paint) top.paint({ R, T, s, cap, ell, at, j, p, b, mix, line: (rp, u0, v0, u1, v1, t) => { const A = T(at(u0, v0)), B = T(at(u1, v1)); R.line(rp, A[0], A[1], B[0], B[1], t); } });
    if (look.straps) { R.group(); look.straps({ cap, at, b }); }
    // Hüfte / Bund
    R.group(true);
    cap(look.pants.ramp, at(-1, 0), at(1, 0), b.waist + .6, b.waist + .4, { only: (x, y) => true });
    if (look.belt) cap(look.belt, at(-b.waist + 1.5, 6), at(b.waist - .5, 6), 1.7, 1.7, {});
    if (look.buckle) ell(look.buckle, at(b.waist * .45, 6), 2.2, 2, 0, { tone: 4 });
    if (look.skirt) look.skirt({ R, T, s, cap, ell, at, j, p, b, mix });

    if (nearLegFront) leg(j.nh, j.nk, j.na, 0, true);

    // Hals + Kopf
    const behindArm = p.armBack;
    const head = () => {
      R.group();
      cap(skin, [j.C[0] + j.up[0] * -1 + j.sd[0], j.C[1] - j.up[1] * 1], [j.H[0], j.H[1]], 4.4 * Math.sqrt(b.head), 4 * Math.sqrt(b.head), { bias: -.12 });
      R.group();
      const ca = Math.cos(j.ha), sa = Math.sin(j.ha), hs = b.head, H = j.H;
      const L = (u, v) => [H[0] + (u * ca - v * sa) * hs, H[1] + (u * sa + v * ca) * hs];
      const h = {
        R, look, p, s: s * hs, skin, L, face: p.f || 'grim', new: soft => R.group(soft),
        e: (rp, u, v, ru, rv, o = {}) => ell(rp, L(u, v), ru * hs, rv * hs, j.ha + (o.r || 0) * D, o),
        c: (rp, u0, v0, u1, v1, r0, r1, o) => cap(rp, L(u0, v0), L(u1, v1), r0 * hs, (r1 === undefined ? r0 : r1) * hs, o),
        poly: (rp, pts, o) => R.poly(rp, pts.map(q => T(L(q[0], q[1]))), o)
      };
      look.headFn(h);
    };
    if (p.headBack) { head(); arm(j.ns, j.ne, j.nw, 0, true); }
    else { if (behindArm) { arm(j.ns, j.ne, j.nw, 0, true); head(); } else { head(); arm(j.ns, j.ne, j.nw, 0, true); } }
    if (look.front) look.front({ R, T, s, cap, ell, at, j, p, b, mix });
    return j;
  };
})(globalThis.OM);
