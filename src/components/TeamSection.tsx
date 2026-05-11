"use client";

import { motion } from "motion/react";
import { Users, MessageCircleMore, BriefcaseBusiness, Mail } from "lucide-react";
import { ImageWithFallback } from "./shared/ImageWithFallback";

const team = [
  {
    id: 1,
    name: "Priya Sharma",
    nameHindi: "प्रिया शर्मा",
    role: "Founder & President",
    roleHindi: "संस्थापक एवं अध्यक्ष",
    image: "https://images.unsplash.com/photo-1583590019912-19cdc55ec80e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjB3b21hbiUyMHByb2Zlc3Npb25hbCUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MTkwOTA5MXww&ixlib=rb-4.1.0&q=80&w=1080",
    bio: "Award-winning Hindi poet with 15+ years of literary experience",
    social: {
      twitter: "#",
      linkedin: "#",
      email: "priya@hlad.org"
    }
  },
  {
    id: 2,
    name: "Vikram Patel",
    nameHindi: "विक्रम पटेल",
    role: "Literary Director",
    roleHindi: "साहित्यिक निदेशक",
    image: "https://images.unsplash.com/photo-1649433658557-54cf58577c68?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjBtYW4lMjBwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NzE5MjU0NjF8MA&ixlib=rb-4.1.0&q=80&w=1080",
    bio: "Published author and creative writing mentor",
    social: {
      twitter: "#",
      linkedin: "#",
      email: "vikram@hlad.org"
    }
  },
  {
    id: 3,
    name: "Ananya Desai",
    nameHindi: "अनन्या देसाई",
    role: "Events Coordinator",
    roleHindi: "कार्यक्रम समन्वयक",
    image: "https://images.unsplash.com/photo-1761125050322-bbfc155571bd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMGluZGlhbiUyMHByb2Zlc3Npb25hbCUyMHdvbWFufGVufDF8fHx8MTc3MjAxODM2MHww&ixlib=rb-4.1.0&q=80&w=1080",
    bio: "Cultural enthusiast specializing in literary event management",
    social: {
      twitter: "#",
      linkedin: "#",
      email: "ananya@hlad.org"
    }
  },
  {
    id: 4,
    name: "Rohan Kumar",
    nameHindi: "रोहन कुमार",
    role: "Community Manager",
    roleHindi: "समुदाय प्रबंधक",
    image: "https://images.unsplash.com/photo-1648577736141-58d4c7dcb66d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMGluZGlhbiUyMHByb2Zlc3Npb25hbCUyMG1hbnxlbnwxfHx8fDE3NzIwMjQxODl8MA&ixlib=rb-4.1.0&q=80&w=1080",
    bio: "Passionate about building literary communities across India",
    social: {
      twitter: "#",
      linkedin: "#",
      email: "rohan@hlad.org"
    }
  }
];

export function TeamSection() {
  return (
    <section id="team" className="py-24 px-6 md:px-12 bg-white relative overflow-hidden">
      {/* Decorative lotus patterns */}
      <div className="absolute top-10 right-10 text-[#FF9933]/5 text-9xl">
        ❀
      </div>
      <div className="absolute bottom-10 left-10 text-[#FF9933]/5 text-9xl">
        ❀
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
              <Users className="w-6 h-6" />
              <div className="w-8 h-px bg-[#FF9933]"></div>
            </div>
          </div>
          <h2 
            className="text-4xl md:text-5xl text-[#2F2F2F] mb-4"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Meet Our Team
          </h2>
          <p 
            className="text-lg text-[#6B6B6B] max-w-2xl mx-auto"
            style={{ fontFamily: "'Lora', serif" }}
          >
            Dedicated individuals preserving and promoting Hindi literature
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {team.map((member, index) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group"
            >
              <div className="relative">
                {/* Circular profile frame with decorative border */}
                <div className="relative mb-6">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#FF9933] to-[#E88520] rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 scale-110"></div>
                  <div className="relative w-48 h-48 mx-auto">
                    <div className="absolute inset-0 border-4 border-[#FF9933] rounded-full transform rotate-0 group-hover:rotate-12 transition-transform duration-500"></div>
                    <div className="absolute inset-2 rounded-full overflow-hidden shadow-xl">
                      <ImageWithFallback
                        src={member.image}
                        alt={member.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Member info */}
                <div className="text-center space-y-2">
                  <h3 
                    className="text-xl text-[#2F2F2F]"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {member.name}
                  </h3>
                  <p 
                    className="text-lg text-[#FF9933]"
                    style={{ fontFamily: "'Tiro Devanagari Hindi', serif" }}
                  >
                    {member.nameHindi}
                  </p>
                  <div className="py-2">
                    <p 
                      className="text-sm text-[#2F2F2F]"
                      style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                      {member.role}
                    </p>
                    <p 
                      className="text-xs text-[#6B6B6B]"
                      style={{ fontFamily: "'Tiro Devanagari Hindi', serif" }}
                    >
                      {member.roleHindi}
                    </p>
                  </div>
                  <p 
                    className="text-sm text-[#6B6B6B] px-2"
                    style={{ fontFamily: "'Lora', serif" }}
                  >
                    {member.bio}
                  </p>

                  {/* Social icons */}
                  <div className="flex justify-center gap-3 pt-4">
                    <a
                      href={member.social.twitter}
                      className="w-10 h-10 bg-[#F5EFE0] hover:bg-[#FF9933] rounded-full flex items-center justify-center transition-all duration-300 group/icon"
                      aria-label="Twitter"
                    >
                      <MessageCircleMore className="w-4 h-4 text-[#2F2F2F] group-hover/icon:text-white" />
                    </a>
                    <a
                      href={member.social.linkedin}
                      className="w-10 h-10 bg-[#F5EFE0] hover:bg-[#FF9933] rounded-full flex items-center justify-center transition-all duration-300 group/icon"
                      aria-label="LinkedIn"
                    >
                      <BriefcaseBusiness className="w-4 h-4 text-[#2F2F2F] group-hover/icon:text-white" />
                    </a>
                    <a
                      href={`mailto:${member.social.email}`}
                      className="w-10 h-10 bg-[#F5EFE0] hover:bg-[#FF9933] rounded-full flex items-center justify-center transition-all duration-300 group/icon"
                      aria-label="Email"
                    >
                      <Mail className="w-4 h-4 text-[#2F2F2F] group-hover/icon:text-white" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Join team CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 text-center"
        >
          <div className="bg-gradient-to-r from-[#FF9933]/10 via-[#F5EFE0] to-[#FF9933]/10 p-12 rounded-2xl">
            <h3 
              className="text-3xl text-[#2F2F2F] mb-4"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Join Our Team
            </h3>
            <p 
              className="text-[#6B6B6B] mb-6 max-w-2xl mx-auto"
              style={{ fontFamily: "'Lora', serif" }}
            >
              We're always looking for passionate individuals who want to contribute to the Hindi literary community.
            </p>
            <button className="bg-[#FF9933] hover:bg-[#E88520] text-white px-8 py-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl">
              <span style={{ fontFamily: "'Playfair Display', serif" }}>View Opportunities</span>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}