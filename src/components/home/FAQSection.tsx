"use client";
import { HelpCircle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/src/components/ui/accordion";
import { GhostGlyph } from "@/src/components/background-effects/GhostGlyph";
import { Button } from "@/src/components/ui/button";
import { Reveal } from "@/src/components/shared/Reveal";
import { SectionHeader } from "@/src/components/shared/SectionHeader";
import { faqs } from "@/src/data/faqs";
import { contactDetails } from "@/src/data/navigation";


export function FAQSection() {
  return (
    <section id="faq" className="section-about section-rule-top py-24 md:py-32 relative overflow-hidden">
      {/* Corner ambient glows */}
      <div className="pointer-events-none absolute inset-0">
        <div className="corner-glow corner-glow-tr h-[420px] w-[420px] bg-saffron/[0.08]" />
        <div className="corner-glow corner-glow-bl h-[340px] w-[340px] bg-gold/[0.055]" />
      </div>
      {/* Decorative Devanagari background glyphs */}
      <GhostGlyph className="top-0 right-0 font-hindi">क</GhostGlyph>
      <GhostGlyph className="bottom-0 left-0 font-hindi">ह</GhostGlyph>

      <div className="mx-auto max-w-3xl px-4 md:px-6 relative z-10">
        <SectionHeader
          icon={HelpCircle}
          eyebrow="FAQ"
          title="Frequently Asked Questions"
          description="Everything you need to know about HLAD"
        />

        {/* Accordion */}
        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <Reveal key={faq.id} delay={index * 0.04}>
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
            </Reveal>
          ))}
        </Accordion>


        {/* Still have questions CTA */}
        <Reveal className="mt-16 text-center mx-auto max-w-3xl">
          <div className="bg-card p-10 rounded-2xl shadow-lg border-2 border-primary/20">
            <h3 className="text-2xl font-display text-foreground mb-3">
              Still Have Questions?
            </h3>
            <p className="text-muted-foreground font-body mb-6">
              We&apos;re here to help! Reach out to us and we&apos;ll get back to you promptly.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild variant="cta">
                <a href={`mailto:${contactDetails.email}`}>Contact Us</a>
              </Button>
            </div>
          </div>
        </Reveal>
      </div>

    </section>
  );
}