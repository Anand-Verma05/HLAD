"use client";

import { motion } from "motion/react";
import { BookOpen, Users, Sparkles, Heart } from "lucide-react";
import { ImageWithFallback } from "./shared/ImageWithFallback";

export function AboutSection() {
  return (
    <section id="about" className="py-24 px-6 md:px-12 bg-background relative overflow-hidden">
      {/* Decorative corner ornaments */}
      <div className="absolute top-0 left-0 w-32 h-32 border-t-2 border-l-2 border-primary/20"></div>
      <div className="absolute bottom-0 right-0 w-32 h-32 border-b-2 border-r-2 border-primary/20"></div>
      
      <div className="container mx-auto max-w-7xl">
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
          <h2 className="text-4xl md:text-5xl font-display text-foreground mb-4">
            About HLAD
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
                  5+ Years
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
              <h3 className="text-2xl font-display text-foreground mb-6">
                What We Offer
              </h3>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-lg font-display text-foreground mb-2">
                      Literary Workshops
                    </h4>
                    <p className="text-muted-foreground font-body">
                      Master the art of Hindi poetry and prose with expert guidance
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-lg font-display text-foreground mb-2">
                      Community Events
                    </h4>
                    <p className="text-muted-foreground font-body">
                      Connect with fellow literature enthusiasts at our regular meetups
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-lg font-display text-foreground mb-2">
                      Poetry Slams
                    </h4>
                    <p className="text-muted-foreground font-body">
                      Showcase your talent in our vibrant open-mic sessions
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Heart className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-lg font-display text-foreground mb-2">
                      Cultural Preservation
                    </h4>
                    <p className="text-muted-foreground font-body">
                      Archiving and celebrating the timeless works of Hindi masters
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-secondary text-secondary-foreground p-8 rounded-lg shadow-lg">
              <div className="grid grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-3xl md:text-4xl mb-2 font-display">
                    500+
                  </div>
                  <div className="text-sm text-secondary-foreground/80">Members</div>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl mb-2 font-display">
                    100+
                  </div>
                  <div className="text-sm text-secondary-foreground/80">Events</div>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl mb-2 font-display">
                    50+
                  </div>
                  <div className="text-sm text-secondary-foreground/80">Publications</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}