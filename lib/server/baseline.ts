import "server-only";
import { people, appointments, currentTerm } from "../people";
import { address, email, pages, projects, announcements } from "../content";
import { sections, type Publication } from "../cms";
export const baseline: Publication[] = [
  {
    id: "home",
    kind: "home",
    data: {
      slug: "home",
      title: "Presidency",
      subtitle: "University",
      highlight: "AI Club",
      category: "Student-led · Dhaka, Bangladesh",
      summary:
        "We bring students together to explore AI through research, practical experiments, technical workshops and collaborative projects.",
      url: "/events",
      action: "Explore Events",
      destination: "/projects",
      secondary: "Discover Our Projects",
      sections: sections.join(", "),
    },
  },
  {
    id: "settings",
    kind: "settings",
    data: {
      slug: "settings",
      title: "Presidency University AI Club",
      email,
      address,
      footer:
        "A student community for AI learning, research and practical projects.",
      menu: "Research, Gallery, News, History, Membership",
    },
  },
  ...Object.entries(pages).map(([slug, [title, summary]]) => ({
    id: "intro-" + slug,
    kind: "intro" as const,
    data: { slug, title, summary },
  })),
  ...people.map((p) => ({
    id: p.id,
    kind: "people" as const,
    data: {
      title: p.fullName,
      slug: p.slug,
      category: p.profileType,
      image: p.portrait,
      department: p.department,
      institution: p.institution,
      designation: p.academicDesignation,
    },
  })),
  {
    id: "term-2026",
    kind: "committee",
    data: {
      slug: "term-2026",
      title: currentTerm,
      assignments: appointments.map((a) => ({
        personId: a.personId,
        role: a.clubRole,
        group: a.category,
        order: a.displayOrder,
      })),
    },
  },
  {
    id: "project-titanic",
    kind: "projects",
    data: {
      slug: "titanic",
      title: projects[0].title,
      summary: projects[0].copy,
      tags: projects[0].tech.join(", "),
      image: projects[0].image,
      alt: projects[0].title,
      url: "/events/titanic",
      action: "View challenge",
    },
  },
  {
    id: "notice-committee",
    kind: "news",
    data: {
      slug: "meet-the-committee",
      title: announcements[0].title,
      summary: announcements[0].copy,
      category: announcements[0].category,
      url: announcements[0].href,
      action: announcements[0].action,
    },
  },
];
