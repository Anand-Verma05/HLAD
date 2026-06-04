
"use client";

import { motion, useInView, useMotionValue, useSpring, useTransform } from "motion/react";
import { BookOpen, Users, Sparkles, Heart, Quote, Feather } from "lucide-react";
import { useRef, useEffect } from "react";
import { ImageWithFallback } from "./shared/ImageWithFallback";
import ScrollReveal from "./ScrollReveal";


/* ─── Animated counter ─────────────────────────────────────────── */
function AnimatedNumber({ target, suffix = "" }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const raw = useMotionValue(0);
  const smooth = useSpring(raw, { stiffness: 60, damping: 18 });
  const display = useTransform(smooth, (v) => `${Math.round(v)}${suffix}`);

  useEffect(() => {
    if (inView) raw.set(target);
  }, [inView, target, raw]);

  return <motion.span ref={ref}>{display}</motion.span>;
}

/* ─── Ink-brush SVG decoration ──────────────────────────────────── */
function InkStroke({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 24" className={className} aria-hidden fill="none">
      <path
        d="M4 12 C40 4, 100 20, 130 12 S210 2, 256 12"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.35"
        pathLength="1"
      />
    </svg>
  );
}

/* ─── Animated ink-wash orb – breathes in/out slowly ────────────── */
function BreathingOrb({
  className,
  color,
  duration = 7,
  delay = 0,
}: {
  className: string;
  color: string;
  duration?: number;
  delay?: number;
}) {
  return (
    <motion.div
      className={`pointer-events-none absolute rounded-full blur-[90px] ${className}`}
      style={{ background: color }}
      animate={{
        scale: [1, 1.22, 0.92, 1.18, 1],
        opacity: [0.55, 0.85, 0.45, 0.78, 0.55],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: "easeInOut",
        times: [0, 0.3, 0.55, 0.78, 1],
      }}
    />
  );
}

/* ─── Quote card ────────────────────────────────────────────────── */
const quotes = [
  { text: "साहित्य समाज का दर्पण है।", attr: "— प्रेमचंद" },
  { text: "कविता वो है जो दिल से निकले।", attr: "— मिर्ज़ा ग़ालिब" },
];

