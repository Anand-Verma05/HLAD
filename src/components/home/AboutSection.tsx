"use client";

import { motion } from "motion/react";
import { BookOpen } from "lucide-react";
import { BreathingOrb } from "@/src/components/background-effects/BreathingOrb";
import { ImageWithFallback } from "@/src/components/shared/ImageWithFallback";
import { Reveal } from "@/src/components/shared/Reveal";
import { SectionHeader } from "@/src/components/shared/SectionHeader";
import { CountUp } from "@/src/components/text-effects/CountUp";
import { clubStats, whatWeProvide } from "@/src/data/about";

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

      <div className="container mx-auto max-w-7xl relative z-30">
        <SectionHeader
          icon={BookOpen}
          title="About HLAD"
          accent="HLAD"
          description="Where tradition meets contemporary expression"
        />

        {/* Two Column Layout */}
        <div className="grid md:grid-cols-2 gap-12 items-start">
          {/* Left Column */}
          <Reveal x={-30} y={0} className="space-y-6">
            <div className="relative">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1720701574961-320111f1181c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoaW5kaSUyMGNhbGxpZ3JhcGh5JTIwbWFudXNjcmlwdCUyMGFuY2llbnR8ZW58MXx8fHwxNzcyMDI0MDcwfDA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Ancient Hindi manuscripts"
                className="w-full h-80 object-cover rounded-lg shadow-lg"
              />
              <div className="absolute -bottom-4 -right-2 sm:-right-4 bg-primary p-4 rounded-lg shadow-xl">
                <p lang="hi" className="text-white text-2xl font-hindi-serif">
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
          </Reveal>

          {/* Right Column */}
          <Reveal x={30} y={0} className="space-y-6">
            <div className="bg-card p-8 rounded-lg shadow-lg border border-primary/20">
              <div className="pb-4 border-primary/10">
                <h3 className="text-2xl font-display text-foreground">What We Offer</h3>
                <p lang="hi" className="text-base font-hindi text-saffron mt-0.5">हमारी सेवाएँ</p>
              </div>

              <div className="space-y-6">
                {
                  whatWeProvide.map(({ icon: Icon, title, hindi, desc, accent }, i) => (
                    <Reveal key={title} x={16} y={0} delay={0.08 * i} duration={0.45} className="group flex gap-4">
                      <div
                        className={`flex-shrink-0 w-11 h-11 bg-gradient-to-br ${accent} rounded-lg flex items-center justify-center border border-primary/10 group-hover:scale-105 transition-transform duration-200`}
                      >
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-baseline gap-2">
                          <h4 className="text-lg font-display text-foreground">{title}</h4>
                          <span lang="hi" className="text-xs font-hindi text-saffron/70 hidden sm:inline">{hindi}</span>
                        </div>
                        <p className="text-base text-muted-foreground font-body mt-0.5 leading-relaxed">{desc}</p>
                      </div>
                    </Reveal>
                  ))}
              </div>
            </div>

            {/* Animated stats bar */}
            <div className="bg-secondary text-secondary-foreground rounded-2xl shadow-lg overflow-hidden">
              <div className="grid grid-cols-3 divide-x divide-white/10">
                {clubStats.map(({ value, suffix, label, hindiLabel }, i) => (
                  <Reveal
                    key={label}
                    y={16}
                    delay={0.1 * i}
                    duration={0.5}
                    className="flex flex-col items-center py-7 px-4 text-center group"
                  >
                    <div className="text-3xl md:text-4xl font-display text-saffron mb-0.5">
                      <CountUp to={value} suffix={suffix} />
                    </div>
                    <div className="text-sm font-body text-secondary-foreground/80">{label}</div>
                    <div lang="hi" className="text-xs font-hindi text-secondary-foreground/50 mt-0.5">{hindiLabel}</div>
                  </Reveal>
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
          </Reveal>
        </div>
      </div>
    </section>
  );
}
