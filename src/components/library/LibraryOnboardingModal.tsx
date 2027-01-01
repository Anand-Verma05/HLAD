"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import {
  BookOpen,
  HandHeart,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Clock,
  RefreshCw,
} from "lucide-react";

interface LibraryOnboardingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const STORAGE_KEY = "hlad_library_onboarding_seen_v1";

export function useLibraryOnboarding() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const seen = localStorage.getItem(STORAGE_KEY);
      if (!seen) {
        const timer = setTimeout(() => setIsOpen(true), 600);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      try {
        localStorage.setItem(STORAGE_KEY, "true");
      } catch {
        // Ignore
      }
    }
  };

  return { isOpen, setIsOpen: handleOpenChange };
}

export const LibraryOnboardingModal: React.FC<LibraryOnboardingModalProps> = ({
  open,
  onOpenChange,
}) => {
  const [step, setStep] = useState(0);

  const handleClose = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // Ignore
    }
    onOpenChange(false);
    setTimeout(() => setStep(0), 250);
  };

  const steps = [
    {
      kicker: "Step 01 · किताबें पढ़ें और बाँटें",
      title: "आपसी भरोसे की शेल्फ़",
      subtitle: "HLAD Book Exchange",
      icon: BookOpen,
      body: (
        <div className="space-y-4 font-body text-sm leading-relaxed text-muted-foreground">
          <p className="text-foreground">
            नमस्ते! यहाँ HLAD के साथी अपनी किताबें एक-दूसरे के साथ बाँटते हैं — ताकि अच्छी किताबें अलमारी में बंद न रहें, बल्कि हाथों-हाथ चलती रहें।
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-muted/40 p-3.5">
              <div className="mb-1 flex items-center gap-2 font-display text-sm font-semibold text-foreground">
                <BookOpen className="h-4 w-4 text-primary" />
                किताबें माँगें
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                पसंद की किताब चुनें, <strong>माँगें</strong> दबाएँ और बिना किसी पैसे के 14 दिन तक आराम से पढ़ें।
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/40 p-3.5">
              <div className="mb-1 flex items-center gap-2 font-display text-sm font-semibold text-foreground">
                <HandHeart className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                अपनी किताब जोड़ें
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                आपके पास कोई अच्छी किताब है? फ़ोटो और नाम जोड़ें और कैंपस के दोस्तों के साथ बाँटें।
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      kicker: "Step 02 · किताब लेने-देने का तरीका",
      title: "4 आसान कदम",
      subtitle: "How Borrowing Works",
      icon: RefreshCw,
      body: (
        <div className="space-y-2.5 font-body text-xs">
          {[
            {
              n: "1",
              title: "माँग भेजें (Request)",
              desc: "‘सब किताबें’ में जो किताब उपलब्ध हो, उस पर ‘माँगें’ बटन दबाएँ।",
            },
            {
              n: "2",
              title: "हाँ और मिलना (Approve & Meet)",
              desc: "किताब के मालिक आपकी माँग स्वीकार करेंगे और मिलने की जगह (जैसे कैंटीन या हॉस्टल) लिखेंगे।",
            },
            {
              n: "3",
              title: "14 दिन तक पढ़ें (Read)",
              desc: "किताब ‘पढ़ रहा हूँ’ में दिखेगी। समय पर लौटाना न भूलें।",
            },
            {
              n: "4",
              title: "लौटाने की पक्की बात (Return)",
              desc: "पढ़ने के बाद ‘लौटा रहा हूँ’ दबाएँ। मालिक की हाँ होते ही लेन-देन पूरा हो जाएगा।",
            },
          ].map((item) => (
            <div
              key={item.n}
              className="flex items-start gap-3 rounded-xl border border-border bg-muted/30 p-3"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/10 font-display text-xs font-bold text-primary">
                {item.n}
              </span>
              <div>
                <p className="font-display text-sm font-semibold text-foreground">
                  {item.title}
                </p>
                <p className="mt-0.5 leading-relaxed text-muted-foreground">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      kicker: "Step 03 · भरोसा स्कोर",
      title: "समय पर लौटाएँ, भरोसा बढ़ाएँ",
      subtitle: "Trust Score & Rules",
      icon: ShieldCheck,
      body: (
        <div className="space-y-3 font-body text-sm leading-relaxed text-muted-foreground">
          <div className="flex items-start gap-3 rounded-xl border border-primary/25 bg-primary/5 p-3.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div className="text-xs leading-relaxed">
              <p className="font-display text-sm font-semibold text-foreground">
                शुरुआत 100 अंकों से होती है
              </p>
              <p className="mt-1 text-muted-foreground">
                किताब समय पर लौटाने से आपका स्कोर बना रहता है या बढ़ता है। देरी होने पर स्कोर कम हो सकता है।
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2 rounded-xl border border-border bg-muted/30 p-3">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>
                <strong className="text-foreground">समय पर वापसी:</strong> +2 से +5 अंक और भरोसा बना रहता है।
              </span>
            </div>
            <div className="flex items-start gap-2 rounded-xl border border-border bg-muted/30 p-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                <strong className="text-foreground">देरी होने पर:</strong> हर दिन की देरी पर अंक कट सकते हैं।
              </span>
            </div>
          </div>

          <p className="text-center font-hindi text-xs text-muted-foreground pt-1">
            अच्छी हालत में और समय पर किताब लौटाना ही सबसे बड़ी मदद है।
          </p>
        </div>
      ),
    },
  ];

  const current = steps[step];
  const Icon = current.icon;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="border-border bg-card text-foreground sm:max-w-lg">
        <DialogHeader className="space-y-2 border-b border-border pb-4">
          <div className="flex items-center justify-between pr-6">
            <span className="font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
              {current.kicker}
            </span>
            <span className="font-body text-xs text-muted-foreground">
              {step + 1} / {steps.length}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="font-hindi text-xl font-normal text-foreground">
                {current.title}
              </DialogTitle>
              <DialogDescription className="font-body text-xs italic text-muted-foreground">
                {current.subtitle}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="py-2">{current.body}</div>

        <div className="flex items-center justify-between border-t border-border pt-4">
          <div className="flex">
            {steps.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStep(idx)}
                aria-label={`Step ${idx + 1}`}
                className="group flex h-6 min-w-6 items-center justify-center"
              >
                <span
                  className={`h-1.5 rounded-full transition-all ${
                    idx === step
                      ? "w-6 bg-primary"
                      : "w-1.5 bg-border group-hover:bg-muted-foreground/50"
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {step > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setStep((s) => s - 1)}
                className="rounded-full text-xs text-muted-foreground"
              >
                पिछला
              </Button>
            )}
            {step < steps.length - 1 ? (
              <Button
                type="button"
                size="sm"
                onClick={() => setStep((s) => s + 1)}
                className="rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-saffron-dark"
              >
                आगे बढ़ें <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={handleClose}
                className="rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-saffron-dark"
              >
                <Sparkles className="mr-1.5 h-3.5 w-3.5" /> समझ गया, शुरू करें
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
