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
const objectives = [
  [
    BookOpen,
    "AI education",
    "Keep learning as the field changes, from the foundations of AI to emerging techniques.",
  ],
  [
    Code2,
    "Practical training",
    "Build technical confidence by writing code, training models and testing solutions.",
  ],
  [
    Microscope,
    "Research and innovation",
    "Turn a question into an experiment and share findings with peers.",
  ],
  [
    Handshake,
    "Academic and professional collaboration",
    "Connect students with faculty, alumni, researchers and industry professionals.",
  ],
  [
    Trophy,
    "Technical excellence",
    "Practice solving unfamiliar problems together in competitions and hackathons.",
  ],
  [
    Network,
    "Interdisciplinary applications",
    "Work with students in other fields to understand their challenges before proposing AI solutions.",
  ],
  [
    Presentation,
    "Leadership and communication",
    "Develop teamwork and professional skills by coordinating activities and explaining technical decisions.",
  ],
  [
    Scale,
    "Responsible AI",
    "Consider privacy, bias, safety and the impact of technology on people.",
  ],
  [
    Building2,
    "Industry and community engagement",
    "Listen to community needs and learn how practitioners use AI in real settings.",
  ],
  [
    Sprout,
    "Growth and mentorship",
    "Share knowledge across committee terms and help newer students get started.",
  ],
] as const;
const structure = [
  ["University Authority", "Institutional oversight and approval."],
  ["Advisory Panel", "Academic guidance and mentorship."],
  ["Executive Panel", "Leadership and club management for one academic year."],
  ["Volunteer Members", "Operational support and activity coordination."],
  ["General Members", "Participation, learning and engagement."],
];
export function AboutPage() {
  return (
    <div className="flow">
      <section className="split">
        <Title
          label="Our vision"
          title="AI education for an inclusive community"
          copy="We want students from different disciplines to explore emerging technologies, develop analytical skills and apply AI responsibly to real-world challenges."
        />
        <div>
          <h2>Our mission</h2>
          <p>
            PUAIC brings students, faculty and practitioners together to advance
            AI education, research and practical innovation. Students learn to
            test ideas, work in teams and communicate what they find.
          </p>
        </div>
      </section>
      <section>
        <Title label="The Constitution" title="Our objectives" />
        <div className="objectives">
          {objectives.map(([Icon, title, copy], i) => (
            <details key={title}>
              <summary>
                <Icon size={22} />
                <span>
                  {i + 1}. {title}
                </span>
              </summary>
              <p>{copy}</p>
            </details>
          ))}
        </div>
      </section>
      <section>
        <Title
          label="Governance"
          title="Organizational structure"
          copy="Select a group to explore its responsibilities. The Executive Panel includes the leadership, executive office and panel members."
        />
        <div className="hierarchy">
          {structure.map(([name, copy], i) => (
            <details key={name} open={i === 2}>
              <summary>{name}</summary>
              <p>{copy}</p>
            </details>
          ))}
        </div>
        <Go href="/people">Meet the panels</Go>
      </section>
      <section className="split">
        <Title label="Our activities" title="From workshops to competitions" />
        <div>
          <p>
            Students practice AI tools in workshops, explore data through
            research questions and put their ideas to the test in hackathons.
          </p>
          <Go href="/events">Explore activities</Go>
        </div>
      </section>
      <section>
        <Involve />
      </section>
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
