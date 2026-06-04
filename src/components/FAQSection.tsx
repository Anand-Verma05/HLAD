"use client";
import { useState } from 'react'
import { motion, AnimatePresence } from "motion/react";
import { HelpCircle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import ScrollReveal from './ScrollReveal'

const faqs = [
  {
    id: 1,
    question: "What is HLAD?",
    questionHindi: "HLAD क्या है?",
    answer: "HLAD (Hindi Literature & Debating Club) is a community dedicated to promoting, preserving, and celebrating Hindi literature. We organize poetry slams, book readings, workshops, and literary festivals to bring together Hindi literature enthusiasts from all walks of life.",
  },
  {
    id: 2,
    question: "How can I become a member?",
    questionHindi: "मैं सदस्य कैसे बन सकता हूँ?",
    answer: "Becoming a member is easy! Simply fill out our membership form, login with your credentials and you'll gain access to all our events, workshops, and our exclusive literary magazine. Student discounts are available.",
  },
  {
    id: 3,
    question: "Do I need to be fluent in Hindi?",
    questionHindi: "क्या मुझे हिंदी में पारंगत होना आवश्यक है?",
    answer: "Not at all! We welcome everyone from beginners to advanced speakers. Many sessions are bilingual with patient facilitation, and we offer special workshops for those just starting their Hindi literary journey.",
  },
  {
    id: 4,
    question: "What types of events do you organize?",
    questionHindi: "आप किस प्रकार के कार्यक्रम आयोजित करते हैं?",
    answer: "We organize poetry slams (Kavi Sammelan) in our annual flagship event 'KAVYANJALI', book club meetings, creative writing workshops, author meet-and-greets, literary festivals, and open mic nights. We also host online webinars with renowned Hindi authors.",
  },
  {
    id: 5,
    question: "Can I perform my own poetry at your events?",
    questionHindi: "क्या मैं आपके कार्यक्रमों में अपनी कविता प्रस्तुत कर सकता हूँ?",
    answer: "Absolutely! We encourage original works and provide a platform for emerging poets and writers. Our open mic events are perfect for showcasing your talent. We also have competitions with prizes for outstanding performances.",
  },
  {
    id: 6,
    question: "Is there a membership fee?",
    questionHindi: "क्या कोई सदस्यता शुल्क है?",
    answer: "Absolutely not! We don't have any membership fee. We are a community of volunteers who are passionate about Hindi literature and want to promote it. We are open to all and we don't discriminate based on any criteria.",
  },
  {
    id: 7,
    question: "Are events hybrid or in-person?",
    questionHindi: "क्या आप हिंदी साहित्य के लिए ऑनलाइन कार्यक्रम प्रदान करते हैं?",
    answer: "Workshops and open mics are primarily in person to preserve the intimacy of shared recitation. Members across the country can join our online poetry readings and discussion forums.",
  },
  {
    id: 8,
    question: "How can I stay updated about upcoming events?",
    questionHindi: "मैं आगामी कार्यक्रमों के बारे में कैसे अपडेट रह सकता हूँ?",
    answer: "Follow us on social media (Twitter, Instagram, LinkedIn) and subscribe to our website. Members receive exclusive early access to event registrations and special announcements.",
  },
];

export function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="section-even section-edge-top py-24 md:py-32 relative overflow-hidden">
      {/* Decorative Devanagari background glyphs */}
      {/* Corner ambient glows */}
      <div className="pointer-events-none absolute inset-0">
        <div className="corner-glow corner-glow-tr h-[420px] w-[420px] bg-saffron/[0.08]" />
        <div className="corner-glow corner-glow-bl h-[340px] w-[340px] bg-gold/[0.055]" />
      </div>
      <div className="absolute top-0 right-0 text-saffron/5 text-9xl font-hindi select-none pointer-events-none">क</div>
      <div className="absolute bottom-0 left-0 text-saffron/5 text-9xl font-hindi select-none pointer-events-none">ह</div>

      <div className="mx-auto max-w-3xl px-4 md:px-6 relative z-10">
        {/* Header */}
        <ScrollReveal className="text-center mb-12">
          <div className="inline-flex items-center gap-2 text-saffron mb-4">
            <div className="w-8 h-px bg-saffron" />
            <HelpCircle className="w-5 h-5" />
            <div className="w-8 h-px bg-saffron" />
          </div>
          <p className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-saffron">FAQ</p>
          <h2 className="font-display mt-3 text-4xl font-semibold text-charcoal md:text-5xl">
            Frequently Asked Questions
          </h2>
          <p className="font-body mt-4 text-charcoal-muted">
            Everything you need to know about HLAD
          </p>
        </ScrollReveal>

        {/* Accordion */}
        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <ScrollReveal key={faq.id} delay={index * 0.04}>
              <AccordionItem
                key={faq.id}
                value={`item-${faq.id}`}
                className="bg-card rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300 border border-primary/10 overflow-hidden"
              >
                <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-muted/50 transition-colors">
                  <div className="text-left w-full">
                    <h3 className="text-lg font-display text-foreground mb-1">
                      {faq.question}
                    </h3>
                    <p className="text-sm font-hindi-devanagari text-primary">
                      {faq.questionHindi}
                    </p>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-4">
                  <p className="text-muted-foreground font-body leading-relaxed">
                    {faq.answer}
                  </p>
                </AccordionContent>
              </AccordionItem>
            </ScrollReveal>
          ))}
        </Accordion>


        {/* Still have questions CTA */}
        <ScrollReveal
          className="mt-16 text-center mx-auto max-w-3xl "
        >
          <div className="bg-card p-10 rounded-2xl shadow-lg border-2 border-primary/20">
            <h3 className="text-2xl font-display text-foreground mb-3">
              Still Have Questions?
            </h3>
            <p className="text-muted-foreground font-body mb-6">
              We're here to help! Reach out to us and we'll get back to you promptly.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-primary hover:bg-saffron-dark text-white px-8 py-3 rounded-lg font-display transition-all duration-300 shadow-lg hover:shadow-xl">
                Contact Us
              </button>
            </div>
          </div>
        </ScrollReveal>
      </div>

    </section>
  );
}