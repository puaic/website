import { T } from "@/components/Language";
import Image from "next/image";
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
import { CommunityStats } from "./CommunityStats";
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
        <h2><T>{title}</T></h2>
        <p><T>{copy}</T></p>
        <div className="actions">
          <Go href="/events"><T>Explore our events</T></Go>
          <Go href="/membership"><T>Join the club</T></Go>
        </div>
      </div>
      {photo?.image && (
        <figure className="aboutPhoto">
          <Picture src={photo.image} alt={photo.alt || photo.title} focus={photo.focus} />
          <figcaption><T>{photo.caption || (photo.slug === "about" ? photo.alt || photo.title : photo.title)}</T></figcaption>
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
      <CommunityStats site={site} />
      <section className="aboutMission">
        <div>
          <h2><T>Why we exist</T></h2>
          <p><T>Artificial intelligence can feel difficult when you first start. We want to make it easier to learn by giving students a place to ask questions, try things and work with others.</T></p>
        </div>
        <div>
          <h2><T>Where we want to go</T></h2>
          <p><T>We hope to build a welcoming community at Presidency University where students use AI responsibly, develop practical skills and create projects that are useful beyond the classroom.</T></p>
        </div>
      </section>
      <section>
        <h2><T>What we do</T></h2>
        <div className="aboutActivities">
          {activities.map(([Icon,title,copy]) => (
            <article key={title}>
              <Icon size={28} aria-hidden />
              <h3><T>{title}</T></h3>
              <p><T>{copy}</T></p>
            </article>
          ))}
        </div>
        <div className="actions">
          <Go href="/events"><T>See events and workshops</T></Go>
          <Go href="/projects"><T>Explore student projects</T></Go>
          {latest && <Go href="/gallery"><T>See our gallery</T></Go>}
        </div>
        <details className="aboutObjectives">
          <summary><T>Read all club objectives</T></summary>
          <div className="aboutObjectiveList">
            {objectives.map(([Icon,title,copy]) => (
              <div key={title}><Icon size={20} aria-hidden /><div><strong><T>{title}</T></strong><p><T>{copy}</T></p></div></div>
            ))}
          </div>
        </details>
      </section>
      <section>
        <h2><T>How the club works</T></h2>
        <p><T>Everyone has a part to play. Here is how the university, faculty and student members work together.</T></p>
        <div className="aboutStructure">
          {structure.map(([name,copy]) => (
            <article key={name}><h3><T>{name}</T></h3><p><T>{copy}</T></p></article>
          ))}
        </div>
        <Go href="/people"><T>Meet the people behind PUAIC</T></Go>
      </section>
      <Involve />
    </div>
  );
}
export function History() {
  return (
    <>
      <div className="notice">
        <strong>2026</strong><T> Official establishment · Department of Computer
        Science & Engineering, Presidency University
      </T></div>
      <h2><T>Earlier activity archive</T></h2>
      <p><T>
        These entries follow the dates recorded on the earlier club website.
      </T></p>
      <ol className="timeline">
        {events
          .filter((e) => e.published && e.archived && e.year < 2026)
          .sort((a, b) => a.year - b.year)
          .map((e) => (
            <li key={e.slug}>
              <small>
                <T>{e.year}</T> · <T>{e.category}</T>
              </small>
              <h3><T>{e.title}</T></h3>
              <p><T>{e.description}</T></p>
              <Go href={"/events/" + e.slug}><T>Archive entry</T></Go>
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
            0<T>{i + 1}</T> / <T>{tag}</T>
          </small>
          <div>
            <h3><T>{title}</T></h3>
            <p><T>{copy}</T></p>
          </div>
        </article>
      ))}
      <Go href="/contact"><T>Discuss a research question</T></Go>
    </>
  );
}
export function Membership({ open = false }: { open?: boolean } = {}) {
  return (
    <div className="flow">
      <section className="split membershipBenefits" id="benefits">
        <div>
          <h2><T>Make AI part of your university experience</T></h2>
          <p><T>Join students who are curious about AI, from beginners to experienced builders. Learn by doing, meet teammates and take your ideas beyond the classroom.</T></p>
          <ul className="benefitList">
            <li><BookOpen /><div><strong><T>Build practical AI skills</T></strong><p><T>Learn through workshops, coding practice and hands-on experiments.</T></p></div></li>
            <li><Code2 /><div><strong><T>Create projects together</T></strong><p><T>Find collaborators, share ideas and build a portfolio of your own work.</T></p></div></li>
            <li><Trophy /><div><strong><T>Challenge yourself</T></strong><p><T>Explore competitions and hackathons with other students.</T></p></div></li>
            <li><Handshake /><div><strong><T>Grow your network and leadership</T></strong><p><T>Learn from peers and faculty, and help organize club activities.</T></p></div></li>
          </ul>
        </div>
        <div className="panel">
          <small><T>Application status</T></small>
          <h2><T>{open ? "Applications open" : "Applications closed"}</T></h2>
          <p>
            <T>{open
              ? "Apply with the form below. An organizer reviews each application before membership is issued."
              : "The application form appears here when a new intake opens. Organizers can also add an approved member directly."}</T>
          </p>
          <p><T>
            Event registration is separate. Check each event for its own
            eligibility and registration window.
          </T></p>
          {open && <Go href="#membership-application"><T>Apply for membership</T></Go>}
          <Go href="/events"><T>Explore available events</T></Go>
        </div>
      </section>
      <section className="split">
        <div>
          <h2><T>Eligibility</T></h2>
          <ul>
            <li><T>Be an active student at Presidency University.</T></li>
            <li><T>Accept the Constitution and club policies.</T></li>
            <li><T>Maintain respectful conduct.</T></li>
            <li><T>Participate actively in club activities.</T></li>
          </ul>
        </div>
        <div>
          <h2><T>Membership categories</T></h2>
          <ul>
            {[
              "Executive Panel Members",
              "General Members",
              "Volunteer Members",
              "Alumni Members",
              "Honorary Members",
            ].map((c) => (
              <li key={c}><T>{c}</T></li>
            ))}
          </ul>
        </div>
      </section>
      <section className="split">
        <div>
          <h2><T>Member rights</T></h2>
          <p><T>
            Participate in activities, attend general meetings, express
            constructive opinions and receive information about club programs.
          </T></p>
        </div>
        <div>
          <h2><T>Responsibilities</T></h2>
          <p><T>
            Follow the Constitution, maintain discipline, support club
            initiatives and uphold the club’s reputation. Treat others with
            respect, include different perspectives and act with integrity and
            professionalism.
          </T></p>
        </div>
      </section>
      <section>
        <h2><T>Frequently asked questions</T></h2>
        <details>
          <summary><T>
            Can I register for a workshop while membership is closed?
          </T></summary>
          <p><T>
            Yes, if registration is open and you meet the event’s eligibility
            requirements.
          </T></p>
        </details>
        <details>
          <summary><T>How can I ask about the next intake?</T></summary>
          <p><T>
            Email </T><a href={"mailto:" + email}><T>{email}</T></a><T> for membership
            inquiries. </T>{!open && <T>No application deadline has been announced.</T>}
          </p>
        </details>
        <details>
          <summary><T>How can I help organize activities?</T></summary>
          <p><T>
            Volunteer Members support activity coordination. Ask the club about
            opportunities to help.
          </T></p>
        </details>
      </section>
    </div>
  );
}
function SocialMark({name}:{name:string}) {
  const paths:Record<string,string> = {
    Facebook:"M8 0a8 8 0 0 0-1.25 15.9v-5.56H4.72V8h2.03V6.22c0-2.01 1.2-3.12 3.03-3.12.88 0 1.8.16 1.8.16v1.98h-1.01c-1 0-1.32.62-1.32 1.25V8h2.24l-.36 2.34H9.25v5.56A8 8 0 0 0 8 0Z",
    GitHub:"M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.48-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.62 7.62 0 0 1 4.02 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z",
    LinkedIn:"M0 1.15C0 .52.53 0 1.18 0h13.64C15.47 0 16 .52 16 1.15v13.7c0 .63-.53 1.15-1.18 1.15H1.18C.53 16 0 15.48 0 14.85V1.15Zm4.74 12.5V6.42H2.34v7.23h2.4Zm-1.2-8.21c.84 0 1.36-.55 1.36-1.24-.02-.71-.52-1.24-1.35-1.24s-1.37.53-1.37 1.24c0 .69.52 1.24 1.34 1.24h.02Zm3.36 8.21h2.4V9.61c0-.22.02-.43.08-.58.17-.43.57-.88 1.24-.88.88 0 1.23.67 1.23 1.65v3.85h2.4V9.52c0-2.22-1.18-3.25-2.76-3.25-1.27 0-1.84.7-2.16 1.2h-.02V6.42H6.9c.03.68 0 7.23 0 7.23Z",
  };
  return paths[name]? <svg className="contactSocialMark" data-brand={name} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={paths[name]}/></svg>:null;
}
export function Contact({
  settings,
  form,
}: { settings?: { email?: string; address?: string }; form?: React.ReactNode } = {}) {
  const email = settings?.email || defaultEmail,
    address = settings?.address || defaultAddress;
  return (
    <div className="contactLayout">
      <section className="contactInfo panel" aria-labelledby="contactInfoTitle">
        <h2 id="contactInfoTitle"><T>Contact information</T></h2>
        <p><T>Presidency University AI Club</T></p>
        <div className="contactChannel">
          <Mail aria-hidden size={22}/>
          <div><h3><T>Official email</T></h3><a href={"mailto:" + email}>{email}</a></div>
        </div>
        <h3 className="contactSocialTitle"><T>Connect with us</T></h3>
        <div className="contactSocials">
          {socials.map(([name, url]) => <Go key={url} href={url}><SocialMark name={name}/><T>{name}</T></Go>)}
        </div>
      </section>
      {form && <div className="contactMessageColumn">{form}</div>}
      <section className="campusLocation panel" aria-labelledby="campusLocationTitle">
        <div className="campusLocationIcon"><MapPin aria-hidden size={23}/></div>
        <div><h2 id="campusLocationTitle"><T>Campus location</T></h2><p><T>Presidency University</T></p><address><T>{address}</T></address></div>
        <Go href={"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent("Presidency University, "+address)}><T>Get directions</T></Go>
        <figure className="campusMiniMap">
          <Image src="/campus-gulshan-map.webp" alt="Map of Presidency University on Road 92, Gulshan-2 and nearby streets" width={640} height={246} unoptimized className="campusMapImage"/>
          <figcaption><a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a></figcaption>
        </figure>
      </section>
    </div>
  );
}
