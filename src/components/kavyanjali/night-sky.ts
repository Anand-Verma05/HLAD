/**
 * Kavyanjali night sky (canvas): twinkling stars, a huge faint moon, drifting Devanagari
 * letters and shooting stars. With `game`, resting the pointer pulls nearby stars into an
 * orbit; they settle into a letter, ignite, and the letter floats away as a body you can push.
 *
 * The sky's gradient is CSS (`.kv .sky` in kavyanjali.css); this only draws on top of it.
 * Star and moon colours are natural light, not theme colours, so they stay inline.
 */

export type Rect = { x: number; y: number; w: number; h: number };

export type SkyOptions = {
  /** density of drifting letters (1 = default) */
  letters: number;
  /** enable the stardust game */
  game?: boolean;
  /** letters emerge from this rect (the jharokha arch) */
  source?: () => Rect;
  onFirstLetter?: () => void;
  mobile: boolean;
  reducedMotion: boolean;
  /** CSS font-family strings, read from the page's font variables */
  fonts: { display: string; text: string };
  /** "r,g,b" of the accent colour, for the ignited letters */
  accentRgb: string;
  /** aborting removes every listener */
  signal: AbortSignal;
};

type Star = { x: number; y: number; r: number; a: number; speed: number; phase: number; depth: number; warm: boolean;
  take: number; give: boolean; vx: number; vy: number; ox: number; oy: number };
type Glyph = { ch: string; x: number; y: number; z: number; size: number; vx: number; vy: number; a: number;
  phase: number; rot: number; flare: number; born: number };
type Dust = { x: number; y: number; vx: number; vy: number; m: number; r: number; hue: number; life: number;
  cap: boolean; free: boolean; fade: boolean; fl: number; tx: number; ty: number };
type Body = { ch: string; x: number; y: number; vx: number; vy: number; rot: number; vr: number; size: number;
  age: number; heat: number; dying: boolean; out: number };

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const AKSHAR = "अआइईउऊऋएऐओऔकखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहक़ख़ग़ज़फ़ॐ".match(/.[़]?/g) ?? [];
const LETTERS = "कखगघचजझटठडढतथदधनपफबभमयरलवशसहअआइउएओ".split("");
const GM = 5.5e6; // pointer "gravity"

export class NightSky {
  private c: CanvasRenderingContext2D;
  private W = 0;
  private H = 0;
  private dpr = 1;
  private moon!: HTMLCanvasElement;
  private stars: Star[] = [];
  private glyphs: Glyph[] = [];
  private shoot: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
  private nextShoot = rnd(2, 6);
  private mouse = { x: 0, y: 0, tx: 0, ty: 0 }; // parallax, eased
  private last = performance.now();
  private active = true;

  // stardust game state
  private g = {
    x: -1e4, y: -1e4, still: 0, inside: false, phase: "idle" as "idle" | "gather" | "form", ring: 0, made: 0,
    swarm: [] as Dust[], bodies: [] as Body[], need: 150,
    letter: null as { ch: string; x: number; y: number; size: number; t: number } | null,
    waves: [] as { x: number; y: number; t: number }[],
    flashes: [] as { x: number; y: number; t: number; r: number }[],
  };

  constructor(private cv: HTMLCanvasElement, private o: SkyOptions) {
    this.c = cv.getContext("2d")!;
    this.resize();
    const { signal } = o;
    addEventListener("pointermove", (e) => {
      this.mouse.tx = e.clientX / innerWidth - 0.5;
      this.mouse.ty = e.clientY / innerHeight - 0.5;
    }, { passive: true, signal });
    if (o.game) this.bindGame(signal);
  }

  setActive(v: boolean) { this.active = v; }