const what_we_provide = [
  {
    icon: BookOpen,
    title: "Literary Workshops",
    hindi: "साहित्यिक कार्यशालाएँ",
    desc: "Master the art of Hindi poetry and prose with expert guidance.",
    accent: "from-amber-500/10 to-saffron/5",
  },
  {
    icon: Users,
    title: "Community Events",
    hindi: "सामुदायिक कार्यक्रम",
    desc: "Connect with fellow literature enthusiasts at our regular meetups.",
    accent: "from-primary/10 to-primary/5",
  },
  {
    icon: Sparkles,
    title: "Poetry Slams",
    hindi: "काव्य प्रतियोगिताएँ",
    desc: "Showcase your talent in our vibrant open-mic sessions.",
    accent: "from-saffron/10 to-amber-400/5",
  },
  {
    icon: Heart,
    title: "Cultural Preservation",
    hindi: "सांस्कृतिक संरक्षण",
    desc: "Archiving and celebrating the timeless works of Hindi masters.",
    accent: "from-rose-400/10 to-primary/5",
  },
]
/* ─── Main Component ────────────────────────────────────────────── */
export function AboutSection() {
  return (
    <section id="about" className="py-24 px-6 md:px-12 bg-background relative overflow-hidden">
      {/* ── Animated corner atmosphere – breathing ink-wash orbs ── */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
        {/* Primary saffron bloom – top-right, slow breath */}
        <BreathingOrb
          className="h-[500px] w-[500px] -right-32 -top-32"
          color="rgba(255,153,51,0.20)"
          duration={8}
          delay={0}
        />
        {/* Secondary amber – bottom-left, offset phase */}
        <BreathingOrb
          className="h-[380px] w-[380px] -left-24 -bottom-24"
          color="rgba(196,95,24,0.20)"
          duration={9}
          delay={2.5}
        />

        {/* Faint ruled-paper lines */}
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="absolute left-0 right-0 border-b border-primary/[0.07]"
            style={{ top: `${80 + i * 96}px` }}
          />
        ))}

        {/* Corner ornaments */}
        <div className="absolute bottom-0 left-0 w-28 h-28 border-b-2 border-l-2 border-primary/20 rounded-bl-3xl" />
        <div className="absolute top-0 right-0 w-28 h-28 border-t-2 border-r-2 border-primary/20 rounded-tr-3xl" />

        {/* Scattered Devanagari glyphs */}
        {/* {["क", "ख", "ग", "घ", "ङ"].map((glyph, i) => (
          <span
            key={glyph}
            className="absolute font-hindi text-6xl text-primary/[0.20] select-none"
            style={{
              top: `${10 + i * 18}%`,
              left: `${5 + i * 18}%`,
              transform: `rotate(${-15 + i * 8}deg)`,
            }}
          >
            {glyph}
          </span>
        ))} */}
      </div>

      <div className="container mx-auto max-w-7xl z-30">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-block mb-4">
            <div className="flex items-center gap-2 text-primary">
              <div className="w-8 h-px bg-primary"></div>
              <BookOpen className="w-6 h-6" />
              <div className="w-8 h-px bg-primary"></div>
            </div>
          </div>
          <h2 className="text-5xl md:text-6xl font-display text-foreground mb-3 tracking-tight">
            About <span className="text-primary italic">HLAD</span>
          </h2>
          <p className="text-lg font-body text-muted-foreground max-w-2xl mx-auto">
            Where tradition meets contemporary expression
          </p>
        </motion.div>

        {/* Two Column Layout */}
        <div className="grid md:grid-cols-2 gap-12 items-start">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="relative">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1720701574961-320111f1181c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoaW5kaSUyMGNhbGxpZ3JhcGh5JTIwbWFudXNjcmlwdCUyMGFuY2llbnR8ZW58MXx8fHwxNzcyMDI0MDcwfDA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Ancient Hindi manuscripts"
                className="w-full h-80 object-cover rounded-lg shadow-lg"
              />
              <div className="absolute -bottom-4 -right-4 bg-primary p-4 rounded-lg shadow-xl">
                <p className="text-white text-2xl font-hindi-serif">
                  संस्कृति
                </p>
              </div>
            </div>

            <div className="bg-muted p-8 rounded-lg border-l-4 border-primary">
              <h3 className="text-2xl font-display text-foreground mb-4">
                Our Heritage
              </h3>
              <p className="text-foreground/80 font-body leading-relaxed mb-4">
                Founded in 2020, HLAD has been a beacon for Hindi literature enthusiasts. We celebrate the rich tapestry of Hindi literary tradition while embracing contemporary voices and experimental forms.
              </p>
              <p className="text-foreground/80 font-body leading-relaxed">
                Our mission is to preserve, promote, and evolve the beautiful Hindi language through poetry, prose, and passionate discourse.
              </p>
            </div>
          </motion.div>

          {/* Right Column */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="bg-card p-8 rounded-lg shadow-lg border border-primary/20">
              <div className="pb-4 border-primary/10">
                <h3 className="text-2xl font-display text-foreground">What We Offer</h3>
                <p className="text-base font-hindi text-saffron mt-0.5">हमारी सेवाएँ</p>
              </div>

              <div className="space-y-6">
                {
                  what_we_provide.map(({ icon: Icon, title, hindi, desc, accent }, i) => (
                    <motion.div
                      key={title}
                      className="group flex gap-4 "
                      initial={{ opacity: 0, x: 16 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.08 * i, duration: 0.45 }}
                    >
                      <div
                        className={`flex-shrink-0 w-11 h-11 bg-gradient-to-br ${accent} rounded-lg flex items-center justify-center border border-primary/10 group-hover:scale-105 transition-transform duration-200`}
                      >
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-baseline gap-2">
                          <h4 className="text-lg font-display text-foreground">{title}</h4>
                          <span className="text-xs font-hindi text-saffron/70 hidden sm:inline">{hindi}</span>
                        </div>
                        <p className="text-base text-muted-foreground font-body mt-0.5 leading-relaxed">{desc}</p>
                      </div>
                    </motion.div>
                  ))}
              </div>
            </div>

            {/* Animated stats bar */}
            <div className="bg-secondary text-secondary-foreground rounded-2xl shadow-lg overflow-hidden">
              <div className="grid grid-cols-3 divide-x divide-white/10">
                {[
                  { value: 500, suffix: "+", label: "Members", hindiLabel: "सदस्य" },
                  { value: 100, suffix: "+", label: "Events", hindiLabel: "कार्यक्रम" },
                  { value: 50, suffix: "+", label: "Publications", hindiLabel: "प्रकाशन" },
                ].map(({ value, suffix, label, hindiLabel }, i) => (
                  <motion.div
                    key={label}
                    className="flex flex-col items-center py-7 px-4 text-center group"
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 * i, duration: 0.5 }}
                  >
                    <div className="text-3xl md:text-4xl font-display text-saffron mb-0.5">
                      <AnimatedNumber target={value} suffix={suffix} />
                    </div>
                    <div className="text-sm font-body text-secondary-foreground/80">{label}</div>
                    <div className="text-xs font-hindi text-secondary-foreground/50 mt-0.5">{hindiLabel}</div>
                  </motion.div>
                ))}
              </div>

              {/* Progress-bar accent */}
              <motion.div
                className="h-0.5 bg-gradient-to-r from-saffron/0 via-saffron/60 to-saffron/0"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: "easeOut" }}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
