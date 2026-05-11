"use client";

import { motion } from "motion/react";
import { Calendar, MapPin, Clock, ArrowRight } from "lucide-react";
import { useRef } from "react";
import { ImageWithFallback } from "./shared/ImageWithFallback";

const events = [
  {
    id: 1,
    title: "Kavya Sandhya - Poetry Evening",
    titleHindi: "काव्य संध्या",
    date: "March 15, 2026",
    time: "6:00 PM - 9:00 PM",
    location: "Main Auditorium",
    description: "An evening dedicated to classical and contemporary Hindi poetry with performances by renowned poets.",
    image: "https://images.unsplash.com/photo-1647589927187-4c589aba3dca?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwb2V0cnklMjBzbGFtJTIwcmVhZGluZyUyMHBlcmZvcm1hbmNlfGVufDF8fHx8MTc3MjAyNDA3MXww&ixlib=rb-4.1.0&q=80&w=1080",
    category: "Poetry Slam"
  },
  {
    id: 2,
    title: "Pustak Charcha - Book Club",
    titleHindi: "पुस्तक चर्चा",
    date: "March 22, 2026",
    time: "4:00 PM - 6:00 PM",
    location: "Library Hall",
    description: "Deep dive into Premchand's timeless classics and their relevance in modern times.",
    image: "https://images.unsplash.com/photo-1750008560756-3db14e234e04?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjBib29rJTIwcmVhZGluZyUyMGV2ZW50fGVufDF8fHx8MTc3MjAyNDA3MXww&ixlib=rb-4.1.0&q=80&w=1080",
    category: "Book Reading"
  },
  {
    id: 3,
    title: "Sahityik Sammelan - Literary Festival",
    titleHindi: "साहित्यिक सम्मेलन",
    date: "April 5, 2026",
    time: "10:00 AM - 5:00 PM",
    location: "Cultural Center",
    description: "Annual literature festival featuring panel discussions, workshops, and book launches.",
    image: "https://images.unsplash.com/photo-1757143090778-311db757078d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsaXRlcmFyeSUyMGZlc3RpdmFsJTIwYXVkaWVuY2V8ZW58MXx8fHwxNzcyMDI0MDcxfDA&ixlib=rb-4.1.0&q=80&w=1080",
    category: "Festival"
  },
  {
    id: 4,
    title: "Kalam se Dil Tak - Open Mic",
    titleHindi: "कलम से दिल तक",
    date: "March 29, 2026",
    time: "7:00 PM - 10:00 PM",
    location: "Cafe Adab",
    description: "Share your original poetry, stories, and creative works in an intimate setting.",
    image: "https://images.unsplash.com/photo-1649954049118-1c213fcdeadc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aW50YWdlJTIwZm91bnRhaW4lMjBwZW4lMjB3cml0aW5nfGVufDF8fHx8MTc3MjAyNDA3MXww&ixlib=rb-4.1.0&q=80&w=1080",
    category: "Open Mic"
  }
];

export function EventsSection() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 400;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section id="events" className="py-24 px-6 md:px-12 bg-[#F5EFE0] relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%232F2F2F' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }}></div>
      </div>

      <div className="container mx-auto max-w-7xl relative z-10">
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
              <Calendar className="w-6 h-6" />
              <div className="w-8 h-px bg-[#FF9933]"></div>
            </div>
          </div>
          <h2 
            className="text-4xl md:text-5xl text-[#2F2F2F] mb-4"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Recent Updates & Events
          </h2>
          <p 
            className="text-lg text-[#6B6B6B] max-w-2xl mx-auto"
            style={{ fontFamily: "'Lora', serif" }}
          >
            Join us in celebrating the art of Hindi literature
          </p>
        </motion.div>

        {/* Horizontal Scrolling Cards */}
        <div className="relative">
          {/* Scroll buttons */}
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white p-3 rounded-full shadow-lg backdrop-blur-sm transition-all duration-300 -translate-x-1/2 hidden md:block"
            aria-label="Scroll left"
          >
            <ArrowRight className="w-6 h-6 text-[#2F2F2F] rotate-180" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white p-3 rounded-full shadow-lg backdrop-blur-sm transition-all duration-300 translate-x-1/2 hidden md:block"
            aria-label="Scroll right"
          >
            <ArrowRight className="w-6 h-6 text-[#2F2F2F]" />
          </button>

          <div
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {events.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="flex-shrink-0 w-[350px] md:w-[400px] snap-start group"
              >
                <div className="bg-white rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 h-full">
                  {/* Image */}
                  <div className="relative h-64 overflow-hidden">
                    <ImageWithFallback
                      src={event.image}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute top-4 right-4 bg-[#FF9933] text-white px-3 py-1 rounded-full text-sm">
                      {event.category}
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6">
                      <h3 
                        className="text-white text-2xl mb-1"
                        style={{ fontFamily: "'Tiro Devanagari Hindi', serif" }}
                      >
                        {event.titleHindi}
                      </h3>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3 
                      className="text-xl text-[#2F2F2F] mb-4"
                      style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                      {event.title}
                    </h3>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-[#6B6B6B] text-sm">
                        <Calendar className="w-4 h-4 text-[#FF9933]" />
                        <span style={{ fontFamily: "'Lora', serif" }}>{event.date}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[#6B6B6B] text-sm">
                        <Clock className="w-4 h-4 text-[#FF9933]" />
                        <span style={{ fontFamily: "'Lora', serif" }}>{event.time}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[#6B6B6B] text-sm">
                        <MapPin className="w-4 h-4 text-[#FF9933]" />
                        <span style={{ fontFamily: "'Lora', serif" }}>{event.location}</span>
                      </div>
                    </div>

                    <p 
                      className="text-[#6B6B6B] text-sm mb-4 line-clamp-3"
                      style={{ fontFamily: "'Lora', serif" }}
                    >
                      {event.description}
                    </p>

                    <button className="w-full bg-[#F5EFE0] hover:bg-[#FF9933] hover:text-white text-[#2F2F2F] py-3 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group/btn">
                      <span style={{ fontFamily: "'Playfair Display', serif" }}>Learn More</span>
                      <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
}