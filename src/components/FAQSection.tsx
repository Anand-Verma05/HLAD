"use client";
import { HelpCircle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import ScrollReveal from './ScrollReveal'
import { faqs } from "@/src/data/faqs";
import { contactDetails } from "@/src/data/navigation";


export function FAQSection() {
  return (
    <section id="faq" className="section-about section-rule-top py-24 md:py-32 relative overflow-hidden">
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
        <ScrollReveal className="text-center mb-16">
          <div className="inline-block mb-4">
            <div className="flex items-center gap-2 text-primary">
              <div className="w-8 h-px bg-primary"></div>
              <HelpCircle className="w-6 h-6" />
              <div className="w-8 h-px bg-primary"></div>
            </div>
          </div>
          <p className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-primary mb-3">FAQ</p>
          <h2 className="text-4xl md:text-5xl font-display text-foreground mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg font-body text-muted-foreground max-w-2xl mx-auto">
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
                    <p lang="hi" className="text-sm font-hindi-devanagari text-primary">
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
              We&apos;re here to help! Reach out to us and we&apos;ll get back to you promptly.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {/* font-medium matches the old <button> (global button rule = weight 500) */}
              <a
                href={`mailto:${contactDetails.email}`}
                className="bg-primary hover:bg-saffron-dark text-white px-8 py-3 rounded-lg font-display font-medium transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                Contact Us
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>

    </section>
  );
}