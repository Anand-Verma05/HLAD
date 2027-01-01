import Link from "next/link";
import { BookOpen, Mail, Phone, MapPin } from "lucide-react";
import { footerLinks, contactDetails, socialLinks } from "@/src/data/navigation";

export function Footer() {
  return (
    <footer className="bg-secondary text-secondary-foreground relative overflow-hidden">
      {/* Decorative top border */}
      <div className="h-1 bg-gradient-to-r from-transparent via-primary to-transparent"></div>

      <div className="container mx-auto px-6 md:px-12 py-16 relative z-10">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          {/* Brand Section */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                <BookOpen className="w-7 h-7 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-display text-secondary-foreground">
                  HLAD
                </h2>
                <p lang="hi" className="text-sm font-hindi-devanagari text-secondary-foreground/70">
                  हिंदी साहित्य और वाद-विवाद क्लब
                </p>
              </div>
            </div>
            <p className="font-body text-secondary-foreground/70 mb-6 leading-relaxed max-w-md">
              The official cultural club of NIT Kurukshetra, celebrating Hindi literature and building a community of speakers, writers and poets.
            </p>
            <div className="flex gap-3">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 bg-white/10 hover:bg-primary rounded-lg flex items-center justify-center transition-all duration-300"
                  aria-label={label}
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-display mb-6 text-secondary-foreground">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {footerLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="font-body text-secondary-foreground/70 hover:text-primary transition-colors duration-300 inline-block"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-display mb-6 text-secondary-foreground">
              Contact Us
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                <span className="font-body text-secondary-foreground/70 text-sm">
                  {contactDetails.address}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                <a
                  href={`mailto:${contactDetails.email}`}
                  className="inline-block py-0.5 font-body text-secondary-foreground/70 hover:text-primary transition-colors duration-300 text-sm"
                >
                  {contactDetails.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                <a
                  href={`tel:${contactDetails.phone.replace(/\s/g, "")}`}
                  className="inline-block py-0.5 font-body text-secondary-foreground/70 hover:text-primary transition-colors duration-300 text-sm"
                >
                  {contactDetails.phone}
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
            <div className="bg-secondary px-4">
              <div className="text-primary text-2xl" aria-hidden>❀</div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-secondary-foreground/60">
          <p className="font-body">
            © {new Date().getFullYear()} HLAD. All rights reserved.
          </p>
        </div>
      </div>

      {/* Background decoration */}
      <div
        className="absolute bottom-0 right-0 w-64 h-64 rounded-full blur-3xl"
        style={{ backgroundColor: "var(--primary)", opacity: 0.05 }}
      ></div>
    </footer>
  );
}