  /** Re-measure (call on resize). Same size: only reshuffles the letters. */
  resize() {
    const { cv, o } = this;
    if (this.W === cv.clientWidth && this.H === cv.clientHeight && this.moon) {
      this.glyphs = this.glyphs.map(() => this.glyph(true));
      return;
    }
    this.dpr = Math.min(devicePixelRatio || 1, o.mobile ? 1.5 : 2);
    this.W = cv.clientWidth;
    this.H = cv.clientHeight;
    cv.width = this.W * this.dpr;
    cv.height = this.H * this.dpr;
    this.c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const n = Math.round((this.W * this.H) / (o.mobile ? 2300 : 2600));
    this.stars = Array.from({ length: n }, () => ({
      x: Math.random() * this.W, y: Math.pow(Math.random(), 1.35) * this.H * 0.92,
      r: Math.random() < 0.035 ? rnd(1.1, 1.8) : rnd(0.25, 0.95), a: rnd(0.35, 1), speed: rnd(0.4, 2.2),
      phase: Math.random() * 6.3, depth: rnd(0.2, 1), warm: Math.random() < 0.18,
      take: 0, give: false, vx: 0, vy: 0, ox: 0, oy: 0,
    }));
    const letters = o.reducedMotion ? 0 : Math.round(((this.W * this.H) / 30000) * o.letters);
    this.glyphs = Array.from({ length: letters }, () => this.glyph(true));
    this.moon = this.drawMoon();
  }

  /** A faint letter drifting upward; with a source rect, it emerges from the arch. */
  private glyph(init: boolean): Glyph {
    const z = Math.pow(Math.random(), 1.6);
    const g: Glyph = { ch: pick(AKSHAR), x: rnd(0, this.W), y: init ? rnd(0, this.H) : this.H + 40, z, size: 12 + z * 34,
      vy: 4 + z * 10, vx: 0, a: 0.07 + z * 0.16, phase: Math.random() * 6.3, rot: rnd(-0.25, 0.25), flare: 0, born: 1 };
    const r = this.o.source?.();
    if (r && (!init || Math.random() < 0.55)) {
      const u = rnd(-1, 1);
      g.x = r.x + r.w * (0.5 + u * 0.32);
      g.y = r.y + r.h * rnd(0.06, 0.3);
      g.vx = u * rnd(16, 34);
      g.vy = rnd(14, 30);
      g.born = init ? 1 : 0;
      if (init) { const k = rnd(0.5, 9); g.x += g.vx * k; g.y -= g.vy * k; }
    }
    return g;
  }

