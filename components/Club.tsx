import {
  BookOpen,
  Code2,
  Microscope,
  Handshake,
  Trophy,
  Network,
  Presentation,
  Scale,
  Building2,
  Sprout,
  Mail,
  MapPin,
} from "lucide-react";
import {
  address as defaultAddress,
  email as defaultEmail,
  email,
  socials,
} from "@/lib/content";
import { events } from "@/lib/events";
import { Go, Title, Involve } from "./Sections";
import { Picture } from "./Editorial";
import type { Content } from "@/lib/cms";
import type { SiteData } from "@/lib/server/cms";
const objectives = [
  [
    BookOpen,
    "AI education",
    "Help students understand AI from the basics, then explore new tools together.",
  ],
  [
    Code2,
    "Practical training",
    "Practice with real datasets, write code, train a model and learn from what goes wrong.",
  ],
  [
    Microscope,
    "Research and innovation",
    "Start with a question, try a solution and share what you discover with other students.",
  ],
  [
    Handshake,
    "Academic and professional collaboration",
    "Learn from teachers, graduates and people working in technology.",
  ],
  [
    Trophy,
    "Technical excellence",
    "Team up for competitions, try new challenges and improve through practice.",
  ],
  [
    Network,
    "Interdisciplinary applications",
    "Work with students from other departments to find problems that AI can help solve.",
  ],
  [
    Presentation,
    "Leadership and communication",
    "Help organize a session, lead a small team and learn to explain your work clearly.",
  ],
  [
    Scale,
    "Responsible AI",
    "Use data carefully, protect privacy and think about who might be affected by an AI system.",
  ],
  [
    Building2,
    "Industry and community engagement",
    "Explore how AI is used outside the classroom and learn from real needs.",
  ],
  [
    Sprout,
    "Growth and mentorship",
    "Welcome beginners, share resources and pass useful knowledge to the next group.",
  ],
] as const;
const structure = [
  ["University Authority", "The university oversees club activities and approves decisions that need institutional permission."],
  ["Advisory Panel", "Faculty advisers guide our work, suggest learning opportunities and help students grow."],
  ["Executive Panel", "Student leaders plan workshops, events and projects, coordinate the team and hand over responsibilities at the end of the term."],
  ["Volunteer Members", "Volunteers help prepare events, welcome participants and keep club activities running smoothly."],
  ["General Members", "General members join activities, learn with others and contribute ideas or projects."],
];
export function AboutIntro({ title, copy, photo }: { title: string; copy: string; photo?: Content }) {
  return (
    <section className="aboutIntro">
      <div>
        <h1>{title}</h1>
        <p>{copy}</p>
        <div className="actions">
          <Go href="/events">Explore our events</Go>
          <Go href="/membership">Join the club</Go>
        </div>
      </div>
      {photo?.image && (
        <figure className="aboutPhoto">
          <Picture src={photo.image} alt={photo.alt || photo.title} focus={photo.focus} />
          <figcaption>{photo.caption || (photo.slug === "about" ? photo.alt || photo.title : photo.title)}</figcaption>
        </figure>
      )}
    </section>
  );
}

