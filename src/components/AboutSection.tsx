"use client";

import { motion } from "motion/react";
import { BookOpen, Users, Sparkles, Heart } from "lucide-react";
import { ImageWithFallback } from "./shared/ImageWithFallback";

export function AboutSection() {
  return (
    <section id="about" className="py-24 px-6 md:px-12 bg-white relative overflow-hidden">
      {/* Decorative corner ornaments */}
      <div className="absolute top-0 left-0 w-32 h-32 border-t-2 border-l-2 border-[#FF9933]/20"></div>
      <div className="absolute bottom-0 right-0 w-32 h-32 border-b-2 border-r-2 border-[#FF9933]/20"></div>
      
      <div className="container mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-block mb-4">
            <div className="flex items-center gap-2 text-[#FF9933]">
              <div className="w-8 h-px bg-[#FF9933]"></div>
              <BookOpen className="w-6 h-6" />
              <div className="w-8 h-px bg-[#FF9933]"></div>
            </div>
          </div>
          <h2 
            className="text-4xl md:text-5xl text-[#2F2F2F] mb-4"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            About HLAD
          </h2>
          <p 
            className="text-lg text-[#6B6B6B] max-w-2xl mx-auto"
            style={{ fontFamily: "'Lora', serif" }}
          >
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
              <div className="absolute -bottom-4 -right-4 bg-[#FF9933] p-4 rounded-lg shadow-xl">
                <p className="text-white text-2xl" style={{ fontFamily: "'Rozha One', serif" }}>
                  5+ Years
                </p>
              </div>
            </div>

            <div className="bg-[#F5EFE0] p-8 rounded-lg border-l-4 border-[#FF9933]">
              <h3 
                className="text-2xl text-[#2F2F2F] mb-4"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Our Heritage
              </h3>
              <p 
                className="text-[#2F2F2F]/80 leading-relaxed mb-4"
                style={{ fontFamily: "'Lora', serif" }}
              >
                Founded in 2020, HLAD has been a beacon for Hindi literature enthusiasts. We celebrate the rich tapestry of Hindi literary tradition while embracing contemporary voices and experimental forms.
              </p>
              <p 
                className="text-[#2F2F2F]/80 leading-relaxed"
                style={{ fontFamily: "'Lora', serif" }}
              >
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
            <div className="bg-white p-8 rounded-lg shadow-lg border border-[#FF9933]/20">
              <h3 
                className="text-2xl text-[#2F2F2F] mb-6"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                What We Offer
              </h3>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-[#FF9933]/10 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-[#FF9933]" />
                  </div>
                  <div>
                    <h4 
                      className="text-lg text-[#2F2F2F] mb-2"
                      style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                      Literary Workshops
                    </h4>
                    <p 
                      className="text-[#6B6B6B]"
                      style={{ fontFamily: "'Lora', serif" }}
                    >
                      Master the art of Hindi poetry and prose with expert guidance
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-[#FF9933]/10 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-[#FF9933]" />
                  </div>
                  <div>
                    <h4 
                      className="text-lg text-[#2F2F2F] mb-2"
                      style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                      Community Events
                    </h4>
                    <p 
                      className="text-[#6B6B6B]"
                      style={{ fontFamily: "'Lora', serif" }}
                    >
                      Connect with fellow literature enthusiasts at our regular meetups
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-[#FF9933]/10 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-[#FF9933]" />
                  </div>
                  <div>
                    <h4 
                      className="text-lg text-[#2F2F2F] mb-2"
                      style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                      Poetry Slams
                    </h4>
                    <p 
                      className="text-[#6B6B6B]"
                      style={{ fontFamily: "'Lora', serif" }}
                    >
                      Showcase your talent in our vibrant open-mic sessions
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-[#FF9933]/10 rounded-lg flex items-center justify-center">
                    <Heart className="w-6 h-6 text-[#FF9933]" />
                  </div>
                  <div>
                    <h4 
                      className="text-lg text-[#2F2F2F] mb-2"
                      style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                      Cultural Preservation
                    </h4>
                    <p 
                      className="text-[#6B6B6B]"
                      style={{ fontFamily: "'Lora', serif" }}
                    >
                      Archiving and celebrating the timeless works of Hindi masters
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#2F2F2F] text-white p-8 rounded-lg shadow-lg">
              <div className="grid grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-3xl md:text-4xl mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                    500+
                  </div>
                  <div className="text-sm text-white/80">Members</div>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                    100+
                  </div>
                  <div className="text-sm text-white/80">Events</div>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                    50+
                  </div>
                  <div className="text-sm text-white/80">Publications</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}