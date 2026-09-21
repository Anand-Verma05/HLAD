export type TeamMember = {
  id: number;
  name: string;
  nameHindi: string;
  role: string;
  roleHindi: string;
  image: string;
  bio: string;
  social: {
    twitter: string;
    linkedin: string;
    email: string;
  };
};

export const team: TeamMember[] = [
  {
    id: 1,
    name: "Priya Sharma",
    nameHindi: "प्रिया शर्मा",
    role: "Founder & President",
    roleHindi: "संस्थापक एवं अध्यक्ष",
    image:
      "https://images.unsplash.com/photo-1583590019912-19cdc55ec80e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjB3b21hbiUyMHByb2Zlc3Npb25hbCUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MTkwOTA5MXww&ixlib=rb-4.1.0&q=80&w=1080",
    bio: "Award-winning Hindi poet with 15+ years of literary experience",
    social: { twitter: "#", linkedin: "#", email: "priya@hlad.org" },
  },
  {
    id: 2,
    name: "Vikram Patel",
    nameHindi: "विक्रम पटेल",
    role: "Literary Director",
    roleHindi: "साहित्यिक निदेशक",
    image:
      "https://images.unsplash.com/photo-1649433658557-54cf58577c68?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjBtYW4lMjBwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NzE5MjU0NjF8MA&ixlib=rb-4.1.0&q=80&w=1080",
    bio: "Published author and creative writing mentor",
    social: { twitter: "#", linkedin: "#", email: "vikram@hlad.org" },
  },
  {
    id: 3,
    name: "Ananya Desai",
    nameHindi: "अनन्या देसाई",
    role: "Events Coordinator",
    roleHindi: "कार्यक्रम समन्वयक",
    image:
      "https://images.unsplash.com/photo-1761125050322-bbfc155571bd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMGluZGlhbiUyMHByb2Zlc3Npb25hbCUyMHdvbWFufGVufDF8fHx8MTc3MjAxODM2MHww&ixlib=rb-4.1.0&q=80&w=1080",
    bio: "Cultural enthusiast specializing in literary event management",
    social: { twitter: "#", linkedin: "#", email: "ananya@hlad.org" },
  },
  {
    id: 4,
    name: "Rohan Kumar",
    nameHindi: "रोहन कुमार",
    role: "Community Manager",
    roleHindi: "समुदाय प्रबंधक",
    image:
      "https://images.unsplash.com/photo-1648577736141-58d4c7dcb66d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMGluZGlhbiUyMHByb2Zlc3Npb25hbCUyMG1hbnxlbnwxfHx8fDE3NzIwMjQxODl8MA&ixlib=rb-4.1.0&q=80&w=1080",
    bio: "Passionate about building literary communities across India",
    social: { twitter: "#", linkedin: "#", email: "rohan@hlad.org" },
  },
];
