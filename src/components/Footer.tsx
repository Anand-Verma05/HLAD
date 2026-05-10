import { BookOpen, Mail, Phone, MapPin, MessageCircleMore, Camera, BriefcaseBusiness, Globe } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#2F2F2F] text-white relative overflow-hidden">
      {/* Decorative top border */}
      <div className="h-1 bg-gradient-to-r from-transparent via-[#FF9933] to-transparent"></div>

      <div className="container mx-auto px-6 md:px-12 py-16 relative z-10">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          {/* Brand Section */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-[#FF9933] rounded-lg flex items-center justify-center">
                <BookOpen className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 
                  className="text-2xl text-white"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  HLAD
                </h3>
                <p 
                  className="text-sm text-white/70"
                  style={{ fontFamily: "'Tiro Devanagari Hindi', serif" }}
                >
                  हिंदी साहित्य और कला प्रभाग
                </p>
              </div>
            </div>
            <p 
              className="text-white/70 mb-6 leading-relaxed max-w-md"
              style={{ fontFamily: "'Lora', serif" }}
            >
              Celebrating the richness of Hindi literature and fostering a vibrant community of writers, poets, and literature enthusiasts since 2020.
            </p>
            <div className="flex gap-3">
              <a
                href="#"
                className="w-10 h-10 bg-white/10 hover:bg-[#FF9933] rounded-lg flex items-center justify-center transition-all duration-300"
                aria-label="Twitter"
              >
                <MessageCircleMore className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-white/10 hover:bg-[#FF9933] rounded-lg flex items-center justify-center transition-all duration-300"
                aria-label="Instagram"
              >
                <Camera className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-white/10 hover:bg-[#FF9933] rounded-lg flex items-center justify-center transition-all duration-300"
                aria-label="LinkedIn"
              >
                <BriefcaseBusiness className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-white/10 hover:bg-[#FF9933] rounded-lg flex items-center justify-center transition-all duration-300"
                aria-label="Facebook"
              >
                <Globe className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 
              className="text-lg mb-6 text-white"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Quick Links
            </h4>
            <ul className="space-y-3">
              {["About Us", "Events", "Membership", "Blog", "Resources", "Gallery"].map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    className="text-white/70 hover:text-[#FF9933] transition-colors duration-300 inline-block"
                    style={{ fontFamily: "'Lora', serif" }}
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 
              className="text-lg mb-6 text-white"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Contact Us
            </h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#FF9933] flex-shrink-0 mt-1" />
                <span 
                  className="text-white/70 text-sm"
                  style={{ fontFamily: "'Lora', serif" }}
                >
                  123 Literary Lane,<br />New Delhi, India 110001
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#FF9933] flex-shrink-0 mt-1" />
                <a
                  href="mailto:info@hlad.org"
                  className="text-white/70 hover:text-[#FF9933] transition-colors duration-300 text-sm"
                  style={{ fontFamily: "'Lora', serif" }}
                >
                  info@hlad.org
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#FF9933] flex-shrink-0 mt-1" />
                <a
                  href="tel:+911234567890"
                  className="text-white/70 hover:text-[#FF9933] transition-colors duration-300 text-sm"
                  style={{ fontFamily: "'Lora', serif" }}
                >
                  +91 123 456 7890
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Decorative Divider */}
        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/10"></div>
          </div>
          <div className="relative flex justify-center">
            <div className="bg-[#2F2F2F] px-4">
              <div className="text-[#FF9933] text-2xl">❀</div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-white/60">
          <p style={{ fontFamily: "'Lora', serif" }}>
            © 2026 HLAD. All rights reserved.
          </p>
          <div className="flex gap-6">
            <a
              href="#"
              className="hover:text-[#FF9933] transition-colors duration-300"
              style={{ fontFamily: "'Lora', serif" }}
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="hover:text-[#FF9933] transition-colors duration-300"
              style={{ fontFamily: "'Lora', serif" }}
            >
              Terms of Service
            </a>
            <a
              href="#"
              className="hover:text-[#FF9933] transition-colors duration-300"
              style={{ fontFamily: "'Lora', serif" }}
            >
              Cookie Policy
            </a>
          </div>
        </div>
      </div>

      {/* Background decoration */}
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-[#FF9933]/5 rounded-full blur-3xl"></div>
    </footer>
  );
}
