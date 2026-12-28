/**
 * All wording in the Engineering section.
 *
 * Each skill is [name, x, y] on the desktop map, in percent of the stage. A negative x means
 * "label sits to the left of its dot", at the absolute value of x. Phones and tablets ignore
 * the positions and list the names by domain.
 */

export type Domain = {
  id: string;
  name: string;
  short: string;
  colour: string;
  title: [x: number, y: number];
  skills: [name: string, x: number, y: number][];
};

/* Applied AI sits on an ellipse in the middle of the map */
const orbit = (deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  const x = 50 + Math.sin(a) * 11.5;
  return [Math.round((deg > 180 ? -x : x) * 10) / 10, Math.round((37 - Math.cos(a) * 28) * 10) / 10];
};
const AI = ["Python", "LLMs", "RAG", "AI Agents", "LangChain", "LangGraph", "Prompt Engineering", "AI Evaluation", "NLP", "Machine Learning"];

export const DOMAINS: Domain[] = [
  {
    id: "ai", name: "Applied AI & Intelligence", short: "Applied AI", colour: "#b98cff", title: [50, 37],
    skills: AI.map((n, i) => [n, ...orbit(18 + i * 36)]),
  },
  {
    id: "backend", name: "Backend Engineering", short: "Backend", colour: "#72a7ff", title: [1.5, 5],
    skills: [
      ["FastAPI", 2, 16], ["Flask", 2, 26], ["Node.js", 2, 36], ["REST APIs", 2, 46], ["PostgreSQL", 2, 56],
      ["MongoDB", 13.5, 21], ["Supabase", 13.5, 31], ["Prisma", 13.5, 41], ["SQLite", 13.5, 51], ["TypeScript", 13.5, 61],
    ],
  },
  {
    id: "frontend", name: "Frontend & Product Engineering", short: "Frontend & Product", colour: "#ff86bd", title: [-98.5, 5],
    skills: [
      ["React", -98, 16], ["Next.js", -98, 28], ["TypeScript", -98, 40], ["Tailwind CSS", -98, 52],
      ["HTML", -86, 22], ["CSS", -86, 34], ["JavaScript", -86, 46],
    ],
  },
  {
    id: "infra", name: "Infrastructure & Tools", short: "Infrastructure", colour: "#ff8585", title: [-98.5, 70],
    skills: [
      ["Docker", -98, 79], ["Kubernetes", -98, 88], ["Git", -98, 97], ["GitHub", -83, 83.5], ["Cloud Computing", -83, 93],
      ["API Integration", -66, 79], ["System Architecture", -66, 89],
    ],
  },
  {
    id: "data", name: "Data & Intelligent Systems", short: "Data & Systems", colour: "#7fd6f2", title: [1.5, 70],
    skills: [
      ["Data Processing", 2, 79], ["Database Design", 2, 91], ["RAG Pipelines", 17, 83.5], ["Vector Search", 17, 95],
      ["AI Workflows", 31.5, 79], ["System Integration", 31.5, 90],
    ],
  },
];

/** How the technologies relate. Used for the lines and the hover highlight. */
export const LINKS: [string, string][] = [
  ["Python", "LLMs"], ["LLMs", "RAG"], ["RAG", "AI Agents"], ["AI Agents", "LangChain"], ["LangChain", "LangGraph"],
  ["LangGraph", "AI Agents"], ["LangGraph", "Prompt Engineering"], ["Prompt Engineering", "LLMs"], ["AI Evaluation", "LLMs"],
  ["AI Evaluation", "Prompt Engineering"], ["NLP", "LLMs"], ["NLP", "Machine Learning"], ["Machine Learning", "Python"],
  ["Python", "FastAPI"], ["Python", "Flask"], ["Python", "Data Processing"],
  ["FastAPI", "REST APIs"], ["Flask", "REST APIs"], ["Node.js", "REST APIs"], ["Flask", "SQLite"],
  ["Node.js", "MongoDB"], ["Node.js", "TypeScript"], ["Node.js", "JavaScript"], ["Prisma", "PostgreSQL"],
  ["Prisma", "TypeScript"], ["Prisma", "SQLite"], ["Supabase", "PostgreSQL"],
  ["React", "Next.js"], ["React", "TypeScript"], ["React", "JavaScript"], ["Next.js", "Tailwind CSS"],
  ["HTML", "CSS"], ["CSS", "Tailwind CSS"], ["JavaScript", "TypeScript"], ["HTML", "React"],
  ["Docker", "Kubernetes"], ["Kubernetes", "Cloud Computing"], ["Docker", "Cloud Computing"], ["Git", "GitHub"],
  ["API Integration", "REST APIs"], ["API Integration", "System Integration"], ["System Architecture", "System Integration"],
  ["System Architecture", "Database Design"], ["System Architecture", "API Integration"],
  ["Database Design", "PostgreSQL"], ["Database Design", "MongoDB"],
  ["Data Processing", "RAG Pipelines"], ["RAG Pipelines", "RAG"], ["RAG Pipelines", "Vector Search"],
  ["AI Workflows", "AI Agents"], ["AI Workflows", "LangGraph"], ["AI Workflows", "System Integration"],
];

export const PRINCIPLES: { layer: string; line: string }[] = [
  { layer: "Intelligence", line: "Intelligence before implementation." },
  { layer: "Architecture", line: "Architecture before complexity." },
  { layer: "Scale", line: "Systems designed for scale." },
  { layer: "Reliability", line: "Reliability over shortcuts." },
  { layer: "Product", line: "Research translated into products." },
];
