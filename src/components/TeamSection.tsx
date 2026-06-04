// "use client";

// import { motion } from "motion/react";
// import { Users, MessageCircleMore, BriefcaseBusiness, Mail } from "lucide-react";
// import { ImageWithFallback } from "./shared/ImageWithFallback";
// import ScrollReveal from './ScrollReveal'
// const team = [
//   {
//     id: 1,
//     name: "Priya Sharma",
//     role: "Founder & President",
//     hi: "संस्थापक एवं अध्यक्ष",
//     initials: "PS",
//     bio: "Award-winning Hindi poet with 15+ years of literary experience",
//     social: { twitter: "#", linkedin: "#", email: "priya@hlad.org" },
//   },
//   {
//     id: 2,
//     name: "Vikram Patel",
//     role: "Literary Director",
//     hi: "साहित्यिक निदेशक",
//     initials: "VP",
//     bio: "Published author and creative writing mentor",
//     social: { twitter: "#", linkedin: "#", email: "vikram@hlad.org" },
//   },
//   {
//     id: 3,
//     name: "Ananya Desai",
//     role: "Events Coordinator",
//     hi: "कार्यक्रम समन्वयक",
//     initials: "AD",
//     bio: "Cultural enthusiast specialising in literary event management",
//     social: { twitter: "#", linkedin: "#", email: "ananya@hlad.org" },
//   },
//   {
//     id: 4,
//     name: "Rohan Kumar",
//     role: "Community Manager",
//     hi: "समुदाय प्रबंधक",
//     initials: "RK",
//     bio: "Passionate about building literary communities across India",
//     social: { twitter: "#", linkedin: "#", email: "rohan@hlad.org" },
//   },
// ];

// export function TeamSection() {
//   return (
//     <section id="team" className="section-team section-rule-top py-24 md:py-32 relative overflow-hidden">
//       {/* Corner ambient glows */}
//       <div className="pointer-events-none absolute inset-0">
//         <div className="corner-glow corner-glow-tl h-[400px] w-[400px] bg-saffron/[0.06]" />
//         <div className="corner-glow corner-glow-br h-[360px] w-[360px] bg-gold/[0.05]" />
//       </div>
//       {/* Decorative lotus glyphs */}
//       <div className="pointer-events-none absolute top-10 right-10 text-saffron/5 text-9xl select-none">❀</div>
//       <div className="pointer-events-none absolute bottom-10 left-10 text-saffron/5 text-9xl select-none">❀</div>

//       <div className="mx-auto max-w-6xl px-4 md:px-6 relative z-10">
//         {/* Header */}
//         <ScrollReveal className="text-center mb-14">
//           <div className="inline-flex items-center gap-2 text-saffron mb-4">
//             <div className="w-8 h-px bg-saffron" />
//             <Users className="w-5 h-5" />
//             <div className="w-8 h-px bg-saffron" />
//           </div>
//           <p className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-saffron">People</p>
//           <h2 className="font-display mt-3 text-4xl font-semibold text-charcoal md:text-5xl">Meet the Team</h2>
//           <p className="font-body mx-auto mt-4 max-w-2xl text-charcoal-muted">
//             A circle of editors, poets, designers, and archivists stewarding HLAD&apos;s voice with care and craft.
//           </p>
//         </ScrollReveal>

//         {/* Cards */}
//         <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
//           {team.map((m, i) => (
//             <ScrollReveal key={m.id} delay={i * 0.05}>
//               <motion.article
//                 whileHover={{ y: -6 }}
//                 transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
//                 className="flex flex-col items-center rounded-3xl border border-white/70 dark:border-zinc-700/60 bg-white/75 dark:bg-zinc-800/80 p-6 text-center shadow-[0_14px_44px_rgba(42,34,28,0.07)] dark:shadow-[0_14px_44px_rgba(0,0,0,0.3)] backdrop-blur-md"
//               >
//                 {/* Avatar — initials from v2, hover glow from v1 */}
//                 <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-saffron/15 to-gold-soft/30 font-display text-lg font-bold text-saffron-deep ring-2 ring-saffron/20">
//                   {m.initials}
//                 </div>

//                 <h3 className="font-display mt-4 text-lg font-semibold text-foreground">{m.name}</h3>
//                 <p className="font-body mt-1 text-sm text-muted-foreground">{m.role}</p>
//                 <p className="font-hindi mt-1 text-xs text-saffron">{m.hi}</p>
//                 <p className="font-body mt-3 text-xs text-muted-foreground leading-relaxed px-1">{m.bio}</p>