export function AboutPage({ site }: { site: SiteData }) {
  const activities = [
    [BookOpen, "Learn AI by doing", "Work through practical examples, ask questions and get comfortable with the tools. You do not need to know everything before getting started."],
    [Code2, "Build something together", "Turn an idea into a small project. Try different approaches, learn from mistakes and share your results with other students."],
    [Trophy, "Take on real challenges", "Explore workshops, competitions and hackathons. Work with teammates to solve problems and learn from the experience, whatever the result."],
    [Handshake, "Find your place in the club", "Meet people who share your interests. Contribute ideas, support events or help a new student learn. There is room for both beginners and experienced builders."],
  ] as const;
  const latest = site.items.find(i => i.kind === "gallery" && i.data.image);
  return (
    <div className="flow aboutFlow">
      <section className="aboutMission">
        <div>
          <h2>Why we exist</h2>
          <p>Artificial intelligence can feel difficult when you first start. We want to make it easier to learn by giving students a place to ask questions, try things and work with others.</p>
        </div>
        <div>
          <h2>Where we want to go</h2>
          <p>We hope to build a welcoming community at Presidency University where students use AI responsibly, develop practical skills and create projects that are useful beyond the classroom.</p>
        </div>
      </section>
      <section>
        <h2>What we do</h2>
        <div className="aboutActivities">
          {activities.map(([Icon,title,copy]) => (
            <article key={title}>
              <Icon size={28} aria-hidden />
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
        <div className="actions">
          <Go href="/events">See events and workshops</Go>
          <Go href="/projects">Explore student projects</Go>
          {latest && <Go href="/gallery">See our gallery</Go>}
        </div>
        <details className="aboutObjectives">
          <summary>Read all club objectives</summary>
          <div className="aboutObjectiveList">
            {objectives.map(([Icon,title,copy]) => (
              <div key={title}><Icon size={20} aria-hidden /><div><strong>{title}</strong><p>{copy}</p></div></div>
            ))}
          </div>
        </details>
      </section>
      <section>
        <h2>How the club works</h2>
        <p>Everyone has a part to play. Here is how the university, faculty and student members work together.</p>
        <div className="aboutStructure">
          {structure.map(([name,copy]) => (
            <article key={name}><h3>{name}</h3><p>{copy}</p></article>
          ))}
        </div>
        <Go href="/people">Meet the people behind PUAIC</Go>
      </section>
      <Involve />
    </div>
  );
}
export function History() {
  return (
    <>
      <div className="notice">
        <strong>2026</strong> Official establishment · Department of Computer
        Science & Engineering, Presidency University
      </div>
      <h2>Earlier activity archive</h2>
      <p>
        These entries follow the dates recorded on the earlier club website.
      </p>
      <ol className="timeline">
        {events
          .filter((e) => e.published && e.archived && e.year < 2026)
          .sort((a, b) => a.year - b.year)
          .map((e) => (
            <li key={e.slug}>
              <small>
                {e.year} · {e.category}
              </small>
              <h3>{e.title}</h3>
              <p>{e.description}</p>
              <Go href={"/events/" + e.slug}>Archive entry</Go>
            </li>
          ))}
      </ol>
    </>
  );
}
const questions = [
  [
    "Applied machine learning",
    "How well will a model work next semester?",
    "Compare a simple baseline with a trained model on a later time period. Check whether performance changes as new data arrives.",
  ],
  [
    "Computer vision",
    "Does a camera change the result?",
    "Test the same recognition task under different lighting, framing and image resolutions.",
  ],
  [
    "Natural language processing",
    "How does a system handle Bangla and English in the same sentence?",
    "Compare tokenization strategies and inspect errors with fluent readers.",
  ],
  [
    "Generative AI",
    "When does a fluent answer lose its grounding?",
    "Trace statements back to their sources and compare outputs as the available evidence changes.",
  ],
  [
    "Responsible AI",
    "Who bears the cost of a mistake?",
    "Examine false positives and false negatives across groups, considering consent and privacy before using any data.",
  ],
  [
    "Interdisciplinary AI applications",
    "How should a field expert define success?",
    "Start with a decision in another discipline and compare model outputs with expert assessments.",
  ],
];
export function ResearchPage() {
  return (
    <>
      <Title
        label="Questions to investigate"
        title="Research directions"
        copy="These are starting points for inquiry. Each pairs a question with a way to investigate it."
      />
      {questions.map(([tag, title, copy], i) => (
        <article className="study" key={tag}>
          <small>
            0{i + 1} / {tag}
          </small>
          <div>
            <h3>{title}</h3>
            <p>{copy}</p>
          </div>
        </article>
      ))}
      <Go href="/contact">Discuss a research question</Go>
    </>
  );
}
export function Membership({ open = false }: { open?: boolean } = {}) {
  return (
    <div className="flow">
      <section className="split membershipBenefits" id="benefits">
        <div>
          <h2>Make AI part of your university experience</h2>
          <p>Join students who are curious about AI, from beginners to experienced builders. Learn by doing, meet teammates and take your ideas beyond the classroom.</p>
          <ul className="benefitList">
            <li><BookOpen /><div><strong>Build practical AI skills</strong><p>Learn through workshops, coding practice and hands-on experiments.</p></div></li>
            <li><Code2 /><div><strong>Create projects together</strong><p>Find collaborators, share ideas and build a portfolio of your own work.</p></div></li>
            <li><Trophy /><div><strong>Challenge yourself</strong><p>Explore competitions and hackathons with other students.</p></div></li>
            <li><Handshake /><div><strong>Grow your network and leadership</strong><p>Learn from peers and faculty, and help organize club activities.</p></div></li>
          </ul>
        </div>
        <div className="panel">
          <small>Application status</small>
          <h2>{open ? "Applications open" : "Applications closed"}</h2>
          <p>
            {open
              ? "Apply with the form below. An organizer reviews each application before membership is issued."
              : "The application form appears here when a new intake opens. Organizers can also add an approved member directly."}
          </p>
          <p>
            Event registration is separate. Check each event for its own
            eligibility and registration window.
          </p>
          {open && <Go href="#membership-application">Apply for membership</Go>}
          <Go href="/events">Explore available events</Go>
        </div>
      </section>
      <section className="split">
        <div>
          <h2>Eligibility</h2>
          <ul>
            <li>Be an active student at Presidency University.</li>
            <li>Accept the Constitution and club policies.</li>
            <li>Maintain respectful conduct.</li>
            <li>Participate actively in club activities.</li>
          </ul>
        </div>
        <div>
          <h2>Membership categories</h2>
          <ul>
            {[
              "Executive Panel Members",
              "General Members",
              "Volunteer Members",
              "Alumni Members",
              "Honorary Members",
            ].map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </section>
      <section className="split">
        <div>
          <h2>Member rights</h2>
          <p>
            Participate in activities, attend general meetings, express
            constructive opinions and receive information about club programs.
          </p>
        </div>
        <div>
          <h2>Responsibilities</h2>
          <p>
            Follow the Constitution, maintain discipline, support club
            initiatives and uphold the club’s reputation. Treat others with
            respect, include different perspectives and act with integrity and
            professionalism.
          </p>
        </div>
      </section>
      <section>
        <h2>Frequently asked questions</h2>
        <details>
          <summary>
            Can I register for a workshop while membership is closed?
          </summary>
          <p>
            Yes, if registration is open and you meet the event’s eligibility
            requirements.
          </p>
        </details>
        <details>
          <summary>How can I ask about the next intake?</summary>
          <p>
            Email <a href={"mailto:" + email}>{email}</a> for membership
            inquiries. {!open && "No application deadline has been announced."}
          </p>
        </details>
        <details>
          <summary>How can I help organize activities?</summary>
          <p>
            Volunteer Members support activity coordination. Ask the club about
            opportunities to help.
          </p>
        </details>
      </section>
    </div>
  );
}
export function Contact({
  settings,
}: { settings?: { email?: string; address?: string } } = {}) {
  const email = settings?.email || defaultEmail,
    address = settings?.address || defaultAddress;
  return (
    <div className="split contact">
      <div>
        <small>Presidency University AI Club</small>
        <h2>Presidency University</h2>
        <address>
          <MapPin />
          {address}
        </address>
        <a className="btn" href={"mailto:" + email}>
          <Mail />
          {email}
        </a>
        <div className="actions">
          {socials.map(([name, url]) => (
            <Go key={url} href={url}>
              {name}
            </Go>
          ))}
        </div>
      </div>
      <div className="panel">
        <h3>Start a conversation</h3>
        <p>Choose a subject to email the club.</p>
        {[
          "General inquiries",
          "Events",
          "Academic collaboration",
          "Research collaboration",
          "Sponsorship",
        ].map((c) => (
          <Go
            href={"mailto:" + email + "?subject=" + encodeURIComponent(c)}
            key={c}
          >
            {c}
          </Go>
        ))}
      </div>
    </div>
  );
}
