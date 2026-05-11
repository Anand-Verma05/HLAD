"use client";

import { motion } from "motion/react";
import { Feather, BookOpen } from "lucide-react";

export function HeroSection() {
  return (
    <section id="hero" className="relative min-h-screen bg-muted flex items-center justify-center overflow-hidden">
      {/* Handmade paper texture background */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZmlsdGVyIGlkPSJub2lzZSI+PGZlVHVyYnVsZW5jZSB0eXBlPSJmcmFjdGFsTm9pc2UiIGJhc2VGcmVxdWVuY3k9IjAuOCIgbnVtT2N0YXZlcz0iNCIgc3RpdGNoVGlsZXM9InN0aXRjaCIvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNub2lzZSkiIG9wYWNpdHk9IjAuMDMiLz48L3N2Zz4=')] opacity-50"></div>
      
      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-32 h-32 border-2 border-primary opacity-10 rounded-full"></div>
      <div className="absolute bottom-20 right-10 w-40 h-40 border-2 border-primary opacity-10 rounded-full"></div>
      
      <div className="container mx-auto px-6 md:px-12 relative z-10">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left: Text Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            {/* Logo/Badge */}
            <div className="inline-flex items-center gap-2 bg-card/60 backdrop-blur-sm px-4 py-2 rounded-full border border-primary/30">
              <BookOpen className="w-5 h-5 text-primary" />
              <span className="text-sm tracking-wider font-display text-foreground">SINCE 2020</span>
            </div>

            {/* Hindi Headline */}
            <h1 className="text-5xl md:text-7xl font-hindi-serif tracking-tight leading-tight">
              <span className="text-foreground">हलाद</span>
              <br />
              <span className="text-primary">HLAD</span>
            </h1>

            {/* English Subtitle */}
            <h2 className="text-2xl md:text-3xl font-display text-foreground/90">
              Hindi Literature & Arts Division
            </h2>

            {/* Poetic Quote */}
            <div className="bg-card/80 backdrop-blur-sm p-6 rounded-lg border-l-4 border-primary shadow-sm">
              <p className="text-xl md:text-2xl font-hindi-devanagari text-foreground leading-relaxed mb-2">
                निज भाषा उन्नति अहै, सब उन्नति को मूल।
              </p>
              <p className="text-sm font-display text-muted-foreground italic">
                "Progress of one's own language is the root of all progress."
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 pt-4">
              <button className="bg-primary hover:bg-saffron-dark text-white px-8 py-4 rounded-lg font-display transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2">
                Join the Club
                <Feather className="w-5 h-5" />
              </button>
              <button className="bg-card hover:bg-secondary hover:text-white text-foreground px-8 py-4 rounded-lg border-2 border-secondary font-display transition-all duration-300">
                Explore Events
              </button>
            </div>
          </motion.div>

          {/* Right: 3D Illustration Area */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative w-full aspect-square">
              {/* Main illustration container with 3D effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-saffron-dark/10 rounded-full blur-3xl"></div>
              
              <div className="relative w-full h-full flex items-center justify-center">
                {/* Stylized fountain pen illustration */}
                <div className="relative w-64 h-64 md:w-80 md:h-80">
                  <motion.div
                    animate={{ 
                      rotateZ: [0, 5, 0, -5, 0],
                      y: [0, -10, 0, 10, 0]
                    }}
                    transition={{ 
                      duration: 6,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="absolute inset-0"
                  >
                    <Feather className="w-full h-full text-primary drop-shadow-2xl" strokeWidth={1} />
                  </motion.div>
                  
                  {/* Decorative manuscript pages */}
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="w-48 h-48 border-2 border-foreground/10 rounded-lg transform rotate-12"></div>
                  </motion.div>
                  
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="w-40 h-40 border-2 border-primary/20 rounded-lg transform -rotate-12"></div>
                  </motion.div>
                </div>
              </div>

              {/* Decorative script elements */}
              <div className="absolute -top-4 -right-4 bg-card px-4 py-2 rounded-lg shadow-lg border border-primary/30">
                <span className="text-2xl font-hindi-devanagari text-primary">
                  साहित्य
                </span>
              </div>
              <div className="absolute -bottom-4 -left-4 bg-card px-4 py-2 rounded-lg shadow-lg border border-primary/30">
                <span className="text-2xl font-hindi-devanagari text-primary">
                  कविता
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
      >
        <div className="w-6 h-10 border-2 border-foreground/30 rounded-full flex justify-center pt-2">
          <div className="w-1 h-3 bg-primary rounded-full"></div>
        </div>
      </motion.div>
    </section>
  );
}