export const origin = "https://puaic-website.vercel.app";
export const address = "House-11/A, Road 92, Gulshan–2, Dhaka–1212, Bangladesh";
export const email = "puaic@pu.edu.bd";
export const pages = {
  about: [
    "About PUAIC",
    "The official student organization for artificial intelligence in the Department of Computer Science & Engineering at Presidency University.",
  ],
  people: [
    "People",
    "Meet the faculty advisers and student leaders guiding Presidency University AI Club in 2026–2027.",
  ],
  projects: [
    "Projects",
    "A closer look at the practical challenges students explore through code, data and experiments.",
  ],
  research: [
    "Research interests",
    "Questions about how AI systems learn, how we evaluate them and who is affected by their decisions.",
  ],
  history: [
    "Club history",
    "The Constitution records 2026 as the establishment year of Presidency University AI Club. Earlier activities are listed separately in the archive.",
  ],
  gallery: [
    "Activity gallery",
    "Explore our workshops and competitions through the club archive.",
  ],
  news: [
    "Club news",
    "Announcements and notices from Presidency University AI Club.",
  ],
  contact: [
    "Contact us",
    "Get in touch with the club about events, research, academic partnerships or sponsorship.",
  ],
  membership: [
    "Membership",
    "Learn alongside other students, practice presenting your ideas and contribute to workshops and collaborative projects.",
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
export type Project = {
  title: string;
  copy: string;
  image?: string;
  tech: string[];
  team?: { personId: string; role?: string }[];
  status?: string;
  domain?: string;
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
export const announcements: {
  category: string;
  title: string;
  copy: string;
  href: string;
  action: string;
}[] = [
  {
    category: "Club announcement · 2026–2027",
    title: "Meet the Advisory and Executive Panels",
    copy: "Explore the faculty and student appointments for this committee term.",
    href: "/people",
    action: "Meet the committee",
  },
];
export type Photo = {
  src: string;
  alt: string;
  caption?: string;
  album: string;
  category: string;
  publicId?: string;
};
export const gallery: Photo[] = [];
