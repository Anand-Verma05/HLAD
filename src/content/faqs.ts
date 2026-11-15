// ─────────────────────────────────────────────────────────────────────────────
// FAQ — the questions and answers on the home page (heading text is in home.ts).
// Add, remove or reorder entries freely; `id` just needs to be unique.
// ─────────────────────────────────────────────────────────────────────────────

export type Faq = {
  id: number;
  question: string;
  questionHindi: string;
  answer: string;
};

export const faqs: Faq[] = [
  {
    id: 1,
    question: "What is HLAD?",
    questionHindi: "HLAD क्या है?",
    answer:
      "HLAD (Hindi Literary and Debating Club) is a community dedicated to promoting, preserving, and celebrating Hindi literature. We organize poetry slams, book readings, workshops, and literary festivals to bring together Hindi literature enthusiasts from all walks of life.",
  },
  {
    id: 2,
    question: "How can I become a member?",
    questionHindi: "मैं सदस्य कैसे बन सकता हूँ?",
    answer:
      "Becoming a member is easy! Simply fill out our membership form, login with your credentials and you'll gain access to all our events, workshops, and our exclusive literary magazine. Student discounts are available.",
  },
  {
    id: 3,
    question: "Do I need to be fluent in Hindi?",
    questionHindi: "क्या मुझे हिंदी में पारंगत होना आवश्यक है?",
    answer:
      "Not at all! We welcome everyone from beginners to advanced speakers. Many sessions are bilingual with patient facilitation, and we offer special workshops for those just starting their Hindi literary journey.",
  },
  {
    id: 4,
    question: "What types of events do you organize?",
    questionHindi: "आप किस प्रकार के कार्यक्रम आयोजित करते हैं?",
    answer:
      "We organize poetry slams (Kavi Sammelan) in our annual flagship event 'KAVYANJALI', book club meetings, creative writing workshops, author meet-and-greets, literary festivals, and open mic nights. We also host online webinars with renowned Hindi authors.",
  },
  {
    id: 5,
    question: "Can I perform my own poetry at your events?",
    questionHindi: "क्या मैं आपके कार्यक्रमों में अपनी कविता प्रस्तुत कर सकता हूँ?",
    answer:
      "Absolutely! We encourage original works and provide a platform for emerging poets and writers. Our open mic events are perfect for showcasing your talent. We also have competitions with prizes for outstanding performances.",
  },
  {
    id: 6,
    question: "Is there a membership fee?",
    questionHindi: "क्या कोई सदस्यता शुल्क है?",
    answer:
      "Absolutely not! We don't have any membership fee. We are a community of volunteers who are passionate about Hindi literature and want to promote it. We are open to all and we don't discriminate based on any criteria.",
  },
  {
    id: 7,
    question: "Are events hybrid or in-person?",
    questionHindi: "क्या आप हिंदी साहित्य के लिए ऑनलाइन कार्यक्रम प्रदान करते हैं?",
    answer:
      "Workshops and open mics are primarily in person to preserve the intimacy of shared recitation. Members across the country can join our online poetry readings and discussion forums.",
  },
  {
    id: 8,
    question: "How can I stay updated about upcoming events?",
    questionHindi: "मैं आगामी कार्यक्रमों के बारे में कैसे अपडेट रह सकता हूँ?",
    answer:
      "Follow us on social media (Twitter, Instagram, LinkedIn) and subscribe to our website. Members receive exclusive early access to event registrations and special announcements.",
  },
];
