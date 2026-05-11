"use client";

import { motion } from "motion/react";
import { HelpCircle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";

const faqs = [
  {
    id: 1,
    question: "What is HLAD?",
    questionHindi: "HLAD क्या है?",
    answer: "HLAD (Hindi Literature & Arts Division) is a premier community dedicated to promoting, preserving, and celebrating Hindi literature. We organize poetry slams, book readings, workshops, and literary festivals to bring together Hindi literature enthusiasts from all walks of life."
  },
  {
    id: 2,
    question: "How can I become a member?",
    questionHindi: "मैं सदस्य कैसे बन सकता हूँ?",
    answer: "Becoming a member is easy! Simply fill out our online membership form, pay the annual membership fee, and you'll gain access to all our events, workshops, and our exclusive literary magazine. Student discounts are available."
  },
  {
    id: 3,
    question: "Do I need to be fluent in Hindi?",
    questionHindi: "क्या मुझे हिंदी में पारंगत होना आवश्यक है?",
    answer: "Not at all! We welcome everyone from beginners to advanced speakers. Our events cater to all proficiency levels, and we offer special workshops for those who are just starting their Hindi literary journey."
  },
  {
    id: 4,
    question: "What types of events do you organize?",
    questionHindi: "आप किस प्रकार के कार्यक्रम आयोजित करते हैं?",
    answer: "We organize a variety of events including poetry slams (Kavi Sammelan), book club meetings, creative writing workshops, author meet-and-greets, literary festivals, and open mic nights. We also host online webinars with renowned Hindi authors."
  },
  {
    id: 5,
    question: "Can I perform my own poetry at your events?",
    questionHindi: "क्या मैं आपके कार्यक्रमों में अपनी कविता प्रस्तुत कर सकता हूँ?",
    answer: "Absolutely! We encourage original works and provide a platform for emerging poets and writers. Our open mic events are perfect for showcasing your talent. We also have competitions with prizes for outstanding performances."
  },
  {
    id: 6,
    question: "Is there a membership fee?",
    questionHindi: "क्या कोई सदस्यता शुल्क है?",
    answer: "Yes, we have a nominal annual membership fee that helps us organize quality events and maintain our community. The fee includes access to all regular events, our literary magazine, and special discounts on workshops. Student and senior citizen discounts are available."
  },
  {
    id: 7,
    question: "Do you offer online events?",
    questionHindi: "क्या आप ऑनलाइन कार्यक्रम प्रदान करते हैं?",
    answer: "Yes! In addition to our in-person events, we regularly host online poetry readings, workshops, and discussion forums. This allows members from across the country and around the world to participate in our literary community."
  },
  {
    id: 8,
    question: "How can I stay updated about upcoming events?",
    questionHindi: "मैं आगामी कार्यक्रमों के बारे में कैसे अपडेट रह सकता हूँ?",
    answer: "Follow us on social media (Twitter, Instagram, LinkedIn) and subscribe to our newsletter for regular updates. Members also receive exclusive early access to event registrations and special announcements."
  }
];

export function FAQSection() {
  return (
    <section id="faq" className="py-24 px-6 md:px-12 bg-muted relative overflow-hidden">
      {/* Decorative Devanagari characters in background */}
      <div className="absolute top-0 right-0 text-primary/5 text-9xl font-hindi-serif">
        क
      </div>
      <div className="absolute bottom-0 left-0 text-primary/5 text-9xl font-hindi-serif">
        ह
      </div>

      <div className="container mx-auto max-w-4xl relative z-10">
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
              <HelpCircle className="w-6 h-6" />
              <div className="w-8 h-px bg-primary"></div>
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-display text-foreground mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg font-body text-muted-foreground">
            Everything you need to know about HLAD
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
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
            ))}
          </Accordion>
        </motion.div>

        {/* Still have questions CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 text-center"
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
              <button className="bg-card hover:bg-secondary hover:text-white text-foreground px-8 py-3 rounded-lg border-2 border-secondary font-display transition-all duration-300">
                Join Our Community
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}