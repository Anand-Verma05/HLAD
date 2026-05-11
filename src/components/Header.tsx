"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, Menu, X, ChevronDown } from "lucide-react";
// Import the ThemeToggle component
import { ThemeToggle } from "@/src/components/ThemeToggle"; 

const navLinks = [
  { id: 1, label: "Home", labelHindi: "मुख्य", href: "#hero" },
  { id: 2, label: "About", labelHindi: "परिचय", href: "#about" },
  { id: 3, label: "Events", labelHindi: "कार्यक्रम", href: "#events" },
  { id: 4, label: "Team", labelHindi: "टीम", href: "#team" },
  { id: 5, label: "FAQ", labelHindi: "प्रश्न", href: "#faq" },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-lg"
            : "bg-transparent"
        }`}
      >
        {/* Decorative top border */}
        <div className="h-1 bg-gradient-to-r from-[#FF9933] via-[#E88520] to-[#FF9933]"></div>

        <div className="container mx-auto px-6 md:px-12">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center gap-3 cursor-pointer"
            >
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-[#FF9933] to-[#E88520] rounded-lg flex items-center justify-center shadow-lg">
                  <BookOpen className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#FF9933] rounded-full animate-pulse"></div>
              </div>
              <div>
                <h1
                  className={`text-2xl transition-colors ${
                    isScrolled ? "text-[#2F2F2F]" : "text-[#2F2F2F]"
                  }`}
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  HLAD
                </h1>
                <p
                  className={`text-xs transition-colors ${
                    isScrolled ? "text-[#FF9933]" : "text-[#FF9933]"
                  }`}
                  style={{ fontFamily: "'Tiro Devanagari Hindi', serif" }}
                >
                  हिंदी साहित्य
                </p>
              </div>
            </motion.div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.href)}
                  className="group relative"
                >
                  <span
                    className={`transition-colors ${
                      isScrolled
                        ? "text-[#2F2F2F] group-hover:text-[#FF9933]"
                        : "text-[#2F2F2F] group-hover:text-[#FF9933]"
                    }`}
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {link.label}
                  </span>
                  <span
                    className={`block text-xs transition-colors ${
                      isScrolled
                        ? "text-[#6B6B6B] group-hover:text-[#FF9933]"
                        : "text-[#6B6B6B] group-hover:text-[#FF9933]"
                    }`}
                    style={{ fontFamily: "'Tiro Devanagari Hindi', serif" }}
                  >
                    {link.labelHindi}
                  </span>
                  <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#FF9933] group-hover:w-full transition-all duration-300"></div>
                </button>
              ))}
            </nav>

            {/* CTA Button & Mobile Menu Toggle */}
            <div className="flex items-center gap-4">
              {/* Added the ThemeToggle here */}
              <ThemeToggle /> 

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="hidden md:flex items-center gap-2 bg-[#FF9933] hover:bg-[#E88520] text-white px-6 py-3 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg"
              >
                <span style={{ fontFamily: "'Playfair Display', serif" }}>
                  Join Now
                </span>
              </motion.button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-[#F5EFE0] transition-colors"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? (
                  <X className="w-6 h-6 text-[#2F2F2F]" />
                ) : (
                  <Menu className="w-6 h-6 text-[#2F2F2F]" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Decorative divider */}
        <div className="relative">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FF9933]/20 to-transparent"></div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Menu Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="fixed top-0 right-0 bottom-0 w-80 bg-white shadow-2xl z-50 lg:hidden overflow-y-auto"
            >
              {/* Mobile Menu Header */}
              <div className="p-6 border-b border-[#FF9933]/20 bg-[#F5EFE0]">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-[#FF9933] to-[#E88520] rounded-lg flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2
                        className="text-xl text-[#2F2F2F]"
                        style={{ fontFamily: "'Playfair Display', serif" }}
                      >
                        HLAD
                      </h2>
                      <p
                        className="text-xs text-[#FF9933]"
                        style={{ fontFamily: "'Tiro Devanagari Hindi', serif" }}
                      >
                        हिंदी साहित्य
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2 rounded-lg hover:bg-white transition-colors"
                    aria-label="Close menu"
                  >
                    <X className="w-6 h-6 text-[#2F2F2F]" />
                  </button>
                </div>
                
                {/* Decorative Quote */}
                <div className="bg-white/80 p-4 rounded-lg border-l-4 border-[#FF9933]">
                  <p
                    className="text-sm text-[#2F2F2F]"
                    style={{ fontFamily: "'Tiro Devanagari Hindi', serif" }}
                  >
                    निज भाषा उन्नति अहै
                  </p>
                </div>
              </div>

              {/* Mobile Menu Links */}
              <nav className="p-6">
                <ul className="space-y-2">
                  {navLinks.map((link, index) => (
                    <motion.li
                      key={link.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                    >
                      <button
                        onClick={() => scrollToSection(link.href)}
                        className="w-full text-left p-4 rounded-lg hover:bg-[#F5EFE0] transition-all duration-300 group"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span
                              className="block text-lg text-[#2F2F2F] group-hover:text-[#FF9933] transition-colors"
                              style={{ fontFamily: "'Playfair Display', serif" }}
                            >
                              {link.label}
                            </span>
                            <span
                              className="block text-sm text-[#6B6B6B] group-hover:text-[#FF9933] transition-colors"
                              style={{
                                fontFamily: "'Tiro Devanagari Hindi', serif",
                              }}
                            >
                              {link.labelHindi}
                            </span>
                          </div>
                          <ChevronDown className="w-5 h-5 text-[#FF9933] -rotate-90" />
                        </div>
                      </button>
                    </motion.li>
                  ))}
                </ul>

                {/* Mobile CTA */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.5 }}
                  className="mt-8 space-y-3"
                >
                  <button className="w-full bg-[#FF9933] hover:bg-[#E88520] text-white py-4 rounded-lg transition-all duration-300 shadow-lg">
                    <span style={{ fontFamily: "'Playfair Display', serif" }}>
                      Join HLAD
                    </span>
                  </button>
                  <button className="w-full bg-white hover:bg-[#2F2F2F] hover:text-white text-[#2F2F2F] py-4 rounded-lg border-2 border-[#2F2F2F] transition-all duration-300">
                    <span style={{ fontFamily: "'Playfair Display', serif" }}>
                      Contact Us
                    </span>
                  </button>
                </motion.div>

                {/* Decorative Element */}
                <div className="mt-8 pt-8 border-t border-[#FF9933]/20 text-center">
                  <div className="text-[#FF9933] text-4xl mb-2">❀</div>
                  <p
                    className="text-sm text-[#6B6B6B]"
                    style={{ fontFamily: "'Lora', serif" }}
                  >
                    Celebrating Hindi Literature
                  </p>
                </div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}