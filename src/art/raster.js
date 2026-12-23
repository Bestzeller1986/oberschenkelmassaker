/* Pixel-Rasterizer: zeichnet Körperteile als schattierte Formen mit fester
 * Farbpalette (5 Töne pro Material) und zieht am Ende saubere Pixel-Konturen. */
(function (OM) {
  const hex2rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  function rgb2hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (!d) return [0, 0, l];
    const s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
  }
  function hsl2rgb(h, s, l) {
    h = ((h % 360) + 360) % 360;
    const f = n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return [f(0) * 255 | 0, f(8) * 255 | 0, f(4) * 255 | 0];
  }
  const mixHue = (h, target, t) => { const d = ((target - h + 540) % 360) - 180; return h + d * t; };

  /** Baut aus einer Grundfarbe eine 5-Ton-Rampe: Schatten kühler, Lichter wärmer. */
  const cache = {};
  OM.ramp = function (hex, contrast = 1) {
    const key = hex + contrast;
    if (cache[key]) return cache[key];
    const [h, s, l] = rgb2hsl(...hex2rgb(hex));
    const mk = (dl, ds, hueT, target) => hsl2rgb(mixHue(h, target, hueT), OM.clamp(s * ds, 0, 1), OM.clamp(l * (1 + dl * contrast), 0.03, 0.97));
    return cache[key] = [mk(-.62, .95, .22, 262), mk(-.36, 1, .13, 265), mk(-.12, 1.02, .04, 270), [...hex2rgb(hex)].length ? mk(.08, 1, 0, 0) : 0,
      hsl2rgb(mixHue(h, 52, .14), OM.clamp(s * .95, 0, 1), OM.clamp(l + (1 - l) * .38 * contrast + .03, 0, .97))];
  };
  OM.hex2rgb = hex2rgb; OM.hsl2rgb = hsl2rgb; OM.rgb2hsl = rgb2hsl;

  const LX = -.42, LY = -.72, LZ = .55;     // Licht von links oben vorne
  const BAYER = [0, .5, .75, .25];

  OM.Raster = class {
    constructor(w, h) {
      this.w = w; this.h = h;
      this.rgba = new Uint8ClampedArray(w * h * 4);
      this.grp = new Int16Array(w * h);
      this.nx = new Float32Array(w * h); this.ny = new Float32Array(w * h);
      this.soft = new Set(); this.g = 0;
    }
    clear() { this.rgba.fill(0); this.grp.fill(0); this.soft.clear(); this.g = 0; }
    /** Neue Formengruppe: zwischen Gruppen entsteht eine Trennlinie. */
    group(soft) { this.g++; if (soft) this.soft.add(this.g); return this; }
    put(x, y, ramp, tone) {
      const i = y * this.w + x, c = ramp[tone < 0 ? 0 : tone > 4 ? 4 : tone], j = i * 4;
      this.rgba[j] = c[0]; this.rgba[j + 1] = c[1]; this.rgba[j + 2] = c[2]; this.rgba[j + 3] = 255;
      this.grp[i] = this.g;
    }
    light(x, y, nx, ny, bias) {
      const m = nx * nx + ny * ny, nz = m < 1 ? Math.sqrt(1 - m) : 0;
      const l = nx * LX + ny * LY + nz * LZ;
      const v = 1.25 + l * 2.9 + (bias || 0) * 4 + (BAYER[(y & 1) * 2 + (x & 1)] - .37) * .28;
      return v | 0;
    }
    /** Kegelstumpf mit runden Enden – Grundform für Gliedmaßen. */
    capsule(ramp, ax, ay, bx, by, ra, rb, o = {}) {
      const R = Math.max(ra, rb) + 1, dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-6;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - R)), x1 = Math.min(this.w - 1, Math.ceil(Math.max(ax, bx) + R));
      const y0 = Math.max(0, Math.floor(Math.min(ay, by) - R)), y1 = Math.min(this.h - 1, Math.ceil(Math.max(ay, by) + R));
      const t0 = o.t0 === undefined ? -9 : o.t0, t1 = o.t1 === undefined ? 9 : o.t1;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + .5 - ax, py = y + .5 - ay;
        const tr = (px * dx + py * dy) / L2;
        if (tr < t0 || tr > t1) continue;
        const t = tr < 0 ? 0 : tr > 1 ? 1 : tr;
        const ex = px - dx * t, ey = py - dy * t, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        if (o.only && !o.only(x, y, tr, ex, ey)) continue;
        this.put(x, y, ramp, o.tone !== undefined ? o.tone : this.light(x, y, ex / r, ey / r, o.bias));
      }
    }
    ellipse(ramp, cx, cy, rx, ry, rot = 0, o = {}) {
      const R = Math.max(rx, ry) + 1, c = Math.cos(rot), s = Math.sin(rot);
      const x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(this.w - 1, Math.ceil(cx + R));
      const y0 = Math.max(0, Math.floor(cy - R)), y1 = Math.min(this.h - 1, Math.ceil(cy + R));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + .5 - cx, py = y + .5 - cy, u = (px * c + py * s) / rx, v = (-px * s + py * c) / ry;
        if (u * u + v * v > 1) continue;
        if (o.inside && this.grp[y * this.w + x] !== this.g) continue;
        if (o.half && !o.half(u, v)) continue;
        this.put(x, y, ramp, o.tone !== undefined ? o.tone : this.light(x, y, (u * c - v * s) * (o.k || 1), (u * s + v * c) * (o.k || 1), o.bias));
      }
    }
    /** Polygon mit weichem Verlauf zwischen zwei Tönen (oben -> unten). */
    poly(ramp, pts, o = {}) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      const ta = o.a === undefined ? 3 : o.a, tb = o.b === undefined ? 1 : o.b;
      const X0 = Math.max(0, Math.floor(x0)), X1 = Math.min(this.w - 1, Math.ceil(x1)), Y0 = Math.max(0, Math.floor(y0)), Y1 = Math.min(this.h - 1, Math.ceil(y1));
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
        const px = x + .5, py = y + .5; let ins = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins;
        }
        if (!ins || (o.inside && this.grp[y * this.w + x] !== this.g)) continue;
        const f = ((px - x0) / (x1 - x0 || 1)) * .5 + ((py - y0) / (y1 - y0 || 1)) * .5;
        this.put(x, y, ramp, o.tone !== undefined ? o.tone : Math.floor(OM.lerp(ta, tb, f) + .5 + (BAYER[(y & 1) * 2 + (x & 1)] - .37) * .4));
      }
    }
    line(ramp, ax, ay, bx, by, tone) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
        if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.put(x, y, ramp, tone);
      }
    }
    /** Konturen: außen dunkel, innen als abgedunkelte Trennlinie. */
    finish(out = [24, 14, 30]) {
      const { w, h, grp, rgba, soft } = this, src = grp.slice();
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, g = src[i], j = i * 4;
        const l = x ? src[i - 1] : 0, r = x < w - 1 ? src[i + 1] : 0, u = y ? src[i - w] : 0, d = y < h - 1 ? src[i + w] : 0;
        if (!g) {
          if (l || r || u || d) { rgba[j] = out[0]; rgba[j + 1] = out[1]; rgba[j + 2] = out[2]; rgba[j + 3] = 255; }
          continue;
        }
        const m = Math.max(l, r, u, d);
        if (m > g && !soft.has(m)) { rgba[j] = rgba[j] * .34 + 6; rgba[j + 1] = rgba[j + 1] * .3 + 3; rgba[j + 2] = rgba[j + 2] * .38 + 9; }
      }
      return rgba;
    }
  };
})(globalThis.OM);
