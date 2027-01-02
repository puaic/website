export const origin = "https://puaic-website.vercel.app";
export const address = "House-11/A, Road 92, Gulshan–2, Dhaka–1212, Bangladesh";
export const email = "puaic@pu.edu.bd";
export const pages = {
  about: [
    "About PUAIC",
    "We are Presidency University’s AI Club, a student community where you can learn artificial intelligence, meet teammates, build projects and put your ideas into practice.",
  ],
  people: [
    "People",
    "Meet the faculty advisers and student leaders guiding Presidency University AI Club in 2026–2027.",
  ],
  alumni: [
    "Alumni",
    "Honoring the former leaders and members who helped build our AI Club.",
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
    "Machine learning teaches a computer to spot patterns in examples and make predictions on new data. For instance, a model can learn from past passenger records to predict an outcome.",
  ],
  [
    "Deep learning",
    "What happens inside a neural network?",
    "Deep learning uses layers of simple calculations to learn from complex information such as pictures, speech and text. We explore how these layers work together.",
  ],
  [
    "Computer vision",
    "How does a computer read an image?",
    "Computer vision helps a computer recognize objects in photos or videos. Try changing the lighting or camera angle and see how recognition changes.",
  ],
  [
    "Natural language processing",
    "How can a model use context?",
    "Natural language processing helps computers work with human language, such as understanding a question or identifying the topic of a message in Bangla or English.",
  ],
  [
    "Data science",
    "What can a dataset hide?",
    "Data science means collecting, cleaning and exploring data to answer a real question. Charts and careful checks help us understand what the numbers actually say.",
  ],
  [
    "Generative AI",
    "How do models create new material?",
    "Generative AI can create text, images or code from instructions. We can try different prompts and check whether the results are useful and accurate.",
  ],
  [
    "Robotics",
    "How can a machine respond to its surroundings?",
    "Robotics connects software, sensors and machines. Explore how a robot observes its surroundings and uses that information to decide what to do next.",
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
