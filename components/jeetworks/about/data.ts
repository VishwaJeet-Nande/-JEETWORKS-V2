/** All wording in "Beyond the Screen". */

/* the same file the opening experience uses; not a copy */
export const PORTRAIT = { src: "/images/founder/founder-cutout.webp", width: 1030, height: 1010 };
export const LINKEDIN = "https://www.linkedin.com/in/vishwajeet-nande-6a23993a6/";

export const CHAPTERS = [
  { id: "esports", short: "Esports" },
  { id: "leadership", short: "Leadership" },
  { id: "research", short: "Research" },
  { id: "learning", short: "Learning" },
  { id: "person", short: "The person" },
] as const;

/* each trait closes the play zone one step further on the map */
export const ESPORTS = [
  { name: "Strategic thinking", note: "Read the map early, make a plan, and be ready to drop it when the circle moves." },
  { name: "Team coordination", note: "Four players, one picture of the fight. Short calls and clear roles." },
  { name: "Decisions under pressure", note: "There is rarely time for the perfect choice. Choose, commit and adjust." },
  { name: "Competitive mindset", note: "Review what went wrong without excuses, then queue again." },
  { name: "Teamwork and leadership", note: "I carry the same habits into teams: listen, call it clearly, trust people with their role." },
];

export const EVENTS = ["National IT Symposium", "National HR Meet", "Academic and institutional events", "BGMI esports LAN event, Pune"];
export const EXECUTION = [
  { step: "Idea", note: "Agree what it is for." },
  { step: "Plan", note: "Split it into work someone owns." },
  { step: "People", note: "Coordinate the team around it." },
  { step: "Event day", note: "Stay available, fix what breaks." },
  { step: "Responsibility", note: "Answer for how it went." },
];

export const RESEARCH = [
  { step: "Question", note: "Start with something I don’t understand yet, often in artificial intelligence or an emerging technology." },
  { step: "Take apart", note: "Work out how the system behaves before deciding how it should." },
  { step: "Experiment", note: "Try it small. A failed run still tells me something." },
  { step: "Observe", note: "Look at what actually happened, not at what I hoped would." },
  { step: "Implement", note: "Turn what held up into something people can use." },
];

export const LEARNING = [
  { when: "2022 to 2025", title: "Bachelor of Science in Electronics", where: "Shivaji University", note: "93.75%, second rank in the department." },
  { when: "2025 to 2027", title: "Master of Computer Applications", where: "Bharati Vidyapeeth Deemed University, Pune, Karad Campus", note: "In progress." },
  { when: "2026", title: "CS50’s Introduction to Artificial Intelligence with Python", where: "Harvard University", note: "Learned on my own initiative, by building the projects.", href: "#credentials", link: "See it in the Credential Vault" },
  { when: "Next", title: "Still learning", where: "New disciplines, technical experiments, building through practice", note: "" },
];

export const TRAITS = [
  ["Curiosity", "I want to know how a thing works, including the parts I wasn’t asked about."],
  ["Ambition", "I would rather attempt something worth doing and learn where it is hard."],
  ["Experimentation", "I trust a small trial more than a long argument."],
  ["Long-term thinking", "I care what a decision looks like a year after it was convenient."],
  ["Resilience", "A setback is information. I use it and carry on."],
  ["Collaboration", "The work gets better when more than one person cares about it."],
  ["Continuous improvement", "Whatever I shipped last, there is a better version of how I made it."],
];
