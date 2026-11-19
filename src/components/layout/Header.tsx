"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, Menu, X, ChevronDown } from "lucide-react";
import { ThemeToggle } from "@/src/components/layout/ThemeToggle";
import { AccountMenu, UserAvatar, useLogout } from "@/src/components/layout/AccountMenu";
import { useAuth } from "@/src/context/AuthContext";
import { loginUrl } from "@/src/lib/next-path";
import { isAdminRole } from "@/lib/roles";
import { navItems, hrefFor, contactDetails, type NavItem } from "@/src/data/navigation";

// Several of these were <button>s, which the global `button` rule renders at weight 500
// and centred. As links they need `font-medium` / `text-center` to look the same.
const MotionLink = motion.create(Link);

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function useIsScrolled() {
  return useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 50,
    () => false, // server snapshot — header starts transparent
  );
}

function useActiveSection(enabled: boolean) {
  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => {
    if (!enabled) return;

    const sections = navItems
      .map((item) => document.getElementById(item.sectionId))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Pick whichever observed section currently covers the most viewport.
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      // Bias the viewport towards the middle so the active item changes when a
      // section genuinely dominates the screen, not when it first peeks in.
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [enabled]);

  return activeSection;
}

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isScrolled = useIsScrolled();
  const activeSection = useActiveSection(isHome);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const handleLogout = useLogout();

  /* Lock body scroll while the drawer is open, and close it on Escape. */
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isMobileMenuOpen]);

  const isActive = (item: NavItem) =>
    item.route
      ? pathname === item.route || pathname.startsWith(`${item.route}/`)
      : isHome && activeSection === item.sectionId;

  // On the home page an anchor-only item scrolls instead of navigating; anywhere
  // else (or with a modifier key) the browser follows the href.
  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    setIsMobileMenuOpen(false);

    if (item.route || !isHome) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;

    const target = document.getElementById(item.sectionId);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ block: "start" });
    history.replaceState(null, "", item.sectionId === "hero" ? "/" : `/#${item.sectionId}`);
  };

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? "bg-background/95 backdrop-blur-md shadow-lg" : "bg-transparent"
        }`}
      >
        {/* Decorative top border */}
        <div className="h-1 bg-gradient-to-r from-primary via-saffron-dark to-primary" />

        <div className="container mx-auto px-6 md:px-12">
          <div className="flex items-center justify-between h-20">
            {/* Logo: a link, not a heading — the page's h1 is in the hero */}
            <MotionLink
              href="/"
              whileHover={{ scale: 1.05 }}
              aria-label="HLAD — home"
              className="flex items-center gap-3"
            >
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-saffron-dark rounded-lg flex items-center justify-center shadow-lg">
                  <BookOpen className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full animate-pulse" />
              </div>
              <div>
                <span className="block text-2xl font-medium font-display text-foreground transition-colors">
                  HLAD
                </span>
                <span
                  lang="hi"
                  className="block text-xs font-hindi-devanagari text-primary transition-colors"
                >
                  हिंदी साहित्य
                </span>
              </div>
            </MotionLink>

            {/* Desktop navigation */}
            <nav className="hidden lg:flex items-center gap-5 xl:gap-8" aria-label="Main">
              {navItems.map((item) => {
                const active = isActive(item);
                return (
                  <Link
                    key={item.id}
                    href={hrefFor(item)}
                    onClick={(event) => handleNavClick(event, item)}
                    aria-current={active ? "page" : undefined}
                    className="group relative text-center font-medium"
                  >
                    <span
                      className={`block font-display transition-colors group-hover:text-primary ${
                        active ? "text-primary" : "text-foreground"
                      }`}
                    >
                      {item.label}
                    </span>
                    <span
                      lang="hi"
                      className={`block text-xs font-hindi-devanagari transition-colors group-hover:text-primary ${
                        active ? "text-primary" : "text-muted-foreground"
                      }`}
                    >
                      {item.labelHindi}
                    </span>
                    <span
                      className={`absolute -bottom-1 left-0 h-0.5 bg-primary transition-all duration-300 ${
                        active ? "w-full" : "w-0 group-hover:w-full"
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>

            {/* Theme toggle, CTA, mobile trigger */}
            <div className="flex items-center gap-4">
              <ThemeToggle />

              {/* Login + Join Now when logged out, avatar menu when logged in */}
              <AccountMenu />

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen((open) => !open)}
                className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors"
                aria-label="Toggle menu"
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
              >
                {isMobileMenuOpen ? (
                  <X className="w-6 h-6 text-foreground" />
                ) : (
                  <Menu className="w-6 h-6 text-foreground" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Decorative divider */}
        <div className="relative">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        </div>
      </motion.header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            <motion.div
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="fixed top-0 right-0 bottom-0 w-80 max-w-[85vw] bg-background shadow-2xl z-50 lg:hidden overflow-y-auto"
            >
              <div className="p-6 border-b border-primary/20 bg-muted">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-saffron-dark rounded-lg flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <span className="block text-xl font-medium font-display text-foreground">HLAD</span>
                      <span lang="hi" className="block text-xs font-hindi-devanagari text-primary">
                        हिंदी साहित्य
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2 rounded-lg hover:bg-background transition-colors"
                    aria-label="Close menu"
                  >
                    <X className="w-6 h-6 text-foreground" />
                  </button>
                </div>

                <div className="bg-background/80 p-4 rounded-lg border-l-4 border-primary">
                  <p lang="hi" className="text-sm font-hindi-devanagari text-foreground">
                    निज भाषा उन्नति अहै
                  </p>
                </div>
              </div>

              <nav className="p-6" aria-label="Mobile">
                <ul className="space-y-2">
                  {navItems.map((item, index) => {
                    const active = isActive(item);
                    return (
                      <motion.li
                        key={item.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                      >
                        <Link
                          href={hrefFor(item)}
                          onClick={(event) => handleNavClick(event, item)}
                          aria-current={active ? "page" : undefined}
                          className={`block w-full text-left font-medium p-4 rounded-lg transition-all duration-300 group ${
                            active ? "bg-muted" : "hover:bg-muted"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <span
                                className={`block text-lg font-display transition-colors group-hover:text-primary ${
                                  active ? "text-primary" : "text-foreground"
                                }`}
                              >
                                {item.label}
                              </span>
                              <span
                                lang="hi"
                                className={`block text-sm font-hindi-devanagari transition-colors group-hover:text-primary ${
                                  active ? "text-primary" : "text-muted-foreground"
                                }`}
                              >
                                {item.labelHindi}
                              </span>
                            </div>
                            <ChevronDown className="w-5 h-5 text-primary -rotate-90" />
                          </div>
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.5 }}
                  className="mt-8 space-y-3"
                >
                  {user ? (
                    <>
                      <div className="flex items-center gap-3 rounded-lg bg-muted p-4">
                        <UserAvatar name={user.name} photo={user.photo} size={40} />
                        <div className="min-w-0">
                          <span className="block truncate font-display font-medium text-foreground">{user.name}</span>
                          <span className="block truncate text-xs font-body text-muted-foreground">{user.email}</span>
                        </div>
                      </div>
                      <Link
                        href="/profile"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block w-full text-center bg-primary hover:bg-saffron-dark text-white py-4 rounded-lg font-display font-medium transition-all duration-300 shadow-lg"
                      >
                        My profile
                      </Link>
                      {isAdminRole(user.role) && (
                        <Link
                          href="/admin"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="block w-full text-center bg-background hover:bg-secondary hover:text-white text-foreground py-4 rounded-lg border-2 border-secondary font-display font-medium transition-all duration-300"
                        >
                          Admin panel
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          handleLogout();
                        }}
                        className="block w-full text-center text-destructive py-3 rounded-lg font-display font-medium transition-colors hover:bg-muted"
                      >
                        Log out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href={loginUrl(pathname, "/register")}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block w-full text-center bg-primary hover:bg-saffron-dark text-white py-4 rounded-lg font-display font-medium transition-all duration-300 shadow-lg"
                      >
                        Join HLAD
                      </Link>
                      <Link
                        href={loginUrl(pathname)}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block w-full text-center bg-background hover:bg-secondary hover:text-white text-foreground py-4 rounded-lg border-2 border-secondary font-display font-medium transition-all duration-300"
                      >
                        Sign in
                      </Link>
                    </>
                  )}
                  <a
                    href={`mailto:${contactDetails.email}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block w-full text-center bg-background hover:bg-secondary hover:text-white text-foreground py-4 rounded-lg border-2 border-secondary font-display font-medium transition-all duration-300"
                  >
                    Contact Us
                  </a>
                </motion.div>

                <div className="mt-8 pt-8 border-t border-primary/20 text-center">
                  <div className="text-primary text-4xl mb-2" aria-hidden>
                    ❀
                  </div>
                  <p className="text-sm font-body text-muted-foreground">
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
