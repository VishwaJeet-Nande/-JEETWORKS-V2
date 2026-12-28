/** Manually curated. Nothing here is read from LinkedIn, and no analytics are shown. */

export const LINKS = {
  linkedin: "https://www.linkedin.com/in/vishwajeet-nande-6a23993a6/",
  github: "https://github.com/VishwaJeet-Nande",
  portfolio: "https://jeetworks.site",
};

/** Years only. `to: null` means it is still going. A point has no `to` at all. */
export type Entry = {
  id: string;
  kind: "Work" | "Education" | "Milestone";
  title: string;
  at: string;
  from: number;
  to?: number | null;
  when: string;
};

export const TIMELINE: Entry[] = [
  { id: "role", kind: "Work", title: "Founder & Product Architect", at: "Inovexia AI Technologies", from: 2025, to: null, when: "2025 to present" },
  { id: "mca", kind: "Education", title: "Master of Computer Applications", at: "Bharati Vidyapeeth Deemed University", from: 2025, to: 2027, when: "2025 to 2027" },
  { id: "bsc", kind: "Education", title: "BSc in Electronics", at: "Shivaji University", from: 2022, to: 2025, when: "2022 to 2025" },
  { id: "cs50", kind: "Milestone", title: "CS50’s Introduction to AI with Python", at: "Harvard University", from: 2026, when: "2026" },
  { id: "hackx", kind: "Milestone", title: "MUJ HackX 4.0, qualified in Round 2", at: "Team Inovexia", from: 2026, when: "2026" },
];

export const FOCUS = [
  { name: "AI Engineering", note: "Building the systems around models so they work in real use." },
  { name: "Applied AI", note: "Choosing where intelligence actually helps, then putting it there." },
  { name: "Research Engineering", note: "Turning open questions into experiments, and results into working code." },
  { name: "Product Development", note: "Carrying an idea through to something people can use." },
];

/**
 * Featured posts. Add real ones only; the block stays hidden while this is empty.
 *   { title: "Your post's opening line", date: "March 2027", url: "https://www.linkedin.com/posts/..." }
 */
export const POSTS: { title: string; date: string; url: string }[] = [];
