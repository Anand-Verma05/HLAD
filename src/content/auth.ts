// ─────────────────────────────────────────────────────────────────────────────
// LOGIN & REGISTER TEXT (/login, /register) — the saffron side panel, the form labels,
// buttons and the pop-up messages. Error messages for wrong passwords etc. come from the
// server (app/api/auth/*).
// ─────────────────────────────────────────────────────────────────────────────

/** Shared by both pages. */
export const authFrame = {
  backToSite: "Back to site",
  /** Small line at the bottom of the saffron panel. */
  panelFooter: "Hindi Literary and Debating Club · NIT Kurukshetra",
  homeLinkLabel: "HLAD — home",
  /** Divider between the Google button and the email form. */
  divider: "या / or",
};

export const loginPage = {
  /** Large Hindi word on the saffron panel. */
  panelWord: "पुनः स्वागत",
  /** Couplet on the panel; "\n" splits it into two lines. */
  panelVerse: "करत करत अभ्यास के, जड़मति होत सुजान।\nरसरी आवत जात ते, सिल पर परत निसान॥",
  panelPoet: "वृंद",
  title: "Welcome back",
  subtitle: "Sign in to your HLAD account.",
  emailLabel: "Email address",
  emailPlaceholder: "you@example.com",
  passwordLabel: "Password",
  passwordPlaceholder: "••••••••",
  submit: "Sign in",
  submitting: "Signing in…",
  noAccount: "Don't have an account?",
  registerLink: "Create one",
  /** Pop-up after a successful login; gets the person's first name. */
  welcomeToast: (firstName: string) => `Welcome back, ${firstName}!`,
};

export const registerPage = {
  panelWord: "स्वागत है",
  panelVerse: "निज भाषा उन्नति अहै, सब उन्नति को मूल।\nबिनु निज भाषा-ज्ञान के, मिटत न हिय को सूल॥",
  panelPoet: "भारतेंदु हरिश्चंद्र",
  title: "Join HLAD",
  subtitleHindi: "हिंदी साहित्य परिवार में आपका स्वागत है",
  nameLabel: "Full name",
  namePlaceholder: "Your name",
  emailLabel: "Email address",
  emailPlaceholder: "you@nitkkr.ac.in",
  passwordLabel: "Password",
  passwordPlaceholder: "8+ characters",
  confirmLabel: "Confirm password",
  confirmPlaceholder: "••••••••",
  /** Note above the button. `role` is shown in bold. */
  roleNote: {
    before: "New accounts start as",
    role: "User",
    after: ". Club admins can make you a Member, after which you appear on the Team page.",
  },
  submit: "Create account",
  submitting: "Creating account…",
  haveAccount: "Already have an account?",
  loginLink: "Sign in",
  successToast: "Account created! Complete your profile.",
  errors: {
    passwordTooShort: "Password must be at least 8 characters",
    passwordsDontMatch: "Passwords do not match",
  },
};

/** "Sign in with Google" button. */
export const googleSignIn = {
  signIn: "Sign in with Google",
  signUp: "Sign up with Google",
  continue: "Continue with Google",
  signingIn: "Signing you in…",
  welcomeNewToast: (firstName: string) => `Welcome to HLAD, ${firstName}!`,
  welcomeBackToast: (firstName: string) => `Welcome back, ${firstName}!`,
  notSetUpTitle: "Google sign-in isn't set up yet",
  notSetUpText: "Add NEXT_PUBLIC_GOOGLE_CLIENT_ID to .env and restart the server.",
};