  /** A moon so large it spans corner to corner, drawn once and cached. */
  private drawMoon() {
    const { W, H, dpr } = this;
    const R = Math.hypot(W, H) * 0.78, cx = -W * 0.08, cy = H * 1.12;
    const k = document.createElement("canvas");
    k.width = W * dpr; k.height = H * dpr;
    const g = k.getContext("2d")!;
    g.scale(dpr, dpr);
    const body = g.createRadialGradient(cx + R * 0.25, cy - R * 0.3, R * 0.05, cx, cy, R * 1.04);
    body.addColorStop(0, "rgba(255,238,205,.11)");
    body.addColorStop(0.7, "rgba(255,236,200,.065)");
    body.addColorStop(0.95, "rgba(255,236,200,.05)");
    body.addColorStop(1, "rgba(255,236,200,0)");
    g.fillStyle = body; g.fillRect(0, 0, W, H);
    const halo = g.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.3);
    halo.addColorStop(0, "rgba(200,215,255,.035)");
    halo.addColorStop(1, "rgba(200,215,255,0)");
    g.fillStyle = halo; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "destination-out"; // faint maria, felt more than seen
    for (const [u, v, r] of [[0.42, 0.48, 0.16], [0.6, 0.3, 0.11], [0.3, 0.25, 0.09], [0.72, 0.58, 0.13]]) {
      const a = -u * Math.PI / 2 - 0.1, x = cx + Math.cos(a) * R * v * 1.6, y = cy + Math.sin(a) * R * v * 1.6;
      const m = g.createRadialGradient(x, y, 0, x, y, R * r);
      m.addColorStop(0, "rgba(0,0,0,.35)"); m.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = m; g.fillRect(0, 0, W, H);
    }
    return k;
  }

  /* ---------------- stardust game ---------------- */

  // the letters that bloom from the dust: 30% smaller and fainter than the base values, 50% brighter
  private static readonly LETTER = { size: 0.7, alpha: 0.7, bright: 1.5 };

  private bindGame(signal: AbortSignal) {
    const G = this.g;
    const pos = (e: PointerEvent) => { const r = this.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const move = (e: PointerEvent) => {
      const [x, y] = pos(e), d = Math.hypot(x - G.x, y - G.y);
      for (const b of G.bodies) { // the pointer pushes letters, harder when moving fast
        const dx = b.x - x, dy = b.y - y, r = Math.hypot(dx, dy);
        if (r < 140 && r > 1) {
          const f = (1 - r / 140) * (60 + Math.min(900, d * 30));
          b.vx += (dx / r) * f * 0.016; b.vy += (dy / r) * f * 0.016; b.vr += (dx > 0 ? 1 : -1) * f * 0.0004;
        }
      }
      const overControl = (e.target as Element | null)?.closest?.("button, a");
      G.inside = !overControl && (e.pointerType !== "touch" || e.buttons > 0 || e.type === "pointerdown");
      if (d > 6) { G.still = 0; if (G.phase === "gather") this.loosen(); }
      G.x = x; G.y = y;
    };
    const lift = (e: PointerEvent) => {
      if (e.pointerType === "touch") { G.inside = false; if (G.phase === "gather") this.loosen(); }
    };
    addEventListener("pointermove", move, { passive: true, signal });
    addEventListener("pointerdown", move, { passive: true, signal });
    addEventListener("pointerup", lift, { passive: true, signal });
    addEventListener("pointercancel", lift, { passive: true, signal });
    document.addEventListener("pointerleave", () => { G.inside = false; this.loosen(); }, { signal });
  }

  /** Stepping away: the dust drifts back towards the sky and fades. */
  private loosen() {
    for (const p of this.g.swarm) { p.free = true; p.vx += rnd(-40, 40); p.vy += rnd(-40, 40); }
    for (const s of this.stars) if (s.take) s.give = true;
    this.g.phase = "idle"; this.g.ring = 0;
  }

  /** Pull a real star loose from within reach of the pointer, on a near-orbit. */
  private borrow() {
    const G = this.g;
    let best: Star | null = null, bd = 1e9;
    for (let i = 0; i < 14; i++) {
      const s = pick(this.stars);
      if (!s || s.take) continue;
      const d = Math.hypot(s.x - G.x, s.y - G.y);
      if (d < 165 && d > 20 && d < bd) { bd = d; best = s; }
    }
    const a = rnd(0, 6.283), r = rnd(60, 150);
    const sx = best ? best.x : G.x + Math.cos(a) * r, sy = best ? best.y : G.y + Math.sin(a) * r;
    if (best) { best.take = 1; best.give = false; }
    const dx = sx - G.x, dy = sy - G.y, dd = Math.hypot(dx, dy) || 1, spin = rnd(0.55, 0.9) * (Math.random() < 0.85 ? 1 : -1);
    const v = Math.sqrt(GM / dd) * rnd(0.45, 0.7); // so it spirals rather than falls
    G.swarm.push({ x: sx, y: sy, vx: (-dy / dd) * v * spin, vy: (dx / dd) * v * spin, m: rnd(0.35, 1), r: rnd(0.5, 1.6),
      hue: Math.random(), life: 0, cap: false, free: false, fade: false, fl: 0, tx: 0, ty: 0 });
  }

  /** Sample a letter's ink into target points for the dust. */
  private glyphPoints(ch: string) {
    const S = 220, k = document.createElement("canvas");
    k.width = k.height = S;
    const g = k.getContext("2d")!;
    g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `${S * 0.62}px ${this.o.fonts.display}`;
    g.fillText(ch, S / 2, S * 0.56);
    const d = g.getImageData(0, 0, S, S).data, pts: [number, number][] = [];
    for (let y = 0; y < S; y += 3) for (let x = 0; x < S; x += 3) if (d[(y * S + x) * 4 + 3] > 140) pts.push([(x - S / 2) / S, (y - S / 2) / S]);
    return pts.sort(() => Math.random() - 0.5);
  }

  private ignite() {
    const G = this.g, ch = pick(LETTERS), pts = this.glyphPoints(ch), size = (Math.min(this.W, this.H) * 0.22 + 60) * 0.5;
    G.letter = { ch, x: G.x, y: G.y, size, t: 0 };
    G.swarm.forEach((p, i) => {
      const q = pts[i % pts.length] ?? [0, 0];
      p.tx = G.x + q[0] * size * 1.1; p.ty = G.y + q[1] * size * 1.1; p.free = false;
    });
    G.phase = "form";
  }

  /** The letter is born: flash, shockwave through the stars, then it becomes a body. */
  private bloom() {
    const G = this.g, L = G.letter!;
    G.flashes.push({ x: L.x, y: L.y, t: 0, r: L.size * 0.6 });
    G.waves.push({ x: L.x, y: L.y, t: 0 });
    for (const s of this.stars) {
      const dx = s.x - L.x, dy = s.y - L.y, d = Math.hypot(dx, dy) || 1;
      if (d < 520) { const f = (1 - d / 520) * 60; s.vx += (dx / d) * f; s.vy += (dy / d) * f; }
      if (s.take) s.give = true;
    }
    G.bodies.push({ ch: L.ch, x: L.x, y: L.y, vx: rnd(-14, 14), vy: -10, rot: 0, vr: rnd(-0.25, 0.25), size: L.size * 0.62 * NightSky.LETTER.size,
      age: 0, heat: 1, dying: false, out: 0 });
    if (G.bodies.length > 9) G.bodies[0].dying = true;
    for (const p of G.swarm) {
      const a = Math.atan2(p.y - L.y, p.x - L.x);
      p.free = true; p.fade = true; p.vx = Math.cos(a) * rnd(60, 220); p.vy = Math.sin(a) * rnd(60, 220);
    }
    G.letter = null; G.phase = "idle"; G.still = -0.42; G.ring = 0; G.made++;
    if (G.made === 1) this.o.onFirstLetter?.();
  }

  private game(dt: number) {
    const G = this.g, c = this.c;
    // stars recover from shockwaves and return when released
    for (const s of this.stars) {
      if (s.vx || s.ox) {
        s.vx -= s.ox * 26 * dt; s.vy -= s.oy * 26 * dt;
        s.vx *= Math.pow(0.04, dt); s.vy *= Math.pow(0.04, dt);
        s.ox += s.vx * dt; s.oy += s.vy * dt;
        if (Math.abs(s.ox) + Math.abs(s.oy) + Math.abs(s.vx) + Math.abs(s.vy) < 0.02) s.ox = s.oy = s.vx = s.vy = 0;
      }
      if (s.give) { s.take = Math.max(0, s.take - dt * 0.5); if (!s.take) s.give = false; }
    }
    if (G.inside && G.phase !== "form") G.still += dt;
    if (G.phase === "idle" && G.inside && G.still > 0.15) G.phase = "gather";
    if (G.phase === "gather") {
      const captured = G.swarm.filter((p) => p.cap && !p.free).length;
      G.ring += (captured / G.need - G.ring) * Math.min(1, dt * 6);
      const loose = G.swarm.filter((p) => !p.free && !p.cap).length, held = G.swarm.filter((p) => !p.free).length;
      if (loose < 68 && held < G.need * 1.2) for (let i = Math.round(dt * 86 + Math.random() * 0.5); i > 0; i--) this.borrow();
      if (captured >= G.need) this.ignite();
    }

    // dust: softened gravity towards the pointer, drag, capture into a tight orbit
    c.globalCompositeOperation = "lighter"; c.lineCap = "round";
    for (const p of G.swarm) {
      p.life += dt;
      if (G.phase === "form" && !p.free) { // critically damped spring to the letter's shape
        const w = 9 + p.m * 4;
        p.vx += ((p.tx - p.x) * w * w - 2 * w * p.vx) * dt;
        p.vy += ((p.ty - p.y) * w * w - 2 * w * p.vy) * dt;
      } else if (!p.free) {
        const dx = G.x - p.x, dy = G.y - p.y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2) || 1;
        const a = Math.min(5200, GM / (d2 + 169));
        p.vx += (dx / d) * a * dt; p.vy += (dy / d) * a * dt;
        const drag = Math.pow(p.cap ? 0.2 : 0.32, dt);
        p.vx *= drag; p.vy *= drag;
        if (!p.cap && d < 21) p.cap = true;
      } else {
        const drag = Math.pow(0.3, dt);
        p.vx *= drag; p.vy *= drag;
      }
      p.x += p.vx * dt; p.y += p.vy * dt;
      const sp = Math.hypot(p.vx, p.vy), heat = Math.min(1, sp / 420);
      let alpha = 0.5 * (0.3 + 0.6 * p.m) * Math.min(1, p.life * 2.5) * (p.cap && G.phase === "gather" ? 0.5 : 1);
      if (p.free) { p.fl += dt / (p.fade ? 0.9 : 1.6); alpha *= Math.max(0, 1 - p.fl); }
      const warm = p.hue * (0.4 + 0.6 * heat); // hotter when fast: blue-white to gold
      const col = `${Math.round(225 + 30 * warm)},${Math.round(232 - 22 * warm)},${Math.round(255 - 115 * warm)}`;
      const tail = Math.min(26, sp * 0.045);
      c.strokeStyle = `rgba(${col},${alpha * (0.1 + 0.3 * heat)})`; c.lineWidth = p.r * 0.7;
      c.beginPath(); c.moveTo(p.x - (p.vx / (sp || 1)) * tail, p.y - (p.vy / (sp || 1)) * tail); c.lineTo(p.x, p.y); c.stroke();
      c.fillStyle = `rgba(${col},${alpha})`; c.beginPath(); c.arc(p.x, p.y, p.r * 0.9, 0, 7); c.fill();
      if (p.m > 0.85 && !(p.cap && G.phase === "gather")) {
        const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
        g.addColorStop(0, `rgba(${col},${alpha * 0.35})`); g.addColorStop(1, `rgba(${col},0)`);
        c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.r * 6, 0, 7); c.fill();
      }
    }
    G.swarm = G.swarm.filter((p) => !p.free || p.fl < 1);

    // forming: the dust holds the letter's shape, then it ignites
    if (G.phase === "form" && G.letter) {
      const L = G.letter; L.t += dt;
      const k = Math.min(1, L.t / 0.35);
      c.save(); c.textAlign = "center"; c.textBaseline = "middle";
      c.font = `${L.size * 0.68}px ${this.o.fonts.display}`;
      c.shadowColor = "rgba(255,200,120,.6)"; c.shadowBlur = 14 * k;
      c.fillStyle = `rgba(255,226,170,${Math.pow(k, 3) * 0.2})`; c.fillText(L.ch, L.x, L.y + L.size * 0.066);
      c.restore();
      if (L.t > 0.38) this.bloom();
    }
    for (const f of G.flashes) {
      f.t += dt;
      const k = f.t / 0.55, g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * (1 + k));
      g.addColorStop(0, `rgba(255,250,235,${(1 - k) * 0.11})`); g.addColorStop(0.4, `rgba(255,205,130,${(1 - k) * 0.05})`); g.addColorStop(1, "rgba(255,200,120,0)");
      c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, f.r * (1 + k), 0, 7); c.fill();
    }
    G.flashes = G.flashes.filter((f) => f.t < 0.55);
    for (const w of G.waves) {
      w.t += dt;
      const k = w.t / 1.3;
      c.strokeStyle = `rgba(255,222,170,${(1 - k) * 0.09})`; c.lineWidth = 1;
      c.beginPath(); c.arc(w.x, w.y, 20 + Math.pow(k, 0.6) * 560, 0, 7); c.stroke();
    }
    G.waves = G.waves.filter((w) => w.t < 1.3);
    c.globalCompositeOperation = "source-over";

    // letters as bodies: buoyancy, drag, wobble, soft walls, gentle repulsion between letters
    for (const b of G.bodies) {
      b.age += dt; b.heat = Math.max(0.18, b.heat - dt * 0.35);
      b.vy += (-16 - b.vy) * Math.min(1, dt * 0.8); b.vx *= Math.pow(0.55, dt); b.vr *= Math.pow(0.5, dt); b.vr -= b.rot * 1.2 * dt;
      for (const q of G.bodies) if (q !== b) {
        const dx = b.x - q.x, dy = b.y - q.y, d = Math.hypot(dx, dy) || 1, min = (b.size + q.size) * 0.42;
        if (d < min) { const f = (min - d) * 6; b.vx += (dx / d) * f * dt; b.vy += (dy / d) * f * dt; }
      }
      if (b.x < b.size * 0.4) b.vx += 60 * dt;
      if (b.x > this.W - b.size * 0.4) b.vx -= 60 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt;
      if (b.y < -b.size || b.age > 30) b.dying = true;
      if (b.dying) b.out = Math.min(1, b.out + dt / 1.5);
      const K = NightSky.LETTER, lit = (v: number) => Math.min(255, Math.round(v * K.bright));
      const a = (1 - b.out) * Math.min(1, b.age * 3) * 0.5 * K.alpha;
      const acc = this.o.accentRgb.split(",").map((v) => lit(Number(v))).join(",");
      c.save(); c.translate(b.x, b.y); c.rotate(b.rot); c.textAlign = "center"; c.textBaseline = "middle";
      c.font = `${b.size}px ${this.o.fonts.display}`;
      c.shadowColor = `rgba(${acc},${Math.min(1, (0.35 + b.heat * 0.3) * 0.5 * K.bright)})`; c.shadowBlur = 8 + b.heat * 18;
      const gr = c.createLinearGradient(0, -b.size * 0.5, 0, b.size * 0.5);
      gr.addColorStop(0, `rgba(${lit(255)},${lit(240)},${lit(205)},${a})`); gr.addColorStop(1, `rgba(${acc},${a})`);
      c.fillStyle = gr; c.fillText(b.ch, 0, b.size * 0.06);
      c.restore();
    }
    G.bodies = G.bodies.filter((b) => b.out < 1);
  }

  /* ---------------- frame ---------------- */

  draw(now: number) {
    if (!this.active) return;
    const dt = Math.min(0.05, (now - this.last) / 1000), t = now / 1000, c = this.c, m = this.mouse;
    this.last = now;
    m.x += (m.tx - m.x) * 0.04; m.y += (m.ty - m.y) * 0.04;
    c.clearRect(0, 0, this.W, this.H);
    c.drawImage(this.moon, 0, 0, this.W, this.H);

    for (const s of this.stars) {
      const tw = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase), a = s.a * tw * (1 - s.take);
      c.fillStyle = s.warm ? `rgba(255,226,180,${a})` : `rgba(235,240,255,${a})`;
      c.beginPath(); c.arc(s.x - m.x * 14 * s.depth + s.ox, s.y - m.y * 10 * s.depth + s.oy, s.r, 0, 7); c.fill();
    }

    // drifting letters; now and then one brightens
    c.textAlign = "center"; c.textBaseline = "middle";
    if (Math.random() < dt * 0.7) { const g = pick(this.glyphs); if (g && !g.flare) g.flare = 0.0001; }
    for (let i = 0; i < this.glyphs.length; i++) {
      let g = this.glyphs[i];
      g.y -= g.vy * dt; g.x += (g.vx + Math.sin(t * 0.3 + g.phase) * 3) * dt;
      if (g.y < -50 || g.x < -60 || g.x > this.W + 60) g = this.glyphs[i] = this.glyph(false);
      if (g.born < 1) g.born = Math.min(1, g.born + dt / 2.5);
      let a = g.a * (0.75 + 0.25 * Math.sin(t * 0.8 + g.phase)) * g.born, glow = 0;
      if (g.flare) {
        g.flare += dt / 3.2;
        const f = Math.sin(Math.min(1, g.flare) * Math.PI);
        a += f * 0.75; glow = f;
        if (g.flare >= 1) g.flare = 0;
      }
      c.save(); c.translate(g.x - m.x * 22 * g.z, g.y - m.y * 16 * g.z); c.rotate(g.rot);
      c.font = `${g.size}px ${this.o.fonts.text}`;
      if (glow) { c.shadowColor = "rgba(255,214,140,.95)"; c.shadowBlur = 18 * glow; }
      c.fillStyle = glow ? `rgba(255,222,160,${a})` : `rgba(220,226,255,${a})`;
      c.fillText(g.ch, 0, 0);
      c.restore();
    }

    if (this.o.game) this.game(dt);

    // shooting star
    if ((this.nextShoot -= dt) < 0 && !this.shoot) {
      this.shoot = { x: rnd(this.W * 0.1, this.W * 0.7), y: rnd(this.H * 0.04, this.H * 0.3), vx: rnd(520, 760), vy: rnd(160, 280), life: 0 };
      this.nextShoot = rnd(5, 11);
    }
    const sh = this.shoot;
    if (sh) {
      sh.life += dt; sh.x += sh.vx * dt; sh.y += sh.vy * dt;
      const f = Math.sin(Math.min(1, sh.life / 0.9) * Math.PI), ex = sh.x - sh.vx * 0.18, ey = sh.y - sh.vy * 0.18;
      const gr = c.createLinearGradient(sh.x, sh.y, ex, ey);
      gr.addColorStop(0, `rgba(255,248,230,${0.9 * f})`); gr.addColorStop(1, "rgba(255,248,230,0)");
      c.strokeStyle = gr; c.lineWidth = 1.4; c.beginPath(); c.moveTo(sh.x, sh.y); c.lineTo(ex, ey); c.stroke();
      if (sh.life > 0.9) this.shoot = null;
    }
  }
}
