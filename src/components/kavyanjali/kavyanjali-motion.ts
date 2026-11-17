/**
 * Kavyanjali page behaviour: smooth scroll, the gate, the opening jharokha, scene colours,
 * reveals, marquees, the hold-to-reveal couplet and the year wheel.
 * `startKavyanjali(root)` wires everything inside `root` and returns a cleanup that removes
 * every listener, ticker, ScrollTrigger and Lenis instance (so client-side navigation away is clean).
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { NightSky, type Rect } from "./night-sky";

export const hindiDigits = (n: number) => String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[+d]);

const hexToRgb = (hex: string) => {
  const h = hex.trim().replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  return Number.isNaN(n) ? "255,153,51" : `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};

export function startKavyanjali(root: HTMLElement, years: number[]): () => void {
  gsap.registerPlugin(ScrollTrigger);
  const listeners = new AbortController();
  const { signal } = listeners;
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const $$ = <T extends Element = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
  const MOBILE = matchMedia("(pointer: coarse)").matches || innerWidth < 760;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = getComputedStyle(root);
  let disposed = false;

  // every gsap.ticker callback goes through here so cleanup can remove it
  const tickers: gsap.TickerCallback[] = [];
  const tick = (fn: gsap.TickerCallback) => { gsap.ticker.add(fn); tickers.push(fn); };

  // resize that ignores the mobile URL bar showing/hiding (height-only changes), debounced
  const resizers: (() => void)[] = [];
  {
    let w = innerWidth, h = innerHeight, tm: ReturnType<typeof setTimeout>;
    addEventListener("resize", () => {
      clearTimeout(tm);
      tm = setTimeout(() => {
        if (innerWidth === w && Math.abs(innerHeight - h) < 140) return;
        w = innerWidth; h = innerHeight;
        resizers.forEach((f) => f());
      }, 160);
    }, { signal });
  }

  const hero = $(".hero"), vid = $<HTMLVideoElement>(".hero video"), room = $<HTMLVideoElement>(".room"), roar = $<HTMLAudioElement>("audio");
  const photo = $(".photo"), orn = $<SVGSVGElement>(".orn"), word = $(".hero .word"), gate = $(".gate");

  // portrait phones get a portrait crop, not an upscaled landscape
  const portrait = innerWidth / innerHeight < 0.9;
  vid.poster = `/kavyanjali/media/${portrait ? "crowd-portrait.webp" : "crowd-landscape.webp"}`;
  vid.src = `/kavyanjali/media/${portrait ? "crowd-portrait-720.mp4" : innerWidth > 1700 ? "crowd-landscape-1920.mp4" : "crowd-landscape-1280.mp4"}`;

  const state = { p: 0, vel: 0, sound: false };

  /* ---------- smooth scroll ---------- */
  const lenis = new Lenis({ lerp: RM ? 1 : 0.085, wheelMultiplier: 0.9, syncTouch: false });
  const clock = $(".clock");
  lenis.on("scroll", () => ScrollTrigger.update());
  lenis.on("scroll", ({ velocity, progress }: Lenis) => {
    state.vel = velocity;
    const m = Math.round(19 * 60 + 58 + progress * 224), h = Math.floor(m / 60) % 12 || 12; // 7:58 PM to 11:42 PM
    clock.textContent = `${h}:${String(m % 60).padStart(2, "0")} PM`;
  });
  tick((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop(); // until the visitor enters through the gate
  $$<HTMLAnchorElement>('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    lenis.scrollTo(a.getAttribute("href")!, { duration: 2 });
  }, { signal }));

  const ctx = gsap.context(() => {
    /* ---------- night skies ---------- */
    const common = { mobile: MOBILE, reducedMotion: RM, signal, accentRgb: hexToRgb(css.getPropertyValue("--saffron")),
      fonts: { display: css.getPropertyValue("--font-rozha") || "serif", text: css.getPropertyValue("--font-tiro") || "serif" } };
    const ghint = $(".ghint");
    const skyGate = new NightSky($<HTMLCanvasElement>(".gate .sky"), { ...common, letters: 1, game: !RM,
      onFirstLetter: () => gsap.to(ghint, { opacity: 0, duration: 1.4 }) });
    const ARCH: Rect = { x: 0, y: 0, w: 1, h: 1 };
    const skyHero = new NightSky($<HTMLCanvasElement>(".hero .sky"), { ...common, letters: 0.8, source: () => ARCH });
    tick(() => { const n = performance.now(); skyGate.draw(n); skyHero.draw(n); });
    ScrollTrigger.create({ trigger: hero, start: "top bottom", end: "bottom top", onToggle: (s) => skyHero.setActive(s.isActive) });

    /* ---------- hero: the jharokha opens as you scroll ---------- */
    // Wide screens: the arch rises while it grows. Tall (portrait) screens: it zooms around a fixed point
    // inside the window, so it never slides off the top before it fills the screen, and the title sits under it.
    const F = 0.55, RECT = 62 / 134; // zoom anchor (fraction of the arch height); where the straight sides begin
    let vw = 0, vh = 0, h0 = 0, h1 = 0, top0 = 0, top1 = 0, anchorY = 0, tall = false;
    const measure = () => {
      vw = innerWidth; vh = innerHeight; tall = vw / vh < 0.8;
      word.style.fontSize = "100px";
      const ww = word.firstElementChild!.getBoundingClientRect().width;
      word.style.fontSize = Math.min(((vw * (vw < 700 ? 0.92 : 0.8)) / ww) * 100, vh * 0.4) + "px";
      if (tall) {
        h0 = Math.min(vh * 0.56, (vw * 0.84) / 0.597);
        top0 = Math.max(vh * 0.13, 80 + 0.075 * h0); // clear of the top bar, ornament included
        anchorY = top0 + F * h0;
        // big enough that the straight part covers the top and the base is below the screen
        h1 = 1.08 * Math.max(anchorY / (F - RECT), (vh - anchorY) / (1 - F));
        Object.assign(word.style, { top: top0 + h0 + vh * 0.025 + "px", bottom: "auto" });
      } else {
        h0 = Math.min(vh * 0.7, (vw * 0.5) / 0.597); h1 = Math.max(vh * 2.05, vw * 1.75);
        top0 = vh * 0.2; top1 = -RECT * h1 - vh * 0.02;
        Object.assign(word.style, { top: "", bottom: "" });
      }
    };
    const render = () => {
      const p = state.p, e = p * p * (3 - 2 * p);
      const h = h0 * Math.pow(h1 / h0, e), w = (h * 80) / 134, left = (vw - w) / 2;
      const top = tall ? anchorY - F * h : top0 + (top1 - top0) * e;
      photo.style.setProperty("--mw", w + "px"); photo.style.setProperty("--mh", h + "px");
      photo.style.setProperty("--mx", left + "px"); photo.style.setProperty("--my", top + "px");
      Object.assign(ARCH, { x: left, y: top, w, h });
      const fade = tall ? Math.max(0, p - 0.04) / 0.18 : Math.max(0, p - 0.18) / 0.34; // gold outline goes early on phones
      Object.assign(orn.style, { width: w + "px", height: h + "px", left: left + "px", top: top + "px",
        opacity: String(Math.max(0, 1 - fade)) });
      vid.style.transform = `scale(${1.32 - 0.32 * e}) translateY(${4 * (1 - e)}%)`;
    };
    measure(); render(); skyHero.resize();
    resizers.push(() => { skyGate.resize(); measure(); render(); skyHero.resize(); });

    const seatLines = $$(".hero .seat .clip > *");
    gsap.set(seatLines, { yPercent: 110 });
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: hero, start: "top top", end: "+=300%", pin: true, scrub: 0.8, anticipatePin: 1,
      onLeave: () => root.classList.add("past-hero"), onEnterBack: () => root.classList.remove("past-hero") } })
      .to(state, { p: 1, duration: 3.2, onUpdate: render }, 0)
      .to(word, { yPercent: 45, opacity: 0, scale: 1.12, duration: 1.5, ease: "power2.in" }, 0)
      .to($$(".hf"), { opacity: 0, duration: 0.7 }, 0)
      .to($(".hero .shade"), { opacity: 1, duration: 1 }, 2.4)
      .to(seatLines, { yPercent: 0, duration: 1, stagger: 0.14, ease: "power3.out", onStart: () => playRoar(0.45) }, 2.7)
      .to({}, { duration: 0.9 });

    /* ---------- scenes: the page background follows the section in view ---------- */
    $$("section[data-scene]").forEach((sec) => ScrollTrigger.create({
      trigger: sec, start: "top 55%", end: "bottom 55%",
      onToggle: (self) => { if (self.isActive) root.dataset.scene = sec.dataset.scene; },
    }));

    /* ---------- generic reveals ---------- */
    $$(".clip > *").filter((el) => !el.closest(".hero")).forEach((el) =>
      gsap.from(el, { yPercent: 112, duration: 1.3, ease: "power4.out", scrollTrigger: { trigger: el.parentElement, start: "top 90%" } }));
    $$("[data-rise]").forEach((el) =>
      gsap.from(el, { y: 48, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" } }));
    $$("[data-par]").forEach((el) =>
      gsap.fromTo(el, { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
    $$("[data-drift]").forEach((el) =>
      gsap.fromTo(el, { xPercent: 8 }, { xPercent: -30, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));

    /* ---------- marquees (content is rendered three times; speed follows scroll velocity) ---------- */
    $$("[data-mq]").forEach((row) => {
      const dir = Number(row.dataset.mq);
      let x = 0, visible = false;
      ScrollTrigger.create({ trigger: row, start: "top bottom", end: "bottom top", onToggle: (s) => { visible = s.isActive; } }); // no work while off-screen
      tick(() => {
        if (!visible) return;
        const third = row.scrollWidth / 3;
        x -= dir * (1.1 + Math.min(14, Math.abs(state.vel)) * 0.9);
        if (x <= -third) x += third;
        if (x > 0) x -= third;
        row.style.transform = `translate3d(${x}px,0,0)`;
      });
    });

    /* ---------- sound ---------- */
    const snd = $(".snd");
    const setSound = (on: boolean) => {
      state.sound = on; snd.classList.toggle("on", on); snd.setAttribute("aria-pressed", String(on));
      if (!on) roar.pause();
    };
    snd.addEventListener("click", () => setSound(!state.sound), { signal });
    function playRoar(vol: number) {
      if (!state.sound) return;
      roar.currentTime = 0; roar.volume = vol; roar.play().catch(() => {});
    }

    /* ---------- ghazal: hold for the second misra ---------- */
    const w1 = $$(".misra.a .w"), w2 = $$(".misra.b .w");
    const holdBtn = $(".hold"), box = $(".holdbox"), ring = $<SVGCircleElement>(".hold .prog"), after = $(".after"), wah = $(".wah");
    const hold = { v: 0 };
    let done = false, tw: gsap.core.Tween | undefined;
    ScrollTrigger.create({ trigger: $(".ghazal"), start: "top 40%", once: true, onEnter: () => {
      if (!room.src) { room.src = vid.currentSrc || vid.src; room.play().catch(() => {}); }
      gsap.to(w1, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9, stagger: 0.3, ease: "power3.out" });
      gsap.to(box, { opacity: 1, duration: 0.8, delay: w1.length * 0.3 + 0.3, onStart: () => box.classList.add("on") });
    } });
    const paint = () => {
      ring.style.strokeDashoffset = String(402 * (1 - hold.v));
      const n = Math.floor(hold.v * w2.length + 0.001);
      w2.forEach((w, i) => {
        const on = i < n;
        if (on === (w.dataset.on === "1")) return;
        w.dataset.on = on ? "1" : "";
        gsap.to(w, { opacity: on ? 1 : 0, y: on ? 0 : "0.45em", filter: on ? "blur(0px)" : "blur(10px)", duration: 0.5, ease: "power3.out" });
      });
      gsap.set(w1, { opacity: 1 - hold.v * 0.55 });
    };
    const land = () => {
      done = true; playRoar(1); gsap.set(w1, { opacity: 1 });
      gsap.timeline().to(room, { opacity: 0.85, duration: 0.5, ease: "power2.out" }).to(room, { opacity: 0.28, duration: 4, ease: "power2.inOut" }, "+=1.4");
      gsap.fromTo(wah, { opacity: 0, scale: 0.7 }, { opacity: 0.9, scale: 1, duration: 0.7, ease: "power3.out",
        onComplete: () => { gsap.to(wah, { opacity: 0, scale: 1.25, duration: 2.6, ease: "power2.in" }); } });
      gsap.to(box, { opacity: 0, duration: 0.4, onComplete: () => {
        box.classList.remove("on"); box.style.display = "none";
        after.style.display = "grid"; gsap.to(after, { opacity: 1, duration: 1, delay: 1 });
      } });
    };
    const press = (e?: Event) => {
      if (done) return;
      e?.preventDefault(); tw?.kill();
      tw = gsap.to(hold, { v: 1, duration: 3 * (1 - hold.v), ease: "none", onUpdate: paint, onComplete: land });
    };
    const release = () => {
      if (done) return;
      tw?.kill();
      tw = gsap.to(hold, { v: 0, duration: 0.6, ease: "power2.out", onUpdate: paint });
    };
    holdBtn.addEventListener("pointerdown", (e) => { holdBtn.setPointerCapture(e.pointerId); press(e); }, { signal });
    (["pointerup", "pointercancel", "lostpointercapture"] as const).forEach((ev) => holdBtn.addEventListener(ev, release, { signal }));
    holdBtn.addEventListener("contextmenu", (e) => e.preventDefault(), { signal });
    holdBtn.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) press(e); }, { signal });
    holdBtn.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") release(); }, { signal });
    $(".again").addEventListener("click", () => {
      done = false; hold.v = 0; paint(); gsap.to(room, { opacity: 0, duration: 0.8 });
      gsap.set(after, { opacity: 0, display: "none" });
      box.style.display = ""; box.classList.add("on"); gsap.to(box, { opacity: 1, duration: 0.5 });
    }, { signal });

    /* ---------- the years: the big year is a vertical wheel (newer above, older below) ---------- */
    const wheel = $(".year-big"), strip = $(".ystrip"), marks = $$(".ystrip span"), lineups = $$(".lineup");
    const navs = $$(".ynav") as HTMLButtonElement[];
    const PEEK = 0.35; // how much of the neighbouring years shows, in rows (keep in step with --peek in the css)
    const DRAG = 1.8; // pixels of finger travel per pixel of wheel travel: higher = less sensitive
    const D = { pos: years.length - 1, idx: -1 }; // pos is the fractional year index; the strip is drawn newest-first
    const row = () => marks[0].offsetHeight;
    const place = () => { strip.style.transform = `translate3d(0,${(PEEK - (years.length - 1 - D.pos)) * row()}px,0)`; };
    const parts = (l: HTMLElement) => l.querySelectorAll(".niche");
    const show = (i: number) => {
      if (i === D.idx) return;
      const prev = lineups[D.idx];
      D.idx = i;
      wheel.setAttribute("aria-valuenow", String(years[i]));
      marks.forEach((el, k) => el.classList.toggle("on", years.length - 1 - k === i));
      navs.forEach((b) => { const to = i + Number(b.dataset.step); b.disabled = to < 0 || to > years.length - 1; });
      const next = lineups[i];
      const fill = () => {
        if (D.idx !== i) return; // the wheel moved on meanwhile
        lineups.forEach((l) => { l.hidden = l !== next; });
        const r = next.firstElementChild as HTMLElement | null, lead = r?.querySelector<HTMLElement>(".lead");
        if (r && lead) r.scrollLeft = lead.offsetLeft - (r.clientWidth - lead.clientWidth) / 2; // phones: start on the headliner
        gsap.fromTo(parts(next), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.07, ease: "power3.out" });
      };
      if (prev && !prev.hidden) gsap.to(parts(prev), { y: -24, opacity: 0, duration: 0.25, stagger: 0.03, ease: "power2.in", onComplete: fill });
      else fill();
    };
    const clamp = (i: number) => Math.max(0, Math.min(years.length - 1, i));
    const snap = (i: number) => {
      i = clamp(i);
      gsap.to(D, { pos: i, duration: 0.6, ease: "power3.out", onUpdate: place });
      show(i);
    };
    let drag: { y: number; pos: number; moved: boolean } | null = null;
    wheel.addEventListener("pointerdown", (e) => { drag = { y: e.clientY, pos: D.pos, moved: false }; wheel.setPointerCapture(e.pointerId); gsap.killTweensOf(D); }, { signal });
    wheel.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dy = e.clientY - drag.y;
      if (Math.abs(dy) > 4) drag.moved = true;
      D.pos = Math.max(-0.35, Math.min(years.length - 0.65, drag.pos + dy / (row() * DRAG))); // dragging down pulls the newer year in
      place();
      show(clamp(Math.round(D.pos)));
    }, { signal });
    const up = (e: PointerEvent) => {
      if (!drag) return;
      const d = drag; drag = null;
      if (d.moved) return snap(Math.round(D.pos + Math.sign(D.pos - d.pos) * 0.1)); // steps once the drag is ~40% of the way
      const r = wheel.getBoundingClientRect(); // a tap on a peeking year jumps to it
      snap(Math.round(D.pos - (e.clientY - r.top - r.height / 2) / row()));
    };
    wheel.addEventListener("pointerup", up, { signal });
    wheel.addEventListener("pointercancel", up, { signal });
    wheel.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp") { e.preventDefault(); snap(D.idx + 1); }
      if (e.key === "ArrowDown") { e.preventDefault(); snap(D.idx - 1); }
    }, { signal });
    // a wheel over the year steps it once enough scroll has built up (trackpads send many tiny events);
    // past either end the page scrolls on as usual
    let wheelAt = 0, acc = 0;
    wheel.addEventListener("wheel", (e) => {
      const to = D.idx + (e.deltaY < 0 ? 1 : -1);
      if (to < 0 || to > years.length - 1) return;
      e.preventDefault();
      const now = performance.now();
      if (now - wheelAt < 650) return; // let one step finish before the next
      acc += e.deltaY;
      if (Math.abs(acc) < 90) return;
      acc = 0; wheelAt = now; snap(to);
    }, { passive: false, signal });
    navs.forEach((b) => b.addEventListener("click", () => snap(D.idx + Number(b.dataset.step)), { signal }));
    resizers.push(place);
    place();
    show(years.length - 1);

    /* ---------- gate ---------- */
    const bar = $(".gate .bar i"), go = $(".gate .go");
    gsap.from($(".gate .sky"), { opacity: 0, duration: 2.2, ease: "power2.out" });
    gsap.from($(".gate .wm"), { opacity: 0, y: 20, duration: 1.2, ease: "power3.out" });
    gsap.to(bar, { scaleX: 0.9, duration: 3, ease: "power2.out" });
    const videoReady = new Promise<void>((r) => (vid.readyState >= 3 ? r() : vid.addEventListener("canplay", () => r(), { once: true, signal })));
    Promise.race([Promise.all([document.fonts.ready, videoReady]), new Promise((r) => setTimeout(r, 8000))]).then(() => {
      if (disposed) return;
      measure(); render();
      gsap.to(bar, { scaleX: 1, duration: 0.3, onComplete: () => {
        bar.parentElement!.style.display = "none"; go.style.display = "grid";
        gsap.from(go.children, { opacity: 0, y: 12, duration: 0.7, stagger: 0.12 });
      } });
    });
    let entered = false; // both gate buttons call this; a second tap mid-animation must not start another entrance
    const enter = (withSound: boolean) => {
      if (entered) return;
      entered = true;
      setSound(withSound);
      vid.play().catch(() => {});
      if (withSound) { roar.volume = 0; roar.play().then(() => { roar.pause(); roar.currentTime = 0; }).catch(() => {}); } // unlock audio on iOS
      gsap.timeline()
        .to(gate, { yPercent: -100, duration: 1.2, ease: "power4.inOut" })
        .from([photo, orn], { opacity: 0, duration: 1.4, clearProps: "opacity", onComplete: render }, "-=.5")
        .from(word, { yPercent: 30, opacity: 0, duration: 1.4, ease: "power4.out" }, "<.1")
        .from($$(".hf"), { opacity: 0, y: 14, duration: 1, stagger: 0.08, clearProps: "transform" }, "-=1") // hand transforms back to CSS (the cue is rotated)
        .add(() => { lenis.start(); ScrollTrigger.refresh(); skyGate.setActive(false); gate.style.display = "none"; }, "-=.6");
    };
    $(".gate .enter").addEventListener("click", () => enter(true), { signal });
    $(".gate .quiet").addEventListener("click", () => enter(false), { signal });
  }, root);

  return () => {
    disposed = true;
    listeners.abort();
    tickers.forEach((f) => gsap.ticker.remove(f));
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
    ctx.revert();
    [vid, room, roar].forEach((m) => m.pause());
    gate.style.display = ""; // so a re-run (hot reload, remount) starts at the gate again instead of a frozen page
  };
}