//                 {/* Social icons — kept from v1 */}
//                 <div className="flex justify-center gap-2 mt-5">
//                   <a href={m.social.twitter} aria-label="Twitter"
//                     className="w-8 h-8 bg-muted hover:bg-saffron rounded-full flex items-center justify-center transition-all duration-300 group/icon">
//                     <MessageCircleMore className="w-3.5 h-3.5 text-foreground group-hover/icon:text-white" />
//                   </a>
//                   <a href={m.social.linkedin} aria-label="LinkedIn"
//                     className="w-8 h-8 bg-muted hover:bg-saffron rounded-full flex items-center justify-center transition-all duration-300 group/icon">
//                     <BriefcaseBusiness className="w-3.5 h-3.5 text-foreground group-hover/icon:text-white" />
//                   </a>
//                   <a href={`mailto:${m.social.email}`} aria-label="Email"
//                     className="w-8 h-8 bg-muted hover:bg-saffron rounded-full flex items-center justify-center transition-all duration-300 group/icon">
//                     <Mail className="w-3.5 h-3.5 text-foreground group-hover/icon:text-white" />
//                   </a>
//                 </div>
//               </motion.article>
//             </ScrollReveal>
//           ))}
//         </div>        
//       </div>
//     </section>
//   );
// }

"use client";

import { motion } from "motion/react";
import { Users, MessageCircleMore, BriefcaseBusiness, Mail } from "lucide-react";
import { ImageWithFallback } from "./shared/ImageWithFallback";
import ScrollReveal from './ScrollReveal'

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
    <section id="team" className="py-24 px-6 md:px-12 bg-background relative overflow-hidden">
      {/* Decorative lotus patterns */}
      <div className="absolute top-10 right-10 text-primary/5 text-9xl">
        ❀
      </div>
      <div className="absolute bottom-10 left-10 text-primary/5 text-9xl">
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
            <div className="flex items-center gap-2 text-primary">
              <div className="w-8 h-px bg-primary"></div>
              <Users className="w-6 h-6" />
              <div className="w-8 h-px bg-primary"></div>
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-display text-foreground mb-4">
            Meet Our Team
          </h2>
          <p className="text-lg font-body text-muted-foreground max-w-2xl mx-auto">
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
                  <div className="absolute inset-0 bg-gradient-to-br from-primary to-saffron-dark rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 scale-110"></div>
                  <div className="relative w-48 h-48 mx-auto">
                    <div className="absolute inset-0 border-4 border-primary rounded-full transform rotate-0 group-hover:rotate-12 transition-transform duration-500"></div>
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
                  <h3 className="text-xl font-display text-foreground">
                    {member.name}
                  </h3>
                  <p className="text-lg font-hindi-devanagari text-primary">
                    {member.nameHindi}
                  </p>
                  <div className="py-2">
                    <p className="text-sm font-display text-foreground">
                      {member.role}
                    </p>
                    <p className="text-xs font-hindi-devanagari text-muted-foreground">
                      {member.roleHindi}
                    </p>
                  </div>
                  <p className="text-sm font-body text-muted-foreground px-2">
                    {member.bio}
                  </p>

                  {/* Social icons */}
                  <div className="flex justify-center gap-3 pt-4">
                    <a
                      href={member.social.twitter}
                      className="w-10 h-10 bg-muted hover:bg-primary rounded-full flex items-center justify-center transition-all duration-300 group/icon"
                      aria-label="Twitter"
                    >
                      <MessageCircleMore className="w-4 h-4 text-foreground group-hover/icon:text-white" />
                    </a>
                    <a
                      href={member.social.linkedin}
                      className="w-10 h-10 bg-muted hover:bg-primary rounded-full flex items-center justify-center transition-all duration-300 group/icon"
                      aria-label="LinkedIn"
                    >
                      <BriefcaseBusiness className="w-4 h-4 text-foreground group-hover/icon:text-white" />
                    </a>
                    <a
                      href={`mailto:${member.social.email}`}
                      className="w-10 h-10 bg-muted hover:bg-primary rounded-full flex items-center justify-center transition-all duration-300 group/icon"
                      aria-label="Email"
                    >
                      <Mail className="w-4 h-4 text-foreground group-hover/icon:text-white" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}