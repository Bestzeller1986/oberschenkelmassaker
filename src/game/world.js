/* Gemeinsame Spielwelt: Kollision, Treffer, Geschosse, Zeitlupe. Grundlage für Story und Duell. */
(function (OM) {
  OM.World = class {
    constructor(o = {}) {
      this.t = 0; this.stop = 0; this.slow = 0; this.seed = o.seed || 12345; this.events = [];
      this.fighters = []; this.enemies = []; this.projs = []; this.plats = []; this.pits = []; this.x0 = o.x0 || 0; this.x1 = o.x1 || 1000; this.pid = 100;
    }
    emit(type, d = {}) { d.type = type; this.events.push(d); }
    drain() { const e = this.events; this.events = []; return e; }
    rand() { this.seed = (this.seed + 0x6D2B79F5) | 0; let t = Math.imul(this.seed ^ (this.seed >>> 15), 1 | this.seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    dmgMod() { return 1; }
    actors() { return this.enemies.length ? this.fighters.concat(this.enemies) : this.fighters; }

    /** Höhe der Fläche unter den Füßen (Plattformen sind von unten durchlässig). */
    groundAt(a, oy) {
      let g = OM.GROUND; const x = a.x, fy = oy === undefined ? a.y : oy;
      for (const p of this.pits) if (x > p[0] && x < p[1]) { g = 9999; break; }
      if (a.dropT > 0) { if (oy !== undefined) a.dropT--; return g; }
      for (const p of this.plats) if (x > p.x - 6 && x < p.x + p.w + 6 && p.y >= fy - 1 && p.y < g) g = p.y;
      return g;
    }
    onPlatform(a) { for (const p of this.plats) if (Math.abs(a.y - p.y) < 2 && a.x > p.x - 6 && a.x < p.x + p.w + 6) return p; return null; }
    confine(a) {
      const l = this.x0 + a.hw, r = this.x1 - a.hw;
      a.wall = 0;
      if (a.x < l) { a.x = l; a.wall = -1; } else if (a.x > r) { a.x = r; a.wall = 1; }
      if (a.wall && a.state === 'fly' && Math.abs(a.vx) > 3) { a.vx *= -.55; this.emit('wallhit', { a }); }
    }
    foesOf(a) { return a.team === 0 ? this.enemies : this.fighters; }
    boxHits(a, b, box, back) {
      const s = a.scale, f0 = back ? -box[1] * s : box[0] * s, f1 = box[1] * s, x0 = a.x + (a.dir > 0 ? f0 : -f1), x1 = a.x + (a.dir > 0 ? f1 : -f0);
      const y1 = a.y - box[2] * s, y0 = a.y - box[3] * s, down = b.state === 'fly' || b.state === 'lie', h = down ? 44 * b.scale : b.h;
      return x1 > b.x - b.hw && x0 < b.x + b.hw && y1 > b.y - h - (down ? 14 : 0) && y0 < b.y + 2;
    }
    anyIn(a, box) { return this.foesOf(a).some(b => !b.dead && b.state !== 'lie' && this.boxHits(a, b, box)); }
    strike(a, box, hit, back) {
      let any = false;
      for (const b of this.foesOf(a)) {
        if (b === a || a.hitIds.includes(b.id) || !this.boxHits(a, b, box, back)) continue;
        const dir = back ? OM.sign(b.x - a.x) : a.dir, res = b.hurt(hit, a, dir);
        if (!res) continue;
        a.hitIds.push(b.id); any = true;
        if (res === 'hit') { this.freeze(hit); if (a.landedHit) a.landedHit(hit, hit.dmg); }
        if (res === 'parry') break;
      }
      this.strikeWorld(a, box, hit, back);
      return any;
    }
    freeze(hit) { this.stop = Math.max(this.stop, Math.round(hit.stop * .65)); if (hit.slow) this.slow = Math.max(this.slow, hit.slow); }
    strikeWorld(a, box) {   // Geschosse zurückschlagen
      for (const p of this.projs) {
        if (p.team === a.team || !OM.PROJ[p.k].reflect || p.dead) continue;
        const s = a.scale, x0 = a.x + (a.dir > 0 ? box[0] : -box[1]) * s, x1 = a.x + (a.dir > 0 ? box[1] : -box[0]) * s;
        if (p.x > x0 - p.r && p.x < x1 + p.r && p.y > a.y - box[3] * s - 12 && p.y < a.y - box[2] * s + 14) {
          p.team = a.team; p.vx = a.dir * Math.max(6.5, Math.abs(p.vx) * 1.5); p.vy = -2.2; p.pow = 2; p.life = 120; p.by = a.id; p.ids = [];
          this.stop = Math.max(this.stop, 6); this.emit('reflect', { x: p.x, y: p.y, a });
        }
      }
    }
    spawnProj(k, o) {
      const p = Object.assign({ id: this.pid++, k, x: 0, y: 0, vx: 0, vy: 0, team: 1, r: OM.PROJ[k].r, life: 200, pow: 1, by: 0, ids: [], rot: 0, dead: false }, o);
      this.projs.push(p); this.emit('proj', { k, x: p.x, y: p.y }); return p;
    }
    shock(a, n) {
      this.emit('shock', { x: a.x + a.dir * 34 * a.scale, y: a.y, big: n }); if (a.y < OM.GROUND - 4) return;
      for (const d of n > 1 ? [-1, 1] : [a.dir]) this.spawnProj('shock', { x: a.x + d * 40, y: a.y - 8, vx: d * 4.2, team: a.team, by: a.id, life: 62, pow: a.pow });
    }
    tickProjs() {
      for (const p of this.projs) {
        const d = OM.PROJ[p.k]; p.life--; p.rot += d.spin * OM.sign(p.vx);
        if (d.home && p.life > 60) { const t = this.nearest(p, p.team === 0 ? this.enemies : this.fighters); if (t) { const dx = t.x - p.x, dy = t.y - 46 - p.y, l = Math.sqrt(dx * dx + dy * dy) || 1; p.vx += dx / l * d.home * 2; p.vy += dy / l * d.home * 2; const v = Math.sqrt(p.vx * p.vx + p.vy * p.vy); if (v > 3) { p.vx *= 3 / v; p.vy *= 3 / v; } } }
        p.vy += d.g; p.x += p.vx; p.y += p.vy;
        const g = this.groundAt({ x: p.x, y: p.y }, p.y - p.vy - 1);
        if (!d.ground && p.y > g - p.r * .6) { if (d.bounce && p.life > 20) { p.y = g - p.r * .6; p.vy = -Math.abs(p.vy) * d.bounce; this.emit('bounce', { x: p.x, y: p.y }); } else { p.dead = true; this.emit('break', { k: p.k, x: p.x, y: g }); continue; } }
        if (d.ground && g > OM.GROUND) p.dead = true;
        if (p.life <= 0 || p.x < this.x0 - 160 || p.x > this.x1 + 160) p.dead = true;
        for (const t of p.team === 0 ? this.enemies : this.fighters) {
          if (p.dead || p.ids.includes(t.id) || t.dead) continue;
          const low = t.state === 'fly' || t.state === 'lie' ? 40 : t.h;
          if (Math.abs(p.x - t.x) > t.hw + p.r || p.y - p.r > t.y || p.y + p.r < t.y - low) continue;
          const from = this.byId(p.by), sh = { x: p.x - p.vx * 4, pow: p.pow, scale: 1 }, res = t.hurt(d.hit, sh, OM.sign(p.vx || 1));
          if (!res) continue;
          p.ids.push(t.id);
          if (res === 'parry') { p.team = t.team; p.vx *= -1.4; p.ids = []; p.life = 120; p.pow = 2; continue; }
          if (res === 'hit') { this.freeze(d.hit); if (from && from.landedHit) from.landedHit(d.hit, d.hit.dmg * p.pow); }
          if (!d.pierce && !d.ground) { p.dead = true; this.emit('break', { k: p.k, x: p.x, y: p.y }); }
        }
      }
      if (this.projs.some(p => p.dead)) this.projs = this.projs.filter(p => !p.dead);
    }
    byId(id) { for (const a of this.fighters) if (a.id === id) return a; for (const a of this.enemies) if (a.id === id) return a; return null; }
    nearest(p, list) { let b = null, m = 1e9; for (const t of list) { const d = Math.abs(t.x - p.x); if (!t.dead && d < m) { m = d; b = t; } } return b; }
    /** Zeitsteuerung: Trefferpause und Zeitlupe. true = dieser Tick wird ausgesetzt. */
    held() {
      this.t++;
      if (this.stop > 0) { this.stop--; return true; }
      if (this.slow > 0) { this.slow--; if (this.slow % 3) return true; }
      return false;
    }
  };
})(globalThis.OM);
