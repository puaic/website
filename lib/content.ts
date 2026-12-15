export const origin =
  process.env.SITE_URL ||
  (process.env.VERCEL_URL
    ? "https://" + process.env.VERCEL_URL
    : "http://localhost:3000");
export const pages = {
  about: [
    "About us",
    "A student-led community at Presidency University in Dhaka, exploring how artificial intelligence works and where it can help.",
  ],
  history: [
    "Club history",
    "From the first ten members to a university-wide hackathon.",
  ],
  people: [
    "People",
    "Faculty guidance, student leadership and the committee behind PUAIC. The incoming roster is awaiting confirmation.",
  ],
  projects: [
    "Projects",
    "Explore the questions behind our student challenges and experiments.",
  ],
  research: [
    "Research",
    "Explore questions at the intersection of data, learning and real-world decisions.",
  ],
  gallery: [
    "Activity gallery",
    "Workshops, hackathons and club activities at Presidency University.",
  ],
  news: ["Club news", "Announcements from Presidency University AI Club."],
  contact: [
    "Contact",
    "Reach the club directly for questions about events, projects and membership.",
  ],
  membership: [
    "Get involved",
    "Explore workshops and technical challenges, or ask us about the next membership intake.",
  ],
  credits: [
    "Website credits",
    "Presidency University AI Club, Dhaka, Bangladesh.",
  ],
};
export const socials = [
  ["Facebook", "https://www.facebook.com/profile.php?id=61572702444040"],
  ["GitHub", "https://github.com/puaic"],
  ["LinkedIn", "https://www.linkedin.com/in/puaic/"],
];
export const topics = [
  [
    "Machine learning",
    "How can a model learn from examples?",
    "Compare predictions with known outcomes, then look for the patterns behind the errors.",
  ],
  [
    "Deep learning",
    "What happens inside a neural network?",
    "Trace how layers transform simple inputs into useful representations.",
  ],
  [
    "Computer vision",
    "How does a computer read an image?",
    "Explore edges, textures and shapes, then see how a change in lighting affects recognition.",
  ],
  [
    "Natural language processing",
    "How can a model use context?",
    "Investigate how sentences are broken into tokens and how the same word can carry different meanings.",
  ],
  [
    "Data science",
    "What can a dataset hide?",
    "Check missing values, sample bias and outliers before drawing conclusions.",
  ],
  [
    "Generative AI",
    "How do models create new material?",
    "Study how sampling and prompts affect generated text, images and code.",
  ],
  [
    "Robotics",
    "How can a machine respond to its surroundings?",
    "Connect perception, planning and feedback to explore intelligent systems.",
  ],
];
export type Member = {
  group: string;
  role: string;
  name?: string;
  department?: string;
  term?: string;
  bio?: string;
  image?: string;
  focus?: string;
  links?: [string, string][];
  order: number;
  previous?: boolean;
};
export const groups = [
  "Faculty Guidance",
  "Executive Leadership",
  "Panel Members",
  "Executives",
];
export const members: Member[] = [
  ["Advisor", "Moderator", "Co-Moderator"],
  ["President", "Vice President"],
  ["Panel Member"],
  ["Executive"],
].flatMap((roles, i) =>
  roles.map((role, order) => ({ role, group: groups[i], order })),
);
export type Project = {
  title: string;
  copy: string;
  image?: string;
  tech: string[];
  team?: string[];
  github?: string;
  paper?: string;
  demo?: string;
  event?: string;
};
export const projects: Project[] = [
  {
    title: "Predicting survival on the Titanic",
    copy: "Could age or ticket class help predict which passengers survived? Explore the classification problem behind our 2024 hackathon.",
    tech: ["Machine learning", "Classification"],
    image: "/titanic.jpg",
    event: "titanic",
  },
];
export const announcements = [
  {
    title: "Membership applications are closed",
    copy: "For updates on the next intake, contact the club. Event registration is separate from membership.",
    href: "/membership",
  },
];
export type Photo = {
  src: string;
  alt: string;
  caption: string;
  publicId?: string;
};
export const gallery: Photo[] = [];
